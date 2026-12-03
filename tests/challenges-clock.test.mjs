import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clockLabel, newClock, timeLeft, validClock } from '../dist/clock.js';
import { challengeGame, placementFen, sharedLesson } from '../dist/challenges.js';

test('el reloj usa el tiempo transcurrido y conserva el saldo del rival al restaurar', () => {
  for (const minutes of [3, 5, 10]) {
    const clock = newClock(minutes, 100);
    assert.ok(validClock(JSON.parse(JSON.stringify(clock))));
    assert.equal(timeLeft(clock, 'w', 'w', 1600), minutes * 60000 - 1500);
    assert.equal(timeLeft(clock, 'b', 'w', 1600), minutes * 60000);
    assert.equal(timeLeft(clock, 'w', 'w', 1000000), 0);
    clock.since = null;
    assert.equal(timeLeft(clock, 'w', 'w', 1000000), minutes * 60000);
  }
  assert.equal(clockLabel(59001), '1:00');
  assert.equal(newClock(0), null);
  assert.equal(validClock({minutes: 3}), false);
});

test('el enlace conserva turno, pista y coronación al reconstruir el ejercicio', () => {
  const fen = '7k/8/8/8/8/8/p7/7K b - - 0 1';
  assert.equal(placementFen(challengeGame(fen).board(), 'b'), fen);
  const hash = '#reto=' + encodeURIComponent(JSON.stringify([fen, 'a2a1n', 'Corona en caballo', '¡Mira a1!']));
  const lesson = sharedLesson(hash);
  assert.equal(lesson.hint, '¡Mira a1!');
  assert.deepEqual(lesson.solutions, ['a2a1n']);
  assert.throws(() => sharedLesson(hash.replace('a2a1n', 'b2a1n')));
});

test('el editor rechaza reyes ausentes o contiguos, peones coronados y un jaque al bando que acaba de jugar', () => {
  for (const fen of ['8/8/8/8/8/8/P7/7K', '8/8/8/8/8/8/P6k/7K', 'P6k/8/8/8/8/8/8/7K', '7k/8/8/8/8/8/7R/7K']) {
    assert.throws(() => challengeGame(fen + ' w - - 0 1'));
  }
});
