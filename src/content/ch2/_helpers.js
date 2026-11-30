// Chapter 2 helpers: parametric surfaces, numerical div / curl / flux, paddle wheel, path arrows.
import * as THREE from 'three';
import { colormap, normalize } from '../../engine/colormap.js';
import { V, toV } from '../../engine/math.js';

const Yax = new THREE.Vector3(0, 1, 0);

/**
 * Parametric surface p(u,v) → [x,y,z] | Vector3, u∈[u0,u1], v∈[v0,v1].
 * o.color / o.opacity …  (kit material options)
 * o.colorFn(p, u, v) → scalar for vertex colouring with o.map / o.range.
 */
export function paramSurface(k, f, [u0, u1], [v0, v1], [nu, nv] = [32, 32], o = {}) {
  const pos = [], idx = [], col = [], vals = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu, v = v0 + ((v1 - v0) * j) / nv;
      const p = toV(f(u, v));
      pos.push(p.x, p.y, p.z);
      if (o.colorFn) vals.push(o.colorFn(p, u, v));
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  if (o.colorFn) {
    const fin = vals.filter(Number.isFinite);
    const range = o.range ?? [Math.min(...fin), Math.max(...fin)];
    const c = new THREE.Color();
    for (const v of vals) { colormap(o.map ?? 'diverging', normalize(v, range), c); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  }
  geo.computeVertexNormals();
  const mat = { ...o };
  delete mat.colorFn; delete mat.map; delete mat.range;
  if (o.colorFn) { mat.vertexColors = true; mat.color = '#ffffff'; }
  return k.mesh(geo, mat);
}

/** 12 edges of an axis-aligned box. */
export function boxEdges(k, min, max, o = {}) {
  const a = toV(min), b = toV(max);
  const P = (i, j, l) => V(i ? b.x : a.x, j ? b.y : a.y, l ? b.z : a.z);
  const pairs = [];
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    pairs.push([P(i, j, 0), P(i, j, 1)], [P(0, i, j), P(1, i, j)], [P(i, 0, j), P(i, 1, j)]);
  }
  return k.segments(pairs, { color: o.color ?? '#444', width: o.width ?? 2, opacity: o.opacity });
}

/** Edges of a parallelepiped spanned by u, v, w from origin o. */
export function pipedEdges(k, origin, u, v, w, opt = {}) {
  const O = toV(origin), U = toV(u), Vv = toV(v), W = toV(w);
  const P = (a, b, c) => O.clone().addScaledVector(U, a).addScaledVector(Vv, b).addScaledVector(W, c);
  const pairs = [];
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    pairs.push([P(i, j, 0), P(i, j, 1)], [P(0, i, j), P(1, i, j)], [P(i, 0, j), P(i, 1, j)]);
  }
  return k.segments(pairs, { color: opt.color ?? '#444', width: opt.width ?? 2, opacity: opt.opacity });
}

/** Translucent solid parallelepiped (6 quads). */
export function piped(k, origin, u, v, w, mat = {}) {
  const O = toV(origin), U = toV(u), Vv = toV(v), W = toV(w);
  return k.group(
    k.rect(O, U, Vv, mat), k.rect(O.clone().add(W), U, Vv, mat),
    k.rect(O, U, W, mat), k.rect(O.clone().add(Vv), U, W, mat),
    k.rect(O, Vv, W, mat), k.rect(O.clone().add(U), Vv, W, mat),
  );
}

/** Small cone arrowheads along a polyline at fractions ts (0..1 of arc length). */
export function pathArrows(k, points, ts = [0.5], o = {}) {
  const pts = points.map(toV);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lens[lens.length - 1];
  const size = o.size ?? 0.13;
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(size * 0.5, size * 1.3, 16);
  const mat = new THREE.MeshBasicMaterial({ color: o.color ?? '#333' });
  for (const t of ts) {
    const s = t * total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < s) i++;
    const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    const p = pts[i - 1].clone().lerp(pts[i], u);
    const d = pts[i].clone().sub(pts[i - 1]).normalize();
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(p);
    m.quaternion.setFromUnitVectors(Yax, d);
    g.add(m);
  }
  return g;
}

/** A polyline with arrowheads. */
export function arrowLine(k, points, o = {}) {
  return k.group(k.line(points, o), pathArrows(k, points, o.at ?? [0.5], { color: o.color, size: o.size }));
}

/** Point at fraction t of the arc length of a polyline (and its tangent). */
export function pointAt(points, t) {
  const pts = points.map(toV);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const s = t * lens[lens.length - 1];
  let i = 1;
  while (i < lens.length - 1 && lens[i] < s) i++;
  const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
  return { p: pts[i - 1].clone().lerp(pts[i], u), t: pts[i].clone().sub(pts[i - 1]).normalize() };
}

// ── numerical vector calculus (F: Vector3 → Vector3) ──
export function numDiv(F, p, h = 1e-4) {
  const d = (ax) => {
    const e = V(); e.setComponent(ax, h);
    return (F(p.clone().add(e)).getComponent(ax) - F(p.clone().sub(e)).getComponent(ax)) / (2 * h);
  };
  return d(0) + d(1) + d(2);
}
export function numCurl(F, p, h = 1e-4) {
  const D = (comp, ax) => {
    const e = V(); e.setComponent(ax, h);
    return (F(p.clone().add(e)).getComponent(comp) - F(p.clone().sub(e)).getComponent(comp)) / (2 * h);
  };
  return V(D(2, 1) - D(1, 2), D(0, 2) - D(2, 0), D(1, 0) - D(0, 1));
}

const GL = [[-0.9061798459, 0.2369268851], [-0.5384693101, 0.4786286705], [0, 0.5688888889], [0.5384693101, 0.4786286705], [0.9061798459, 0.2369268851]];

/** Flux of F through the parallelogram origin + s u + t v (s,t∈[0,1]), normal = n̂ (unit, given) or u×v. */
export function rectFlux(F, origin, u, v, n = null, m = 2) {
  const O = toV(origin), U = toV(u), W = toV(v);
  const cr = U.clone().cross(W);
  const area = cr.length();
  const nh = n ? toV(n).normalize() : cr.clone().normalize();
  let s = 0;
  for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
    for (const [xi, wi] of GL) for (const [yj, wj] of GL) {
      const ss = (a + (xi + 1) / 2) / m, tt = (b + (yj + 1) / 2) / m;
      const p = O.clone().addScaledVector(U, ss).addScaledVector(W, tt);
      s += (wi / 2) * (wj / 2) * F(p).dot(nh);
    }
  }
  return (s * area) / (m * m);
}

/** Line integral ∮F·dl along a polyline. */
export function lineIntegral(F, points) {
  const pts = points.map(toV);
  let s = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = pts[i + 1].clone().sub(pts[i]);
    const m = pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5);
    s += F(m).dot(d);
  }
  return s;
}

/** Orthonormal frame (e1, e2) perpendicular to n. */
export function frame(n) {
  const nz = toV(n).normalize();
  const a = Math.abs(nz.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  const e1 = a.addScaledVector(nz, -a.dot(nz)).normalize();
  return { e1, e2: nz.clone().cross(e1), n: nz };
}

/**
 * Paddle wheel at `center` with axis `normal`. Returns { group, spinner } — rotate spinner.rotation.z.
 */
export function paddleWheel(k, center, normal, o = {}) {
  const R = o.radius ?? 0.32, H = o.height ?? 0.16;
  const outer = new THREE.Group();
  outer.position.copy(toV(center));
  outer.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), toV(normal).normalize());
  const spinner = new THREE.Group();
  outer.add(spinner);
  const mat = k.material({ color: o.color ?? '#495057', rough: 0.4 });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, H * 2.6, 16), mat);
  hub.rotation.x = Math.PI / 2;
  spinner.add(hub);
  const bladeMat = k.material({ color: o.blade ?? '#f8f9fa', rough: 0.5 });
  const n = o.blades ?? 4;
  for (let i = 0; i < n; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(R, 0.018, H), i === 0 ? k.material({ color: o.mark ?? '#e64980' }) : bladeMat);
    const a = (2 * Math.PI * i) / n;
    b.position.set((R / 2) * Math.cos(a), (R / 2) * Math.sin(a), 0);
    b.rotation.z = a;
    spinner.add(b);
  }
  return { group: outer, spinner };
}

/** Points on a grid. */
export function grid(xs, ys, zs = [0]) {
  const out = [];
  for (const x of xs) for (const y of ys) for (const z of zs) out.push(V(x, y, z));
  return out;
}

/** Rectangular closed loop polyline (counter-clockwise about e1×e2). */
export function squareLoop(center, e1, e2, half) {
  const c = toV(center), a = toV(e1).multiplyScalar(half), b = toV(e2).multiplyScalar(half);
  return [
    c.clone().sub(a).sub(b), c.clone().add(a).sub(b), c.clone().add(a).add(b), c.clone().sub(a).add(b), c.clone().sub(a).sub(b),
  ];
}

export const deg = (d) => (d * Math.PI) / 180;

/** Spherical volume element R0≤R≤R1, t0≤θ≤t1, p0≤φ≤p1: 6 curved faces + edges. */
export function sphBlock(k, { R0, R1, t0, t1, p0, p1 }, mat = {}, edge = '#a61e4d') {
  const S = (R, t, p) => V(R * Math.sin(t) * Math.cos(p), R * Math.sin(t) * Math.sin(p), R * Math.cos(t));
  const n = 10;
  const faces = [
    paramSurface(k, (t, p) => S(R0, t, p), [t0, t1], [p0, p1], [n, n], mat),
    paramSurface(k, (t, p) => S(R1, t, p), [t0, t1], [p0, p1], [n, n], mat),
    paramSurface(k, (R, p) => S(R, t0, p), [R0, R1], [p0, p1], [2, n], mat),
    paramSurface(k, (R, p) => S(R, t1, p), [R0, R1], [p0, p1], [2, n], mat),
    paramSurface(k, (R, t) => S(R, t, p0), [R0, R1], [t0, t1], [2, n], mat),
    paramSurface(k, (R, t) => S(R, t, p1), [R0, R1], [t0, t1], [2, n], mat),
  ];
  const curve = (f) => k.curve(f, 0, 1, 16);
  const edges = [];
  for (const R of [R0, R1]) for (const t of [t0, t1]) edges.push(curve((u) => S(R, t, p0 + (p1 - p0) * u)));
  for (const R of [R0, R1]) for (const p of [p0, p1]) edges.push(curve((u) => S(R, t0 + (t1 - t0) * u, p)));
  for (const t of [t0, t1]) for (const p of [p0, p1]) edges.push([S(R0, t, p), S(R1, t, p)]);
  return k.group(...faces, ...edges.map((e) => k.line(e, { color: edge, width: 2 })));
}

/** Cylindrical volume element r0≤r≤r1, p0≤φ≤p1, z0≤z≤z1 with edges. */
export function cylBlock(k, { r0, r1, p0, p1, z0, z1 }, mat = {}, edge = '#a61e4d') {
  const C = (r, p, z) => V(r * Math.cos(p), r * Math.sin(p), z);
  const edges = [];
  for (const r of [r0, r1]) for (const z of [z0, z1]) edges.push(k.curve((u) => C(r, p0 + (p1 - p0) * u, z), 0, 1, 16));
  for (const r of [r0, r1]) for (const p of [p0, p1]) edges.push([C(r, p, z0), C(r, p, z1)]);
  for (const z of [z0, z1]) for (const p of [p0, p1]) edges.push([C(r0, p, z), C(r1, p, z)]);
  return k.group(k.shell({ a: r0, b: r1, phi0: p0, phi1: p1, z0, z1, n: 24 }, mat), ...edges.map((e) => k.line(e, { color: edge, width: 2 })));
}

