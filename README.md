# gacha-tracker

Personal gacha currency tracker (static site, GitHub Pages).

- `index.html` — NTE, ZZZ, Genshin, GFL2, CZN, Endfield, Nikke, Stella Sora, WuWa, HSR cards
- `js/tracker-app.mjs` — tracker rendering, browser events, local persistence, themes, backup, and optional Drive sync
- `js/tracker-core.mjs` — game configuration and DOM-free calculations/sync rules; imported directly by the Node tests
- `css/history.css` — shared presentation for the CZN and ZZZ history pages
- `czn.html` — Chaos Zero Nightmare 5★ rescue history: pull log (pity per 5★), stats, pity histogram, luck-over-time chart, roster. History autosaves locally; add/remove/undo entries or import/export the full list as text.
- `zzz.html` — Zenless Zone Zero S-Rank Agent history; separate local history with the shared page implementation in `js/history-page.js`.
- No backend, values save in browser `localStorage`
- Export JSON / Import JSON buttons in the header back up and restore tracker values plus CZN and ZZZ histories as a `.json` file

Run the dependency-free checks with `node test/calc.test.js`, `node test/czn.test.js`, `node test/zzz.test.js`, `node test/nav.test.js`, and `node test/entrypoint.test.js`.


## Todo
- [x] Store CZN rescue history in localStorage instead of hard-coded array.
- [x] Include CZN rescue history from localStorage in the Google Drive appData backup.
- [x] Add the ZZZ S-Rank Agent history page using the shared external history-page script.
- [x] Keep the personal ZZZ history file out of the repository; upload it through the page after publication.
- [x] Include ZZZ pull history in the Google Drive appData sync
- [x] Include CZN and ZZZ pull history in the JSON file export and import
