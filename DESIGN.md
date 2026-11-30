# Statement of Accounts — design record

**World:** a keeper's register for several GitHub identities, printed as a
family statement. **Mode:** Operate. **Scope:** one local `index.html`, no build
and no server dependency.

## 1. The world

The register is printed **in reverse by default**. Dusk is pale ink on dark
green-black stock: `#e7eae0` on `#0a1411`, with the green field at `#164a3d`
and one vermilion second plate. It should read as the same object under
different light, not as a “dark theme”. The paper grain, 1px rules, engraved
seal, amount in words and tabular figures are the world.

**Paper** is the daylight alternate: `#0c2e28` on `#e7eae1`, green `#134e42`,
vermilion `#b13f24`. Both themes keep the same two-plate logic and the same
components; switching changes stock and ink, never the layout or the voice.

**Apple iOS style** is a third, deliberately different world, chosen with a
switch in Appearance. It replaces the print surface while keeping the
register's inks: grouped cards on the Paper stock `#e7eae1`, green `#134e42`
and vermilion `#b13f24`, SF/system type, inset lists, segmented filters, iOS
switches, a translucent sidebar and, at phone width, a bottom tab bar. The
engraved seal becomes a ring mark in the same inks. It follows the device's
light/dark setting: light is Paper's sage stock with `#eef0e8` groups; dark is
Dusk's `#0a1411` stock with `#101d18` groups, mint `#93cbb7` and vermilion
`#e06a4e`. The theme-color follows the same scheme. The print themes are
untouched; turning the switch off returns to the last plate.

- Two plates and one accent, plus semantic washes for error/notice.
- Square corners. No cards floating in space, no gradients, no glass, no blue-gray
  dark-SaaS panels, no glow.
- The hero band is the one inverted block in the surface. In Dusk it is the
  green plate; in Paper it is also the green plate. It is always the same
  green, so the statement has the same centre of gravity in both themes.
- The rail is a punched edge of the register, not navigation chrome.

## 2. Material and colour

Tokens are semantic aliases, not raw hex in components. The dark theme is
`html` default; `html[data-theme="paper"]` is the alternate. `color-scheme`,
`meta[theme-color]`, caret, selection, scrollbars and autofill follow the
active theme.

| Token | Dusk (default) | Paper |
|---|---|---|
| `--stock` | `#0a1411` | `#e7eae1` |
| `--paper` | `#101d18` | `#eef0e8` |
| `--well` | `#07100d` | `#dfe3d7` |
| `--rule` | `#243a31` | `#c6cbbd` |
| `--rule-2` | `#3a5448` | `#a8b1a2` |
| `--ink` | `#e7eae0` | `#0c2e28` |
| `--ink-2` | `#a8bbae` | `#54655c` |
| `--green` | `#93cbb7` | `#134e42` |
| `--plate` | `#164a3d` | `#134e42` |
| `--plate-2` | `#1d5c4c` | `#0b2f28` |
| `--plate-line` | `#2c6a58` | `#134e42` |
| `--band-ink` | `#eef1e7` | `#e9ece3` |
| `--band-2` | `#b9d2c4` | `#a9c0b2` |
| `--verm` | `#e06a4e` | `#b13f24` |
| `--on-danger` | `#1b0d09` | `#e7eae1` |
| `--field-focus` | `#142923` | `#f4f5ef` |
| `--err-wash` | `#2b1712` | `#f2e8e3` |
| `--notice-wash` | `#241611` | `#eee2dc` |
| `--data-1..6` | mint / coral / sage / clay / stone / moss | deep green / rust / teal / clay / stone / moss |

- **The accent split matters.** `--green` is for text and marks on the stock;
  `--plate` is the green field. On Dusk the text accent must be light mint, not
  bottle green; on Paper it must be deep bottle green. Never use one for the
  other.
- **Danger is a plate, not red text on red.** Hover/pressed danger fills with
  `--verm` and writes `--on-danger`. Paper uses pale ink on vermilion; Dusk uses
  the near-black warm ink. Selection uses the same pair.
- **Data inks** are assigned by series: the activity chart uses `--data-1`; the
  language bar uses `--data-1..6`; the tally uses `--data-1`; the trend uses
  `--green`. All are CSS variables, so a theme change repaints them without JS.
- **Seals** read `--seal-ink`, `--seal-second`, `--seal-plate-ink` and
  `--seal-plate-second` through `sealPalette()`; no fixed ink in JS. The hero
  seal and the ledger seals share the palette.
- **Focus** is a 2px vermilion ring with a 2px offset on a themed surface. On
  the green plate, use `--band-ink` for contrast. Focus is never removed.
- **Contrast** targets: body ≥4.5:1, large figures ≥3:1, band copy ≥4.5:1. Dusk
  `--ink-2` on stock is ~7:1; `--band-2` on `--plate` is ≥5:1. Check every new
  wash pair in both themes.

## 3. Type

Libre Franklin everywhere. Nine sizes, allocated:

- 9px: chart axes, seal captions, event-link microtext.
- 10px: event metadata, times, date rules, compact tags, footer legal.
- 11px: nav, sortable table headers, band and fact labels, rail wordmark,
  sheet section headings, org links, Dismiss.
- 12px: fine print, notes, field hints, gate footnote.
- 13px: body, handles, inputs, buttons, ledger figures.
- 15px: lead-ins and prominent links.
- 17px: display names.
- 21–23px: page and section titles.
- 60px: the combined figure (`clamp(2.5rem, 5.4vw, 3.9rem)`).

Numerals are tabular in ledger, band figures, meter, percentages and chart
labels. Display copy uses tight tracking (`-.03em` to `-.04em`); uppercase labels
use `+.11em` to `+.17em`. Body line-height is 1.45–1.55; reading copy is 1.65.
The amount in words is lowercase to read as a second, quieter statement.

## 4. Form and composition

- **Rail** 218px at desk, 66–70px at mobile top. Mark + wordmark, segmented nav,
  API meter, lock, holder. At mobile the wordmark drops, the lock becomes a
  labelled icon button, and the rail becomes a top bar.
- **Statement header** is a ruled band, not a card: title, register number,
  holder and date. The date is the last sync date, never a fake “today”.
- **Hero band** (green plate): label, 60px figure, amount in words, a 2×2 or 4-up
  figure strip, and the engraved seal. The seal is clipped only by the plate's
  own inner rule, never by the viewport.
- **Toolbar** is one rule: search, role chips with counts, `Add account` at the
  right. `Add account` is secondary; the header `Sync all` is the primary action.
  The filter chips are quiet until active; zero-count roles hide when they would
  not do anything.
- **Ledger** is a real table at desk: seal, avatar, handle/tag/name, stars,
  followers, repos, 30-day tally, sync state and row actions. Sortable headers;
  hover and focus-within tint the row; the handle is the sheet trigger. Numeric
  columns are wide enough for six-figure counts (82/86/68px at desk), and the
  tally keeps its header. At 1040 it becomes a card: identity, figures, tally,
  sync state, actions. At mobile the tally carries a small visible `30D` label
  in addition to its screen-reader sentence.
- **Reports** are two ruled columns: activity (1.5fr) and language holdings
  (1fr); they stack at 1100. The chart is 30 actual days, with dated anchors and
  a legend that names the account. Language rows carry a segment bar, percent
  and repository count.
- **Sheet** is a right drawer at desk and full-screen at ≤620. The header is a
  green plate with seal, name, handle and role. Facts are a definition grid,
  followed by profile, organisations, repositories, readings and note. The
  footer is outside the scrolling body, always visible, with GitHub / Sync now /
  Remove. The body scrolls vertically only; no horizontal scroll and no native
  scrollbar arrow buttons. Escape and the focused close button both exit.
- **Add** is an inline panel under the toolbar, not a modal. At desk the handle
  field is followed by identity buttons; at mobile it is a full-width column
  and the token form becomes a full-width field, then Apply and Clear side by
  side. Removing remains in the account sheet; do not add a second destructive
  action to the ledger.
- **Appearance** is the first band in Settings: a plain-language note on the
  left, two theme plates on the right. Each plate shows its own stock, two rules
  and a swatch. Selection is a green ring, not a floating toggle. Applying is
  instant and persisted; there is no Save for appearance.
- **Buttons**: 36px base, 32px small, 42px wide, 32px icon. Primary is a green
  plate; secondary is a ruled paper button; ghost text is used only for
  tertiary actions; danger uses the vermilion plate on hover/press. All have
  visible hover, `:active` and `:disabled` states. Coarse pointers get 44px
  (base), 40px (small) and 36px (icon) targets.
- **Inputs** are 36px high at desk, 44px on mobile, with a 1px `--rule` edge,
  `--paper` fill and a 2px vermilion focus ring. Mobile form text is 16px to
  prevent Safari zoom. Checkboxes are custom 16px plates with a check mark, so
  they do not appear as pale browser squares on dark stock.

## 5. Signature devices

- **The seal.** A generated guilloche rosette seeded by the account's stars,
  followers and repos. Concentric rings, radial ticks, petal lobes, a circular
  caption. 148px in the hero, 62px in sheets, 31px in ledger rows, 34px in the
  gate. Theme-aware inks; no fixed hex in JS. It is the one ornamental element
  allowed to be intricate.
- **The amount in words.** Lowercase, 11.5px, one quiet line at desk. Hyphenated
  number words use non-breaking hyphens, and the line balances, so a narrow
  screen reads “two hundred ninety-three / thousand four hundred forty-two”
  rather than orphaning “two”.
- **The postage meter.** A strip of 60 ticks: spent requests in green, remaining
  in the rule colour. The numeral is `57/60`; the caption states the
  unauthenticated limit. The strip is not a progress bar and does not animate on
  load.
- **The stamp.** `POSTED` / `STALE` / `ERROR` in a rotated rubber-stamp treatment,
  drawn over the last-sync column. The stamp background is a token, so it works
  on both stocks. It never covers the time.
- **The tally.** A 30-bar sparkline in every row, normalised to the row's own
  maximum; zero events are a dashed baseline, not an empty cell. It is labelled
  by the desk header and by `30D` plus a screen-reader sentence on mobile.
- **Language rule.** The segment bar is the only place where the six data inks
  run together; the legend is the key. Do not assign meaning to a colour outside
  its own chart.
- **Register number and date.** `NO. 5576` and the last sync date sit in the
  header meta, never as a fake live clock. The number is stable for the register.

## 6. States and copy

- **Sync**: `Sync all` → busy label `Syncing…` with a rotating icon and
  `aria-busy="true"` → idle. Per-row sync becomes a vermilion posting mark. A
  failed row keeps its last good numbers and states the error on the handle's
  title; it does not blank the row.
- **Rate limit**: `57/60` in the meter, `GitHub anonymous limit · 57 of 60 left
  this hour` below. The 60 is GitHub's unauthenticated per-IP hourly quota,
  shared by sync and verification, not a per-account allowance. The token raises
  it to 5,000. Never imply a token is stored.
- **Offline**: the status says `OFFLINE` and sync is disabled; cached readings
  remain readable. The app does not queue or retry silently.
- **Gate**: setup and unlock share one page. The setup paragraph explains the
  local gate, PBKDF2 and 30-day option; the unlock shows the holder name and
  register number. Both are Dusk by default. No GitHub sign-in language.
- **Empty**: `No accounts on the register yet.` plus `Add account`; no
  illustration. Search-empty: `No accounts match “…”` with `Clear filters`.
  First-run: the gate, then an empty statement with one clear next action.
- **404**: `That page is not in this register.` with `Go to statement`. Do not
  pretend a failed lookup is an empty register.
- **Theme**: applying Dusk/Paper is instant, persists, updates
  `meta[theme-color]` and `color-scheme`, and does not reload.
- **Export**: serializes the stored register (accounts, cache, snapshots,
  activity, settings), not only the current tab's memory. A tab opened before a
  sync or import cannot write a file with empty readings. Import replaces the
  register after confirmation and keeps the local passphrase.
- **Saved profiles**: Settings can save named copies of the stored register —
  accounts, cache, snapshots, activity and settings. Load confirms replacement;
  Delete removes only the profile. Profiles share the register passphrase, make
  no GitHub calls, and are not included in Export JSON. Twelve is the limit.
- **Feed**: type counts refresh with the data; zero-count type chips hide; a
  repeated `PERSONAL` badge is dropped from a single-account feed; mixed feeds
  show `@handle`. Filters stay on one row at 390.
- **Copy rules**: sentence case for prose, uppercase only for 9–10px labels.
  Say “register”, “statement”, “read”, “posted”, “entries”. Avoid “dashboard”,
  “magic”, “seamless”, “powerful”. No exclamation marks. Errors say what
  happened and what to do next; no generic “Something went wrong”.

## 7. Motion

One authored transition per state change, 120–220ms, opacity and transform only.
Loading uses a single slow stamp/rosette rotation, not a spinner. The total
figure rolls once on load, 420ms, using tabular numerals so width does not
change. Hover is 120ms; theme is instant; the sheet slides in 220ms and the
scrim fades. `prefers-reduced-motion` removes the roll, the slide and the spin
and leaves the final state. No glow, no parallax, no page-load sequence.

## 8. Responsive structure

- **1440**: 218px rail, 1222px stage, 40px gutters, 1142px content. Appearance
  is two-up; the ledger keeps all seven columns; reports are 1.5fr/1fr. Verified
  at 1440.
- **1280**: same structure; appearance plates remain two-up; content is 972px in
  the settings column. No horizontal scroll.
- **1100**: reports stack; the ledger remains a table until 1040.
- **1040**: the ledger becomes cards: identity, figures, tally and sync. The
  rail remains.
- **700**: the Saved profiles form/list stack; profile rows may wrap their
  Load/Delete actions. The settings columns remain until the 620 breakpoint.
- **620**: rail becomes the top bar; sheet becomes full-screen with a fixed
  footer; inputs become 16px; role and type chip rows tighten; the add form
  becomes one column; the tally brings its `30D` label.
- **480**: the hero figure strip is a 2×2 grid; the amount fits at 44px; the
  seal sits behind the figure at low opacity.
- **390**: 16px gutters, 343px content, no horizontal overflow; all six role
  chips fit one row; the sheet body has no horizontal scroll and its footer is
  53px high inside the viewport. Verified at 390.

## 9. Accessibility and data

- Skip link to `#main`; semantic landmarks; every table header is a button with
  `aria-sort`; row actions have names, not just icons.
- Focus is always visible, 2px vermilion with offset. `:focus-visible` is used,
  but the sheet and dialogs also move focus on open and return it on close.
- The appearance choice is a real radio group with a visible legend and two
  labelled plates; the selected state is not colour alone (ring + check).
- Checkboxes are native `input[type=checkbox]` with custom paint, so keyboard
  and assistive technology keep the checked state. Labels are the hit area.
- `aria-busy` on sync; `aria-live` on status and toasts; error text is wired with
  `aria-describedby` where the field is present. `aria-label` on the icon-only
  mobile lock. Search has `/` as a shortcut only outside fields and sheets.
- Mobile inputs are 16px to avoid iOS zoom; coarse-pointer targets are at least
  44px base / 40px small / 36px icon.
- The import input is visually hidden but its label is focusable and receives a
  visible focus ring; the label opens the file picker.
- The sheet footer stays inside the viewport; the body is the only scroller.
- Passphrase: PBKDF2-SHA-256, per-register salt, never stored clear. Session
  token: memory only, never localStorage. Export includes accounts and readings,
  never the passphrase; saved profiles are local-only and are not exported.
  Import replaces after confirmation; Load profile does the same for a local
  snapshot.
- Public data only; no write scope; no analytics; no remote assets except
  avatars from `avatars.githubusercontent.com`. The avatar image is optional and
  falls back to initials.

## 10. Finish review

This pass was a **refinement**, not a redesign. The incumbent print world,
content, structure, auth and data flows were kept; the dark reversal, the
control system and the mobile edges were finished.

Fixed in this pass:

1. **Dusk became the default.** The token layer, `color-scheme`,
   `meta[theme-color]`, caret, selection, scrollbars, autofill and early paint
   all follow the theme. Paper remains a complete alternate, not a fallback.
2. **The plate/accent split.** `--green` text is mint on Dusk and bottle green
   on Paper; `--plate` is the field. Seals, stamps, charts, tallies and language
   bars use theme variables instead of fixed hex.
3. **Appearance is a real setting.** Two sample plates in Settings, persisted in
   `ghat.v1.settings.theme`, applied before first paint. No flash, no reload.
4. **Buttons became a system.** 36px base, 32px small, 42px wide, 32px icon;
   primary/secondary/ghost/danger; hover, active, disabled, busy; `Sync all` is
   primary, `Add account` is secondary, the mobile lock is labelled.
5. **The sheet was finished.** Fixed footer outside the scroll area, no
   horizontal scroll, no native scrollbar arrows, readable empty organisation
   state, 32px actions, full-screen at mobile.
6. **Mobile was re-set.** 2×2 hero figures at ≤480, 16px inputs, the token form
   becomes field-then-buttons, all six role chips fit one row, the activity type
   counts fit one row, the ledger tally gains `30D`.
7. **The feed was quietened.** Type counts refresh; zero-count filters hide; a
   repeated `PERSONAL` badge is dropped; mixed feeds show handles; the sparkline
   is readable at 390.
8. **Small craft**: non-breaking number hyphens and balanced amount words, a
   custom checkbox that is not a pale browser square, `/` search, import label
   focus, a larger handle hit area, and functional labels at the 11px legibility
   floor. Chart axes and seal captions stay at 9px because they are marks, not
   reading copy.
9. **Export reads the persisted register.** `exportJSON()` now sources
   `ghat.v1.accounts`, `cache`, `snaps`, `activity` and `settings` from storage
   first, with the in-memory `S.*` only as fallback. A tab opened before a sync
   or import can no longer export accounts with empty readings.
10. **Saved profiles and an honest quota.** Settings can save, load and delete
    named local snapshots of the whole register, with account/reading/activity
    counts and saved dates. The meter now says GitHub's anonymous limit is 60
    calls an hour per IP and shows how many remain; saving a profile makes no
    API calls.

**Disposition: ship.** The world is coherent at 1440 and 390; import/export and
saved profiles are exercised. Remaining data-flow checks are idle lock,
lock-on-hide and a separate installed browser, not another visual pass.

## 11. Verification

**Checked in this pass**

- `node --check` on the extracted script: pass. Console after final reload:
  empty; the only network requests are the document, two avatar images and the
  initial `?` navigation.
- Fresh incognito first run at 390: no stored settings, `data-theme="dusk"`,
  setup gate, dark stock, custom checked checkbox; no horizontal overflow.
- Theme: Dusk → Paper → reload → Paper → Dusk → reload. `localStorage` value,
  `data-theme`, `--stock`, `color-scheme` and `meta[theme-color]` all follow;
  Paper is `#e7eae1` / light, Dusk `#0a1411` / dark. Appearance plates are
  two-up at 1440.
- 1440: statement, hero, ledger, both reports and the footer; `scrollWidth`
  equals `innerWidth` (1440); ledger numeric columns 82/86/68/80/108/78.
- 390: statement, search, role chips in one row, add panel, token form, ledger
  cards, `30D` tally labels, balanced amount words; `scrollWidth 379` against
  `innerWidth 390`.
- Sheet at 390: open, body `scrollWidth 374` equals `clientWidth 374`; footer
  53px, bottom 844 in an 844 viewport; buttons 32px; escape closes.
- Settings at 1440/1282: Appearance two-up; inputs, custom checkbox, token row
  and danger button align; Paper switch is instant. Saved profiles are a wide
  section with a 466/631px form/list split at 1440; at 390 the grid stacks and a
  profile row wraps its actions with no horizontal overflow.
- Saved profiles: saved "Round-trip check" with 2 accounts, both snapshots,
  30 activity entries and settings. Changed the holder, loaded the profile with
  confirmation; holder, auth name, accounts, snapshots and activity restored and
  the profile stayed. Deleting it left the register intact. Re-saving the same
  name replaced in place and kept the profile id. The empty state is shown after
  deletion.
- Quota copy: meter meta read `GitHub anonymous limit · 57 of 60 left this hour`
  and its title explains the per-IP limit and token; Settings says 60 anonymous
  calls an hour per IP, shared by sync and verification. Profile saves are local
  and make no GitHub request.
- The 390 gate, first-run gate and unlock gate are dark; the lock button has an
  accessible name.
- Export/import round-trip: the 19,412-byte export from the working register
  (2 accounts, one snapshot each, both cache records, 30 activity entries,
  `R. Holder`, Dusk) was imported into a clean test origin with a test-only
  passphrase. The import note, 2 ledger rows, 293,442 combined stars, `snaps`,
  `cache`, `activity` and `settings` matched. Re-export was deep-equal for core
  account fields, snapshots, cache, activity and settings; bytes differ only by
  runtime status fields and `exportedAt`.
- Stale export, reproduced: a tab loaded with `ghat.v1.snaps = {}` exported
  2 accounts + 30 activity entries + 0 readings while storage held one snapshot
  for each account. Reloading produced one each. After the export source fix,
  the same stale tab exported one each without reloading; the real register's
  post-fix re-export contained both snapshots and 30 activity entries. Profile
  load normalizes transient account status fields, so later export byte counts
  can differ without changing accounts, readings or activity.
- Impeccable detector at the final file: 0 low-contrast findings and 0
  undersized-text findings. Its five remaining notes are `cramped-padding` on the
  deliberately ruled band figures and ledger rules, where the padding and border
  are structural (not clipped text).

**Not re-run in this pass**

- The native OS file picker and native confirmation dialog: import was driven
  through the real `#importFile` change handler with a `File` built from the
  exact export bytes; the harness auto-accepted the confirm.
- The readings trend with snapshots on two or more different days (the demo has
  one reading day; the intended empty state is visible).
- Idle auto-lock expiry and lock-on-hide with real elapsed time.
- Add, remove and sync against GitHub after these visual changes; the data and
  sync code was not rewritten, but the full flow was last exercised in an earlier
  pass.
- Firefox, Safari, a real iOS device, a real touch device, screen readers, and
  the actual iOS zoom rule.
- Concurrent write races beyond the stale-export case, and a separate installed
  browser profile.
