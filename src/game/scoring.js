/**
 * Pure scoring, evaluation, keyboard merging, ranking, and leaderboard helpers
 * for Five Letters (Five Dice Collection).
 */

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const BASE_SOLVE_SCORE = 100;
export const UNUSED_GUESS_BONUS = 25;
export const LEADERBOARD_LIMIT = 10;
export const LEADERBOARD_STORAGE_KEY = 'five_letters_leaderboard_v1';

const KEY_PRECEDENCE = {
  absent: 1,
  present: 2,
  exact: 3,
};

/**
 * Two-pass evaluation of a 5-letter guess against the target word.
 * Guarantees duplicate letters are never over-counted as "present".
 *
 * @param {string} guessInput
 * @param {string} targetInput
 * @returns {Array<{ letter: string, status: 'exact' | 'present' | 'absent' }>}
 */
export function evaluateGuess(guessInput, targetInput) {
  const guess = String(guessInput ?? '').trim().toUpperCase();
  const target = String(targetInput ?? '').trim().toUpperCase();

  if (guess.length !== WORD_LENGTH || target.length !== WORD_LENGTH) {
    throw new Error(`Both guess and target must be ${WORD_LENGTH} letters.`);
  }

  const statuses = Array(WORD_LENGTH).fill('absent');
  const remainingCounts = new Map();

  // Pass 1: mark exact matches and tally unmatched target letters.
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === target[i]) {
      statuses[i] = 'exact';
    } else {
      const ch = target[i];
      remainingCounts.set(ch, (remainingCounts.get(ch) ?? 0) + 1);
    }
  }

  // Pass 2: mark present matches only while remaining count > 0.
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (statuses[i] === 'exact') continue;
    const ch = guess[i];
    const count = remainingCounts.get(ch) ?? 0;
    if (count > 0) {
      statuses[i] = 'present';
      remainingCounts.set(ch, count - 1);
    }
  }

  return Array.from({ length: WORD_LENGTH }, (_, i) => ({
    letter: guess[i],
    status: statuses[i],
  }));
}

/**
 * Merges a row evaluation into a keyboard letter-state map using strict
 * precedence: exact > present > absent.
 *
 * @param {Record<string, 'exact' | 'present' | 'absent'>} currentMap
 * @param {Array<{ letter: string, status: 'exact' | 'present' | 'absent' }>} evaluation
 * @returns {Record<string, 'exact' | 'present' | 'absent'>}
 */
export function mergeKeyboardState(currentMap, evaluation) {
  const next = { ...(currentMap ?? {}) };
  for (const cell of evaluation) {
    const letter = cell.letter.toUpperCase();
    const prevStatus = next[letter];
    const prevRank = prevStatus ? KEY_PRECEDENCE[prevStatus] ?? 0 : 0;
    const nextRank = KEY_PRECEDENCE[cell.status] ?? 0;
    if (nextRank > prevRank) {
      next[letter] = cell.status;
    }
  }
  return next;
}

/**
 * Computes score breakdown for a completed player round.
 * Formula: base 100 + 25 per unused guess when solved; 0 when missed.
 *
 * @param {boolean} solved
 * @param {number} guessesUsed
 * @param {number} [maxGuesses=MAX_GUESSES]
 * @returns {{ baseScore: number, unusedGuesses: number, bonusScore: number, totalScore: number }}
 */
export function calculateScore(solved, guessesUsed, maxGuesses = MAX_GUESSES) {
  if (!solved) {
    return {
      baseScore: 0,
      unusedGuesses: 0,
      bonusScore: 0,
      totalScore: 0,
    };
  }
  const safeUsed = Math.min(maxGuesses, Math.max(1, guessesUsed));
  const unusedGuesses = maxGuesses - safeUsed;
  const bonusScore = unusedGuesses * UNUSED_GUESS_BONUS;
  return {
    baseScore: BASE_SOLVE_SCORE,
    unusedGuesses,
    bonusScore,
    totalScore: BASE_SOLVE_SCORE + bonusScore,
  };
}

/**
 * Ranks players for the Results screen with proper competition tie handling.
 * Highest score wins; ties share the same rank (e.g., 1, 1, 3) and are both
 * flagged with `isWinner: true` if tied for first.
 *
 * @param {Array<{ id: string, name: string, solved: boolean, guessesUsed: number, score: number, baseScore?: number, bonusScore?: number, unusedGuesses?: number, targetWord?: string }>} players
 */
export function rankPlayers(players) {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.solved !== b.solved) return a.solved ? -1 : 1;
    if (a.solved && b.solved && a.guessesUsed !== b.guessesUsed) {
      return a.guessesUsed - b.guessesUsed;
    }
    return String(a.name).localeCompare(String(b.name));
  });

  const topScore = sorted.length > 0 ? sorted[0].score : 0;
  let currentRank = 1;

  return sorted.map((player, index) => {
    if (index > 0) {
      const prev = sorted[index - 1];
      const isTie = prev.score === player.score && prev.solved === player.solved && prev.guessesUsed === player.guessesUsed;
      if (!isTie) {
        currentRank = index + 1;
      }
    }
    return {
      ...player,
      rank: currentRank,
      isWinner: player.score === topScore && player.solved && topScore > 0,
    };
  });
}

/**
 * Sorts leaderboard entries descending by score, then ascending by guessesUsed,
 * then newest first by timestamp, and caps at LEADERBOARD_LIMIT (10).
 *
 * @param {Array<object>} entries
 * @returns {Array<object>}
 */
export function sortAndCapLeaderboard(entries) {
  return [...entries]
    .filter((entry) => entry && typeof entry.score === 'number' && Number.isFinite(entry.score))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const ag = typeof a.guessesUsed === 'number' ? a.guessesUsed : MAX_GUESSES + 1;
      const bg = typeof b.guessesUsed === 'number' ? b.guessesUsed : MAX_GUESSES + 1;
      if (ag !== bg) return ag - bg;
      const at = Date.parse(a.date ?? '') || 0;
      const bt = Date.parse(b.date ?? '') || 0;
      return bt - at;
    })
    .slice(0, LEADERBOARD_LIMIT);
}

/**
 * Adds one or more new run entries to the leaderboard, returns the updated
 * capped Top 10 list and the IDs of newly added entries that made the Top 10.
 *
 * @param {Array<object>} existingEntries
 * @param {Array<{ name: string, score: number, mode: 'solo' | 'pass', guessesUsed: number, date?: string }>} newEntries
 * @returns {{ entries: Array<object>, addedIds: string[] }}
 */
export function addLeaderboardEntries(existingEntries, newEntries) {
  const stamp = Date.now();
  const normalizedNew = newEntries
    .filter((entry) => entry && entry.score > 0)
    .map((entry, idx) => ({
      id: entry.id ?? `fl-${stamp}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      name: String(entry.name ?? 'Player').trim() || 'Player',
      score: Math.max(0, Math.round(entry.score)),
      mode: entry.mode === 'pass' ? 'pass' : 'solo',
      guessesUsed: entry.guessesUsed ?? MAX_GUESSES,
      date: entry.date ?? new Date(stamp).toISOString(),
    }));

  const candidateIds = new Set(normalizedNew.map((e) => e.id));
  const merged = sortAndCapLeaderboard([...(existingEntries ?? []), ...normalizedNew]);
  const addedIds = merged.filter((e) => candidateIds.has(e.id)).map((e) => e.id);

  return { entries: merged, addedIds };
}

/**
 * Loads the persisted Top 10 leaderboard safely from a Storage-like object.
 * @param {{ getItem: (k: string) => string | null }} storage
 * @returns {Array<object>}
 */
export function loadLeaderboard(storage) {
  if (!storage || typeof storage.getItem !== 'function') return [];
  try {
    const raw = storage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortAndCapLeaderboard(parsed) : [];
  } catch {
    return [];
  }
}

/**
 * Saves the leaderboard safely to a Storage-like object.
 * @param {{ setItem: (k: string, v: string) => void }} storage
 * @param {Array<object>} entries
 * @returns {Array<object>}
 */
export function saveLeaderboard(storage, entries) {
  const capped = sortAndCapLeaderboard(entries);
  if (storage && typeof storage.setItem === 'function') {
    try {
      storage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(capped));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }
  return capped;
}

/**
 * Clears the persisted leaderboard.
 * @param {{ removeItem: (k: string) => void }} storage
 */
export function clearLeaderboard(storage) {
  if (storage && typeof storage.removeItem === 'function') {
    try {
      storage.removeItem(LEADERBOARD_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
}
