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
`#e06a4e`. The skin carries no palette of its own beyond the two daylight
seal inks, which reuse the brand green and vermilion: `data-plate` points iOS
at the existing Paper or Dusk tokens, so the brand values have one source. The
theme-color follows the same scheme. The print themes are untouched; turning
the switch off returns to the last plate.

- Two plates and one accent, plus semantic washes for error/notice.
- Square corners. No cards floating in space, no gradients, no glass, no blue-gray
  dark-SaaS panels, no glow.
- The hero band is the one inverted block in the surface. In Dusk it is the
  green plate; in Paper it is also the green plate. It is always the same
  green, so the statement has the same centre of gravity in both themes.
- The rail is a punched edge of the register, not navigation chrome.

## 2. Material and colour

Tokens are semantic aliases, not raw hex in components. The dark theme is
`html` default; `html[data-plate="paper"]` selects the alternate palette.
`data-theme` names the skin (`dusk`, `paper`, `ios`); `data-plate` names the
palette that skin wears (Paper for the paper skin and for iOS in daylight;
Dusk for dusk and for iOS in dark). `color-scheme`, `meta[theme-color]`,
caret, selection, scrollbars and autofill follow the active theme.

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
  Remove. Removal still asks for confirmation, then opens one ten-second Undo
  card. Each pending removal is a line in that card with its own Undo and
  timer, so a second removal adds a line rather than another toast and each
  line expires on its own. The card is separate from status toasts: a sync
  finishing or a save cannot replace it or end a window early. Expiry removes
  only that line; locking clears them all. The body scrolls vertically only; no horizontal scroll and no
  native scrollbar arrow buttons. Escape and the focused close button both exit.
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
- **First run**: no accounts, or accounts on file but none read, replaces the
  statement with a three-step start sheet — Add a handle, Sync, Read — marking
  the current step and offering its one action. The zero band, ledger and
  reports stay hidden until at least one account has been read. Search-empty:
  `No accounts match “…”` with `Clear filters`.
- **404**: `That page is not in this register.` with `Go to statement`. Do not
  pretend a failed lookup is an empty register.
- **Theme**: applying Dusk/Paper is instant, persists, updates
  `meta[theme-color]` and `color-scheme`, and does not reload.
- **Export**: serializes the current register (accounts, cache, snapshots,
  activity, settings) and leaves profiles out; a full backup carries profiles.
  In a plain register the snapshot comes from storage so a tab opened before a
  sync cannot write empty readings; in vault mode the decrypted in-memory state
  is the only source. Import replaces the register after confirmation, keeps the
  local passphrase, and leaves a safety copy.
- **Saved profiles**: Settings can save named copies of the register — accounts,
  cache, snapshots, activity and settings. Load confirms replacement; Delete
  removes only the profile. Profiles share the register passphrase, make no
  GitHub calls, and are excluded from normal Export JSON (full and encrypted
  backups include them). Twelve is the limit.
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
- Toasts can carry one action. The removal Undo is a real button with an
  explicit label and a 44px target on coarse pointers.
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

- `node --check` on the extracted script: pass. The app made no uncaught
  console errors; network was the document, avatar images when a sheet opened,
  and the deliberate GitHub calls. The mock harness produced deliberate 404s.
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
- First run on a clean test origin: Dusk at 1440 and iOS dark at 390 showed
  only the three-step start sheet; the band, toolbar, ledger and reports were
  `display:none`. The CTA opened and focused the add form, which aligns to the
  820px sheet. Adding an account auto-read it and returned the normal statement.
  A simulated repository/event failure left the account unread and moved the
  sheet to step 2 (Sync); restoring the network and pressing Sync filled the
  statement and removed the sheet. No horizontal overflow at either width.
- Sheet at 390: open, body `scrollWidth 374` equals `clientWidth 374`; footer
  53px, bottom 844 in an 844 viewport; buttons 32px; escape closes.
- Remove/undo at 390: removal closed the sheet, dropped the account, cache,
  readings and activity, and showed an Undo toast. Undo restored the account at
  its original index; account, cache, snapshots and activity compared equal to
  the pre-removal register, and the ledger returned to two rows.
- Undo persistence at 390: removing an account while its sync was still in
  flight let the sync finish and rewrite its cache; the Undo row stayed up. A
  settings toast beside a fresh Undo row left Undo clickable, and Undo restored the
  account, cache, snapshots and activity byte-for-byte. The row hid at 10037ms
  (timer set for 10s) and the account stayed gone. Locking with Undo pending
  cleared both toast rows and kept the removal when unlocked.
- Two removals at 390: both produced one 122px Undo card with two entries and
  two 44px Undo buttons, not two toasts. Undoing the first left the second line
  and restored the ledger order. Removed 5s apart, the first line expired at
  10051ms while the second stayed to 15076ms. Locking with both pending cleared
  the card; neither account returned after unlocking.
- Settings at 1440/1282: Appearance two-up; inputs, custom checkbox, token row
  and danger button align; Paper switch is instant. Saved profiles are a wide
  section with a 466/631px form/list split at 1440; at 390 the grid stacks and a
  profile row wraps its actions with no horizontal overflow.
- Saved profiles: saved "Round-trip check" with 2 accounts, both snapshots,
  30 activity entries and settings. Changed the holder, loaded the profile with
  confirmation; holder, auth name, accounts, snapshots and activity restored and
  the profile stayed. Deleting it left the register intact. Re-saving the same
  name replaced in place and kept the profile id. The saved-profiles empty state
  is shown after deletion.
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
- Remove against GitHub. Add and sync were exercised in this pass, including an
  interrupted read and the first-run sheet transitions.
- Firefox, Safari, a real iOS device, a real touch device, screen readers, and
  the actual iOS zoom rule.
- Concurrent write races beyond the stale-export case, and a separate installed
  browser profile.

Section 12 records the later production pass and supersedes the unrun list
above where the two disagree.

## 12. Production pass — repair, verification and grade

This pass kept the world and the one-file constraint. It repaired failure paths
rather than adding features: the register must not claim a save it did not make,
must not resurrect a removed account, and must not export a different register
from the one on screen.

**Correctness and honesty changes**

- ETags are read from `200` and `304` responses and written back to the cache,
  so the next read reuses `If-None-Match`; the mock exercise went `200` → ETag →
  `304` with no extra snapshot.
- A sync takes a queue snapshot. `syncOne` checks the account object is still
  current before committing activity, cache, snapshots or status; removing an
  account mid-read cannot revive it. The busy row says `READING` and disables its
  own button for a single-row sync, not only for Sync all.
- Register writes are staged through `writeTransaction`: a failed key restores
  the previous raw values of every key in the commit. Add-account is atomic
  across accounts and cache; import/profile load commit auth, accounts, cache,
  snapshots, activity, settings and meta together. A partial write can no longer
  leave storage half-new.
- `registerUnsaved` distinguishes a live, refused register from stored state.
  Export and Save profile read the live register while it is unsaved; a failed
  import can be exported instead of silently exporting the old register. A
  successful full commit clears the flag and the storage warning.
- Import rejects files over 8 MiB, files that are not exports, and exports with
  no valid account; it deduplicates handles case-insensitively, normalises every
  record, filters orphan cache/snapshot/activity records, resets filters, clears
  pending Undo, arms the idle timer and updates the auth holder name. Profile
  load follows the same normalisation and commit path.
- `ghGet` aborts after 15 seconds. A timeout becomes `TIMED OUT` on the row with
  the button re-enabled and an honest notice; a hung request no longer leaves a
  row reading forever.
- Offline disables Sync all, renders `OFFLINE` in the sync note and uses an
  `offline` notice that is cleared only by reconnection. Single-row sync guards
  double clicks and reports `read` only after the read succeeds.
- Settings and passphrase save before mutating or claiming success; a refused
  write leaves the old values and says so. Storage failures surface once, and a
  later successful commit clears the warning.
- Token application is validated against `/rate_limit` before it is accepted;
  a rejected token is not kept. Clearing a token restores the anonymous meter;
  a token limit left in storage is reset on a fresh load because tokens are
  never stored.
- Focus returns to the add button, the restored ledger handle, the sheet remove
  control and the corresponding Undo button. Role and type chips preserve focus
  through their rerender. Zero-count role chips are no longer rendered.
- At this stage the point metric was named `Stars · latest 100 repos` in the
  band, `Stars · 100` in the ledger and `Stars · 100 repos` in the sheet, and the
  reports and docs stated the 100-repository page cap. The follow-up pass made
  all three labels scope-aware and added optional all-repository pagination, so
  this sentence records that pass rather than the current state. The settings
  privacy line names GitHub's avatar host, and the token copy no longer claims
  private repositories will appear.
- An unsaved register keeps a `beforeunload` guard until a full commit succeeds,
  even if the storage notice is dismissed. Add-account is atomic across accounts
  and cache; import/profile load commit auth and all register keys together.

**Exercised on the isolated origin (30 Nov 2026)**

- `node --check` on the extracted script: pass; CSS brace balance: 0; final page
  at 390 has `scrollWidth` 379 with no horizontal overflow.
- Clean setup: empty name, short passphrase and mismatch each produce their own
  gate error; valid setup creates the holder, remember record and first-run
  screen. Add from first run reads profile/repos/events, hides first run and
  says `added and read`.
- Sync: ETag/304 path above; two rapid row-sync clicks produced one read and one
  toast; a removal during Sync all left no cache, snapshot or activity for the
  removed account after the queue finished, and Undo restored the row.
- Import: malformed file, no valid accounts, duplicate/invalid accounts, orphan
  cache/snaps/activity, settings/theme/auth-name propagation, pending Undo
  cleared and the import note. A deliberately blocked import left the tab live
  and unsaved, and Export produced the imported register.
- A dispatched `beforeunload` while that refused register was live had
  `defaultPrevented` true; a successful full commit cleared the guard. The
  point label `Stars · latest 100 repos` fits the 390 band (311px) with
  `scrollWidth` 379 and no horizontal overflow.
- Storage failure: blocking the cache key during add left both storage and the
  ledger unchanged with an error; blocking settings and passphrase writes left
  the old values and stated the failure; a successful sync cleared the warning.
- Timeout: a fetch that never answers produced `TIMED OUT`, the row button
  re-enabled, and the notice ended with one full stop.
- Profiles: save, load, delete, replace; loading clears pending Undo and restores
  holder/auth name. Passphrase: wrong current rejected, change accepted, old
  passphrase rejected at the gate, new passphrase reopened, changed back.
- Lock: auto-lock after the 5-minute setting, lock-on-hide under a simulated
  `visibilitychange`, and gate focus. Token: bad token rejected, good token
  accepted, meter `4,998/5,000`, clear back to `60/60`; a reload with no token
  reset a stored 5,000 limit to 60.
- Sheet: org request, organisations empty state, note save and close focus;
  search, role filtering, type chips and feed account filtering; export shape
  with no auth and no profiles.
- Live GitHub API on the isolated origin (30 Nov 2026): `torvalds` synced
  against `api.github.com` with three `200`s and real profile, repository and
  event data; weak ETags were stored for all three resources, and later syncs
  including one after reload returned `304`s while the cached figures stayed in
  place. Real `X-RateLimit-*` headers drove the meter and reset countdown. A
  direct conditional request showed a `304` still costs one anonymous call, so
  ETags save bodies, not quota. The isolated origin was stopped; the working
  4317 register's storage fingerprint was unchanged.

**Not exercised here**

- Quota exhaustion was not driven for real, because it would block the shared
  IP for the rest of the hour; the quota-spent branch used a GitHub-shaped
  `403`, and the timeout used a stalled transport rather than a GitHub outage.
  Firefox, Safari, a real iOS/touch device, screen readers, and native
  file/confirm dialogs were not used. At this point the 100-repository page was
  still a cap, not pagination; the follow-up pass below adds an opt-in
  all-repositories mode. The app remains one HTML file, now with a dependency-free
  regression harness outside the production file.

**Grades**

| Area | First audit | After this pass |
|---|---:|---:|
| SPEC | 6/10 | 8/10 |
| DESIGN | 4/10 | 5/10 |
| CORRECTNESS | 5/10 | 8/10 |
| QUALITY | 4/10 | 5/10 |
| **Overall production readiness** | **5/10** | **7/10** |

The design and quality caps are deliberate: the single-file architecture is a
product requirement, not an accident, and a local `localStorage` app cannot be
graded as a hosted multi-user service. The repository scope is explicit rather
than implied, and the verification combines manual browser checks with the
harness. Normal and failure paths now agree with what the interface says.

## 13. Follow-up production pass — 30 Nov 2026

This pass kept the printed world and the one-file client, and closed the twelve
operational gaps left by the earlier hardening. The working register on 4317 was
not modified; every live check ran on an isolated 4318 origin.

### Storage and the vault

- Register writes are asynchronous transactions behind one exclusive queue.
  Web Locks extends the queue across tabs; the revision token is checked after
  the lock is held, before touching storage. A transaction writes the whole
  register or rolls back, and bumps the revision only after a successful
  commit. The vault state is frozen before the first await so a late UI event
  cannot change the envelope mid-commit. A second tab gets a non-dismissible
  conflict notice with a Reload action rather than overwriting newer data.
- Encryption at rest is opt-in. The vault key is PBKDF2-SHA-256 at 310,000
  iterations over a dedicated salt, AES-GCM 256 encrypts settings, accounts,
  cache, readings, activity and profiles, and the plaintext register keys are
  dropped on enable. The auth hash, verifier cache, API meter and revision stay
  outside the vault; no session bypass exists while a vault is present.
- Enabling encryption, changing the passphrase and disabling encryption take
  the same exclusive queue. A failed re-wrap restores the old auth and vault
  bytes; a successful passphrase change re-encrypts the vault, bumps the
  revision and drops the now-stale safety copy. Enabling also bumps the revision
  so another plaintext tab cannot save over the new vault.
- A one-slot safety copy is written before import and profile load, and is
  encrypted when the register is. Full backups include saved profiles; normal
  exports do not. Encrypted backups are AES-GCM envelopes with their own salt
  and passphrase and are accepted by the import path.

### Reading, quota and retention

- Full reads fetch profile, repositories and events; Quick skips events. The
  repository scope is the latest 100 or every public repository, paginated at
  100 per request with a 10,000-repository safety ceiling. The scope changes the
  band, ledger and sheet labels rather than claiming both are "all".
- The sync note shows an up-to-this-many-calls estimate; Sync all and a row
  read confirm before spending more than the remaining anonymous quota. A
  configurable freshness window skips recently read accounts, failures expose a
  Retry failed control, and a renamed GitHub login is migrated with its cache,
  snapshots and activity (or rejected if the new handle is already present).
- Snapshot history and activity retention are selectable. Settings writes trim
  the register immediately and persist settings, snaps and activity together.

### Print, accessibility and security

- `@media print` forces the desktop ledger grid, hides navigation, notices,
  sheets and controls, and prints the statement or one account sheet on white.
  The sheet action and the Settings action both use it.
- Forced-colors and reduced-motion rules remain; the status live region,
  conflict role, sort headers, dialog focus trap and chart text alternatives are
  kept. The storage panel exposes usage and persistence as text, not only a bar.
- A CSP meta tag limits scripts and styles to the inline file, images to GitHub
  avatars, and network requests to `api.github.com` and the Cloudflare
  speed-test host. Every API request pins
  `X-GitHub-Api-Version: 2022-11-28`.

### Verification

- Node syntax check on the extracted app script and harness: pass. CSS brace
  balance: 0. Duplicate-ID scan: none.
- Isolated 4318, Chromium: setup; a live Quick + all-repositories read of
  `torvalds` and `final-check` with the pinned API version; vault enable,
  plaintext-key removal, reload, unlock; passphrase change and reload; lock and
  unlock; full backup, normal export, encrypted backup, encrypted import,
  safety restore, profile save; two-tab revision conflict; account removal;
  settings and retention saves. The Full/latest path was exercised in the
  earlier pass; both payloads share the same scheduler.
- `tests/serve.js` + `tests/regression.html` on 4399: 15/15 checks pass —
  setup, settings controls, vault persistence, cross-tab conflict, a forced
  simultaneous vault commit (second tab was held at AES-GCM until the first
  commit engaged), import/safety, profile + full backup, encrypted backup
  round-trip, passphrase re-wrap with a reload under the new passphrase,
  Full/latest sync against an in-frame GitHub mock (rename migration, event
  read, no repository pagination), retry-failed isolation, the quota prompt
  rejected and then accepted, the print-all/print-sheet class lifecycle,
  removing encryption, and CSP/API/accessibility invariants. The harness clears
  only the 4399 origin and makes no GitHub request.
- Not exercised: the native print dialog and PDF output (the class lifecycle
  and media rules were checked, but the dialog was not opened), `file://`
  loading (the browser tool accepts HTTP(S) only), a real GitHub rename
  redirect (the harness uses a mocked API), a >10,000-repository account,
  screen readers, and non-Chromium engines. The live quota was left with calls
  to spare.
