// Lecture 6-6.1 — Equivalent magnetization charge densities.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { magnetizedCylinder } from './_a-helpers.js';

const B0 = 0.45; // radius of the magnet

export default {
  section: '6-6.1',
  title: 'Equivalent Magnetization Charge Densities',
  statement: `In a current-free region $\\mathbf{B}=-\\mu_0\\nabla V_m$. A volume element $dv'$ of magnetized material is a dipole $\\mathbf{M}\\,dv'$, so its scalar potential has the same form as that of a polarized dielectric (Section 3-7).

For field calculations a magnetized body can therefore be replaced by **fictitious magnetization charges**: a surface density $\\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_n$ and a volume density $\\rho_m=-\\nabla\\cdot\\mathbf{M}$. Change the length $L$ of the bar magnet with the slider.`,
  keyEquations: [
    { tex: "\\begin{gathered}V_m=\\frac1{4\\pi}\\oint_{S'}\\frac{\\mathbf{M}\\cdot\\mathbf{a}_n'}{R}ds' \\\\[4pt] +\\frac1{4\\pi}\\int_{V'}\\frac{-(\\nabla'\\cdot\\mathbf{M})}{R}dv'\\end{gathered}", note: '$\\mathbf{a}_n\'$: outward normal to $ds\'$ of the magnetized body; compare Eq. (3-87)' },
    { tex: '\\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_n\\quad(\\mathrm{A/m})', note: 'magnetization surface charge density' },
    { tex: '\\rho_m=-\\nabla\\cdot\\mathbf{M}\\quad(\\mathrm{A/m^2})', note: 'magnetization volume charge density' },
  ],
  params: [
    { id: 'L', label: 'L', min: 0.4, max: 2.6, step: 0.01, value: 1.6, hint: 'length of the magnet (radius b = 0.45)' },
  ],
  camera: { position: [0.4, -5.8, 1.0], target: [0, 0, 0] },

  build(k, p) {
    const b = B0, L = p.L, h = L / 2;
    const { B, H } = magnetizedCylinder(b, L, 0);
    // solid magnet cut open along the plane y = 0.03 (the half facing the camera is removed, filled
    // cut face; the removed half drawn as a faint ghost): M, H and B in the xz-plane are seen inside
    const YC = 0.03;
    const keepBack = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -YC)];  // keeps y ≥ YC
    const keepFront = [new THREE.Plane(new THREE.Vector3(0, -1, 0), YC)]; // keeps y ≤ YC
    const ghost = k.cylinder([0, 0, -h], [0, 0, h], b, { color: '#b197fc', opacity: 0.16, segments: 64 });
    ghost.material.clippingPlanes = keepFront;
    const body = k.group(
      k.section(k.cylinder([0, 0, -h], [0, 0, h], b, { color: '#b197fc', segments: 64 }), { remove: [{ normal: [0, -1, 0], point: [0, YC, 0] }], cap: '#d0bfff' }),
      ghost,
      k.line(k.circle([0, 0, h], b), { color: COLORS.M, width: 2 }),
      k.line(k.circle([0, 0, -h], b), { color: COLORS.M, width: 2 }),
    );
    body.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    const M = k.group(
      k.vectorField(() => V(0, 0, 1), [[-0.22, 0, -h * 0.55], [0.22, 0, -h * 0.55], [0, 0, -h * 0.55]].map((q) => V(...q)), { color: COLORS.M, scale: Math.min(1.1 * h, 0.9), mode: 'unit' }),
      k.label([-b - 0.6, 0, 0], '\\mathbf{M}=\\mathbf{a}_zM_0', { color: COLORS.M }),
    );
    // equivalent surface charges
    const sgn = (z, s) => {
      const g = k.group(k.disk([0, 0, z], b, [0, 0, 1], { color: s > 0 ? COLORS.pos : COLORS.neg, opacity: 0.8 }));
      for (const x of [-0.25, 0, 0.25]) g.add(k.label([x, 0, z + 0.04 * s], s > 0 ? '+' : '−', { plain: true, bg: 'none', color: s > 0 ? COLORS.pos : COLORS.neg, size: 20 }));
      return g;
    };
    const charges = k.group(
      sgn(h + 0.005, 1), sgn(-h - 0.005, -1),
      k.label([b + 1.05, 0, h + 0.12], '\\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_z=+M_0', { color: COLORS.pos }),
      k.label([b + 1.15, 0, -h - 0.12], '\\rho_{ms}=\\mathbf{M}\\cdot(-\\mathbf{a}_z)=-M_0', { color: COLORS.neg }),
      k.label([b + 0.9, 0, 0.08], '\\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_r=0', { color: '#555' }),
      k.label([0, 0, 0.12], '\\rho_m=0', { color: '#555', size: 15 }),
    );
    // H lines: start on +ρms (top face), end on −ρms (bottom face)
    const onBottom = (x) => Math.hypot(x.x, x.y) < b && Math.abs(x.z + h) < 0.02;
    const seedsOut = [0.25, 0.55, 0.85].flatMap((f) => [[f * b, 0, h + 0.015], [-f * b, 0, h + 0.015]]);
    const seedsIn = [0.0, 0.5].flatMap((f) => (f ? [[f * b, 0, h - 0.015], [-f * b, 0, h - 0.015]] : [[0, 0, h - 0.015]]));
    const bounds = [[-3.4, -0.2, -2.6], [3.4, 0.2, 2.6]];
    const Hl = k.group(
      k.fieldLines(H, seedsOut, { color: COLORS.H, width: 2.6, arrows: 3, step: 0.02, maxSteps: 1500, direction: 'forward', stop: onBottom, bounds }),
      k.fieldLines(H, seedsIn, { color: COLORS.H, width: 2.6, arrows: 1, step: 0.01, maxSteps: 800, direction: 'forward', stop: onBottom, bounds, arrowSize: 0.11 }),
      k.label([-1.6, 0, 1.1], '\\mathbf{H}', { color: COLORS.H }),
      k.label([-b - 0.75, 0, -0.3 * h], '\\mathbf{H}\\ \\text{opposes}\\ \\mathbf{M}\\ \\text{inside}', { color: COLORS.H, size: 15 }),
    );
    // B lines (closed), from the midplane
    const seedsB = [0.2, 0.5, 0.8].flatMap((f) => [[f * b, 0, 0], [-f * b, 0, 0]]);
    const Bl = k.group(
      k.fieldLines(B, seedsB, { color: COLORS.B, width: 2.6, arrows: 3, step: 0.02, maxSteps: 1500, bounds }),
      k.label([-1.6, 0, 1.1], '\\mathbf{B}=\\mu_0(\\mathbf{H}+\\mathbf{M})', { color: COLORS.B }),
    );
    // Ampèrian-current picture: J_ms rings on the side wall
    const rings = k.group();
    const nR = Math.max(3, Math.round(L / 0.28));
    for (let i = 0; i < nR; i++) {
      const c = k.circle([0, 0, -h + (L * (i + 0.5)) / nR], b * 1.01, [0, 0, 1], 64);
      rings.add(k.line(c, { color: COLORS.J, width: 2.5 }), k.flow(c, { count: 6, size: 0.03, speed: 0.4, closed: true }));
    }
    rings.add(k.label([-b - 0.75, 0, -h * 0.4], '\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n', { color: COLORS.J }));

    return { body, M, charges, Hl, Bl, rings };
  },

  steps: [
    {
      title: 'A magnetized body in a current-free region',
      text: 'In a current-free region each volume element is a magnetic dipole $\\mathbf{M}\\,dv\'$ with the scalar potential of a dipole. Integrate over a magnetized body (a magnet) carrying no current:',
      math: "\\begin{gathered}dV_m=\\frac{\\mathbf{M}\\cdot\\mathbf{a}_R}{4\\pi R^2}dv'\\\\[4pt] V_m=\\frac1{4\\pi}\\int_{V'}\\frac{\\mathbf{M}\\cdot\\mathbf{a}_R}{R^2}dv'\\end{gathered}",
      show: ['body', 'M'],
    },
    {
      title: 'Same form as a polarized dielectric',
      text: 'Following the steps that led to Eq. (3-87), $V_m$ splits into a surface term and a volume term; $\\mathbf{a}_n\'$ is the outward normal to the surface element $ds\'$ of the magnetized body.',
      math: "\\begin{gathered}V_m=\\frac1{4\\pi}\\oint_{S'}\\frac{\\mathbf{M}\\cdot\\mathbf{a}_n'}{R}ds' \\\\[4pt] +\\frac1{4\\pi}\\int_{V'}\\frac{-(\\nabla'\\cdot\\mathbf{M})}{R}dv'\\end{gathered}",
    },
    {
      title: 'Equivalent magnetization charges',
      text: 'Therefore a magnetized body can be replaced by an equivalent (fictitious) magnetization surface charge density $\\rho_{ms}$ and an equivalent (fictitious) magnetization volume charge density $\\rho_m$. For the uniformly magnetized bar: $\\rho_{ms}=+M_0$ on the top face, $-M_0$ on the bottom face, $0$ on the side wall (there $\\mathbf{M}\\perp\\mathbf{a}_n$), and $\\rho_m=0$ inside.',
      math: '\\begin{gathered}\\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_n\\quad(\\mathrm{A/m})\\\\[4pt] \\rho_m=-\\nabla\\cdot\\mathbf{M}\\quad(\\mathrm{A/m^2})\\end{gathered}',
      add: ['charges'],
      hide: ['M'],
    },
    {
      extra: true,
      title: '$\\mathbf{H}$ lines go from $+\\rho_{ms}$ to $-\\rho_{ms}$',
      text: 'Like $\\mathbf{E}$ of charges: $\\mathbf{H}=-\\nabla V_m$ starts on the positive face and ends on the negative face — outside **and inside** the magnet, where $\\mathbf{H}$ points against $\\mathbf{M}$ (the demagnetizing field). Make the magnet short with $L$: the inside $\\mathbf{H}$ gets stronger.',
      math: '\\mathbf{H}=-\\nabla V_m\\quad(\\text{current-free region})',
      add: ['Hl'],
    },
    {
      extra: true,
      title: '$\\mathbf{B}$ lines are closed',
      text: '$\\mathbf{B}=\\mu_0(\\mathbf{H}+\\mathbf{M})$ has no divergence: its lines pass through the faces without a break and close on themselves. Outside the magnet $\\mathbf{B}=\\mu_0\\mathbf{H}$.',
      show: ['body', 'M', 'Bl'],
      style: { M: { opacity: 0.5 } },
    },
    {
      extra: true,
      title: 'Two equivalent pictures',
      text: 'The surface currents $\\mathbf{J}_{ms}$ (Section 6-6) and the fictitious charges $\\rho_{ms}$ give the same field outside the magnet. Cheng prefers the current picture; magnetic charges are a mathematical model only.',
      show: ['body', 'charges', 'rings', 'Bl'],
    },
  ],

  results(p) {
    const { B } = magnetizedCylinder(B0, p.L, 0);
    const Bc = B(V(0, 0, 0)).z;
    return [
      { label: 'L/b', value: fmt(p.L / B0, 3) },
      { label: 'B_z(0)/\\mu_0M_0', value: fmt(Bc, 3) },
      { label: 'H_z(0)/M_0', value: fmt(Bc - 1, 3) },
    ];
  },
};
