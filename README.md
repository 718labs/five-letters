# Five Letters

A fast, tactile five-letter deduction game in the **Five Dice Collection**, deployed directly as a static GitHub Pages site with zero build step.

## Features

- **Home / Start Screen**: Five Letters brand mark and wordmark, Solo Run (remembers your player name in `localStorage`), Local Pass & Play (2–6 players with custom name inputs), quick links to Rules and the Style Guide, and a unified Top 10 High Scores Leaderboard across both modes.
- **Active Game Screen**: Active player badge, `Guess X of 6` counter, scrollable Pass & Play player roster strip, 5×6 interactive letter grid with flip/shake animations, two-pass duplicate-letter evaluation, interactive on-screen QWERTY keyboard plus physical keyboard support, optional strict dictionary toggle, curated 450+ word dictionary, Web Audio feedback mute toggle, and Pass & Play turn handoff cues.
- **Game Over / Results Screen**: Ranked standings with solved/missed status, target word reveal, guesses used, score breakdown (`100` base + `25` per unused guess), Warm Amber winner highlights with tie support, and updated Top 10 Leaderboard with `NEW` badges.
- **Rules & Style Guide Views**: Built-in color-coded rules walkthrough and live interactive component/token preview.

## Project Structure

```text
five-letters/
├── README.md
├── SPEC.md
├── STYLE_GUIDE.md
├── package.json
├── index.html
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon-32x32.png
│   ├── favicon.ico
│   └── logo.svg
├── src/
│   ├── app.js
│   ├── game/
│   │   ├── scoring.js
│   │   ├── state.js
│   │   └── words.js
│   └── styles/
│       ├── app.css
│       └── tokens.css
└── tests/
    ├── scoring.test.js
    └── state.test.js
```

## Running Tests & Syntax Checks

Requires Node.js 18+.

```bash
node --test tests/scoring.test.js tests/state.test.js
node --check src/app.js
```

Or via npm scripts:

```bash
npm test
npm run check
```

## Deployment

The live site is https://718labs.github.io/five-letters/.

GitHub Pages serves this repository directly from the root of the `main` branch. There is no build command and no separate build-output directory: `index.html`, `src/`, and `public/` are deployed as static files.
