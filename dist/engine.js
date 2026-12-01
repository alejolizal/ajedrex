// Rules adapter for chess.js v0.13.4, distributed with its BSD license in vendor/.
import { Chess } from './vendor/chess.js/chess.js';

const toUci = move => move.from + move.to + (move.promotion || '');
const terminal = new Set(['mate', 'stalemate', 'draw']);

export class Game {
  #rules = new Chess();
  #legal = new Map();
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
    const moves = this.#rules.moves({ verbose: true });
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

  turn() { return this.#rules.turn(); }
  status() { return this.#state; }

  moves(from) {
    if (terminal.has(this.#state)) return [];
    const moves = [...this.#legal.keys()];
    return from === undefined ? moves : moves.filter(move => move.slice(0, 2) === from);
  }

  notation(uci) { return this.#legal.get(uci)?.san || ''; }

  captures() { return this.#capturesByMove.filter(Boolean); }
  lastCapture() { return this.#capturesByMove.at(-1) || null; }

  play(uci) {
    const move = this.#legal.get(uci);
    if (!move || terminal.has(this.#state)) return false;
    this.#rules.move(move);
    const capture = move.captured ? Object.freeze({
      code: (move.color === 'w' ? 'b' : 'w') + move.captured,
      square: move.flags.includes('e') ? move.to[0] + move.from[1] : move.to,
    }) : null;
    this.#capturesByMove.push(capture);
    this.#refresh(true);
    return true;
  }

  undo() {
    if (!this.#rules.undo()) return false;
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
