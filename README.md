# DUFF: Do the Uncomfortable Frequently, Fearlessly

A comfort-zone challenge app. You answer a short questionnaire, pick a path (Challenger: "Do the Uncomfortable", or Explorer: "Do the Unknown"), and get one challenge a day from a ladder that climbs only when your own reflections say you're ready.

Live site: https://magic-penguin.github.io/DUFF/

## Run it

The code uses ES modules, so open it over http (double-clicking `index.html` will not work):

```
python3 -m http.server 8000
# then open http://localhost:8000
```

## Run the tests (Node 22, nothing to install)

```
node tests/run.js           # prints ALL PASSED, or the failures
node tests/demo-defect.js   # plants bugs in a temporary copy and shows the tests catching them
node tools/progression-study.js   # simulation that compares level-up rules
```

## Deploy

GitHub Pages serves the repo root. Bump `VERSION` in `sw.js` when you change files so installed copies refresh.

## Map

| Path | What it is |
|---|---|
| `index.html` | Page shell and CSS; loads `src/main.js` |
| `src/data.js` | Challenges, questionnaire, labels (no logic) |
| `src/state.js` | Saved state, validation of saved data, localStorage |
| `src/settings.js` | User settings (text size, daily limit) in their own storage key |
| `src/engine.js` | Rules: placement, ladders, reflection gate, daily deal, daily limit |
| `src/coach.js` | Reply shown after a reflection |
| `src/cloud.js` | Firebase accounts, sync and friends (the only file that knows Firebase) |
| `src/friends.js` | What friends can see, invite codes, checking data from other people |
| `src/views.js`, `ui.js`, `html.js`, `device.js` | Screens and small helpers |
| `src/main.js` | Wiring, events, service worker |
| `tests/` | Automated tests, plus `demo-defect.js` |
| `tools/` | The level-up rule simulation |
| `privacy.html`, `firestore-rules.txt` | Privacy policy; the Firestore rules in use |
