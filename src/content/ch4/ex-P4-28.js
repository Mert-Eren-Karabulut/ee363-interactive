// Problem P.4-28 (Cheng) — Example 4-10 with the sphere held at potential V0.
import { COLORS } from '../../engine/colors.js';
import { fmt, fmtSI, EPS0 } from '../../engine/math.js';
import { L, sphereModel, streamLines, farLevels, equipotentials, chargedSphere, surfaceArrows, thetaProbe } from './_sphere.js';
import { axesXZ } from './_helpers.js';

const EQ = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3];

export default {
  id: 'P4-28',
  section: '4-7',
  title: 'Conducting sphere at potential V₀ in a uniform field',
  source: 'slides',
  bookPage: 197,
  statement: `Rework Example 4-10, assuming that $V(b,\\theta)=V_0$ in Eq. (4-155a).

A conducting sphere of radius $b$, held at potential $V_0$, is placed in an initially uniform field $\\mathbf{E}_0=\\mathbf{a}_zE_0$. Find $V(R,\\theta)$, $\\mathbf{E}(R,\\theta)$ and $\\rho_s$. The slider $V_0/E_0b$ sets the sphere potential in units of $E_0b$.`,

  params: [
    { id: 'v0', label: 'V_0/E_0b', min: -5, max: 5, step: 0.1, value: 1.5 },
    { id: 'E0', label: 'E_0', min: 0.1, max: 3, step: 0.05, value: 1, unit: '\\text{kV/m}' },
    { id: 'b', label: 'b', min: 1, max: 20, step: 0.5, value: 5, unit: '\\text{cm}' },
    { id: 'th', label: '\\theta', min: 0, max: 180, step: 1, value: 150, unit: '^\\circ', hint: 'probe point on the sphere' },
  ],
  camera: { position: [0.6, -8.6, 1.2], target: [0, 0, 0] },

  build(k, p) {
    const v0 = p.v0;
    const total = sphereModel(v0);
    const conductor = k.group(
      k.sphere([0, 0, 0], 1, { color: COLORS.conductor, metal: true, segments: 64 }),
      k.label([0.55, -0.9, 0.55], `V_0=${fmt(v0)}\\,E_0b`, { color: '#111' }),
    );
    const { mesh: rhoSphere, range } = chargedSphere(k, v0);
    k.legend('diverging', range, '\\rho_s/\\epsilon_0E_0', { layer: 'rhoSphere' });

    const lines = streamLines(k, total, farLevels(v0));
    const equip = equipotentials(k, total, EQ.filter((v) => Math.abs(v - v0) > 0.2).concat([v0]));
    const thr = (p.th * Math.PI) / 180;
    const probe = thetaProbe(k, p.th, 1, `\\rho_s=${fmt(v0 + 3 * Math.cos(thr))}\\,\\epsilon_0E_0`);

    // the extra term: field of a point charge Q = 4πε0 b V0 at the centre
    const chargeOnly = sphereModel(v0, { uniform: false, dipole: false, charge: true });
    const qLevels = [];
    for (let i = 1; i < 12; i++) qLevels.push(-v0 * Math.cos((Math.PI * i) / 12));
    const qLines = Math.abs(v0) > 0.05 ? streamLines(k, chargeOnly, qLevels, { axis: false, color: COLORS.pos }) : k.group();

    return {
      axes: axesXZ(k, { lx: L + 0.2, lz: L + 0.2 }),
      conductor,
      ghost: k.sphere([0, 0, 0], 1, { color: COLORS.conductor, opacity: 0.3, segments: 48 }),
      rhoSphere,
      lines, equip,
      normals: surfaceArrows(k, total),
      probe,
      qLines,
      qLabel: k.label([0.4, -0.2, 0.25], `Q=4\\pi\\epsilon_0bV_0`, { color: v0 >= 0 ? COLORS.pos : COLORS.neg, offset: [40, 0] }),
    };
  },

  steps: [
    {
      title: 'Sphere held at $V_0$',
      text: 'Same sphere and the same applied field as in Example 4-10, but now a source keeps the sphere at $V_0$ (so it carries a net charge). Change $V_0/E_0b$ and watch the field lines.',
      show: ['axes', 'conductor', 'lines'],
      view: 'home',
    },
    {
      title: 'Boundary conditions',
      text: 'Only the condition on the sphere surface changes.',
      math: '\\begin{aligned}&V(b,\\theta)=V_0\\\\ &V(R,\\theta)=-E_0R\\cos\\theta,\\quad R\\gg b\\end{aligned}',
    },
    {
      title: 'Start from Eq. (4-157)',
      text: 'The far-field condition still leaves only $A_1=-E_0$; this time we must **keep** the $B_0/R$ term.',
      math: 'V=\\frac{B_0}{R}+\\Big(\\frac{B_1}{R^2}-E_0R\\Big)\\cos\\theta+\\sum_{n\\ge2}B_nR^{-(n+1)}P_n(\\cos\\theta)',
    },
    {
      title: 'Apply $V(b,\\theta)=V_0$',
      text: 'The equation must hold for every $\\theta$: the constant parts match, and every $\\cos\\theta$ and $P_n$ coefficient vanishes.',
      math: '\\begin{aligned}&V_0=\\frac{B_0}{b}+\\Big(\\frac{B_1}{b^2}-E_0b\\Big)\\cos\\theta+\\sum_{n\\ge2}\\frac{B_nP_n}{b^{n+1}}\\\\ &\\Rightarrow\\ B_0=bV_0,\\quad B_1=E_0b^3,\\quad B_n=0\\end{aligned}',
    },
    {
      title: 'The potential',
      text: 'The sphere surface is now the equipotential $V=V_0$. Compared with Example 4-10, the equipotentials near the sphere are shifted by the $bV_0/R$ term.',
      math: 'V(R,\\theta)=\\frac{b}{R}V_0-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]R\\cos\\theta,\\ R\\ge b',
      add: ['equip'],
    },
    {
      title: 'The electric field',
      text: '$\\mathbf{E}=-\\nabla V$. The new radial term $bV_0/R^2$ is the field of a point charge; at $R=b$ the field is still normal to the surface.',
      math: '\\begin{aligned}\\mathbf{E}=\\;&\\mathbf{a}_R\\Big\\{\\frac{bV_0}{R^2}+E_0\\Big[1+2\\Big(\\frac{b}{R}\\Big)^3\\Big]\\cos\\theta\\Big\\}\\\\&-\\mathbf{a}_\\theta E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]\\sin\\theta\\end{aligned}',
      hide: ['equip'],
      add: ['normals'],
      focus: ['normals', 'conductor'],
    },
    {
      title: 'Surface charge density',
      text: 'A uniform part (from $V_0$) adds to the $\\cos\\theta$ part of Example 4-10. Its total is $Q=4\\pi\\epsilon_0bV_0$. When $V_0>3E_0b$ the charge is positive everywhere and no field line ends on the sphere.',
      math: '\\rho_s=\\epsilon_0E_R\\big|_{R=b}=\\frac{\\epsilon_0V_0}{b}+3\\epsilon_0E_0\\cos\\theta',
      hide: ['conductor'],
      add: ['rhoSphere', 'probe'],
      view: { position: [1.6, -6.6, 2.8], target: [0, 0, 0] },
    },
    {
      title: 'Superposition',
      extra: true,
      text: 'The solution is that of Example 4-10 (uniform field + dipole) plus the field of a point charge $Q=4\\pi\\epsilon_0bV_0$ at the centre (radial lines shown here).',
      math: 'V=\\underbrace{\\frac{Q}{4\\pi\\epsilon_0R}}_{B_0/R}-E_0R\\cos\\theta+\\frac{E_0b^3\\cos\\theta}{R^2}',
      show: ['axes', 'ghost', 'qLines', 'qLabel'],
      view: 'home',
    },
  ],

  results(p) {
    const E0 = p.E0 * 1e3, b = p.b * 1e-2, V0 = p.v0 * E0 * b, th = (p.th * Math.PI) / 180;
    return [
      { label: 'V_0', value: fmtSI(V0, 'V') },
      { label: 'Q=4\\pi\\epsilon_0bV_0', value: fmtSI(4 * Math.PI * EPS0 * b * V0, 'C') },
      { label: '\\rho_s(\\theta)', value: fmtSI(Math.abs(p.v0 + 3 * Math.cos(th)) < 1e-9 ? 0 : EPS0 * V0 / b + 3 * EPS0 * E0 * Math.cos(th), 'C/m^2') },
      { label: '\\rho_s<0\\ \\text{somewhere?}', value: p.v0 < 3 ? '\\text{yes}' : '\\text{no}\\ (V_0\\ge3E_0b)' },
    ];
  },

  answer: '$$V=\\frac{b}{R}V_0-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]R\\cos\\theta,\\quad R\\ge b$$ $$\\mathbf{E}=\\mathbf{a}_R\\Big\\{\\frac{bV_0}{R^2}+E_0\\Big[1+2\\Big(\\frac{b}{R}\\Big)^3\\Big]\\cos\\theta\\Big\\}-\\mathbf{a}_\\theta E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]\\sin\\theta$$ $$\\rho_s=\\frac{\\epsilon_0V_0}{b}+3\\epsilon_0E_0\\cos\\theta$$',
};
