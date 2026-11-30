// Lecture 3-11.1 — Electrostatic energy in terms of field quantities.
// Uniformly charged sphere: We = ½∮S' V D·an ds + ½∫V' D·E dv for a sphere S' of radius Rs ≥ b;
// the surface term (∝ 1/Rs) vanishes as S' grows, leaving We = ½∫D·E dv; energy-density map.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { cutSphere, gaugeBar } from './_helpers.js';

const B = 0.55; // radius of the charged sphere (drawn)
// In units of Q²/(8πε0 b): total We = 6/5; surface term at Rs = b/Rs; volume term = 6/5 − b/Rs.
const WE = 1.2;
const surfTerm = (u) => 1 / u; // u = Rs/b ≥ 1
const BX = 2.75, BH = 1.6; // bars: x position and height of the total We

/** Scale S' to radius u·b and update the two bars. */
function setS(layers, u) {
  layers.Sg.scale.setScalar(u * B);
  const { barV, barS } = layers.bars.userData;
  const s = surfTerm(u);
  barV.userData.set(((WE - s) / WE) * BH); barS.userData.set((s / WE) * BH);
}

export default {
  section: '3-11.1',
  title: 'Electrostatic Energy in Terms of Field Quantities',
  statement: `$W_e=\\frac12\\int\\rho V\\,dv$ needs the charge density and the potential. Often it is more convenient to express the energy through the fields $\\mathbf{E}$ and $\\mathbf{D}$ alone, as if the energy were stored in the field with density $w_e$.

The scene: a uniformly charged sphere (radius $b$, charge $Q$) and a large spherical surface $S'$ that encloses all the charge. The bars show the two terms of Eq. (3-175) as fractions of $W_e$.`,
  keyEquations: [
    { tex: 'W_e=\\frac12\\oint_{S\'}V\\mathbf{D}\\cdot\\mathbf{a}_n\\,ds+\\frac12\\int_{V\'}\\mathbf{D}\\cdot\\mathbf{E}\\,dv', note: 'from $\\nabla\\cdot(V\\mathbf{D})=V\\nabla\\cdot\\mathbf{D}+\\mathbf{D}\\cdot\\nabla V$ (3-174, 3-175)' },
    { tex: 'W_e=\\frac12\\int_{V\'}\\mathbf{D}\\cdot\\mathbf{E}\\,dv\\quad(\\mathrm{J})', note: 'electrostatic energy (3-176a)' },
    { tex: 'W_e=\\frac12\\int_{V\'}\\epsilon E^2\\,dv\\quad(\\mathrm{J})', note: 'linear isotropic medium, $\\mathbf{D}=\\epsilon\\mathbf{E}$ (3-176b)' },
    { tex: 'W_e=\\frac12\\int_{V\'}\\frac{D^2}{\\epsilon}\\,dv\\quad(\\mathrm{J})', note: '(3-176c)' },
    { tex: 'w_e=\\tfrac12\\mathbf{D}\\cdot\\mathbf{E}=\\tfrac12\\epsilon E^2=\\frac{D^2}{2\\epsilon}\\quad(\\mathrm{J/m^3})', note: 'electrostatic energy density (3-178)' },
    { tex: 'W_e=\\tfrac12CV^2=\\tfrac12QV=\\frac{Q^2}{2C}\\quad(\\mathrm{J})', note: 'any two-conductor capacitor (3-180)' },
  ],
  params: [
    { id: 'u', label: 'R_{S\'}/b', min: 1, max: 5, step: 0.05, value: 2, hint: 'radius of S\'' },
  ],
  camera: { position: [0.9, -7.6, 1.1], target: [0.65, 0, 0] },

  build(k, p) {
    const charge = k.group(
      k.sphere([0, 0, 0], B, { color: COLORS.pos, opacity: 0.55 }),
      k.label([0, -0.1, B + 0.18], '\\rho', { color: COLORS.pos }),
    );
    // S' : back half of a sphere, scaled so it can be animated
    const S = cutSphere(k, 1, { color: COLORS.gauss, opacity: 0.22, depthWrite: false }, { phi0: 0, phiLen: Math.PI });
    const ring = k.line(k.circle([0, 0, 0], 1, [0, 1, 0], 120), { color: COLORS.gauss, width: 2.5 });
    const lab = k.label([-0.72, 0, -0.72], "S'", { color: COLORS.gauss });
    const Sg = k.group(S, ring, lab);
    Sg.scale.setScalar(p.u * B);

    // energy density w_e ∝ E² in the plane y = 0 (sqrt scale for visibility)
    const wE = (x) => {
      const R = Math.hypot(x.x, x.z);
      const E = R < B ? R / B ** 3 : 1 / (R * R);
      return Math.sqrt((E * E) * B ** 4);
    };
    const dens = k.group(
      k.scalarPlane(wE, { origin: [-2.2, 0.05, -1.6], u: [4.4, 0, 0], v: [0, 0, 3.2], n: [140, 100], map: 'heat', range: [0, 1], opacity: 0.9 }),
      k.label([-1.75, 0, 1.4], 'w_e=\\tfrac12\\epsilon_0E^2', { color: '#8f2d00' }),
    );

    // bars: volume term (orange), surface term (green), total line
    const sT = surfTerm(p.u), vT = WE - sT;
    const barV = gaugeBar(k, [BX, 0, -0.6], { color: COLORS.E, max: 3, w: 0.28 });
    const barS = gaugeBar(k, [BX + 0.35, 0, -0.6], { color: COLORS.gauss, max: 3, w: 0.28 });
    barV.userData.set((vT / WE) * BH); barS.userData.set((sT / WE) * BH);
    const bars = k.group(barV, barS,
      k.line([[BX - 0.25, 0, -0.6 + BH], [BX + 0.6, 0, -0.6 + BH]], { color: '#222', width: 2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label([BX + 0.17, 0, -0.6 + BH + 0.16], 'W_e', { color: '#222' }),
      k.label([BX - 0.05, 0, -0.82], '\\int_{V\'}', { color: COLORS.E, size: 15 }),
      k.label([BX + 0.42, 0, -0.82], '\\oint_{S\'}', { color: COLORS.gauss, size: 15 }),
    );
    bars.userData = { barV, barS };

    const outline = k.group(k.line(k.circle([0, -0.02, 0], B, [0, 1, 0], 100), { color: COLORS.pos, width: 2.5, dashed: true, dash: 0.06, gap: 0.04 }),
      k.label([B * 0.8, 0, -B * 0.8 - 0.1], 'b', { color: COLORS.pos }));
    return { charge, outline, Sg, dens, bars };
  },

  steps: [
    {
      title: 'Start from the charge and the potential',
      text: 'The integral runs only over the charged region.',
      math: 'W_e=\\frac12\\int_{V\'}\\rho V\\,dv',
      show: ['charge'],
    },
    {
      title: 'Write $\\rho=\\nabla\\cdot\\mathbf{D}$',
      text: 'Using the vector identity $\\nabla\\cdot(V\\mathbf{D})=V\\nabla\\cdot\\mathbf{D}+\\mathbf{D}\\cdot\\nabla V$, then the divergence theorem on the first term and $\\mathbf{E}=-\\nabla V$ in the second. $V\'$ can be any volume containing all the charges.',
      math: '\\begin{aligned}W_e&=\\frac12\\int_{V\'}\\nabla\\cdot(V\\mathbf{D})\\,dv-\\frac12\\int_{V\'}\\mathbf{D}\\cdot\\nabla V\\,dv\\\\&=\\frac12\\oint_{S\'}V\\mathbf{D}\\cdot\\mathbf{a}_nds+\\frac12\\int_{V\'}\\mathbf{D}\\cdot\\mathbf{E}\\,dv\\end{aligned}',
      add: ['Sg', 'bars'],
      onEnter({ layers, p }) { setS(layers, p.u); },
    },
    {
      title: "Let $S'$ grow without bound",
      text: 'On $S\'$, $V\\propto1/R$ and $D\\propto1/R^2$ while the area grows as $R^2$: the surface term (circled on the slide) falls as $1/R$ and vanishes for a very large surface. Its share moves into the volume term (bars). The slider sets $R_{S\'}$ too.',
      math: '\\frac12\\oint_{S\'}V\\mathbf{D}\\cdot\\mathbf{a}_nds\\ \\propto\\ \\frac1R\\ \\to\\ 0',
      onEnter({ layers, k, p, animate }) {
        const end = Math.max(p.u, 4.2);
        if (!animate) { setS(layers, end); return; }
        k.tween(2.5, (t) => setS(layers, p.u + (end - p.u) * t));
      },
    },
    {
      title: 'Electrostatic energy',
      text: 'Only the volume integral remains, now taken over all space.',
      math: 'W_e=\\frac12\\int_{V\'}\\mathbf{D}\\cdot\\mathbf{E}\\,dv\\quad(\\mathrm{J})',
      onEnter({ layers, p }) { setS(layers, Math.max(p.u, 4.2)); },
    },
    {
      title: 'Linear isotropic medium',
      text: 'Using $\\mathbf{D}=\\epsilon\\mathbf{E}$:',
      math: '\\begin{aligned}W_e&=\\frac12\\int_{V\'}\\epsilon E^2\\,dv\\quad(\\mathrm{J})\\\\ W_e&=\\frac12\\int_{V\'}\\frac{D^2}{\\epsilon}\\,dv\\quad(\\mathrm{J})\\end{aligned}',
      onEnter({ layers, p }) { setS(layers, Math.max(p.u, 4.2)); },
    },
    {
      title: 'Electrostatic energy density $w_e$',
      text: 'We can also define an energy density $w_e$, as if the energy were stored in the field (colour, square-root scale): here it is largest at the surface of the charged sphere.',
      math: '\\begin{aligned}W_e&=\\int_{V\'}w_e\\,dv\\\\ w_e&=\\tfrac12\\mathbf{D}\\cdot\\mathbf{E}=\\tfrac12\\epsilon E^2=\\frac{D^2}{2\\epsilon}\\ \\ (\\mathrm{J/m^3})\\end{aligned}',
      show: ['outline', 'dens'],
    },
    {
      title: 'Any two-conductor capacitor',
      text: 'Example 3-24 evaluates $\\frac12\\int\\epsilon E^2dv$ for a parallel-plate capacitor; the result holds for any two-conductor capacitor (with $Q=CV$).',
      math: '\\begin{aligned}W_e&=\\tfrac12CV^2\\quad(\\mathrm{J})\\\\ W_e&=\\tfrac12QV\\quad(\\mathrm{J})\\\\ W_e&=\\frac{Q^2}{2C}\\quad(\\mathrm{J})\\end{aligned}',
    },
    {
      title: 'Check: the uniform sphere',
      extra: true,
      text: 'With $E=Q R/(4\\pi\\epsilon_0b^3)$ inside and $Q/(4\\pi\\epsilon_0R^2)$ outside, the two parts give $Q^2/(40\\pi\\epsilon_0b)$ and $Q^2/(8\\pi\\epsilon_0b)$ — together the result of Example 3-22.',
      math: 'W_e=\\frac{Q^2}{40\\pi\\epsilon_0b}+\\frac{Q^2}{8\\pi\\epsilon_0b}=\\frac{3Q^2}{20\\pi\\epsilon_0b}',
    },
  ],

  results(p) {
    const s = surfTerm(p.u);
    return [
      { label: '\\tfrac12\\oint_{S\'}/W_e', value: (s / WE).toFixed(3) },
      { label: '\\tfrac12\\int_{V\'}\\mathbf{D}\\cdot\\mathbf{E}\\,dv/W_e', value: ((WE - s) / WE).toFixed(3) },
    ];
  },
};
