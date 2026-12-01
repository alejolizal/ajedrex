import { Game } from './engine.js';
import { Chess } from './vendor/chess.js/chess.js';

const api = 'https://api.chess.com/pub';

async function request(path) {
  const response = await fetch(api + path, { signal: AbortSignal.timeout(12000) });
  if (response.status === 404) throw new Error('No encontramos ese usuario o sus partidas para ese mes.');
  if (response.status === 429) throw new Error('Chess.com está limitando las consultas. Intenta más tarde.');
  if (!response.ok) throw new Error('Chess.com no pudo responder a la consulta.');
  return response.json();
}

export function parsePgn(pgn) {
  const chess = new Chess();
  if (typeof pgn !== 'string' || !chess.load_pgn(pgn, { sloppy: true }))
    throw new Error('No se pudo leer la partida.');
  const moves = chess.history({ verbose: true });
  while (chess.undo()) {}
  const positions = [chess.fen()];
  for (const move of moves) {
    chess.move(move);
    positions.push(chess.fen());
  }
  return {
    positions,
    moves: moves.map(move => ({ san: move.san, uci: move.from + move.to + (move.promotion || '') })),
  };
}

export function dailyChallenge(data) {
  const { positions, moves } = parsePgn(data.pgn);
  const url = new URL(data.url);
  if (url.origin !== 'https://www.chess.com' || !url.pathname.startsWith('/daily/') ||
      positions[0].split(' ').slice(0, 4).join(' ') !== data.fen.split(' ').slice(0, 4).join(' ') ||
      !moves.length || !Number.isFinite(data.publish_time))
    throw new Error('El reto diario no tiene un formato compatible.');
  const game = new Game(data.fen);
  const line = moves.map(move => move.uci);
  if (!line.every(move => game.play(move))) throw new Error('La secuencia del reto no se puede reproducir.');
  const date = new Date(data.publish_time * 1000).toISOString().slice(0, 10);
  return {
    id: 'chess-com-' + date, date, url: url.href, title: String(data.title || 'Reto del día'),
    fen: data.fen, line,
  };
}

export async function fetchDaily() {
  return dailyChallenge(await request('/puzzle'));
}

export async function fetchGames(username, month) {
  if (!/^[a-z0-9_-]{1,40}$/i.test(username) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw new Error('Escribe un nombre de usuario y un mes válidos.');
  const [year, number] = month.split('-');
  const data = await request('/player/' + username.toLowerCase() + '/games/' + year + '/' + number);
  return (data.games || []).filter(game => game.rules === 'chess' && game.pgn)
    .map(game => {
      const white = game.white.username;
      const black = game.black.username;
      const isWhite = white.toLowerCase() === username.toLowerCase();
      const player = isWhite ? game.white : game.black;
      const result = { win: 'Victoria', checkmated: 'Derrota por mate', resigned: 'Derrota por abandono',
        timeout: 'Derrota por tiempo', abandoned: 'Abandono', stalemate: 'Tablas por ahogado',
        agreed: 'Tablas', repetition: 'Tablas por repetición', insufficient: 'Tablas por material insuficiente',
        '50move': 'Tablas por 50 jugadas', timevsinsufficient: 'Tablas por tiempo y material insuficiente' };
      return { white, black, color: isWhite ? 'w' : 'b', result: result[player.result] || player.result,
        url: /^https:\/\/www\.chess\.com\/game\/(live|daily)\/\d+$/.test(game.url) ? game.url : '',
        pgn: game.pgn };
    }).reverse();
}
