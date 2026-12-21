// One character per eighth note. A leading ">" cues the gull for a
// full bar, then creates a playable copy of that bar.
export const songs = [
  {
    title: '椰风汽水',
    bpm: 100,
    key: 0,
    color: '#ff8558',
    phrases: [
      'f---f---',
      'j---j---',
      'f-f-j---',
      'f-j-f---',
      '>f---j---',
      '>f-f-j---',
      'f-f-f-j-',
      'j---f-j-',
      'f-j-j-f-',
      'j-f-j---',
      '>j-j-f---',
      '>f-j-f-j-',
      'f---ffj-',
      'j---jjf-',
      'f-j-ffj-',
      'f-j-f---',
      '>f-f-j-j-',
      '>j-f-ffj-',
      'f-f-j-j-',
      'f-j-ffj-',
      'j-j-f-f-',
      'f-j-f---'
    ]
  },
  {
    title: '落日巡游',
    bpm: 120,
    key: 1,
    color: '#fa91bf',
    phrases: [
      'f-f-j-f-',
      'j---ffj-',
      'f-f-j-f-',
      'j-j-ff--',
      '>f-j-ffj-',
      '>j-j-ff--',
      'f--fj-j-',
      'f--fj-f-',
      'j-j-ffj-',
      'ffj-f---',
      '>f--fj-j-',
      '>ffj-f---',
      'j-j-ffj-',
      'f-f-jj--',
      'f-j-ffj-',
      'j-j-fff-',
      '>j-f-jj--',
      '>f-j-ffj-',
      'ffj-f-j-',
      'jjf-j-f-',
      'f--fj--j',
      'ffj-j-f-',
      'f-j-ffj-',
      'j-f-jjf-',
      'ffj-ffj-',
      'j-f-j-f-'
    ]
  },
  {
    title: '星夜烟火',
    bpm: 144,
    key: 2,
    color: '#69daff',
    phrases: [
      'f-f-ffj-',
      'j-j-jjf-',
      'f-j-ffj-',
      'ffj-j-f-',
      '>f-j-ffj-',
      '>j-f-jjf-',
      'f-fjj-f-',
      'jjf-ffj-',
      'j-jff-j-',
      'ffj-jjf-',
      '>f--fj-j-',
      '>ffj-jjf-',
      'f--fj-jf',
      'j--jf-fj',
      'f-fjf-j-',
      'jjffj-f-',
      '>f-jjf-f-',
      '>jjffj---',
      'ffjff-j-',
      'jjfjj-f-',
      'fjfjf-j-',
      'jfjfj-f-',
      '>f-f-jjf-',
      '>j-j-ffj-',
      'ffj-fjj-',
      'jjf-jff-',
      'f-fjjfj-',
      'j-jffjf-',
      'fjfjf-j-',
      'jfjfj-f-',
      'ffjjffjj',
      'f-j-f---'
    ]
  }
];
export const practice = {
  title: '新手练习',
  bpm: 84,
  key: 0,
  phrases: ['f---f---', 'j---j---', 'f---j---', 'f-j-f---', '>f---j---', '>f-f-j---']
};

export function chart(song) {
  const bars = [],
    notes = [];
  function add(pattern, mode) {
    const beat = bars.length * 4;
    bars.push(mode);
    [...pattern].forEach((key, i) => {
      if (key !== '-') notes.push({ beat: beat + i / 2, key, mode });
    });
  }
  for (const phrase of song.phrases) {
    if (phrase.startsWith('>')) {
      add(phrase.slice(1), 'demo');
      add(phrase.slice(1), 'echo');
    } else add(phrase, 'play');
  }
  const playable = notes.filter((n) => n.mode !== 'demo');
  return { bars, notes, playable, beats: bars.length * 4, step: 60 / song.bpm };
}

export class Round {
  constructor(song) {
    Object.assign(this, chart(song));
    this.index = this.combo = this.best = this.perfect = this.good = this.miss = 0;
    this.window = Math.min(0.155, this.step * 0.245);
    this.perfectWindow = Math.min(0.078, this.window * 0.56);
  }
  get score() {
    return Math.round(((this.perfect + this.good * 0.65) / this.playable.length) * 100000);
  }
  get rank() {
    return this.score === 100000
      ? 'S+'
      : this.score >= 93000
        ? 'S'
        : this.score >= 82000
          ? 'A'
          : this.score >= 70000
            ? 'B'
            : this.score >= 55000
              ? 'C'
              : 'D';
  }
  judge(type, delta) {
    const note = this.playable[this.index++];
    note.judged = type;
    this[type]++;
    this.combo = type === 'miss' ? 0 : this.combo + 1;
    this.best = Math.max(this.best, this.combo);
    return { type, delta, note };
  }
  advance(beat) {
    let last;
    while (
      this.index < this.playable.length &&
      (beat - this.playable[this.index].beat) * this.step > this.window
    ) {
      last = this.judge('miss', null);
    }
    return last;
  }
  hit(beat, key) {
    const late = this.advance(beat);
    const note = this.playable[this.index];
    if (!note) return late;
    const delta = (beat - note.beat) * this.step;
    if (Math.abs(delta) > this.window) return late;
    return this.judge(
      key !== note.key ? 'miss' : Math.abs(delta) <= this.perfectWindow ? 'perfect' : 'good',
      delta
    );
  }
}
