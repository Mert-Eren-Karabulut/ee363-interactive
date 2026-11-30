// Lecture 4-4.4 — Charged sphere and grounded plane: successive images (Fig. 4-13).
// Cheng's cross-section is the xy-plane with y up; scene mapping cy(x, y, z) → (x, −z, y).
// Sphere (radius a) centred at (−c, 0); grounded plane x = 0.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmt } from '../../engine/math.js';
import { cy, chengAxes, imageCharge, IMAGE_ORDER } from './_helpers.js';

const C = 1.5; // c in scene units

/** Image charges: Q_n (inside the sphere) at x = −c + b_n, and −Q_n at x = c − b_n. */
export function imageSeries(a, c, N) {
  const out = [];
  let q = 1, b = 0;
  for (let n = 0; n < N; n++) {
    out.push({ n, q, b });
    const D = 2 * c - b; // distance from the sphere centre to −Q_n
    q = (a / D) * q;
    b = (a * a) / D;
  }
  return out;
}

export default {
  section: '4-4.4',
  title: 'Charged Sphere and Grounded Plane',
  statement: `A charged conducting sphere of radius $a$ has its centre at distance $c$ from a large grounded plane. Repeated application of the image method gives two groups of point charges: $Q_0, Q_1, Q_2,\\dots$ inside the sphere and $-Q_0,-Q_1,-Q_2,\\dots$ behind the plane. Each new image restores the equipotential property of one surface that the previous image spoiled.

Use $N$ to add image pairs: the colour on the sphere shows how far its potential is from uniform.`,
  keyEquations: [
    { tex: 'Q_1=\\frac{a}{2c}Q_0=\\alpha Q_0,\\quad Q_2=\\frac{\\alpha^2}{1-\\alpha^2}Q_0,\\ \\dots', note: 'successive images (4-76), $\\alpha=a/2c$ (4-77)' },
    { tex: 'Q=Q_0\\Big(1+\\alpha+\\frac{\\alpha^2}{1-\\alpha^2}+\\cdots\\Big)', note: 'total charge on the sphere (4-78)' },
    { tex: 'V_0=\\frac{Q_0}{4\\pi\\epsilon_0a}', note: 'only $Q_0$ contributes to the sphere potential (4-79)' },
    { tex: 'C=4\\pi\\epsilon_0a\\Big(1+\\alpha+\\frac{\\alpha^2}{1-\\alpha^2}+\\cdots\\Big)', note: 'capacitance sphere–plane (4-80), larger than $4\\pi\\epsilon_0a$' },
  ],
  params: [
    { id: 'a', label: 'a/c', min: 0.3, max: 0.9, step: 0.01, value: 0.75, hint: 'sphere radius / distance to the plane' },
    { id: 'N', label: 'N', min: 1, max: 8, step: 1, value: 3, hint: 'number of image pairs' },
  ],
  camera: { position: [-1.0, -8.6, 1.0], target: [-1.3, 0, 0] },

  build(k, p) {
    const a = p.a * C, N = p.N;
    const plane = k.group(
      k.box(cy(0, -1.9, 1.6), cy(0.08, 1.9, -1.6), { color: COLORS.conductor, metal: true }),
      k.label(cy(0.45, 1.75, 0), 'V=0', { color: '#333' }),
    );
    const sphere = k.sphere(cy(-C, 0), a, { color: COLORS.conductor, metal: true, segments: 64 });
    const dims = k.group(k.dimension(cy(-C, -a - 0.3), cy(0, -a - 0.3), 'c', { color: '#333' }));

    const charges = (n) => {
      const out = [];
      for (const s of imageSeries(a, C, n)) {
        out.push({ q: s.q, p: cy(-C + s.b, 0), n: s.n });
        out.push({ q: -s.q, p: cy(C - s.b, 0), n: s.n });
      }
      return out;
    };
    const markers = (cs) => k.group(...cs.map((c) => {
      const r = 0.035 + 0.075 * Math.cbrt(Math.abs(c.q));
      const g = imageCharge(k, c.p, c.q, { r, opacity: c.n === 0 && c.q > 0 ? 1 : 0.7, order: IMAGE_ORDER });
      if (c.n < 2) g.add(k.label(V(...c.p), `${c.q < 0 ? '-' : ''}Q_${c.n}`, { color: c.q > 0 ? COLORS.pos : COLORS.neg, offset: c.n === 0 ? [0, 24] : [0, -26] }));
      return g;
    }));

    // potential on the sphere relative to V0 = Q0/(4πε0 a)
    const colourSphere = (cs, cut = true) => {
      const s = k.sphere(cy(-C, 0), a * 1.002, { segments: 64, rough: 0.5 });
      k.colorMesh(s, (x) => cs.reduce((sum, c) => sum + c.q / x.distanceTo(V(...c.p)), 0) * a - 1, { map: 'diverging', range: [-0.6, 0.6] });
      // cut away the upper front quarter (filled cut faces) so the images inside the sphere are visible
      if (!cut) return s;
      return k.section(s, { remove: [{ normal: [0, -1, 0], point: [-C, 0.13, 0] }, { normal: [0, 0, 1], point: [-C, 0, -0.13] }], cap: '#adb5bd' });
    };
    const cs1 = charges(1), csN = charges(N);
    for (const layer of ['sph1', 'sphN', 'sphNfull']) k.legend('diverging', [-0.6, 0.6], '(V-V_0)/V_0', { layer });

    // field lines (with N pairs) from the sphere to the plane, in the Cheng xy-plane
    const E = pointChargesE(csN);
    const seeds = [];
    for (let i = 0; i < 26; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 26;
      seeds.push(V(-C + 1.01 * a * Math.cos(t), 0, 1.01 * a * Math.sin(t)));
    }
    const lines = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.4, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: [[-5, -1, -3.2], [0, 1, 3.2]] });
    const Vf = (x) => (x.distanceTo(V(-C, 0, 0)) < a || x.x > 0 ? NaN : csN.reduce((s, c) => s + c.q / Math.max(0.04, x.distanceTo(V(...c.p))), 0) * a);
    const equip = k.scalarPlane(Vf, {
      origin: [-4.2, 0.004, -2.4], u: [4.2, 0, 0], v: [0, 0, 4.8], n: [120, 130], holes: true, map: 'potential', range: [0, 1.2], opacity: 0.55,
      contours: [0.1, 0.2, 0.35, 0.5, 0.7], contourColor: COLORS.equip, contourWidth: 2,
    });

    return {
      axes: chengAxes(k, { origin: [0, 0, 0], length: [1.0, 2.4, 0.6], negative: false }),
      plane, sphere, dims,
      q0: markers(cs1.slice(0, 1)), pair1: markers(cs1.slice(1)),
      images: markers(csN),
      sph1: colourSphere(cs1), sphN: colourSphere(csN), sphNfull: colourSphere(csN, false),
      lines, equip,
    };
  },

  steps: [
    {
      title: 'Charged sphere near a grounded plane (Fig. 4-13a)',
      text: 'The geometry mixes spherical and Cartesian surfaces, so solving Laplace’s equation directly is difficult, and the charge on the sphere is not uniform.',
      show: ['axes', 'plane', 'sphere', 'dims'],
      view: 'home',
    },
    {
      title: '$Q_0$ and its image $-Q_0$',
      text: 'A charge $Q_0$ at the centre makes the sphere equipotential by itself. To make the plane $V=0$ we need $-Q_0$ at $(c,0)$ — but then the sphere is no longer an equipotential (the colour on the sphere shows $(V-V_0)/V_0$).',
      show: ['axes', 'plane', 'q0', 'pair1', 'sph1'],
      style: { plane: { opacity: 0.3 } },
    },
    {
      title: 'Successive images',
      text: 'The image of $-Q_0$ in the sphere is $Q_1=(a/2c)Q_0$ at $-c+a^2/2c$ (Eqs. 4-65, 4-66). It spoils the plane, so it needs $-Q_1$ behind the plane, and so on. Increase $N$: the sphere becomes an equipotential.',
      math: 'Q_1=\\frac{a}{2c}Q_0=\\alpha Q_0,\\qquad Q_2=\\frac{\\alpha^2}{1-\\alpha^2}Q_0',
      show: ['axes', 'plane', 'images', 'sphN'],
      style: { plane: { opacity: 0.3 } },
    },
    {
      title: 'Total charge and potential',
      style: { plane: { opacity: 0.3 } },
      text: 'The pairs $(-Q_0,Q_1),(-Q_1,Q_2),\\dots$ give zero potential on the sphere, so only $Q_0$ sets its potential. The series converges quickly ($\\alpha<1/2$).',
      math: '\\begin{aligned}Q&=Q_0\\Big(1+\\alpha+\\frac{\\alpha^2}{1-\\alpha^2}+\\cdots\\Big)\\\\ V_0&=\\frac{Q_0}{4\\pi\\epsilon_0a}\\end{aligned}',
    },
    {
      title: 'Capacitance',
      style: { plane: { opacity: 0.3 } },
      text: 'Larger than the capacitance $4\\pi\\epsilon_0a$ of an isolated sphere, as expected: the nearby plane pulls more charge onto the sphere for the same potential.',
      math: 'C=\\frac{Q}{V_0}=4\\pi\\epsilon_0a\\Big(1+\\alpha+\\frac{\\alpha^2}{1-\\alpha^2}+\\cdots\\Big)',
    },
    {
      title: 'Field between sphere and plane',
      text: 'With the image charges, $V$ and $\\mathbf{E}$ are found anywhere between the sphere and the plane. The lines leave the sphere normally — crowded on the side facing the plane — and end normally on the plane.',
      show: ['axes', 'plane', 'sphNfull', 'lines', 'equip'],
    },
  ],

  results(p) {
    const a = p.a, c = 1, alpha = a / 2;
    const s = imageSeries(a, c, p.N).reduce((t, x) => t + x.q, 0);
    const exact = imageSeries(a, c, 60).reduce((t, x) => t + x.q, 0);
    return [
      { label: '\\alpha=a/2c', value: fmt(alpha) },
      { label: `C/4\\pi\\epsilon_0a\\ (N=${p.N})`, value: fmt(s, 5) },
      { label: 'C/4\\pi\\epsilon_0a\\ (N\\to\\infty)', value: fmt(exact, 5) },
      { label: '1+\\alpha+\\frac{\\alpha^2}{1-\\alpha^2}', value: fmt(1 + alpha + (alpha * alpha) / (1 - alpha * alpha), 5) },
    ];
  },
};
