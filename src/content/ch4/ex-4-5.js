// Example 4-5 (Cheng) — charge induced on a grounded sphere by a point charge.
// Sphere of radius a at the origin, Q on the +x axis; θ is measured from the line OQ.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmt, integrate } from '../../engine/math.js';
import { imageCharge, graph, axesXZ, IMAGE_ORDER } from './_helpers.js';

const B = [[-3.2, -2, -2.6], [4.2, 2, 2.6]];

export default {
  id: '4-5',
  section: '4-4.3',
  title: 'Charge induced on a grounded sphere',
  source: 'book',
  bookPage: 171,
  statement: `A point charge $Q$ is at a distance $d$ from the center of a grounded conducting sphere of radius $a$ ($a<d$). Determine

- (a) the charge distribution induced on the surface of the sphere, and
- (b) the total charge induced on the sphere.`,

  params: [
    { id: 'a', label: 'a', min: 0.5, max: 1.2, step: 0.01, value: 0.9 },
    { id: 'd', label: 'd', min: 1.3, max: 3.2, step: 0.01, value: 2.0 },
    { id: 'th', label: '\\theta', min: 0, max: 180, step: 1, value: 65, unit: '^\\circ', hint: 'angle from OQ' },
  ],
  camera: { position: [0.9, -7.6, 1.0], target: [0.7, 0, -0.4] },

  build(k, p) {
    const a = p.a, d = Math.max(p.d, a + 0.2), di = (a * a) / d;
    const q = [d, 0, 0], qi = [di, 0, 0];
    const th = (p.th * Math.PI) / 180;

    // solid sphere cut open in front (y < 0.12 removed): the image and the lines to it lie in the xz-plane
    const sphere = k.section(k.sphere([0, 0, 0], a, { color: COLORS.conductor, metal: true, segments: 64 }), { remove: [{ normal: [0, -1, 0], point: [0, 0.12, 0] }] });
    const charge = k.group(k.charge(q, 1, { r: 0.1 }), k.label(V(d, 0, 0.3), 'Q', { color: COLORS.pos }));
    const image = k.group(
      imageCharge(k, qi, -1, { r: 0.1, opacity: 0.85, order: IMAGE_ORDER }),
      k.label(V(di, 0, 0), 'Q_i', { color: COLORS.neg, offset: [24, 16] }),
      k.dimension([0, -0.02, -0.34], [di, -0.02, -0.34], '\\frac{a^2}{d}', { color: COLORS.neg }),
      k.dimension([0, 0, -a - 0.25], [d, 0, -a - 0.25], 'd', { color: '#333' }),
    );

    // P(R, θ) and the distances R_Q, R_Qi (Fig. 4-12)
    const R = 2.0 * a;
    const P = V(R * Math.cos(th), -0.01, R * Math.sin(th));
    const fig = k.group(
      k.line([[0, -0.01, 0], P], { color: '#333', width: 2 }),
      k.line([P, V(...q)], { color: COLORS.pos, width: 2.5 }),
      k.line([P, V(...qi)], { color: COLORS.neg, width: 2.5 }),
      k.sphere(P, 0.05, { color: '#111' }),
      k.label(P, 'P(R,\\theta)', { color: '#111', offset: [0, 20] }),
      k.label(P.clone().multiplyScalar(0.62), 'R', { color: '#333', offset: [-14, 0] }),
      k.label(P.clone().add(V(...q)).multiplyScalar(0.5), 'R_Q', { color: COLORS.pos, offset: [16, 0] }),
      k.label(P.clone().multiplyScalar(0.6).add(V(...qi).multiplyScalar(0.4)), 'R_{Q_i}', { color: COLORS.neg, offset: [22, 0] }),
      k.angleArc([0, -0.01, 0], [1, 0, 0], [Math.cos(th), 0, Math.sin(th)], 0.35 * a, '\\theta', { color: '#333' }),
    );

    const E = pointChargesE([{ q: 1, p: q }, { q: -a / d, p: qi }]);
    const seeds = Array.from({ length: 22 }, (_, i) => { const t = (2 * Math.PI * (i + 0.5)) / 22; return V(d + 0.1 * Math.cos(t), 0, 0.1 * Math.sin(t)); });
    const lines = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: B, stop: (x) => x.length() < a });

    // ρs(θ) in units of Q/4π: −(d² − a²)/(a (a² + d² − 2ad cosθ)^{3/2})
    const rho = (c) => -(d * d - a * a) / (a * Math.pow(a * a + d * d - 2 * a * d * c, 1.5));
    const M0 = Math.abs(rho(1));
    const rs = k.sphere([0, 0, 0], a, { segments: 72, rough: 0.5 });
    k.colorMesh(rs, (x) => rho(x.x / x.length()) / M0, { map: 'diverging', range: [-1, 1] });
    k.legend('diverging', [-1, 1], '\\rho_s/|\\rho_s(0)|', { layer: 'rs' });
    const probeP = V(a * Math.cos(th), -0.02, a * Math.sin(th));
    const probe = k.group(
      k.sphere(probeP, 0.045, { color: '#111' }),
      k.line([[0, -0.02, 0], probeP.clone().multiplyScalar(1.25)], { color: '#333', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
      k.angleArc([0, -0.02, 0], [1, 0, 0], [Math.cos(th), 0, Math.sin(th)], 1.12 * a, '\\theta', { color: '#333' }),
    );

    // graph of ρs(θ) below the sphere
    const G = graph(k, {
      origin: [-1.6, 0, -a - 1.7], ex: [1, 0, 0], ey: [0, 0, 1], w: 3.4, h: 1.2, x: [0, Math.PI], y: [-1.05, 0.15],
      xlabel: '\\theta', ylabel: '\\rho_s', ylabelColor: COLORS.neg,
      xticks: [{ v: Math.PI / 2, tex: '\\pi/2' }, { v: Math.PI, tex: '\\pi' }],
      curves: [{ f: (t) => rho(Math.cos(t)) / M0, color: COLORS.neg, width: 3.5 }],
    });
    const yv = rho(Math.cos(th)) / M0;
    const rhoGraph = k.group(G.group, k.sphere(G.at(th, yv), 0.045, { color: '#111' }));

    return {
      axes: axesXZ(k, { lx: d + 0.8, lz: a + 0.8 }),
      sphere, charge, image, fig, lines, rs, probe, rhoGraph,
    };
  },

  steps: [
    {
      title: 'Replace the sphere by the image',
      text: 'Using the result of Section 4-4.3, the grounded sphere is replaced by $Q_i=-aQ/d$ at $d_i=a^2/d$ (Fig. 4-12). This system has the same $V$ and $\\mathbf{E}$ outside the sphere.',
      show: ['axes', 'sphere', 'charge', 'image'],
      view: 'home',
    },
    {
      title: 'Potential at $P(R,\\theta)$',
      text: '$\\theta$ is measured from the line $OQ$. By the law of cosines $R_Q=[R^2+d^2-2Rd\\cos\\theta]^{1/2}$ and $R_{Q_i}=[R^2+(a^2/d)^2-2R(a^2/d)\\cos\\theta]^{1/2}$.',
      math: 'V(R,\\theta)=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_Q}-\\frac{a}{dR_{Q_i}}\\Big)',
      add: ['fig'],
      view: 'front',
    },
    {
      title: 'Radial field component',
      text: 'Differentiate (4-67) with respect to $R$, using (4-68) and (4-69):',
      math: '\\begin{aligned}E_R&=-\\frac{\\partial V}{\\partial R}\\\\&=\\frac{Q}{4\\pi\\epsilon_0}\\Big\\{\\frac{R-d\\cos\\theta}{R_Q^3}-\\frac{a[R-(a^2/d)\\cos\\theta]}{d\\,R_{Q_i}^3}\\Big\\}\\end{aligned}',
      hide: ['fig'],
      add: ['lines'],
    },
    {
      title: '(a) Induced surface charge',
      text: 'Set $R=a$: $\\rho_s=\\epsilon_0E_R(a,\\theta)$. It is negative everywhere; its magnitude is largest at $\\theta=0$ (facing $Q$) and smallest at $\\theta=\\pi$. Move $\\theta$ and change $d$.',
      math: '\\rho_s=-\\frac{Q(d^2-a^2)}{4\\pi a(a^2+d^2-2ad\\cos\\theta)^{3/2}}',
      show: ['axes', 'rs', 'charge', 'lines', 'probe', 'rhoGraph'],
      // turned a little toward +x so the dense (blue) charge facing Q is in view
      view: { position: [3.0, -7.2, 1.1], target: [0.7, 0, -0.4] },
    },
    {
      title: '(b) Total induced charge',
      text: 'Integrating over the sphere gives exactly the image charge. This must be so: by Gauss’s law, the flux through a surface just outside the sphere is the same for the real and the image systems.',
      math: '\\oint\\rho_s\\,ds=\\int_0^{2\\pi}\\!\\!\\int_0^{\\pi}\\rho_sa^2\\sin\\theta\\,d\\theta\\,d\\phi=-\\frac{a}{d}Q=Q_i',
    },
  ],

  results(p) {
    const a = p.a, d = Math.max(p.d, a + 0.2), th = (p.th * Math.PI) / 180;
    const rho = (c) => -(d * d - a * a) / (4 * Math.PI * a * Math.pow(a * a + d * d - 2 * a * d * c, 1.5));
    const total = integrate((t) => rho(Math.cos(t)) * 2 * Math.PI * a * a * Math.sin(t), 0, Math.PI, 400);
    return [
      { label: '\\rho_s(\\theta)/Q', value: fmt(rho(Math.cos(th))) },
      { label: '\\rho_s(0)/\\rho_s(\\pi)', value: fmt(rho(1) / rho(-1)) },
      { label: '\\oint\\rho_s\\,ds\\ (\\text{numerical})', value: `${fmt(total, 4)}\\,Q` },
      { label: '-a/d', value: `${fmt(-a / d, 4)}\\,Q` },
    ];
  },

  answer: '(a) $$\\rho_s=-\\frac{Q(d^2-a^2)}{4\\pi a(a^2+d^2-2ad\\cos\\theta)^{3/2}}$$ (b) Total induced charge $=-\\dfrac{a}{d}Q=Q_i$.',
};
