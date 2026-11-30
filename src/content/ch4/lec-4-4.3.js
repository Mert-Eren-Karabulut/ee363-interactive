// Lecture 4-4.3 — Point charge and conducting sphere (Fig. 4-11).
// The sphere (radius a) is centred at the origin; Q is on the +x axis at distance d (as in Cheng's figure).
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmt } from '../../engine/math.js';
import { imageCharge, axesXZ, IMAGE_ORDER } from './_helpers.js';

const B = [[-3.2, -2, -2.6], [4.2, 2, 2.6]];

/** Seeds on a small circle around p in the xz-plane. */
const ring = (p, r, n, ph = 0.5) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * (i + ph)) / n; return V(p[0] + r * Math.cos(t), 0, p[2] + r * Math.sin(t)); });

export default {
  section: '4-4.3',
  title: 'Point Charge and Conducting Sphere',
  statement: `A point charge $Q$ is at distance $d$ from the centre of a grounded conducting sphere of radius $a$ ($a<d$). The image is a point charge $Q_i=-aQ/d$ at the **inverse point** $d_i=a^2/d$; it makes the potential of the whole sphere zero. If the sphere is neutral and not grounded, an extra charge $Q'=aQ/d$ at its centre keeps its net charge zero.`,
  keyEquations: [
    { tex: 'V_M=\\frac{1}{4\\pi\\epsilon_0}\\Big(\\frac{Q}{r}+\\frac{Q_i}{r_i}\\Big)=0', note: 'potential of a point $M$ on the sphere (4-63); hence $r_i/r=-Q_i/Q$ (4-64)' },
    { tex: 'Q_i=-\\frac{a}{d}\\,Q,\\qquad d_i=\\frac{a^2}{d}', note: 'image charge at the inverse point (4-65, 4-66)' },
    { tex: "Q'=-Q_i=\\frac{a}{d}\\,Q\\ \\ \\text{at }R=0", note: 'neutral, ungrounded sphere (4-75)' },
  ],
  params: [
    { id: 'a', label: 'a', min: 0.5, max: 1.2, step: 0.01, value: 0.9, hint: 'sphere radius' },
    { id: 'd', label: 'd', min: 1.4, max: 3.2, step: 0.01, value: 2.0, hint: 'distance of Q from the centre' },
    { id: 'th', label: '\\theta_M', min: 0, max: 360, step: 1, value: 70, unit: '^\\circ', hint: 'position of M on the sphere' },
  ],
  camera: { position: [0.8, -7.4, 1.4], target: [0.6, 0, 0] },

  build(k, p) {
    const a = p.a, d = Math.max(p.d, a + 0.25), di = (a * a) / d, Qi = -a / d;
    const q = [d, 0, 0], qi = [di, 0, 0];
    const onSphere = (x) => x.length() < a;

    // solid sphere, cut open: the front half (y < 0.12) is removed so that the xz-plane (radius a,
    // image charge, point M) is visible in front of the filled cut face
    const sphere = k.section(k.sphere([0, 0, 0], a, { color: COLORS.conductor, metal: true, segments: 64 }), { remove: [{ normal: [0, -1, 0], point: [0, 0.12, 0] }] });
    const ground = k.group(
      k.line([[0, 0, -a], [0, 0, -a - 0.35]], { color: '#444', width: 2 }),
      ...[0.3, 0.2, 0.1].map((w, i) => k.line([[-w / 2, 0, -a - 0.35 - 0.07 * i], [w / 2, 0, -a - 0.35 - 0.07 * i]], { color: '#444', width: 2 })),
      k.label([0.3, 0, -a - 0.5], 'V=0', { color: '#333', offset: [24, 0] }),
    );
    const charge = k.group(k.charge(q, 1, { r: 0.1 }), k.label(V(d, 0, 0.3), 'Q', { color: COLORS.pos }));
    const dims = k.group(
      k.dimension([0, 0, -a - 0.9], [d, 0, -a - 0.9], 'd', { color: '#333' }),
      k.dimension([0, 0, 0], [a * Math.cos(2.2), 0, a * Math.sin(2.2)], 'a', { color: '#222' }),
    );
    const image = k.group(
      imageCharge(k, qi, -1, { r: 0.1, opacity: 0.85, order: IMAGE_ORDER }),
      k.label(qi, 'Q_i', { color: COLORS.neg, offset: [0, 26] }),
      k.dimension([0, -0.02, -0.32], [di, -0.02, -0.32], 'd_i', { color: COLORS.neg }),
    );
    const qPrime = imageCharge(k, [0, 0, 0], +1, { r: 0.08, label: "Q'", opacity: 0.7 });

    // geometry with point M on the sphere
    const th = (p.th * Math.PI) / 180;
    const M = V(a * Math.cos(th), -0.01, a * Math.sin(th));
    const geo = k.group(
      k.line([[0, -0.01, 0], M], { color: '#333', width: 2 }),
      k.line([M, V(...q)], { color: COLORS.pos, width: 2.5 }),
      k.line([M, V(...qi)], { color: COLORS.neg, width: 2.5 }),
      k.sphere(M, 0.045, { color: '#111' }),
      k.label(M.clone().multiplyScalar(1.22), 'M', { color: '#111' }),
      k.label(M.clone().add(V(...q)).multiplyScalar(0.5), 'r', { color: COLORS.pos, offset: [0, 14] }),
      k.label(M.clone().add(V(...qi)).multiplyScalar(0.5), 'r_i', { color: COLORS.neg, offset: [14, 0] }),
    );

    // grounded sphere: Q and Qi
    const EG = pointChargesE([{ q: 1, p: q }, { q: Qi, p: qi }]);
    const linesG = k.fieldLines(EG, ring(q, 0.1, 22), { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: B, stop: onSphere });
    // neutral sphere: add Q' = aQ/d at the centre
    const EN = pointChargesE([{ q: 1, p: q }, { q: Qi, p: qi }, { q: -Qi, p: [0, 0, 0] }]);
    const sph = [];
    for (let i = 0; i < 28; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 28;
      const s = V(a * 1.005 * Math.cos(t), 0, a * 1.005 * Math.sin(t));
      if (EN(s.clone()).dot(s) > 0) sph.push(s);
    }
    const linesN = k.group(
      k.fieldLines(EN, ring(q, 0.1, 22), { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: B, stop: onSphere }),
      k.fieldLines(EN, sph.filter((_, i) => i % 2 === 0), { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: B, stop: onSphere }),
    );

    // induced charge, coloured on the sphere (normalised by the grounded maximum)
    const rhoG = (c) => -(d * d - a * a) / (a * Math.pow(a * a + d * d - 2 * a * d * c, 1.5));
    const M0 = Math.abs(rhoG(1));
    const shell = (fn) => {
      const s = k.sphere([0, 0, 0], a, { segments: 64, rough: 0.5 });
      k.colorMesh(s, (x) => fn(x.x / x.length()) / M0, { map: 'diverging', range: [-1, 1] });
      return s;
    };
    const rhoGs = shell(rhoG);
    const rhoNs = shell((c) => rhoG(c) + 1 / (a * d)); // + Q′/4πa² (in units of Q/4π)
    for (const layer of ['rhoGs', 'rhoNs']) k.legend('diverging', [-1, 1], '\\rho_s/|\\rho_s(\\theta=0)|', { layer });

    return {
      axes: axesXZ(k, { lx: d + 0.8, lz: a + 0.8 }),
      sphere, ground, charge, dims, image, qPrime, geo, linesG, linesN, rhoGs, rhoNs,
    };
  },

  steps: [
    {
      title: 'Point charge and grounded sphere (Fig. 4-11a)',
      text: 'We want $V$ and $\\mathbf{E}$ outside a grounded conducting sphere of radius $a$ when a positive charge $Q$ is at distance $d>a$ from its centre.',
      show: ['axes', 'sphere', 'ground', 'charge', 'dims'],
      view: 'home',
    },
    {
      title: 'An image inside the sphere',
      text: 'By symmetry the image $Q_i$ is a negative point charge on the line $OQ$, at some distance $d_i$ from $O$. It cannot be $-Q$: the pair $\\pm Q$ makes a *plane* (not a sphere) equipotential. So both $Q_i$ and $d_i$ are unknown.',
      add: ['image'],
    },
    {
      title: 'Zero potential at every point $M$',
      text: 'For $M$ on the sphere, $V_M=0$ requires the ratio $r_i/r$ to be the same for all $M$. Move $\\theta_M$.',
      math: '\\begin{aligned}&\\frac{1}{4\\pi\\epsilon_0}\\Big(\\frac{Q}{r}+\\frac{Q_i}{r_i}\\Big)=0\\\\&\\Rightarrow\\ \\frac{r_i}{r}=-\\frac{Q_i}{Q}=\\text{const}\\end{aligned}',
      hide: ['dims'],
      add: ['geo'],
      view: 'front',
    },
    {
      title: 'Same condition as for the cylinder',
      text: 'This is the requirement of Eq. (4-41), so from (4-42) and (4-43) $-Q_i/Q=a/d$. $Q_i$ sits at the inverse point of $Q$.',
      math: '\\boxed{Q_i=-\\frac{a}{d}\\,Q},\\qquad \\boxed{d_i=\\frac{a^2}{d}}',
    },
    {
      title: 'Field lines and induced charge',
      text: 'Outside the sphere, $\\mathbf{E}$ is that of $Q$ and $Q_i$. Only part of the flux of $Q$ ends on the sphere (the total induced charge is $Q_i$); the induced charge (blue) is densest on the side facing $Q$.',
      show: ['axes', 'rhoGs', 'ground', 'charge', 'linesG'],
      // turned toward +x so the dense induced charge facing Q is in view
      view: { position: [3.4, -6.2, 2.2], target: [0.6, 0, 0] },
    },
    {
      title: 'Neutral, ungrounded sphere',
      text: 'Keep $Q_i$ (so the surface stays equipotential) and add $Q\'=-Q_i=aQ/d$ at the centre (so the net charge is zero). The sphere is now at $V=Q\'/4\\pi\\epsilon_0a=Q/4\\pi\\epsilon_0d$; lines from $Q$ end on the near side, and new lines leave the far (positive) side.',
      math: "Q'=\\frac{a}{d}\\,Q\\ \\text{ at } R=0",
      show: ['axes', 'rhoNs', 'charge', 'linesN'],
    },
  ],

  results(p) {
    const a = p.a, d = Math.max(p.d, a + 0.25), di = (a * a) / d;
    const th = (p.th * Math.PI) / 180;
    const Mx = a * Math.cos(th), Mz = a * Math.sin(th);
    const r = Math.hypot(Mx - d, Mz), ri = Math.hypot(Mx - di, Mz);
    return [
      { label: 'Q_i/Q=-a/d', value: fmt(-a / d) },
      { label: 'd_i=a^2/d', value: fmt(di) },
      { label: 'r_i/r\\ \\text{at }M', value: fmt(ri / r, 4) },
    ];
  },
};
