// MIDI pitches. Each row of the melody is a bar of eighth notes.
// Bass root, chord voicing and melody are kept separate from the drum chart.
const arrangements = [
  {
    chords: [
      [41, 57, 60, 64, 67],
      [43, 55, 59, 62, 65],
      [40, 55, 59, 62, 64],
      [45, 57, 60, 64, 67],
      [38, 53, 57, 60, 64],
      [43, 55, 59, 62, 65],
      [36, 55, 59, 60, 64],
      [36, 55, 57, 60, 64]
    ],
    verse: [
      '69 . 72 76 . 72 69 .',
      '67 . . 69 71 . 74 .',
      '67 . 71 74 . 76 79 .',
      '76 . . 72 . . 69 .',
      '65 . 69 72 . 69 65 .',
      '67 . . 71 74 71 69 .',
      '67 . 64 . 60 . . 64',
      '67 . . . 64 67 69 71'
    ],
    hook: [
      '72 . 72 76 79 . 76 .',
      '74 . 71 . . 67 69 71',
      '74 . 74 76 79 . 83 .',
      '81 . . 79 76 . 72 .',
      '77 . 76 . 74 72 69 .',
      '71 . 74 79 . 74 71 .',
      '72 . . 67 . 69 72 .',
      '76 . 74 . 72 . . .'
    ]
  },
  {
    chords: [
      [38, 53, 57, 60, 64],
      [43, 55, 59, 62, 65],
      [36, 55, 59, 64, 67],
      [45, 55, 60, 64, 67],
      [41, 53, 57, 60, 64],
      [40, 56, 59, 62, 64],
      [45, 55, 60, 64, 67],
      [45, 57, 60, 64, 69]
    ],
    verse: [
      '. 65 69 . 72 . 76 74',
      ' . 71 . 67 65 . 62 .',
      '64 . . 67 71 . 74 72',
      ' . 69 . 67 . 64 60 .',
      '65 . . 69 72 76 . 72',
      '71 68 . 64 . 68 71 .',
      '72 . 69 . . 64 67 69',
      ' . 72 . 69 67 . 64 .'
    ],
    hook: [
      '77 . 76 74 . 69 72 74',
      ' . 79 . 77 74 . 71 .',
      '76 . 79 76 . 74 71 72',
      ' . 76 . 72 69 . . 72',
      '81 . 79 77 . 76 72 69',
      '80 . 76 . 74 . 71 .',
      '72 . 76 79 . 76 72 .',
      '69 . . 67 69 . . .'
    ]
  },
  {
    chords: [
      [46, 58, 62, 65],
      [48, 55, 60, 64, 67],
      [45, 57, 60, 64, 67],
      [38, 53, 57, 62, 65],
      [43, 55, 58, 62, 65],
      [45, 57, 61, 64, 67],
      [38, 57, 62, 65, 69],
      [38, 57, 60, 62, 65]
    ],
    verse: [
      '70 . 69 . 65 62 . 65',
      '67 . 72 . 76 . 72 .',
      '69 . 67 . 64 60 . 64',
      '65 . 69 72 74 . . .',
      '70 . 67 65 . 62 65 .',
      '69 . 67 64 61 . 64 .',
      '62 . 65 69 . 72 74 .',
      '69 . . 65 62 . . .'
    ],
    hook: [
      '77 . 74 72 70 . 74 .',
      '76 . 72 70 67 70 72 .',
      '76 . 72 69 . 67 69 72',
      '74 . 77 . 81 . 77 .',
      '79 . 77 74 70 . 74 .',
      '76 . 73 . 69 73 76 .',
      '77 . 76 74 . 69 72 .',
      '74 . . . 62 . . .'
    ]
  }
];
export class Band {
  async open() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const c = this.ctx;
      this.volume = c.createGain();
      const limiter = c.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.ratio.value = 5;
      limiter.connect(this.volume).connect(c.destination);
      this.out = limiter;
      this.noise = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate);
      const samples = this.noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      this.stop();
    }
    await this.ctx.resume();
  }
  setVolume(value) {
    if (this.ctx) this.volume.gain.setTargetAtTime(value * 0.86, this.ctx.currentTime, 0.012);
  }
  stop() {
    clearInterval(this.timer);
    if (!this.ctx) return;
    const old = this.bus;
    if (old) {
      old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.008);
      setTimeout(() => old.disconnect(), 90);
    }
    this.bus = this.ctx.createGain();
    this.bus.connect(this.out);
  }
  voice(t, freq, duration, level, wave = 'sine', end = 0, attack = 0.004, musical = false) {
    const c = this.ctx,
      gain = c.createGain();
    let source;
    if (wave === 'noise') {
      source = c.createBufferSource();
      source.buffer = this.noise;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 0.7;
      source.connect(filter).connect(gain);
    } else {
      source = c.createOscillator();
      source.type = wave;
      source.frequency.value = freq;
      if (end) source.frequency.exponentialRampToValueAtTime(end, t + duration * 0.55);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + attack);
    if (musical) {
      gain.gain.exponentialRampToValueAtTime(level * 0.56, t + duration * 0.18);
      gain.gain.exponentialRampToValueAtTime(level * 0.045, t + duration * 0.82);
    }
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    gain.connect(this.bus);
    source.start(t);
    source.stop(t + duration + 0.01);
  }
  drum(key, t = this.ctx.currentTime) {
    if (key === 'f') {
      this.voice(t, 198, 0.36, 0.66, 'sine', 95);
      this.voice(t, 320, 0.18, 0.27, 'triangle', 200);
      this.voice(t, 720, 0.055, 0.28, 'noise');
    } else {
      this.voice(t, 540, 0.13, 0.31, 'triangle', 415);
      this.voice(t, 920, 0.079, 0.21, 'sine', 810);
      this.voice(t, 3100, 0.16, 0.48, 'noise');
    }
  }
  pitch(t, pitch, length, amplitude, wave, end, attack) {
    const hz = 440 * 2 ** ((pitch - 69) / 12);
    this.voice(t, hz, length, amplitude, wave, end && hz * end, attack, true);
  }
  music(t, i) {
    const { key } = this.song,
      a = arrangements[key];
    const bar = Math.floor(i / 8),
      b = bar % 8,
      n = i % 8;
    const hook = bar >= this.round.bars.length - 8 || (bar >= 8 && bar < 16);
    const [bass, ...chord] = a.chords[b];
    const demo = this.round.bars[bar] === 'demo';
    const sparse = demo || this.round.bars[bar] === 'echo';
    const d = this.round.step;
    const p = this.pitch.bind(this);
    // Each piece has its own kick, offbeat chords and bass line.
    if ((key === 1 && n % 2 === 0) || n === 0 || n === 4 || (key === 2 && n === 3)) {
      this.voice(t, 121, 0.27, 0.4, 'sine', 45);
      this.voice(t, 1080, 0.031, 0.09, 'noise');
    }
    if (n === 7 && this.round.bars[bar + 1] === 'demo') {
      this.voice(t, 1180, 0.17, 0.095, 'sine', 860);
      this.voice(t + 0.2 * d, 1040, 0.16, 0.084, 'sine', 740);
    }
    if (n === 2 || n === 6) {
      this.voice(t, 1770, 0.21, 0.135, 'noise');
      this.voice(t + 0.012, 2510, 0.144, 0.08, 'noise');
      this.voice(t, 185, 0.108, 0.095, 'triangle', 145);
    }
    this.voice(t, 8100, n === 7 && hook ? 0.16 : 0.072, n % 2 ? 0.086 : 0.043, 'noise');
    if (bar % 8 === 0 && !n) this.voice(t, 5400, 0.39, 0.16, 'noise');
    const interval = [
      [0, null, null, 7, 12, null, 7, null],
      [0, 12, null, 0, null, 7, 10, 12],
      [0, null, 12, 0, 7, null, 12, 7]
    ][key][n];
    if (interval !== null) {
      p(t, bass + interval, 0.89 * d, 0.185, 'triangle');
      p(t, bass + interval, 0.73 * d, 0.087);
    }
    if (
      [
        [0, 3, 6],
        [1, 3, 5, 7],
        [0, 3, 5]
      ][key].includes(n)
    ) {
      chord.forEach((m, j) => p(t + 0.009 * j, m, key === 0 ? 0.68 : 0.44, 0.052, 'triangle'));
    }
    const m = Number((hook ? a.hook : a.verse)[b].trim().split(' ')[n]);
    if (m && !sparse) {
      p(t, m, 1.09 * d, 0.18, key === 0 ? 'sine' : 'triangle', 0, 0.009);
      p(t, m + 12, 0.28, 0.052, key === 2 ? 'triangle' : 'sine');
      p(t + d * 0.75, m, 0.5 * d, 0.035);
      if (hook) p(t, m - 12, 0.6 * d, 0.052, 'triangle');
    } else if (sparse && n % 2 === 0) {
      p(t, chord[(n / 2) % chord.length] + 12, 0.58, 0.057);
    }
    if (demo) {
      const note = this.round.notes.find((note) => note.beat === i / 2);
      if (note) this.drum(note.key, t);
    }
  }
  // Schedule ahead on the audio timeline. Drawing never advances the music.
  start(song, round, from = -4, preview = false) {
    this.stop();
    this.song = song;
    this.round = round;
    this.origin = this.ctx.currentTime + 0.09 - from * round.step;
    let i = Math.ceil(from * 2);
    const last = preview ? 64 : round.beats * 2;
    const fill = () => {
      const now = this.ctx.currentTime;
      while (i <= last) {
        const t = this.origin + (i * round.step) / 2;
        if (t > now + 0.14) break;
        if (t >= now - 0.025) {
          if (i < 0) {
            if (i % 2 === 0) this.voice(t, i === -2 ? 1320 : 880, 0.13, 0.23, 'triangle');
          } else if (i === last) {
            const final = [
              [48, 55, 60, 64, 72],
              [45, 57, 60, 64, 69],
              [38, 57, 62, 65, 74]
            ][song.key];
            final.forEach((m, j) => this.pitch(t + 0.023 * j, m, 1.23, 0.14, 'triangle'));
          } else this.music(t, i);
        }
        i++;
      }
    };
    fill();
    this.timer = setInterval(fill, 28);
  }
  get beat() {
    return (this.ctx.currentTime - this.origin) / this.round.step;
  }
}
