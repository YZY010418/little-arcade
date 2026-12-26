// Four bass notes, a chord voicing, then the eight melody slots of a bar.
// The line alternates between a head and a written-out solo.
const bossa = [
  [[40, 47, 40, 47], [55, 62, 66, 71], '71 . 74 78 . 76 . 74', '67 71 74 . 78 76 74 .'],
  [[33, 40, 33, 40], [55, 61, 66, 71], '. 73 71 . 69 . 66 .', '73 . 76 78 . 81 78 76'],
  [[38, 45, 38, 45], [54, 61, 64, 69], '66 . 69 73 . 71 . 69', '76 . . 73 69 66 64 .'],
  [[35, 42, 35, 42], [57, 63, 67, 71], '. 67 66 . 63 . 59 .', '63 . 66 67 71 75 79 .'],
  [[43, 38, 43, 38], [54, 59, 62, 69], '62 . 66 69 . 71 . 74', '78 74 71 . 69 . 66 .'],
  [[42, 37, 42, 37], [52, 58, 61, 69], '. 73 70 . 66 . 64 .', '64 66 70 73 . 76 73 .'],
  [[40, 47, 40, 47], [55, 59, 62, 66], '64 . 67 71 . 69 . 66', '71 74 . 71 67 . 66 64'],
  [[33, 40, 33, 40], [55, 61, 66, 71], '. 64 66 . 69 . . .', '61 . 64 66 . 69 71 .']
];
const blues = [
  [[41, 45, 48, 47], [57, 63, 67, 74], '. . 65 68 69 . 72 .', '77 . 75 72 69 68 65 .'],
  [[46, 38, 41, 40], [56, 62, 65, 72], '75 . 72 . . 70 68 65', '. 65 68 70 72 . 75 77'],
  [[41, 45, 48, 45], [57, 63, 67, 72], '65 . . . 63 . 65 68', '81 . 80 77 75 72 69 68'],
  [[41, 43, 44, 45], [57, 62, 63, 67], '69 . 72 . . . . .', '69 72 . 69 65 . . .'],
  [[46, 45, 44, 43], [56, 62, 65, 72], '. . 70 72 75 . 77 .', '. 70 74 77 80 . 77 75'],
  [[46, 41, 40, 39], [56, 62, 67, 72], '80 . 77 . . 75 72 70', '74 72 70 . 68 . 65 63'],
  [[41, 45, 48, 49], [57, 63, 67, 72], '69 . . 68 65 . 63 65', '65 . 69 72 . 75 77 .'],
  [[38, 42, 45, 44], [54, 60, 63, 69], '66 . 69 . . . . .', '78 75 72 69 66 . 63 .'],
  [[43, 46, 50, 49], [58, 62, 65, 69], '67 . 70 . 74 . 77 .', '. 67 69 70 74 77 . 74'],
  [[36, 40, 43, 40], [58, 62, 64, 69], '76 . 75 72 . 70 67 .', '76 . 72 70 67 . 64 .'],
  [[41, 45, 38, 42], [57, 62, 67, 72], '69 . 68 65 . 63 65 .', '65 68 69 72 . 69 68 65'],
  [[43, 37, 36, 40], [58, 62, 64, 69], '. 67 70 . 72 . . 75', '65 . . 60 63 64 65 .']
];
const swing = [
  [[34, 38, 43, 42], [57, 62, 65, 72], '. 65 67 70 74 . 72 70', '74 77 81 . 79 77 74 .'],
  [[36, 40, 41, 45], [58, 63, 67, 74], '67 . 63 65 . 69 72 .', '. 75 79 82 81 79 77 75'],
  [[38, 41, 43, 37], [57, 62, 65, 69], '74 . 77 74 . 70 67 .', '74 . 72 70 69 . 67 65'],
  [[36, 40, 41, 45], [57, 63, 67, 72], '69 . . 72 75 . 72 .', '63 65 67 69 72 . 75 .'],
  [[46, 45, 44, 40], [56, 62, 65, 72], '. 70 74 77 80 . 77 74', '74 77 80 . 82 80 77 .'],
  [[39, 43, 44, 45], [55, 62, 65, 70], '75 . 74 70 67 . 65 .', '79 77 75 74 70 67 65 .'],
  [[46, 45, 43, 37], [57, 62, 65, 72], '62 65 67 . 70 . 74 .', '62 . 65 67 70 72 74 .'],
  [[36, 40, 41, 45], [57, 63, 67, 72], '72 . . 69 65 . . .', '75 72 69 65 70 . . .']
];
const bridge = [
  [[38, 42, 45, 46], [54, 60, 64, 69], '78 . 76 . 74 72 69 .'],
  [[45, 44, 43, 42], [54, 60, 65, 69], '. 69 72 74 78 . . .'],
  [[43, 47, 50, 49], [59, 65, 69, 74], '77 . 74 . 71 69 67 .'],
  [[43, 41, 40, 37], [59, 65, 68, 74], '. 67 71 74 77 . . .'],
  [[36, 40, 43, 45], [58, 64, 69, 74], '76 . 74 . 72 70 67 .'],
  [[46, 45, 43, 40], [58, 64, 68, 74], '. 67 70 72 76 . . .'],
  [[41, 45, 48, 46], [57, 63, 67, 74], '75 72 69 . 67 65 63 .'],
  [[45, 43, 41, 33], [57, 63, 66, 72], '65 . . . . 60 63 64']
];

function jazzBar(style,bar) {
  const section=style===2 && bar>=16 && bar<24 ? bridge : [bossa,blues,swing][style];
  return {section,row:section[bar%section.length]};
}

export function playerPitch(key, note) {
  const {row}=jazzBar(key-3, note.bar);
  const chord=row[1];
  const order=note.shape==='back'?[2,1]:note.shape==='skip'?[1,3]:[0,2,3];
  return chord[order[note.i]]+(key===3?12:0);
}

export function jazz(band, t, i) {
  const style = band.song.key - 3,
    bar = Math.floor(i / 8),
    n = i % 8,
    d = band.round.step;
  const {section,row}=jazzBar(style,bar);
  const [bass, chord, head, solo] = row;
  const melody = solo && bar >= section.length && bar < 2 * section.length ? solo : head;
  const p = band.pitch.bind(band);
  const v = band.voice.bind(band);
  const brushed = style === 0;
  const backbeat = n === 2 || n === 6;
  // Plucked bass, with fifths in the bossa and a moving line in the swing numbers.
  if (n % 2 === 0 && !(brushed && backbeat)) {
    const root = bass[n / 2];
    const len = (brushed ? 1.8 : 1.22) * d;
    p(t, root, len, 0.24);
    p(t, root + 12, len * 0.58, 0.094, 'triangle');
    p(t, root + 19, 0.16, 0.041);
    v(t, 640, 0.075, 0.049, 'noise');
  }
  if (brushed && (n === 3 || n === 7)) p(t, bass[(n - 1) / 2], 0.6 * d, 0.175, 'triangle');
  // Brush sweeps, ride cymbal and a closed hi-hat on two and four.
  if (n % 2 === 0) {
    v(t, backbeat ? 5200 : 2600, brushed ? 0.24 : 0.38, backbeat ? 0.095 : 0.052, 'noise', 0, 0.012);
    if (!brushed) {
      v(t, 3012, 0.21, 0.019);
      v(t, 5107, 0.32, 0.016);
    }
    if (!backbeat) v(t, 95, 0.23, 0.14, 'sine', 54);
  }
  if (n === 3 || n === 7) v(t, 7100, 0.11, 0.081, 'noise');
  if (backbeat) v(t, 1600, 0.31, brushed ? 0.057 : 0.087, 'noise', 0, 0.038);
  // Syncopated piano comping, with a softer electric tint at the café.
  const comp = brushed ? (bar % 2 ? [1, 4, 7] : [0, 3, 6]) : bar % 2 ? [1, 4, 7] : [0, 5];
  if (comp.includes(n)) {
    const duration = (n % 2 ? 0.84 : 1.64) * d;
    chord.forEach((m, j) => {
      p(t + j * 0.006, m, duration, 0.06);
      p(t + j * 0.006, m + 12, duration * 0.64, 0.018, 'triangle');
      if (brushed) p(t + j * 0.006, m + 19, 0.24, 0.011);
    });
  }
  if(band.round.concert) {
    const cue=band.round.calls.get(i);
    // Leave the answering phrase open for the live instrument.
    if(cue) band.instrument(cue,t,true);
    if(n===4) v(t,820,.065,.13,'triangle',420);
    return;
  }
  const note = Number(melody.split(' ')[n]);
  if (!note) return;
  const length = (melody.split(' ')[n + 1] === '.' ? 1.65 : 0.88) * d;
  if (style === 0) {
    p(t, note, length, 0.192);
    p(t, note + 12, 0.26, 0.071, 'triangle');
    p(t, note + 19, 0.13, 0.032);
  } else if (style === 1) {
    // Vibraphone mallet and a ringing overtone two octaves up.
    p(t, note, length + 0.4, 0.178);
    p(t, note + 24, 0.13, 0.045);
    p(t + 0.005, note, length + 0.29, 0.055, 'sine', 1.009);
  } else {
    // Muted horn with a slight scoop on sustained notes.
    const hz = 440 * 2 ** ((note - 69) / 12);
    for (const [k, level] of [
      [1, 0.157],
      [2, 0.078],
      [3, 0.051],
      [4, 0.019],
      [5, 0.008]
    ]) {
      v(t, hz * k * (n % 2 ? 1 : 0.986), length, level, 'sine', hz * k, 0.027, true);
    }
  }
}
