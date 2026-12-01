import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyChallenge, fetchGames, parsePgn } from '../dist/chess-com.js';
import { Game } from '../dist/engine.js';
import { southParkName } from '../dist/south-park.js';

test('el reto conserva el turno negro y verifica todas las jugadas hasta el mate', () => {
  const fen = '8/8/2kp4/p4n2/2K1p3/1P2P3/1B3rr1/R1Q4R b - - 0 1';
  const data = {
    title: 'Nowhere to Hide', url: 'https://www.chess.com/daily/2026-12-01',
    publish_time: 1796112000, fen, pgn: '[FEN "' + fen + '"]\n\n1... Rc2+ 2. Qxc2 Rxc2+ 3. Bc3 d5# 0-1',
  };
  const challenge = dailyChallenge(data);
  assert.equal(challenge.id, 'chess-com-2026-12-01');
  assert.deepEqual(challenge.line, ['f2c2', 'c1c2', 'g2c2', 'b2c3', 'd6d5']);
  const game = new Game(challenge.fen);
  assert.equal(game.turn(), 'b');
  for (const move of challenge.line) assert.ok(game.play(move));
  assert.equal(game.status(), 'mate');
  assert.ok(game.board().includes('wk'));
  assert.equal(southParkName('k'), 'Kenny');
  assert.equal(southParkName('p'), 'Cartman');
  assert.throws(() => dailyChallenge({ ...data, url: 'https://example.com/daily/2026-12-01' }));
  assert.throws(() => dailyChallenge({ ...data, fen: fen.replace(' b ', ' w ') }));
});

test('el PGN importa instantáneas con enroques y conserva la notación', () => {
  const replay = parsePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 *');
  assert.equal(replay.positions.length, 11);
  assert.deepEqual(replay.moves[8], { san: 'O-O', uci: 'e1g1' });
  assert.equal(new Game(replay.positions[9]).board()[62], 'wk');
  assert.equal(new Game(replay.positions[8]).board()[60], 'wk');
  assert.throws(() => parsePgn('1. Qz9'));
});

test('el historial mensual identifica el color y filtra variantes', async t => {
  const pgn = '1. f3 e5 2. g4 Qh4# 0-1';
  const game = {
    rules: 'chess', url: 'https://www.chess.com/game/live/123', pgn,
    white: { username: 'Bar', result: 'checkmated' },
    black: { username: 'Foo', result: 'win' },
  };
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'https://api.chess.com/pub/player/foo/games/2026/12');
    return Response.json({ games: [game, { ...game, rules: 'chess960' }] });
  });
  assert.deepEqual(await fetchGames('Foo', '2026-12'), [{
    color: 'b', white: 'Bar', black: 'Foo', result: 'Victoria', url: game.url, pgn,
  }]);
  await assert.rejects(fetchGames('../invalid', '2026-12'));
  assert.equal(fetch.mock.callCount(), 1);
});
