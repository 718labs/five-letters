import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addLetter,
  advanceToNextPlayer,
  createGameState,
  getActivePlayer,
  getStandings,
  removeLetter,
  submitGuess,
} from '../src/game/state.js';

function typeWord(state, word) {
  let next = state;
  for (const ch of word) {
    next = addLetter(next, ch).state;
  }
  return next;
}

test('Solo Run handles short word, invalid dictionary word, and win', () => {
  let state = createGameState({
    mode: 'solo',
    playerNames: ['Alex'],
    strictDictionary: true,
    targetWords: ['SLATE'],
  });

  // Short word rejected
  state = typeWord(state, 'CAT');
  let res = submitGuess(state);
  assert.equal(res.ok, false);
  assert.equal(res.error, 'too_short');

  // Remove back to empty and submit non-dictionary word
  state = removeLetter(removeLetter(removeLetter(state).state).state).state;
  state = typeWord(state, 'ZZZZZ');
  res = submitGuess(state);
  assert.equal(res.ok, false);
  assert.equal(res.error, 'not_in_dictionary');

  // Clear and submit valid non-matching guess
  for (let i = 0; i < 5; i += 1) state = removeLetter(state).state;
  state = typeWord(state, 'CRANE');
  res = submitGuess(state);
  assert.equal(res.ok, true);
  assert.equal(res.solved, false);
  assert.equal(res.gameOver, false);
  state = res.state;

  // Submit exact target on guess 2 -> score 100 + 4*25 = 200
  state = typeWord(state, 'SLATE');
  res = submitGuess(state);
  assert.equal(res.ok, true);
  assert.equal(res.solved, true);
  assert.equal(res.gameOver, true);
  assert.equal(res.state.phase, 'gameover');
  assert.equal(getActivePlayer(res.state).score, 200);
});

test('Solo Run detects loss after 6 wrong guesses', () => {
  let state = createGameState({
    mode: 'solo',
    playerNames: ['Alex'],
    strictDictionary: false,
    targetWords: ['TIGER'],
  });

  for (let i = 0; i < 6; i += 1) {
    state = typeWord(state, 'CLOUD');
    const res = submitGuess(state);
    assert.equal(res.ok, true);
    state = res.state;
  }

  assert.equal(state.phase, 'gameover');
  assert.equal(getActivePlayer(state).solved, false);
  assert.equal(getActivePlayer(state).score, 0);
  assert.equal(getActivePlayer(state).guessesUsed, 6);
});

test('Pass & Play progresses turns across players with handoff and final standings', () => {
  let state = createGameState({
    mode: 'pass',
    playerNames: ['Sam', 'Jordan', 'Taylor'],
    strictDictionary: true,
    targetWords: ['BRICK', 'FLAME', 'OCEAN'],
  });

  assert.equal(state.players.length, 3);
  assert.equal(getActivePlayer(state).name, 'Sam');

  // Sam solves on guess 1 (225 pts)
  state = typeWord(state, 'BRICK');
  let res = submitGuess(state);
  assert.equal(res.ok, true);
  assert.equal(res.state.phase, 'handoff');
  assert.equal(res.state.nextPlayerIndex, 1);

  state = advanceToNextPlayer(res.state);
  assert.equal(state.phase, 'playing');
  assert.equal(getActivePlayer(state).name, 'Jordan');

  // Jordan solves on guess 2 (200 pts)
  state = typeWord(state, 'CRANE');
  state = submitGuess(state).state;
  state = typeWord(state, 'FLAME');
  res = submitGuess(state);
  assert.equal(res.state.phase, 'handoff');
  assert.equal(res.state.nextPlayerIndex, 2);

  state = advanceToNextPlayer(res.state);
  assert.equal(getActivePlayer(state).name, 'Taylor');

  // Taylor solves on guess 1 (225 pts) -> ties Sam for 1st
  state = typeWord(state, 'OCEAN');
  res = submitGuess(state);
  assert.equal(res.gameOver, true);
  assert.equal(res.state.phase, 'gameover');

  const standings = getStandings(res.state);
  assert.equal(standings[0].rank, 1);
  assert.equal(standings[0].score, 225);
  assert.equal(standings[0].isWinner, true);
  assert.equal(standings[1].rank, 1);
  assert.equal(standings[1].score, 225);
  assert.equal(standings[1].isWinner, true);
  assert.equal(standings[2].rank, 3);
  assert.equal(standings[2].name, 'Jordan');
  assert.equal(standings[2].score, 200);
});

test('Pass & Play clamps player count between 2 and 6', () => {
  const two = createGameState({ mode: 'pass', playerNames: ['OnlyOne'] });
  assert.equal(two.players.length, 2);

  const six = createGameState({
    mode: 'pass',
    playerNames: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  });
  assert.equal(six.players.length, 6);
});

test('row advances after each accepted guess; rejected guess explains strict toggle', async () => {
  const { createGameState, addLetter, submitGuess } = await import('../src/game/state.js');
  let s = createGameState({ targetWords: ['APPLE'], strictDictionary: true });
  for (const w of ['ADIEU', 'CRANE']) {
    for (const ch of w) s = addLetter(s, ch).state;
    const r = submitGuess(s);
    assert.equal(r.ok, true, w);
    s = r.state;
  }
  assert.equal(s.players[0].guesses.length, 2);
  assert.equal(s.players[0].currentInput, '');
  let s2 = createGameState({ targetWords: ['APPLE'], strictDictionary: true });
  for (const ch of 'ZZZZZ') s2 = addLetter(s2, ch).state;
  const r2 = submitGuess(s2);
  assert.equal(r2.ok, false);
  assert.match(r2.message, /Strict: ON/);
});

test('common guesses CODES/BAKED accepted in strict mode', async () => {
  const { isValidWord } = await import('../src/game/words.js');
  for (const w of ['CODES','BAKED','CRANE','CHECK','ADIEU']) assert.equal(isValidWord(w), true, w);
  assert.equal(isValidWord('ZZZZZ'), false);
});
