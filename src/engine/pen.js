/**
 * Ink layer on top of the 3D view.
 * - Apple Pencil always writes on the scene (no mode switch needed); fingers keep rotating and
 *   zooming. The pen button additionally lets a finger/mouse write (for use without a Pencil).
 * - Tools: 'pen' and 'eraser' (stroke eraser: touching a stroke removes it).
 * - Strokes are stored in normalised coordinates so they survive resizes. New segments are drawn
 *   incrementally (fast); the whole canvas is redrawn only on undo/erase/resize.
 */
export class Pen {
  constructor(host, { onChange, onPencil } = {}) {
    this.host = host;
    this.onChange = onChange;
    this.onPencil = onPencil; // called once when a Pencil is first used
    this.enabled = false; // finger/mouse inking
    this.tool = 'pen';
    this.color = '#e03131';
    this.width = 4;
    this.eraserRadius = 16; // px
    this.strokes = [];
    this.current = null;
    this.erasing = null;
    this.penSeen = false;

    const c = (this.canvas = document.createElement('canvas'));
    c.className = 'ink';
    host.appendChild(c);
    this.ctx = c.getContext('2d');

    this.cursor = document.createElement('div');
    this.cursor.className = 'eraser-cursor';
    host.appendChild(this.cursor);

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
    // iOS: stop the Pencil from starting text selection / magnifier
    this._touch = (e) => { if (this.current || this.erasing) e.preventDefault(); };
    host.addEventListener('touchstart', this._touch, { passive: false });
    host.addEventListener('touchmove', this._touch, { passive: false });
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

  setTool(t) {
    this.tool = t;
    this.host.classList.toggle('erasing', t === 'eraser');
  }

  _wants(e) {
    if (e.pointerType === 'pen') return true; // the Pencil always writes
    return this.enabled;
  }

  _pt(e) {
    const r = this.host.getBoundingClientRect();
    // Pencil reports pressure 0 on some first events — fall back to a mid value
    const pr = e.pointerType === 'pen' ? (e.pressure > 0 ? e.pressure : 0.5) : 0.5;
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, pr];
  }

  _down(e) {
    if (!this._wants(e)) return;
    if (e.target.closest && e.target.closest('.toolbar, .caption, .legend-box, button, .hint')) return;
    if (e.pointerType === 'pen' && !this.penSeen) { this.penSeen = true; this.onPencil?.(); }
    e.stopPropagation();
    e.preventDefault();
    try { this.host.setPointerCapture(e.pointerId); } catch {}
    if (this.tool === 'eraser') {
      this.erasing = { id: e.pointerId };
      this._eraseAt(e);
      return;
    }
    this.current = { id: e.pointerId, color: this.color, width: this.width, pts: [this._pt(e)] };
    this.strokes.push(this.current);
    this._drawDot(this.current);
  }

  _move(e) {
    if (this.tool === 'eraser' && this.enabled !== undefined) this._showCursor(e);
    if (this.erasing && e.pointerId === this.erasing.id) {
      e.stopPropagation();
      e.preventDefault();
      this._eraseAt(e);
      return;
    }
    if (!this.current || e.pointerId !== this.current.id) return;
    e.stopPropagation();
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const s = this.current;
    for (const ev of evs.length ? evs : [e]) {
      const p = this._pt(ev);
      const last = s.pts[s.pts.length - 1];
      s.pts.push(p);
      this._drawSeg(s, last, p);
    }
  }

  _up(e) {
    if (this.erasing && e.pointerId === this.erasing.id) {
      e.stopPropagation();
      this.erasing = null;
      this.onChange?.();
      return;
    }
    if (!this.current || e.pointerId !== this.current.id) return;
    e.stopPropagation();
    this.current = null;
    this.onChange?.();
  }

  _showCursor(e) {
    const r = this.host.getBoundingClientRect();
    const show = this.tool === 'eraser' && (e.pointerType === 'pen' || this.enabled);
    this.cursor.style.display = show ? 'block' : 'none';
    this.cursor.style.width = this.cursor.style.height = this.eraserRadius * 2 + 'px';
    this.cursor.style.transform = `translate(${e.clientX - r.left - this.eraserRadius}px, ${e.clientY - r.top - this.eraserRadius}px)`;
  }

  _eraseAt(e) {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    const [x, y] = this._pt(e);
    const px = x * w, py = y * h, R = this.eraserRadius;
    const hit = (s) => {
      const p = s.pts;
      const pad = R + s.width;
      for (let i = 0; i < p.length; i++) {
        const ax = p[i][0] * w, ay = p[i][1] * h;
        if (p.length === 1) return Math.hypot(ax - px, ay - py) < pad;
        if (i === 0) continue;
        const bx = p[i - 1][0] * w, by = p[i - 1][1] * h;
        const dx = ax - bx, dy = ay - by, L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((px - bx) * dx + (py - by) * dy) / L2));
        if (Math.hypot(bx + t * dx - px, by + t * dy - py) < pad) return true;
      }
      return false;
    };
    const before = this.strokes.length;
    this.strokes = this.strokes.filter((s) => !hit(s));
    if (this.strokes.length !== before) this.redraw();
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

  _lw(s, p) {
    return s.width * (0.55 + 0.9 * (p[2] || 0.5));
  }

  _drawDot(s) {
    const ctx = this.ctx, w = this.host.clientWidth, h = this.host.clientHeight, p = s.pts[0];
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(p[0] * w, p[1] * h, Math.max(2.5, this._lw(s, p) / 2), 0, Math.PI * 2);
    ctx.fill();
  }

  _drawSeg(s, a, b) {
    const ctx = this.ctx, w = this.host.clientWidth, h = this.host.clientHeight;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = this._lw(s, b);
    ctx.beginPath();
    ctx.moveTo(a[0] * w, a[1] * h);
    ctx.lineTo(b[0] * w, b[1] * h);
    ctx.stroke();
  }

  redraw() {
    const ctx = this.ctx;
    const w = this.host.clientWidth, h = this.host.clientHeight;
    ctx.clearRect(0, 0, w, h);
    for (const s of this.strokes) {
      this._drawDot(s);
      for (let i = 1; i < s.pts.length; i++) this._drawSeg(s, s.pts[i - 1], s.pts[i]);
    }
  }

  dispose() {
    this.ro.disconnect();
    this.host.removeEventListener('pointerdown', this._down, true);
    this.host.removeEventListener('pointermove', this._move, true);
    this.host.removeEventListener('pointerup', this._up, true);
    this.host.removeEventListener('pointercancel', this._up, true);
    this.host.removeEventListener('touchstart', this._touch);
    this.host.removeEventListener('touchmove', this._touch);
    this.canvas.remove();
    this.cursor.remove();
  }
}
