# Statement of Accounts

**A single-file, local-first register for your several GitHub identities.**

Stars on the latest 100 public repositories, followers, repository counts, a
30-day activity tally and language holdings — rendered as a printed family statement. One `index.html`,
no build step, no server, no account of its own.

Open it, set a local passphrase, add the GitHub handles you want to keep an eye
on, and the register keeps the latest public numbers in this browser.

## What it does

- **One ledger for several accounts.** Add any public GitHub handle and mark it
  Personal, Work, Client, Org or Bot. Search and filter the ledger.
- **A statement, not a dashboard.** Stars on the latest 100 repositories are set as an amount, with
  the amount in words and an engraved seal drawn from the account's own
  numbers. No cards floating in space, no gradients.
- **Readings per account.** Stars in the latest 100 repositories, followers, public repositories, the last
  sync time and a 30-day activity tally from each account's 30 most recent
  public events — a floor, not a total, and the interface says so.
- **Reports.** Activity over the last 30 days and holdings by primary
  language, plus a per-account sheet with the raw counts and entries.
- **Saved profiles.** Store up to 12 named local snapshots of the whole
  register — every account, reading, activity entry and setting — and load,
  overwrite or delete them from Settings.
- **Export and import.** Download the register as JSON and bring it back on
  another browser or machine.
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
- The only network calls are to `api.github.com` (public profile data) and
  GitHub's avatar host. The app never asks for a GitHub password and never
  writes to GitHub.
- All data — the passphrase hash, accounts, readings, activity, settings and
  saved profiles — lives in this browser's `localStorage`. It does not follow
  you to another device unless you export it.
- The passphrase is a local gate, not a GitHub sign-in. It cannot be recovered;
  if it is lost, the register can only be reset.
- An optional personal access token is held in memory only, is never stored,
  and disappears on reload. It exists to raise the API rate limit; the app
  reads GitHub's public endpoints, so private repositories do not appear.

## The 60-call postage meter

GitHub's unauthenticated API allows **60 requests an hour per IP address**,
shared by syncing and handle checks — not a limit per account and not something
this app imposes. A sync normally costs 3 calls per account (user, repositories,
public events). The repository read covers the 100 most recently updated public
repositories, so stars and language holdings are capped at that page per
account. The meter in the rail shows what is left this hour.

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
| `LICENSE` | MIT. |

## Browser support

Built and tested in Chromium (desktop and a 390px viewport). Recent Edge,
Chrome, Firefox and Safari should work — the app uses only standard DOM,
`localStorage` and Web Crypto — but other engines, real touch devices and
screen readers have not been exercised.

## License

[MIT](LICENSE). Statement of Accounts is not affiliated with or endorsed by
GitHub.
