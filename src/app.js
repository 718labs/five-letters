import './pwa.js?v=20261223-fl03';
/**
 * Five Letters — Main UI Controller (Five Dice Collection)
 * Pure ES module with zero build step.
 */

import { WORDS } from './game/words.js?v=20261223-fl03';
import {
  addLeaderboardEntries,
  clearLeaderboard,
  loadLeaderboard,
  saveLeaderboard,
} from './game/scoring.js?v=20261223-fl03';
import {
  MIN_PLAYERS,
  MAX_PLAYERS,
  addLetter,
  advanceToNextPlayer,
  createGameState,
  getActivePlayer,
  getStandings,
  removeLetter,
  submitGuess,
} from './game/state.js?v=20261223-fl03';

const STORAGE_KEYS = {
  soloName: 'five_letters_solo_name_v1',
  passNames: 'five_letters_pass_names_v1',
  muted: 'five_letters_muted_v1',
  strict: 'five_letters_strict_v1',
};

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

const ICONS = {
  book: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  palette: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/><circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/><circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/><circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/></svg>',
  volumeOn: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>',
  volumeOff: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  home: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  users: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  trophy: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.7V17c0 .6-.5 1-1 1.2C7.8 18.8 7 20.3 7 22"/><path d="M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2.1 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>',
  backspace: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>',
  arrowRight: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
};

function safeGet(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage contexts.
  }
}

function loadSavedPassNames() {
  try {
    const raw = safeGet(STORAGE_KEYS.passNames, '');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === MAX_PLAYERS) {
        return parsed.map((name, idx) => String(name ?? '').trim() || `Player ${idx + 1}`);
      }
    }
  } catch {
    // Fall through to defaults.
  }
  return Array.from({ length: MAX_PLAYERS }, (_, idx) => `Player ${idx + 1}`);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDate(isoString) {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
}

/* Synthesized Web Audio feedback */
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  playTone(freq, durationMs, type = 'triangle', gainPeak = 0.08, delaySec = 0) {
    try { this.playToneInner(freq, durationMs, type, gainPeak, delaySec); } catch { /* audio must never block play */ }
  }
  playToneInner(freq, durationMs, type = 'triangle', gainPeak = 0.08, delaySec = 0) {
    if (appState.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  tap() {
    this.playTone(420, 45, 'sine', 0.045);
  }

  invalid() {
    this.playTone(170, 120, 'sawtooth', 0.05);
    this.playTone(145, 140, 'sawtooth', 0.05, 0.09);
  }

  reveal(hasExact) {
    this.playTone(hasExact ? 520 : 340, 80, 'triangle', 0.055);
  }

  win() {
    this.playTone(523.25, 120, 'triangle', 0.08, 0);
    this.playTone(659.25, 120, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 200, 'triangle', 0.09, 0.2);
  }

  miss() {
    this.playTone(260, 160, 'sine', 0.06, 0);
    this.playTone(205, 240, 'sine', 0.06, 0.14);
  }
}

const sound = new SoundEngine();

const appState = {
  view: 'home', // 'home' | 'game' | 'results' | 'rules' | 'style-guide'
  mode: 'solo', // 'solo' | 'pass'
  soloName: safeGet(STORAGE_KEYS.soloName, 'Player 1') || 'Player 1',
  passCount: 2,
  passNames: loadSavedPassNames(),
  strictDictionary: safeGet(STORAGE_KEYS.strict, 'false') === 'true',
  muted: safeGet(STORAGE_KEYS.muted, 'false') === 'true',
  leaderboard: loadLeaderboard(window.localStorage),
  confirmClearLeaderboard: false,
  newlyAddedIds: [],
  game: null,
  toast: { type: 'idle', text: '' },
  shakeRow: -1,
  revealRow: -1,
  lastModePlayed: 'solo',
};

const rootEl = document.getElementById('app');

function setToast(type, text) {
  appState.toast = { type, text };
}

function renderTopbar() {
  return `
    <header class="topbar">
      <button type="button" class="brand-link" data-action="go-home" aria-label="Five Letters home">
        <img src="./public/logo.svg" alt="" class="brand-logo" width="38" height="38" />
        <span>
          <span class="brand-wordmark">Five Letters</span>
          <span class="brand-sub">Five Dice Collection</span>
        </span>
      </button>
      <div class="topbar-actions">
        <button type="button" class="icon-btn ${appState.view === 'rules' ? 'is-active' : ''}" data-action="go-rules" title="Rules &amp; How to Play" aria-label="Rules and How to Play">
          ${ICONS.book}
        </button>
        <button type="button" class="icon-btn ${appState.view === 'style-guide' ? 'is-active' : ''}" data-action="go-style-guide" title="Style Guide" aria-label="Style Guide">
          ${ICONS.palette}
        </button>
        <button type="button" class="icon-btn ${appState.muted ? '' : 'is-active'}" data-action="toggle-mute" title="${appState.muted ? 'Unmute audio' : 'Mute audio'}" aria-label="${appState.muted ? 'Unmute audio' : 'Mute audio'}">
          ${appState.muted ? ICONS.volumeOff : ICONS.volumeOn}
        </button>
      </div>
    </header>
  `;
}

function renderLeaderboardCard({ entries, highlightIds = [], showClear = false }) {
  const highlightSet = new Set(highlightIds);
  const rowsHtml = entries.length === 0
    ? `<div class="empty-state">No high scores yet. Finish a Solo Run or Pass &amp; Play match to claim #1.</div>`
    : `<ol class="leaderboard-list">
        ${entries.map((entry, idx) => {
          const isTop = idx === 0;
          const isNew = highlightSet.has(entry.id);
          const modeLabel = entry.mode === 'pass' ? 'Pass & Play' : 'Solo';
          const modeClass = entry.mode === 'pass' ? 'badge-amber' : 'badge-emerald';
          return `
            <li class="lb-row ${isTop ? 'is-top' : ''}">
              <span class="lb-rank">#${idx + 1}</span>
              <div class="lb-player">
                <div class="lb-name">
                  ${escapeHtml(entry.name)}
                  ${isNew ? '<span class="badge badge-amber" style="margin-left:6px;padding:1px 7px;font-size:10px;">NEW</span>' : ''}
                </div>
                <div class="lb-meta">
                  <span>${escapeHtml(formatDate(entry.date))}</span>
                  <span>•</span>
                  <span>${entry.guessesUsed}/6 guesses</span>
                </div>
              </div>
              <span class="badge ${modeClass}">${modeLabel}</span>
              <span class="lb-score">${entry.score}</span>
            </li>
          `;
        }).join('')}
      </ol>`;

  let resetHtml = '';
  if (showClear && entries.length > 0) {
    if (appState.confirmClearLeaderboard) {
      resetHtml = `
        <div class="row" style="gap:6px;">
          <button type="button" class="btn btn-danger btn-sm" data-action="confirm-clear-lb">Confirm</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="cancel-clear-lb">Cancel</button>
        </div>
      `;
    } else {
      resetHtml = `<button type="button" class="btn btn-ghost btn-sm" data-action="ask-clear-lb">Clear</button>`;
    }
  }

  return `
    <section class="card stack-sm" aria-labelledby="lb-heading">
      <div class="row-between">
        <div class="row" style="gap:8px;">
          ${ICONS.trophy}
          <h2 id="lb-heading" class="h2">Top 10 High Scores</h2>
        </div>
        ${resetHtml}
      </div>
      ${rowsHtml}
    </section>
  `;
}

function renderHome() {
  const modeSetup = appState.mode === 'solo'
    ? `
      <div class="field">
        <label class="field-label" for="solo-name-input">Player Name</label>
        <input
          id="solo-name-input"
          class="text-input"
          type="text"
          maxlength="20"
          autocomplete="nickname"
          placeholder="Player 1"
          value="${escapeHtml(appState.soloName)}"
          data-role="solo-name"
        />
      </div>
    `
    : `
      <div class="stack-sm">
        <div class="row-between">
          <span class="field-label">Players (2–6)</span>
          <div class="count-picker" role="group" aria-label="Select number of players">
            ${Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i).map((count) => `
              <button type="button" class="count-chip ${appState.passCount === count ? 'is-active' : ''}" data-action="set-pass-count" data-count="${count}">
                ${count}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="player-inputs-grid">
          ${Array.from({ length: appState.passCount }, (_, idx) => `
            <div class="field">
              <label class="field-label" for="pass-name-${idx}">Player ${idx + 1}</label>
              <input
                id="pass-name-${idx}"
                class="text-input"
                type="text"
                maxlength="20"
                placeholder="Player ${idx + 1}"
                value="${escapeHtml(appState.passNames[idx] ?? `Player ${idx + 1}`)}"
                data-role="pass-name"
                data-index="${idx}"
              />
            </div>
          `).join('')}
        </div>
      </div>
    `;

  return `
    ${renderTopbar()}
    <main class="stack">
      <section class="hero">
        <img src="./public/logo.svg" alt="Five Letters logo" class="hero-logo" width="72" height="72" />
        <h1 class="display-title">Five Letters</h1>
        <span class="collection-pill">
          <span class="collection-dot" aria-hidden="true"></span>
          Part of the Five Dice Collection
        </span>
      </section>

      <section class="card stack">
        <div class="mode-tabs" role="tablist" aria-label="Game mode">
          <button type="button" role="tab" aria-selected="${appState.mode === 'solo'}" class="mode-tab ${appState.mode === 'solo' ? 'is-active' : ''}" data-action="set-mode" data-mode="solo">
            ${ICONS.user} Solo Run
          </button>
          <button type="button" role="tab" aria-selected="${appState.mode === 'pass'}" class="mode-tab ${appState.mode === 'pass' ? 'is-active' : ''}" data-action="set-mode" data-mode="pass">
            ${ICONS.users} Local Pass &amp; Play
          </button>
        </div>

        ${modeSetup}

        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
          <button type="button" class="toggle-pill ${appState.strictDictionary ? 'is-on' : ''}" data-action="toggle-strict" aria-pressed="${appState.strictDictionary}">
            <span>Strict word list:</span>
            <strong>${appState.strictDictionary ? 'ON' : 'OFF'}</strong>
          </button>
          <span class="muted" style="font-size:0.8rem;">${WORDS.length} built-in 5-letter words</span>
        </div>

        <button type="button" class="btn btn-primary btn-block" data-action="start-game">
          ${ICONS.play} Start Game
        </button>
      </section>

      ${renderLeaderboardCard({ entries: appState.leaderboard, showClear: true })}

      <footer class="footer-links">
        <button type="button" class="btn btn-ghost" data-action="go-rules">${ICONS.book} Rules &amp; Scoring</button>
        <button type="button" class="btn btn-ghost" data-action="go-style-guide">${ICONS.palette} Style Guide</button>
      </footer>
    </main>
  `;
}

function renderGame() {
  const game = appState.game;
  if (!game) return renderHome();
  const activePlayer = getActivePlayer(game);
  const guessNumber = Math.min(game.maxGuesses, activePlayer.guesses.length + (activePlayer.finished ? 0 : 1));

  const rosterHtml = game.mode === 'pass'
    ? `
      <div class="roster-strip" aria-label="Player roster">
        ${game.players.map((player, idx) => `
          <div class="roster-chip ${idx === game.activePlayerIndex && game.phase === 'playing' ? 'is-active' : ''} ${player.finished ? 'is-done' : ''}">
            <span>${escapeHtml(player.name)}</span>
            <span class="roster-score">${player.finished ? player.score : `${player.guesses.length}/6`}</span>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const handoffHtml = game.phase === 'handoff' && game.nextPlayerIndex !== null
    ? `
      <div class="handoff-bar" role="status">
        <div>
          <div style="font-weight:700;color:var(--color-amber);">
            ${escapeHtml(game.lastResult?.playerName ?? 'Player')}
            ${game.lastResult?.solved ? `solved it (+${game.lastResult.score} pts)!` : `missed "${escapeHtml(game.lastResult?.word ?? '')}".`}
          </div>
          <div style="font-size:0.875rem;color:var(--color-ivory);">
            Up next: <strong>${escapeHtml(game.players[game.nextPlayerIndex].name)}</strong>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="next-player">
          Ready ${ICONS.arrowRight}
        </button>
      </div>
    `
    : '';

  const rowsHtml = Array.from({ length: game.maxGuesses }, (_, rowIdx) => {
    const submitted = activePlayer.guesses[rowIdx];
    const isCurrent = !activePlayer.finished && rowIdx === activePlayer.guesses.length;
    const isShake = rowIdx === appState.shakeRow;
    const isReveal = rowIdx === appState.revealRow;

    const tilesHtml = Array.from({ length: game.lettersPerWord }, (_, colIdx) => {
      if (submitted) {
        const cell = submitted.evaluation[colIdx];
        const delay = isReveal ? `style="animation-delay:${colIdx * 70}ms;"` : '';
        return `<div class="tile is-${cell.status} ${isReveal ? 'is-reveal' : ''}" ${delay}>${escapeHtml(cell.letter)}</div>`;
      }
      if (isCurrent) {
        const ch = activePlayer.currentInput[colIdx] ?? '';
        return `<div class="tile ${ch ? 'is-filled' : ''}">${escapeHtml(ch)}</div>`;
      }
      return `<div class="tile"></div>`;
    }).join('');

    return `<div class="board-row ${isShake ? 'is-shake' : ''}">${tilesHtml}</div>`;
  }).join('');

  const keyboardHtml = KEYBOARD_ROWS.map((row) => `
    <div class="kb-row">
      ${row.map((key) => {
        if (key === 'ENTER') {
          return `<button type="button" class="kb-key is-wide" data-key="ENTER">ENTER</button>`;
        }
        if (key === 'BACK') {
          return `<button type="button" class="kb-key is-wide" data-key="BACK" aria-label="Backspace">${ICONS.backspace}</button>`;
        }
        const status = activePlayer.keyboardState[key];
        return `<button type="button" class="kb-key ${status ? `is-${status}` : ''}" data-key="${key}">${key}</button>`;
      }).join('')}
    </div>
  `).join('');

  const toastClass = appState.toast.type === 'error'
    ? 'toast-error'
    : appState.toast.type === 'success'
      ? 'toast-success'
      : appState.toast.type === 'info'
        ? 'toast-info'
        : 'toast-idle';

  return `
    ${renderTopbar()}
    <main class="stack" style="gap:12px;">
      <div class="game-status-bar">
        <div class="row" style="gap:10px;flex-wrap:wrap;">
          <span class="badge badge-emerald">${escapeHtml(activePlayer.name)}</span>
          <span class="mono muted" style="font-size:0.9rem;">Guess ${guessNumber} of ${game.maxGuesses}</span>
        </div>
        <div class="row" style="gap:8px;">
          <button type="button" class="toggle-pill ${game.strictDictionary ? 'is-on' : ''}" data-action="toggle-strict-game" aria-pressed="${game.strictDictionary}">
            Strict: <strong>${game.strictDictionary ? 'ON' : 'OFF'}</strong>
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="go-home">${ICONS.home} Home</button>
        </div>
      </div>

      ${rosterHtml}
      ${handoffHtml}

      <div class="toast ${toastClass}" role="status" aria-live="polite">
        ${appState.toast.text ? escapeHtml(appState.toast.text) : 'Type or tap letters to guess the 5-letter word.'}
      </div>

      <div class="board-wrap">
        <div class="board" aria-label="5 by 6 letter grid">
          ${rowsHtml}
        </div>
      </div>

      <div class="keyboard" aria-label="On-screen keyboard">
        ${keyboardHtml}
      </div>
    </main>
  `;
}

function renderResults() {
  const game = appState.game;
  if (!game) return renderHome();
  const standings = getStandings(game);
  const winners = standings.filter((p) => p.isWinner);
  const headline = winners.length === 0
    ? 'Round Complete'
    : winners.length > 1
      ? `Tie for 1st: ${winners.map((w) => w.name).join(' & ')}`
      : `${winners[0].name} wins!`;

  return `
    ${renderTopbar()}
    <main class="stack">
      <section class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <div class="muted" style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;">
              ${game.mode === 'pass' ? 'Local Pass & Play Results' : 'Solo Run Results'}
            </div>
            <h1 class="h1" style="margin-top:4px;">${escapeHtml(headline)}</h1>
          </div>
          <span class="badge ${winners.length > 0 ? 'badge-amber' : 'badge-slate'}">
            ${winners.length > 1 ? 'Tie Game' : winners.length === 1 ? 'Winner' : 'No Solves'}
          </span>
        </div>

        <div class="standings-list">
          ${standings.map((p) => `
            <div class="standing-card ${p.isWinner ? 'is-winner' : ''}">
              <div class="stack-sm" style="gap:4px;">
                <div class="row" style="gap:8px;flex-wrap:wrap;">
                  <span class="mono muted">#${p.rank}</span>
                  <strong>${escapeHtml(p.name)}</strong>
                  ${p.solved
                    ? '<span class="badge badge-emerald">Solved</span>'
                    : '<span class="badge badge-crimson">Missed</span>'}
                  ${p.isWinner ? '<span class="badge badge-amber">Winner</span>' : ''}
                </div>
                <div class="muted" style="font-size:0.85rem;">
                  Target: <span class="mono" style="color:var(--color-ivory);">${escapeHtml(p.targetWord)}</span>
                  • Guesses: <span class="mono">${p.guessesUsed}/6</span>
                  ${p.solved ? `• Breakdown: <span class="mono">${p.baseScore} + (${p.unusedGuesses}×25 = ${p.bonusScore})</span>` : '• 0 pts'}
                </div>
              </div>
              <div class="standing-score">${p.score}</div>
            </div>
          `).join('')}
        </div>

        <div class="row" style="gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="flex:1;" data-action="play-again">${ICONS.play} Play Again</button>
          <button type="button" class="btn btn-secondary" style="flex:1;" data-action="go-home">${ICONS.home} Home</button>
        </div>
      </section>

      ${renderLeaderboardCard({ entries: appState.leaderboard, highlightIds: appState.newlyAddedIds, showClear: false })}
    </main>
  `;
}

function renderRules() {
  return `
    ${renderTopbar()}
    <main class="stack">
      <section class="card stack">
        <div class="row-between">
          <h1 class="h1">Rules &amp; Scoring</h1>
          <button type="button" class="btn btn-secondary btn-sm" data-action="go-home">Back</button>
        </div>
        <p style="margin:0;color:var(--color-muted);">
          Guess the secret 5-letter word in 6 tries or fewer. After each guess, every tile flips to reveal how close you are using two-pass duplicate-letter evaluation.
        </p>

        <div class="stack-sm" style="gap:12px;">
          <div class="row" style="gap:12px;">
            <div class="tile tile-mini is-exact">S</div>
            <div>
              <strong>Felt Emerald — Exact Match</strong>
              <div class="muted" style="font-size:0.875rem;">The letter is in the secret word and in the correct spot.</div>
            </div>
          </div>
          <div class="row" style="gap:12px;">
            <div class="tile tile-mini is-present">A</div>
            <div>
              <strong>Warm Amber — Wrong Spot</strong>
              <div class="muted" style="font-size:0.875rem;">The letter is in the secret word, but in a different column.</div>
            </div>
          </div>
          <div class="row" style="gap:12px;">
            <div class="tile tile-mini is-absent">T</div>
            <div>
              <strong>Slate — Not in Word</strong>
              <div class="muted" style="font-size:0.875rem;">The letter is not in the secret word (or all copies are already matched).</div>
            </div>
          </div>
        </div>

        <div class="card" style="background-color:var(--color-bg);box-shadow:none;">
          <h2 class="h2" style="margin-bottom:8px;">Scoring Formula</h2>
          <p style="margin:0;color:var(--color-muted);font-size:0.95rem;">
            Solving the word earns a <strong style="color:var(--color-ivory);">100-point base</strong> plus <strong style="color:var(--color-amber);">25 bonus points per unused guess</strong>:
          </p>
          <div class="row-wrap" style="margin-top:10px;">
            <span class="badge badge-emerald mono">1/6 = 225</span>
            <span class="badge badge-emerald mono">2/6 = 200</span>
            <span class="badge badge-emerald mono">3/6 = 175</span>
            <span class="badge badge-amber mono">4/6 = 150</span>
            <span class="badge badge-amber mono">5/6 = 125</span>
            <span class="badge badge-slate mono">6/6 = 100</span>
            <span class="badge badge-crimson mono">Miss = 0</span>
          </div>
        </div>
      </section>

      <section class="card stack">
        <h2 class="h2" style="margin:0;">Install on your phone</h2>
        <ul style="margin:0;padding-left:20px;color:var(--color-muted);display:flex;flex-direction:column;gap:8px;">
          <li><strong>Android:</strong> Tap <strong>Install app</strong> when it appears, or open the browser menu and choose <strong>Install app</strong>.</li>
          <li><strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong> button, then <strong>Add to Home Screen</strong>.</li>
          <li><strong>Desktop Chrome / Edge:</strong> Click the install icon in the address bar.</li>
        </ul>
        <p style="margin:0;color:var(--color-muted);">Installed, the game opens full-screen and works offline. Your stats stay on this device.</p>
      </section>
    </main>
  `;
}

function renderStyleGuide() {
  const swatches = [
    { name: 'Deep Slate', hex: '#0F172A' },
    { name: 'Elevated Slate', hex: '#1E293B' },
    { name: 'Border Slate', hex: '#334155' },
    { name: 'Felt Emerald', hex: '#10B981' },
    { name: 'Warm Amber', hex: '#F59E0B' },
    { name: 'Ivory', hex: '#F8FAFC' },
    { name: 'Muted Slate', hex: '#94A3B8' },
    { name: 'Crimson', hex: '#EF4444' },
  ];

  return `
    ${renderTopbar()}
    <main class="stack">
      <section class="card stack">
        <div class="row-between">
          <div>
            <h1 class="h1">Five Dice Collection Style Guide</h1>
            <p class="muted" style="margin:4px 0 0;font-size:0.875rem;">Shared design tokens powering Five Dice and Five Letters.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="go-home">Back</button>
        </div>

        <h2 class="h2">Color Tokens</h2>
        <div class="swatch-grid">
          ${swatches.map((s) => `
            <div class="swatch">
              <div class="swatch-color" style="background:${s.hex};"></div>
              <div class="swatch-info">
                <strong>${s.name}</strong>
                <div class="mono muted">${s.hex}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <h2 class="h2">Typography</h2>
        <div class="stack-sm">
          <div class="display-title">Space Grotesk Bold — 32px / 1.15</div>
          <div class="h1">Heading 1 — 24px / 1.25</div>
          <div class="h2">Heading 2 — 20px / 1.3</div>
          <p style="margin:0;color:var(--color-muted);">Inter Regular Body — 16px / 1.5 for readable instructions and UI copy.</p>
          <div class="mono" style="font-size:1.25rem;">JetBrains Mono Medium — 0123456789 (tabular-nums)</div>
        </div>

        <h2 class="h2">Buttons</h2>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary">Primary</button>
          <button type="button" class="btn btn-secondary">Secondary</button>
          <button type="button" class="btn btn-ghost">Ghost</button>
          <button type="button" class="btn btn-primary" disabled>Disabled</button>
        </div>

        <h2 class="h2">Logo Mark</h2>
        <div class="row" style="gap:16px;">
          <img src="./public/logo.svg" alt="Five Letters logo" width="64" height="64" />
          <div class="muted" style="font-size:0.875rem;">
            Flat vector SVG (<code>public/logo.svg</code>) depicting 5 stylized rounded letter tiles in Ivory, Felt Emerald, and Warm Amber on Deep Slate.
          </div>
        </div>
      </section>
    </main>
  `;
}

function render() {
  if (appState.view === 'home') {
    rootEl.innerHTML = renderHome();
  } else if (appState.view === 'game') {
    rootEl.innerHTML = renderGame();
  } else if (appState.view === 'results') {
    rootEl.innerHTML = renderResults();
  } else if (appState.view === 'rules') {
    rootEl.innerHTML = renderRules();
  } else if (appState.view === 'style-guide') {
    rootEl.innerHTML = renderStyleGuide();
  }
}

function startNewGame() {
  let names;
  if (appState.mode === 'solo') {
    const clean = appState.soloName.trim() || 'Player 1';
    appState.soloName = clean;
    safeSet(STORAGE_KEYS.soloName, clean);
    names = [clean];
  } else {
    names = Array.from({ length: appState.passCount }, (_, idx) => {
      const clean = (appState.passNames[idx] ?? '').trim() || `Player ${idx + 1}`;
      return clean;
    });
    safeSet(STORAGE_KEYS.passNames, JSON.stringify(appState.passNames));
  }

  appState.lastModePlayed = appState.mode;
  appState.newlyAddedIds = [];
  appState.shakeRow = -1;
  appState.revealRow = -1;
  appState.confirmClearLeaderboard = false;
  setToast('idle', '');
  appState.game = createGameState({
    mode: appState.mode,
    playerNames: names,
    strictDictionary: appState.strictDictionary,
  });
  appState.view = 'game';
  render();
}

function finalizeGameIfOver() {
  const game = appState.game;
  if (!game || game.phase !== 'gameover') return;

  const standings = getStandings(game);
  const newEntries = standings
    .filter((p) => p.solved && p.score > 0)
    .map((p) => ({
      name: p.name,
      score: p.score,
      mode: game.mode,
      guessesUsed: p.guessesUsed,
      date: new Date().toISOString(),
    }));

  const { entries, addedIds } = addLeaderboardEntries(appState.leaderboard, newEntries);
  appState.leaderboard = saveLeaderboard(window.localStorage, entries);
  appState.newlyAddedIds = addedIds;
  appState.view = 'results';
  render();
}

function handleLetterInput(key) {
  if (appState.view !== 'game' || !appState.game) return;
  if (appState.game.phase !== 'playing') return;

  if (key === 'BACK') {
    const { state, accepted } = removeLetter(appState.game);
    if (accepted) {
      appState.game = state;
      if (appState.toast.type === 'error') setToast('idle', '');
      render();
      sound.tap();
    }
    return;
  }

  if (key === 'ENTER') {
    const rowIdx = getActivePlayer(appState.game).guesses.length;
    const result = submitGuess(appState.game);
    if (!result.ok) {
      appState.shakeRow = rowIdx;
      setToast('error', result.message);
      render();
      sound.invalid();
      window.setTimeout(() => {
        appState.shakeRow = -1;
      }, 420);
      return;
    }

    appState.game = result.state;
    appState.revealRow = rowIdx;
    const hasExact = result.evaluation.some((cell) => cell.status === 'exact');

    if (result.solved) {
      setToast('success', `Solved in ${rowIdx + 1}/6!`);
    } else if (result.finished) {
      const target = appState.game.lastResult?.word ?? '';
      setToast('error', `Out of guesses — the word was ${target}.`);
    } else {
      setToast('idle', '');
    }

    render();
    if (result.solved) sound.win();
    else if (result.finished) sound.miss();
    else sound.reveal(hasExact);
    window.setTimeout(() => {
      appState.revealRow = -1;
      if (result.gameOver) {
        finalizeGameIfOver();
      }
    }, result.gameOver ? 750 : 520);
    return;
  }

  if (/^[A-Z]$/.test(key)) {
    const { state, accepted } = addLetter(appState.game, key);
    if (accepted) {
      appState.game = state;
      if (appState.toast.type === 'error') setToast('idle', '');
      render();
      sound.tap();
    }
  }
}

/* Event Delegation */
rootEl.addEventListener('click', (event) => {
  const keyBtn = event.target.closest('[data-key]');
  if (keyBtn) {
    handleLetterInput(keyBtn.dataset.key);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const { action } = actionEl.dataset;

  switch (action) {
    case 'go-home':
      appState.confirmClearLeaderboard = false;
      appState.view = 'home';
      render();
      break;
    case 'go-rules':
      appState.view = 'rules';
      render();
      break;
    case 'go-style-guide':
      appState.view = 'style-guide';
      render();
      break;
    case 'toggle-mute':
      appState.muted = !appState.muted;
      safeSet(STORAGE_KEYS.muted, String(appState.muted));
      render();
      break;
    case 'set-mode':
      appState.mode = actionEl.dataset.mode === 'pass' ? 'pass' : 'solo';
      render();
      break;
    case 'set-pass-count':
      appState.passCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number(actionEl.dataset.count) || 2));
      render();
      break;
    case 'toggle-strict':
      appState.strictDictionary = !appState.strictDictionary;
      safeSet(STORAGE_KEYS.strict, String(appState.strictDictionary));
      render();
      break;
    case 'toggle-strict-game':
      if (appState.game) {
        appState.strictDictionary = !appState.strictDictionary;
        appState.game = { ...appState.game, strictDictionary: appState.strictDictionary };
        safeSet(STORAGE_KEYS.strict, String(appState.strictDictionary));
        setToast('info', `Strict word list turned ${appState.strictDictionary ? 'ON' : 'OFF'}.`);
        render();
      }
      break;
    case 'start-game':
      startNewGame();
      break;
    case 'play-again':
      appState.mode = appState.lastModePlayed;
      startNewGame();
      break;
    case 'next-player':
      if (appState.game) {
        appState.game = advanceToNextPlayer(appState.game);
        setToast('idle', '');
        render();
      }
      break;
    case 'ask-clear-lb':
      appState.confirmClearLeaderboard = true;
      render();
      break;
    case 'cancel-clear-lb':
      appState.confirmClearLeaderboard = false;
      render();
      break;
    case 'confirm-clear-lb':
      clearLeaderboard(window.localStorage);
      appState.leaderboard = [];
      appState.confirmClearLeaderboard = false;
      render();
      break;
    default:
      break;
  }
});

rootEl.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.dataset.role === 'solo-name') {
    appState.soloName = input.value;
    safeSet(STORAGE_KEYS.soloName, input.value);
  } else if (input.dataset.role === 'pass-name') {
    const idx = Number(input.dataset.index);
    if (!Number.isNaN(idx) && idx >= 0 && idx < MAX_PLAYERS) {
      appState.passNames[idx] = input.value;
      safeSet(STORAGE_KEYS.passNames, JSON.stringify(appState.passNames));
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (appState.view !== 'game') return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (event.key === 'Enter') {
    event.preventDefault();
    if (appState.game?.phase === 'handoff') {
      appState.game = advanceToNextPlayer(appState.game);
      setToast('idle', '');
      render();
    } else {
      handleLetterInput('ENTER');
    }
    return;
  }

  if (event.key === 'Backspace') {
    event.preventDefault();
    handleLetterInput('BACK');
    return;
  }

  if (/^[a-zA-Z]$/.test(event.key)) {
    handleLetterInput(event.key.toUpperCase());
  }
});

render();
