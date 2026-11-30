/**
 * Ink layer on top of the 3D view.
 * - When ink mode is on, Apple Pencil draws and fingers keep rotating/zooming the scene
 *   (like GoodNotes). If no pencil has been seen yet, a finger/mouse also draws.
 * - Strokes are stored in normalised coordinates so they survive resizes.
 */
export class Pen {
  constructor(host, { onChange } = {}) {
    this.host = host;
    this.onChange = onChange;
    this.enabled = false;
    this.color = '#e03131';
    this.width = 3;
    this.strokes = [];
    this.current = null;
    this.penSeen = false;

    const c = (this.canvas = document.createElement('canvas'));
    c.className = 'ink';
    host.appendChild(c);
    this.ctx = c.getContext('2d');

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();

    this._down = this._down.bind(this);
    this._move = this._move.bind(this);
    this._up = this._up.bind(this);
    // capture phase on the host: we see the event before OrbitControls on the canvas
    host.addEventListener('pointerdown', this._down, true);
    host.addEventListener('pointermove', this._move, true);
    host.addEventListener('pointerup', this._up, true);
    host.addEventListener('pointercancel', this._up, true);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.host.clientWidth, h = this.host.clientHeight;
    this.canvas.width = Math.max(1, w * dpr);
    this.canvas.height = Math.max(1, h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.redraw();
  }

  setEnabled(on) {
    this.enabled = on;
    this.host.classList.toggle('inking', on);
  }

  _wants(e) {
    if (!this.enabled) return false;
    if (e.pointerType === 'pen') { this.penSeen = true; return true; }
    return !this.penSeen; // finger/mouse draw only until a pencil shows up
  }

  _pt(e) {
    const r = this.host.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.pressure || 0.5];
  }

  _down(e) {
    if (!this._wants(e)) return;
    if (e.target.closest && e.target.closest('.toolbar, .caption, .legend-box, button')) return;
    e.stopPropagation();
    e.preventDefault();
    this.host.setPointerCapture?.(e.pointerId);
    this.current = { id: e.pointerId, color: this.color, width: this.width, pts: [this._pt(e)] };
    this.strokes.push(this.current);
  }

  _move(e) {
    if (!this.current || e.pointerId !== this.current.id) return;
    e.stopPropagation();
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs) this.current.pts.push(this._pt(ev));
    this.redraw();
  }

  _up(e) {
    if (!this.current || e.pointerId !== this.current.id) return;
    e.stopPropagation();
    this.current = null;
    this.onChange?.();
  }

  undo() {
    this.strokes.pop();
    this.redraw();
    this.onChange?.();
  }

  clear() {
    this.strokes = [];
    this.redraw();
    this.onChange?.();
  }

  redraw() {
    const ctx = this.ctx;
    const w = this.host.clientWidth, h = this.host.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of this.strokes) {
      const p = s.pts;
      if (p.length === 1) {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(p[0][0] * w, p[0][1] * h, s.width / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.strokeStyle = s.color;
      for (let i = 1; i < p.length; i++) {
        ctx.lineWidth = s.width * (0.55 + 0.9 * (p[i][2] || 0.5));
        ctx.beginPath();
        ctx.moveTo(p[i - 1][0] * w, p[i - 1][1] * h);
        ctx.lineTo(p[i][0] * w, p[i][1] * h);
        ctx.stroke();
      }
    }
  }

  dispose() {
    this.ro.disconnect();
    this.host.removeEventListener('pointerdown', this._down, true);
    this.host.removeEventListener('pointermove', this._move, true);
    this.host.removeEventListener('pointerup', this._up, true);
    this.host.removeEventListener('pointercancel', this._up, true);
    this.canvas.remove();
  }
}
