# hand-off — gacha-tracker

Personal static web app tracking gacha currencies across 10 games. Converted from a Google Sheet. Multi-page static site, no backend, GitHub Pages.

## Links & locations

| | |
|---|---|
| Live site | https://medawa01.github.io/gacha-tracker/ |
| Repo | https://github.com/medawa01/gacha-tracker (public — free plan has no Pages on private repos) |
| Local repo (canonical, branch `main`) | `G:\Downloads\opencode\gacha-tracker\` |
| Source sheet | `G:\Downloads\opencode\GI.xlsx`, sheet `GCH` — blocks repeat every 4 cols: F NTE, J ZZZ, N Genshin, R GFL2, V CZN, Z Endfield, AD Nikke, AH Stella Sora, AL WuWa, AP HSR |
| Scratch (superseded, never publish) | `G:\Downloads\opencode\{draft,nte-draft,zzz-draft}.html` |

## How it works

- `index.html` — tracker shell and pre-paint theme bootstrap. Loads `js/tracker-app.mjs` as an ES module.
- `js/tracker-app.mjs` — DOM rendering, event handling, local persistence, backup, Drive sync, and theme behavior.
- `js/tracker-core.mjs` — game configuration plus DOM-free calculations, validation, sync decisions, and formatters. This is the testable domain seam imported by the app and `test/calc.test.js`.
- `czn.html` and `zzz.html` — CZN rescue and ZZZ S-Rank history pages. Both use `css/history.css` and `js/history-page.js`, with separate game configs under `js/`.
- `computePulls` / `computeResin` live in the DOM-free `js/tracker-core.mjs`; `calc()` only reads the DOM, calls them, writes the DOM, then persists. Don't put math back into `calc()`.
- `test/calc.test.js` — `node test/calc.test.js`; `test/czn.test.js` and `test/zzz.test.js` test both history configs (no dependencies).
- `assets/*.jpg` — header art, slug = lowercase id (`stella-sora.jpg`); GFL2 uses the animated `assets/gfl2_banner.gif`. `czn.jpg` is reused as the hero band on `czn.html`. `assets/chars/*_s.png` are Lanczos-resized 64x64 transparent portraits used by the CZN pull log; keep the full-size originals alongside them.
- Each card: header banner (game name + ⓘ infotip), result block (deficit / need / progress bar / eff. rolls), five stepper rows (Currency, Rolls, Tokens, Pity, Target — derived pull counts under each label), collapsible Resin timer (last value + timestamp → current / full-in / full-at / X-in).
- Only per-game config changes: `gemPerPull, glitterPerPull, targetMult, deficitPerPull, resinCap, regenMin`.
- State in `localStorage` key `gacha-<ID>`; timer recalculates every 30s. The chosen theme lives in its own key `gacha-theme` (`midnight` | `lime`) so the game data and the export/import JSON format stay untouched. `czn.html` reads the same `gacha-theme` key and the same token block, so both pages switch palettes together.
- Header buttons (top-right, icon-only): **CZN history** (bar-chart icon) links to `czn.html`, **Theme** opens a dropdown to switch palette, **Google Drive** (cloud icon, see Cloud sync) mirrors the data to the user's Drive, **Export JSON** downloads `gacha-tracker-YYYY-MM-DD.json` = `{ "<ID>": {field:value} }` for all ten games — the stored shape verbatim, no envelope or version tag. **Import JSON** writes those keys back to `localStorage`, repaints inputs (`loadState()`) and recalculates. It confirms once, then overwrites only the keys the file names, so a hand-edited or partial file (`{"HSR":{"gems":"999"}}`) works. Status line under the buttons reports the result (accent = done, coral = refused).

## CZN rescue history (`czn.html`)

View and manage the user's Chaos Zero Nightmare 5★ pull history. History lives in `localStorage` key `gacha-czn-pulls`.

- **Migration:** on first visit, the built-in seed (currently empty) initializes `gacha-czn-pulls`. Invalid saved data falls back to that seed; an intentionally empty list remains empty. The original personal history is kept in the repo as `czn-rescue-history.txt` for import by its owner, not as another user's default.
- **Entry shape/order:** oldest → newest. Entry = `{ n:"Name", p:<pity when the 5★ dropped>, ego:"E1" (optional label for dupe pulls) }`. Add appends; Remove always removes the chronologically latest entry, independent of log sort order. Undo restores removed entries in the same session only. `CHARS` maps name → class/attribute/faction for the card meta line; unknown names show “—”.
- **Text import/export:** one entry per line as `Character <pullcount> | E1`; the ` | E1` suffix is optional. Blank lines and lines beginning `#` are ignored. Import validates the complete file before replacing the full history; an empty/comment-only file clears it.
- **Math:** `analyse(pulls)` is DOM-free (same seam as `computePulls`) and feeds every renderer — totals (sum of pity = total rescues), avg/median, best/worst, saved-vs-70, zone counts, 10-wide histogram buckets (bar colour = majority zone), roster aggregation (copies, avg pity, highest ego label). `zoneOf(p)`: ≤29 lucky, 30–57 early, 58–64 soft, 65+ deep (CZN: soft pity 58, hard pity 70).
- **View:** hero band (reuses `assets/czn.jpg`), 8 stat tiles, two hand-built SVG charts (histogram + pity-per-pull scatter with rolling 4-average), the rescue log (grid of pull cards: attribute-coloured monogram avatar, pity bar with zone gradient + soft-pity tick at 58/70, rescue # = running cumulative), roster grid sorted copies-desc, and a rates `<dl>` (160 crystals, 1%, 4★+ every 10, 50/50, Manifest Ego).
- **Order toggle:** Newest/Oldest segmented control; state lives in the URL (`?order=old`), applied via `history.replaceState`. Read on load.
- **Theme:** pre-paint script + `initTheme()` copied from index.html (same `gacha-theme` key). CZN history changes update the shared sync metadata so an open tracker tab schedules Drive sync; the next tracker-page load also reconciles changes. Zone and attribute colours are data colours — identical in all themes.
- **Deploy:** `deploy.yml` stages `index.html czn.html zzz.html assets css js` — new pages and external scripts must be added to that `cp` line or they won't publish.
- Index links to both history pages via bar-chart tool buttons in the header; both history pages link to each other and back to the tracker.

## ZZZ S-Rank history (`zzz.html`)

- Uses the shared view and import/export behavior, with separate config/storage (`gacha-zzz-pulls`) and no built-in sample data. The personal history file is intentionally not part of the repository; import it after publication.
- Tracks Agent S-Rank pity only: 90 hard pity; soft pity is shown from 75 as a community estimate, not an official published threshold. W-Engine history is out of scope.
- Entries support optional `| M1` Mindscape labels. ZZZ validation accepts pity up to 90. Automated tests use representative fixtures and do not read the personal history file.

## Sheet → app values (verified against GI.xlsx computed values)

| Game | gem/pull | token rate | target× | deficit× | resin cap/regen |
|---|---|---|---|---|---|
| NTE | 160 | 24 | 80 | 160 | 240 / 6min* |
| ZZZ | 160 | 20 | 160 | 160 | 240 / 6min |
| Genshin | 160 | 5 | 150 | 160 | 200 / 8min |
| GFL2 | 150 | 30 | 130 | 160 (!) | 260 / 5min |
| CZN | 160 | 10 | 120 | 160 | 314 / 6min |
| Endfield | 500 | 25 | 120 | 160 (!) | 360 / 7.2min |
| Nikke | 300 | 1 | 200 | 300 | none |
| Stella Sora | 300 | 100 | 120 | 160 (!) | none |
| WuWa | 160 | 8 | 150 | 160 | 240 / 6min |
| HSR | 160 | 20 | 150 | 160 | 300 / 6min |

- `*` NTE sheet said 200 cap / 8min; updated to 240 / 6min per web (ntegame.net checklist).
- `(!)` deficit multiplier kept exactly as in the sheet even where it differs from gem cost — user decision; revisit if wrong in-game.
- Labels: sheet's "Gems"/"Starglitter" renamed to "Currency"/"Tokens" (Genshin-specific otherwise). "Target" = desired guaranteed 5-stars; "X" = resin alert threshold (auto-stamps timestamp when Last resin edited).

## Design system (card redesign)

Visual spec: `G:\Downloads\OpenCode\NTE Pull Calculator Card – Redesign Spec.md` (written for one card; applied to all ten). The card was later re-cut to the tighter design in `G:\Downloads\OpenCode\gacha-tracker.css` (design A) — that layout is now the base for **both** themes; only the palette differs.

- **Themes:** one shared layout, two palettes selected by `html[data-theme="midnight"|"lime"]`.
  - Midnight (default): page `#05060B`, card `#0D0F1B`, raised `#161828`, border `#262A40`/`#2A2F48`, divider `#23273D`, text `#ECEEF8`/`#C9CDE3`/`#9AA0BC`, accent `#5CE1E6`, done `#9BF0F3`, warn `#FF9A5C`, hover `#1B1F33`, focus `#161A2C`.
  - Lime: page `#161313`, card `#1c1919`, raised `#232020`, field `#151212`, track `#0f0d0d`, borders `#2d2929`, text `#f5f3f3`/`#cfc9c9`/`#a09a9a`, accent `#76c442`, done `#a8e063`, warn `#ff9a5c`, hover `#262222`, focus `#201d1d`.
  - Shared token names: `--page --card --raised --field --track --border --border-control --divider --txt --soft --muted --acc --acc-done --warn --hover --focus --ov1 --ov2 --ov-info`. `--ov*` are the banner/info scrims (navy vs warm `rgba`), so no hard-coded colour survives outside the token block.
  - Switching: a tiny pre-paint script in `<head>` reads `gacha-theme` and sets `documentElement.dataset.theme` (no flash); `applyTheme()` also updates `<meta name="theme-color">` and the menu's `aria-selected`/check mark. Add a third theme by extending the `THEMES` array — nothing else is theme-specific.
- Fonts: Inter (display/labels) + IBM Plex Mono (numbers/captions) from Google Fonts. Offline falls back to system-ui/monospace. `tabular-nums` on the body.
- Layout (design A): left-aligned `h1` with an accent dot; card radius 8px, no shadow; 64px banner with a 90° gradient scrim; uppercase 14px card titles; **flat result block** (no fill/border); deficit number in `--warn` (coral) while short and `--acc-done` when the goal is reached; muted sub-labels; 36×40 steppers with 66px inputs; resin button with a 3px accent left border; `--raised` resin body; 6px-radius tool buttons. Grid is 5 columns at ≥1280px, else auto-fit ≥270px; max width 1800px.
- Steppers: 36×40 − / 66px input / 36×40 + (`.sinput`). Inputs are `type="text"` + `inputmode="numeric"`, no spinners; raw digits while focused, `Intl`-formatted on blur; − disabled at 0. Values are clamped at ≥ 0; step is 1 (the old native inputs had no `step`).
- Numbers: `rawOf`/`numOf` strip separators on read; `localStorage` always stores raw digits, so old saved values stay valid.
- Layout: 5 columns at ≥1280px viewport, else auto-fit ≥270px. Narrow cards use a container query (`@container (max-width:320px)`) that shrinks the input to 58px and wraps the derived subtext.
- Result block: deficit = `need − pity − eff` (unchanged math); `pullsNeeded` shown in the caption is `target×mult − pity`; bar fill = `eff/pullsNeeded`. Goal-reached states: "pulls spare" (accent) / "goal reached" at 0 — this replaced the old "done ✓" wording.
- Resin timestamps: "Last checked" and "Full at" are read-only computed values, formatted `dd/MM/yy HH:mm` by `fmtStamp()` (locale-independent on purpose). "Last checked" is set only by `CHECKED[p] = nowLocal()` when Last resin is edited — there is no date picker. Storage keeps the old `checked` shape (`YYYY-MM-DDTHH:mm`), so existing saves still load.

## Cloud sync (Google Drive appDataFolder)

Optional mirror of the ten `gacha-<ID>` values and CZN rescue history. Nothing changes for a visitor who never connects: no extra network requests, no libraries loaded.

- **Status (as of 2026-11-06):** live. Merged to `main` as `d12d510` and deployed to Pages; the `GOOGLE_CLIENT_ID` is set (public by design), and the flow was tested end-to-end on `http://localhost:8080` in Firefox — connect, background push, cross-browser pull (`ask` → OK), disconnect. Reminder: `localStorage` is per origin, so the pages origin still holds the real data while the localhost origin was a clean test slate.
- **Storage:** `drivestore@0.2.1` (`https://cdn.jsdelivr.net/npm/drivestore@0.2.1/+esm`, pinned) writes `gacha-tracker.json` inside `appDataFolder` (hidden app-private space; scope `drive.appdata` only — the app can't see any other Drive file). File shape: `{ "v":1, "updatedAt":"<ISO>", "games": <same object as Export JSON>, "czn": <oldest-to-newest rescue list> }`. `czn` is optional when reading older backups; a pull from an older backup preserves the local CZN history. The game Export/Import JSON format is unchanged and still contains only the game map.
- **Auth:** Google Identity Services token client (`https://accounts.google.com/gsi/client`), implicit/token flow — no secret, no backend. drivestore takes an `accessToken` callback; `getToken()` returns the cached token or asks Google again (`prompt:"none"` during auto-sync, interactive only on a click). Tokens last ~1h and there's no refresh token, so after that a silent re-request must succeed or the button turns coral ("sign in again"). The token is cached in `localStorage` key `gacha-sync-token` = `{t, exp}` (exp = expiry minus 60s), so a reload or another tab reuses it with no Google round-trip; `getToken()` re-reads storage on every call, so a token another tab just refreshed is picked up. Trade-off: any script on the origin can read it (scope is `drive.appdata` only, ~1h life). A 401 from Drive drops the stored token inside the `fetch` wrapper in `ensureLibs()`, so drivestore's built-in single 401 retry gets a fresh one. If `localStorage` is unavailable it falls back to a per-tab in-memory token (`cloud.token/exp`). Disconnect revokes the stored token (works in a fresh tab too) and deletes the key.
- **Setup (one-time, needed before the button works):**
  1. Google Cloud Console → new project → *APIs & Services* → enable **Google Drive API**.
  2. *OAuth consent screen*: External; add scope `.../auth/drive.appdata` (non-sensitive). Add yourself as a test user, or publish to Production (no verification needed for this scope).
  3. *Credentials* → Create OAuth client ID → **Web application**. Authorized JavaScript origins: `https://medawa01.github.io` (and `http://localhost:8080` for local testing — `file://` will not work). No redirect URI.
  4. Paste the client id into `GOOGLE_CLIENT_ID` at the top of the `cloud` section. A client id is public by design; it is fine in a public repo.
- **Sync model:** `localStorage` stays the source of truth. `calc()` stamps `modified` (in `gacha-sync` = `{linked, modified, synced}`) only when a game's stored JSON really changed (the first write of defaults and the 30s timer don't count). Edits push after a 3s debounce; the app also syncs on start and when the tab becomes visible (>60s since last). `planSync()` (pure, in `js/tracker-core.mjs`) decides: no remote → push; identical → settle stamps; remote older/equal → push; remote newer → pull, unless this device has unsynced edits or was never linked, then one `confirm()` (OK = take Drive, Cancel = overwrite Drive with this device). Last-write-wins uses device clocks.
- **Button states** (`#syncBtn[data-state]`): `off` (dim) → click connects; `on` (accent) → click opens Sync now / Disconnect; `busy` pulses; `err` (coral) → click retries interactively. Disconnect revokes the in-memory token (if any), sets `linked:false`, keeps local values and leaves the Drive copy untouched.
- **Not synced:** the theme (`gacha-theme`) stays per device.
- **Gotchas:** the GIS popup needs a user gesture, so the libraries are warmed on button hover/focus; once the ~1h token expires, a silent re-auth can be blocked by the browser; the user just clicks the cloud. Edits made in the last 3s before closing the tab may not be pushed (next start reconciles). **Firefox:** `drivestore@0.2.1` (still the newest release) calls the `fetch` you pass it as a method of its own options object, which Gecko rejects with `TypeError: 'fetch' called on an object that does not implement interface Window` on every request — Chrome tolerates it, so an Edge-only check passes and the bug looks like a network/consent failure. `ensureLibs()` therefore passes `fetch:(…a)=>window.fetch(…a)`; keep that wrapper across drivestore bumps, and remember the catch-all now prints `Could not reach Google Drive (<real message>)`. Tests: the `planSync` decision table is in `test/calc.test.js` (8 cases: no remote, identical, Drive older/equal, never-linked, unsynced local edits, plain pull); the surrounding sync flow was exercised with a vm harness + fake store (first link, cancel, silent pull, push, conflict, corrupt remote).

## Anchors — grep these instead of reading the whole file

`js/tracker-app.mjs` owns browser behavior; `js/tracker-core.mjs` owns shared rules. Jump to a named region rather than loading the whole app:

- **CSS:** `/* --- tokens`, `--- page shell`, `--- tools`, `--- theme menu`, `--- cloud sync button states`, `--- card frame`, `--- header banner`, `--- card body`, `--- result block`, `--- input rows`, `--- resin panel`, `--- narrow cards`, `--- motion`
- **History-page CSS:** shared in `css/history.css` for both `czn.html` and `zzz.html`.
- **App JS:** `/* ===== helpers:`, `/* ===== view:`, `/* ===== update:`, `/* ===== backup:`, `/* ===== cloud:`, `/* ===== theme:`, `/* ===== startup:`
- **Core JS:** game data and exported pure functions in `js/tracker-core.mjs`.
- `loadState()` (startup section) is the single "storage → inputs" path: startup and import both call it, then `calcAll()`.
- The **tracker core module** is the seam: it has no DOM or browser storage access, and is tested directly in Node. `render()`/`calc()` are coupled by element ids (`<id>-defPulls`, `<id>-resin`, …) — keep future splits along stable behavior seams rather than mechanically splitting functions.

## Tests

- `node test/calc.test.js` — core calculations and cloud-shape checks (pull counts, deficit, clamps, resin regen, sync decisions, CZN validation/comparison, formatters, config sanity). `node test/czn.test.js` and `node test/zzz.test.js` cover history parsing and rules. All run in Node without browser/DOM stubs or dependencies.
- `node test/entrypoint.test.js` — verifies the static page points to the browser module and its local imports resolve.
- For layout/interaction changes still use the headless Edge check below; for math changes the node suite is enough.

## Workflow rules for this project

- Work locally, commit locally. Push (`git push origin main`) ONLY when the user says "push".
- After push, Pages takes ~1–2 min: `gh api repos/medawa01/gacha-tracker/pages/builds --jq ".[0]"`.
- Live site is JS-rendered; `webfetch` shows only the shell — verify deploys by fetching raw HTML and grepping markers.

## Environment (PC, Win11, PowerShell 5.1)

- Git + gh CLI via winget, but child shells may lack them on PATH (installed after the agent service started) — use full paths: `C:\Program Files\Git\bin\git.exe`, `C:\Program Files\GitHub CLI\gh.exe`.
- No `&&` or `~` in PowerShell; use `;` and full paths.
- Commits as `medawa <medawa01@users.noreply.github.com>`.
- Global skill `web-design-guidelines` installed (`~\.agents\skills\`) — page already audited against it (labels, focus-visible, Intl formatters, landmarks, reduced-motion). Exception: resin timestamps use a deliberate `dd/MM/yy HH:mm` formatter instead of `Intl.DateTimeFormat`, so the minutes stay visible in narrow cards.
- JS check trick: extract `<script>` to a temp file, run `node --check` on it.
- Headless UI check (no browser needed on screen): run Edge headless (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) with `--headless=new --dump-dom --virtual-time-budget=6000 --user-data-dir=<temp>`. Inject a `<script>` into a temp copy of the page that measures/getRect()s things and writes results into a `<pre id="diag">`, then grep the dump. This is how overflow, collisions and stepper behaviour were verified. Pass `--window-size=W,H` as its own argv entry (build the argument list as an array; PowerShell string-concat mangles it and Edge then exits 13).
