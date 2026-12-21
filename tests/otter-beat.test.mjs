import assert from 'node:assert/strict';
import {
  songs,
  practice,
  Round,
  beatAt,
  grade,
  highest,
  progress,
  PASS
} from '../site/games/otter-beat/score.mjs';
import { Band } from '../site/games/otter-beat/music.mjs';

assert.equal(songs.filter((s) => s.style).length, 3);
assert.equal(songs.filter((s) => !s.style).length, 3);
for (const [i, song] of songs.entries()) assert.equal(song.key, i);

for (const song of [...songs, practice]) {
  const r = new Round(song);
  assert.ok(song.phrases.every((row) => /^[fj-]{8}$/.test(row)));
  const pattern = song.phrases.join('');
  assert.equal(r.notes.length, pattern.replaceAll('-', '').length);
  assert.equal(r.beats, song.phrases.length * 4);
  assert.equal(beatAt(song, 1), song.swing ?? 0.5);
  assert.equal(beatAt(song, 2), 1);
  assert.equal(beatAt(song, 3), 1 + (song.swing ?? 0.5));
  const band = new Band();
  band.song = song;
  band.round = r;
  // Accompaniment cannot play either of the player's drums.
  band.drum = () => assert.fail('Unexpected automatic drum strike');
  let voices = 0;
  band.voice = (t, hz, duration, level) => {
    assert.ok(t >= 0 && hz > 0 && duration > 0 && level > 0);
    voices++;
  };
  let index = 0;
  for (let slot = 0; slot < pattern.length; slot++) {
    const beat = beatAt(song, slot);
    band.music(beat * r.step, slot);
    if (pattern[slot] === '-') continue;
    const note = r.notes[index++];
    assert.equal(note.beat, beat);
    assert.equal(note.key, pattern[slot]);
    assert.equal(r.hit(beat, note.key).type, 'perfect');
    assert.equal(r.hit(beat, note.key), undefined);
  }
  assert.ok(voices > pattern.length);
  assert.equal(r.score, 100000);
  assert.equal(r.best, r.notes.length);
  assert.equal(r.rank, 'S+');
  const silent = new Round(song);
  silent.advance(silent.beats + 1);
  assert.equal(silent.miss, r.notes.length);
  assert.equal(silent.score, 0);
  console.log('PASS', song.title, r.notes.length, 'notes, all playable.');
}
assert.equal(grade(PASS), 'B');
assert.equal(grade(PASS - 1), 'C');
const records = {
  0: { score: 70000 },
  '0-ear': { score: 90000 },
  '1-ear': { score: 78000 },
  2: { score: 69999 },
  3: { score: 100000 }
};
assert.equal(highest(records, 0), 90000);
assert.equal(progress(records), 2);
assert.equal(progress({}), 0);
records[2].score = 70000;
assert.equal(progress(records), 3);
assert.equal(progress({ 0: { score: 1234567 }, 1: { score: '80000' }, 2: { score: -1 } }), 0);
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
assert.equal(r.score, Math.round((2.3 / r.notes.length) * 100000));
const pair = new Round({ bpm: 140, swing: 2 / 3, phrases: ['-fj-----'] });
assert.equal(pair.hit(0.88, 'j').type, 'perfect');
assert.equal(pair.miss, 1);
console.log('PASS timing, combos, swing, prior scores, and venue unlock threshold.');
