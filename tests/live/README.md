# Isolated live checks

This runbook proves the app against the real GitHub API and real print output on a throwaway origin. It never opens the working 4317 register.

## What it covers

- Full/latest sync of `@octocat` and `@torvalds`.
- One controlled HTTP 500 for `@torvalds`; the first sync reads 1 and fails 1.
- Retry only the failed account: 3 calls, all `@torvalds`.
- Statement and account-sheet PDFs: 1 page each.
- Print layout: no column overlap, the tally stays in its cell, no horizontal overflow, and the sheet hides the app shell.
- Guard: 0 requests to 4317.

## Safety

- Origin: `http://127.0.0.1:4399` only. The runner starts its own server and stops if 4399 is already in use.
- Browser: a new temporary Edge profile, deleted at the end. Do not use your normal profile.
- Storage: the runner clears only 4399's localStorage. A new profile is already empty.
- 4317: never opened, never requested. The runner fails if the browser log has any `:4317` request.
- GitHub: anonymous, about 6–8 calls. The controlled 500 does not reach GitHub. Do not add a token.
- The fixture holds public accounts only.

## Prerequisites

- Node 22 or newer. It supplies `fetch` and `WebSocket`; there is no `npm install`.
- Microsoft Edge. Set `LIVE_BROWSER` to another Chromium path if needed.
- Network access to `api.github.com` and `avatars.githubusercontent.com`.
- Port 4399 free. Stop the regression harness server first.

## Run

```sh
node tests/live/live-check.mjs
```

Expected: `PASS`, exit code 0, and a PDF folder under `%TEMP%\ghat-live-*`.

Exit codes:

- `0` — pass.
- `1` — a check failed.
- `2` — the GitHub hourly quota is spent; rerun after the reset.
- `3` — a setup problem: port, browser or Node.

## Files

- `live-check.mjs` — the runner.
- `register.fixture.json` — two accounts, Full/latest, no history. The runner imports it through the app UI.

## What the runner does

1. Starts `tests/serve.js` on 4399 and Edge with a new profile.
2. Clears 4399 storage, opens a register, and imports the fixture.
3. Enables CDP Fetch for `GET /users/torvalds` and returns 500 with CORS headers.
4. Clicks Sync all; checks `1 read, 1 failed`, the row reason, and 4 API calls.
5. Disables Fetch; clicks Retry failed; checks 3 calls, all `@torvalds`, and both accounts ok.
6. Checks totals against the cache and checks live floors.
7. Clicks Print / PDF; checks print classes, print-media geometry, CSS, and a 1-page PDF.
8. Opens `@octocat`; clicks Print; checks the sheet geometry and a 1-page PDF.
9. Checks 0 requests to 4317.

## Failure guide

- **Port 4399 is in use** — stop the harness server and rerun.
- **Quota spent** — exit 2; wait for the reset, then rerun.
- **Page count is not 1** — open the PDF; look for a second page or clipped columns.
- **Layout FAIL** — the printed widths and rows show the overflow.
- **Offline or timeout** — check the network and rerun.

## Cleanup

The runner stops its server and browser and deletes the browser profile. It keeps the PDF folder for review. Delete `%TEMP%\ghat-live-*` when done. If it is interrupted, close the test Edge window and delete its `ghat-live-profile-*` folder.

## Notes

- Figures change. The checks use live floors and UI-versus-cache equality, not fixed totals.
- The controlled 500 uses a real request path and a valid CORS response, so the app treats it as an account failure, not an offline error.
- The PDF checks verify page count and DOM geometry in print media. Open the two PDFs for the final visual pass.
