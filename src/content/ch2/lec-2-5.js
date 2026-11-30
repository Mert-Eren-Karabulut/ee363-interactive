// Lecture 2-5 — Integrals containing vector functions: line integrals and surface (flux) integrals.
import { COLORS } from '../../engine/colors.js';
import { colormap } from '../../engine/colormap.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface, pathArrows, pointAt, lineIntegral, grid } from './_helpers.js';
import { linspace } from '../../engine/math.js';

const L = 1.4; // P1 = (L,0,0), P2 = (-L,0,0)
const F = (q) => V(0.6 - q.y, q.x, 0); // the field used for the line integrals
const Afield = (q) => V(0.25, 0, 1); // the field used for the flux integrals
const CUP = 0.9; // cup z = CUP r^2, r ≤ 1

function pathPts(b, n = 120) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    out.push(V(L * (1 - 2 * u), b * L * 4 * u * (1 - u), 0));
  }
  return out;
}
const straight = (n = 60) => pathPts(0, n);

function cupFlux() {
  // ∫ A·ds over the cup, ds = (∂p/∂r × ∂p/∂φ) dr dφ (normal by the right-hand rule, rim counter-clockwise)
  let s = 0;
  const nr = 40, nf = 80;
  for (let i = 0; i < nr; i++) for (let j = 0; j < nf; j++) {
    const r = (i + 0.5) / nr, f = ((j + 0.5) * 2 * Math.PI) / nf;
    const p = V(r * Math.cos(f), r * Math.sin(f), CUP * r * r);
    const n = V(-2 * CUP * r * r * Math.cos(f), -2 * CUP * r * r * Math.sin(f), r);
    s += Afield(p).dot(n) * (1 / nr) * ((2 * Math.PI) / nf);
  }
  return s;
}

export default {
  section: '2-5',
  title: 'Integrals Containing Vector Functions',
  statement: `Four kinds of integrals with vectors appear in electromagnetics:

$$\\int_V\\mathbf{F}\\,dv,\\qquad \\int_C V\\,d\\boldsymbol{\\ell},$$

$$\\int_C\\mathbf{F}\\cdot d\\boldsymbol{\\ell},\\qquad \\int_S\\mathbf{A}\\cdot d\\mathbf{s}.$$

The **scalar line integral** adds up the component of $\\mathbf{F}$ *along* the path (work, emf, potential difference). The **surface integral** adds up the component of $\\mathbf{A}$ *normal* to the surface: the **flux** of $\\mathbf{A}$ through $S$.

Here $\\mathbf{F}=\\mathbf{a}_x(0.6-y)+\\mathbf{a}_yx$. Bend the path with the slider.`,
  keyEquations: [
    { tex: '\\int_C\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=\\int_C(F_xdx+F_ydy+F_zdz)', note: 'scalar line integral (2-80), Cartesian' },
    { tex: '\\begin{aligned}\\int_C V\\,d\\boldsymbol{\\ell}=\\;&\\mathbf{a}_x\\!\\int_C\\!V dx+\\mathbf{a}_y\\!\\int_C\\!V dy\\\\+\\;&\\mathbf{a}_z\\!\\int_C\\!V dz\\end{aligned}', note: 'vector line integral (2-83): Cartesian unit vectors are constant' },
    { tex: '\\oint_C\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', note: 'around a closed path: the circulation of $\\mathbf{F}$' },
    { tex: '\\int_S\\mathbf{A}\\cdot d\\mathbf{s}=\\int_S\\mathbf{A}\\cdot\\mathbf{a}_n\\,ds', note: 'flux of $\\mathbf{A}$ through $S$ (2-81)' },
    { tex: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}', note: 'closed surface: $\\mathbf{a}_n$ points **outward**' },
  ],
  params: [
    { id: 'b', label: 'b', min: -1, max: 1, step: 0.01, value: 0.7, hint: 'bend of the path C' },
  ],
  camera: { position: [0.5, -3.4, 4.6], target: [0, 0.25, 0] },

  build(k, p) {
    const fieldPts = grid(linspace(-1.8, 1.8, 10), linspace(-1.4, 1.8, 9));
    const field = k.group(
      k.vectorField(F, fieldPts, { color: COLORS.E, scale: 0.3, mode: 'log', opacity: 0.85 }),
      k.label(V(1.95, 1.85, 0), '\\mathbf{F}', { color: COLORS.E }),
    );

    const pts = pathPts(p.b);
    // path coloured by the tangential component F·a_l (red: along, blue: against)
    const chunks = [];
    for (let i = 0; i < pts.length - 4; i += 4) {
      const m = pts[i + 2], t = pts[i + 4].clone().sub(pts[i]).normalize();
      const c = colormap('diverging', 0.5 + 0.5 * Math.max(-1, Math.min(1, F(m).dot(t) / 1.2)));
      chunks.push(k.line(pts.slice(i, i + 5), { color: '#' + c.getHexString(), width: 8 }));
    }
    const endpoints = k.group(
      k.sphere(pts[0], 0.06, { color: '#222' }), k.sphere(pts[pts.length - 1], 0.06, { color: '#222' }),
      k.label(pts[0], 'P_1', { offset: [22, 16] }), k.label(pts[pts.length - 1], 'P_2', { offset: [-22, 16] }),
    );
    const path = k.group(...chunks, pathArrows(k, pts, [0.25, 0.75], { color: '#222', size: 0.12 }),
      k.label(pointAt(pts, 0.5).p.add(V(0, 0.18 * Math.sign(p.b || 1), 0)), 'C', { color: '#222' }));

    // dl and F at a few points
    const samples = [];
    for (const t of [0.15, 0.38, 0.62, 0.85]) {
      const { p: q, t: tan } = pointAt(pts, t);
      const Fv = F(q);
      samples.push(
        k.arrow(q, Fv.clone().multiplyScalar(0.4), { color: COLORS.E, shaft: 0.022, head: 0.13 }),
        k.arrow(q, tan.clone().multiplyScalar(0.35), { color: COLORS.diff, shaft: 0.02, head: 0.11 }),
      );
    }
    const q0 = pointAt(pts, 0.38);
    samples.push(k.label(q0.p.clone().add(q0.t.clone().multiplyScalar(0.45)), 'd\\boldsymbol{\\ell}', { color: COLORS.diff }));
    const dl = k.group(...samples);

    const ref = k.group(
      k.line(straight(), { color: '#555', width: 2.5, dashed: true, dash: 0.08, gap: 0.06 }),
      pathArrows(k, straight(), [0.5], { color: '#555', size: 0.12 }),
    );
    const back = straight().reverse();
    const closed = k.group(
      k.line(back, { color: COLORS.amp, width: 4 }),
      pathArrows(k, back, [0.5], { color: COLORS.amp, size: 0.16 }),
    );
    // shade the region enclosed by C and the straight return path
    const region = paramSurface(k, (u, s) => {
      const x = L * (1 - 2 * u);
      return V(x, s * p.b * L * 4 * u * (1 - u), -0.003);
    }, [0, 1], [0, 1], [60, 2], { color: COLORS.amp, opacity: 0.15, depthWrite: false });

    // ── surface integrals ──
    const cup = paramSurface(k, (r, f) => V(r * Math.cos(f), r * Math.sin(f), CUP * r * r), [0.001, 1], [0, 2 * Math.PI], [20, 64],
      { color: COLORS.gauss, opacity: 0.35, depthWrite: false });
    const rim = k.circle([0, 0, CUP], 1, [0, 0, 1], 96);
    const normals = [];
    for (const [r, f] of [[0, 0], [0.55, 0.3], [0.55, 2.4], [0.55, 4.4], [0.85, 1.3], [0.85, 3.4], [0.85, 5.4]]) {
      const pnt = V(r * Math.cos(f), r * Math.sin(f), CUP * r * r);
      const n = V(-2 * CUP * r * Math.cos(f), -2 * CUP * r * Math.sin(f), 1).normalize();
      normals.push(k.arrow(pnt, n.multiplyScalar(0.42), { color: COLORS.normal, shaft: 0.015, head: 0.1 }));
    }
    const nlab = V(0.85 * Math.cos(5.4), 0.85 * Math.sin(5.4), CUP * 0.72);
    const open = k.group(cup,
      k.line(rim, { color: COLORS.amp, width: 4 }), pathArrows(k, rim, [0.1, 0.43, 0.76], { color: COLORS.amp, size: 0.16 }),
      ...normals,
      k.label(nlab.clone().add(V(0.05, -0.15, 0.5)), '\\mathbf{a}_n', { color: COLORS.normal }),
      k.label(V(-1.0, -0.2, CUP + 0.1), 'C', { color: COLORS.amp }),
      k.label(V(0.35, -0.5, 0.15), 'S', { color: COLORS.gauss }),
    );
    const Apts = grid(linspace(-1.2, 1.2, 4), linspace(-1.2, 1.2, 4), [-0.45, 0.75]);
    const Aarrows = k.group(
      k.vectorField(Afield, Apts, { color: COLORS.D, scale: 0.45, mode: 'unit', opacity: 0.75 }),
      k.label(V(1.35, -1.2, -0.05), '\\mathbf{A}', { color: COLORS.D }),
    );

    const ell = (u, v) => V(1.1 * Math.sin(u) * Math.cos(v), 0.85 * Math.sin(u) * Math.sin(v), 0.25 + 0.75 * Math.cos(u));
    const blob = paramSurface(k, ell, [0, Math.PI], [0, 2 * Math.PI], [36, 64], { color: COLORS.gauss, opacity: 0.3, depthWrite: false });
    const outward = [];
    for (const [u, v] of [[0.01, 0], [0.9, 0], [0.9, 2.1], [0.9, 4.2], [1.9, 1.0], [1.9, 3.1], [1.9, 5.2], [3.1, 0]]) {
      const q = ell(u, v);
      const n = V(q.x / 1.21, q.y / 0.7225, (q.z - 0.25) / 0.5625).normalize();
      outward.push(k.arrow(q, n.multiplyScalar(0.45), { color: COLORS.normal, shaft: 0.015, head: 0.1 }));
    }
    const closedS = k.group(blob, ...outward, k.label(ell(0.9, 0).add(V(0.5, 0, 0.12)), '\\mathbf{a}_n', { color: COLORS.normal }),
      k.label(ell(1.9, 4.0), 'S', { color: COLORS.gauss }));

    return { axes: k.axes({ length: 2.0 }), field, path, endpoints, dl, ref, closed, region, open, Aarrows, closedS };
  },

  steps: [
    {
      title: 'A vector field and a path',
      text: 'The path $C$ runs from $P_1$ to $P_2$ in the field $\\mathbf{F}$. Its colour shows the tangential component of $\\mathbf{F}$: red where $\\mathbf{F}$ points along $d\\boldsymbol{\\ell}$, blue where it points against it.',
      show: ['axes', 'field', 'path', 'endpoints'],
      view: 'home',
    },
    {
      title: 'Scalar line integral',
      text: 'At each point only the component of $\\mathbf{F}$ along $d\\boldsymbol{\\ell}$ (pink) counts. If $\\mathbf{F}$ is a force, this is the work done along $C$.',
      math: '\\int_{P_1}^{P_2}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=\\int_C\\left(F_x\\,dx+F_y\\,dy\\right)',
      add: ['dl'],
      style: { field: { opacity: 0.35 } },
    },
    {
      title: 'In general it depends on the path',
      text: 'Bend the path with the slider and compare with the straight path (dashed). The two values in the live panel differ — for *this* field the integral depends on the path, not only on $P_1$ and $P_2$.',
      hide: ['dl'],
      add: ['ref'],
      view: 'top',
    },
    {
      title: 'Closed path: circulation',
      text: 'Go out along $C$ and come back along the straight path: a closed contour. Its line integral is the **circulation** of $\\mathbf{F}$; here it is not zero. (It will lead to the curl in Section 2-9.)',
      math: '\\oint\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=\\int_{C}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}-\\int_{\\text{straight}}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}',
      hide: ['ref'],
      add: ['closed', 'region'],
    },
    {
      title: 'Surface integral: flux through an open surface',
      text: 'For an open surface the direction of $\\mathbf{a}_n$ follows the **right-hand rule**: fingers along the direction of travel on the rim $C$, thumb along $\\mathbf{a}_n$. $\\mathbf{A}\\cdot d\\mathbf{s}$ counts only the normal component of $\\mathbf{A}$.',
      math: '\\Phi=\\int_S\\mathbf{A}\\cdot d\\mathbf{s}=\\int_S\\mathbf{A}\\cdot\\mathbf{a}_n\\,ds',
      show: ['axes', 'open', 'Aarrows'],
      view: { position: [3.2, -3.6, 2.6], target: [0, 0, 0.35] },
    },
    {
      title: 'Closed surface: outward normal',
      text: 'When $S$ encloses a volume, $\\mathbf{a}_n$ always points **outward**. The integral is then the *net outward flux* — the starting point of the divergence (Section 2-7).',
      math: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}=\\oint_S\\mathbf{A}\\cdot\\mathbf{a}_n\\,ds',
      show: ['axes', 'closedS', 'Aarrows'],
      style: { Aarrows: { opacity: 0.3 } },
    },
  ],

  results(p) {
    const IC = lineIntegral(F, pathPts(p.b, 400));
    const IS = lineIntegral(F, straight(400));
    return [
      { label: '\\int_C\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', value: fmt(IC) },
      { label: '\\int_{\\text{straight}}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', value: fmt(IS) },
      { label: '\\oint\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', value: fmt(IC - IS) },
      { label: '\\Phi_{\\text{cup}}=\\int_S\\mathbf{A}\\cdot d\\mathbf{s}', value: fmt(cupFlux()) },
    ];
  },
};
