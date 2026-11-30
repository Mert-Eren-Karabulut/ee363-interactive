/**
 * Kit — the building blocks every lecture / example scene is made of.
 *
 * A fresh Kit is handed to `build(k, p)` each time a scene is (re)built. Everything it
 * creates is returned as THREE.Object3D; put those in the layers object you return.
 * Coordinates are physics coordinates (z up). Points may be [x,y,z] arrays or Vector3.
 *
 * Quick reference (all `opts` are optional):
 *   k.group(...objs)                              → Group
 *   k.arrow(origin, vec, {color, shaft, head, label, opacity})
 *   k.vectorField(fn, points, {color, scale, max, min, mode:'clamp'|'log'|'unit', colorBy:'magnitude', map})
 *   k.fieldLines(fn, seeds, {color, width, step, maxSteps, bounds:[[x0,y0,z0],[x1,y1,z1]], stop(p),
 *                            direction:'both'|'forward'|'backward', arrows:n, arrowSize, closeLoops})
 *   k.line(points, {color, width, dashed, dash, gap, opacity})      fat polyline (pixel width)
 *   k.curve(t => [x,y,z], t0, t1, n)               → array of Vector3
 *   k.circle(center, r, normal=[0,0,1], n=96)      → array of Vector3 (closed, first point repeated)
 *   k.tube(points, {radius, color, opacity, closed})
 *   k.wire(points, {radius, color, I:+1|-1, flow:true, speed, count, closed})  tube + moving current dots
 *   k.flow(points, {count, speed, color, size, closed, I})            moving dots only
 *   k.sphere(center, r, mat), k.cylinder(p0, p1, r, {open, ...mat}), k.box(min, max, mat)
 *   k.shell({a, b, phi0, phi1, z0, z1}, mat)       cylindrical shell sector a≤r≤b (coax, washers, toroid cores)
 *   k.torus(R, r, mat), k.rect(origin, u, v, mat)  rectangle spanned by vectors u, v from origin
 *   k.disk(center, r, normal, mat)                 flat disk (e.g. the surface bounded by a loop)
 *   k.section(obj, {remove:[{normal, point}], mode, cap})   cut a closed solid open with FILLED cut faces
 *       mat also accepts {order: renderOrder, polygonOffset: n (push back to avoid z-fighting), depthTest}
 *   k.mesh(geometry, mat), k.material(mat)
 *       mat = {color, opacity, metal, rough, wireframe, side:'double'|'front'|'back', emissive, depthWrite, flat}
 *   k.charge(pos, q, {r, label})                   red (+) / blue (−) ball with sign
 *   k.label(pos, tex, {color, size, bg, plain, cls, offset:[dx,dy], occlude, ignore})  KaTeX label (CSS overlay);
 *       offset in px (+x right, +y up); occlude:true hides it while an opaque mesh is in front (ignore: a mesh to skip)
 *   k.axes({length, origin, negative, labels})
 *   k.unitVectors(pos, 'cart'|'cyl'|'sph', {length})
 *   k.surfacePlot(fn(x,y), {x:[a,b], y:[c,d], n:[nx,ny], zScale, z0, map, range, opacity, wire})
 *   k.scalarPlane(fn(p), {origin, u, v, n:[nu,nv], map, range, opacity, contours: levels|number, contourColor, contourWidth})
 *   k.colorMesh(mesh, fn(worldPoint) → value, {map, range})
 *   k.dimension(a, b, tex, {color, offset, occlude})  measurement line with end ticks and label
 *   k.angleArc(center, v1, v2, r, tex, {color, occlude})
 *   k.legend(map, [lo,hi], tex, {layer})           colour-bar legend in the canvas corner (only while `layer` is visible)
 *   k.tick((dt, t) => …)                           per-frame callback (auto-removed on rebuild)
 *   k.tween(seconds, u => …, {ease})               animation 0→1, returns Promise
 */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { COLORS } from './colors.js';
import { colormap, normalize } from './colormap.js';
import { tex as renderTex } from './tex.js';
import { toV, V } from './math.js';

const Y = new THREE.Vector3(0, 1, 0);
const tmpQ = new THREE.Quaternion();
const tmpM = new THREE.Matrix4();

// Unit arrow along +Y from 0 to 1: shaft + head (head is last 28%).
let UNIT_ARROW = null;
function unitArrowGeometry() {
  if (UNIT_ARROW) return UNIT_ARROW;
  const shaft = new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10, 1);
  shaft.translate(0, 0.36, 0);
  const head = new THREE.ConeGeometry(0.12, 0.28, 14, 1);
  head.translate(0, 0.86, 0);
  UNIT_ARROW = BufferGeometryUtils.mergeGeometries([shaft.toNonIndexed(), head.toNonIndexed()]);
  UNIT_ARROW.computeVertexNormals();
  UNIT_ARROW.userData.shared = true;
  return UNIT_ARROW;
}

/** Arc-length parametrised polyline usable as a THREE.Curve (for tubes). */
class PolylineCurve extends THREE.Curve {
  constructor(pts, closed) {
    super();
    this.pts = closed && pts[0].distanceTo(pts[pts.length - 1]) > 1e-9 ? [...pts, pts[0]] : pts;
    this.lens = [0];
    for (let i = 1; i < this.pts.length; i++) this.lens.push(this.lens[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
  }
  getPoint(t, out = new THREE.Vector3()) {
    const L = this.lens, total = L[L.length - 1] || 1, s = Math.min(1, Math.max(0, t)) * total;
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; }
    const u = (s - L[lo]) / (L[hi] - L[lo] || 1);
    return out.copy(this.pts[lo]).lerp(this.pts[hi], u);
  }
}

export class Kit {
  constructor(viewer, overlay) {
    this.viewer = viewer;
    this.overlay = overlay; // DOM element for legends
    this.COLORS = COLORS;
    this.V = V;
    this._alive = true;
    this.legends = [];
  }

  kill() {
    this._alive = false;
  }

  // ───────────── generic ─────────────
  group(...objs) {
    const g = new THREE.Group();
    for (const o of objs.flat()) if (o) g.add(o);
    return g;
  }

  material(o = {}) {
    const side = o.side === 'front' ? THREE.FrontSide : o.side === 'back' ? THREE.BackSide : THREE.DoubleSide;
    const opacity = o.opacity ?? 1;
    const m = new THREE.MeshStandardMaterial({
      color: o.color ?? '#9aa5b1',
      metalness: o.metal ? 0.75 : 0.05,
      roughness: o.rough ?? (o.metal ? 0.32 : 0.55),
      transparent: opacity < 1,
      opacity,
      side,
      wireframe: !!o.wireframe,
      emissive: o.emissive ?? '#000000',
      emissiveIntensity: o.emissive ? 0.6 : 0,
      depthWrite: o.depthWrite ?? opacity >= 1,
      flatShading: !!o.flat,
      vertexColors: !!o.vertexColors,
    });
    if (o.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = o.polygonOffset; m.polygonOffsetUnits = o.polygonOffset; }
    if (o.depthTest === false) m.depthTest = false;
    return m;
  }

  mesh(geometry, mat = {}) {
    const m = new THREE.Mesh(geometry, mat.isMaterial ? mat : this.material(mat));
    if ((mat.opacity ?? 1) < 1) m.renderOrder = 2;
    if (mat.order != null) m.renderOrder = mat.order;
    return m;
  }

  // ───────────── vectors ─────────────
  arrow(origin, vec, o = {}) {
    const p = toV(origin);
    const v = toV(vec);
    const len = v.length();
    const g = new THREE.Group();
    if (len < 1e-9) return g;
    const shaftR = o.shaft ?? 0.035 * Math.min(1.6, Math.max(0.7, len));
    const headL = Math.min(len * 0.45, o.head ?? 0.22);
    const headR = headL * 0.42;
    const mat = this.material({ color: o.color ?? COLORS.E, opacity: o.opacity, emissive: o.glow ? o.color : undefined });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, len - headL, 12), mat);
    shaft.position.y = (len - headL) / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(headR, headL, 18), mat);
    head.position.y = len - headL / 2;
    const inner = new THREE.Group();
    inner.add(shaft, head);
    inner.quaternion.setFromUnitVectors(Y, v.clone().normalize());
    g.add(inner);
    g.position.copy(p);
    if (o.label) {
      const tip = v.clone().multiplyScalar(1 + 0.12 / Math.max(len, 0.3));
      g.add(this.label(tip, o.label, { color: o.labelColor ?? o.color, offset: o.labelOffset, size: o.labelSize }));
    }
    return g;
  }

  vectorField(fn, points, o = {}) {
    const pts = points.map(toV);
    const geo = unitArrowGeometry();
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1 });
    const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, pts.length));
    const base = new THREE.Color(o.color ?? COLORS.E);
    const vals = pts.map((p) => fn(p.clone()));
    const mags = vals.map((v) => (v ? v.length() : 0));
    const finite = mags.filter((m) => Number.isFinite(m) && m > 0).sort((a, b) => a - b);
    const ref = o.ref ?? (finite.length ? finite[Math.floor(finite.length * 0.8)] : 1);
    const scale = o.scale ?? 0.5;
    const maxL = o.max ?? scale * 1.6;
    const minL = o.min ?? scale * 0.15;
    const thick = o.thickness ?? scale * 0.9;
    const col = new THREE.Color();
    let n = 0;
    pts.forEach((p, i) => {
      const v = vals[i];
      const m = mags[i];
      if (!v || !Number.isFinite(m) || m < (o.cutoff ?? 1e-12)) return;
      let L;
      if (o.mode === 'unit') L = scale;
      else if (o.mode === 'log') L = scale * Math.log1p((m / ref) * 1.7) / Math.log1p(1.7);
      else L = scale * (m / ref);
      L = Math.min(maxL, Math.max(minL, L));
      tmpQ.setFromUnitVectors(Y, v.clone().divideScalar(m));
      const sx = thick * Math.min(1, 0.45 + L / scale * 0.55);
      tmpM.compose(p, tmpQ, new THREE.Vector3(sx, L, sx));
      inst.setMatrixAt(n, tmpM);
      if (o.colorBy === 'magnitude') colormap(o.map ?? 'magnitude', Math.min(1, m / (ref * 1.6)), col);
      else col.copy(base);
      inst.setColorAt(n, col);
      n++;
    });
    inst.count = n;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    return inst;
  }

  // ───────────── lines ─────────────
  line(points, o = {}) {
    const pts = points.map(toV);
    if (pts.length < 2) return new THREE.Group();
    const geo = new LineGeometry();
    geo.setPositions(pts.flatMap((p) => [p.x, p.y, p.z]));
    const mat = new LineMaterial({
      color: new THREE.Color(o.color ?? '#333').getHex(),
      linewidth: o.width ?? 3,
      dashed: !!o.dashed,
      dashSize: o.dash ?? 0.12,
      gapSize: o.gap ?? 0.08,
      transparent: (o.opacity ?? 1) < 1,
      opacity: o.opacity ?? 1,
      worldUnits: false,
    });
    this.viewer.trackLineMaterial(mat);
    const line = new Line2(geo, mat);
    if (o.dashed) line.computeLineDistances();
    return line;
  }

  segments(pairs, o = {}) {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(pairs.flatMap(([a, b]) => { const A = toV(a), B = toV(b); return [A.x, A.y, A.z, B.x, B.y, B.z]; }));
    const mat = new LineMaterial({
      color: new THREE.Color(o.color ?? '#333').getHex(), linewidth: o.width ?? 2,
      transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, worldUnits: false,
    });
    this.viewer.trackLineMaterial(mat);
    return new LineSegments2(geo, mat);
  }

  curve(f, t0, t1, n = 100) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(toV(f(t0 + ((t1 - t0) * i) / n)));
    return out;
  }

  circle(center, r, normal = [0, 0, 1], n = 96) {
    const c = toV(center), nz = toV(normal).normalize();
    const a = Math.abs(nz.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    // u ⟂ n, w = n × u → points run counter-clockwise about the normal (right-hand rule)
    const u = a.clone().addScaledVector(nz, -a.dot(nz)).normalize(), w = nz.clone().cross(u);
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = (2 * Math.PI * i) / n;
      out.push(c.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t)));
    }
    return out;
  }

  tube(points, o = {}) {
    const pts = points.map(toV);
    // piecewise-linear path (keeps sharp corners of rectangular loops / cores)
    const path = new PolylineCurve(pts, !!o.closed);
    const geo = new THREE.TubeGeometry(path, Math.min(2000, Math.max(16, pts.length * 4)), o.radius ?? 0.04, 12, !!o.closed);
    return this.mesh(geo, { color: o.color ?? COLORS.conductor, opacity: o.opacity, metal: o.metal ?? true, emissive: o.emissive });
  }

  /** Moving dots along a polyline: shows the direction of current. I<0 reverses. */
  flow(points, o = {}) {
    const pts = points.map(toV);
    const closed = o.closed ?? pts[0].distanceTo(pts[pts.length - 1]) < 1e-6;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = lens[lens.length - 1] || 1;
    const count = o.count ?? Math.max(4, Math.round(total / 0.35));
    const geo = new THREE.SphereGeometry(o.size ?? 0.045, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ color: o.color ?? COLORS.J });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const speed = (o.speed ?? 0.6) * Math.sign(o.I ?? 1);
    const at = (s) => {
      s = ((s % total) + total) % total;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < s) i++;
      const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      return pts[i - 1].clone().lerp(pts[i], u);
    };
    const m = new THREE.Matrix4();
    const update = (t) => {
      for (let j = 0; j < count; j++) {
        let s = (j / count) * total + t * speed;
        if (!closed) s = ((s % total) + total) % total;
        m.makeTranslation(at(s));
        inst.setMatrixAt(j, m);
      }
      inst.instanceMatrix.needsUpdate = true;
    };
    update(0);
    if ((o.I ?? 1) !== 0) this.tick((dt, t) => update(t));
    return inst;
  }

  wire(points, o = {}) {
    const g = this.group(this.tube(points, { radius: o.radius ?? 0.04, color: o.color ?? '#b08d57', closed: o.closed, metal: true }));
    if (o.flow !== false && (o.I ?? 1) !== 0) g.add(this.flow(points, { ...o, size: o.dotSize ?? (o.radius ?? 0.04) * 1.6 }));
    return g;
  }

  // ───────────── solids ─────────────
  sphere(center, r, o = {}) {
    const m = this.mesh(new THREE.SphereGeometry(r, o.segments ?? 48, Math.round((o.segments ?? 48) * 0.66)), o);
    m.position.copy(toV(center));
    return m;
  }

  cylinder(p0, p1, r, o = {}) {
    const a = toV(p0), b = toV(p1);
    const len = a.distanceTo(b);
    const geo = new THREE.CylinderGeometry(o.r1 ?? r, r, len, o.segments ?? 48, 1, !!o.open, o.thetaStart ?? 0, o.thetaLength ?? Math.PI * 2);
    const m = this.mesh(geo, o);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
    return m;
  }

  box(min, max, o = {}) {
    const a = toV(min), b = toV(max);
    const s = b.clone().sub(a);
    const m = this.mesh(new THREE.BoxGeometry(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)), o);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    if (o.edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: o.edges })));
    return m;
  }

  /** Cylindrical shell sector: a≤r≤b, phi0≤φ≤phi1, z0≤z≤z1 (closed solid). */
  shell({ a = 0, b = 1, phi0 = 0, phi1 = Math.PI * 2, z0 = -0.5, z1 = 0.5, n = 64 } = {}, o = {}) {
    const shape = new THREE.Shape();
    const full = Math.abs(phi1 - phi0 - Math.PI * 2) < 1e-6;
    if (full) {
      shape.absarc(0, 0, b, 0, Math.PI * 2, false);
      if (a > 0) {
        const hole = new THREE.Path();
        hole.absarc(0, 0, a, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
    } else {
      shape.moveTo(a * Math.cos(phi0), a * Math.sin(phi0));
      shape.lineTo(b * Math.cos(phi0), b * Math.sin(phi0));
      shape.absarc(0, 0, b, phi0, phi1, false);
      shape.lineTo(a * Math.cos(phi1), a * Math.sin(phi1));
      if (a > 0) shape.absarc(0, 0, a, phi1, phi0, true);
      else shape.lineTo(0, 0);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false, curveSegments: n });
    geo.translate(0, 0, z0);
    return this.mesh(geo, o);
  }

  disk(center, r, normal = [0, 0, 1], o = {}) {
    const m = this.mesh(new THREE.CircleGeometry(r, o.segments ?? 64), o);
    m.position.copy(toV(center));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), toV(normal).normalize());
    return m;
  }

  torus(R, r, o = {}) {
    return this.mesh(new THREE.TorusGeometry(R, r, o.tubular ?? 32, o.radial ?? 96, o.arc ?? Math.PI * 2), o);
  }

  rect(origin, u, v, o = {}) {
    const p = toV(origin), U = toV(u), W = toV(v);
    const geo = new THREE.BufferGeometry();
    const c = [p, p.clone().add(U), p.clone().add(U).add(W), p.clone().add(W)];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap((q) => [q.x, q.y, q.z]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.computeVertexNormals();
    const m = this.mesh(geo, o);
    if (o.edges) m.add(this.line([...c, c[0]], { color: o.edges, width: o.edgeWidth ?? 2 }));
    return m;
  }

  charge(pos, q = 1, o = {}) {
    const r = o.r ?? 0.12;
    const ball = this.sphere(pos, r, { color: q >= 0 ? COLORS.pos : COLORS.neg, rough: 0.35 });
    const g = this.group(ball);
    g.add(this.label(toV(pos), q >= 0 ? '+' : '−', { plain: true, cls: 'sign', color: '#fff', bg: 'none', occlude: o.occlude ?? true, ignore: ball }));
    if (o.label) g.add(this.label(toV(pos).add(V(0, 0, r * 1.9)), o.label, { color: o.labelColor }));
    return g;
  }

  /**
   * Cut a solid open and show the cut faces FILLED (stencil caps), instead of a hollow shell.
   *   k.section(obj, { remove: [{ normal:[1,0,0], point:[0,0,0] }, …], mode: 'union'|'intersection', cap: '#color' })
   * Each entry removes the half-space the normal points into. With mode 'intersection' (default
   * when there are several planes) only the region removed by ALL planes is cut away — e.g. two
   * planes remove a wedge/quarter. Works for closed (watertight) meshes; returns obj.
   */
  section(obj, { remove = [], mode, cap } = {}) {
    const planes = remove.map(({ normal, point = [0, 0, 0] }) => {
      const n = toV(normal).normalize();
      return new THREE.Plane(n.clone().negate(), n.dot(toV(point))); // keeps n·(p−point) ≤ 0
    });
    if (!planes.length) return obj;
    const inter = (mode ?? (planes.length > 1 ? 'intersection' : 'union')) === 'intersection';
    obj.updateMatrixWorld(true);
    const meshes = [];
    obj.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.stencil) meshes.push(o); });
    const box = new THREE.Box3().setFromObject(obj);
    const bs = box.getBoundingSphere(new THREE.Sphere());
    // stencil passes and caps all live in the transparent render list so their relative order
    // (stencil → cap → clear) holds even when the layer is faded by a step
    // Negative orders: sections are drawn before ordinary translucent objects, so a translucent
    // object in front of a cut face is blended over it instead of being painted over.
    Kit._sectionOrder = Kit._sectionOrder ?? -1e6;
    for (const mesh of meshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) { m.clippingPlanes = planes; m.clipIntersection = inter; m.side = THREE.DoubleSide; m.needsUpdate = true; }
      const capColor = cap ?? (mats[0].color ? '#' + mats[0].color.getHexString() : '#999');
      planes.forEach((pl, i) => {
        // stencil pass: back faces +1, front faces −1 (colour/depth off)
        const order = (Kit._sectionOrder += 2);
        const base = { transparent: true, depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, clippingPlanes: planes, clipIntersection: inter };
        const back = new THREE.MeshBasicMaterial({ ...base, side: THREE.BackSide, stencilFail: THREE.IncrementWrapStencilOp, stencilZFail: THREE.IncrementWrapStencilOp, stencilZPass: THREE.IncrementWrapStencilOp });
        const front = new THREE.MeshBasicMaterial({ ...base, side: THREE.FrontSide, stencilFail: THREE.DecrementWrapStencilOp, stencilZFail: THREE.DecrementWrapStencilOp, stencilZPass: THREE.DecrementWrapStencilOp });
        for (const sm of [back, front]) {
          sm.userData.noFade = true;
          const s = new THREE.Mesh(mesh.geometry, sm);
          s.userData.stencil = true;
          s.userData.noOcclude = true;
          s.renderOrder = order;
          mesh.add(s);
        }
        // cap: drawn on the plane wherever the stencil is non-zero, then the stencil is cleared
        const others = planes.filter((_, j) => j !== i).map((q) => q.clone().negate());
        const capMat = new THREE.MeshStandardMaterial({
          color: capColor, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide, transparent: true, depthWrite: true,
          stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
          stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp,
          clippingPlanes: inter ? others : [], clipIntersection: false,
        });
        const capMesh = new THREE.Mesh(new THREE.PlaneGeometry(bs.radius * 4, bs.radius * 4), capMat);
        capMesh.userData.stencilCap = true;
        const c = pl.projectPoint(bs.center, new THREE.Vector3());
        capMesh.position.copy(c);
        capMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pl.normal);
        capMesh.renderOrder = order + 0.5;
        capMesh.onAfterRender = (renderer) => renderer.clearStencil();
        // the cap lives in world space: attach to obj but undo obj's transform
        const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert();
        capMesh.applyMatrix4(inv);
        obj.add(capMesh);
      });
    }
    return obj;
  }

  // ───────────── labels & annotations ─────────────
  label(pos, content, o = {}) {
    const el = document.createElement('div');
    el.className = 'lbl ' + (o.cls ?? '');
    const inner = o.plain ? content : renderTex(content);
    // offset is in screen pixels: [dx right, dy up]
    if (o.offset) {
      el.classList.add('off'); // background moves to the shifted inner span (see styles.css)
      el.innerHTML = `<span class="lbl-in" style="transform:translate(${o.offset[0]}px,${-o.offset[1]}px)">${inner}</span>`;
    } else el.innerHTML = inner;
    if (o.color) el.style.color = o.color;
    if (o.size) el.style.fontSize = `calc(${o.size}px * var(--lbl-scale, 1))`;
    if (o.bg === 'none') el.classList.add('nobg');
    const obj = new CSS2DObject(el);
    obj.position.copy(toV(pos));
    if (o.occlude) obj.userData.occlude = true; // hide while behind an opaque mesh
    if (o.ignore) obj.userData.ignore = o.ignore;
    return obj;
  }

  axes({ length = 2.5, origin = [0, 0, 0], negative = false, labels = true, width = 2 } = {}) {
    const o = toV(origin);
    const g = new THREE.Group();
    const dirs = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
    for (const [k, d] of Object.entries(dirs)) {
      const L = Array.isArray(length) ? length[['x', 'y', 'z'].indexOf(k)] : length;
      const start = negative ? o.clone().addScaledVector(d, -L * 0.6) : o.clone();
      const end = o.clone().addScaledVector(d, L);
      g.add(this.line([start, end], { color: COLORS.ax[k], width, opacity: 0.85 }));
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 12), new THREE.MeshBasicMaterial({ color: COLORS.ax[k] }));
      head.position.copy(end);
      head.quaternion.setFromUnitVectors(Y, d);
      g.add(head);
      if (labels) g.add(this.label(end.clone().addScaledVector(d, 0.2), k, { color: COLORS.ax[k], cls: 'axis' }));
    }
    return g;
  }

  unitVectors(pos, system = 'cart', { length = 0.7 } = {}) {
    const p = toV(pos);
    let u;
    if (system === 'cyl') {
      const phi = Math.atan2(p.y, p.x);
      u = [['\\mathbf{a}_r', V(Math.cos(phi), Math.sin(phi), 0)], ['\\mathbf{a}_\\phi', V(-Math.sin(phi), Math.cos(phi), 0)], ['\\mathbf{a}_z', V(0, 0, 1)]];
    } else if (system === 'sph') {
      const R = p.length() || 1, th = Math.acos(p.z / R), phi = Math.atan2(p.y, p.x);
      u = [
        ['\\mathbf{a}_R', V(Math.sin(th) * Math.cos(phi), Math.sin(th) * Math.sin(phi), Math.cos(th))],
        ['\\mathbf{a}_\\theta', V(Math.cos(th) * Math.cos(phi), Math.cos(th) * Math.sin(phi), -Math.sin(th))],
        ['\\mathbf{a}_\\phi', V(-Math.sin(phi), Math.cos(phi), 0)],
      ];
    } else u = [['\\mathbf{a}_x', V(1, 0, 0)], ['\\mathbf{a}_y', V(0, 1, 0)], ['\\mathbf{a}_z', V(0, 0, 1)]];
    const cols = [COLORS.ax.x, COLORS.ax.y, COLORS.ax.z];
    return this.group(
      this.sphere(p, 0.05, { color: '#222' }),
      ...u.map(([t, d], i) => this.arrow(p, d.multiplyScalar(length), { color: cols[i], label: t, head: 0.14, shaft: 0.02 })),
    );
  }

  dimension(a, b, content, o = {}) {
    const A = toV(a), B = toV(b);
    const off = toV(o.offset ?? [0, 0, 0]);
    const A2 = A.clone().add(off), B2 = B.clone().add(off);
    const d = B2.clone().sub(A2).normalize();
    const n = Math.abs(d.z) < 0.9 ? d.clone().cross(V(0, 0, 1)).normalize() : d.clone().cross(V(1, 0, 0)).normalize();
    const t = 0.06;
    const col = o.color ?? '#555';
    return this.group(
      this.line([A2, B2], { color: col, width: 1.5 }),
      this.line([A2.clone().addScaledVector(n, -t), A2.clone().addScaledVector(n, t)], { color: col, width: 1.5 }),
      this.line([B2.clone().addScaledVector(n, -t), B2.clone().addScaledVector(n, t)], { color: col, width: 1.5 }),
      content ? this.label(A2.clone().add(B2).multiplyScalar(0.5), content, { color: col, cls: 'dim', occlude: o.occlude }) : null,
    );
  }

  angleArc(center, v1, v2, r = 0.5, content = '', o = {}) {
    const c = toV(center), a = toV(v1).normalize(), b = toV(v2).normalize();
    const ang = a.angleTo(b);
    const axis = a.clone().cross(b).normalize();
    const pts = [];
    for (let i = 0; i <= 32; i++) pts.push(c.clone().add(a.clone().applyAxisAngle(axis, (ang * i) / 32).multiplyScalar(r)));
    const mid = a.clone().applyAxisAngle(axis, ang / 2).multiplyScalar(r * 1.35).add(c);
    return this.group(this.line(pts, { color: o.color ?? '#444', width: 2 }), content ? this.label(mid, content, { color: o.color ?? '#444', occlude: o.occlude }) : null);
  }

  /** Colour-bar legend. With {layer:'name'} it is shown only while that layer is visible. */
  legend(map, range, content, o = {}) {
    this.legends.push({ map, range, content, layer: o.layer });
  }

  // ───────────── field lines ─────────────
  traceLine(fn, seed, o = {}) {
    const h = o.step ?? 0.04;
    const maxSteps = o.maxSteps ?? 600;
    const lo = o.bounds ? toV(o.bounds[0]) : V(-8, -8, -8);
    const hi = o.bounds ? toV(o.bounds[1]) : V(8, 8, 8);
    const inside = (p) => p.x >= lo.x && p.y >= lo.y && p.z >= lo.z && p.x <= hi.x && p.y <= hi.y && p.z <= hi.z;
    const dir = (p, s) => {
      const f = fn(p.clone());
      const m = f ? f.length() : 0;
      if (!Number.isFinite(m) || m < 1e-12) return null;
      return f.multiplyScalar(s / m);
    };
    const run = (s) => {
      const out = [toV(seed)];
      let p = toV(seed);
      for (let i = 0; i < maxSteps; i++) {
        const k1 = dir(p, s); if (!k1) break;
        const k2 = dir(p.clone().addScaledVector(k1, h / 2), s); if (!k2) break;
        const k3 = dir(p.clone().addScaledVector(k2, h / 2), s); if (!k3) break;
        const k4 = dir(p.clone().addScaledVector(k3, h), s); if (!k4) break;
        const step = k1.add(k2.multiplyScalar(2)).add(k3.multiplyScalar(2)).add(k4).multiplyScalar(h / 6);
        p = p.clone().add(step);
        if (!inside(p) || (o.stop && o.stop(p))) { out.push(p); break; }
        out.push(p);
        if (o.closeLoops !== false && i > 20 && p.distanceTo(out[0]) < h * 0.9) { out.push(out[0].clone()); out.closed = true; break; }
      }
      return out;
    };
    const d = o.direction ?? 'both';
    if (d === 'forward') return run(1);
    if (d === 'backward') return run(-1).reverse();
    const f = run(1);
    if (f.closed) return f;
    const b = run(-1);
    b.reverse();
    b.pop();
    return b.concat(f);
  }

  fieldLines(fn, seeds, o = {}) {
    const g = new THREE.Group();
    const color = o.color ?? COLORS.E;
    const headGeo = new THREE.ConeGeometry((o.arrowSize ?? 0.09) * 0.55, o.arrowSize ?? 0.09 * 1.7, 12);
    headGeo.translate(0, 0, 0);
    const headMat = new THREE.MeshBasicMaterial({ color });
    const heads = [];
    for (const s of seeds) {
      const pts = this.traceLine(fn, s, o);
      if (pts.length < 2) continue;
      g.add(this.line(pts, { color, width: o.width ?? 2.2, opacity: o.opacity }));
      // arrowheads at regular arc-length intervals
      const nA = o.arrows ?? 2;
      if (nA > 0) {
        let total = 0;
        for (let i = 1; i < pts.length; i++) total += pts[i].distanceTo(pts[i - 1]);
        const spacing = o.arrowSpacing ?? total / (nA + 1);
        let acc = 0, next = o.arrowSpacing ? spacing / 2 : spacing;
        for (let i = 1; i < pts.length && heads.length < 4000; i++) {
          const d = pts[i].distanceTo(pts[i - 1]);
          acc += d;
          if (acc >= next) {
            const dirv = pts[i].clone().sub(pts[i - 1]).normalize();
            heads.push([pts[i].clone(), dirv]);
            next += spacing;
          }
        }
      }
    }
    if (heads.length) {
      const inst = new THREE.InstancedMesh(headGeo, headMat, heads.length);
      heads.forEach(([p, d], i) => {
        tmpQ.setFromUnitVectors(Y, d);
        tmpM.compose(p, tmpQ, new THREE.Vector3(1, 1, 1));
        inst.setMatrixAt(i, tmpM);
      });
      g.add(inst);
    }
    return g;
  }

  // ───────────── scalar fields ─────────────
  surfacePlot(fn, o = {}) {
    const [x0, x1] = o.x ?? [-1, 1];
    const [y0, y1] = o.y ?? [-1, 1];
    const [nx, ny] = o.n ?? [80, 80];
    const zs = o.zScale ?? 1;
    const vals = [];
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny;
      let v = fn(x, y);
      if (!Number.isFinite(v)) v = 0;
      vals.push([x, y, v]);
      lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    const range = o.range ?? [lo, hi];
    const pos = [], col = [], idx = [];
    const c = new THREE.Color();
    for (const [x, y, v] of vals) {
      const vv = o.clip ? Math.min(range[1], Math.max(range[0], v)) : v;
      pos.push(x, y, (o.z0 ?? 0) + vv * zs);
      colormap(o.map ?? 'potential', normalize(v, range), c);
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, cc = a + nx + 1, d = cc + 1;
      idx.push(a, b, d, a, d, cc);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = this.mesh(geo, { color: '#ffffff', vertexColors: true, opacity: o.opacity ?? 0.95, rough: 0.7 });
    if (o.wire) {
      const w = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#000', wireframe: true, transparent: true, opacity: 0.08 }));
      m.add(w);
    }
    return m;
  }

  /** Colour a plane by a scalar field, with optional contour lines (marching squares). */
  scalarPlane(fn, o = {}) {
    const O = toV(o.origin ?? [-1, -1, 0]);
    const U = toV(o.u ?? [2, 0, 0]);
    const W = toV(o.v ?? [0, 2, 0]);
    const [nu, nv] = o.n ?? [90, 90];
    const grid = [];
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        const p = O.clone().addScaledVector(U, i / nu).addScaledVector(W, j / nv);
        let v = fn(p);
        if (!Number.isFinite(v)) v = NaN;
        else { lo = Math.min(lo, v); hi = Math.max(hi, v); }
        row.push(v);
      }
      grid.push(row);
    }
    const range = o.range ?? [lo, hi];
    const pos = [], col = [], idx = [];
    const c = new THREE.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = O.clone().addScaledVector(U, i / nu).addScaledVector(W, j / nv);
      pos.push(p.x, p.y, p.z);
      const v = grid[j][i];
      if (Number.isNaN(v)) c.set(o.nanColor ?? '#cccccc');
      else colormap(o.map ?? 'diverging', normalize(v, range), c);
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, cc = a + nu + 1, d = cc + 1;
      if ([grid[j][i], grid[j][i + 1], grid[j + 1][i], grid[j + 1][i + 1]].some(Number.isNaN) && o.holes) continue;
      idx.push(a, b, d, a, d, cc);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, depthWrite: (o.opacity ?? 1) >= 1 });
    const m = new THREE.Mesh(geo, mat);
    if (o.contours) {
      const levels = Array.isArray(o.contours)
        ? o.contours
        : Array.from({ length: o.contours }, (_, i) => range[0] + ((range[1] - range[0]) * (i + 1)) / (o.contours + 1));
      const pairs = [];
      const P = (i, j) => O.clone().addScaledVector(U, i / nu).addScaledVector(W, j / nv);
      const lift = U.clone().cross(W).normalize().multiplyScalar(0.003);
      for (const L of levels) {
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const v = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
          if (v.some(Number.isNaN)) continue;
          const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
          const cross = [];
          for (let e = 0; e < 4; e++) {
            const a = v[e], b = v[(e + 1) % 4];
            if ((a < L) !== (b < L)) {
              const t = (L - a) / (b - a);
              const [ia, ja] = corners[e], [ib, jb] = corners[(e + 1) % 4];
              cross.push(P(ia + (ib - ia) * t, ja + (jb - ja) * t).add(lift));
            }
          }
          if (cross.length === 2) pairs.push([cross[0], cross[1]]);
          else if (cross.length === 4) { pairs.push([cross[0], cross[1]]); pairs.push([cross[2], cross[3]]); }
        }
      }
      if (pairs.length) m.add(this.segments(pairs, { color: o.contourColor ?? '#333', width: o.contourWidth ?? 1.4, opacity: 0.8 }));
    }
    return m;
  }

  /** Paint an existing mesh with vertex colours from a scalar function of world position. */
  colorMesh(mesh, fn, o = {}) {
    mesh.updateMatrixWorld(true);
    const g = mesh.geometry;
    const p = g.attributes.position;
    const vals = [];
    const w = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      w.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
      vals.push(fn(w.clone()));
    }
    const range = o.range ?? [Math.min(...vals), Math.max(...vals)];
    const col = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    vals.forEach((v, i) => { colormap(o.map ?? 'diverging', normalize(v, range), c); col.set([c.r, c.g, c.b], i * 3); });
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    mesh.material.vertexColors = true;
    mesh.material.color.set('#ffffff');
    mesh.material.needsUpdate = true;
    return mesh;
  }

  // ───────────── animation ─────────────
  tick(fn) {
    if (!this._alive) return () => {};
    const off = this.viewer.addTick(fn);
    return off;
  }

  tween(seconds, fn, { ease = 'inOut' } = {}) {
    return new Promise((resolve) => {
      let u = 0;
      const E = ease === 'linear' ? (x) => x : (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
      fn(0);
      const off = this.tick((dt) => {
        if (!this._alive) { off(); resolve(); return; }
        u = Math.min(1, u + dt / seconds);
        fn(E(u));
        if (u >= 1) { off(); resolve(); }
      });
    });
  }
}
