// Example 3-7 (Cheng) — E field of a spherical cloud of electrons, ρ = −ρo for R ≤ b, by Gauss's law.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { dots, rng, spherePoints, plot2D, cutSphere } from './_helpers.js';

const B = 0.85; // cloud radius b (drawn)
const ER = (R) => (R <= B ? -R / B : -(B * B) / (R * R)); // E_R in units of ρo b/(3ε0)
const PO = [1.75, 0, -0.95]; // origin of the E_R(R) graph

export default {
  id: '3-7',
  section: '3-4',
  title: 'Spherical cloud of electrons',
  source: 'book',
  statement: `Determine the $\\mathbf{E}$ field caused by a spherical cloud of electrons with a volume charge density $\\rho=-\\rho_o$ for $0\\le R\\le b$ (both $\\rho_o$ and $b$ are positive) and $\\rho=0$ for $R>b$.

Move the Gaussian surface with the slider in the last step.`,

  params: [
    { id: 'R', label: 'R/b', min: 0.1, max: 2.4, step: 0.01, value: 1.6, hint: 'radius of the Gaussian surface' },
  ],
  camera: { position: [1.4, -6.6, 0.9], target: [1.05, 0, 0] },

  build(k, p) {
    const r = rng(11);
    const pts = [];
    while (pts.length < 260) {
      const q = V(2 * r() - 1, 2 * r() - 1, 2 * r() - 1);
      if (q.length() <= 1) pts.push(q.multiplyScalar(B * 0.98));
    }
    const cloud = k.group(
      dots(pts, { r: 0.022, color: COLORS.neg, opacity: 0.85 }),
      k.sphere([0, 0, 0], B, { color: COLORS.neg, opacity: 0.1, depthWrite: false }),
      k.line(k.circle([0, 0, 0], B, [0, 1, 0], 100), { color: COLORS.neg, width: 2, dashed: true, dash: 0.06, gap: 0.04 }),
      k.label([-B * 0.6, 0, B + 0.15], '\\rho=-\\rho_o', { color: COLORS.neg }),
      k.dimension([0, 0, 0], [B * Math.cos(-2.4), 0, B * Math.sin(-2.4)], 'b', { color: '#444' }),
    );
    const gauss = (Rr, name) => {
      const n = Math.round(14 + 14 * Math.min(1.5, Rr / B));
      return k.group(
        cutSphere(k, Rr, { color: COLORS.gauss, opacity: 0.2, depthWrite: false }, { phi0: 0, phiLen: Math.PI }),
        k.line(k.circle([0, 0, 0], Rr, [0, 1, 0], 120), { color: COLORS.gauss, width: 2.5 }),
        k.vectorField((x) => x.clone().normalize().negate(), spherePoints(n, Rr, [0, 0, 0], (q) => q.y > -0.2), { color: COLORS.E, scale: 0.12 + 0.35 * Math.abs(ER(Rr)), thickness: 0.42, mode: 'unit' }),
        k.label([Rr * 0.72, 0, Rr * 0.72], name, { color: COLORS.gauss, offset: [12, 10] }),
      );
    };
    const Si = gauss(0.6 * B, 'S_i');
    const So = gauss(1.6 * B, 'S_o');
    const Sr = gauss(p.R * B, 'S');

    const plot = plot2D(k, {
      origin: PO, ex: [1, 0, 0], ey: [0, 0, 1], sx: 0.85, sy: 0.9,
      xRange: [0, 2.6], yRange: [-1.15, 0.25],
      xLabel: 'R', yLabel: 'E_R', yLabelColor: COLORS.E,
      xTicks: [{ x: 1, tex: 'b', below: false }],
      yTicks: [{ y: -1, tex: '-\\frac{\\rho_ob}{3\\epsilon_0}', color: COLORS.E }],
      curves: [{ fn: (x) => ER(x * B), x0: 0, x1: 2.6, color: COLORS.E, width: 3.5, n: 200 }],
    });
    const P2 = plot.userData.P;
    plot.add(k.line([P2(1, 0), P2(1, -1)], { color: '#999', width: 1.2, dashed: true, dash: 0.04, gap: 0.04 }));
    const marker = k.group(k.sphere(P2(p.R, ER(p.R * B)), 0.05, { color: COLORS.gauss }));
    return { cloud, Si, So, Sr, plot, marker };
  },

  steps: [
    {
      title: 'A uniform cloud of negative charge',
      text: 'The source has spherical symmetry, so the proper Gaussian surfaces are concentric spheres. We need $\\mathbf{E}$ in two regions.',
      show: ['cloud'],
      view: { position: [0.3, -5.0, 0.8], target: [0, 0, 0] },
    },
    {
      title: 'Spherical symmetry',
      text: 'On a sphere of radius $R$, $\\mathbf{E}$ is radial with constant magnitude and $d\\mathbf{s}=\\mathbf{a}_Rds$:',
      math: '\\mathbf{E}=\\mathbf{a}_RE_R,\\qquad\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=E_R\\,4\\pi R^2',
    },
    {
      title: '(a) Inside the cloud, $0\\le R\\le b$',
      text: 'Surface $S_i$ encloses only part of the cloud. $\\mathbf{E}$ points toward the centre and grows linearly with $R$.',
      math: '\\begin{aligned}Q&=\\int_V\\rho\\,dv=-\\rho_o\\frac{4\\pi}{3}R^3\\\\ \\mathbf{E}&=-\\mathbf{a}_R\\frac{\\rho_o}{3\\epsilon_0}R\\end{aligned}',
      add: ['Si'],
      style: { cloud: { opacity: 0.3 } },
    },
    {
      title: '(b) Outside, $R\\ge b$',
      text: 'Surface $S_o$ encloses the whole cloud. Outside, the field is the same as if all the charge were a point charge at the centre — true for any spherically symmetric $\\rho(R)$.',
      math: '\\begin{aligned}Q&=-\\rho_o\\frac{4\\pi}{3}b^3\\\\ \\mathbf{E}&=-\\mathbf{a}_R\\frac{\\rho_ob^3}{3\\epsilon_0R^2}\\end{aligned}',
      hide: ['Si'],
      add: ['So'],
      style: { cloud: { opacity: 0.55 } },
    },
    {
      title: '$E_R$ versus $R$',
      text: 'Linear inside, $1/R^2$ outside, continuous at $R=b$ (Fig. 3-10). Move the Gaussian surface with the slider.',
      show: ['cloud', 'Sr', 'plot', 'marker'],
      view: 'home',
    },
  ],

  results(p) {
    return [
      { label: 'E_R\\ \\ [\\rho_ob/3\\epsilon_0]', value: ER(p.R * B).toFixed(3) },
      { label: 'Q_{\\text{enc}}/Q_{\\text{total}}', value: Math.min(1, p.R ** 3).toFixed(3) },
    ];
  },

  answer: '$$\\mathbf{E}=\\begin{cases}-\\mathbf{a}_R\\dfrac{\\rho_o}{3\\epsilon_0}R, & 0\\le R\\le b\\\\[8pt] -\\mathbf{a}_R\\dfrac{\\rho_ob^3}{3\\epsilon_0R^2}, & R\\ge b\\end{cases}$$ Using Gauss\'s law takes a few lines; a direct triple integration of Coulomb\'s law would be hopelessly involved.',
};
