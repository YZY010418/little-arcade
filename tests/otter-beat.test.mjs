import assert from 'node:assert/strict';
import fs from 'node:fs';
import { songs, practice, Round } from '../site/games/otter-beat/score.mjs';
import { Band } from '../site/games/otter-beat/music.mjs';

for (const song of [...songs, practice]) {
  const r = new Round(song);
  assert.ok(song.phrases.every((row) => /^>?[fj-]{8}$/.test(row)));
  assert.ok(r.playable.length > 0);
  for (let bar = 0; bar < r.bars.length; bar++) {
    if (r.bars[bar] !== 'demo') continue;
    const events = (i) => r.notes.filter((n) => Math.floor(n.beat / 4) === i).map((n) => [n.beat % 4, n.key]);
    assert.equal(r.bars[bar + 1], 'echo');
    assert.deepEqual(events(bar), events(bar + 1));
  }
  // Exercise every accompaniment bar without opening an audio device.
  const band = new Band();
  band.song = song;
  band.round = r;
  const calls = [];
  band.drum = (key, t) => calls.push([key, t]);
  band.voice = (t, hz, duration, level) => {
    assert.ok(t >= 0 && hz > 0 && duration > 0 && level > 0);
  };
  for (let i = 0; i < r.beats * 2; i++) band.music((i * r.step) / 2, i);
  assert.deepEqual(
    calls,
    r.notes.filter((n) => n.mode === 'demo').map((n) => [n.key, n.beat * r.step])
  );

  for (const note of r.notes) {
    const hit = r.hit(note.beat, note.key);
    assert.equal(hit?.type, note.mode === 'demo' ? undefined : 'perfect');
    assert.equal(r.hit(note.beat, note.key), undefined);
  }
  assert.equal(r.score, 100000);
  assert.equal(r.best, r.playable.length);
  assert.equal(r.rank, 'S+');
  const silent = new Round(song);
  silent.advance(silent.beats + 1);
  assert.equal(silent.miss, r.playable.length);
  assert.equal(silent.score, 0);
  console.log('PASS', song.title, r.playable.length, 'playable notes,', calls.length, 'demo notes.');
}

const r = new Round(practice);
assert.equal(r.hit(-1, 'f'), undefined);
assert.equal(r.hit(-0.11 / r.step, 'f').type, 'good');
assert.equal(r.hit(2 + 0.1 / r.step, 'f').type, 'good');
assert.equal(r.combo, 2);
assert.equal(r.hit(4, 'f').type, 'miss');
assert.equal(r.combo, 0);
assert.equal(r.advance(6 + 0.16 / r.step).type, 'miss');
assert.equal(r.hit(8, 'f').type, 'perfect');
assert.equal(r.best, 2);
assert.equal(r.miss, 2);
assert.equal(r.score, Math.round((2.3 / r.playable.length) * 100000));
const read = (name) => fs.readFileSync(new URL('../site/' + name, import.meta.url), 'utf8');
assert.match(read('index.html'), /play\.html\?game=otter-beat/);
assert.match(read('player.js'), /'otter-beat':/);
for (const file of ['coast.svg', 'band.svg', 'game.mjs', 'lane.mjs']) read('games/otter-beat/' + file);
console.log('PASS timing, combos, wrong hits, misses and arcade integration.');
