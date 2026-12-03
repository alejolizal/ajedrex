import { Game } from './engine.js';

export function placementFen(board, turn) {
  const rows = [];
  for (let rank = 0; rank < 8; rank++) {
    const row = board.slice(rank * 8, rank * 8 + 8).map(piece => {
      if (!piece) return '1';
      return piece[0] === 'w' ? piece[1].toUpperCase() : piece[1];
    }).join('');
    rows.push(row.replace(/1+/g, spaces => String(spaces.length)));
  }
  return rows.join('/') + ' ' + turn + ' - - 0 1';
}

export function challengeGame(fen) {
  const match = typeof fen === 'string' && /^([prnbqkPRNBQK1-8/]{15,71}) ([wb]) - - 0 1$/.exec(fen);
  if (!match) throw Error('Posición inválida.');
  const [, placement, turn] = match;
  const rows = placement.split('/');
  if ((placement.match(/k/g) || []).length !== 1 || (placement.match(/K/g) || []).length !== 1)
    throw Error('Coloca un rey de cada bando.');
  if (/[Pp]/.test(rows[0] + rows.at(-1))) throw Error('Los peones deben estar entre las filas 2 y 7.');
  const other = new Game(placement + (turn === 'w' ? ' b' : ' w') + ' - - 0 1');
  if (other.inCheck())
    throw Error('El rey del bando que acaba de mover debe estar a salvo.');
  const game = new Game(fen);
  if (!game.moves().length) throw Error('Elige una posición que tenga jugadas disponibles.');
  return game;
}

export function sharedLesson(hash) {
  if (!hash.startsWith('#reto=') || hash.length > 4500) throw Error('Enlace de desafío inválido.');
  const [fen, move, title, hint] = JSON.parse(decodeURIComponent(hash.slice(6)));
  if (typeof title !== 'string' || !title.trim() || title.length > 80 ||
      typeof hint !== 'string' || hint.length > 180 || !challengeGame(fen).moves().includes(move))
    throw Error('El desafío necesita un nombre y una solución legal.');
  return { id: 'compartido-' + fen + '-' + move, title, hint, fen, solutions: [move],
    body: 'Juega la solución que eligió quien creó el desafío.', task: title, personal: true, shareHash: hash };
}
