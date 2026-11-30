// Lecture 4-2 — Poisson's and Laplace's equations.
// Concept scene: a long cylindrical cloud of charge ρ(r) = ρ0 exp(−r²/s²) inside a grounded tube.
// The surface height is V(x, y); a probe circle compares V at a point with its average around it.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { polarSurface } from './_helpers.js';

const RB = 2.4; // radius of the grounded tube

/** V(r) for ρ/ε = exp(−r²/s²) (cylindrical symmetry), V(RB) = 0. Returns {V(r), Er(r), V0}. */
function cloudSolution(s) {
  const Er = (r) => (r < 1e-6 ? 0 : (s * s * (1 - Math.exp(-(r * r) / (s * s)))) / (2 * r));
  const n = 600, h = RB / n, tab = new Float64Array(n + 1);
  // integrate inward from RB: V(r) = ∫_r^RB Er dr
  for (let i = n - 1; i >= 0; i--) {
    const r0 = i * h, r1 = (i + 1) * h;
    tab[i] = tab[i + 1] + (h / 6) * (Er(r0) + 4 * Er((r0 + r1) / 2) + Er(r1));
  }
  const Vr = (r) => {
    if (r >= RB) return 0;
    const u = r / h, i = Math.min(n - 1, Math.floor(u)), t = u - i;
    return tab[i] * (1 - t) + tab[i + 1] * t;
  };
  return { Vr, Er, V0: tab[0] };
}

export default {
  section: '4-2',
  title: "Poisson's and Laplace's Equations",
  statement: `**Chapter 4 — Solution of electrostatic problems.** If the exact charge distribution is not known everywhere, we cannot apply the formulas developed so far.

- **Method of images:** used if the charges at discrete points in space and the potentials of some conducting bodies are given. The conducting bodies must have boundaries of a simple geometry.
- **Boundary-value problems:** when the potentials of all conducting bodies are known and we wish to find the potential and field intensity in the surrounding space as well as the distribution of surface charges on the conducting boundaries.

**4-2.** Combining $\\nabla\\cdot\\mathbf{D}=\\rho$, $\\nabla\\times\\mathbf{E}=0$ (so $\\mathbf{E}=-\\nabla V$) and $\\mathbf{D}=\\epsilon\\mathbf{E}$ gives one second-order equation for $V$: **Poisson’s equation**. Where there is no free charge it becomes **Laplace’s equation**.

Scene: a long cloud of positive charge (glow on the floor) inside a grounded tube; the height of the surface is $V$. The probe circle compares $V$ at a point with its average around the point — move it in and out of the charge.`,
  keyEquations: [
    { tex: '\\nabla\\cdot(\\epsilon\\nabla V)=-\\rho', note: 'any linear, isotropic medium (4-5)' },
    { tex: '\\nabla^2V=-\\frac{\\rho}{\\epsilon}', note: "Poisson's equation, simple medium (4-6)" },
    { tex: '\\frac{\\partial^2V}{\\partial x^2}+\\frac{\\partial^2V}{\\partial y^2}+\\frac{\\partial^2V}{\\partial z^2}=-\\frac{\\rho}{\\epsilon}\\quad(\\mathrm{V/m^2})', note: 'Cartesian (4-7)' },
    { tex: '\\begin{aligned}\\nabla^2V=&\\frac{1}{r}\\frac{\\partial}{\\partial r}\\Big(r\\frac{\\partial V}{\\partial r}\\Big)\\\\&+\\frac{1}{r^2}\\frac{\\partial^2V}{\\partial\\phi^2}+\\frac{\\partial^2V}{\\partial z^2}\\end{aligned}', note: 'cylindrical (4-8)' },
    { tex: '\\begin{aligned}\\nabla^2V=&\\frac{1}{R^2}\\frac{\\partial}{\\partial R}\\Big(R^2\\frac{\\partial V}{\\partial R}\\Big)\\\\&+\\frac{1}{R^2\\sin\\theta}\\frac{\\partial}{\\partial\\theta}\\Big(\\sin\\theta\\frac{\\partial V}{\\partial\\theta}\\Big)\\\\&+\\frac{1}{R^2\\sin^2\\theta}\\frac{\\partial^2V}{\\partial\\phi^2}\\end{aligned}', note: 'spherical (4-9)' },
    { tex: '\\nabla^2V=0', note: "Laplace's equation, where $\\rho=0$ (4-10); then $\\mathbf{E}=-\\nabla V$, $\\rho_s=\\epsilon E_n$" },
  ],
  params: [
    { id: 's', label: 's', min: 0.3, max: 1.0, step: 0.01, value: 0.55, hint: 'width of the charge cloud' },
    { id: 'px', label: 'x_P', min: -2, max: 2, step: 0.01, value: 0.15, hint: 'probe point' },
    { id: 'py', label: 'y_P', min: -2, max: 2, step: 0.01, value: 0.1 },
    { id: 'rc', label: 'r_c', min: 0.1, max: 0.4, step: 0.01, value: 0.25, hint: 'probe circle radius' },
  ],
  camera: { position: [4.6, -4.8, 3.6], target: [0, 0, 0.5] },

  build(k, p) {
    const { Vr, Er, V0 } = cloudSolution(p.s);
    const zs = 1.5 / V0;
    const Vxy = (x, y) => Vr(Math.hypot(x, y));

    const rho = polarSurface(k, (r) => Math.exp(-(r * r) / (p.s * p.s)), { r: [0, RB], n: [60, 72], zScale: 0, z0: 0.002, map: 'heat', range: [0, 1], opacity: 1 });
    const tube = k.group(
      // a short piece of the tube wall (closed solid with thickness), see-through so the floor stays visible
      k.shell({ a: RB, b: RB + 0.06, z0: -0.05, z1: 0.35, n: 160 }, { color: COLORS.conductor, metal: true, opacity: 0.45 }),
      k.line(k.circle([0, 0, 0.003], RB, [0, 0, 1], 160), { color: '#495057', width: 3 }),
      k.label([RB * 0.72, -RB * 0.72, 0.4], '\\text{grounded},\\ V=0', { color: '#333', size: 15 }),
    );
    const cloudLbl = k.label([0, -0.15, 0.05], '\\rho>0', { color: COLORS.pos });
    const surf = polarSurface(k, (r) => Vr(r), { r: [0, RB], n: [70, 96], zScale: zs, map: 'potential', range: [0, V0], opacity: 0.75 }); // see-through: the charge glow on the floor stays visible
    k.legend('potential', [0, 1], 'V/V(0)', { layer: 'surf' });

    // probe: V at P and the circle of radius rc around it, lifted onto the surface
    const P = V(p.px, p.py, 0);
    const vc = Vxy(P.x, P.y);
    const circ = k.curve((t) => [P.x + p.rc * Math.cos(t), P.y + p.rc * Math.sin(t), zs * Vxy(P.x + p.rc * Math.cos(t), P.y + p.rc * Math.sin(t)) + 0.01], 0, 2 * Math.PI, 96);
    const probe = k.group(
      k.line(circ, { color: COLORS.amp, width: 4 }),
      k.sphere([P.x, P.y, zs * vc + 0.01], 0.045, { color: '#111' }),
      k.line([[P.x, P.y, 0], [P.x, P.y, zs * vc]], { color: '#111', width: 1.5, dashed: true, dash: 0.04, gap: 0.04 }),
      k.label([P.x, P.y, zs * vc + 0.05], 'P', { color: '#111', offset: [0, 18] }),
    );

    // E on the floor: radial, outward
    const pts = [];
    for (const r of [0.45, 0.85, 1.3, 1.8]) for (let i = 0; i < 10; i++) { const t = (2 * Math.PI * (i + (r > 1 ? 0.5 : 0))) / 10; pts.push(V(r * Math.cos(t), r * Math.sin(t), zs * Vr(r) + 0.08)); }
    const Efield = k.group(
      k.vectorField((x) => { const r = Math.hypot(x.x, x.y); return V(x.x / r, x.y / r, 0).multiplyScalar(Er(r)); }, pts, { color: COLORS.E, scale: 0.36, mode: 'log' }),
      k.label([-1.5, -1.3, 0.5], '\\mathbf{E}=-\\nabla V', { color: COLORS.E }),
    );

    return { axes: k.axes({ length: [RB + 0.5, RB + 0.5, 2.0], labels: true }), rho, cloudLbl, tube, surf, probe, Efield };
  },

  steps: [
    {
      title: 'The two governing equations',
      text: 'From before, the 2 governing differential equations for electrostatics in any medium are Eqs. (3-98) and (3-5). The second one lets us write $\\mathbf{E}$ as the gradient of a scalar potential.',
      math: '\\nabla\\cdot\\mathbf{D}=\\rho,\\qquad \\nabla\\times\\mathbf{E}=0\\;\\Rightarrow\\;\\mathbf{E}=-\\nabla V',
      show: ['axes', 'rho', 'cloudLbl', 'tube'],
    },
    {
      title: 'Poisson’s equation',
      text: 'In a linear isotropic medium $\\mathbf{D}=\\epsilon\\mathbf{E}$. In a simple medium $\\epsilon$ is also constant and comes out of the divergence. $\\nabla^2$ (“del squared”) is the **Laplace operator** $\\nabla\\cdot(\\nabla V)$, the divergence of the gradient.',
      math: '\\begin{aligned}&\\nabla\\cdot\\epsilon\\mathbf{E}=\\rho\\;\\Rightarrow\\;\\nabla\\cdot(\\epsilon\\nabla V)=-\\rho\\\\ &\\nabla^2V=-\\frac{\\rho}{\\epsilon}\\qquad\\text{(Poisson’s equation)}\\end{aligned}',
      add: ['surf'],
    },
    {
      title: 'In Cartesian coordinates',
      text: 'Write $\\nabla^2V=\\nabla\\cdot\\nabla V$ with $\\nabla=\\mathbf{a}_x\\frac{\\partial}{\\partial x}+\\mathbf{a}_y\\frac{\\partial}{\\partial y}+\\mathbf{a}_z\\frac{\\partial}{\\partial z}$. A second-order partial differential equation that holds at every point:',
      math: '\\frac{\\partial^2V}{\\partial x^2}+\\frac{\\partial^2V}{\\partial y^2}+\\frac{\\partial^2V}{\\partial z^2}=-\\frac{\\rho}{\\epsilon}\\quad(\\mathrm{V/m^2})',
    },
    {
      title: 'In cylindrical and spherical coordinates',
      text: 'The same operator in the other two coordinate systems (Eqs. 4-8, 4-9).',
      math: '\\begin{aligned}\\nabla^2V=\\;&\\frac{1}{r}\\frac{\\partial}{\\partial r}\\Big(r\\frac{\\partial V}{\\partial r}\\Big)+\\frac{1}{r^2}\\frac{\\partial^2V}{\\partial\\phi^2}+\\frac{\\partial^2V}{\\partial z^2}\\\\[6pt] \\nabla^2V=\\;&\\frac{1}{R^2}\\frac{\\partial}{\\partial R}\\Big(R^2\\frac{\\partial V}{\\partial R}\\Big)\\\\&+\\frac{1}{R^2\\sin\\theta}\\frac{\\partial}{\\partial\\theta}\\Big(\\sin\\theta\\frac{\\partial V}{\\partial\\theta}\\Big)\\\\&+\\frac{1}{R^2\\sin^2\\theta}\\frac{\\partial^2V}{\\partial\\phi^2}\\end{aligned}',
    },
    {
      title: 'What $\\nabla^2V$ measures',
      extra: true,
      text: '$\\nabla^2V$ compares $V$ at a point with the average of $V$ around it: in 2-D, $\\nabla^2V\\approx 4(\\bar V-V_P)/r_c^2$. Inside the positive charge $\\nabla^2V<0$, so $V_P$ is **above** its average — the surface is a peak. Compare the live values.',
      math: '\\nabla^2V\\approx\\frac{4\\,(\\bar V_{\\text{circle}}-V_P)}{r_c^2}=-\\frac{\\rho}{\\epsilon}',
      add: ['probe'],
    },
    {
      title: 'Laplace’s equation',
      text: 'At points in a simple medium where there is no free charge, $\\nabla^2V=0$. Laplace’s equation is the governing equation for problems involving a set of conductors, such as capacitors, maintained at different potentials. (Probe: outside the cloud, $x_P\\approx1.5$, $\\bar V=V_P$ — no maximum or minimum of $V$ in a charge-free region.)',
      math: '\\nabla^2V=0',
    },
    {
      title: 'Then $\\mathbf{E}$ and $\\rho_s$',
      text: 'Once $V$ is found from Laplace’s equation, $\\mathbf{E}$ can be found from $\\mathbf{E}=-\\nabla V$ (arrows, down the slope), and the charge distribution on the conductor surfaces from $\\rho_s=\\epsilon E_n$. Here the grounded tube carries the negative induced charge.',
      math: '\\mathbf{E}=-\\nabla V,\\qquad \\rho_s=\\epsilon E_n',
      add: ['Efield'],
      dim: ['probe'],
    },
  ],

  results(p) {
    const { Vr, V0 } = cloudSolution(p.s);
    const Vxy = (x, y) => Vr(Math.hypot(x, y)) / V0;
    const vc = Vxy(p.px, p.py);
    let avg = 0;
    for (let i = 0; i < 256; i++) { const t = (2 * Math.PI * i) / 256; avg += Vxy(p.px + p.rc * Math.cos(t), p.py + p.rc * Math.sin(t)); }
    avg /= 256;
    const lap = (4 * (avg - vc)) / (p.rc * p.rc);
    const rhoP = Math.exp(-(p.px * p.px + p.py * p.py) / (p.s * p.s)) / V0;
    return [
      { label: 'V_P', value: fmt(vc, 4) },
      { label: '\\bar V_{\\text{circle}}', value: fmt(avg, 4) },
      { label: '4(\\bar V-V_P)/r_c^2', value: fmt(lap, 3) },
      { label: '-\\rho/\\epsilon\\ \\text{at }P', value: fmt(-rhoP, 3) },
    ];
  },
};
