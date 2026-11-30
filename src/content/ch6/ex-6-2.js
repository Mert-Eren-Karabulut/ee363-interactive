// Example 6-2 (Cheng) — B inside a closely wound toroidal coil with an air core.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fromCyl, fmtSI, MU0 } from '../../engine/math.js';
import { ampPath, plot2D, COPPER } from './_a-helpers.js';

const SC = 0.12; // scene units per cm

export default {
  id: '6-2',
  section: '6-2',
  title: 'B inside a toroidal coil',
  source: 'book',
  statement: `Determine the magnetic flux density inside a closely wound toroidal coil with an air core having $N$ turns and carrying a current $I$. The toroid has a mean radius $b$, and the radius of each turn is $a$.`,
  params: [
    { id: 'N', label: 'N', min: 20, max: 300, step: 10, value: 80 },
    { id: 'I', label: 'I', min: 0.1, max: 5, step: 0.1, value: 1, unit: '\\text{A}' },
    { id: 'b', label: 'b', min: 6, max: 14, step: 0.1, value: 10, unit: '\\text{cm}' },
    { id: 'a', label: 'a', min: 1, max: 4, step: 0.1, value: 3, unit: '\\text{cm}' },
  ],
  camera: { position: [3.2, -3.6, 2.8], target: [0, 0, 0] },

  build(k, p) {
    const b = p.b * SC, a = Math.min(p.a, p.b - 1) * SC;
    const Bphi = (r, z) => ((r - b) ** 2 + z * z < a * a ? 1 / r : 0); // units μ0NI/2π
    const B = (x) => fromCyl(x, 0, Bphi(Math.hypot(x.x, x.y), x.z), 0);

    const core = k.torus(b, a, { color: '#dfe7ef', opacity: 0.25, radial: 120 });
    // the core cut open along the mid-plane z = 0 (filled cut face, top half as a faint ghost):
    // the path C and the flux lines in that plane are seen inside the core
    const coreCut = k.group(
      k.section(k.torus(b, a, { color: '#dfe7ef', radial: 120 }), { remove: [{ normal: [0, 0, 1], point: [0, 0, -0.012] }], cap: '#c5d3e0' }),
      k.torus(b, a, { color: '#dfe7ef', opacity: 0.18, radial: 120 }),
    );
    coreCut.children[1].material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.012)];
    coreCut.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    // winding: ψ = −N t so that current along +t gives B along +a_φ (right-hand rule)
    const N = p.N, ra = a * 1.04;
    const pts = [];
    const M = N * 18;
    for (let i = 0; i <= M; i++) {
      const t = (2 * Math.PI * i) / M, psi = -N * t;
      const R = b + ra * Math.cos(psi);
      pts.push(V(R * Math.cos(t), R * Math.sin(t), ra * Math.sin(psi)));
    }
    const winding = k.group(
      k.line(pts, { color: COPPER, width: N > 150 ? 1.6 : 2.4 }),
      k.flow(pts, { count: Math.min(160, 2 * N), speed: 0.9, size: 0.022, closed: true }),
    );
    const dims = k.group(
      k.dimension([0, 0, 0], [b * Math.cos(-2.2), b * Math.sin(-2.2), 0], 'b', { color: '#444' }),
      k.dimension([b, 0, a * 1.06 + 0.02], [b, 0, -a * 1.06], '', { color: '#444', offset: [0, -0.02, 0] }),
      k.label([b + 0.12, -0.2, a + 0.12], '2a', { color: '#444' }),
    );

    const C = k.group(ampPath(k, k.circle([0, 0, 0], b, [0, 0, 1], 160)), k.label([b * Math.cos(-1.0), b * Math.sin(-1.0), 0], 'C', { color: COLORS.amp, offset: [16, 16] }));
    const rin = Math.max(0.15, (b - a) * 0.55), rout = b + a + 0.35;
    const Cz = k.group(
      ampPath(k, k.circle([0, 0, 0], rin, [0, 0, 1], 80)),
      ampPath(k, k.circle([0, 0, 0], rout, [0, 0, 1], 160)),
      k.label([rin * Math.cos(-2.0), rin * Math.sin(-2.0), 0], 'I_{enc}=0', { color: COLORS.amp, size: 15 }),
      k.label([rout * Math.cos(-1.9), rout * Math.sin(-1.9), 0], 'I_{enc}=NI-NI=0', { color: COLORS.amp, size: 15, offset: [0, 16] }),
    );

    const seeds = [[b - 0.6 * a, 0, 0], [b, 0, 0], [b + 0.6 * a, 0, 0], [b, 0, 0.6 * a], [b, 0, -0.6 * a]];
    const Blines = k.group(
      k.fieldLines(B, seeds, { color: COLORS.B, width: 3, arrows: 5, step: 0.03, maxSteps: 2000 }),
      k.label([-b * Math.SQRT1_2, -b * Math.SQRT1_2, a + 0.12], '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi', { color: COLORS.B }),
    );

    // B(r) across the core, in the plane y = 0 above the toroid
    const rMax = b + a + 0.5;
    const pl = plot2D(k, { origin: [0, a + 0.5], w: rMax, h: 0.9, x: [0, rMax], v: [0, 1.2], xlabel: 'r', vlabel: 'B_\\phi', vlabelColor: COLORS.B });
    const nrm = (r) => (Math.abs(r - b) < a ? (b - a) / r : 0);
    pl.poly([[0, 0], [b - a, 0]], { color: COLORS.B });
    pl.curve(nrm, b - a + 1e-4, b + a - 1e-4, { n: 80 });
    pl.poly([[b + a, 0], [rMax, 0]], { color: COLORS.B });
    pl.poly([[b - a, 0], [b - a, 1]], { color: COLORS.B, width: 2, dashed: true });
    pl.poly([[b + a, 0], [b + a, (b - a) / (b + a)]], { color: COLORS.B, width: 2, dashed: true });
    pl.tickX(b - a, 'b-a');
    pl.tickX(b + a, 'b+a');
    pl.group.add(k.label(pl.P(b, 1.05), '\\propto 1/r', { color: COLORS.B, size: 15, bg: 'none' }));

    return {
      axes: k.axes({ length: [b + a + 0.6, b + a + 0.6, 1.0], labels: true }),
      core, coreCut, winding, dims, C, Cz, Blines, profile: pl.group,
    };
  },

  steps: [
    {
      title: 'The toroidal coil',
      text: '$N$ closely wound turns of radius $a$ on an air core of mean radius $b$, carrying a current $I$.',
      show: ['axes', 'core', 'winding', 'dims'],
    },
    {
      title: 'Ampère’s law on a circle of radius $r$',
      text: 'Cylindrical symmetry: $\\mathbf{B}$ has only a $\\phi$-component, constant on any circle about the axis. The contour $C$ inside the core links all $N$ turns, so it encloses the current $NI$.',
      math: '\\begin{gathered}\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=2\\pi rB_\\phi=\\mu_0NI \\\\[4pt] \\Rightarrow\\;\\mathbf{B}=\\mathbf{a}_\\phi\\frac{\\mu_0NI}{2\\pi r} \\\\[4pt] (b-a)<r<(b+a)\\end{gathered}',
      hide: ['core'],
      add: ['coreCut', 'C'],
      style: { winding: { opacity: 0.3 } },
      view: { position: [2.2, -2.6, 3.2], target: [0, 0, 0] },
    },
    {
      title: 'Flux lines are confined to the core',
      text: 'The flux lines are circles inside the core. They follow the right-hand rule with the direction of the current in the winding.',
      hide: ['C', 'dims'],
      add: ['Blines'],
      style: { winding: { opacity: 0.3 } },
    },
    {
      title: 'No field outside the core',
      text: 'A contour in the hole ($r<b-a$) encloses no current. A contour outside ($r>b+a$) is crossed by $NI$ upward and $NI$ downward. In both cases the net current is zero.',
      math: '\\begin{gathered}\\mathbf{B}=0\\quad\\text{for}\\quad r<(b-a) \\\\[4pt] \\ \\text{and}\\ r>(b+a)\\end{gathered}',
      hide: ['Blines'],
      add: ['Cz'],
      view: { position: [0.6, -2.4, 4.6], target: [0, 0, 0] },
    },
    {
      title: '$B_\\phi(r)$ across the core',
      text: 'Inside the core $B$ varies as $1/r$: it is larger at the inner edge. If $a\\ll b$ it is almost constant, $B\\approx\\mu_0NI/2\\pi b$.',
      show: ['axes', 'coreCut', 'winding', 'Blines', 'profile'],
      style: { winding: { opacity: 0.35 } },
      view: { position: [0.8, -6.2, 2.6], target: [0.8, 0, 0.4] },
    },
  ],

  results(p) {
    const b = p.b * 1e-2, a = Math.min(p.a, p.b - 1) * 1e-2;
    const B = (r) => (MU0 * p.N * p.I) / (2 * Math.PI * r);
    return [
      { label: 'B(b-a)', value: fmtSI(B(b - a), 'T') },
      { label: 'B(b)=\\mu_0NI/2\\pi b', value: fmtSI(B(b), 'T') },
      { label: 'B(b+a)', value: fmtSI(B(b + a), 'T') },
    ];
  },

  answer: '$$\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi=\\mathbf{a}_\\phi\\frac{\\mu_0NI}{2\\pi r},\\qquad (b-a)<r<(b+a)$$ and $\\mathbf{B}=0$ for $r<(b-a)$ and $r>(b+a)$.',
};
