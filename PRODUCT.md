# Statement of Accounts

A single-file register for a person's several GitHub identities.

## The surface

One local HTML document that turns public GitHub profiles into a printed-style
statement: stars on the latest 100 public repositories, followers, repository counts, a 30-day activity
tally, language holdings and per-account sheets. A local passphrase gates the
register, and everything is kept in this browser. No build, server, framework or
network account is needed; the file opens by double-click or from any static
host.

## Jobs

- Keep a private, portable list of the GitHub identities someone uses.
- Read aggregate reach and activity without opening each profile.
- Compare accounts, filter by role, and open a single account's record.
- Save named local profiles containing every account, reading and activity entry; load or delete them from Settings.
- Export the register as JSON and import it on another browser.
- Keep the whole thing shareable as one file.

## What is real, and what is stated plainly

- Public data comes from `api.github.com` only. The app never asks for a GitHub
  password and never writes to GitHub.
- Stars are summed from the 100 most recently updated public repositories per account; followers and repository counts come from the profile GitHub reports.
- Activity is a floor, not a total: the 30 most recent public events per
  account. The interface says so.
- Language holdings and combined stars cover the 100 most recently updated
  public repositories per account, as the API page reports them. A count of
  repositories with a primary language is stated as such.
- The passphrase is a local gate, not a GitHub sign-in. It is stretched with
  PBKDF2-SHA-256 and remains in this browser.
- A personal access token is optional, memory-only, and lost on reload. It only
  raises the API rate limit; the app reads public endpoints, so private
  repositories do not appear. GitHub's anonymous quota is 60 calls an hour per
  IP, shared by sync and verification, not a cap per account; a token raises it
  to 5,000.
- Sync is manual. Nothing polls. The last-sync time is always visible, and API
  quota is shown in postage-meter form with the remaining count.
- Saved profiles are local snapshots, not another account system: they share the
  register passphrase, cost no API calls, and are not included in Export JSON.

## Boundaries

- `index.html` is the whole client. Everything else is optional.
- Styling is embedded; the two font files are embedded; no CDN or runtime
  dependency is required.
- Data lives in `localStorage` on this browser. It does not follow the user to
  another device without Export/Import; saved profiles stay on this browser and
  Reset removes them.
- The app is a browser document. It must work at 390px with a thumb and at a
  1440px desk without becoming a different product.
- Appearance is stored with the register settings. Dusk is the default; Paper is
  the daylight alternate. Both are first-class and switchable without a reload.
  Apple iOS style is a third, optional world: a switch in Appearance turns the
  whole register into an iOS system app (grouped cards, the register's green
  and vermilion, SF type where the OS provides it) that follows the device's
  light/dark setting, and turning it off returns to the last plate.

## Direction contract

**Two-colour print, dark by default — “Statement of Accounts”.** The app should
feel like a family statement printed on stock, not a dark SaaS dashboard.

- **Type**: Libre Franklin for everything, a narrow workhorse range from 9px
  letterspaced capitals to a 60px tabular figure. Numbers are the voice. The
  amount in words is a quiet second reading.
- **Colour**: two plates and one accent. Dusk (default) is pale ink
  `#e7eae0` on dark green-black stock `#0a1411`, with the green field
  `#164a3d` and vermilion `#e06a4e`. Paper (alternate) is the original daylight
  scheme: ink `#0c2e28` on pale sage `#e7eae1`, green field `#134e42`,
  vermilion `#b13f24`. Semantic tokens, never raw hex in a component.
- **Form**: ruled bands, tabular data, letterpress-like seals and stamps. Square
  corners, 1px rules, no cards floating in space, no gradients, no glass.
- **Signature**: the engraved rosette seal, the amount in words, the register
  number and the postage meter. The seal is drawn from the account's own
  numbers; it is not decoration dropped in.
- **Appearance**: Settings has an explicit Appearance choice with two sample
  plates and an Apple iOS style switch. Dusk is the default and is applied
  before first paint; Paper is the daylight alternate; iOS replaces the print
  surface with grouped system cards, the register's greens and vermilion, and a
  mobile tab bar. The choice persists per browser in the register settings.
- **Refused**: the near-black neon dashboard. Dusk is a reversed print — the
  same stock, ink and rules turned over — not a “dark mode” skin with blue-gray
  panels or glowing accents.
