/**
 * Per-layer opacity control with smooth transitions between steps.
 *
 * Each layer gets an opacity *factor* (1 = as built, 0 = invisible). The fader multiplies every
 * material's built opacity by the factor, switches materials to transparent while faded, and
 * fades CSS labels too. Layers fade in when they appear, fade out before they disappear, and can
 * be "dimmed" in a step so that the new things of that step stand out.
 */
export class LayerFader {
  constructor(viewer) {
    this.viewer = viewer;
    this.layers = new Map(); // name → {obj, mats:[{m, op, tr, dw}], labels:[el], f, target, hideAtEnd}
    this.duration = 0.4;
    this._fn = (dt) => this._tick(dt);
  }

  /** Register the freshly built layers (call after every rebuild). */
  register(layers) {
    this.layers.clear();
    this.off = this.viewer.addTick(this._fn); // the viewer clears ticks on every rebuild
    for (const [name, obj] of Object.entries(layers)) {
      const mats = [], seen = new Set(), labels = [];
      obj.traverse((o) => {
        if (o.isCSS2DObject) labels.push(o.element);
        const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of ms) {
          if (seen.has(m) || m.userData?.noFade) continue;
          seen.add(m);
          mats.push({ m, op: m.opacity ?? 1, tr: !!m.transparent, dw: m.depthWrite });
        }
      });
      this.layers.set(name, { obj, mats, labels, f: obj.visible ? 1 : 0, target: obj.visible ? 1 : 0, hideAtEnd: false });
    }
  }

  /**
   * targets: Map name → factor (0 hides the layer). animate=false snaps immediately.
   */
  apply(targets, animate) {
    for (const [name, L] of this.layers) {
      const t = targets.get(name) ?? 0;
      const wasOn = L.target > 0 && L.obj.visible;
      L.target = t;
      L.hideAtEnd = t <= 0;
      if (!animate || this.duration <= 0) {
        L.f = t;
        L.obj.visible = t > 0;
        this._write(L);
        continue;
      }
      if (t > 0) {
        if (!wasOn) { L.f = 0; this._write(L); }
        L.obj.visible = true;
      }
    }
  }

  _tick(dt) {
    const k = this.duration > 0 ? dt / this.duration : 1;
    for (const L of this.layers.values()) {
      if (L.f === L.target) continue;
      const d = L.target - L.f;
      L.f = Math.abs(d) <= k ? L.target : L.f + Math.sign(d) * k;
      this._write(L);
      if (L.f <= 0 && L.hideAtEnd) L.obj.visible = false;
    }
  }

  _write(L) {
    const f = Math.max(0, Math.min(1, L.f));
    for (const e of L.mats) {
      const m = e.m;
      const faded = f < 0.999;
      m.opacity = e.op * f;
      const tr = e.tr || faded;
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      m.depthWrite = faded ? false : e.dw;
    }
    for (const el of L.labels) {
      el.style.opacity = f >= 0.999 ? '' : String(Math.max(0, f));
    }
  }

  dispose() {
    this.off?.();
  }
}
