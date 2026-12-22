import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEADERBOARD_LIMIT,
  addLeaderboardEntries,
  calculateScore,
  clearLeaderboard,
  evaluateGuess,
  loadLeaderboard,
  mergeKeyboardState,
  rankPlayers,
  saveLeaderboard,
  sortAndCapLeaderboard,
} from '../src/game/scoring.js';
import { WORDS, isValidWord } from '../src/game/words.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('curated dictionary contains 450+ unique uppercase 5-letter words', () => {
  assert.ok(WORDS.length >= 450, `Expected >= 450 words, got ${WORDS.length}`);
  for (const w of WORDS) {
    assert.match(w, /^[A-Z]{5}$/);
  }
  assert.equal(isValidWord('slate'), true);
  assert.equal(isValidWord('ZZZZZ'), false);
});

test('evaluateGuess handles exact, present, and absent letters', () => {
  const result = evaluateGuess('CRANE', 'CRATE');
  assert.deepEqual(
    result.map((c) => c.status),
    ['exact', 'exact', 'exact', 'absent', 'exact']
  );
});

test('evaluateGuess handles duplicate letters without over-counting', () => {
  // Guess: EERIE, Target: CRANE -> E(4) exact, R(2) present, extra E's at 0 and 1 absent.
  const res1 = evaluateGuess('EERIE', 'CRANE');
  assert.deepEqual(
    res1.map((c) => c.status),
    ['absent', 'absent', 'present', 'absent', 'exact']
  );

  // Target has one L at index 1 (SLATE); guess has two L's (LLAMA) -> index 0 absent, index 1 exact.
  const res2 = evaluateGuess('LLAMA', 'SLATE');
  assert.deepEqual(
    res2.map((c) => c.status),
    ['absent', 'exact', 'exact', 'absent', 'absent']
  );

  // Target has two E's (STEEL); guess has two E's (SPEED) -> both exact.
  const res3 = evaluateGuess('SPEED', 'STEEL');
  assert.deepEqual(
    res3.map((c) => c.status),
    ['exact', 'absent', 'exact', 'exact', 'absent']
  );
});

test('mergeKeyboardState enforces exact > present > absent precedence', () => {
  let map = {};
  map = mergeKeyboardState(map, [
    { letter: 'A', status: 'absent' },
    { letter: 'E', status: 'present' },
  ]);
  assert.equal(map.A, 'absent');
  assert.equal(map.E, 'present');

  map = mergeKeyboardState(map, [
    { letter: 'A', status: 'present' },
    { letter: 'E', status: 'absent' }, // must not downgrade
  ]);
  assert.equal(map.A, 'present');
  assert.equal(map.E, 'present');

  map = mergeKeyboardState(map, [
    { letter: 'E', status: 'exact' },
  ]);
  assert.equal(map.E, 'exact');

  map = mergeKeyboardState(map, [
    { letter: 'E', status: 'present' }, // must not downgrade
  ]);
  assert.equal(map.E, 'exact');
});

test('calculateScore computes base 100 + 25 per unused guess', () => {
  assert.deepEqual(calculateScore(true, 1), {
    baseScore: 100,
    unusedGuesses: 5,
    bonusScore: 125,
    totalScore: 225,
  });
  assert.deepEqual(calculateScore(true, 4), {
    baseScore: 100,
    unusedGuesses: 2,
    bonusScore: 50,
    totalScore: 150,
  });
  assert.deepEqual(calculateScore(true, 6), {
    baseScore: 100,
    unusedGuesses: 0,
    bonusScore: 0,
    totalScore: 100,
  });
  assert.deepEqual(calculateScore(false, 6), {
    baseScore: 0,
    unusedGuesses: 0,
    bonusScore: 0,
    totalScore: 0,
  });
});

test('rankPlayers handles competition ties cleanly', () => {
  const ranked = rankPlayers([
    { id: 'p1', name: 'Ava', solved: true, guessesUsed: 3, score: 175 },
    { id: 'p2', name: 'Ben', solved: true, guessesUsed: 3, score: 175 },
    { id: 'p3', name: 'Kai', solved: true, guessesUsed: 5, score: 125 },
    { id: 'p4', name: 'Mia', solved: false, guessesUsed: 6, score: 0 },
  ]);

  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].isWinner, true);
  assert.equal(ranked[1].rank, 1);
  assert.equal(ranked[1].isWinner, true);
  assert.equal(ranked[2].rank, 3);
  assert.equal(ranked[2].isWinner, false);
  assert.equal(ranked[3].rank, 4);
  assert.equal(ranked[3].isWinner, false);
});

test('leaderboard sorts, caps at Top 10, flags added IDs, and persists', () => {
  const raw = Array.from({ length: 12 }, (_, idx) => ({
    id: `e-${idx}`,
    name: `P${idx}`,
    score: 100 + idx * 10,
    mode: idx % 2 === 0 ? 'solo' : 'pass',
    guessesUsed: 4,
    date: `2026-12-${String(idx + 1).padStart(2, '0')}T12:00:00Z`,
  }));

  const capped = sortAndCapLeaderboard(raw);
  assert.equal(capped.length, LEADERBOARD_LIMIT);
  assert.equal(capped[0].score, 210);
  assert.equal(capped[9].score, 120);

  const { entries, addedIds } = addLeaderboardEntries(capped, [
    { name: 'Champion', score: 225, mode: 'solo', guessesUsed: 1 },
    { name: 'LowRun', score: 100, mode: 'pass', guessesUsed: 6 },
  ]);
  assert.equal(entries.length, LEADERBOARD_LIMIT);
  assert.equal(entries[0].name, 'Champion');
  assert.equal(addedIds.length, 1);

  const storage = createMockStorage();
  saveLeaderboard(storage, entries);
  const loaded = loadLeaderboard(storage);
  assert.equal(loaded.length, LEADERBOARD_LIMIT);
  assert.equal(loaded[0].name, 'Champion');

  clearLeaderboard(storage);
  assert.deepEqual(loadLeaderboard(storage), []);
});
