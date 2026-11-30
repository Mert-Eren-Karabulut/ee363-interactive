// Lecture 3-9 — Boundary conditions for electrostatic fields.
// Rectangular path abcda → E1t = E2t; pillbox → a_n2·(D1 − D2) = ρs; conductor case; refraction tan α2/tan α1 = ε2/ε1.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { gridPoints, dots } from './_helpers.js';

const W = 2.1, D = 1.2, H = 1.35; // half-width (x), half-depth (y), height of each medium (z)

function fields(p) {
  const a1 = (p.a1 * Math.PI) / 180;
  const r = p.e2 / p.e1;
  const a2 = Math.atan(r * Math.tan(a1));
  const E1 = 1;
  const E2 = E1 * Math.sqrt(Math.sin(a1) ** 2 + (Math.cos(a1) / r) ** 2);
  return { a1, a2, E1, E2 };
}

export default {
  section: '3-9',
  title: 'Boundary Conditions for Electrostatic Fields',
  statement: `How do $\\mathbf{E}$ and $\\mathbf{D}$ change when they cross the interface between two media? Apply the two integral postulates to tiny shapes that straddle the interface and let their height $\\Delta h\\to0$:

- a rectangular path $abcda$ ($\\oint\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0$) for the **tangential** components,
- a pillbox ($\\oint\\mathbf{D}\\cdot d\\mathbf{s}=Q$) for the **normal** components.

Medium 1 is on top, medium 2 below. Change $\\epsilon_{r1}$, $\\epsilon_{r2}$ and the angle $\\alpha_1$ of $\\mathbf{E}_1$ with the sliders.`,
  keyEquations: [
    { tex: 'E_{1t}=E_{2t}', note: 'tangential $\\mathbf{E}$ is continuous (3-118)' },
    { tex: '\\frac{D_{1t}}{\\epsilon_1}=\\frac{D_{2t}}{\\epsilon_2}', note: '(3-119)' },
    { tex: '\\mathbf{a}_{n2}\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)=\\rho_s,\\quad D_{1n}-D_{2n}=\\rho_s', note: '$\\mathbf{a}_{n2}$: outward normal from medium 2 (3-121)' },
    { tex: 'D_{1n}=\\epsilon_1E_{1n}=\\rho_s', note: 'medium 2 a conductor (3-122)' },
    { tex: 'D_{1n}=D_{2n},\\quad \\epsilon_1E_{1n}=\\epsilon_2E_{2n}', note: 'two dielectrics, no free charge (3-123, 3-124)' },
    { tex: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\epsilon_2}{\\epsilon_1}', note: 'refraction of $\\mathbf{E}$ lines (3-129)' },
  ],
  params: [
    { id: 'e1', label: '\\epsilon_{r1}', min: 1, max: 10, step: 0.1, value: 1.5 },
    { id: 'e2', label: '\\epsilon_{r2}', min: 1, max: 10, step: 0.1, value: 4 },
    { id: 'a1', label: '\\alpha_1', min: 0, max: 80, step: 1, value: 35, unit: '^\\circ' },
  ],
  camera: { position: [2.2, -7.2, 2.4], target: [0, 0, 0] },

  build(k, p) {
    const { a1, a2, E1, E2 } = fields(p);
    const op = (e) => 0.06 + 0.035 * e;
    const med1 = k.group(
      k.box([-W, -D, 0], [W, D, H], { color: COLORS.dielectric, opacity: op(p.e1) + 0.06, depthWrite: false, side: 'back' }),
      k.label([-W + 0.45, 0, H - 0.25], '\\text{Medium 1},\\ \\epsilon_1', { color: '#1c7c63' }),
    );
    const med2 = k.group(
      k.box([-W, -D, -H], [W, D, 0], { color: COLORS.dielectric, opacity: op(p.e2) + 0.06, depthWrite: false, side: 'back' }),
      k.label([-W + 0.45, 0, -H + 0.25], '\\text{Medium 2},\\ \\epsilon_2', { color: '#1c7c63' }),
    );
    const iface = k.line([[-W, -D, 0], [W, -D, 0]], { color: '#1c7c63', width: 2.5 });
    const cond = k.group(
      k.box([-W, -D, -H], [W, D, 0], { color: COLORS.conductor, metal: true }),
      k.label([-W + 0.55, -D, -H + 0.25], '\\text{Medium 2: conductor}', { color: '#444' }),
    );

    // E vectors at P (origin), lying in the plane y = 0; E points downward through the interface
    const L = 1.05;
    const e1 = V(Math.sin(a1), 0, -Math.cos(a1)).multiplyScalar(L * E1);
    const e2 = V(Math.sin(a2), 0, -Math.cos(a2)).multiplyScalar(L * E2);
    const P = V(0, 0, 0);
    const dash = { width: 2.5, dashed: true, dash: 0.06, gap: 0.04 };
    const vecs = k.group(
      k.arrow(P.clone().sub(e1), e1, { color: COLORS.E, head: 0.18, glow: true }),
      k.arrow(P, e2, { color: COLORS.E, head: 0.18, glow: true }),
      k.label(P.clone().sub(e1).add(V(-0.12, 0, 0.12)), '\\mathbf{E}_1', { color: COLORS.E }),
      k.label(P.clone().add(e2).add(V(0.16, 0, -0.1)), '\\mathbf{E}_2', { color: COLORS.E }),
      k.sphere(P, 0.04, { color: '#222' }),
    );
    // tangential components (along x), drawn on the interface
    const tang = k.group(
      k.line([P.clone().sub(e1), P.clone().sub(e1).setZ(0)], { color: '#666', ...dash, width: 1.5 }),
      k.line([P.clone().add(e2), P.clone().add(e2).setZ(0)], { color: '#666', ...dash, width: 1.5 }),
      k.arrow([-e1.x, 0, 0.03], [e1.x, 0, 0], { color: COLORS.amp, head: 0.1, shaft: 0.02 }),
      k.arrow([0, 0, -0.03], [e2.x, 0, 0], { color: COLORS.amp, head: 0.1, shaft: 0.02 }),
      k.label([-e1.x / 2, 0, 0.16], 'E_{1t}', { color: COLORS.amp }),
      k.label([e2.x / 2, 0, -0.17], 'E_{2t}', { color: COLORS.amp }),
    );
    // normal components (along z)
    const norm = k.group(
      k.arrow(P.clone().sub(e1).setX(-0.35 - 0.02), V(0, 0, e1.z), { color: COLORS.D, head: 0.1, shaft: 0.02 }),
      k.arrow(V(-0.37, 0, 0), V(0, 0, e2.z), { color: COLORS.D, head: 0.1, shaft: 0.02 }),
      k.label([-0.6, 0, -e1.z / 2], 'E_{1n}', { color: COLORS.D }),
      k.label([-0.6, 0, e2.z / 2], 'E_{2n}', { color: COLORS.D }),
    );
    const arcs = k.group(
      k.line([[0, 0, 0.9], [0, 0, -0.9]], { color: COLORS.normal, width: 1.5, dashed: true, dash: 0.05, gap: 0.05 }),
      k.angleArc(P, [0, 0, 1], e1.clone().negate(), 0.5, '\\alpha_1', { color: COLORS.E }),
      k.angleArc(P, [0, 0, -1], e2, 0.5, '\\alpha_2', { color: COLORS.E }),
    );

    // rectangular path abcda (x from xa to xb, height ±hh), traversed a→b in medium 1
    const xa = -1.75, xb = -0.95, hh = 0.22;
    const pa = [xa, 0, hh], pb = [xb, 0, hh], pc = [xb, 0, -hh], pd = [xa, 0, -hh];
    const pth = { color: COLORS.amp, width: 4 };
    const path = k.group(
      k.line([pa, pb, pc, pd, pa], pth),
      k.arrow([xa + 0.15, 0, hh], [0.45, 0, 0], { color: COLORS.amp, head: 0.12, shaft: 0.018 }),
      k.arrow([xb - 0.15, 0, -hh], [-0.45, 0, 0], { color: COLORS.amp, head: 0.12, shaft: 0.018 }),
      k.label([xa - 0.12, 0, hh + 0.1], 'a', { color: COLORS.amp, bg: 'none' }),
      k.label([xb + 0.12, 0, hh + 0.1], 'b', { color: COLORS.amp, bg: 'none' }),
      k.label([xb + 0.12, 0, -hh - 0.1], 'c', { color: COLORS.amp, bg: 'none' }),
      k.label([xa - 0.12, 0, -hh - 0.1], 'd', { color: COLORS.amp, bg: 'none' }),
      k.label([(xa + xb) / 2, 0, hh + 0.2], '\\Delta w', { color: COLORS.amp, size: 15 }),
      k.label([xa - 0.35, 0, 0], '\\Delta h', { color: COLORS.amp, size: 15 }),
    );

    // pillbox centred at x = xp
    const xp = 1.35, rp = 0.38, hp = 0.2;
    const pill = k.group(
      k.cylinder([xp, 0, -hp], [xp, 0, hp], rp, { color: COLORS.gauss, opacity: 0.35 }),
      k.line(k.circle([xp, 0, hp], rp), { color: COLORS.gauss, width: 2.5 }),
      k.line(k.circle([xp, 0, -hp], rp), { color: COLORS.gauss, width: 2.5 }),
      k.arrow([xp + 0.26, 0, hp], [0, 0, 0.42], { color: COLORS.normal, head: 0.09, shaft: 0.012 }),
      k.label([xp + 0.26, 0, hp + 0.42], '\\mathbf{a}_{n2}', { color: COLORS.normal, offset: [22, 0] }),
      k.arrow([xp + 0.26, 0, -hp], [0, 0, -0.42], { color: COLORS.normal, head: 0.09, shaft: 0.012 }),
      k.label([xp + 0.26, 0, -hp - 0.42], '\\mathbf{a}_{n1}', { color: COLORS.normal, offset: [22, 0] }),
      k.arrow([xp - 0.16, 0, hp + 0.75], [0, 0, -0.7], { color: COLORS.D, head: 0.12 }),
      k.label([xp - 0.16, 0, hp + 0.75], '\\mathbf{D}_1', { color: COLORS.D, offset: [-24, 0] }),
      k.arrow([xp - 0.16, 0, -hp], [0, 0, -0.5], { color: COLORS.D, head: 0.12 }),
      k.label([xp - 0.16, 0, -hp - 0.5], '\\mathbf{D}_2', { color: COLORS.D, offset: [-24, 0] }),
      k.label([xp + rp + 0.32, 0, 0.12], '\\Delta S', { color: COLORS.gauss, size: 15 }),
    );
    const rho = k.group(
      dots(gridPoints([-W + 0.15, -D + 0.15, 0.01], [2 * W - 0.3, 0, 0], [0, 2 * D - 0.3, 0], 14, 7), { r: 0.03, color: COLORS.pos, opacity: 0.8 }),
      k.label([W - 0.3, -D, 0.15], '\\rho_s', { color: COLORS.pos }),
    );
    // conductor case: E normal to the surface, ρs on it
    const condE = k.group(
      k.vectorField(() => V(0, 0, 1), gridPoints([-W + 0.4, 0, 0.03], [2 * W - 0.8, 0, 0], [0, 0, 0], 7, 1), { color: COLORS.E, scale: 0.75, mode: 'unit' }),
      k.label([0.3, 0, 1.08], '\\mathbf{E}_1=\\mathbf{a}_{n2}\\frac{\\rho_s}{\\epsilon_1}', { color: COLORS.E }),
    );

    // refracted field lines through points on the interface
    const lines = [];
    for (let x0 = -1.8; x0 <= 1.81; x0 += 0.45) {
      const up = V(-Math.sin(a1), 0, Math.cos(a1));
      const tUp = Math.min(H / up.z, up.x < 0 ? (x0 + W) / -up.x : 99);
      const dn = V(Math.sin(a2), 0, -Math.cos(a2));
      const tDn = Math.min(H / -dn.z, dn.x > 1e-6 ? (W - x0) / dn.x : 99);
      const y = 0.5;
      const pi = V(x0, y, 0);
      lines.push(k.line([pi.clone().addScaledVector(up, tUp), pi], { color: COLORS.E, width: 2.2, opacity: 0.75 }));
      lines.push(k.line([pi, pi.clone().addScaledVector(dn, tDn)], { color: COLORS.E, width: 2.2, opacity: 0.75 }));
    }
    const refr = k.group(...lines);

    return {
      axes: k.axes({ length: 0.6, origin: [W - 0.2, D - 0.2, 0.02], labels: true }),
      med1, med2, iface, cond, vecs, tang, norm, arcs, path, pill, rho, condE, refr,
    };
  },

  steps: [
    {
      title: 'An interface between two media',
      text: 'Medium 1 ($\\epsilon_1$) on top, medium 2 ($\\epsilon_2$) below. The shading is darker for larger permittivity.',
      show: ['axes', 'med1', 'med2', 'iface'],
    },
    {
      title: 'Tangential components: path $abcda$',
      text: 'Sides $ab$ (in medium 1) and $cd$ (in medium 2) are parallel to the interface, length $\\Delta w$. Let $bc=da=\\Delta h\\to0$:',
      math: '\\begin{aligned}\\oint_{abcda}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}&=E_{1t}\\Delta w-E_{2t}\\Delta w=0\\\\ E_{1t}&=E_{2t}\\end{aligned}',
      add: ['path', 'vecs', 'tang'],
      view: { position: [-0.6, -6.4, 0.6], target: [-0.6, 0, 0] },
    },
    {
      title: 'Normal components: pillbox',
      text: 'Top face in medium 1, bottom face in medium 2, area $\\Delta S$, height $\\Delta h\\to0$. $\\mathbf{a}_{n1}$, $\\mathbf{a}_{n2}=-\\mathbf{a}_{n1}$ are outward normals from media 1 and 2.',
      math: '\\begin{aligned}\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}&=(\\mathbf{D}_1\\cdot\\mathbf{a}_{n2}+\\mathbf{D}_2\\cdot\\mathbf{a}_{n1})\\Delta S\\\\&=\\mathbf{a}_{n2}\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)\\Delta S=\\rho_s\\Delta S\\\\ D_{1n}-D_{2n}&=\\rho_s\\end{aligned}',
      show: ['axes', 'med1', 'med2', 'iface', 'pill', 'rho'],
      view: { position: [3.0, -5.6, 1.9], target: [1.0, 0, 0] },
    },
    {
      title: 'If medium 2 is a conductor',
      text: 'Inside the conductor $\\mathbf{D}_2=0$, so $E_{1t}=0$ and the field leaves the surface normally, with strength set by the surface charge.',
      math: 'D_{1n}=\\epsilon_1E_{1n}=\\rho_s',
      show: ['axes', 'med1', 'cond', 'iface', 'rho', 'condE'],
      view: 'home',
    },
    {
      title: 'Two dielectrics, no free charge',
      text: 'With $\\rho_s=0$ the normal $\\mathbf{D}$ is continuous; since $\\epsilon_2>\\epsilon_1$ here, $E_{2n}$ is smaller than $E_{1n}$ while $E_{2t}=E_{1t}$.',
      math: 'D_{1n}=D_{2n}\\quad\\Rightarrow\\quad\\epsilon_1E_{1n}=\\epsilon_2E_{2n}',
      show: ['axes', 'med1', 'med2', 'iface', 'vecs', 'tang', 'norm'],
      view: { position: [0, -6.6, 0.5], target: [0, 0, 0] },
    },
    {
      title: 'Refraction of the field lines',
      text: 'Divide $E_2\\sin\\alpha_2=E_1\\sin\\alpha_1$ by $\\epsilon_2E_2\\cos\\alpha_2=\\epsilon_1E_1\\cos\\alpha_1$. Lines bend away from the normal in the medium with the larger permittivity. Try the sliders.',
      math: '\\begin{aligned}\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}&=\\frac{\\epsilon_2}{\\epsilon_1}\\\\ E_2&=E_1\\Big[\\sin^2\\alpha_1+\\Big(\\frac{\\epsilon_1}{\\epsilon_2}\\cos\\alpha_1\\Big)^2\\Big]^{1/2}\\end{aligned}',
      show: ['axes', 'med1', 'med2', 'iface', 'vecs', 'arcs', 'refr'],
      view: { position: [0.6, -7.2, 1.2], target: [0, 0, 0] },
    },
  ],

  results(p) {
    const { a2, E2 } = fields(p);
    return [
      { label: '\\alpha_2', value: `${((a2 * 180) / Math.PI).toFixed(1)}^\\circ` },
      { label: 'E_2/E_1', value: E2.toFixed(3) },
      { label: 'D_2/D_1', value: ((E2 * p.e2) / p.e1).toFixed(3) },
    ];
  },
};
