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
    if (lesson.line) {
      assert.ok(lesson.goal.title.trim());
      assert.ok(lesson.goal.detail.trim());
      assert.equal(lesson.stepHints.length, lesson.line.length);
      assert.equal(lesson.stepExplanations.length, lesson.line.length);
      for (const [step, move] of lesson.line.entries()) {
        assert.equal(game.turn(), step % 2 === 0 ? 'w' : 'b');
        assert.ok(lesson.stepExplanations[step].trim());
        if (step % 2 === 0) assert.ok(lesson.stepHints[step]);
        assert.ok(game.play(move), 'Movimiento ilegal en la secuencia: ' + move);
      }
      if (['morphy-mate-opera', 'mate-legal'].includes(lesson.id))
        assert.equal(game.status(), 'mate');
      if (lesson.id === 'apertura-italiana') {
        assert.equal(game.board()[62], 'wk');
        assert.equal(game.board()[61], 'wr');
      }
    }
  });
}
