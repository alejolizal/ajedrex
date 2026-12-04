// User recordings stay in IndexedDB. The Kenney clips ship with the game.
export const presets = [
  { id: 'nes09', kind: 'win', name: 'Subida de nivel' },
  { id: 'hit08', kind: 'win', name: 'Golpe de suerte' },
  { id: 'hit10', kind: 'loss', name: 'Tropiezo' },
  { id: 'hit15', kind: 'loss', name: 'Fin de ronda' },
];
export function presetEnabled(clip, personal, choices) {
  return choices?.[clip.id] ?? !personal.some(item => item.kind === clip.kind);
}
let opening;
function database() {
  if (!opening) {
    opening = new Promise((resolve, reject) => {
      const request = indexedDB.open('ajedrex-sounds', 1);
      request.onupgradeneeded = () => {
        const meta = request.result.createObjectStore('clips', { keyPath: 'id', autoIncrement: true });
        meta.createIndex('piece', 'code');
        request.result.createObjectStore('files');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => { opening = undefined; throw error; });
  }
  return opening;
}
function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function write(operation) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['clips', 'files'], 'readwrite');
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || new Error('No se pudo guardar el sonido.'));
    operation(tx.objectStore('clips'), tx.objectStore('files'));
  });
}
export async function clipsFor(code) {
  const db = await database();
  return result(db.transaction('clips').objectStore('clips').index('piece').getAll(code));
}
export const kennyMateClip = 'kenny-mate';
const playbackLevel = 0.2;
const moveClip = 'toc';
let context, output, tapBuffer, playing, generation = 0;
function audioContext() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)();
    output = context.createGain();
    output.gain.value = playbackLevel;
    output.connect(context.destination);
  }
  return context;
}
export async function enablePlayback() {
  const ctx = audioContext();
  if (ctx.state !== 'running') return ctx.resume();
  return Promise.resolve();
}
export async function addClips(code, kind, files) {
  const ctx = audioContext();
  for (const file of files) {
    try { await ctx.decodeAudioData(await file.arrayBuffer()); }
    catch { throw new Error('No se pudo leer «' + file.name + '». Prueba con WAV o MP3.'); }
  }
  await write((meta, bytes) => {
    for (const file of files) {
      const record = meta.add({ code, kind, name: file.name });
      record.onsuccess = () => bytes.add(file, record.result);
    }
  });
}
export function removeClip(id) {
  return write((meta, bytes) => { meta.delete(id); bytes.delete(id); });
}
export function stopSounds() {
  generation++;
  if (speaking) finishSpeech();
  if (playing) { playing.stop(); playing = undefined; }
}
async function loadBuffer(id, ctx, asset) {
  if (id === moveClip && tapBuffer) return tapBuffer;
  let bytes;
  if (id === moveClip || id === kennyMateClip || presets.some(clip => clip.id === id)) {
    const file = id === kennyMateClip ? 'kenny.mp3' : id + '.wav';
    const response = await fetch(asset('./audio/' + file));
    if (!response.ok) throw new Error('No se pudo cargar el sonido incluido.');
    bytes = await response.arrayBuffer();
  } else {
    const db = await database();
    const blob = await result(db.transaction('files').objectStore('files').get(Number(id)));
    if (!blob) return;
    bytes = await blob.arrayBuffer();
  }
  const buffer = await ctx.decodeAudioData(bytes);
  if (id === moveClip) tapBuffer = buffer;
  return buffer;
}

async function playClip(id, token, asset) {
  const ctx = audioContext();
  if (ctx.state !== 'running' || token !== generation) return;
  const buffer = await loadBuffer(id, ctx, asset);
  if (!buffer || token !== generation) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(output);
  playing = source;
  await new Promise(resolve => {
    source.onended = () => {
      if (playing === source) playing = undefined;
      source.disconnect();
      resolve();
    };
    source.start();
  });
  return true;
}
export async function previewClip(id, asset) {
  stopSounds();
  const token = generation;
  await enablePlayback();
  await playClip(id, token, asset);
}
export function randomClip(clips, kind, random = Math.random) {
  const list = clips.filter(c => c.kind === kind);
  return list[Math.floor(random() * list.length)];
}
// Only called after the engine accepts the move. A legal diagonal pawn move
// to an empty square captures the opposing pawn en passant.
export function defeatedPiece(move, mover, target, positionStatus) {
  const enemy = mover[0] === 'w' ? 'b' : 'w';
  if (positionStatus === 'mate') return enemy + 'k';
  if (!target && mover[1] === 'p' && move[0] !== move[2]) return enemy + 'p';
  return target;
}
let speaking, finishSpeech;
function speak(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  return new Promise(resolve => {
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'es-CL';
    voice.volume = playbackLevel;
    speaking = voice;
    const timeout = setTimeout(() => finishSpeech(), 4000);
    finishSpeech = () => {
      speaking = undefined;
      clearTimeout(timeout);
      voice.onend = voice.onerror = null;
      speechSynthesis.cancel();
      resolve();
    };
    voice.onend = voice.onerror = finishSpeech;
    try { speechSynthesis.speak(voice); }
    catch { finishSpeech(); }
  });
}

export async function playOutcome(winner, loser, choicesFor, asset, phrase, isKennyMate = false) {
  stopSounds();
  const token = generation;
  if (!loser) return playClip(moveClip, token, asset);
  if (isKennyMate) {
    const clip = randomClip(await choicesFor('kenny'), 'mate');
    if (token !== generation) return;
    if (clip && await playClip(clip.id, token, asset).catch(() => false)) phrase = '';
    else if (await playClip(kennyMateClip, token, asset).catch(() => false)) phrase = '';
  }
  if (token !== generation) return;
  if (phrase) await speak(phrase);
  if (token !== generation) return;
  for (const [code, kind] of [[winner, 'win'], [loser, 'loss']]) {
    const clip = randomClip(await choicesFor(code), kind);
    if (token !== generation) return;
    if (clip) await playClip(clip.id, token, asset);
  }
}
