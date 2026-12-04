import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defeatedPiece, randomClip } from '../dist/sounds.js';

test('se sortea un único sonido de la lista correspondiente', () => {
  const clips = [{ id: 1, kind: 'win' }, { id: 2, kind: 'loss' }, { id: 3, kind: 'win' }];
  assert.equal(randomClip(clips, 'win', () => 0).id, 1);
  assert.equal(randomClip(clips, 'win', () => 0.999).id, 3);
  assert.equal(randomClip(clips, 'loss').id, 2);
  assert.equal(randomClip([], 'win'), undefined);
});

test('la derrota corresponde a la captura, al peón al paso o al rey en mate', () => {
  assert.equal(defeatedPiece('b5c6', 'wb', 'bn', 'playing'), 'bn');
  assert.equal(defeatedPiece('e5d6', 'wp', null, 'playing'), 'bp');
  assert.equal(defeatedPiece('d4e3', 'bp', null, 'playing'), 'wp');
  assert.equal(defeatedPiece('d8h4', 'bq', null, 'mate'), 'wk');
  assert.equal(defeatedPiece('d7e8q', 'wp', 'br', 'mate'), 'bk');
  assert.equal(defeatedPiece('e1g1', 'wk', null, 'playing'), null);
  assert.equal(defeatedPiece('a7a8q', 'wp', null, 'check'), null);
});

test('los clips incluidos están listos para jugar y respetan las mezclas por categoría', async () => {
  const { presets, presetEnabled } = await import('../dist/sounds.js');
  const { readFile } = await import('node:fs/promises');
  for (const kind of ['win', 'loss']) assert.equal(presets.filter(p => p.kind === kind).length, 2);
  for (const preset of presets) {
    const wav = await readFile(new URL('../dist/audio/' + preset.id + '.wav', import.meta.url));
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    assert.equal(presetEnabled(preset, [], {}), true);
    assert.equal(presetEnabled(preset, [{ kind: preset.kind }]), false);
    assert.equal(presetEnabled(preset, [{ kind: preset.kind }], { [preset.id]: true }), true);
    assert.equal(presetEnabled(preset, [], { [preset.id]: false }), false);
  }
});

test('el mate de Kenny usa el MP3 incluido y recupera la voz si el audio falla', async () => {
  const { playOutcome } = await import('../dist/sounds.js');
  const previous = { window: globalThis.window, speechSynthesis: globalThis.speechSynthesis,
    SpeechSynthesisUtterance: globalThis.SpeechSynthesisUtterance, fetch: globalThis.fetch };
  const { readFile } = await import('node:fs/promises');
  const mp3 = await readFile(new URL('../dist/audio/kenny.mp3', import.meta.url));
  const paths = [];
  let played = 0;
  let available = true;
  globalThis.fetch = async path => {
    paths.push(path);
    return available ? new Response(mp3) : new Response(null, { status: 404 });
  };
  const spoke = [];
  const queried = [];
  const choices = async code => {
    queried.push(code);
    return code === 'kenny' ? [{ id: 15, kind: 'mate' }] : [];
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = {
    speak(voice) { assert.equal(voice.volume, 0.2); spoke.push(voice.text); voice.onend(); },
    cancel() {},
  };
  globalThis.window = {
    AudioContext: class {
      state = 'running';
      async decodeAudioData(bytes) {
        assert.deepEqual(Buffer.from(bytes), mp3);
        return {};
      }
      createGain() {
        return { gain: { value: 1 }, connect() { assert.equal(this.gain.value, 0.2); } };
      }
      createBufferSource() {
        return { connect(output) { assert.equal(output.gain.value, 0.2); }, disconnect() {}, start() { played++; this.onended(); } };
      }
    },
    speechSynthesis, SpeechSynthesisUtterance,
  };
  try {
    await playOutcome('bq', 'wk', choices, path => path, '¡Mataron a Kenny!', true);
    assert.deepEqual(queried.splice(0), ['kenny', 'bq', 'wk']);
    assert.deepEqual(paths, ['./audio/kenny.mp3']);
    assert.equal(played, 1);
    assert.deepEqual(spoke, []);
    available = false;
    await playOutcome('bq', 'wk', choices, path => path, '¡Mataron a Kenny!', true);
    assert.deepEqual(queried.splice(0), ['kenny', 'bq', 'wk']);
    assert.deepEqual(spoke, ['¡Mataron a Kenny!']);
    await playOutcome('bq', 'wp', choices, path => path);
    assert.deepEqual(queried, ['bq', 'wp']);
  } finally {
    Object.assign(globalThis, previous);
  }
});
