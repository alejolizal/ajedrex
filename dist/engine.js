// Rules adapter for chess.js v0.13.4, distributed with its BSD license in vendor/.
import { Chess } from './vendor/chess.js/chess.js';

const toUci = move => move.from + move.to + (move.promotion || '');
const withoutNotation = { notation: false };
const terminal = new Set(['mate', 'stalemate', 'draw']);

export class Game {
  #rules = new Chess();
  #legal = new Map();
  #notations;
  #positions = [];
  #capturesByMove = [];
  #counts = new Map();
  #state;

  constructor(fen) {
    if (fen !== undefined && (typeof fen !== 'string' || !this.#rules.load(fen))) {
      throw new Error('Posición inicial inválida');
    }
    this.#refresh(true);
  }

  #refresh(recordPosition) {
    const moves = this.#rules.moves({ verbose: true, notation: false });
    this.#notations = undefined;
    this.#legal = new Map(moves.map(move => [toUci(move), move]));
    const [pieces, turn, rights, ep, halfMoves] = this.#rules.fen().split(' ');
    // The en passant target distinguishes positions only if that capture is legal.
    const epTarget = moves.some(move => move.flags.includes('e')) ? ep : '-';
    const key = [pieces, turn, rights, epTarget].join(' ');
    if (recordPosition) {
      this.#positions.push(key);
      this.#counts.set(key, (this.#counts.get(key) || 0) + 1);
    }
    const check = this.#rules.in_check();
    if (!moves.length) this.#state = check ? 'mate' : 'stalemate';
    else if (+halfMoves >= 100 || this.#counts.get(key) >= 3 || this.#rules.insufficient_material()) {
      this.#state = 'draw';
    } else this.#state = check ? 'check' : 'playing';
  }

  board() {
    return this.#rules.board().flat().map(piece => piece && piece.color + piece.type);
  }

  inCheck() { return this.#rules.in_check(); }
  turn() { return this.#rules.turn(); }
  status() { return this.#state; }

  moves(from) {
    if (terminal.has(this.#state)) return [];
    const moves = [...this.#legal.keys()];
    return from === undefined ? moves : moves.filter(move => move.slice(0, 2) === from);
  }

  notation(uci) {
    if (!this.#legal.has(uci)) return '';
    this.#notations ??= new Map(this.#rules.moves({ verbose: true }).map(move => [toUci(move), move.san]));
    return this.#notations.get(uci);
  }

  moveOrder(uci) {
    const move = this.#legal.get(uci);
    const capture = move.captured ? 10 * material[move.captured] - material[move.piece] : 0;
    const promotion = move.promotion ? material[move.promotion] : 0;
    return capture + promotion;
  }

  captures() { return this.#capturesByMove.filter(Boolean); }
  lastCapture() { return this.#capturesByMove.at(-1) || null; }

  play(uci) {
    const move = this.#legal.get(uci);
    if (!move || terminal.has(this.#state)) return false;
    this.#rules.move(move, withoutNotation);
    const capture = move.captured ? Object.freeze({
      code: (move.color === 'w' ? 'b' : 'w') + move.captured,
      square: move.flags.includes('e') ? move.to[0] + move.from[1] : move.to,
    }) : null;
    this.#capturesByMove.push(capture);
    this.#refresh(true);
    return true;
  }

  undo() {
    if (!this.#rules.undo(withoutNotation)) return false;
    this.#capturesByMove.pop();
    const key = this.#positions.pop();
    const count = this.#counts.get(key) - 1;
    if (count) this.#counts.set(key, count);
    else this.#counts.delete(key);
    this.#refresh(false);
    return true;
  }
}

const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function indexOf(square) {
  return (8 - Number(square[1])) * 8 + square.charCodeAt(0) - 97;
}

export function chooseMove(game) {
  const board = game.board();
  let best = null;
  let bestScore = -Infinity;
  for (const uci of game.moves()) {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const piece = board[indexOf(from)][1];
    const target = board[indexOf(to)];
    const san = game.notation(uci);
    // Small variations keep practice games different. This opponent looks one move ahead.
    let score = Math.random() * 2;
    if (target) score += value[target[1]] - value[piece] * 0.1;
    else if (san.includes('x')) score += 1; // en passant
    if (uci[4]) score += value[uci[4]];
    if ('de'.includes(to[0]) && '45'.includes(to[1])) score += 0.9;
    if ('nb'.includes(piece) && '18'.includes(from[1])) score += 0.8;
    if (san.startsWith('O-O')) score += 1.2;
    if (san.endsWith('+')) score += 0.6;
    if (san.endsWith('#')) score += 100;
    if (score > bestScore) {
      bestScore = score;
      best = uci;
    }
  }
  return best;
}

export const miloLevels = [
  { id: 'facil', name: 'Fácil', depth: 1, description: 'Busca capturas y jugadas sencillas.' },
  { id: 'intermedio', name: 'Intermedio', depth: 2, description: 'Anticipa tu respuesta antes de mover.' },
  { id: 'dificil', name: 'Difícil', depth: 3, description: 'Calcula su siguiente jugada después de tu respuesta.' },
  { id: 'experto', name: 'Experto', depth: 4, description: 'Busca combinaciones más largas cuando la posición lo permite.' },
];

export const defaultMiloLevel = 1;

export function nextMiloLevel(level, status, turn) {
  if (status !== 'mate') return level;
  const step = turn === 'b' ? 1 : -1;
  return Math.max(0, Math.min(miloLevels.length - 1, level + step));
}

const material = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const mateScore = 100000;

function evaluate(game) {
  const sign = game.turn() === 'w' ? 1 : -1;
  return sign * game.board().reduce((total, piece, square) => {
    if (!piece) return total;
    const [color, role] = piece;
    const file = square % 8;
    const rank = Math.floor(square / 8);
    const center = 7 - Math.abs(3.5 - file) - Math.abs(3.5 - rank);
    const advance = color === 'w' ? 6 - rank : rank - 1;
    let position = 0;
    if (role === 'p') position = 4 * advance + 3 * center;
    if (role === 'n' || role === 'b') position = 7 * center;
    if (role === 'k' && (square === 62 || square === 58 || square === 6 || square === 2))
      position = 24;
    return total + (color === 'w' ? 1 : -1) * (material[role] + position);
  }, 0);
}

function orderedMoves(game) {
  return game.moves().map(move => ({ move, score: game.moveOrder(move) }))
    .sort((a, b) => b.score - a.score).map(entry => entry.move);
}

function search(game, depth, ply, alpha, beta, deadline) {
  if (performance.now() >= deadline) return null;
  const status = game.status();
  if (status === 'mate') return ply - mateScore;
  if (terminal.has(status)) return 0;
  if (depth === 0) return evaluate(game);
  let best = -Infinity;
  for (const move of orderedMoves(game)) {
    game.play(move);
    const response = search(game, depth - 1, ply + 1, -beta, -alpha, deadline);
    game.undo();
    if (response === null) return null;
    best = Math.max(best, -response);
    alpha = Math.max(alpha, best);
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseMiloMove(game, level = defaultMiloLevel) {
  const { depth } = miloLevels[level] ?? miloLevels[defaultMiloLevel];
  if (depth === 1) return chooseMove(game);
  const moves = orderedMoves(game);
  if (!moves.length) return null;

  // Retain the last fully examined choice if the next depth takes too long.
  const deadline = performance.now() + (depth === 4 ? 360 : 190);
  let bestMove = moves[0];
  for (let limit = 1; limit <= depth; limit++) {
    let bestScore = -Infinity;
    let candidate = bestMove;
    for (const move of [bestMove, ...moves.filter(move => move !== bestMove)]) {
      game.play(move);
      const response = search(game, limit - 1, 1, -Infinity, -bestScore, deadline);
      game.undo();
      if (response === null) return bestMove;
      if (-response > bestScore) {
        bestScore = -response;
        candidate = move;
      }
    }
    bestMove = candidate;
    if (bestScore > mateScore - 10) break;
  }
  return bestMove;
}
