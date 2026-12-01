// Example 7-1 (Cheng) — emf induced in an N-turn circular loop by B = a_z B0 cos(πr/2b) sin ωt.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI } from '../../engine/math.js';
import { TAU, phaseAt, clockParams, dynArrow, varFlow, ring, timePlot, COPPER } from './_f-helpers.js';

const BS = 1.2;   // loop radius b in the scene
const K = (Math.PI / 2 - 1) * 8 / Math.PI; // Φ = K b² B0 sin ωt

export default {
  id: '7-1',
  section: '7-2.1',
  title: 'Emf in a loop in a nonuniform time-varying field',
  source: 'book',
  bookPage: 310,
  statement: `A circular loop of $N$ turns of conducting wire lies in the $xy$-plane with its center at the origin of a magnetic field specified by $\\mathbf{B}=\\mathbf{a}_zB_0\\cos(\\pi r/2b)\\sin\\omega t$, where $b$ is the radius of the loop and $\\omega$ is the angular frequency. Find the emf induced in the loop.

(The book solves it symbolically; the slider values are only for the live numbers. The animation is slowed down.)`,
  params: [
    { id: 'N', label: 'N', min: 1, max: 50, step: 1, value: 10, hint: 'number of turns' },
    { id: 'b', label: 'b', min: 1, max: 20, step: 0.5, value: 5, unit: '\\text{cm}' },
    { id: 'B0', label: 'B_0', min: 1, max: 200, step: 1, value: 50, unit: '\\text{mT}' },
    { id: 'f', label: 'f=\\omega/2\\pi', min: 10, max: 400, step: 10, value: 60, unit: '\\text{Hz}' },
    { id: 'r', label: 'r/b', min: 0.05, max: 0.95, step: 0.01, value: 0.55, hint: 'position of the ring element' },
    ...clockParams(60),
  ],
  camera: { position: [3.3, -4.6, 3.15], target: [0, 0, 0.55] },

  build(k, p) {
    // B arrows on rings: length ∝ cos(πr/2b) sin ωt (zero at the rim)
    const pos = [V(0, 0, 0)];
    for (const [rr, n] of [[0.35, 5], [0.7, 8], [1.0, 10]]) for (let i = 0; i < n; i++) { const t = (TAU * i) / n + rr; pos.push(V(rr * BS * Math.cos(t), rr * BS * Math.sin(t), 0)); }
    const prof = pos.map((q) => Math.cos((Math.PI * q.length()) / (2 * BS)));
    const arr = pos.map(() => dynArrow(k, COLORS.B, { shaft: 0.026, head: 0.16 }));
    const Blab = k.label([0, 0, 0], '\\mathbf{B}', { color: COLORS.B, offset: [18, 0] });
    const field = k.group(...arr.map((a) => a.obj), Blab);

    // the N-turn loop
    const turns = k.group();
    const nt = Math.min(p.N, 8);
    for (let i = 0; i < nt; i++) turns.add(k.tube(ring(BS, (i - (nt - 1) / 2) * 0.035, 120), { radius: 0.018, color: COPPER, closed: true }));
    const fl = varFlow(k, ring(BS, 0.0, 120), { count: 18, size: 0.04 });
    const loop = k.group(turns, fl.obj,
      k.label([BS * Math.cos(3.8), BS * Math.sin(3.8), 0], `N=${p.N}\\ \\text{turns}`, { color: '#8a4b12', offset: [-50, 0] }),
      k.dimension([0, 0, 0.02], [BS * Math.cos(0.5), BS * Math.sin(0.5), 0.02], 'b', { color: '#444' }),
    );

    // profile of B(r) along a radius (drawn in the xz-plane behind the loop)
    const profPts = [];
    for (let i = 0; i <= 60; i++) { const r = (BS * i) / 60; profPts.push(V(-r, 1.55, 0.8 * Math.cos((Math.PI * r) / (2 * BS)))); }
    const profile = k.group(
      k.line(profPts, { color: COLORS.B, width: 3 }),
      k.line([V(0, 1.55, 0), V(-BS - 0.15, 1.55, 0)], { color: '#555', width: 1.5 }),
      k.line([V(0, 1.55, 0), V(0, 1.55, 1.0)], { color: '#555', width: 1.5 }),
      k.label([-BS, 1.55, 0], 'r=b', { color: '#555', size: 13, offset: [0, -14], bg: 'none' }),
      k.label([-0.25, 1.55, 0.8], 'B_0\\cos\\dfrac{\\pi r}{2b}', { color: COLORS.B, size: 14, offset: [-46, 10] }),
    );

    // ring element 2πr dr at r
    const rr = p.r * BS, dr = 0.07 * BS;
    const ann = k.group();
    {
      const inner = ring(rr - dr / 2, 0.006, 96), outer = ring(rr + dr / 2, 0.006, 96);
      const tris = [];
      for (let i = 0; i < 96; i++) tris.push(inner[i], inner[i + 1], outer[i + 1], inner[i], outer[i + 1], outer[i]);
      ann.add(k.mesh(triGeo(tris), { color: COLORS.diff, opacity: 0.6, polygonOffset: -1 }));
    }
    const element = k.group(ann,
      k.arrow([rr * Math.cos(-1.3), rr * Math.sin(-1.3), 0.01], [0, 0, 0.55], { color: COLORS.normal, head: 0.12, shaft: 0.018, label: 'd\\mathbf{s}=\\mathbf{a}_z2\\pi r\\,dr', labelOffset: [62, -6] }),
      k.label([rr * Math.cos(-2.3), rr * Math.sin(-2.3), 0], 'r', { color: COLORS.diff, offset: [-10, -12] }));

    const surface = k.disk([0, 0, -0.004], BS, [0, 0, 1], { color: COLORS.gauss, opacity: 0.2 });

    const plot = timePlot(k, {
      origin: [-1.3, 1.6, 1.55], ex: [0.81, 0.59, 0], ey: [0, 0, 1], w: 2.4, h: 0.38,
      curves: [
        { f: (x) => Math.sin(x), color: COLORS.B, label: '\\Phi' },
        { f: (x) => -Math.cos(x), color: COLORS.E, label: '\\mathcal{V}', labelOffset: [0, 16] },
      ],
    });

    const update = (wt) => {
      const s = Math.sin(wt);
      arr.forEach((a, i) => a.set(pos[i].clone().add(V(0, 0, -0.45 * prof[i] * s)), V(0, 0, 0.9 * prof[i] * s)));
      Blab.position.set(0, 0, 0.45 * s + 0.1 * Math.sign(s || 1));
      plot.set(wt);
    };
    update(phaseAt(0, p));
    k.tick((dt, t) => { const wt = phaseAt(t, p); update(wt); fl.advance(-dt * 0.8 * Math.cos(wt)); });

    return { axes: k.axes({ length: 0.8, origin: [-1.8, -1.6, -0.6] }), field, loop, profile, surface, element, plot: plot.obj };
  },

  steps: [
    {
      title: 'The loop and the field',
      text: 'An $N$-turn loop of radius $b$ in the $xy$-plane. $\\mathbf{B}$ is along $\\mathbf{a}_z$, largest at the centre and zero at the rim $r=b$ (profile at the back), and oscillates as $\\sin\\omega t$.',
      math: '\\mathbf{B}=\\mathbf{a}_zB_0\\cos\\frac{\\pi r}{2b}\\sin\\omega t',
      show: ['axes', 'field', 'loop', 'profile'],
    },
    {
      title: 'A stationary loop: use Eq. (7-6)',
      text: 'The problem specifies a stationary loop in a time-varying magnetic field, so Faraday\u2019s law (7-6) can be used directly. First find the flux linking each turn.',
      math: '\\mathcal{V}=-\\frac{d\\Phi}{dt}\\qquad(7\\text{-}6)',
      add: ['surface'],
    },
    {
      title: 'Flux through a ring element',
      text: 'Since $\\mathbf{B}$ depends only on $r$, take a ring of radius $r$ and width $dr$: $d\\mathbf{s}=\\mathbf{a}_z2\\pi r\\,dr$. Move it with the $r/b$ slider.',
      math: 'd\\Phi=\\mathbf{B}\\cdot d\\mathbf{s}=\\Big[\\mathbf{a}_zB_0\\cos\\frac{\\pi r}{2b}\\sin\\omega t\\Big]\\cdot(\\mathbf{a}_z2\\pi r\\,dr)',
      add: ['element'],
      dim: ['field'],
    },
    {
      title: 'Integrate from 0 to b',
      text: 'Integrating by parts, $\\int_0^b r\\cos\\frac{\\pi r}{2b}\\,dr=\\frac{2b^2}{\\pi}-\\frac{4b^2}{\\pi^2}$, so the flux linking each turn is',
      math: '\\begin{aligned}\\Phi&=\\int_0^b\\Big[\\mathbf{a}_zB_0\\cos\\frac{\\pi r}{2b}\\sin\\omega t\\Big]\\cdot(\\mathbf{a}_z2\\pi r\\,dr)\\\\ &=\\frac{8b^2}{\\pi}\\Big(\\frac{\\pi}{2}-1\\Big)B_0\\sin\\omega t\\end{aligned}',
      hide: ['element'],
    },
    {
      title: 'N turns: the emf',
      text: 'There are $N$ turns, so the total flux linkage is $N\\Phi$:',
      math: '\\mathcal{V}=-N\\frac{d\\Phi}{dt}=-\\frac{8N}{\\pi}b^2\\Big(\\frac{\\pi}{2}-1\\Big)B_0\\omega\\cos\\omega t\\quad(\\mathrm{V})',
      show: ['axes', 'field', 'loop', 'surface'],
    },
    {
      title: '90° out of phase',
      text: 'The induced emf ($\\cos\\omega t$) is 90° out of time phase with the magnetic flux ($\\sin\\omega t$): it is largest when $\\Phi$ passes through zero. The amber dots show the induced current that would flow if the loop were closed through a load — it opposes the change of $\\Phi$ (Lenz).',
      add: ['plot'],
    },
  ],

  results(p) {
    const b = p.b / 100, B0 = p.B0 / 1000, w = 2 * Math.PI * p.f;
    const Phi = K * b * b * B0;
    return [
      { label: '\\Phi_{\\max}=\\frac{8b^2}{\\pi}(\\frac{\\pi}{2}-1)B_0', value: fmtSI(Phi, 'Wb') },
      { label: '\\text{vs. uniform }B_0\\pi b^2', value: `${fmt(K / Math.PI)}\\times` },
      { label: '\\mathcal{V}_{\\max}=N\\omega\\Phi_{\\max}', value: fmtSI(p.N * w * Phi, 'V') },
    ];
  },

  answer: '$$\\mathcal{V}=-\\frac{8N}{\\pi}b^2\\Big(\\frac{\\pi}{2}-1\\Big)B_0\\,\\omega\\cos\\omega t\\quad(\\mathrm{V})$$ 90° out of time phase with the flux $\\Phi=\\frac{8b^2}{\\pi}(\\frac{\\pi}{2}-1)B_0\\sin\\omega t$.',
};

function triGeo(pts) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((q) => [q.x, q.y, q.z]), 3));
  g.computeVertexNormals();
  return g;
}
