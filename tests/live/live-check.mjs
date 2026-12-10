#!/usr/bin/env node
/*
 * Isolated live checks for Statement of Accounts.
 *
 * Origin: http://127.0.0.1:4399 only. This script never opens 4317.
 * Browser: a new temporary Chromium/Edge profile, deleted at the end.
 * GitHub: anonymous; about six real calls. One request is answered locally
 * with HTTP 500 to exercise the per-account failure and retry path.
 * Print: real print buttons, CDP print-to-PDF, page count and print geometry.
 *
 * Usage: node tests/live/live-check.mjs
 * Node 22 or newer (global fetch and WebSocket). No npm packages.
 */

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const PORT = Number(process.env.LIVE_PORT || 4399);
const BASE = 'http://127.0.0.1:' + PORT;
const PASS = 'live-check-passphrase';
const TORVALDS = 'https://api.github.com/users/torvalds';
const FIXTURE = JSON.parse(fs.readFileSync(path.join(HERE, 'register.fixture.json'), 'utf8'));
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'ghat-live-'));

class Stop extends Error {
  constructor(message, code = 1) {
    super(message);
    this.code = code;
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const num = text => Number(String(text).replace(/,/g, '')) || 0;

let server = null;
let browser = null;
let ws = null;
let profile = '';
let seq = 0;
let failures = 0;
let failureFulfilled = false;
let api = [];
const pending = new Map();
const allRequests = [];
const checks = [];

function check(name, ok, note = '') {
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (note ? ' - ' + note : ''));
}

function send(method, params = {}) {
  if (!ws || ws.readyState !== 1) return Promise.reject(new Stop('Browser debugging channel is closed.', 3));
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true
  });
  if (result.exceptionDetails) {
    const ex = result.exceptionDetails.exception;
    throw new Error((ex && ex.description) || result.exceptionDetails.text || 'evaluate failed');
  }
  return result.result.value;
}

async function waitFor(expression, label, timeout = 30000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try {
      if (await evaluate(expression)) return true;
    } catch (e) {}
    await sleep(120);
  }
  throw new Stop('Timed out: ' + label, 1);
}

async function navigate(url) {
  await send('Page.navigate', { url });
  await waitFor('document.readyState === "complete"', 'load ' + url, 30000);
  await sleep(250);
}

function onMessage(event) {
  let msg;
  try { msg = JSON.parse(String(event.data)); }
  catch (e) { return; }

  if (msg.id && pending.has(msg.id)) {
    const item = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) item.reject(new Error(msg.error.message));
    else item.resolve(msg.result);
    return;
  }

  if (msg.method === 'Network.requestWillBeSent') {
    const request = msg.params.request;
    allRequests.push({ url: request.url, method: request.method });
    if (request.url.startsWith('https://api.github.com/')) {
      api.push({ url: request.url, method: request.method });
    }
    return;
  }

  if (msg.method === 'Fetch.requestPaused') {
    const paused = msg.params;
    if (paused.request.url === TORVALDS && paused.request.method !== 'OPTIONS') {
      failureFulfilled = true;
      const headers = [
        ['access-control-allow-origin', '*'],
        ['access-control-allow-headers', '*'],
        ['access-control-expose-headers', 'x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset, etag'],
        ['content-type', 'application/json'],
        ['x-ratelimit-limit', '60'],
        ['x-ratelimit-remaining', '55'],
        ['x-ratelimit-reset', String(Math.floor((Date.now() + 3600000) / 1000))]
      ].map(([name, value]) => ({ name, value }));
      send('Fetch.fulfillRequest', {
        requestId: paused.requestId,
        responseCode: 500,
        responseHeaders: headers,
        body: Buffer.from(JSON.stringify({ message: 'controlled failure' })).toString('base64')
      }).catch(() => {});
    } else {
      send('Fetch.continueRequest', { requestId: paused.requestId }).catch(() => {});
    }
  }
}

async function startServer() {
  let inUse = false;
  try {
    await fetch(BASE + '/index.html', { signal: AbortSignal.timeout(1000) });
    inUse = true;
  } catch (e) {}
  if (inUse) throw new Stop('Port ' + PORT + ' is already in use. Stop the harness server and rerun.', 3);

  server = spawn(process.execPath, [path.join(ROOT, 'tests', 'serve.js')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let log = '';
  server.stdout.on('data', data => { log += String(data); });
  server.stderr.on('data', data => { log += String(data); });

  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(BASE + '/index.html', { signal: AbortSignal.timeout(800) });
      if (response.ok) return;
    } catch (e) {}
    await sleep(100);
  }
  throw new Stop('The 4399 server did not start. ' + log.trim(), 3);
}

async function launchBrowser() {
  const candidates = [
    process.env.LIVE_BROWSER,
    process.env.CHROME_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'
  ].filter(Boolean);
  const exe = candidates.find(candidate => {
    try { return fs.existsSync(candidate); }
    catch (e) { return false; }
  });
  if (!exe) throw new Stop('No Chromium browser found. Set LIVE_BROWSER to Edge or Chrome.', 3);

  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ghat-live-profile-'));
  browser = spawn(exe, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--user-data-dir=' + profile,
    '--remote-debugging-port=0',
    'about:blank'
  ], { stdio: 'ignore' });

  const portFile = path.join(profile, 'DevToolsActivePort');
  let port = 0;
  for (let i = 0; i < 150 && !port; i++) {
    try {
      const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
      port = Number(lines[0]) || 0;
    } catch (e) {}
    if (!port) await sleep(100);
  }
  if (!port) throw new Stop('Edge started but did not expose a debugging port.', 3);

  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      target = list.find(item => item.type === 'page');
    } catch (e) {}
    if (!target) await sleep(100);
  }
  if (!target) throw new Stop('No browser page target became available.', 3);

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Stop('Browser debugging connection failed.', 3)), { once: true });
  });
  ws.addEventListener('message', onMessage);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
}

async function enterPrint() {
  await send('Emulation.setDeviceMetricsOverride', {
    width: 710,
    height: 1200,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await sleep(200);
}

async function leavePrint(cls) {
  await evaluate('window.dispatchEvent(new Event("afterprint")); true');
  await waitFor('!document.body.classList.contains("' + cls + '")', cls + ' cleanup');
  await send('Emulation.setEmulatedMedia', { media: '' });
  await send('Emulation.clearDeviceMetricsOverride');
  await sleep(150);
}

function countPdfPages(buffer) {
  const text = buffer.toString('latin1');
  const direct = (text.match(/\/Type\s*\/Page(?!s)/g) || []).length;
  if (direct) return direct;
  const counts = [...text.matchAll(/\/Count\s+(\d+)/g)].map(match => Number(match[1]));
  return counts.length ? Math.max(...counts) : 0;
}

async function printPdf(name) {
  const result = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
  const buffer = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(OUT, name), buffer);
  return { buffer, pages: countPdfPages(buffer), bytes: buffer.length };
}

async function openRegister() {
  await navigate(BASE + '/index.html?phase=live');

  if (!(await evaluate('!!document.getElementById("setupName")'))) {
    await evaluate('localStorage.clear(); sessionStorage.clear(); location.reload(); true').catch(() => {});
    await sleep(600);
    await waitFor('document.readyState === "complete" && !!document.getElementById("setupName")', 'setup gate after clear', 15000);
  }

  await waitFor('document.getElementById("gateTitle") && document.getElementById("gateTitle").textContent === "Open a register"', 'setup gate');
  await evaluate(`(() => {
    const set = (id, value) => {
      const el = document.getElementById(id);
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    set('setupName', 'Live check');
    set('setupPass', ${JSON.stringify(PASS)});
    set('setupPass2', ${JSON.stringify(PASS)});
    document.getElementById('gateSubmit').click();
    return true;
  })()`);
  await waitFor('document.getElementById("app").hidden === false', 'app open', 40000);
  check('setup: isolated register opened', true);
}

async function importFixture() {
  await evaluate('window.confirm = () => true; true');
  const payload = JSON.stringify(FIXTURE);
  await evaluate(`(() => {
    const file = new File([${JSON.stringify(payload)}], 'register.fixture.json', { type: 'application/json' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.getElementById('importFile');
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  await waitFor('/Imported 2 accounts/.test(document.getElementById("importNote").textContent)', 'fixture import', 20000);
  await waitFor('document.querySelectorAll("#ledgerRows .lrow").length === 2', 'ledger rows');

  const settings = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.settings") || "{}")');
  const accounts = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.accounts") || "[]")');
  check('fixture: two accounts', accounts.length === 2, accounts.map(a => a.login).join(', '));
  check('fixture: Full/latest, fresh off', settings.syncMode === 'full' && settings.repoScope === 'latest' && Number(settings.freshMinutes) === 0,
    'mode=' + settings.syncMode + ' scope=' + settings.repoScope + ' fresh=' + settings.freshMinutes);
}

async function syncOnce() {
  api = [];
  await send('Fetch.enable', { patterns: [{ urlPattern: TORVALDS }] });
  await evaluate('document.getElementById("syncAllBtn").click(); true');
  await waitFor('/Sync finished\\./.test(document.getElementById("announce").textContent)', 'first sync', 60000);

  const announce = await evaluate('document.getElementById("announce").textContent');
  const notice = await evaluate('document.getElementById("noticeText").textContent');
  const accounts = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.accounts") || "[]")');
  const errors = accounts.map(a => a.error || '').join(' | ');
  if (/quota|rate limit/i.test(notice + ' ' + errors)) {
    throw new Stop('GitHub\'s hourly quota is spent. Rerun after the reset.', 2);
  }
  if (/offline/i.test(notice)) throw new Stop('The browser is offline. Check the network and rerun.', 1);

  check('sync 1: one read, one failed', /1 read, 1 failed/.test(announce), announce);
  check('sync 1: the controlled 500 was returned', failureFulfilled);

  const octocat = accounts.find(a => a.login === 'octocat');
  const torvalds = accounts.find(a => a.login === 'torvalds');
  check('sync 1: octocat succeeded', octocat && octocat.status === 'ok', octocat && octocat.status);
  check('sync 1: torvalds failed', torvalds && torvalds.status === 'err', torvalds && torvalds.errorShort);
  const rowState = await evaluate('document.querySelector(\'#ledgerRows .lrow[data-login="torvalds"] .state\').textContent');
  check('sync 1: row reports HTTP 500', /HTTP 500/.test(rowState), rowState);
  check('sync 1: retry offered', await evaluate('document.getElementById("retryFailedBtn").hidden === false'));

  const calls = api.filter(request => request.method === 'GET');
  const paths = calls.map(request => {
    const url = new URL(request.url);
    return url.pathname + url.search;
  });
  check('sync 1: four GET calls', calls.length === 4, paths.join(', '));
  check('sync 1: octocat profile', paths.includes('/users/octocat'));
  check('sync 1: octocat latest repositories', paths.includes('/users/octocat/repos?per_page=100&sort=updated'));
  check('sync 1: octocat events', paths.includes('/users/octocat/events/public?per_page=30'));
  check('sync 1: torvalds profile', paths.includes('/users/torvalds'));
  check('sync 1: no repository paging', !calls.some(request => /[?&]page=/.test(request.url)));

  await send('Fetch.disable').catch(() => {});
}

async function retryFailed() {
  api = [];
  await evaluate('document.getElementById("retryFailedBtn").click(); true');
  await waitFor('/Sync finished\\./.test(document.getElementById("announce").textContent)', 'retry', 60000);

  const announce = await evaluate('document.getElementById("announce").textContent');
  const notice = await evaluate('document.getElementById("noticeText").textContent');
  const accounts = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.accounts") || "[]")');
  const errors = accounts.map(a => a.error || '').join(' | ');
  if (/quota|rate limit/i.test(notice + ' ' + errors)) {
    throw new Stop('GitHub\'s hourly quota is spent. Rerun after the reset.', 2);
  }

  check('retry: one read, none failed', /1 read, 0 failed/.test(announce), announce);
  const calls = api.filter(request => request.method === 'GET');
  const paths = calls.map(request => {
    const url = new URL(request.url);
    return url.pathname + url.search;
  });
  check('retry: three GET calls', calls.length === 3, paths.join(', '));
  check('retry: all calls are torvalds', paths.every(item => item.startsWith('/users/torvalds')));
  check('retry: profile, repositories and events',
    paths.includes('/users/torvalds') &&
    paths.includes('/users/torvalds/repos?per_page=100&sort=updated') &&
    paths.includes('/users/torvalds/events/public?per_page=30'));
  check('retry: octocat untouched', !paths.some(item => item.includes('octocat')));
  check('retry: no repository paging', !calls.some(request => /[?&]page=/.test(request.url)));
  check('retry: button hidden', await evaluate('document.getElementById("retryFailedBtn").hidden === true'));
  check('retry: both accounts ok', accounts.every(a => a.status === 'ok'), accounts.map(a => a.login + '=' + a.status).join(', '));
}

async function checkLiveData() {
  await sleep(900);
  const accounts = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.accounts") || "[]")');
  const cache = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.cache") || "{}")');
  const activity = await evaluate('JSON.parse(localStorage.getItem("ghat.v1.activity") || "[]")');

  const octocat = cache.octocat || {};
  const torvalds = cache.torvalds || {};
  check('cache: both accounts read', !!octocat.user && !!torvalds.user);
  check('cache: latest repository page is one', octocat.repoPages === 1 && torvalds.repoPages === 1,
    'octocat=' + octocat.repoPages + ' torvalds=' + torvalds.repoPages);
  check('cache: repositories present',
    Array.isArray(octocat.repos) && octocat.repos.length > 0 &&
    Array.isArray(torvalds.repos) && torvalds.repos.length > 0,
    'octocat=' + ((octocat.repos || []).length) + ' torvalds=' + ((torvalds.repos || []).length));

  const stars = accounts.reduce((total, account) => {
    const entry = cache[account.login] || {};
    return total + (Array.isArray(entry.repos) ? entry.repos.reduce((sum, repo) => sum + (Number(repo.stars) || 0), 0) : 0);
  }, 0);
  const followers = accounts.reduce((total, account) => total + (((cache[account.login] || {}).user || {}).followers || 0), 0);
  const repos = accounts.reduce((total, account) => total + (((cache[account.login] || {}).user || {}).public_repos || 0), 0);
  const cutoff = Date.now() - 30 * 86400000;
  const events = activity.filter(event => event.at >= cutoff).length;

  const ui = await evaluate(`({
    stars: document.getElementById('totStars').dataset.v,
    accounts: document.getElementById('totAccounts').textContent.trim(),
    followers: document.getElementById('totFollowers').textContent.trim(),
    repos: document.getElementById('totRepos').textContent.trim(),
    events: document.getElementById('totEvents').textContent.trim()
  })`);

  check('totals: two accounts', ui.accounts === '2', ui.accounts);
  check('totals: stars match cache', Number(ui.stars) === stars, ui.stars + ' vs ' + stars);
  check('totals: followers match cache', num(ui.followers) === followers, ui.followers + ' vs ' + followers);
  check('totals: repositories match cache', num(ui.repos) === repos, ui.repos + ' vs ' + repos);
  check('totals: events match cache', num(ui.events) === events, ui.events + ' vs ' + events);
  check('totals: account rows are ok', await evaluate('document.querySelectorAll("#ledgerRows .state--ok").length === 2'));
  check('live floors: stars and followers are real',
    stars > 100000 && followers > 100000 && repos > 0 && events > 0,
    'stars=' + stars + ' followers=' + followers);
  check('live floors: torvalds has 100k+ followers', ((torvalds.user || {}).followers || 0) > 100000);
  check('live floors: octocat has 1k+ followers', ((octocat.user || {}).followers || 0) > 1000);
}

async function checkStatement() {
  await evaluate('document.querySelector(\'.navbtn[data-view="settings"]\').click(); true');
  await waitFor('document.getElementById("view-settings").hidden === false', 'settings view');
  await evaluate('window.__livePrints = 0; window.print = () => { window.__livePrints++; }; true');
  await evaluate('document.getElementById("printBtn").click(); true');
  await waitFor('document.body.classList.contains("print-all")', 'print-all class');
  await waitFor('window.__livePrints === 1', 'statement print call');
  await enterPrint();

  const geometry = await evaluate(`(() => {
    const app = document.getElementById('app');
    const view = document.getElementById('view-statement');
    const rows = Array.from(document.querySelectorAll('#ledgerRows .lrow'));
    const cells = row => Array.from(row.children)
      .map(cell => ({ rect: cell.getBoundingClientRect(), width: cell.getBoundingClientRect().width }))
      .filter(item => item.width > 0)
      .sort((a, b) => a.rect.left - b.rect.left);
    const overlap = rows.some(row => {
      const list = cells(row);
      for (let i = 1; i < list.length; i++) {
        if (list[i].rect.left < list[i - 1].rect.right - 1) return true;
      }
      return false;
    });
    return {
      app: getComputedStyle(app).display,
      view: getComputedStyle(view).display,
      rows: rows.length,
      overlap,
      tally: rows.every(row => {
        const tally = row.querySelector('.tally');
        const cell = row.querySelector('.c-tally');
        return !tally || !cell || tally.getBoundingClientRect().right <= cell.getBoundingClientRect().right + 1;
      }),
      rowFit: rows.every(row => row.scrollWidth <= row.clientWidth + 1),
      pageFit: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
      width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth
    };
  })()`);

  check('statement: app and statement visible in print', geometry.app !== 'none' && geometry.view === 'block',
    'app=' + geometry.app + ' view=' + geometry.view);
  check('statement: two ledger rows', geometry.rows === 2, String(geometry.rows));
  check('statement: columns do not collide', !geometry.overlap);
  check('statement: tally stays in its column', geometry.tally);
  check('statement: no horizontal overflow', geometry.rowFit && geometry.pageFit,
    'scroll=' + geometry.scroll + ' client=' + geometry.width);

  const css = await evaluate('document.querySelector("style").textContent');
  check('print CSS: mobile value labels hidden', /\.lrow__num::before\{display:none!important\}/.test(css));
  check('print CSS: sync column stacks', /\.lrow__sync\{flex-direction:column!important/.test(css));
  check('print CSS: tally is 74px', /\.tally\{width:74px!important/.test(css));
  check('print CSS: app hidden for the sheet', /body\.sheet-open #app,body\.print-sheet #app\{display:none!important\}/.test(css));
  check('print CSS: sheet opening animation reset', /body\.sheet-open #sheet,body\.print-sheet #sheet\{[^}]*animation:none!important/.test(css));

  const pdf = await printPdf('statement.pdf');
  check('statement PDF: valid header', pdf.buffer.subarray(0, 5).toString() === '%PDF-');
  check('statement PDF: one page', pdf.pages === 1, pdf.pages + ' page(s), ' + pdf.bytes + ' bytes');
  await leavePrint('print-all');
}

async function checkSheet() {
  await evaluate('document.querySelector(\'.navbtn[data-view="statement"]\').click(); true');
  await waitFor('document.getElementById("view-statement").hidden === false', 'statement view');
  await evaluate('document.querySelector(\'#ledgerRows .lrow[data-login="octocat"] .lrow__handle\').click(); true');
  await waitFor('document.getElementById("sheet").hidden === false', 'sheet open');
  await sleep(700);
  await evaluate('document.querySelector(\'#sheet [data-act="print-sheet"]\').click(); true');
  await waitFor('document.body.classList.contains("print-sheet")', 'print-sheet class');
  await waitFor('window.__livePrints === 2', 'sheet print call');
  await enterPrint();

  const geometry = await evaluate(`(() => {
    const app = document.getElementById('app');
    const sheet = document.getElementById('sheet');
    const body = document.getElementById('sheetBody');
    const style = getComputedStyle(sheet);
    return {
      app: getComputedStyle(app).display,
      display: style.display,
      position: style.position,
      animation: style.animationName,
      bodyFit: body.scrollWidth <= body.clientWidth + 1,
      text: body.textContent.slice(0, 6000),
      pageFit: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
      width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth
    };
  })()`);

  check('sheet: app shell hidden in print', geometry.app === 'none', geometry.app);
  check('sheet: sheet is shown and static', geometry.display !== 'none' && geometry.position === 'static',
    'display=' + geometry.display + ' position=' + geometry.position);
  check('sheet: opening animation is off', geometry.animation === 'none', geometry.animation);
  check('sheet: body fits the page', geometry.bodyFit && geometry.pageFit,
    'scroll=' + geometry.scroll + ' client=' + geometry.width);
  check('sheet: live account content', /octocat/i.test(geometry.text), geometry.text.slice(0, 70).replace(/\s+/g, ' '));

  const pdf = await printPdf('sheet.pdf');
  check('sheet PDF: valid header', pdf.buffer.subarray(0, 5).toString() === '%PDF-');
  check('sheet PDF: one page', pdf.pages === 1, pdf.pages + ' page(s), ' + pdf.bytes + ' bytes');
  await leavePrint('print-sheet');
  check('print buttons: two calls', await evaluate('window.__livePrints === 2'));
}

async function main() {
  console.log('LIVE CHECK - isolated origin ' + BASE);
  if (typeof fetch !== 'function' || typeof WebSocket !== 'function') {
    throw new Stop('Node 22 or newer is required (fetch and WebSocket).', 3);
  }

  await startServer();
  await launchBrowser();
  await openRegister();
  await importFixture();
  await syncOnce();
  await retryFailed();
  await checkLiveData();
  await checkStatement();
  await checkSheet();

  const href = await evaluate('location.href');
  check('origin: only the 4399 page was used', href.startsWith(BASE + '/'), href);
  const to4317 = allRequests.filter(request => String(request.url).includes(':4317'));
  check('4317: no browser requests', to4317.length === 0, to4317.length + ' seen');

  console.log('');
  if (failures) {
    console.log('FAIL: ' + failures + ' check(s) failed.');
    process.exitCode = 1;
  } else {
    console.log('PASS: isolated live checks.');
    process.exitCode = 0;
  }
  console.log('PDFs: ' + OUT);
}

async function cleanup() {
  try { ws && ws.close(); } catch (e) {}
  if (browser) {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(browser.pid), '/t', '/f'], { stdio: 'ignore' });
    try { browser.kill(); } catch (e) {}
  }
  if (server) {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' });
    try { server.kill(); } catch (e) {}
  }
  await sleep(800);
  if (profile) {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  }
}

main().catch(error => {
  if (error instanceof Stop) {
    console.error('STOP: ' + error.message);
    process.exitCode = error.code;
  } else {
    console.error('FAIL: ' + (error && error.stack || error));
    process.exitCode = 1;
  }
}).finally(async () => {
  await cleanup();
  process.exit(process.exitCode || 0);
});
