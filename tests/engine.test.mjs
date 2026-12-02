import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, chooseMiloMove, chooseMove, nextMiloLevel } from '../dist/engine.js';

function play(game, sequence) {
  for (const move of sequence.split(' ')) assert.ok(game.play(move), move);
}

test('el tablero inicia con veinte jugadas y devuelve una copia', () => {
  const game = new Game();
  assert.equal(game.moves().length, 20);
  assert.deepEqual(game.moves('e2').sort(), ['e2e3', 'e2e4']);
  const board = game.board();
  assert.equal(board.length, 64);
  assert.equal(board[0], 'br');
  assert.equal(board[60], 'wk');
  board[0] = null;
  assert.equal(game.board()[0], 'br');
  assert.equal(game.play('b1b5'), false);
  assert.equal(game.turn(), 'w');
  assert.equal(game.undo(), false);
  play(game, 'e2e4');
  assert.equal(game.turn(), 'b');
  assert.ok(game.undo());
  assert.equal(game.board()[52], 'wp');
});

test('el rey en jaque restringe las jugadas legales', () => {
  const game = new Game('4r1k1/8/8/1B6/8/8/8/4K3 w - - 0 1');
  assert.equal(game.status(), 'check');
  assert.equal(game.play('b5a4'), false);
  assert.ok(game.play('b5e2'));
});

test('mate, ahogado y material insuficiente terminan la partida', () => {
  const game = new Game();
  play(game, 'f2f3 e7e5 g2g4');
  assert.equal(chooseMove(game), 'd8h4');
  play(game, 'd8h4');
  assert.equal(game.status(), 'mate');
  assert.equal(chooseMove(game), null);
  assert.equal(new Game('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1').status(), 'stalemate');
  assert.equal(new Game('k7/8/8/8/8/8/4B3/4K3 w - - 0 1').status(), 'draw');
});

test('enroque mueve las dos piezas y exige un camino seguro', () => {
  const game = new Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  play(game, 'e1g1 e8c8');
  assert.equal(game.board()[61], 'wr');
  assert.equal(game.board()[3], 'br');
  assert.ok(game.undo());
  assert.ok(game.undo());
  assert.equal(game.board()[63], 'wr');
  const attacked = new Game('k4r2/8/8/8/8/8/8/4K2R w K - 0 1');
  assert.equal(attacked.play('e1g1'), false);
});

test('captura al paso y clavada al rey', () => {
  const game = new Game();
  play(game, 'e2e4 a7a6 e4e5 d7d5 e5d6');
  assert.equal(game.board()[27], null);
  assert.equal(game.board()[19], 'wp');
  assert.ok(game.undo());
  assert.equal(game.board()[27], 'bp');
  const pinned = new Game('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
  assert.equal(pinned.play('e5d6'), false);
});

test('coronación permite elegir las cuatro piezas', () => {
  const game = new Game('7k/P7/8/8/8/8/8/4K3 w - - 0 1');
  assert.deepEqual(game.moves('a7').sort(), ['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r']);
  assert.equal(game.play('a7a8'), false);
  play(game, 'a7a8n');
  assert.equal(game.board()[0], 'wn');
  assert.equal(game.status(), 'draw');
});

test('tablas tras cincuenta jugadas o triple repetición; deshacer permite continuar', () => {
  const game = new Game();
  play(game, 'e2e4 g8f6 g1f3 f6g8 f3g1 g8f6 g1f3 f6g8 f3g1');
  assert.equal(game.status(), 'draw');
  assert.equal(game.play('e7e5'), false);
  assert.deepEqual(game.moves(), []);
  assert.ok(game.undo());
  assert.equal(game.status(), 'playing');
  play(game, 'b1c3');
  const fifty = new Game('7k/8/8/8/8/2R5/8/4K3 w - - 99 81');
  play(fifty, 'c3c4');
  assert.equal(fifty.status(), 'draw');
});

test('sugerir jugada preserva la posición y el turno', () => {
  const game = new Game();
  for (let i = 0; i < 12; i++) {
    const before = game.board();
    const move = chooseMove(game);
    assert.ok(game.moves().includes(move));
    assert.deepEqual(game.board(), before);
    assert.ok(game.play(move));
  }
});

test('las capturas se agrupan desde las jugadas reales y se revierten al deshacer', () => {
  const game = new Game();
  play(game, 'e2e4 a7a6 e4e5 d7d5 e5d6 c7d6 d2d4 e7e5 d4e5');
  assert.deepEqual(game.captures(), [
    { code: 'bp', square: 'd5' }, { code: 'wp', square: 'd6' }, { code: 'bp', square: 'e5' },
  ]);
  assert.ok(game.undo());
  assert.equal(game.lastCapture(), null);
  assert.equal(game.captures().length, 2);
});

test('el mate no agrega un rey y una captura de pieza coronada conserva su tipo', () => {
  const mate = new Game();
  play(mate, 'f2f3 e7e5 g2g4 d8h4');
  assert.equal(mate.status(), 'mate');
  assert.deepEqual(mate.captures(), []);

  const promotion = new Game('1r5k/P7/8/8/8/8/8/4K3 w - - 0 1');
  assert.deepEqual(promotion.captures(), []);
  play(promotion, 'a7a8q b8a8');
  assert.deepEqual(promotion.captures(), [{ code: 'wq', square: 'a8' }]);
});

test('Milo anticipa la recaptura desde Intermedio sin modificar la partida', () => {
  const game = new Game('3q2k1/4p3/8/8/3R4/8/8/3Q2K1 b - - 0 1');
  const board = game.board();
  const legal = game.moves();
  assert.equal(chooseMiloMove(game, 0), 'd8d4');
  for (const level of [1, 2, 3]) {
    const safeMove = chooseMiloMove(game, level);
    assert.ok(legal.includes(safeMove));
    assert.notEqual(safeMove, 'd8d4');
    assert.deepEqual(game.board(), board);
    assert.deepEqual(game.moves(), legal);
    assert.equal(game.turn(), 'b');
    assert.deepEqual(game.captures(), []);
    assert.equal(game.undo(), false);
  }
});

test('los cuatro niveles reconocen un mate inmediato', () => {
  const game = new Game();
  play(game, 'f2f3 e7e5 g2g4');
  for (const level of [0, 1, 2, 3]) assert.equal(chooseMiloMove(game, level), 'd8h4');
  assert.ok(game.play('d8h4'));
  assert.equal(chooseMiloMove(game, 3), null);
});

test('la dificultad adaptativa sube al ganar, baja al perder y se acota', () => {
  assert.equal(nextMiloLevel(1, 'mate', 'b'), 2);
  assert.equal(nextMiloLevel(1, 'mate', 'w'), 0);
  assert.equal(nextMiloLevel(0, 'mate', 'w'), 0);
  assert.equal(nextMiloLevel(3, 'mate', 'b'), 3);
  for (const status of ['stalemate', 'draw', 'playing'])
    assert.equal(nextMiloLevel(1, status, 'b'), 1);
});
