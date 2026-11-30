'use strict';

/* Dedicated, loopback-only origin for the regression harness. It serves the
   app and the harness only, so a test run cannot touch another origin's
   localStorage and no other project files are exposed. */

const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT) || 4399;
const host = '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://' + host).pathname);
  } catch (e) {
    res.writeHead(400).end('Bad request');
    return;
  }
  if (pathname === '/') pathname = '/tests/regression.html';
  const allowed = pathname === '/index.html' || pathname.startsWith('/tests/');
  const file = path.resolve(root, '.' + pathname);
  if (!allowed || (file !== root && !file.startsWith(root + path.sep))) {
    res.writeHead(404).end('Not found');
    return;
  }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
  });
}).listen(port, host, () => {
  console.log('Regression harness ready on http://' + host + ':' + port + '/');
});
