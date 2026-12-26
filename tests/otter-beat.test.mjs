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

import { prepare } from '../site/games/otter-beat/scenes.mjs';
for (const track of [...songs,practice]) {
  const scene = prepare(new Round(track),track.key,track===practice);
  assert.ok(scene.notes.length < new Round(track).notes.length);
  assert.equal(scene.notes[0].beat,2);
  assert.equal(scene.landings.size,scene.notes.length);
  for(const {beat,hold} of scene.notes){
    assert.ok(Number.isFinite(beat) && beat < scene.beats);
    const hit=scene.hit(beat,'f');
    if(hold) {
      assert.equal(hit.type,'hold');
      assert.equal(scene.advance(beat+.4),undefined);
      assert.equal(scene.advance(beat+hold).type,'perfect');
    } else assert.equal(hit.type,'perfect');
  }
  assert.equal(scene.score,100000);
  scene.extras++;
  assert.ok(scene.score < 100000);
  const goodRound=prepare(new Round(track),track.key,track===practice);
  for(const {beat,hold} of goodRound.notes) {
    const result=goodRound.hit(beat+.12/goodRound.step,'f');
    if(hold) assert.equal(goodRound.release(beat+hold).type,'good');
    else assert.equal(result.type,'good');
  }
  assert.equal(goodRound.score,75000);
  const silent=prepare(new Round(track),track.key,track===practice);
  silent.advance(silent.beats+1);
  assert.equal(silent.miss,scene.notes.length);
  console.log('PASS',track.title,scene.notes.length,'scene taps');
}
assert.equal(progress({'0-scene':{score:70000},1:{score:80000},'2-ear':{score:75000}}),3);

import { paradeSound } from '../site/games/otter-beat/parade.mjs';
import { scenery } from '../site/games/otter-beat/scenes.mjs';
const parade = prepare(new Round(songs[1]), 1, false);
assert.equal(parade.parade.length, parade.beats);
assert.equal(parade.parade.slice(0, 4).join(''), 'RPO-');
assert.equal(parade.parade.slice(12,16).join(''),'-A-A');
assert.equal(parade.parade.slice(36,40).join(''),'RPOO');
assert.ok(parade.notes.some(note => note.role === 'A'));
assert.ok(parade.notes.some(note => note.role === 'O'));
for (const [i, role] of parade.parade.entries()) {
  const sound = [];
  paradeSound({ round:parade, voice:(...args)=>sound.push(args) }, parade.parade, i, i*parade.step);
  assert.equal(parade.landings.has(i), role === 'A' || role === 'O');
  if (role === 'A') {
    assert.equal(parade.parade[i-1], '-');
    assert.equal(sound.length, 4); // two voices per animal
  } else if (role === 'R' || role === 'P') {
    assert.equal(sound.length, 2);
  } else if (parade.parade[i+1] === 'A') {
    assert.equal(new Set(sound.map(([at])=>at)).size, 2);
  } else {
    assert.equal(sound.length, 0); // leave the otter's turn silent
  }
}
assert.match(scenery(1), /id="wagon"/);
for (const key of [0,2]) {
  assert.doesNotMatch(scenery(key), /id="(?:wagon|face-R|face-P)"/);
  assert.equal(prepare(new Round(songs[key]), key, false).parade, undefined);
}
console.log('PASS float drummers, relay, two-hit responses, unison pickups and solo stages.');

import { playerPitch } from '../site/games/otter-beat/jazz.mjs';
import { clubLessons, lessonTrack, turnCue } from '../site/games/otter-beat/ensemble.mjs';
for (const key of [3,4,5]) {
  const club=prepare(new Round(songs[key]),key,false);
  assert.equal(club.calls.size,club.notes.length);
  assert.ok(club.notes.some(n=>n.beat%1>0));
  assert.equal(turnCue(club,1.99).answering,false);
  assert.equal(turnCue(club,2).answering,true);
  assert.equal(turnCue(club,2).press,false);
  assert.equal(turnCue(club,club.beats).answering,false);
  assert.match(scenery(key), /id="turn-star"/);
  const lessons=clubLessons(key);
  assert.deepEqual(new Set(lessons.map(f=>f.shape)),new Set(club.concert.map(f=>f.shape)));
  for (let index=0;index<lessons.length;index++) {
    const track=lessonTrack(songs[key],index);
    const lesson=prepare(new Round(track),key,false,track.lesson);
    assert.equal(lesson.beats,4);
    assert.equal(lesson.swing,club.swing);
    assert.equal(lesson.concert[0].shape,lessons[index].shape);
    const demo=[];
    const tutor=new Band();
    tutor.song=track;
    tutor.round=lesson;
    tutor.voice=()=>{};
    tutor.instrument=(note,time)=>demo.push(time);
    for(let i=0;i<8;i++) tutor.music(beatAt(track,i),i);
    assert.deepEqual(lesson.notes.map(n=>n.beat),demo.map(t=>t+2));
    for(const note of lesson.notes) {
      assert.equal(turnCue(lesson,note.beat-.03).press,false);
      assert.equal(turnCue(lesson,note.beat+.01).press,true);
      const hit=lesson.hit(note.beat+.12/lesson.step,'f');
      if(note.hold) {
        assert.ok(turnCue(lesson,note.beat+note.hold-.01).press);
        assert.ok(!turnCue(lesson,note.beat+note.hold).press);
        assert.equal(lesson.release(note.beat+note.hold).type,'good');
      } else assert.equal(hit.type,'good');
    }
    assert.equal(lesson.miss,0);
    assert.equal(lesson.good,lesson.notes.length);
  }
  const scheduled=[];
  const band=new Band();
  band.song=songs[key];
  band.round=club;
  band.voice=()=>{};
  band.instrument=(note,time,demo)=>scheduled.push({note,time,demo});
  for (let i=0;i<club.beats*2;i++) band.music(beatAt(songs[key],i)*club.step,i);
  assert.equal(scheduled.length,club.notes.length);
  for(const [i,note] of club.notes.entries()) {
    const call=scheduled[i];
    assert.ok(call.demo);
    assert.ok(Math.abs(call.time/club.step+2-note.beat)<1e-6);
    assert.equal(playerPitch(key,call.note),playerPitch(key,note));
    assert.ok(Number.isFinite(playerPitch(key,note)));
  }
}
const violin=prepare(new Round(songs[3]),3,false);
assert.equal(violin.hit(2,'f').type,'hold');
assert.equal(violin.score,0);
assert.equal(violin.hit(2.1,'f'),undefined);
assert.equal(violin.release(2.3).short,true);
assert.equal(violin.miss,1);
assert.equal(violin.hit(6,'f').type,'hold');
assert.equal(violin.release(7.47).type,'perfect');
assert.equal(violin.release(7.5),undefined);
console.log('PASS gesture timing, swing, demo/response parity, sustained bow and early release.');
