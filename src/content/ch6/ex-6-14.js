// Example 6-14 (Cheng) — self-inductance of a toroidal coil with a rectangular cross-section.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';
import { plot2D } from './_b-helpers.js';

const S = 0.2; // scene units per cm
const PH0 = 0, PH1 = 1.5 * Math.PI; // the drawn part of the toroid (a quarter is cut away)
const NDRAW = 30; // turns drawn

function cone(pos, dir, size, color) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.6, 14), new THREE.MeshBasicMaterial({ color }));
  m.position.copy(pos);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

export default {
  id: '6-14',
  section: '6-11',
  title: 'Inductance of a toroid with rectangular cross-section',
  source: 'slides',
  statement: `Assume that $N$ turns of wire are tightly wound on a toroidal frame of a rectangular cross-section with dimensions as shown (Fig. 6-23): inner radius $a$, outer radius $b$, height $h$. Then, assuming the permeability of the medium to be $\\mu_0$, find the self-inductance of the toroidal coil.`,
  params: [
    { id: 'a', label: 'a', min: 2, max: 7, step: 0.1, value: 4, unit: '\\text{cm}' },
    { id: 'b', label: 'b', min: 4, max: 12, step: 0.1, value: 8, unit: '\\text{cm}' },
    { id: 'h', label: 'h', min: 1, max: 6, step: 0.1, value: 3, unit: '\\text{cm}' },
    { id: 'N', label: 'N', min: 50, max: 1000, step: 10, value: 200, hint: 'turns' },
  ],
  camera: { position: [2.5, -3.2, 2.4], target: [0.15, 0, 0] },

  build(k, p) {
    const a = p.a * S, b = Math.max(p.b, p.a + 1) * S, h = p.h * S;
    const e = 0.03; // winding clearance

    // the frame is a solid (opaque) 3/4 ring; in the steps about the field inside it, the top half is
    // removed (filled cut face at z = 0) and the contour and the B lines are drawn on that face
    const FCOL = '#e9dcc0';
    const frame = k.shell({ a, b, phi0: PH0, phi1: PH1, z0: -h / 2, z1: h / 2 }, { color: FCOL });
    const frameCut = k.shell({ a, b, phi0: PH0, phi1: PH1, z0: -h / 2, z1: 0 }, { color: FCOL });
    const ZC = 0.008; // just above the cut face
    // the exposed cross-section at φ = 0 (xz-plane), outlined
    const face = k.rect([a, -0.004, -h / 2], [b - a, 0, 0], [0, 0, h], { color: '#d9c7a0', opacity: 0.6, edges: '#8a6d3b' });

    // windings: rectangles around the cross-section
    const turns = k.group();
    for (let i = 0; i < NDRAW; i++) {
      const ph = PH0 + 0.05 + ((PH1 - PH0 - 0.1) * i) / (NDRAW - 1);
      const c = Math.cos(ph), s = Math.sin(ph);
      const P = (r, z) => V(r * c, r * s, z);
      // inner leg up (+z), top leg outward, outer leg down, bottom leg inward → B along +a_φ
      const pts = [P(a - e, -h / 2 - e), P(a - e, h / 2 + e), P(b + e, h / 2 + e), P(b + e, -h / 2 - e), P(a - e, -h / 2 - e)];
      turns.add(k.line(pts, { color: '#b5651d', width: 3 }));
      if (i % 5 === 2) turns.add(k.flow(pts, { I: 1, count: 6, size: 0.03, speed: 0.4, closed: true }));
    }

    // Ampèrian circle at the mean radius
    const rA = (a + b) / 2;
    const amp = k.group(
      k.line(k.circle([0, 0, ZC], rA, [0, 0, 1], 160), { color: COLORS.amp, width: 4, dashed: true, dash: 0.08, gap: 0.05 }),
      k.label([rA * Math.cos(0.8 * Math.PI), rA * Math.sin(0.8 * Math.PI), 0], 'C', { color: COLORS.amp, offset: [0, 18] }),
      k.line([[0, 0, ZC], [rA * Math.cos(0.25 * Math.PI), rA * Math.sin(0.25 * Math.PI), ZC]], { color: COLORS.amp, width: 2 }),
      k.label([0.5 * rA * Math.cos(0.25 * Math.PI), 0.5 * rA * Math.sin(0.25 * Math.PI), 0], 'r', { color: COLORS.amp, offset: [0, 14] }),
    );
    const ampIn = k.group(
      k.line(k.circle([0, 0, 0], a * 0.55, [0, 0, 1], 100), { color: COLORS.amp, width: 3, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.8 }),
      k.line(k.circle([0, 0, 0], b + 0.35, [0, 0, 1], 160), { color: COLORS.amp, width: 3, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.8 }),
      k.label([-a * 0.55, 0, 0.05], 'r<a', { color: COLORS.amp, size: 15, offset: [0, 14] }),
      k.label([-(b + 0.35), 0, 0.05], 'r>b', { color: COLORS.amp, size: 15, offset: [0, 14] }),
    );

    // B lines inside the core: arcs over the drawn part, with arrowheads
    const Blines = k.group();
    for (const fr of [0.15, 0.5, 0.85]) for (const z of [ZC]) {
      const r = a + fr * (b - a);
      const pts = k.curve((t) => [r * Math.cos(t), r * Math.sin(t), z], PH0, PH1, 120);
      Blines.add(k.line(pts, { color: COLORS.B, width: 3.5 }));
      for (const t of [0.35 * Math.PI, 0.85 * Math.PI, 1.3 * Math.PI]) Blines.add(cone(V(r * Math.cos(t), r * Math.sin(t), z), V(-Math.sin(t), Math.cos(t), 0), 0.11, COLORS.B));
    }
    Blines.add(k.label([(b + 0.25) * Math.cos(0.8 * Math.PI), (b + 0.25) * Math.sin(0.8 * Math.PI), h / 2 + 0.2], '\\mathbf{B}=\\mathbf{a}_\\phi\\dfrac{\\mu_0NI}{2\\pi r}', { color: COLORS.B }));

    // B(r) profile above the toroid, in the plane y = 0 on the −x side
    const xs = [], ys = [];
    const rmax = b + 0.6;
    for (let i = 0; i <= 200; i++) { const r = (rmax * i) / 200; xs.push(r); ys.push(r > a && r < b ? a / r : 0); }
    const pl = plot2D(k, { origin: [0, 0, h / 2 + 0.45], ex: [1, 0, 0], ey: [0, 0, 1], w: rmax, h: 0.75, xs, ys, xr: [0, rmax], yr: [0, 1], xLabel: 'r', yLabel: 'B_\\phi(r)' });
    const profile = k.group(pl.group,
      k.label(pl.at(a, 0).add(V(0, 0, -0.12)), 'a', { color: '#555', bg: 'none', size: 15 }),
      k.label(pl.at(b, 0).add(V(0, 0, -0.12)), 'b', { color: '#555', bg: 'none', size: 15 }),
      k.label(pl.at((a + b) / 2, 0.9), '\\propto 1/r', { color: COLORS.B, size: 15 }),
    );

    // radial strip of width dr on the cross-section (φ = 0 face)
    const rs = a + 0.42 * (b - a), dr = 0.06;
    const strip = k.group(
      k.rect([rs, -0.012, -h / 2], [dr, 0, 0], [0, 0, h], { color: COLORS.diff, opacity: 0.85 }),
      k.label([rs + dr / 2, -0.02, h / 2 + 0.16], 'dr', { color: COLORS.diff }),
      k.vectorField(() => V(0, 1, 0), [V(rs + dr / 2, -0.35, -h / 4), V(rs + dr / 2, -0.35, h / 4)], { color: COLORS.B, scale: 0.3, mode: 'unit' }),
      k.label([b + 0.1, -0.3, -h / 2 - 0.05], 'd\\mathbf{s}=\\mathbf{a}_\\phi h\\,dr', { color: COLORS.diff, offset: [60, -10] }),
    );

    const dims = k.group(
      k.dimension([0, 0, -h / 2 - 0.2], [a, 0, -h / 2 - 0.2], 'a', { color: '#444' }),
      k.dimension([0, 0, -h / 2 - 0.5], [b, 0, -h / 2 - 0.5], 'b', { color: '#444' }),
      k.dimension([b + 0.18, 0, -h / 2], [b + 0.18, 0, h / 2], 'h', { color: '#444' }),
      k.line([[0, 0, -h / 2 - 0.6], [0, 0, h / 2 + 0.3]], { color: '#888', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
    );

    return {
      axes: k.axes({ length: [b + 0.5, b + 0.5, h / 2 + 0.6], labels: true }),
      frame: k.group(frame, face),
      frameCut,
      turns,
      dims,
      amp, ampIn,
      Blines,
      profile,
      strip,
    };
  },

  steps: [
    {
      title: 'A closely wound toroidal coil',
      text: '$N$ turns on a frame of rectangular cross-section (a quarter is cut away to show it). The geometry is symmetric about the $z$-axis, so we use cylindrical coordinates.',
      show: ['axes', 'frame', 'turns', 'dims'],
    },
    {
      title: 'Ampère’s law, $a<r<b$',
      text: 'Assume a current $I$. By symmetry $\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi$ and $d\\boldsymbol{\\ell}=\\mathbf{a}_\\phi r\\,d\\phi$; the circle $C$ encircles a total current $NI$.',
      math: '\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=\\int_0^{2\\pi}B_\\phi r\\,d\\phi=2\\pi rB_\\phi=\\mu_0NI\\;\\Rightarrow\\;B_\\phi=\\frac{\\mu_0NI}{2\\pi r}',
      show: ['axes', 'frameCut', 'turns', 'amp'],
      view: { position: [2.2, -3.0, 3.8], target: [0, 0, 0] },
    },
    {
      title: 'Field lines inside the core',
      extra: true,
      text: 'The **B** lines are circles inside the frame; $B_\\phi$ falls off as $1/r$ from the inner to the outer wall.',
      hide: ['turns'],
      add: ['Blines'],
    },
    {
      title: 'No field outside the coil',
      extra: true,
      text: 'A circle with $r<a$ encloses no current; one with $r>b$ encloses $NI$ upward and $NI$ downward. So $\\mathbf{B}=0$ outside the winding (for a closely wound coil).',
      hide: ['amp'],
      add: ['ampIn', 'profile'],
      view: { position: [2.4, -4.2, 3.0], target: [0.3, 0, 0.4] },
    },
    {
      title: 'Flux through the cross-section',
      text: 'Take a strip of height $h$ and width $dr$ on the rectangular cross-section.',
      math: '\\begin{aligned}\\Phi&=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=\\int_S\\Big(\\mathbf{a}_\\phi\\frac{\\mu_0NI}{2\\pi r}\\Big)\\cdot(\\mathbf{a}_\\phi h\\,dr)\\\\&=\\frac{\\mu_0NIh}{2\\pi}\\int_a^b\\frac{dr}{r}=\\frac{\\mu_0NIh}{2\\pi}\\ln\\frac{b}{a}\\end{aligned}',
      show: ['axes', 'frame', 'strip', 'dims'],
      view: { position: [3.0, -2.7, 1.5], target: [0.7, 0, 0] },
    },
    {
      title: 'Flux linkage',
      text: 'The same flux links each of the $N$ turns.',
      math: '\\Lambda=N\\Phi=\\frac{\\mu_0N^2Ih}{2\\pi}\\ln\\frac{b}{a}',
      add: ['turns'],
    },
    {
      title: 'Self-inductance',
      text: '$L$ does not depend on $I$ (constant permeability). The coil must be closely wound so that no flux leaks out between the turns. On the slides: **Do Example 6-15** (inductance per unit length of a long solenoid).',
      math: 'L=\\frac{\\Lambda}{I}=\\frac{\\mu_0N^2h}{2\\pi}\\ln\\frac{b}{a}\\quad(\\mathrm{H})',
      show: ['axes', 'frameCut', 'turns', 'Blines', 'dims'],
      view: 'home',
    },
  ],

  results(p) {
    const a = p.a / 100, b = Math.max(p.b, p.a + 1) / 100, h = p.h / 100;
    const L = (MU0 * p.N * p.N * h * Math.log(b / a)) / (2 * Math.PI);
    return [
      { label: 'b/a', value: (b / a).toFixed(2) },
      { label: 'B_\\phi(a)\\ \\text{at}\\ I=1\\,\\text{A}', value: fmtSI((MU0 * p.N) / (2 * Math.PI * a), 'T') },
      { label: 'B_\\phi(b)', value: fmtSI((MU0 * p.N) / (2 * Math.PI * b), 'T') },
      { label: 'L', value: fmtSI(L, 'H') },
    ];
  },

  answer: '$$L=\\frac{\\mu_0N^2h}{2\\pi}\\ln\\frac{b}{a}\\quad(\\mathrm{H})$$ It is proportional to $N^2$: doubling the turns quadruples the inductance.',
};
