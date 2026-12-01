import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {Game} from '../dist/engine.js';

const catalog = JSON.parse(readFileSync(new URL('../dist/data/catalog.json', import.meta.url)));
for (const lesson of catalog.lessons) {
  test(lesson.title, () => {
    const game = new Game(lesson.fen);
    assert.equal(game.turn(), 'w');
    assert.ok(lesson.solutions.length);
    for (const move of lesson.solutions) {
      assert.ok(game.moves().includes(move), 'Movimiento ilegal: ' + move);
    }
  });
}
