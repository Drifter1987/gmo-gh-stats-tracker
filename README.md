# Statement of Accounts

**A single-file, local-first register for your several GitHub identities.**

Stars on the latest 100 public repositories — or every public repository, if
you choose — plus followers, repository counts, a 30-day activity tally and
language holdings, rendered as a printed family statement. One `index.html`, no
build step, no server, no account of its own.

Open it, set a local passphrase, add the GitHub handles you want to keep an eye
on, and the register keeps the latest public numbers in this browser.

## What it does

- **One ledger for several accounts.** Add any public GitHub handle and mark it
  Personal, Work, Client, Org or Bot. Search and filter the ledger.
- **A statement, not a dashboard.** Stars in the selected repository scope
  (the latest 100 by default, or every public repository) are set as an amount,
  with the amount in words and an engraved seal drawn from the account's own
  numbers. No cards floating in space, no gradients.
- **Readings per account.** Stars in the current repository scope, followers,
  public repositories, the last sync time and a 30-day activity tally from each
  account's 30 most recent public events — a floor, not a total, and the
  interface says so.
- **Reading choices.** Full reads fetch profile, repositories and events; Quick
  reads skip events. The repository scope is the latest 100 public repositories
  or every public repository, one API page at a time. Accounts read recently
  can be skipped, and snapshot history and activity retention are selectable.
- **Speed test.** Measure ping, download and upload against Cloudflare's public
  test endpoints, with the last 30 results kept in the register. It runs only
  when you start it and uses about 25 MB down and 6 MB up. Results are
  approximate.
- **Reports.** Activity over the last 30 days and holdings by primary
  language, plus a per-account sheet with the raw counts and entries. The
  statement and an account sheet both print to paper or PDF.
- **Saved profiles.** Store up to 12 named local snapshots of the whole
  register — every account, reading, activity entry, speed result and setting — and load,
  overwrite or delete them from Settings.
- **Backups and portability.** Export the register as plain JSON; import it on
  another browser or machine. A full backup also carries saved profiles, and
  an encrypted backup wraps either copy in AES-GCM under its own passphrase.
  Imports and profile loads leave a one-slot safety copy before replacing the
  register.
- **Encryption at rest.** Optionally wrap accounts, readings, activity,
  speed-test history and profiles in AES-GCM in this browser. When it is on, the passphrase is required
  after every reload; remembering the session is disabled, and a forgotten
  passphrase cannot be recovered.
- **Storage that is honest.** The app reports its byte usage, asks the browser to
  keep the origin, and serializes register commits behind one queue. A revision
  token and Web Locks (where available) keep a second tab from silently
  overwriting newer work.
- **Three appearances.** Dusk (default) is a reversed print; Paper is the
  daylight alternate; Apple iOS style turns the register into a system app with
  grouped cards and a phone tab bar, wearing the same green-and-vermilion
  palette and following the device's light or dark setting. Switch in Settings
  without a reload.
- **Locked by default.** A local passphrase (PBKDF2-SHA-256, 310k iterations)
  gates the register, with a 15-minute idle lock by default and an optional
  lock when the tab is hidden.

## Privacy

- There is no server, no analytics, no CDN and no font fetch: the CSS, the two
  font files and the icons are embedded in the HTML.
- The network calls are to `api.github.com` (public profile data), GitHub's
  avatar host, and Cloudflare's public speed-test endpoints when you start a
  test. The app never asks for a GitHub password and never writes to GitHub.
- All data — the passphrase hash, accounts, readings, activity, speed-test
  history, settings and saved profiles — lives in this browser's `localStorage`. It does not follow
  you to another device unless you export it. At-rest encryption is opt-in: when
  enabled, the account and reading data is written only as a vault envelope;
  the passphrase hash, rate meter and verifier cache remain outside it, and the
  passphrase derives the vault key on every open.
- The passphrase is a local gate, not a GitHub sign-in. Without at-rest
  encryption it protects the screen, not the stored bytes. It cannot be
  recovered; if it is lost, the register can only be reset.
- The page pins GitHub's REST API version (`2022-11-28`) and declares a
  Content-Security-Policy that allows inline app code, embedded fonts, GitHub
  avatars, `api.github.com` and the Cloudflare speed-test host.
- An optional personal access token is held in memory only, is never stored,
  and disappears on reload. It exists to raise the API rate limit; the app
  reads GitHub's public endpoints, so private repositories do not appear.

## The 60-call postage meter

GitHub's unauthenticated API allows **60 requests an hour per IP address**,
shared by syncing and handle checks — not a limit per account and not something
this app imposes. A Full read normally costs 3 calls per account (user,
repositories, public events); Quick costs 2. The default repository scope is
the 100 most recently updated public repositories. Choosing every public
repository costs one call per 100 repositories. The sync note estimates the
next run and asks before spending more calls than the meter has left; accounts
read within the configured freshness window are skipped. The meter in the rail
shows what is left this hour.

To raise the limit to **5,000 requests an hour**, paste a
[fine-grained personal access token](https://github.com/settings/tokens) into
Settings → API token. It stays in memory for the session; nothing is sent
anywhere except to GitHub.

## Run it

The app is static and needs no install:

```sh
# from the repository folder
python -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly also works in
most browsers, but the passphrase gate needs Web Crypto, which some browsers
only expose on a secure origin (`http://localhost` or HTTPS). If you see
“Web Crypto is unavailable”, serve it over localhost or GitHub Pages.

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch.**
3. Choose the `main` branch and the `/ (root)` folder, then **Save**.

There is no build step and no workflow to add: Pages serves `index.html`
directly, and the app works from a project subpath because every asset is
inline.

Note that `localStorage` is scoped to an origin. The Pages copy starts with an
empty register; use Export/Import to move an existing register to it.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole application: markup, styles, fonts, icons and script. |
| `PRODUCT.md` | Product notes: jobs, boundaries, what is real and what is stated plainly. |
| `DESIGN.md` | Design record: the printed world, tokens, components and verification notes. |
| `tests/` | Dependency-free regression harness and its loopback-only server. Not part of the production app. |
| `LICENSE` | MIT. |

## Regression harness

The production app remains one file. For a repeatable check, run the
dependency-free browser harness on its own loopback origin:

```sh
node tests/serve.js
# open http://127.0.0.1:4399/
```

It drives the real `index.html` through setup, encryption, reload/unlock,
cross-tab conflict, a forced simultaneous vault-commit race, import and safety
restore, profile/full backup, encrypted backup import, passphrase re-wrap,
Full/latest sync against an in-frame GitHub mock (including a rename), the
quota prompt, retry-failed, the print-class lifecycle, removing encryption,
and the CSP/accessibility invariants. It clears only the `127.0.0.1:4399`
origin and never reaches GitHub; the sync checks replace `fetch` with an
in-frame mock. The working register on another port is untouched.

## Browser support

Built and tested in Chromium (desktop and a 390px viewport), including the
vault, backups, import/safety copy, a two-tab conflict and a forced vault-write
race. Recent Edge, Chrome, Firefox and Safari should work — the app uses only
standard DOM, `localStorage`, Web Crypto and Web Locks (the last for cross-tab
serialization; without it each tab still queues its own writes) — but other
engines, real touch devices and screen readers have not been exercised.
Opening the file directly is not covered by the automated harness; if Web
Crypto is unavailable on `file://`, serve it over localhost.

## License

[MIT](LICENSE). Statement of Accounts is not affiliated with or endorsed by
GitHub.
