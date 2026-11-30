// Example 4-10 (Cheng) — uncharged conducting sphere in a uniform electric field.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, EPS0 } from '../../engine/math.js';
import { L, sphereModel, streamLines, farLevels, equipotentials, chargedSphere, surfaceArrows, thetaProbe } from './_sphere.js';
import { axesXZ } from './_helpers.js';

const EQ = [-2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5];

export default {
  id: '4-10',
  section: '4-7',
  title: 'Uncharged conducting sphere in a uniform field',
  source: 'slides',
  bookPage: 190,
  statement: `An uncharged conducting sphere of radius $b$ is placed in an initially uniform electric field $\\mathbf{E}_0=\\mathbf{a}_zE_0$. Determine

- (a) the potential distribution $V(R,\\theta)$, and
- (b) the electric field intensity $\\mathbf{E}(R,\\theta)$

after the introduction of the sphere, and (c) the induced surface charge density $\\rho_s(\\theta)$.`,

  params: [
    { id: 'E0', label: 'E_0', min: 0.1, max: 3, step: 0.05, value: 1, unit: '\\text{kV/m}' },
    { id: 'b', label: 'b', min: 1, max: 20, step: 0.5, value: 5, unit: '\\text{cm}' },
    { id: 'th', label: '\\theta', min: 0, max: 180, step: 1, value: 45, unit: '^\\circ', hint: 'probe point on the sphere' },
  ],
  camera: { position: [0.6, -8.6, 1.2], target: [0, 0, 0] },

  build(k, p) {
    const total = sphereModel(0);
    const unif = sphereModel(0, { uniform: true, dipole: false, charge: false });
    const dip = sphereModel(0, { uniform: false, dipole: true, charge: false });

    const conductor = k.sphere([0, 0, 0], 1, { color: COLORS.conductor, metal: true, segments: 64 });
    const { mesh: rhoSphere, range } = chargedSphere(k, 0);
    k.legend('diverging', range, '\\rho_s/\\epsilon_0E_0', { layer: 'rhoSphere' });

    // before: uniform field and planar equipotentials V = −E0 z
    const before = k.group(
      k.group(...[-2.4, -1.8, -1.2, -0.6, 0.6, 1.2, 1.8, 2.4].map((x) => k.fieldLines(() => V(0, 0, 1), [[x, 0, -L]], { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.05, maxSteps: 200, bounds: [[-L, -1, -L], [L, 1, L]], arrows: 2 }))),
      k.fieldLines(() => V(0, 0, 1), [[0, 0, -L]], { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.05, maxSteps: 200, bounds: [[-L, -1, -L], [L, 1, L]], arrows: 2 }),
      ...[-2, -1, 0, 1, 2].map((z) => k.line([[-L, 0, z], [L, 0, z]], { color: COLORS.equip, width: 1.8 })),
      k.label([L - 0.3, 0, L - 0.25], '\\mathbf{E}_0=\\mathbf{a}_zE_0', { color: COLORS.E }),
      k.label([-L + 0.55, 0, 1.5], 'V=-E_0z', { color: COLORS.equip, size: 15 }),
    );

    const lines = streamLines(k, total, farLevels(0));
    const equip = equipotentials(k, total, EQ);
    const eqLabels = k.group(
      k.label([-L + 0.35, 0, 2.05], 'V<0', { color: COLORS.equip, size: 15 }),
      k.label([-L + 0.35, 0, -2.05], 'V>0', { color: COLORS.equip, size: 15 }),
      k.label([1.35, 0, 0.12], 'V=0', { color: COLORS.equip, size: 15 }),
    );

    const dipLines = streamLines(k, dip, [1 / 1.25, 1 / 1.6, 1 / 2.1, 1 / 2.8, 1 / 3.8], { axis: false, color: COLORS.P });
    const pArrow = k.group(
      k.arrow([0, 0, -0.55], [0, 0, 1.1], { color: COLORS.P, head: 0.22, shaft: 0.05 }),
      k.label([0.3, 0, 0.6], '\\mathbf{p}=\\mathbf{a}_z4\\pi\\epsilon_0b^3E_0', { color: COLORS.P, offset: [70, 0] }),
    );

    const thr = (p.th * Math.PI) / 180;
    const probe = thetaProbe(k, p.th, 1, `\\rho_s=${(3 * Math.cos(thr)).toFixed(2)}\\,\\epsilon_0E_0`);

    return {
      axes: axesXZ(k, { lx: L + 0.2, lz: L + 0.2 }),
      before,
      conductor,
      ghost: k.sphere([0, 0, 0], 1, { color: COLORS.conductor, opacity: 0.3, segments: 48 }),
      rhoSphere,
      lines,
      equip, eqLabels,
      normals: surfaceArrows(k, total),
      dipLines, pArrow,
      probe,
      bLabel: k.group(
        k.line([[0, -1.08, 0], [Math.cos(-0.6), -1.08, Math.sin(-0.6)]], { color: '#f1f3f5', width: 2.5 }),
        k.label([0.5 * Math.cos(-0.6), -1.08, 0.5 * Math.sin(-0.6)], 'b', { color: '#111', offset: [0, 14] }),
      ),
    };
  },

  steps: [
    {
      title: 'The initially uniform field',
      text: 'Before the sphere is introduced, $\\mathbf{E}_0=\\mathbf{a}_zE_0$ everywhere. Its equipotentials are the planes $V=-E_0z$ (purple). We look at the $xz$-plane; the problem is symmetric about the $z$-axis.',
      show: ['axes', 'before'],
      view: 'home',
    },
    {
      title: 'Introduce the conducting sphere',
      text: 'Charges separate on the sphere until its surface is an equipotential. Outside the sphere the field lines bend and meet the surface **normally**; far away the field is still $\\mathbf{E}_0$.',
      show: ['axes', 'conductor', 'lines', 'bLabel'],
    },
    {
      title: 'Boundary conditions',
      text: 'Choose $V=0$ in the equatorial plane $\\theta=\\pi/2$; the sphere surface is then at $V=0$. Far from the sphere the original potential is undisturbed.',
      math: '\\begin{aligned}&V(b,\\theta)=0 &&(4\\text{-}155a)\\\\ &V(R,\\theta)=-E_0z=-E_0R\\cos\\theta,\\ R\\gg b &&(4\\text{-}155b)\\end{aligned}',
      add: ['equip', 'eqLabels'],
    },
    {
      title: 'General solution with no $\\phi$-variation',
      text: 'Superpose the solutions (4-154). By (4-155b) all $A_n$ vanish except $A_1=-E_0$.',
      math: '\\begin{aligned}V&=\\sum_{n=0}^{\\infty}\\big[A_nR^n+B_nR^{-(n+1)}\\big]P_n(\\cos\\theta)\\\\ &=\\frac{B_0}{R}+\\Big(\\frac{B_1}{R^2}-E_0R\\Big)\\cos\\theta+\\sum_{n\\ge2}\\frac{B_nP_n}{R^{n+1}}\\end{aligned}',
    },
    {
      title: 'Uncharged sphere, then $V(b,\\theta)=0$',
      text: 'Since we have an uncharged sphere, $B_0=0$ ($B_0/R$ would be the potential of a charged sphere). At $R=b$ the remaining sum must vanish for **every** $\\theta$, so each coefficient vanishes.',
      math: '\\begin{aligned}V(b,\\theta)=\\;&\\underbrace{\\Big(\\frac{B_1}{b^2}-E_0b\\Big)\\cos\\theta}_{=0}\\\\&+\\underbrace{\\sum_{n=2}^{\\infty}B_nb^{-(n+1)}P_n(\\cos\\theta)}_{=0}=0\\\\ \\Rightarrow\\;&\\boxed{B_n=0,\\ n\\ge2},\\quad \\boxed{B_1=E_0b^3}\\end{aligned}',
    },
    {
      title: '(a) The potential',
      text: 'The equipotentials (purple) wrap around the sphere; the $V=0$ surface is the sphere together with the plane $z=0$.',
      math: 'V(R,\\theta)=-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]R\\cos\\theta,\\quad R\\ge b',
    },
    {
      title: '(b) The electric field',
      text: '$\\mathbf{E}=-\\nabla V=\\mathbf{a}_RE_R+\\mathbf{a}_\\theta E_\\theta$. At $R=b$, $E_\\theta=0$: the field is normal to the conductor (arrows). $|\\mathbf{E}|$ reaches $3E_0$ at the poles.',
      math: '\\begin{aligned}E_R&=E_0\\Big[1+2\\Big(\\frac{b}{R}\\Big)^3\\Big]\\cos\\theta\\\\ E_\\theta&=-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]\\sin\\theta\\end{aligned}',
      hide: ['equip', 'eqLabels', 'bLabel'],
      add: ['normals'],
      // the short arrows at the surface are the point of this step: fade the field lines
      focus: ['normals', 'conductor'],
    },
    {
      title: '(c) Induced surface charge',
      text: '$\\rho_s=\\epsilon_0E_R|_{R=b}$: positive on the upper hemisphere (red), negative below (blue), zero on the equator. Lines start on $+$ charge and end on $-$ charge. Move the probe angle $\\theta$.',
      math: '\\rho_s(\\theta)=\\epsilon_0E_R\\big|_{R=b}=3\\epsilon_0E_0\\cos\\theta',
      hide: ['conductor'],
      add: ['rhoSphere', 'probe'],
      view: { position: [1.6, -6.6, 2.8], target: [0, 0, 0] },
    },
    {
      title: 'Uniform field + dipole',
      extra: true,
      text: 'The second term of $V$ is the potential of an electric dipole at the centre (compare Eq. 3-53). Its moment is $\\mathbf{p}=\\mathbf{a}_z4\\pi\\epsilon_0b^3E_0$. The total field outside is $\\mathbf{E}_0$ plus this dipole field (crimson lines).',
      math: 'V=\\underbrace{-E_0R\\cos\\theta}_{\\text{uniform}}+\\underbrace{\\frac{E_0b^3\\cos\\theta}{R^2}}_{\\text{dipole}}',
      show: ['axes', 'ghost', 'dipLines', 'pArrow'],
      view: 'home',
    },
  ],

  results(p) {
    const E0 = p.E0 * 1e3, b = p.b * 1e-2, th = (p.th * Math.PI) / 180;
    return [
      { label: '\\rho_s(\\theta)=3\\epsilon_0E_0\\cos\\theta', value: fmtSI(3 * EPS0 * E0 * Math.cos(th), 'C/m^2') },
      { label: '\\rho_{s,\\max}=3\\epsilon_0E_0', value: fmtSI(3 * EPS0 * E0, 'C/m^2') },
      { label: '|\\mathbf{E}|_{\\max}=3E_0', value: fmtSI(3 * E0, 'V/m') },
      { label: 'p=4\\pi\\epsilon_0b^3E_0', value: fmtSI(4 * Math.PI * EPS0 * b ** 3 * E0, 'C\\cdot m') },
    ];
  },

  answer: '$$V=-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]R\\cos\\theta,\\quad E_R=E_0\\Big[1+2\\Big(\\frac{b}{R}\\Big)^3\\Big]\\cos\\theta,\\quad E_\\theta=-E_0\\Big[1-\\Big(\\frac{b}{R}\\Big)^3\\Big]\\sin\\theta$$ for $R\\ge b$, and $\\rho_s=3\\epsilon_0E_0\\cos\\theta$.',
};
