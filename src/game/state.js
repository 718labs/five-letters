/**
 * Game state & turn progression engine for Five Letters.
 * Supports Solo Run and 2–6 player Local Pass & Play.
 */

import { isValidWord, normalizeWord, pickRandomWord } from './words.js';
import {
  WORD_LENGTH,
  MAX_GUESSES,
  calculateScore,
  evaluateGuess,
  mergeKeyboardState,
  rankPlayers,
} from './scoring.js';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;

/**
 * Creates a fresh game state for Solo Run or Local Pass & Play.
 *
 * @param {object} options
 * @param {'solo' | 'pass'} [options.mode='solo']
 * @param {string[]} [options.playerNames=['Player 1']]
 * @param {boolean} [options.strictDictionary=true]
 * @param {string[]} [options.targetWords] Optional explicit targets for deterministic testing
 * @param {() => number} [options.rng=Math.random]
 */
export function createGameState({
  mode = 'solo',
  playerNames = ['Player 1'],
  strictDictionary = true,
  targetWords = null,
  rng = Math.random,
} = {}) {
  const normalizedMode = mode === 'pass' ? 'pass' : 'solo';

  let names;
  if (normalizedMode === 'solo') {
    const first = String(playerNames[0] ?? 'Player 1').trim() || 'Player 1';
    names = [first];
  } else {
    const count = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, playerNames.length || MIN_PLAYERS));
    names = Array.from({ length: count }, (_, idx) => {
      const trimmed = String(playerNames[idx] ?? '').trim();
      return trimmed || `Player ${idx + 1}`;
    });
  }

  const usedWords = [];
  const players = names.map((name, idx) => {
    let targetWord;
    if (Array.isArray(targetWords) && targetWords[idx]) {
      targetWord = normalizeWord(targetWords[idx]);
    } else {
      targetWord = pickRandomWord(rng, usedWords);
    }
    usedWords.push(targetWord);

    return {
      id: `p${idx + 1}`,
      name,
      targetWord,
      guesses: [],          // Array<{ word: string, evaluation: Array<{ letter, status }> }>
      currentInput: '',
      keyboardState: {},    // Record<letter, 'exact' | 'present' | 'absent'>
      solved: false,
      finished: false,
      guessesUsed: 0,
      baseScore: 0,
      bonusScore: 0,
      unusedGuesses: 0,
      score: 0,
    };
  });

  return {
    mode: normalizedMode,
    strictDictionary: Boolean(strictDictionary),
    maxGuesses: MAX_GUESSES,
    lettersPerWord: WORD_LENGTH,
    players,
    activePlayerIndex: 0,
    phase: 'playing',       // 'playing' | 'handoff' | 'gameover'
    nextPlayerIndex: null,
    lastResult: null,       // { playerName, solved, word, score }
    startedAt: new Date().toISOString(),
  };
}

/**
 * Returns the currently active player object.
 */
export function getActivePlayer(state) {
  return state.players[state.activePlayerIndex];
}

/**
 * Appends a single A–Z letter to the active player's current guess buffer.
 */
export function addLetter(state, rawLetter) {
  if (state.phase !== 'playing') return { state, accepted: false };
  const player = getActivePlayer(state);
  if (!player || player.finished) return { state, accepted: false };

  const letter = normalizeWord(rawLetter);
  if (!/^[A-Z]$/.test(letter) || player.currentInput.length >= state.lettersPerWord) {
    return { state, accepted: false };
  }

  const nextPlayers = state.players.map((p, idx) =>
    idx === state.activePlayerIndex
      ? { ...p, currentInput: p.currentInput + letter }
      : p
  );

  return {
    state: { ...state, players: nextPlayers },
    accepted: true,
  };
}

/**
 * Removes the last character from the active player's current guess buffer.
 */
export function removeLetter(state) {
  if (state.phase !== 'playing') return { state, accepted: false };
  const player = getActivePlayer(state);
  if (!player || player.finished || player.currentInput.length === 0) {
    return { state, accepted: false };
  }

  const nextPlayers = state.players.map((p, idx) =>
    idx === state.activePlayerIndex
      ? { ...p, currentInput: p.currentInput.slice(0, -1) }
      : p
  );

  return {
    state: { ...state, players: nextPlayers },
    accepted: true,
  };
}

/**
 * Submits the active player's current 5-letter guess.
 * Validates length and optional strict dictionary check.
 * Handles win/loss detection and Solo / Pass & Play turn progression.
 */
export function submitGuess(state) {
  if (state.phase !== 'playing') {
    return { state, ok: false, error: 'round_not_active', message: 'Start the next turn to continue.' };
  }

  const player = getActivePlayer(state);
  if (!player || player.finished) {
    return { state, ok: false, error: 'player_finished', message: 'Player turn is already complete.' };
  }

  const guess = normalizeWord(player.currentInput);
  if (guess.length < state.lettersPerWord) {
    return {
      state,
      ok: false,
      error: 'too_short',
      message: `Enter ${state.lettersPerWord} letters.`,
    };
  }

  if (!/^[A-Z]{5}$/.test(guess)) {
    return {
      state,
      ok: false,
      error: 'invalid_chars',
      message: 'Letters A–Z only.',
    };
  }

  if (state.strictDictionary && !isValidWord(guess)) {
    return {
      state,
      ok: false,
      error: 'not_in_dictionary',
      message: `"${guess}" isn't in the word list. Edit it, or tap Strict: ON to allow any word.`,
    };
  }

  const evaluation = evaluateGuess(guess, player.targetWord);
  const nextKeyboard = mergeKeyboardState(player.keyboardState, evaluation);
  const nextGuesses = [...player.guesses, { word: guess, evaluation }];
  const solved = guess === player.targetWord;
  const outOfGuesses = nextGuesses.length >= state.maxGuesses;
  const finished = solved || outOfGuesses;

  let scoreInfo = { baseScore: 0, unusedGuesses: 0, bonusScore: 0, totalScore: 0 };
  if (finished) {
    scoreInfo = calculateScore(solved, nextGuesses.length, state.maxGuesses);
  }

  const updatedPlayer = {
    ...player,
    guesses: nextGuesses,
    currentInput: '',
    keyboardState: nextKeyboard,
    solved,
    finished,
    guessesUsed: nextGuesses.length,
    baseScore: scoreInfo.baseScore,
    bonusScore: scoreInfo.bonusScore,
    unusedGuesses: scoreInfo.unusedGuesses,
    score: scoreInfo.totalScore,
  };

  const nextPlayers = state.players.map((p, idx) =>
    idx === state.activePlayerIndex ? updatedPlayer : p
  );

  let nextPhase = 'playing';
  let nextPlayerIndex = null;
  let lastResult = null;

  if (finished) {
    lastResult = {
      playerName: updatedPlayer.name,
      solved: updatedPlayer.solved,
      word: updatedPlayer.targetWord,
      score: updatedPlayer.score,
      guessesUsed: updatedPlayer.guessesUsed,
    };

    const nextIdx = nextPlayers.findIndex((p, idx) => idx > state.activePlayerIndex && !p.finished);
    if (nextIdx === -1) {
      nextPhase = 'gameover';
    } else if (state.mode === 'pass') {
      nextPhase = 'handoff';
      nextPlayerIndex = nextIdx;
    } else {
      nextPhase = 'gameover';
    }
  }

  return {
    state: {
      ...state,
      players: nextPlayers,
      phase: nextPhase,
      nextPlayerIndex,
      lastResult,
    },
    ok: true,
    evaluation,
    solved,
    finished,
    gameOver: nextPhase === 'gameover',
  };
}

/**
 * Advances from the Pass & Play turn handoff screen to the next player.
 */
export function advanceToNextPlayer(state) {
  if (state.phase !== 'handoff' || state.nextPlayerIndex === null) {
    return state;
  }
  return {
    ...state,
    activePlayerIndex: state.nextPlayerIndex,
    nextPlayerIndex: null,
    phase: 'playing',
  };
}

/**
 * Returns ranked standings for the Results screen.
 */
export function getStandings(state) {
  return rankPlayers(state.players);
}
