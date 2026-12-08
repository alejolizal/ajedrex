import { onlineRooms } from './online.js';
import { placementFen, challengeGame, sharedLesson } from './challenges.js';
import { clockLabel, durations, newClock, timeLeft, validClock } from './clock.js';
import { fetchDaily, fetchGames, parsePgn } from './chess-com.js';
import { Game, chooseMove, chooseMiloMove, defaultMiloLevel, miloLevels, nextMiloLevel } from './engine.js';
import { icon, names, piece } from './sprites.js';
import { schoolName, schoolSprite } from './escuela.js';
import { southParkName, southParkSprite } from './south-park.js';
import { addClips, clipsFor, defeatedPiece, enablePlayback, kennyMateClip, playOutcome, presetEnabled, presets, previewClip, removeClip, stopSounds } from './sounds.js';

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
const inlineAssets = JSON.parse(
  document.getElementById('embedded-assets')?.textContent || '{}',
);
const asset = (path) => inlineAssets[path] || path;
const files = 'abcdefgh';
const squares = Array.from(
  { length: 64 },
  (_, i) => files[i % 8] + (8 - Math.floor(i / 8)),
);
const terminal = ['mate', 'draw', 'stalemate'];
const themes = {
  bosque: ['Bosque', '#f1e8ce', '#92a87e'],
  arena: ['Desierto', '#fff0cd', '#c39972'],
  oceano: ['Océano', '#e1ede8', '#7fabb8'],
};
const animals = { p: '🐭', r: '🐻', n: '🐰', b: '🦉', q: '🦊', k: '🦁' };
const short = { p: 'P', r: 'T', n: 'C', b: 'A', q: 'D', k: 'R' };
const sets = {
  classic: 'Clásicas',
  animals: 'Animales',
  southpark: 'South Park',
  escuela: 'Escuela de Baldi',
  custom: 'Mis personajes',
};
const characterSets = {
  southpark: { name: southParkName, sprite: southParkSprite },
  escuela: { name: schoolName, sprite: schoolSprite },
};
const welcome =
  'Toca una pieza blanca para descubrir a qué casillas puede ir. Después, toca una de esas casillas para moverla.';
const doneText =
  'Has conseguido una estrella. Puedes repetir el reto o pasar a la siguiente lección.';
const emptyCatalog = { lessons: [], readings: [], sources: [] };
let catalog = emptyCatalog,
  game = new Game(),
  free = { mode: 'solo', moves: [] },
  lesson = null,
  solved = false;
let selected = '',
  hintSquare = '',
  last = '',
  flipped = false,
  timer,
  message = '',
  toastTimer;
let lineStep = 0;
let guide = null;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let replay = null;
let reviewGames = [];
const lineReply = () => lesson?.line && lineStep % 2 === 1 && !solved;
const isGuided = l => Boolean(l?.stepHints);
const missionCategory = 'Misiones de South Park';
const playableLessons = () => catalog.lessons.filter(l => l.category !== missionCategory || prefs.set === 'southpark');
const totalLessons = () => playableLessons().filter(l => completed.has(l.id)).length;
let uploadTeam = 'w';
let inspected = 'b1';
let portraitKey = '';
const saved = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('ajedrex.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
function save(key, value) {
  try {
    localStorage.setItem('ajedrex.' + key, JSON.stringify(value));
    return true;
  } catch {
    toast('El navegador no pudo guardar este cambio.');
    return false;
  }
}
const savedDifficulty = saved('difficulty', {});
const difficulty = {
  selected: miloLevels.some(level => level.id === savedDifficulty.selected) ? savedDifficulty.selected : 'adaptativo',
  adaptive: Number.isInteger(savedDifficulty.adaptive) && miloLevels[savedDifficulty.adaptive]
    ? savedDifficulty.adaptive : defaultMiloLevel,
};
const currentMiloLevel = () => difficulty.selected === 'adaptativo'
  ? difficulty.adaptive : miloLevels.findIndex(level => level.id === difficulty.selected);
let completed = new Set(saved('stars', []));
let exercises = saved('exercises', []);
let prefs = saved('style', { theme: 'bosque', set: 'classic' }),
  images = saved('images', {});
if (!themes[prefs.theme] || !sets[prefs.set])
  prefs = { theme: 'bosque', set: 'classic' };
const dialog = $('dialog');
// No vuelvas a anunciar ni animar un texto cuando solo cambia el tablero.
const noticeValues = new WeakMap();
function showNotice(element, value, html = false) {
  if (noticeValues.get(element) === value) return;
  noticeValues.set(element, value);
  if (html) element.innerHTML = value;
  else element.textContent = value;
  if (value && !reducedMotion.matches) {
    element.animate?.([
      { translate: '0 0.24rem', opacity: 0.8 },
      { translate: '0 0', opacity: 1 },
    ], { duration: 230, easing: 'ease-out' });
  }
}
function toast(text) {
  const notice = dialog.open ? $('dialog-toast') : $('toast');
  const other = dialog.open ? $('toast') : $('dialog-toast');
  showNotice(other, '');
  showNotice(notice, text);
  clearTimeout(toastTimer);
  const readingTime = Math.max(5200, text.split(/\s+/).length * 440);
  toastTimer = setTimeout(() => showNotice(notice, ''), readingTime);
}
function modal(title, html) {
  showNotice($('dialog-toast'), '');
  $('dialog-title').textContent = title;
  $('dialog-body').innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$('close-dialog').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
};
document
  .querySelectorAll('[data-icon]')
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
function restoreFree() {
  stopGuidePlayback();
  guide = null;
  clearTimeout(timer);
  stopSounds();
  hideMate();
  replay = null;
  game = new Game();
  lesson = null;
  solved = false;
  const data = saved('game', { mode: 'solo', moves: [] });
  free = { mode: data.mode === 'duo' ? 'duo' : 'solo', moves: [] };
  for (const uci of Array.isArray(data.moves) ? data.moves : []) {
    if (!game.play(uci)) break;
    free.moves.push(uci);
  }
  if (free.mode === 'duo' && validClock(data.clock)) free.clock = data.clock;
  last = free.moves.at(-1) || '';
  selected = '';
  hintSquare = '';
  message = '';
}
function setTheme() {
  document.documentElement.dataset.pieceSet = prefs.set;
  const [, light, dark] = themes[prefs.theme];
  document.documentElement.style.setProperty('--light', light);
  document.documentElement.style.setProperty('--dark', dark);
}
function pieceSet(code, set) {
  if (set !== 'custom') return set;
  if (images[code]) return 'custom';
  return prefs.customBase || 'classic';
}
function sprite(code, set = prefs.set) {
  if (!code) return '';
  const style = pieceSet(code, set);
  if (characterSets[style]) return characterSets[style].sprite(code);
  if (style === 'custom')
    return `<img draggable="false" alt="" src="${esc(images[code])}">`;
  if (style === 'animals')
    return `<span class="animal team-${code[0]}">${animals[code[1]]}</span>`;
  return piece(code);
}
const captureMark = `<svg class="capture-mark" aria-hidden="true" viewBox="0 0 64 64">
  <g fill="#ab283d" stroke="#731d31" stroke-width="1.1" stroke-linejoin="round">
    <path d="M31 29q3-3 5 0l2 3 5-2q3-1 2 2l-3 5 5 3q3 2-1 3l-6-1-1 7q-1 5-3 1l-1-6-4-1-4 3q-3 1-2-2l3-5-4-3q-2-2 1-3l6 1z"/>
    <ellipse cx="44" cy="25" rx="2.2" ry="2.8" transform="rotate(28 44 25)"/>
    <circle cx="22" cy="41" r="1.9"/><circle cx="48" cy="47" r="1.6"/>
  </g><path d="m32 34 3-1" stroke="#f18a8d" stroke-width="2" stroke-linecap="round"/>
</svg>`;

function renderCaptures() {
  const counts = new Map();
  for (const { code } of game.captures()) counts.set(code, (counts.get(code) || 0) + 1);
  const groups = $('capture-groups');
  if (!counts.size) {
    groups.textContent = 'Todavía no hay capturas.';
    return;
  }
  groups.innerHTML = ['w', 'b'].map(side => {
    const tiles = Object.entries(names).map(([role, name]) => {
      const code = side + role;
      const count = counts.get(code);
      if (!count) return '';
      return `<li data-captured="${code}"><span class="fallen-sprite" aria-hidden="true">${sprite(code)}${captureMark}</span><span>${name} <b>×${count}</b></span></li>`;
    }).join('');
    const label = side === 'w' ? 'Blancas perdidas' : 'Negras perdidas';
    return `<div class="capture-group"><h4>${label}</h4>${tiles ? `<ul aria-label="${label}">${tiles}</ul>` : '<small>Ninguna</small>'}</div>`;
  }).join('');
}

function animateCapture({ code, square }) {
  const cell = $('board').querySelector('[data-s="' + square + '"]');
  const fallen = document.createElement('span');
  fallen.className = 'falling-piece';
  fallen.setAttribute('aria-hidden', 'true');
  fallen.innerHTML = sprite(code) + captureMark;
  cell.appendChild(fallen);
  setTimeout(() => fallen.remove(), 520);
  $('capture-groups').querySelector('[data-captured="' + code + '"]').classList.add('new-capture');
}
function showPortrait(square, pos = game.board()) {
  const code = pos[squares.indexOf(square)];
  if (!code) return;
  inspected = square;
  const style = pieceSet(code, prefs.set);
  const key = code + style + (style === 'custom' ? images[code] : '');
  if (key !== portraitKey) {
    $('portrait').innerHTML = sprite(code);
    portraitKey = key;
  }
  $('portrait-side').textContent = code[0] === 'w' ? 'BLANCAS' : 'NEGRAS';
  const character = characterSets[style]?.name(code[1]);
  $('portrait-name').textContent = character || names[code[1]];
  $('portrait-role').textContent = (character ? names[code[1]] + ' · ' : 'Casilla ') + square;
  $('portrait-sounds').dataset.soundPiece = code;
  $('portrait-upload').dataset.upload = code;
}
function board() {
  const order = flipped ? [...squares].reverse() : squares;
  const pos = game.board(),
    legal = selected ? game.moves(selected) : [];
  $('board').innerHTML = order
    .map((s) => {
      const idx = squares.indexOf(s),
        code = pos[idx],
        target = legal.some((m) => m.slice(2, 4) === s);
      const cls = [
        'square',
        ((idx % 8) + Math.floor(idx / 8)) % 2 ? 'dark' : '',
        s === selected ? 'selected' : '',
        last && (last.slice(0, 2) === s || last.slice(2, 4) === s)
          ? 'last'
          : '',
        target ? 'legal' : '',
        target && code ? 'capture' : '',
        s === hintSquare ? 'hinted' : '',
        guide && last && s === last.slice(0, 2) ? 'guide-origin' : '',
        guide && last && s === last.slice(2, 4) ? 'guide-target' : '',
      ].join(' ');
      const character = code && characterSets[pieceSet(code, prefs.set)]?.name(code[1]);
      const label = code ? `${names[code[1]]} (${code[0] === 'w' ? 'blancas' : 'negras'})` : 'vacía';
      const tooltip = character ? ` title="${character} · ${label}"` : '';
      const content = code ? `<span class="board-sprite">${sprite(code)}</span><span class="role-icon" aria-hidden="true">${piece(code)}</span>` : '';
      return `<button class="${cls}" data-s="${s}"${code ? ' data-piece="' + code + '"' : ''}${tooltip} aria-label="${s}, ${label}${character ? ', ' + character : ''}${target ? ', destino posible' : ''}" aria-pressed="${s === selected}">${content}</button>`;
    })
    .join('') + (guide && last ? guideArrow(order, last) : '');
  $('board').classList.toggle('team-colors', Boolean(prefs.teamColors));
  $('team-colors').checked = Boolean(prefs.teamColors);
  $('play-area').classList.toggle('flipped-layout', flipped);
  const fallback = squares[pos.findIndex(c => c?.[0] === game.turn())];
  showPortrait(pos[squares.indexOf(inspected)] ? inspected : fallback, pos);
  $('ranks').innerHTML = (flipped ? '12345678' : '87654321')
    .split('')
    .map((n) => '<span>' + n + '</span>')
    .join('');
  $('files').innerHTML = (flipped ? 'hgfedcba' : files)
    .split('')
    .map((n) => '<span>' + n + '</span>')
    .join('');
}
function activeClock() {
  return !lesson && !replay && free.mode === 'duo' ? free.clock : null;
}
function timeoutSide() {
  const clock = activeClock();
  return clock && clock[game.turn()] === 0 ? game.turn() : null;
}
function updateClock() {
  const clock = activeClock();
  $('game-clock').classList.toggle('hidden', !clock);
  if (!clock) return;
  const turn = game.turn();
  const now = Date.now();
  for (const side of ['w', 'b']) {
    const ms = timeLeft(clock, side, turn, now);
    const output = $('clock-' + side);
    output.textContent = clockLabel(ms);
    output.parentElement.classList.toggle('ticking', turn === side && clock.since !== null);
  }
  if (clock.since !== null && timeLeft(clock, turn, turn, now) === 0) {
    clock[turn] = 0;
    clock.since = null;
    save('game', free);
    selected = hintSquare = message = '';
    render();
  }
}
function onlineTurnBlocked() {
  return free.mode === 'online' && !rooms.canMove(game.turn());
}
function stateText() {
  if (free.mode === 'online' && !rooms.joined) return 'Sala privada';
  const flagged = timeoutSide();
  if (flagged) {
    const winner = flagged === 'w' ? 'b' : 'w';
    const hasPiece = game.board().some(code => code?.[0] === winner && code[1] !== 'k');
    return hasPiece ? 'Tiempo agotado · ganan las ' + (winner === 'w' ? 'blancas' : 'negras')
      : 'Tablas por tiempo · el rival solo tiene el rey';
  }
  const status = game.status(),
    side = game.turn() === 'w' ? 'blancas' : 'negras';
  if (guide) return game.status() === 'mate' ? 'Jaque mate' : 'Demostración';
  if (replay && !replay.practice) return 'Repaso · ' + (replay.step ? replay.moves[replay.step - 1].san : 'posición inicial');
  if (solved) return '¡Lección completada!';
  if (status === 'mate')
    return 'Jaque mate · ganan ' + (side === 'blancas' ? 'negras' : 'blancas');
  if (status === 'draw') return 'Tablas';
  if (status === 'stalemate') return 'Tablas por ahogado';
  if (status === 'check') return 'Jaque a las ' + side;
  if (free.mode === 'online') return (rooms.side === game.turn() ? 'Tu turno' : 'Turno del rival') + ' · ' + side;
  if (lesson?.line) return lineReply() ? 'Respuesta del rival…' : 'Tu turno · ' + side;
  if (lesson || replay?.practice) return 'Turno de ' + side;
  if (free.mode === 'solo')
    return game.turn() === 'w' ? 'Tu turno' : 'Milo está pensando…';
  return 'Turno de ' + side;
}
function advice() {
  if (solved && lesson?.goal) return '<strong>¡Lo conseguiste!</strong>' + esc(lesson.goal.detail);
  if (solved) return '<strong>¡Lo conseguiste!</strong>' + (lesson?.line || lesson?.personal
    ? 'Ganaste una estrella. Puedes repetir el reto o volver a Lecciones.' : doneText);
  if (replay) return replay.practice ? 'Prueba otra idea y vuelve a la partida cuando quieras.' : 'Avanza una jugada a la vez y mira qué cambia en el tablero.';
  if (timeoutSide()) return esc(stateText()) + '. Puedes empezar otra partida.';
  if (message) return esc(message);
  if (lesson)
    return '<strong>' + esc(lesson.task) + '</strong>' + esc(lesson.goal?.detail || lesson.body);
  if (terminal.includes(game.status()))
    return (
      '<strong>' +
      esc(stateText()) +
      '</strong>Puedes mirar la última jugada o empezar otra partida.'
    );
  if (game.status() === 'check')
    return '<strong>¡Tu rey está en jaque!</strong>Busca una casilla segura, captura la pieza que da jaque o bloquea su ataque.';
  if (!free.moves.length) return '<strong>¡Hola! Soy Milo.</strong>' + welcome;
  if (free.mode === 'solo' && game.turn() === 'b')
    return 'Estoy eligiendo mi jugada. Mira qué piezas tuyas están protegidas.';
  return '<strong>Te toca pensar.</strong>Mira qué cambió con la última jugada. ¿Hay alguna pieza que puedas atacar o que necesites defender?';
}
function lessonArt(l) {
  return l?.id.includes('caballo')
    ? 2
    : l?.id.includes('torre') || l?.id === 'enroque'
      ? 3
      : 1;
}
function featured() {
  return (
    playableLessons().find((l) => !completed.has(l.id) && l !== lesson) ||
    playableLessons()[0]
  );
}
function render() {
  updateClock();
  board();
  renderCaptures();
  if (game.status() !== 'mate') hideMate();
  renderReplay();
  renderGuide();
  const credit = $('challenge-credit');
  const source = lesson?.url;
  credit.classList.toggle('hidden', !source);
  const sourceLabel = lesson?.date || lesson?.personal ? 'Ver original en Chess.com' : 'Ver la referencia';
  credit.innerHTML = source ? `<a href="${esc(source)}" target="_blank" rel="noopener">${sourceLabel}</a>${lesson.date ? ' · ' + esc(lesson.date) : ''}` : '';
  $('task-strip').classList.toggle('hidden', !lesson || Boolean(guide));
  const guideProgress = isGuided(lesson)
    ? ` · Jugada ${Math.floor(lineStep / 2) + 1} de ${Math.ceil(lesson.line.length / 2)}` : '';
  showNotice($('task-strip'), lesson
    ? solved
      ? '★ ' + lesson.title + ' · Completada'
      : lesson.task + guideProgress
    : '');
  const neutralPlayers = Boolean(replay || lesson?.line || lesson?.personal);
  const online = free.mode === 'online';
  const opponent = online ? (rooms.side === 'b' ? 'Tú · Negras' : 'Rival · Negras') :
    neutralPlayers || free.mode === 'duo' ? 'Negras' : 'Milo';
  const white = online ? (rooms.side === 'w' ? 'Tú · Blancas' : 'Rival · Blancas') :
    neutralPlayers || free.mode === 'duo' ? 'Blancas' : 'Tú';
  $('board-title').textContent = lesson
    ? 'Reto de la lección'
    : 'Tablero de práctica';
  if (isGuided(lesson)) $('board-title').textContent = lesson.title;
  if (replay) $('board-title').textContent = replay.practice ? 'Practicar desde esta posición' : replay.title;
  $('mode').innerHTML = replay ? 'Salir del repaso' : lesson
    ? guide ? 'Volver a lecciones' : 'Salir del reto'
    : (free.mode === 'duo' ? 'Dos jugadores' : 'Milo · ' + miloLevels[currentMiloLevel()].name) + ' <span>⌄</span>';
  if (online) {
    $('board-title').textContent = 'Partida en línea';
    $('mode').textContent = 'Volver al juego local';
  }
  if (online || lesson || replay) $('mode').removeAttribute('aria-haspopup');
  else $('mode').setAttribute('aria-haspopup', 'dialog');
  const topLabel = lesson && !neutralPlayers ? 'Negras' : opponent;
  const bottomLabel = lesson && !neutralPlayers ? 'Tú' : white;
  $('top-player').textContent = flipped ? bottomLabel : topLabel;
  $('bottom-player').textContent = flipped ? topLabel : bottomLabel;
  document.querySelector('.board-caption .pawn-dot').className =
    'pawn-dot ' + (flipped ? 'white' : 'black');
  document.querySelector('.bottom .pawn-dot').className =
    'pawn-dot ' + (flipped ? 'black' : 'white');
  $('color-label').textContent = flipped ? 'Piezas negras' : 'Piezas blancas';
  const status = $('game-status');
  const finished = solved || timeoutSide() || terminal.includes(game.status());
  status.dataset.tone = finished ? 'result' : game.status() === 'check' ? 'check' : 'turn';
  showNotice(status, stateText());
  showNotice($('message'), advice(), true);
  $('review-capture').classList.toggle('hidden', !canReviewCapture());
  $('undo').disabled = online || !!timeoutSide() || !!lesson || (replay ? !replay.practice || !replay.movesMade.length : !free.moves.length);
  $('new').parentElement.classList.toggle('hidden', Boolean(replay || guide || online));
  $('hint').classList.toggle('hidden', solved || (replay && !replay.practice));
  $('next-challenge').classList.toggle('hidden', !solved || Boolean(lesson?.date || lesson?.personal));
  $('next-challenge').textContent = isGuided(lesson) ? 'Otra práctica' : 'Siguiente lección';
  $('new-label').textContent = isGuided(lesson) ? 'Repetir práctica' : lesson ? 'Repetir reto' : 'Nueva partida';
  $('hint').disabled =
    timeoutSide() || terminal.includes(game.status()) ||
    lineReply() || (!lesson && !replay && free.mode === 'solo' && game.turn() === 'b');
  $('star-count').textContent = completed.size;
  const next = featured();
  if (next) {
    $('next-title').textContent = next.title;
    $('lesson-category').textContent = next.category.toUpperCase();
    $('next-art').src = asset('./art/lesson' + lessonArt(next) + '.webp');
    $('next-description').textContent =
      next.id === 'primer-peon'
        ? 'Descubre cómo avanza el peón y da tu primer paso hacia el centro del tablero.'
        : next.task;
  }
  $('start-lesson').disabled = !next;
}
function scheduleBot() {
  clearTimeout(timer);
  if (
    lesson || replay ||
    free.mode !== 'solo' ||
    game.turn() !== 'b' ||
    terminal.includes(game.status())
  )
    return;
  timer = setTimeout(() => {
    const m = chooseMiloMove(game, currentMiloLevel());
    if (m) commit(m);
  }, 420);
}
function hideMate() {
  $('mate-scene').classList.add('hidden');
}
$('close-mate').onclick = () => {
  hideMate();
  $('board').querySelector('[data-piece="' + game.turn() + 'k"]')?.focus();
};
function matePhrase(loser) {
  const style = pieceSet(loser, prefs.set);
  if (style === 'southpark') return '¡Mataron a Kenny!';
  if (style === 'custom') return prefs.mateMessages?.[loser] || '';
  return '';
}
function showMate(phrase) {
  $('mate-phrase').textContent = phrase.toLocaleUpperCase('es');
  $('mate-result').textContent = 'Jaque mate. Ganan las ' + (game.turn() === 'w' ? 'negras' : 'blancas') + '.';
  $('mate-scene').classList.remove('hidden');
  $('mate-scene').scrollIntoView({ block: 'nearest' });
}
function awardStar(id) {
  if (completed.has(id)) return;
  completed.add(id);
  save('stars', [...completed]);
}
function commit(move) {
  updateClock();
  if (timeoutSide()) return;
  const clock = activeClock();
  const movedAt = Date.now();
  const side = game.turn();
  if (clock && timeLeft(clock, side, side, movedAt) === 0) return updateClock();
  const before = game.board();
  const from = move.slice(0, 2), to = move.slice(2, 4);
  const mover = before[squares.indexOf(from)];
  if (!game.play(move)) return;
  if (clock) {
    clock[side] = timeLeft(clock, side, side, movedAt);
    clock.since = terminal.includes(game.status()) ? null : movedAt;
  }
  if (from === inspected || selected === from) inspected = to;
  const defeated = defeatedPiece(move, mover, before[squares.indexOf(to)], game.status());
  const isKennyMate = game.status() === 'mate' && pieceSet(defeated, prefs.set) === 'southpark';
  const phrase = game.status() === 'mate' ? matePhrase(defeated) : '';
  if (!prefs.muted) {
    playOutcome(mover, defeated, soundChoicesFor, asset, phrase, isKennyMate).catch(() => toast('No se pudo reproducir el sonido.'));
  }
  selected = '';
  hintSquare = '';
  last = move;
  message = '';
  if (lesson) {
    if (lesson.line) {
      lineStep++;
      if (lesson.date) save('dailyProgress', { ...saved('dailyProgress', {}), [lesson.id]: lineStep });
    }
    solved = !lesson.line || lineStep === lesson.line.length;
    if (solved) awardStar(lesson.id);
  } else if (replay?.practice) {
    replay.movesMade.push(move);
  } else {
    free.moves.push(move);
    if (free.mode !== 'online') save('game', free);
  }
  render();
  const capture = game.lastCapture();
  if (capture) animateCapture(capture);
  if (phrase) showMate(phrase);
  if (lineReply()) scheduleLineReply();
  else scheduleBot();
}
function scheduleLineReply() {
  if (lineReply()) {
    const currentLesson = lesson;
    timer = setTimeout(() => {
      if (lesson === currentLesson && lineReply()) commit(lesson.line[lineStep]);
    }, 420);
  }
}
function attempt(move) {
  if (free.mode === 'online') return rooms.move(move, game.turn());
  if (guide || lineReply() || (replay && !replay.practice)) return;
  const answers = lesson?.line ? [lesson.line[lineStep]] : lesson?.solutions;
  if (answers && !answers.includes(move)) {
    selected = '';
    hintSquare = '';
    message =
      'Esa jugada es legal. Para resolver este reto, prueba de nuevo. ' +
      lesson.task;
    render();
    return;
  }
  commit(move);
}
function selectSquare(s) {
  if (
    onlineTurnBlocked() || timeoutSide() || guide || solved || lineReply() || (replay && !replay.practice) ||
    terminal.includes(game.status()) ||
    (!lesson && !replay && free.mode === 'solo' && game.turn() === 'b')
  )
    return;
  const options = selected
    ? game.moves(selected).filter((m) => m.slice(2, 4) === s)
    : [];
  if (options.length > 1) {
    modal(
      'Elige tu coronación',
      '<div class="promo">' +
        options
          .map(
            (m) =>
              `<button data-promotion="${m}"><span class="promotion-piece">${sprite(game.turn() + m[4])}</span>${names[m[4]]}</button>`,
          )
          .join('') +
        '</div>',
    );
    return;
  }
  if (options.length) {
    attempt(options[0]);
    return;
  }
  const code = game.board()[squares.indexOf(s)];
  selected = s !== selected && code?.[0] === game.turn() ? s : '';
  hintSquare = '';
  message =
    selected && !game.moves(selected).length
      ? 'Esta pieza todavía no tiene salida. Prueba con otra pieza.'
      : '';
  render();
}
// A tap still selects a square. Only a deliberate drag moves the piece with the pointer.
let moveDrag = null;
let ignoreBoardClick = false;
const boardEl = $('board');
boardEl.onpointerdown = e => {
  ignoreBoardClick = false;
  if (onlineTurnBlocked() || !e.isPrimary || e.button !== 0 || guide || solved || lineReply() || (replay && !replay.practice) || (!lesson && !replay && free.mode === 'solo' && game.turn() === 'b')) return;
  const cell = e.target.closest('.square[data-piece]');
  if (!cell || !game.moves(cell.dataset.s).length) return;
  moveDrag = { id: e.pointerId, from: cell.dataset.s, x: e.clientX, y: e.clientY, ghost: null };
};
boardEl.onpointermove = e => {
  const drag = moveDrag;
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    boardEl.setPointerCapture(e.pointerId);
    selected = drag.from;
    inspected = selected;
    hintSquare = '';
    board();
    const cell = boardEl.querySelector('[data-s="' + selected + '"]');
    const ghost = document.createElement('div');
    ghost.className = 'square dragged-piece';
    ghost.dataset.piece = cell.dataset.piece;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.width = ghost.style.height = cell.getBoundingClientRect().width + 'px';
    ghost.innerHTML = cell.querySelector('.board-sprite').outerHTML;
    boardEl.appendChild(ghost);
    drag.ghost = ghost;
  }
  drag.ghost.style.left = e.clientX + 'px';
  drag.ghost.style.top = e.clientY + 'px';
};
function finishDrag(e) {
  const drag = moveDrag;
  if (!drag || drag.id !== e.pointerId || (e.type === 'lostpointercapture' && e.target !== boardEl)) return;
  moveDrag = null;
  if (!drag.ghost) return;
  ignoreBoardClick = true;
  drag.ghost.remove();
  if (e.type !== 'pointerup') return;
  const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('.square[data-s]');
  if (cell && game.moves(drag.from).some(move => move.slice(2, 4) === cell.dataset.s))
    selectSquare(cell.dataset.s);
}
boardEl.onpointerup = finishDrag;
boardEl.onpointercancel = finishDrag;
boardEl.onlostpointercapture = finishDrag;
boardEl.onpointerleave = () => { if (!moveDrag?.ghost) moveDrag = null; };

$('board').onclick = (e) => {
  if (ignoreBoardClick && e.detail !== 0) return;
  const btn = e.target.closest('[data-s]');
  if (btn) {
    showPortrait(btn.dataset.s);
    selectSquare(btn.dataset.s);
    if (e.detail === 0 && !dialog.open)
      $('board')
        .querySelector('[data-s="' + btn.dataset.s + '"]')
        ?.focus();
  }
};
function inspectTarget(e) {
  const square = e.target.closest('[data-piece]');
  if (square && inspected !== square.dataset.s) showPortrait(square.dataset.s);
}
$('board').onpointerover = inspectTarget;
$('board').addEventListener('focusin', inspectTarget);
$('team-colors').onchange = e => {
  prefs.teamColors = e.target.checked;
  save('style', prefs);
  board();
};
$('board').onkeydown = (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[
    e.key
  ];
  if (step) {
    e.preventDefault();
    const cells = [...$('board').children],
      i = cells.indexOf(e.target);
    cells[Math.max(0, Math.min(63, i + step))].focus();
  }
};
$('hint').onclick = () => {
  const move = lesson?.line ? lesson.line[lineStep] : lesson ? lesson.solutions[0] : chooseMove(game);
  if (!move) return;
  selected = move.slice(0, 2);
  inspected = selected;
  hintSquare = move.slice(2, 4);
  const code = game.board()[squares.indexOf(selected)];
  message = lesson
    ? lesson.stepHints?.[lineStep] || lesson.hint || ('Mira la pieza en ' + hintSquare + '.')
    : 'Prueba con ' +
      names[code[1]].toLowerCase() +
      ' de ' +
      selected +
      '. La casilla ' +
      hintSquare +
      ' está marcada en el tablero.';
  render();
};
$('flip').onclick = () => {
  flipped = !flipped;
  render();
};
function canReviewCapture() {
  return !lesson && !replay && free.mode === 'solo' && free.moves.length >= 2 &&
    game.turn() === 'w' && Boolean(game.lastCapture());
}
$('review-capture').onclick = () => {
  if (!canReviewCapture()) return;
  const capture = game.lastCapture();
  const move = free.moves.at(-1);
  const target = move.slice(2, 4);
  const attacker = game.board()[squares.indexOf(target)];
  const canRecapture = game.moves().some(m => m.slice(2, 4) === target);
  modal('¿Por qué fue un error?', `<p>Tras tu jugada ${free.moves.at(-2)}, Milo movió su ${names[attacker[1]].toLowerCase()} de ${move.slice(0, 2)} a ${target} y capturó tu ${names[capture.code[1]].toLowerCase()} en ${capture.square}.</p>
    <p>${canRecapture ? 'Puedes recapturar en ' + target + '. Compara ese intercambio con proteger tu pieza.' : 'Después de la captura, ninguna de tus piezas tiene una recaptura legal en ' + target + '.'}</p>
    <button class="primary" data-retry-capture>Volver y probar otra jugada</button>`);
};
$('undo').onclick = () => {
  updateClock();
  if (timeoutSide()) return;
  const clock = activeClock();
  if (clock) {
    const side = game.turn();
    const now = Date.now();
    clock[side] = timeLeft(clock, side, side, now);
    clock.since = now;
  }
  stopSounds();
  clearTimeout(timer);
  if (replay?.practice) {
    game.undo();
    replay.movesMade.pop();
    last = replay.movesMade.at(-1) || '';
    selected = hintSquare = message = '';
    render();
    return;
  }
  const back = () => {
    game.undo();
    free.moves.pop();
  };
  back();
  if (free.mode === 'solo' && game.turn() === 'b' && free.moves.length) back();
  last = free.moves.at(-1) || '';
  selected = '';
  message = '';
  hintSquare = '';
  save('game', free);
  render();
};
function startFree(mode, minutes = free.clock?.minutes) {
  if (free.mode === 'solo' && difficulty.selected === 'adaptativo' && game.status() === 'mate') {
    difficulty.adaptive = nextMiloLevel(difficulty.adaptive, game.status(), game.turn());
    save('difficulty', difficulty);
  }
  replay = null;
  stopSounds();
  inspected = 'b1';
  clearTimeout(timer);
  lesson = null;
  solved = false;
  selected = '';
  hintSquare = '';
  last = '';
  message = '';
  flipped = false;
  game = new Game();
  free = { mode, moves: [] };
  if (mode === 'duo') free.clock = newClock(minutes);
  save('game', free);
  render();
}
function startLesson(l, demonstrate = isGuided(l)) {
  if (!l) return;
  stopGuidePlayback();
  guide = demonstrate ? { step: 0, playing: false, timer: null } : null;
  replay = null;
  lineStep = 0;
  stopSounds();
  hideMate();
  inspected = (l.line || l.solutions)[0].slice(0, 2);
  clearTimeout(timer);
  game = new Game(l.fen);
  lesson = l;
  selected = '';
  hintSquare = '';
  last = '';
  message = '';
  flipped = Boolean((l.line || l.personal) && game.turn() === 'b');
  solved = false;
  location.hash = l.shareHash || 'jugar';
  route();
  render();
  $('board-title').focus({ preventScroll: true });
  $('board-title').scrollIntoView({ block: 'nearest' });
  if (guide && !reducedMotion.matches) playGuide(2600);
}
$('start-lesson').onclick = () => startLesson(featured());
$('next-challenge').onclick = () => {
  const guided = isGuided(lesson);
  const next = playableLessons().find(l => isGuided(l) === guided && !completed.has(l.id) &&
    (lesson?.category !== missionCategory || l.category === missionCategory));
  if (next) startLesson(next);
  else location.hash = 'lecciones';
};
$('mode').onclick = () => {
  if (free.mode === 'online') { location.hash = 'jugar'; return; }
  if (lesson || replay) {
    const fromLibrary = replay || lesson.line || lesson.personal;
    restoreFree();
    render();
    scheduleBot();
    if (fromLibrary) location.hash = 'lecciones';
    return;
  }
  modal(
    'Modo de juego',
    `<div class="dialog-stack">
      <h3>Dificultad de Milo</h3>
      <div class="difficulty-options">
        <button type="button" class="secondary" data-difficulty="adaptativo" aria-pressed="${difficulty.selected === 'adaptativo'}">
          <strong>Adaptativa · ${miloLevels[difficulty.adaptive].name}</strong>
          <small>Sube un nivel si ganas y baja uno si pierdes. Se ajusta al empezar otra partida.</small>
        </button>
        ${miloLevels.map(level => `<button type="button" class="secondary" data-difficulty="${level.id}" aria-pressed="${difficulty.selected === level.id}">
          <strong>${level.name}</strong><small>${level.description}</small>
        </button>`).join('')}
      </div>
      <h3>Dos personas en este dispositivo</h3>
      <label>Tiempo por jugador <select id="clock-duration"><option value="0">Sin reloj</option>
        ${durations.map(n => `<option value="${n}" ${free.clock?.minutes === n ? 'selected' : ''}>${n} minutos</option>`).join('')}
      </select></label>
      <button class="secondary" data-mode="duo">Iniciar partida de dos</button>
    </div>`,
  );
};
$('new').onclick = () => {
  if (lesson) {
    if (lesson.date) {
      const progress = saved('dailyProgress', {});
      delete progress[lesson.id];
      save('dailyProgress', progress);
    }
    startLesson(lesson, false);
    return;
  }
  if (!free.moves.length) {
    startFree(free.mode);
    toast('Tablero listo para jugar.');
    return;
  }
  modal(
    '¿Empezar otra partida?',
    '<p>Se reemplazará la partida actual.</p><div class="dialog-actions"><button class="secondary" data-cancel>Seguir jugando</button><button class="primary" data-new>Nueva partida</button></div>',
  );
};
$('progress').onclick = () => {
  modal(
    'Tus estrellas',
    `<p>Tienes <b>${completed.size} estrellas</b>. Has completado <b>${totalLessons()} de ${playableLessons().length}</b> retos. Cada lección o reto resuelto suma una estrella a tu colección.</p><div class="meter"><i style="width:${(100 * totalLessons()) / (playableLessons().length || 1)}%"></i></div><button class="primary" data-library>Ver mis lecciones</button>`,
  );
};
$('dialog-body').onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn || e.target.closest('#exercise-form, #challenge-form, #share-result')) return;
  const minutes = Number($('clock-duration')?.value);
  dialog.close();
  if (btn.hasAttribute('data-retry-capture') && canReviewCapture()) {
    const { square, code } = game.lastCapture();
    const previous = free.moves.at(-2);
    $('undo').click();
    inspected = hintSquare = previous.slice(2, 4) === square ? previous.slice(0, 2) : square;
    message = 'Mira tu ' + names[game.board()[squares.indexOf(inspected)]?.[1] || code[1]].toLowerCase() +
      ' en ' + inspected + '. Prueba otra jugada antes de la captura de Milo.';
    render();
    return;
  }
  if (btn.dataset.difficulty) {
    difficulty.selected = btn.dataset.difficulty;
    save('difficulty', difficulty);
    if (free.mode === 'duo') startFree('solo');
    else {
      render();
      scheduleBot();
    }
    $('mode').focus();
    return;
  }
  if (btn.dataset.promotion) attempt(btn.dataset.promotion);
  if (btn.dataset.mode) startFree(btn.dataset.mode, minutes);
  if (btn.hasAttribute('data-new')) startFree(free.mode);
  if (btn.hasAttribute('data-library')) location.hash = 'lecciones';
};
async function soundChoicesFor(code) {
  const personal = prefs.hasSounds ? await clipsFor(code).catch(() => []) : [];
  return [...personal, ...presets.filter(clip => presetEnabled(clip, personal, prefs.presetChoices?.[code]))];
}
function openSoundEditor(code) {
  const kenny = code === 'kenny';
  const side = code[0] === 'w' ? 'blancas' : 'negras';
  const groups = kenny ? [['mate', 'Jaque mate']] : [['win', 'Triunfo'], ['loss', 'Derrota']];
  const title = kenny ? 'Sonido del mate de Kenny' : 'Sonidos · ' + names[code[1]] + ' (' + side + ')';
  modal(title, `
    <div id="sound-editor">
      ${kenny ? `<p>El clip de <a href="https://www.myinstants.com/es/instant/omg-you-killed-kenny/" target="_blank" rel="noopener noreferrer">Myinstants</a> viene incluido. Puedes agregar otros clips para reemplazarlo en el mate de ambos bandos.</p>
        <button type="button" class="secondary" data-listen="${kennyMateClip}">Escuchar clip incluido</button>` :
      '<p>Al capturar o dar mate suena el triunfo de la pieza que juega. Después suena la derrota de la pieza capturada o del rey en mate.</p><p>Se elige un sonido al azar de cada lista. Si subes los tuyos, marca los incluidos que quieras mezclar.</p>'}
      <label class="sound-enabled"><input type="checkbox" data-enable-sounds ${prefs.muted ? '' : 'checked'}> Reproducir sonidos al jugar</label>
      ${code[1] === 'k' ? `<label>Frase para el mate de tu rey personalizado <input id="mate-message" maxlength="70" value="${esc(prefs.mateMessages?.[code])}" placeholder="Escribe una frase"></label>` : ''}
      <fieldset class="sound-fields">${groups.map(([key, name]) => `
        <section><h3>${name}</h3><ul data-presets="${key}"></ul><ul data-list="${key}"></ul>
        <label class="sound-upload">Agregar sonidos de ${name.toLowerCase()}<input class="sr" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a" data-audio="${key}"></label></section>`).join('')}</fieldset>
      ${kenny ? '' : '<p class="sound-status">Sonidos incluidos de <a href="https://kenney.nl/assets/music-jingles" target="_blank" rel="noopener">Kenney · Music Jingles (CC0)</a>.</p>'}
      <p role="status" class="sound-status"></p>
    </div>`);
  const editor = $('sound-editor');
  const fields = editor.querySelector('fieldset');
  const status = editor.querySelector('[role="status"]');
  async function refresh() {
    let clips = [];
    try { clips = await clipsFor(code); }
    catch {
      editor.querySelectorAll('[data-audio]').forEach(input => { input.disabled = true; });
      showNotice(status, 'Puedes usar los sonidos incluidos. Este navegador no permite guardar grabaciones aquí.');
    }
    for (const [key] of groups) {
      editor.querySelector('[data-presets="' + key + '"]').innerHTML = presets.filter(clip => clip.kind === key)
        .map(clip => `<li><label><input type="checkbox" data-preset="${clip.id}" ${presetEnabled(clip, clips, prefs.presetChoices?.[code]) ? 'checked' : ''}> ${clip.name}</label>
          <button type="button" data-listen="${clip.id}" aria-label="Escuchar ${clip.name}">${icon('play', 15)}</button></li>`).join('');
      editor.querySelector('[data-list="' + key + '"]').innerHTML = clips.filter(clip => clip.kind === key)
        .map(clip => `<li><span>${esc(clip.name)}</span>
            <button type="button" data-listen="${clip.id}" aria-label="Escuchar ${esc(clip.name)}">${icon('play', 15)}</button>
            <button type="button" data-delete="${clip.id}" aria-label="Quitar ${esc(clip.name)}">${icon('x', 15)}</button></li>`).join('');
    }
  }
  refresh().catch(() => {
    fields.disabled = true;
    showNotice(status, 'Este navegador no permite guardar audio aquí.');
  });
  editor.onclick = async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    e.stopPropagation();
    try {
      if (btn.dataset.listen) await previewClip(btn.dataset.listen, asset);
      if (btn.dataset.delete) {
        stopSounds();
        await removeClip(Number(btn.dataset.delete));
        await refresh();
      }
    } catch { showNotice(status, 'No se pudo abrir o modificar el sonido.'); }
  };
  editor.onchange = async e => {
    const input = e.target;
    if (input.id === 'mate-message') {
      prefs.mateMessages ??= {};
      prefs.mateMessages[code] = input.value.trim();
      save('style', prefs);
      return;
    }
    if (input.dataset.preset) {
      prefs.presetChoices ??= {};
      prefs.presetChoices[code] ??= {};
      prefs.presetChoices[code][input.dataset.preset] = input.checked;
      save('style', prefs);
      return;
    }
    if (input.hasAttribute('data-enable-sounds')) {
      prefs.muted = !input.checked;
      save('style', prefs);
      if (prefs.muted) stopSounds();
      else enablePlayback().catch(() => {});
      return;
    }
    const files = Array.from(input.files || []);
    if (!files.length) return;
    fields.disabled = true;
    showNotice(status, 'Guardando sonidos…');
    try {
      await addClips(code, input.dataset.audio, files);
      prefs.hasSounds = true;
      save('style', prefs);
      await refresh();
      showNotice(status, 'Sonidos guardados en este navegador.');
    } catch (error) {
      showNotice(status, error.name === 'QuotaExceededError' ? 'El navegador se quedó sin espacio para estos sonidos.' :
        error.message?.startsWith('No se pudo leer') ? error.message : 'No se pudo guardar el audio en este navegador.');
    } finally {
      input.value = '';
      fields.disabled = false;
    }
  };
}
$('portrait-sounds').onclick = e => openSoundEditor(e.currentTarget.dataset.soundPiece);
dialog.addEventListener('close', () => { if ($('sound-editor')) stopSounds(); });
function unlockGameAudio() {
  if (!prefs.muted) enablePlayback().catch(() => {});
}
document.addEventListener('click', unlockGameAudio, true);
document.addEventListener('pointerup', unlockGameAudio, true);

function guideArrow(order, move) {
  const start = order.indexOf(move.slice(0, 2));
  const end = order.indexOf(move.slice(2, 4));
  const dx = (end % 8) - (start % 8);
  const dy = Math.floor(end / 8) - Math.floor(start / 8);
  const distance = Math.hypot(dx, dy);
  const left = (start % 8 + .5 + dx / distance * .19) * 12.5;
  const top = (Math.floor(start / 8) + .5 + dy / distance * .19) * 12.5;
  const length = (distance - .46) * 12.5;
  const angle = Math.atan2(dy, dx);
  return `<i class="guide-arrow" aria-hidden="true" style="--x:${left}%;--y:${top}%;--length:${length}%;--angle:${angle}rad"></i>`;
}

function guideCastle(move) {
  const from = move.slice(0, 2);
  const to = move.slice(2, 4);
  const king = game.board()[squares.indexOf(to)]?.[1] === 'k';
  return king && Math.abs(files.indexOf(from[0]) - files.indexOf(to[0])) === 2;
}

function animateGuideMove(move) {
  if (reducedMotion.matches) return;
  const from = move.slice(0, 2);
  const to = move.slice(2, 4);
  animateGuidePiece(from, to);
  if (guideCastle(move)) {
    const short = to[0] === 'g';
    animateGuidePiece((short ? 'h' : 'a') + to[1], (short ? 'f' : 'd') + to[1]);
  }
}

function animateGuidePiece(origin, target) {
  const from = $('board').querySelector('[data-s="' + origin + '"]');
  const to = $('board').querySelector('[data-s="' + target + '"]');
  const figure = to?.querySelector('.board-sprite');
  if (!from || !figure?.animate) return;
  const dx = from.offsetLeft - to.offsetLeft;
  const dy = from.offsetTop - to.offsetTop;
  figure.animate(
    [{ transform: `translate(${dx}px, ${dy}px) scale(.93)` }, { transform: 'translate(0, 0) scale(1)' }],
    { duration: 620, easing: 'cubic-bezier(.23, .75, .34, 1)' },
  );
}

function renderGuide() {
  $('play-area').classList.toggle('showing-guide', Boolean(guide));
  $('move-guide').classList.toggle('hidden', !guide);
  const overlay = $('guide-goal-overlay');
  if (!guide) {
    overlay.classList.add('hidden');
    return;
  }
  const total = lesson.line.length;
  const finished = guide.step === total;
  const goal = lesson.goal;
  overlay.classList.toggle('hidden', !goal || (guide.step !== 0 && !finished));
  overlay.classList.toggle('guide-goal-result', finished);
  if (goal) {
    $('guide-goal-phase').textContent = finished ? 'Lo que logró la secuencia' : 'Objetivo';
    $('guide-goal-banner').textContent = goal.title;
    $('guide-goal-heading').textContent = finished ? 'Resultado · ' + goal.title : 'Qué vas a lograr';
    $('guide-goal-detail').textContent = goal.detail;
  }
  $('guide-progress').max = total;
  $('guide-progress').value = guide.step;
  $('guide-step').textContent = guide.step
    ? `Jugada ${guide.step} de ${total} · ${guide.step % 2 ? 'Blancas' : 'Negras'}`
    : 'Posición inicial';
  $('guide-prev').disabled = guide.step === 0;
  $('guide-next').disabled = guide.step === total;
  $('guide-play').textContent = guide.playing ? 'Pausar' : guide.step === total ? 'Ver de nuevo' : 'Reproducir';
  if (!guide.step) {
    $('guide-piece').innerHTML = '';
    $('guide-piece').title = '';
    $('guide-move').textContent = lesson.title;
    showNotice($('guide-explanation'), lesson.body);
    return;
  }
  const from = last.slice(0, 2);
  const to = last.slice(2, 4);
  const code = game.board()[squares.indexOf(to)];
  const capture = Boolean(game.lastCapture());
  $('guide-piece').innerHTML = piece(code);
  const action = capture ? ' captura en ' : ' a ';
  const result = game.status() === 'mate' ? ' · Jaque mate' : game.status() === 'check' ? ' · Jaque' : '';
  const title = guideCastle(last)
    ? 'Enroque ' + (to[0] === 'g' ? 'corto' : 'largo')
    : names[code[1]] + action + to;
  $('guide-move').textContent = title + result;
  showNotice($('guide-explanation'), lesson.stepExplanations[guide.step - 1]);
  $('guide-piece').title = from + ' → ' + to;
}

function stopGuidePlayback() {
  if (!guide) return;
  clearTimeout(guide.timer);
  guide.playing = false;
}

function showGuideStep(step, animate = false) {
  if (!guide || step < 0 || step > lesson.line.length) return;
  while (guide.step > step) {
    game.undo();
    guide.step--;
  }
  while (guide.step < step) {
    if (!game.play(lesson.line[guide.step])) {
      stopGuidePlayback();
      renderGuide();
      return;
    }
    guide.step++;
  }
  if (guide.step === lesson.line.length) stopGuidePlayback();
  last = guide.step ? lesson.line[guide.step - 1] : '';
  render();
  if (animate && last) animateGuideMove(last);
}

function playGuide(delay) {
  clearTimeout(guide.timer);
  guide.playing = true;
  $('guide-play').textContent = 'Pausar';
  guide.timer = setTimeout(() => {
    if (!guide?.playing) return;
    showGuideStep(guide.step + 1, true);
    if (guide.playing) {
      const words = lesson.stepExplanations[guide.step - 1].split(/\s+/).length;
      playGuide(Math.max(3100, words * 210));
    }
  }, delay);
}

$('guide-prev').onclick = () => {
  stopGuidePlayback();
  showGuideStep(guide.step - 1);
};
$('guide-next').onclick = () => {
  stopGuidePlayback();
  showGuideStep(guide.step + 1, true);
};
$('guide-play').onclick = () => {
  if (guide.playing) {
    stopGuidePlayback();
    renderGuide();
    return;
  }
  if (guide.step === lesson.line.length) showGuideStep(0);
  playGuide(300);
};
$('guide-practice').onclick = () => {
  startLesson(lesson, false);
};


function showReplayPosition() {
  stopSounds();
  hideMate();
  game = new Game(replay.positions[replay.step]);
  last = replay.step ? replay.moves[replay.step - 1].uci : '';
  selected = hintSquare = message = '';
  render();
}

function renderReplay() {
  const tools = $('replay-tools');
  tools.classList.toggle('hidden', !replay);
  if (!replay) return;
  tools.innerHTML = replay.practice
    ? '<div class="replay-actions"><button class="secondary" data-replay="return">Volver a la partida</button></div>'
    : `<p>Jugada ${replay.step} de ${replay.moves.length}${replay.url ? ` · <a href="${esc(replay.url)}" target="_blank" rel="noopener">Partida en Chess.com</a>` : ''}</p>
       <div class="replay-actions">
         <button class="secondary" data-replay="previous" ${replay.step === 0 ? 'disabled' : ''}>Anterior</button>
         <button class="secondary" data-replay="next" ${replay.step === replay.moves.length ? 'disabled' : ''}>Siguiente</button>
         <button class="secondary" data-replay="practice" ${terminal.includes(game.status()) ? 'disabled' : ''}>Practicar desde aquí</button>
         <button class="primary" data-replay="save" ${terminal.includes(game.status()) ? 'disabled' : ''}>Guardar como ejercicio</button>
       </div>`;
}

function openReplay(entry) {
  const parsed = parsePgn(entry.pgn);
  if (!parsed.moves.length) throw new Error('Esta partida no contiene jugadas.');
  clearTimeout(timer);
  stopGuidePlayback();
  guide = null;
  lesson = null;
  solved = false;
  flipped = entry.color === 'b';
  replay = { ...parsed, title: entry.white + ' vs. ' + entry.black, url: entry.url, step: 0, practice: false };
  location.hash = 'jugar';
  showReplayPosition();
}

$('replay-tools').onclick = e => {
  const action = e.target.closest('[data-replay]')?.dataset.replay;
  if (!action || !replay) return;
  if (action === 'save') return openExerciseEditor();
  if (action === 'next') replay.step++;
  if (action === 'previous') replay.step--;
  if (action === 'return' || action === 'practice') {
    replay.practice = action === 'practice';
    replay.movesMade = [];
  }
  showReplayPosition();
  const focus = $('replay-tools').querySelector('[data-replay="' + action + '"]:not(:disabled)');
  (focus || $('replay-tools').querySelector('button:not(:disabled)'))?.focus();
};

function openExerciseEditor() {
  const fen = replay.positions[replay.step];
  const options = game.moves().map(move =>
    `<option value="${move}">${esc(game.notation(move))} · ${move.slice(0, 2)} → ${move.slice(2, 4)}${move[4] || ''}</option>`);
  const playedNext = replay.moves[replay.step]?.uci;
  modal('Guardar ejercicio', `<form id="exercise-form">
    <label>Nombre<input name="title" required maxlength="80" placeholder="¿Cómo salvamos la torre?"></label>
    <label>Pista<input name="hint" maxlength="180"></label>
    <label>Jugada que quieres practicar<select name="move" required>${options.join('')}</select></label>
    <button class="primary">Guardar ejercicio</button>
  </form>`);
  const form = $('exercise-form');
  if (playedNext && game.moves().includes(playedNext)) form.elements.move.value = playedNext;
  form.onsubmit = event => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    if (!title) return form.elements.title.focus();
    const exercise = {
      id: 'personal-' + Date.now(), title, fen, hint: form.elements.hint.value.trim(),
      task: title, body: '', solutions: [form.elements.move.value], personal: true,
      url: replay.url, sourceTitle: replay.title, sourceStep: replay.step,
    };
    const updated = [...exercises, exercise];
    if (!save('exercises', updated)) return;
    exercises = updated;
    dialog.close();
    toast('Ejercicio guardado. Búscalo en Lecciones.');
  };
}

function startDaily(challenge) {
  startLesson({
    ...challenge,
    task: 'Encuentra la mejor combinación.',
    body: 'El tablero reproducirá las respuestas del rival.',
  });
  const step = saved('dailyProgress', {})[challenge.id] || 0;
  for (const move of challenge.line.slice(0, step)) {
    if (!game.play(move)) break;
    lineStep++;
    last = move;
  }
  solved = lineStep === challenge.line.length;
  if (solved) awardStar(challenge.id);
  render();
  scheduleLineReply();
}

async function openDaily(button) {
  const status = $('daily-status');
  button.disabled = true;
  showNotice(status, 'Buscando el reto del día…');
  let challenge = saved('dailyChallenge', null);
  try {
    challenge = await fetchDaily();
    save('dailyChallenge', challenge);
  } catch {
    if (!challenge) {
      showNotice(status, 'No pudimos cargar el reto. Prueba de nuevo con conexión a internet.');
      return;
    }
    toast('Abriendo el último reto descargado · ' + challenge.date);
  } finally {
    button.disabled = false;
    if (challenge) showNotice(status, '');
  }
  if (!button.isConnected || location.hash !== '#lecciones' || !challenge) return;
  startDaily(challenge);
}

$('library').onsubmit = async event => {
  if (event.target.id !== 'chess-com-form') return;
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button');
  const status = $('game-search-status');
  const results = $('chess-com-games');
  const username = form.elements.username.value.trim();
  button.disabled = true;
  results.replaceChildren();
  showNotice(status, 'Buscando partidas…');
  try {
    const entries = await fetchGames(username, form.elements.month.value);
    if (!form.isConnected) return;
    reviewGames = entries;
    save('chessComUsername', username);
    results.innerHTML = entries.map((entry, index) =>
      `<button class="secondary" data-game="${index}">${esc(entry.white)} vs. ${esc(entry.black)} · ${entry.color === 'w' ? 'Blancas' : 'Negras'} · ${esc(entry.result)}</button>`).join('');
    showNotice(status, entries.length ? entries.length + ' partidas' : 'No hay partidas de ajedrez para este mes.');
  } catch (error) {
    showNotice(status, error instanceof TypeError || error.name === 'TimeoutError'
      ? 'No pudimos conectar con Chess.com. Puedes abrir un archivo PGN de una partida.'
      : error.message);
  } finally {
    button.disabled = false;
  }
};

$('library').onchange = async event => {
  if (event.target.id !== 'pgn-file' || !event.target.files[0]) return;
  const input = event.target;
  const file = input.files[0];
  input.value = '';
  try {
    if (file.size > 1024 * 1024) throw new Error('El archivo supera 1 MB.');
    const pgn = await file.text();
    if (!input.isConnected || location.hash !== '#lecciones') return;
    if (/\n\s*\[Event\s+/i.test(pgn.trim())) throw new Error('Selecciona un archivo PGN de una sola partida.');
    openReplay({
      pgn, white: pgn.match(/^\[White "([^"]*)"\]/m)?.[1] || 'Blancas',
      black: pgn.match(/^\[Black "([^"]*)"\]/m)?.[1] || 'Negras', color: 'w',
    });
  } catch (error) {
    toast(error.message);
  }
};

function lessonCard(l) {
  return `<button class="page-card lesson-card" data-lesson="${esc(l.id)}">
    <img src="${asset('./art/lesson' + lessonArt(l) + '.webp')}" alt="">
    <span><small>${esc(l.category)}</small><h3>${esc(l.title)}</h3>
    <small>${completed.has(l.id) ? '★ Completado' : isGuided(l) ? 'Ver demostración' : 'Practicar en el tablero'}</small></span>
  </button>`;
}
function openChallengeEditor() {
  let position = new Game().board();
  modal('Crear un desafío', `<form id="challenge-form" class="challenge-form">
    <label>Pieza para colocar <select name="brush"><option value="">Borrar pieza</option>
      ${['w','b'].map(side => Object.entries(names).map(([role, name]) =>
        `<option value="${side + role}">${name} · ${side === 'w' ? 'blancas' : 'negras'}</option>`).join('')).join('')}
    </select></label>
    <div id="position-editor" aria-label="Colocar piezas"></div>
    <div class="replay-actions"><button type="button" class="secondary" data-clear>Vaciar tablero</button>
    <button type="button" class="secondary" data-reset>Posición inicial</button></div>
    <label>Juegan <select name="turn"><option value="w">Blancas</option><option value="b">Negras</option></select></label>
    <small>Elige una pieza y toca una casilla. La posición comienza sin derechos de enroque ni captura al paso.</small>
    <label>Consigna<input required maxlength="80" name="title" placeholder="Encuentra el doble ataque"></label>
    <label>Pista<input maxlength="180" name="hint"></label>
    <label>Solución<select name="solution" required></select></label>
    <p role="status" id="position-status"></p><button class="primary">Generar enlace</button>
  </form>`);
  const form = $('challenge-form');
  const fields = form.elements;
  function updatePosition() {
    $('position-editor').innerHTML = position.map((code, i) => {
      const label = code ? names[code[1]] + (code[0] === 'w' ? ' blanco' : ' negro') : 'vacía';
      return `<button type="button" data-square-index="${i}" class="editor-square" aria-label="${squares[i]}, ${label}">${code ? piece(code) : ''}<small>${squares[i]}</small></button>`;
    }).join('');
    fields.solution.replaceChildren();
    try {
      const preview = challengeGame(placementFen(position, fields.turn.value));
      for (const move of preview.moves()) fields.solution.add(new Option(preview.notation(move) + ' · ' + move, move));
      showNotice($('position-status'), '');
    } catch (error) {
      showNotice($('position-status'), error.message);
    }
    form.querySelector('button.primary').disabled = !fields.solution.length;
  }
  form.onclick = e => {
    e.stopPropagation();
    const button = e.target.closest('button');
    if (button?.hasAttribute('data-square-index')) position[Number(button.dataset.squareIndex)] = fields.brush.value || null;
    else if (button?.hasAttribute('data-clear')) position.fill(null);
    else if (button?.hasAttribute('data-reset')) position = new Game().board();
    else return;
    updatePosition();
    if (button.hasAttribute('data-square-index')) $('position-editor').children[Number(button.dataset.squareIndex)].focus();
  };
  fields.turn.onchange = updatePosition;
  form.onsubmit = event => {
    event.preventDefault();
    const hash = '#reto=' + encodeURIComponent(JSON.stringify([placementFen(position, fields.turn.value),
      fields.solution.value, fields.title.value.trim(), fields.hint.value.trim()]));
    try { sharedLesson(hash); } catch (error) { showNotice($('position-status'), error.message); return; }
    const url = new URL(location.protocol === 'file:' ? 'https://alejolizal.github.io/ajedrex/' : location.href);
    url.hash = hash;
    modal('Compartir desafío', `<div id="share-result" class="dialog-stack">
      <label>Enlace para jugar<input id="share-link" readonly></label>
      <button class="primary" id="copy-link">Copiar enlace</button><a id="try-link" href="${esc(hash)}">Probar el desafío</a></div>`);
    $('share-link').value = url.href;
    $('copy-link').onclick = async () => {
      try { await navigator.clipboard.writeText(url.href); toast('Enlace copiado.'); }
      catch { $('share-link').select(); toast('Copia el enlace seleccionado.'); }
    };
    $('try-link').onclick = () => dialog.close();
  };
  updatePosition();
}

function learningMap() {
  const groups = new Map();
  for (const l of playableLessons()) {
    const topic = l.id === 'enroque' ? 'Enroque' : l.category;
    if (!groups.has(topic)) groups.set(topic, []);
    groups.get(topic).push(l);
  }
  return `<section class="page-card"><h3>Mapa de aprendizaje</h3><div class="learning-map">${[...groups].map(([topic, lessons]) => {
    const done = lessons.filter(l => completed.has(l.id)).length;
    const next = lessons.find(l => !completed.has(l.id));
    return `<div><strong>${esc(topic)}</strong><span>${done} de ${lessons.length}</span>
      <progress value="${done}" max="${lessons.length}" aria-label="${esc(topic)}"></progress>
      <button class="secondary" data-lesson="${(next || lessons[0]).id}">${next ? 'Continuar' : 'Repasar'} · ${esc((next || lessons[0]).title)}</button></div>`;
  }).join('')}</div></section>`;
}

function library() {
  const guided = catalog.lessons.filter(isGuided);
  $('library').innerHTML =
    `<div class="page-head"><div><h2>Las lecciones de Milo</h2><p class="page-intro">Elige un reto y resuélvelo en el tablero.</p></div><span>${totalLessons()} de ${playableLessons().length} completados</span></div>
 <section class="page-card"><h3>Desafíos compartidos</h3><button class="primary" data-create-challenge>Crear un desafío</button></section>
 ${learningMap()}
 ${guided.length ? `<section aria-labelledby="legendary-title">
   <h3 id="legendary-title">Jugadas legendarias</h3>
   <div class="lesson-grid">${guided.map(lessonCard).join('')}</div>
 </section>` : ''}
 <section class="page-card chess-com-box">
   <h3>Reto del día</h3>
   <button class="primary" data-daily>Abrir el reto de Chess.com</button>
   <p id="daily-status" role="status"></p>
 </section>
 <section class="page-card chess-com-box">
   <h3>Mis partidas</h3>
   <form id="chess-com-form" class="chess-com-form">
     <label>Usuario de Chess.com<input name="username" required maxlength="40" autocomplete="off" value="${esc(saved('chessComUsername', ''))}"></label>
     <label>Mes<input name="month" type="month" required value="${new Date().toISOString().slice(0, 7)}"></label>
     <button class="primary">Buscar partidas</button>
   </form>
   <label>Abrir archivo PGN <input type="file" id="pgn-file" accept=".pgn"></label>
   <p id="game-search-status" role="status"></p><div id="chess-com-games" class="external-games"></div>
   <small>Ajedrex es independiente de Chess.com.</small>
 </section>
 ${exercises.length ? `<section><h3>Mis ejercicios</h3><div class="read-list">${exercises.map(exercise => `
   <button data-exercise="${esc(exercise.id)}">${completed.has(exercise.id) ? '★ ' : ''}${esc(exercise.title)} · ${esc(exercise.sourceTitle)}</button>`).join('')}</div></section>` : ''}
 <div class="lesson-grid">${playableLessons().filter(l => !isGuided(l)).map(lessonCard).join('')}</div>
 <section><h2>Biblioteca de ajedrez</h2><div class="read-list">${catalog.readings.map((r, i) => `<button data-reading="${i}">${icon('book', 17)} &nbsp;${esc(r.title)}</button>`).join('')}</div></section>
 <section class="page-card sources"><details><summary>Fuentes, licencias y base de datos</summary>${catalog.sources.map((s) => `<p>${s.id === 'academia' ? '<b>Ajedrex</b>' : `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`} · ${esc(s.note)}</p>`).join('')}<p><a download="catalog.sqlite3" href="${asset('./data/catalog.sqlite3')}">Descargar catálogo SQLite</a></p></details></section>`;
}
$('library').onclick = (e) => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.hasAttribute('data-create-challenge')) return openChallengeEditor();
  if (el.hasAttribute('data-daily')) return openDaily(el);
  if (el.dataset.exercise) return startLesson(exercises.find(exercise => exercise.id === el.dataset.exercise));
  if (el.hasAttribute('data-game')) {
    try { openReplay(reviewGames[Number(el.dataset.game)]); }
    catch { toast('No se pudo abrir esta partida.'); }
    return;
  }
  if (el.dataset.lesson) {
    startLesson(playableLessons().find((l) => l.id === el.dataset.lesson));
    return;
  }
  const r = catalog.readings[Number(el.dataset.reading)];
  if (r)
    modal(
      r.title,
      `<p class="read-body">${esc(r.body)}</p><p class="reading-meta">${esc(r.author)} · <a href="${esc(r.licenseUrl)}" target="_blank" rel="noopener">${esc(r.license)}</a> · <a href="${esc(r.url)}" target="_blank" rel="noopener">Texto de origen</a></p>`,
    );
};
function workshop() {
  const cast = characterSets[prefs.set];
  $('workshop').innerHTML =
    `<h2>Taller de tableros</h2><p class="page-intro">Elige los colores y las piezas con las que quieres jugar.</p>
 <div class="themes">${Object.entries(themes)
   .map(
     ([id, [name, l, d]]) =>
       `<button class="page-card theme" data-theme="${id}" aria-pressed="${prefs.theme === id}"><span class="swatch" style="--d:${d};--l:${l}"></span>${name}</button>`,
   )
   .join('')}</div>
 <section class="page-card"><h3>Piezas del tablero</h3><div class="sets">${Object.entries(
   sets,
 )
   .map(
     ([id, name]) =>
       `<button class="set ${prefs.set === id ? 'selected' : ''}" data-set="${id}" aria-pressed="${prefs.set === id}">${name}</button>`,
   )
   .join(
     '',
   )}</div>${cast ? `<ul class="character-guide" aria-label="Personajes y piezas">${Object.entries(names).map(([role, name]) => `<li>${cast.sprite('w' + role)}<span><b>${cast.name(role)}</b><small>${name} · ${short[role]}</small></span></li>`).join('')}</ul><a href="#jugar">Jugar con ${sets[prefs.set]}</a> ${prefs.set === 'southpark' ? '<button type="button" class="secondary" data-sound-piece="kenny">Sonido del mate de Kenny</button>' : ''}` : '<p>Con «Mis personajes» puedes usar una imagen distinta por pieza y color. Las imágenes y tus estrellas quedan guardadas en este navegador.</p>'}</section>
 ${prefs.set === 'southpark' ? `<section class="page-card"><h3>Misiones de South Park</h3><div class="lesson-grid">${catalog.lessons.filter(l => l.category === missionCategory).map(lessonCard).join('')}</div></section>` : ''}
 <section class="page-card"><h3 id="image-editor" tabindex="-1">Usar mis imágenes</h3>
 <p>Suelta una imagen en la pieza que quieras cambiar o tócala para elegir un archivo (hasta 12 MB).</p>
 <div class="sets">${['w', 'b'].map((t) => `<button class="set ${uploadTeam === t ? 'selected' : ''}" aria-pressed="${uploadTeam === t}" data-team="${t}">${t === 'w' ? 'Piezas blancas' : 'Piezas negras'}</button>`).join('')}</div>
 <div class="upload-grid">${Object.keys(names)
   .map((p) => {
     const code = uploadTeam + p;
     const preview = sprite(code, images[code] ? 'custom' : prefs.set);
     return `<div class="upload" data-drop-piece="${code}"><label><span class="sprite-preview">${preview}</span><b>${names[p]}</b><span class="edit">${images[code] ? 'Cambiar imagen' : 'Elegir imagen'}</span><input class="sr" type="file" accept="image/*" aria-label="Elegir imagen para ${names[p]} (${uploadTeam === 'w' ? 'blancas' : 'negras'})" data-upload="${code}"></label>${images[code] ? '<button data-remove="' + code + '">Quitar imagen</button>' : ''}<button type="button" data-sound-piece="${code}">Sonidos</button></div>`;
   })
   .join(
     '',
   )}</div><p class="page-intro editor-footer"><a href="#jugar">Volver al tablero</a></p></section>`;
}
$('workshop').onclick = (e) => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.dataset.lesson) return startLesson(playableLessons().find(l => l.id === el.dataset.lesson));
  if (el.dataset.soundPiece) return openSoundEditor(el.dataset.soundPiece);
  if (el.dataset.theme) prefs.theme = el.dataset.theme;
  if (el.dataset.set) {
    if (el.dataset.set === 'custom' && prefs.set !== 'custom' && !Object.keys(images).length)
      prefs.customBase = prefs.set;
    prefs.set = el.dataset.set;
  }
  if (el.dataset.team) uploadTeam = el.dataset.team;
  if (el.dataset.remove) {
    pendingImages.delete(el.dataset.remove);
    const updated = { ...images };
    delete updated[el.dataset.remove];
    if (!save('images', updated)) return;
    images = updated;
  }
  save('style', prefs);
  setTheme();
  workshop();
  render();
};
const pendingImages = new Map();
async function assignImage(code, file) {
  const request = Symbol();
  pendingImages.set(code, request);
  if (file.size > 12 * 1024 * 1024) {
    toast('La imagen supera los 12 MB. Elige una más pequeña.');
    pendingImages.delete(code);
    return;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw Error('Imagen sin dimensiones');
    if (pendingImages.get(code) !== request) return;
    const canvas = document.createElement('canvas');
    canvas.width = 144;
    canvas.height = 144;
    const scale = 144 / Math.max(img.naturalWidth, img.naturalHeight),
      w = img.naturalWidth * scale,
      h = img.naturalHeight * scale;
    canvas.getContext('2d').drawImage(img, (144 - w) / 2, (144 - h) / 2, w, h);
    const updated = {
      ...images,
      [code]: canvas.toDataURL('image/png'),
    };
    if (save('images', updated)) {
      images = updated;
      if (prefs.set !== 'custom') prefs.customBase = prefs.set;
      prefs.set = 'custom';
      const savedStyle = save('style', prefs);
      setTheme();
      workshop();
      render();
      if (savedStyle) toast('Imagen guardada. Ya puedes jugar con tu pieza.');
    }
  } catch {
    toast('El navegador no pudo leer la imagen. Prueba con PNG, JPG o WebP.');
  } finally {
    URL.revokeObjectURL(url);
    if (pendingImages.get(code) === request) pendingImages.delete(code);
  }
}

async function pickImage(e) {
  const input = e.target;
  const file = input.files?.[0];
  if (file && input.dataset.upload) {
    await assignImage(input.dataset.upload, file);
    input.value = '';
  }
}
$('workshop').onchange = pickImage;
$('portrait-upload').onchange = pickImage;
function fileTarget(event) {
  return event.target.closest('[data-drop-piece], .square[data-piece]');
}
const hasFiles = e => Array.from(e.dataTransfer?.types || []).includes('Files');
for (const area of [$('board'), $('workshop')]) {
  area.ondragover = e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    const target = fileTarget(e);
    area.querySelector('.drop-ready')?.classList.remove('drop-ready');
    target?.classList.add('drop-ready');
    e.dataTransfer.dropEffect = target ? 'copy' : 'none';
  };
  area.ondragleave = e => {
    if (!e.target.contains(e.relatedTarget)) e.target.closest('.drop-ready')?.classList.remove('drop-ready');
  };
  area.ondrop = async e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    area.querySelector('.drop-ready')?.classList.remove('drop-ready');
    const target = fileTarget(e);
    if (!target) return toast('Suelta la imagen sobre una pieza.');
    if (e.dataTransfer.files.length !== 1) return toast('Elige una imagen para esta pieza.');
    const { piece, dropPiece, s } = target.dataset;
    if (s) inspected = s;
    await assignImage(piece || dropPiece, e.dataTransfer.files[0]);
  };
}
let activeRoomHash = '';
const rooms = onlineRooms({
  asset,
  redraw: render,
  apply(data, first) {
    if (first) flipped = data.side === 'b';
    if (!first && data.moves.length === free.moves.length + 1) {
      commit(data.moves.at(-1));
    } else if (first || data.moves.length !== free.moves.length) {
      game = new Game();
      for (const move of data.moves) {
        if (!game.play(move)) throw Error('No se pudo recuperar la posición de la sala.');
      }
      free.moves = [...data.moves];
      last = free.moves.at(-1) || '';
      selected = hintSquare = '';
    }
    rooms.finished = terminal.includes(game.status());
  },
});
function route() {
  const hash = location.hash;
  const inRoom = hash === '#en-linea' || hash.startsWith('#sala=');
  if (inRoom && activeRoomHash !== hash) {
    restoreFree();
    free = { mode: 'online', moves: [] };
    game = new Game();
    flipped = false;
    last = '';
    activeRoomHash = hash;
    rooms.enter(hash);
    render();
  } else if (!inRoom && activeRoomHash) {
    rooms.leave();
    activeRoomHash = '';
    restoreFree();
    flipped = false;
    render();
    scheduleBot();
  }
  $('room-panel').classList.toggle('hidden', !inRoom);
  $('play-area').classList.toggle('online-game', inRoom);
  if (location.hash.startsWith('#reto=') && lesson?.shareHash !== location.hash) {
    try { startLesson(sharedLesson(location.hash), false); }
    catch { location.hash = 'lecciones'; toast('El enlace de desafío es inválido. Pide un enlace nuevo.'); }
    return;
  }
  const tab = location.hash.slice(1),
    page = tab === 'personalizar' ? 'taller' : ['lecciones', 'taller'].includes(tab) ? tab : 'jugar';
  document.querySelectorAll('[data-tab]').forEach((a) => {
    a.classList.toggle('active', a.dataset.tab === page);
    if (a.dataset.tab === page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('play-area').classList.toggle('hidden', page !== 'jugar');
  if (page !== 'jugar' && guide?.playing) {
    stopGuidePlayback();
    renderGuide();
  }
  $('library').classList.toggle('hidden', page !== 'lecciones');
  $('workshop').classList.toggle('hidden', page !== 'taller');
  if (page === 'lecciones') library();
  if (page === 'taller') {
    workshop();
    if (tab === 'personalizar') $('image-editor').focus();
  }
}
setTheme();
restoreFree();
render();
route();
scheduleBot();
addEventListener('hashchange', route);
setInterval(() => { if (activeClock()?.since != null) updateClock(); }, 200);
try {
  const r = await fetch(asset('./data/catalog.json'));
  if (!r.ok) throw Error();
  catalog = await r.json();
  render();
  route();
} catch {
  toast(
    'No se pudo cargar el catálogo. Recarga la página para ver las lecciones.',
  );
}
