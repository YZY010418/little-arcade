// Each bar has eight slots. Swing delays the second eighth of each pair.
export const PASS = 70000;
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
      'f---j---',
      'f---f-j-',
      'f-f-j---',
      'j---f-j-',
      'f-f-f-j-',
      'j---f-j-',
      'f-j-j-f-',
      'j-f-j---',
      'j-j-f---',
      'f-j-j---',
      'f-j-f-j-',
      'f-f-f---',
      'f---ffj-',
      'j---jjf-',
      'f-j-ffj-',
      'f-j-f---',
      'f-f-j-j-',
      'f-j-j-f-',
      'j-f-ffj-',
      'j-f-j-j-',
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
      'f-j-ffj-',
      'j-f-f-j-',
      'j-j-ff--',
      'f-jjff--',
      'f--fj-j-',
      'f--fj-f-',
      'j-j-ffj-',
      'ffj-f---',
      'f--fj-j-',
      'j-f-f--j',
      'ffj-f---',
      'f-jff---',
      'j-j-ffj-',
      'f-f-jj--',
      'f-j-ffj-',
      'j-j-fff-',
      'j-f-jj--',
      'j-jff-j-',
      'f-j-ffj-',
      'ffj-j-f-',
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
      'f-j-ffj-',
      'ffj-j-f-',
      'j-f-jjf-',
      'jjf-f-j-',
      'f-fjj-f-',
      'jjf-ffj-',
      'j-jff-j-',
      'ffj-jjf-',
      'f--fj-j-',
      'j-f-fj--',
      'ffj-jjf-',
      'f-jjffj-',
      'f--fj-jf',
      'j--jf-fj',
      'f-fjf-j-',
      'jjffj-f-',
      'f-jjf-f-',
      'j-fjf-j-',
      'jjffj---',
      'ffjjf---',
      'ffjff-j-',
      'jjfjj-f-',
      'fjfjf-j-',
      'jfjfj-f-',
      'f-f-jjf-',
      'j-fjj-f-',
      'j-j-ffj-',
      'ffj-j-f-',
      'ffj-fjj-',
      'jjf-jff-',
      'f-fjjfj-',
      'j-jffjf-',
      'fjfjf-j-',
      'jfjfj-f-',
      'ffjjffjj',
      'f-j-f---'
    ]
  },
  {
    title: '焦糖拿铁',
    bpm: 96,
    key: 3,
    color: '#ffbc6d',
    style: '波萨诺瓦',
    phrases: [
      'f---j-f-',
      'f--j--j-',
      'f-j-f--j',
      'f--j--j-',
      'f--j-f--',
      'j-f-j-f-',
      'f--j-f--',
      'j-f-j---',
      'f-j--jf-',
      'f--j--j-',
      'f-j--jf-',
      'j--f-j--',
      'j-f--jf-',
      'f--j-f-j',
      'f-j-f--j',
      'f--j--j-',
      'f---j-f-',
      'f--j--j-',
      'f-j-f--j',
      'f--j--j-',
      'f-j--jf-',
      'j--f-j--',
      'f-j-f--j',
      'f-j-f---'
    ]
  },
  {
    title: '蓝调晚餐',
    bpm: 112,
    key: 4,
    color: '#71d5e5',
    style: '蓝调',
    swing: 2 / 3,
    phrases: [
      'f-j-f--j',
      'f-j-f-j-',
      'f--jf-j-',
      'f-j-f--j',
      'j-f-j--f',
      'j-f-j-f-',
      'f-j-f--j',
      'f--jf-j-',
      'j-j-f--j',
      'f--jf-j-',
      'j-f-j-f-',
      'f-f-j---',
      'f-j-f--j',
      'f-j-f--j',
      'f--jf--j',
      'f-j-ffj-',
      'j-f-j--f',
      'j-f-j--f',
      'f-j-f--j',
      'f--jf-j-',
      'j-j-f--j',
      'f--jf-j-',
      'j-f-j--f',
      'f-j-f---'
    ]
  },
  {
    title: '午夜加演',
    bpm: 140,
    key: 5,
    color: '#ee8ad3',
    style: '摇摆爵士',
    swing: 0.62,
    phrases: [
      'f-j-f--j',
      'f-j-ffj-',
      'j-f-j--f',
      'j-f-jjf-',
      'f--jf-j-',
      'f-j-f--j',
      'f-jjffj-',
      'j-f-f---',
      'f-j-f--j',
      'f-j-ffj-',
      'j-f-j--f',
      'j-f-jjf-',
      'f--jf-j-',
      'f-j-f--j',
      'f-jjffj-',
      'ffj-j-f-',
      'j--fj-f-',
      'jfj-f--j',
      'f--jf-j-',
      'fjf-j--f',
      'j--fj-f-',
      'j-f-j--f',
      'f-j-f-j-',
      'ffj-jjf-',
      'f-j-f--j',
      'f-j-ffj-',
      'j-f-j--f',
      'j-f-jjf-',
      'f--jf-j-',
      'f-j-f--j',
      'fjf-jjf-',
      'f-j-f---'
    ]
  }
];
export const practice = {
  title: '新手练习',
  bpm: 84,
  key: 0,
  phrases: ['f---f---', 'j---j---', 'f---j---', 'f-j-f---', 'f-f-j---', 'j-j-f---', 'f-j-ffj-', 'f-j-f---']
};

// The same grid drives audio scheduling, scrolling and scoring.
export function beatAt(song, slot) {
  return Math.floor(slot / 2) + (slot % 2 ? (song.swing ?? 0.5) : 0);
}
export function chart(song) {
  const notes = [];
  [...song.phrases.join('')].forEach((key, i) => {
    if (key !== '-') notes.push({ beat: beatAt(song, i), key });
  });
  return { notes, beats: song.phrases.length * 4, step: 60 / song.bpm, swing: song.swing ?? 0.5 };
}
export function grade(score) {
  return score === 100000
    ? 'S+'
    : score >= 93000
      ? 'S'
      : score >= 82000
        ? 'A'
        : score >= PASS
          ? 'B'
          : score >= 55000
            ? 'C'
            : 'D';
}
// Earlier versions kept a separate high score for the listening challenge.
export function highest(records, key) {
  const scores = [records[key], records[key + '-ear'], records[key + '-scene']]
    .map((r) => r?.score)
    .filter((s) => Number.isInteger(s) && s >= 0 && s <= 100000);
  return scores.length ? Math.max(...scores) : null;
}
export function progress(records) {
  return songs.filter((s) => !s.style && highest(records, s.key) >= PASS).length;
}

export class Round {
  constructor(song) {
    Object.assign(this, chart(song));
    this.goodWeight = .65;
    this.extras = 0;
    this.index = this.combo = this.best = this.perfect = this.good = this.miss = 0;
    this.window = Math.min(0.155, this.step * 0.245);
    this.perfectWindow = Math.min(0.078, this.window * 0.56);
  }
  get score() {
    return Math.round((Math.max(0, this.perfect + this.good * this.goodWeight - this.extras * .5) / this.notes.length) * 100000);
  }
  get rank() {
    return grade(this.score);
  }
  // Only tighten the window on the short side of adjacent swung notes.
  tolerance(direction) {
    const neighbor = this.notes[this.index + direction];
    if (!neighbor) return this.window;
    const gap = Math.abs(neighbor.beat - this.notes[this.index].beat) * this.step;
    return Math.min(this.window, gap * 0.49);
  }
  judge(type, delta) {
    const note = this.notes[this.index++];
    note.judged = type;
    this[type]++;
    this.combo = type === 'miss' ? 0 : this.combo + 1;
    this.best = Math.max(this.best, this.combo);
    return { type, delta, note };
  }
  release(beat) {
    const pending=this.holding;
    if (!pending) return;
    this.holding=null;
    const short=(pending.end-beat)*this.step;
    if (short>.115) return {...this.judge('miss', pending.delta), short:true};
    return this.judge(pending.type,pending.delta);
  }
  advance(beat) {
    let last;
    if (this.holding) {
      if(beat<this.holding.end) return;
      last=this.release(beat);
    }
    while (
      this.index < this.notes.length &&
      (beat - this.notes[this.index].beat) * this.step > this.tolerance(1)
    ) {
      last = this.judge('miss', null);
    }
    return last;
  }
  hit(beat, key) {
    const late = this.advance(beat);
    if(this.holding) return late;
    const note = this.notes[this.index];
    if (!note) return late;
    const delta = (beat - note.beat) * this.step;
    if (Math.abs(delta) > this.tolerance(delta < 0 ? -1 : 1)) return late;
    if(note.hold && key===note.key) {
      const type = Math.abs(delta)<=this.perfectWindow ? 'perfect' : 'good';
      this.holding={note, delta, type, end:note.beat+note.hold};
      return {type:'hold',note,delta};
    }
    return this.judge(
      key !== note.key ? 'miss' : Math.abs(delta) <= this.perfectWindow ? 'perfect' : 'good',
      delta
    );
  }
}
