const ink = '#112f4a';
const colors = { f: '#ff5142', j: '#159ef7' };
const icons = {
  f: new Path2D('M0-11 3.4-3.9 10.8-2.7 5.4 2.8 6.7 10 0 6.6-6.7 10-5.4 2.8-10.8-2.7-3.4-3.9Z'),
  j: new Path2D('M2-11-9 2H-1L-3 11 9-3H0Z')
};
export class Lane {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.bursts = [];
    this.size();
    new ResizeObserver(() => this.size()).observe(canvas);
  }
  size() {
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.w * ratio;
    this.canvas.height = this.h * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  hit(result) {
    this.bursts.push({ time: performance.now(), key: result.note.key, miss: result.type === 'miss' });
  }
  draw(round, beat, memory) {
    const { w, h, c } = this;
    if (!w || !h) return;
    const stride = w / (w < 520 ? 3.6 : 5.6);
    const radius = Math.min(stride * 0.221, h * 0.305);
    const x0 = Math.max(radius * 1.87, w * 0.145);
    const y = h * 0.5;
    c.clearRect(0, 0, w, h);
    c.lineJoin = 'round';
    const circle = (x, y, r, fill, stroke, width = 2) => {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    };
    c.fillStyle = '#dfd7bc';
    c.fillRect(0, y - 1, w, 2);
    for (let i = Math.floor(beat); i <= beat + w / stride; i++) {
      const x = x0 + (i - beat) * stride;
      if (i % 4 === 0) {
        c.fillStyle = '#e4d9b7';
        c.fillRect(x - 1, 7, 3, h - 14);
      }
      circle(x, y, 3.5, '#bfb99e');
    }
    const pulse = 1 - (beat - Math.floor(beat));
    circle(x0, y, radius * (1.32 + 0.18 * pulse ** 4), '#ffcb3b', ink, 3);
    circle(x0, y, radius * 1.06, ink);
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(x0 - 8, 0);
    c.lineTo(x0 + 8, 0);
    c.lineTo(x0, h * 0.113);
    c.fill();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const note of round.notes) {
      const diff = note.beat - beat;
      const x = x0 + diff * stride;
      if (x > w + radius * 2) break;
      const demo = note.mode === 'demo';
      if (note.judged || x < -radius || (demo && diff < -0.13)) continue;
      const hidden = memory && note.mode === 'echo';
      const r = radius * (demo ? 0.91 : 1);
      c.save();
      c.translate(x, y);
      if (demo) circle(0, 0, r + 3, '#ffd433', ink, 2);
      circle(0, 0, r, hidden ? '#fffdf3' : colors[note.key], demo ? '#fff2a0' : ink, Math.max(2, r * 0.09));
      if (hidden) {
        circle(0, 0, r * 0.47, '#ecdfba');
      } else {
        c.scale(r * 0.058, r * 0.058);
        c.fillStyle = '#ffeb68';
        c.strokeStyle = ink;
        c.lineWidth = 1.65;
        c.fill(icons[note.key]);
        c.stroke(icons[note.key]);
      }
      c.restore();
      if (demo && h > 68) {
        c.fillStyle = ink;
        c.font = 'bold 12px sans-serif';
        c.fillText('听', x, y - r - 12);
      }
    }
    for (const burst of this.bursts) {
      const progress = (performance.now() - burst.time) / 330;
      if (progress >= 1) continue;
      c.globalAlpha = 1 - progress;
      circle(x0, y, radius * (1.06 + progress * 0.58), burst.miss ? '#8291aa' : colors[burst.key], '#fff', 4);
      if (!burst.miss) {
        for (let j = 0; j < 10; j++) {
          const angle = (Math.PI * j) / 5;
          const d = radius * (1.22 + progress * 1.8);
          circle(
            x0 + Math.cos(angle) * d,
            y + Math.sin(angle) * d,
            Math.max(2, radius * 0.13),
            j % 2 ? '#ffbf16' : ink
          );
        }
      }
      c.globalAlpha = 1;
    }
    this.bursts = this.bursts.filter((b) => performance.now() - b.time < 330);
  }
}
