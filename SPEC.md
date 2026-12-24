# Five Letters — Specification

## Purpose

Five Letters is a client-side five-letter deduction game in the Five Dice Collection. It uses original naming and presentation; do not use another game's name, logo, daily-word branding, or lookalike presentation.

Live site: https://718labs.github.io/five-letters/

## Current features

- Solo Run for one player, with the player name remembered in `localStorage`.
- Local Pass & Play for 2–6 players on one device, with custom names, a player roster strip, and turn-handoff cues.
- Six guesses to find a five-letter target word.
- Interactive 5×6 letter grid with flip and shake animations.
- On-screen QWERTY keyboard and physical keyboard support.
- Exact, present, and absent letter feedback with two-pass duplicate-letter evaluation.
- Keyboard state precedence: exact over present over absent.
- Curated built-in dictionary of more than 450 common five-letter words.
- Optional strict-dictionary guessing (off by default; rejection message explains how to edit or turn strict off, so a valid guess outside the list never feels stuck).
- Scoring of 100 base points plus 25 points per unused guess.
- Ranked final standings with solved/missed status, target-word reveal, guesses used, score breakdown, and tie support.
- Unified local Top 10 leaderboard across solo and pass-and-play games.
- Web Audio feedback with a mute toggle.
- Built-in Rules and Style Guide views.
- Responsive layout for phone, tablet, and desktop.

## Product and UX rules

- The game should feel playful, clean, and modern, with rounded corners and comfortable spacing.
- Keep the Five Dice Collection visual language without copying another game's presentation.
- Player data and high scores stay in the browser; there is no account or server-side storage.
- Keep the site usable as a static GitHub Pages deployment with relative asset paths.

## Technical shape

- Zero-build vanilla HTML, CSS, and ES modules.
- `index.html` is the entry point.
- `src/app.js` renders the UI and handles events.
- `src/game/state.js` owns game and turn transitions.
- `src/game/scoring.js` owns guess evaluation, scoring, standings, and leaderboard helpers.
- `src/game/words.js` owns the curated dictionary and word selection/validation.
- `src/styles/tokens.css` and `src/styles/app.css` own design tokens and presentation.
- Tests use Node's built-in test runner: `npm test`.
- Syntax checks: `npm run check`.
- GitHub Pages serves the repository root from the `main` branch. There is no build command or build-output directory.

## Open items

- Decide whether the dictionary should expand beyond the current curated word list.
- Decide whether Five Letters remains a free traffic/tool product or later joins a paid collection tier.

## PWA (installable)
- `manifest.webmanifest`: standalone display, theme/background from game
  tokens, 192/512 `any` icons + 512 `maskable` icon (safe-zone padded).
- `sw.js`: precaches the app shell (index, versioned CSS/JS, manifest,
  icons); cache-first static assets, network-first navigation with cache
  fallback; `skipWaiting`/`clients.claim`; old caches deleted on activate.
- Cache name is tied to the asset version (`?v=20261223-fl03` in
  `index.html`): **bump the asset version and the `sw.js` CACHE name
  together** on every CSS/JS change, or installed PWAs keep stale assets.
- Install affordance:
- Rules/help includes permanent “Install on your phone” instructions
  (Android, iPhone/iPad Safari, desktop Chrome/Edge). `beforeinstallprompt` button where supported; iOS
  Share → Add to Home Screen hint. Dismissible, remembered in
  localStorage; hidden when already running standalone.
