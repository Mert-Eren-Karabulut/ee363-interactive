// Lecture 3-10 — Capacitance and capacitors: the procedure Q → E → V12 → C on three geometries,
// and series / parallel connections.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { gridPoints, dots, plateZ, spherePoints, cutSphere, ballShell, cutOpen, sci, EPS0_SI } from './_helpers.js';

const GEO = {
  pp: { label: 'Parallel-plate', dims: 'S=100\\,\\mathrm{cm^2},\\ d=1\\,\\mathrm{mm}', C: (e) => (e * 1e-2) / 1e-3 },
  cyl: { label: 'Cylindrical', dims: 'a=1\\,\\mathrm{mm},\\ b=4\\,\\mathrm{mm},\\ L=1\\,\\mathrm{m}', C: (e) => (2 * Math.PI * e * 1) / Math.log(4) },
  sph: { label: 'Spherical', dims: 'R_i=1\\,\\mathrm{cm},\\ R_o=2\\,\\mathrm{cm}', C: (e) => (4 * Math.PI * e) / (1 / 0.01 - 1 / 0.02) },
};

/** Let the labels of `o` hide while an opaque body is in front of them. */
const occ = (o) => { o.traverse((c) => { if (c.isCSS2DObject) c.userData.occlude = true; }); return o; };

function parallelPlate(k) {
  const hx = 1.2, hy = 0.8, h = 0.5;
  const top = gridPoints([-hx + 0.12, -hy + 0.12, h - 0.035], [2 * hx - 0.24, 0, 0], [0, 2 * hy - 0.24, 0], 9, 5);
  const pts = gridPoints([-hx + 0.3, -hy + 0.3, h - 0.05], [2 * hx - 0.6, 0, 0], [0, 2 * hy - 0.6, 0], 5, 2);
  return {
    outer: plateZ(k, [0, 0, h + 0.03], hx, hy, 0.06),
    geom: k.group(plateZ(k, [0, 0, -h - 0.03], hx, hy, 0.06),
      k.box([-hx, -hy, -h], [hx, hy, h], { color: COLORS.dielectric, opacity: 0.15, depthWrite: false }),
      k.dimension([hx + 0.15, -hy, -h], [hx + 0.15, -hy, h], 'd', { color: '#444' }),
      k.label([hx - 0.35, hy * 0.5, h + 0.2], '\\text{area } S', { color: '#444' })),
    charges: k.group(dots(top, { color: COLORS.pos }), dots(top.map((q) => q.clone().setZ(-h + 0.035)), { color: COLORS.neg }),
      k.label([-hx - 0.3, 0, h], '+Q', { color: COLORS.pos, occlude: true }), k.label([-hx - 0.3, 0, -h], '-Q', { color: COLORS.neg, occlude: true })),
    gauss: k.box([-0.6, -0.45, h - 0.25], [0.6, 0.45, h + 0.2], { color: COLORS.gauss, opacity: 0.3, depthWrite: false, edges: COLORS.gauss }),
    field: k.group(k.vectorField(() => V(0, 0, -1), pts, { color: COLORS.E, scale: 2 * h - 0.12, max: 5, thickness: 0.5, mode: 'unit' }),
      k.label([0.25, -hy, 0], 'E=\\frac{Q}{\\epsilon S}', { color: COLORS.E })),
    path: k.group(k.line([[-0.85, -hy, -h], [-0.85, -hy, h]], { color: COLORS.diff, width: 5 }),
      k.arrow([-0.85, -hy, -0.2], [0, 0, 0.35], { color: COLORS.diff, head: 0.12, shaft: 0.02 }),
      k.label([-0.85, -hy, -h - 0.2], '2\\ (-Q)', { color: COLORS.diff, size: 15 }), k.label([-0.85, -hy, h + 0.2], '1\\ (+Q)', { color: COLORS.diff, size: 15 })),
  };
}

function cylindrical(k) {
  const a = 0.28, b = 1.0, L = 1.1, r = 0.62;
  const side = [];
  for (let i = 0; i < 12; i++) for (const z of [-0.6, 0, 0.6]) { const ph = (2 * Math.PI * (i + 0.5)) / 12; side.push(V(a * Math.cos(ph), a * Math.sin(ph), z)); }
  const ring = [];
  for (let i = 0; i < 10; i++) for (const z of [-0.5, 0.5]) { const ph = (2 * Math.PI * (i + 0.25)) / 10; ring.push(V((a + 0.04) * Math.cos(ph), (a + 0.04) * Math.sin(ph), z)); }
  const outerQ = [];
  for (let i = 0; i < 14; i++) for (const z of [-0.8, -0.27, 0.27, 0.8]) { const ph = 0.1 + (1.5 * Math.PI * (i + 0.5)) / 14; outerQ.push(V((b - 0.02) * Math.cos(ph), (b - 0.02) * Math.sin(ph), z)); }
  return {
    // outer conductor: opaque 270° sector (the open quadrant faces the camera)
    outer: k.shell({ a: b, b: b + 0.05, phi0: 0, phi1: 1.5 * Math.PI, z0: -L, z1: L }, { color: COLORS.conductor, metal: true }),
    geom: k.group(k.cylinder([0, 0, -L], [0, 0, L], a, { color: COLORS.conductor, metal: true }),
      k.dimension([0, 0, -L - 0.05], [a * Math.cos(-0.1), a * Math.sin(-0.1), -L - 0.05], 'a', { color: '#444' }),
      occ(k.dimension([0, 0, -L - 0.05], [b * Math.cos(-1.3), b * Math.sin(-1.3), -L - 0.05], 'b', { color: '#444' }))),
    charges: k.group(dots(side, { color: COLORS.pos }), dots(outerQ, { color: COLORS.neg }),
      k.label([0, 0, L + 0.2], '+Q', { color: COLORS.pos }), k.label([(b + 0.2) * Math.cos(0.85 * Math.PI), (b + 0.2) * Math.sin(0.85 * Math.PI), L + 0.15], '-Q', { color: COLORS.neg })),
    gauss: k.group(k.cylinder([0, 0, -0.8], [0, 0, 0.8], r, { color: COLORS.gauss, opacity: 0.22, depthWrite: false, open: true }),
      k.line(k.circle([0, 0, 0.8], r), { color: COLORS.gauss, width: 2.5 }), k.line(k.circle([0, 0, -0.8], r), { color: COLORS.gauss, width: 2.5 })),
    field: k.group(k.vectorField((x) => V(x.x, x.y, 0).normalize(), ring, { color: COLORS.E, scale: b - a - 0.12, max: 5, thickness: 0.45, mode: 'unit' }),
      k.label([0.6, -0.4, 0.75], 'E_r=\\frac{Q}{2\\pi\\epsilon Lr}', { color: COLORS.E })),
    path: k.group(k.line([[b * Math.cos(-0.25), b * Math.sin(-0.25), 0], [a * Math.cos(-0.25), a * Math.sin(-0.25), 0]], { color: COLORS.diff, width: 5 }),
      k.label([b * Math.cos(-0.25) + 0.25, b * Math.sin(-0.25), 0], '2\\ (-Q)', { color: COLORS.diff, size: 15 }), k.label([a + 0.15, -0.35, 0.18], '1', { color: COLORS.diff, size: 15 })),
  };
}

function spherical(k) {
  const Ri = 0.35, Ro = 1.05, R = 0.72;
  const cut = { phi0: -1.0 + Math.PI / 2, phiLen: Math.PI }; // keep the back half only
  return {
    // outer conductor: closed shell cut open by the plane facing the camera (cut face filled)
    outer: cutOpen(k, ballShell(k, Ro, Ro + 0.08, { color: COLORS.conductor, metal: true }), [{ normal: [Math.cos(-1.0), Math.sin(-1.0), 0], point: [0, 0, 0] }]),
    geom: k.group(k.sphere([0, 0, 0], Ri, { color: COLORS.conductor, metal: true }),
      k.dimension([0, 0, 0], [Ri * Math.cos(-2.4), 0, Ri * Math.sin(-2.4)], 'R_i', { color: '#444' }),
      k.dimension([0, 0, 0], [Ro * Math.cos(-0.6), 0, Ro * Math.sin(-0.6)], 'R_o', { color: '#444' })),
    charges: k.group(dots(spherePoints(40, Ri + 0.02), { color: COLORS.pos }),
      dots(spherePoints(150, Ro - 0.02, [0, 0, 0], (q) => { const ph = Math.atan2(q.y, q.x); const d = Math.atan2(Math.sin(ph + 1.0), Math.cos(ph + 1.0)); return Math.abs(d) > Math.PI / 2 + 0.1; }), { color: COLORS.neg }),
      k.label([0, 0, Ri + 0.2], '+Q', { color: COLORS.pos }), k.label([-0.8, 0, Ro + 0.15], '-Q', { color: COLORS.neg })),
    gauss: k.group(cutSphere(k, R, { color: COLORS.gauss, opacity: 0.2, depthWrite: false }, cut), k.line(k.circle([0, 0, 0], R, [0, 1, 0], 100), { color: COLORS.gauss, width: 2.5 })),
    field: k.group(k.vectorField((x) => x.clone().normalize(), spherePoints(22, Ri + 0.04), { color: COLORS.E, scale: Ro - Ri - 0.12, max: 5, thickness: 0.4, mode: 'unit' }),
      k.label([0.75, -0.6, -0.75], 'E_R=\\frac{Q}{4\\pi\\epsilon R^2}', { color: COLORS.E })),
    path: k.group(k.line([[Ro, 0, 0.0], [Ri, 0, 0.0]], { color: COLORS.diff, width: 5 }),
      k.label([Ro + 0.3, 0, 0], '2\\ (-Q)', { color: COLORS.diff, size: 15 })),
  };
}

export default {
  section: '3-10',
  title: 'Capacitance and Capacitors',
  statement: `A conductor's potential is proportional to its charge: $Q=CV$. A **capacitor** is two conductors separated by free space or a dielectric; a d-c source puts $+Q$ on one and $-Q$ on the other. Its capacitance depends only on the geometry and the permittivity — not on $Q$ or $V_{12}$.

**Procedure:** (1) choose a coordinate system; (2) assume $+Q$ and $-Q$ on the conductors; (3) find $\\mathbf{E}$ from $Q$ (Eq. 3-122, Gauss's law, …); (4) find $V_{12}=-\\int_2^1\\mathbf{E}\\cdot d\\boldsymbol{\\ell}$ from the conductor carrying $-Q$ to the one carrying $+Q$; (5) $C=Q/V_{12}$.

Pick a geometry; live values use the sample dimensions shown.`,
  keyEquations: [
    { tex: 'Q=CV,\\qquad C=\\frac{Q}{V_{12}}\\quad(\\mathrm{F})', note: '(3-134, 3-135)' },
    { tex: 'C=\\epsilon\\frac{S}{d}', note: 'parallel-plate (3-136, Ex. 3-17)' },
    { tex: 'C=\\frac{2\\pi\\epsilon L}{\\ln(b/a)}', note: 'cylindrical (3-139, Ex. 3-18)' },
    { tex: 'C=\\frac{4\\pi\\epsilon}{\\dfrac{1}{R_i}-\\dfrac{1}{R_o}}', note: 'spherical (3-140, Ex. 3-19); isolated sphere $C=4\\pi\\epsilon R_i$' },
    { tex: '\\frac{1}{C_{sr}}=\\frac{1}{C_1}+\\frac{1}{C_2}+\\dots+\\frac{1}{C_n}', note: 'series connection (3-141)' },
    { tex: 'C_{\\|}=C_1+C_2+\\dots+C_n', note: 'parallel connection (3-142)' },
  ],
  params: [
    { id: 'geo', type: 'select', title: 'Geometry', value: 'cyl', options: Object.entries(GEO).map(([value, g]) => ({ value, label: g.label })) },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 2.5 },
  ],
  camera: { position: [3.4, -5.2, 2.4], target: [0, 0, 0] },

  build(k, p) {
    const L = p.geo === 'pp' ? parallelPlate(k) : p.geo === 'cyl' ? cylindrical(k) : spherical(k);
    // series and parallel connections: small parallel-plate capacitors
    const cap = (x, z, s = 0.32) => k.group(plateZ(k, [x, 0, z + 0.12], s, s, 0.04), plateZ(k, [x, 0, z - 0.12], s, s, 0.04));
    const combos = k.group(
      cap(-1.2, 0.45), cap(-1.2, -0.45),
      k.line([[-1.2, 0, 0.33], [-1.2, 0, -0.33]], { color: '#333', width: 3 }),
      k.line([[-1.2, 0, 0.57], [-1.2, 0, 0.95]], { color: '#333', width: 3 }), k.line([[-1.2, 0, -0.57], [-1.2, 0, -0.95]], { color: '#333', width: 3 }),
      k.label([-1.2, 0, 1.2], '\\text{series}', { color: '#444' }),
      k.label([-0.65, 0, 0.45], 'C_1', { color: '#444' }), k.label([-0.65, 0, -0.45], 'C_2', { color: '#444' }),
      cap(0.8, 0), cap(1.7, 0),
      k.line([[0.8, 0, 0.12], [0.8, 0, 0.6], [1.7, 0, 0.6], [1.7, 0, 0.12]], { color: '#333', width: 3 }),
      k.line([[0.8, 0, -0.12], [0.8, 0, -0.6], [1.7, 0, -0.6], [1.7, 0, -0.12]], { color: '#333', width: 3 }),
      k.line([[1.25, 0, 0.6], [1.25, 0, 0.95]], { color: '#333', width: 3 }), k.line([[1.25, 0, -0.6], [1.25, 0, -0.95]], { color: '#333', width: 3 }),
      k.label([1.25, 0, 1.2], '\\text{parallel}', { color: '#444' }),
      k.label([0.8, 0, -0.85], 'C_1', { color: '#444' }), k.label([1.7, 0, -0.85], 'C_2', { color: '#444' }),
    );
    return { ...L, combos };
  },

  steps: [
    {
      title: 'Two conductors with $+Q$ and $-Q$',
      text: 'Choose coordinates that fit the geometry and assume charges $\\pm Q$. Choose the geometry with the buttons.',
      math: 'C=\\frac{Q}{V_{12}}\\quad(\\mathrm{F})',
      show: ['outer', 'geom', 'charges'],
    },
    {
      title: 'Find $\\mathbf{E}$ from $Q$',
      text: "Gauss's law over a surface between the conductors (or $E_n=\\rho_s/\\epsilon$ at a plane conductor):",
      math: '\\begin{aligned}&\\text{plates:}&E&=\\frac{Q}{\\epsilon S}\\\\&\\text{coaxial:}&E_r&=\\frac{Q}{2\\pi\\epsilon Lr}\\\\&\\text{spheres:}&E_R&=\\frac{Q}{4\\pi\\epsilon R^2}\\end{aligned}',
      add: ['gauss', 'field'],
      dim: ['charges'],
      style: { outer: { opacity: 0.3 } },
    },
    {
      title: 'Find the potential difference $V_{12}$',
      text: 'Integrate from conductor 2 (carrying $-Q$) to conductor 1 (carrying $+Q$):',
      math: 'V_{12}=-\\int_2^1\\mathbf{E}\\cdot d\\boldsymbol{\\ell}',
      hide: ['gauss'],
      add: ['path'],
      dim: ['charges'],
      style: { outer: { opacity: 0.3 } },
    },
    {
      title: 'Capacitance $C=Q/V_{12}$',
      text: '$Q$ cancels: $C$ depends only on the geometry and $\\epsilon$.',
      math: '\\begin{aligned}&\\text{plates:}&C&=\\epsilon\\frac{S}{d}\\\\&\\text{coaxial:}&C&=\\frac{2\\pi\\epsilon L}{\\ln(b/a)}\\\\&\\text{spheres:}&C&=\\frac{4\\pi\\epsilon}{1/R_i-1/R_o}\\end{aligned}',
      show: ['outer', 'geom', 'charges', 'field'],
      style: { outer: { opacity: 0.45 } },
    },
    {
      title: 'Series and parallel connections',
      text: 'In series every capacitor carries the same $\\pm Q$ and the voltages add; in parallel they share the same $V$ and the charges add.',
      math: '\\frac{1}{C_{sr}}=\\sum_k\\frac{1}{C_k},\\qquad C_{\\|}=\\sum_kC_k',
      show: ['combos'],
      view: 'front',
    },
  ],

  results(p) {
    const g = GEO[p.geo];
    return [
      { label: '\\text{sample}', value: g.dims },
      { label: 'C', value: sci(g.C(p.er * EPS0_SI) * 1e12, 'pF') },
    ];
  },
};
