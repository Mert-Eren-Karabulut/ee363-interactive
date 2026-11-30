// Example 3-22 (Cheng) — energy required to assemble a uniform sphere of charge, shell by shell.
// Follows the instructor's slide: V_R, Q_R, dQ_R, dW = V_R dQ_R, integrate, express in Q.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { plot2D, fillUnder, K_E, sci } from './_helpers.js';

const B = 1.15; // drawn radius b
const PX = 1.9, PZ = -1.0; // origin of the dW/dR graph (plane y = 0)
const SX = 1.7, SY = 1.9; // graph size (R/b → x, (R/b)^4 → z)

export default {
  id: '3-22',
  section: '3-11',
  title: 'Energy to assemble a uniformly charged sphere',
  source: 'slides',
  statement: `Find the energy required to assemble a uniform sphere of charge of radius $b$ and volume charge density $\\rho$.

The sphere is built up by bringing a succession of thin spherical layers of thickness $dR$ in from infinity.`,

  params: [
    { id: 'u', label: 'R/b', min: 0.15, max: 1, step: 0.01, value: 0.6, hint: 'radius already assembled' },
    { id: 'Q', label: 'Q', min: 0.1, max: 10, step: 0.1, value: 1, unit: '\\,\\mathrm{nC}', hint: 'total charge (live values only)' },
    { id: 'b', label: 'b', min: 0.5, max: 10, step: 0.1, value: 1, unit: '\\,\\mathrm{cm}' },
  ],
  camera: { position: [1.2, -7.4, 1.6], target: [1.05, 0, 0] },

  build(k, p) {
    const R = p.u * B;
    const dR = 0.07;

    const outline = k.group(
      k.sphere([0, 0, 0], B, { color: COLORS.pos, opacity: 0.08, depthWrite: false }),
      k.line(k.circle([0, 0, 0], B, [0, 1, 0], 120), { color: COLORS.pos, width: 1.6, dashed: true, dash: 0.07, gap: 0.05, opacity: 0.8 }),
      k.dimension([0, 0, 0], [B * Math.cos(-2.4), 0, B * Math.sin(-2.4)], 'b', { color: '#444' }),
    );
    const full = k.group(
      k.sphere([0, 0, 0], B, { color: COLORS.pos, opacity: 0.38 }),
      k.label([-B * 0.8, 0, B * 0.8], '\\rho', { color: COLORS.pos, size: 20 }), // off the z axis
    );

    // partially assembled sphere of radius R
    const core = k.sphere([0, 0, 0], R, { color: COLORS.pos, opacity: 0.55 });
    const grow = k.sphere([0, 0, 0], 1, { color: COLORS.pos, opacity: 0.55 });
    grow.scale.setScalar(0.001);
    const coreLab = k.group(
      k.line([[0, 0, 0], [R * Math.cos(0.6), 0, R * Math.sin(0.6)]], { color: '#222', width: 2.5 }),
      k.label([0.5 * R * Math.cos(0.6) - 0.08, 0, 0.5 * R * Math.sin(0.6) + 0.1], 'R', { color: '#222' }),
      k.label([0, 0, -0.18], 'Q_R', { color: COLORS.pos }),
    );
    const vrLabel = k.label([-R * 0.72, 0, R * 0.72 + 0.12], 'V_R=\\dfrac{\\rho R^2}{3\\epsilon_0}', { color: COLORS.equip, offset: [-34, 0] });

    // the new layer dR (pink shell) and charge flowing in from infinity
    const shell = k.group(
      k.sphere([0, 0, 0], R + dR, { color: COLORS.diff, opacity: 0.3, depthWrite: false }),
      k.line(k.circle([0, 0, 0], R + dR / 2, [0, 1, 0], 120), { color: COLORS.diff, width: 4 }),
      k.label([(R + dR) * Math.cos(-0.25) + 0.22, 0, (R + dR) * Math.sin(-0.25)], 'dR', { color: COLORS.diff }),
    );
    const incoming = [];
    for (let i = 0; i < 12; i++) {
      const th = (2 * Math.PI * (i + 0.5)) / 12;
      const dir = V(Math.cos(th), 0.25 * Math.sin(3 * th), Math.sin(th)).normalize();
      if (Math.cos(th) > 0.55 && Math.abs(Math.sin(th)) < 0.6) continue; // keep the graph side clear
      const far = dir.clone().multiplyScalar(2.4), near = dir.clone().multiplyScalar(R + dR);
      incoming.push(k.line([far, near], { color: COLORS.pos, width: 1.2, dashed: true, dash: 0.05, gap: 0.06, opacity: 0.6 }));
      incoming.push(k.flow([far, near], { count: 3, speed: 0.55, color: COLORS.pos, size: 0.035 }));
    }
    incoming.push(k.label([-1.2, 0, 2.0], 'dQ_R\\ \\text{from}\\ \\infty', { color: COLORS.pos }));

    // graph of dW/dR ∝ R^4
    const plot = plot2D(k, {
      origin: [PX, 0, PZ], ex: [1, 0, 0], ey: [0, 0, 1], sx: SX, sy: SY,
      xRange: [0, 1.12], yRange: [0, 1.1],
      xLabel: 'R', yLabel: '\\dfrac{dW}{dR}\\propto R^4', yLabelColor: COLORS.diff,
      xTicks: [{ x: 1, tex: 'b' }],
      curves: [{ fn: (x) => x ** 4, x0: 0, x1: 1, color: COLORS.diff, width: 3.5 }],
    });
    const P = plot.userData.P;
    const strip = k.group(
      fillUnder(k, P, (x) => x ** 4, p.u - 0.02, p.u + 0.02, { color: COLORS.diff, opacity: 0.85 }),
      k.label(P(p.u, 0).add(V(0, 0, -0.16)), 'R', { color: '#222', size: 14, bg: 'none' }),
    );
    const area = k.group(); // filled during the animation of step 5
    const areaFull = k.group(
      fillUnder(k, P, (x) => x ** 4, 0, 1, { color: COLORS.diff, opacity: 0.45, n: 60 }),
      k.label(P(0.5, 0.62), 'W=\\int_0^b dW', { color: COLORS.diff }),
    );

    return {
      axes: k.axes({ length: [1.5, 1.5, 1.7] }),
      outline, full, core, coreLab, grow, vrLabel, shell, incoming,
      plot, strip, area, areaFull,
    };
  },

  steps: [
    {
      title: 'A uniform sphere of charge',
      text: 'Radius $b$, constant volume charge density $\\rho$. We assemble it by bringing up a succession of thin spherical layers of thickness $dR$ from infinity, where the potential is zero.',
      show: ['axes', 'full', 'outline'],
    },
    {
      title: 'Partially built sphere of radius $R$',
      text: 'Charge already in place, and the potential on its surface (it acts like a point charge for points outside it):',
      math: '\\begin{aligned}Q_R&=\\rho\\,\\tfrac43\\pi R^3\\\\ V_R&=\\frac{Q_R}{4\\pi\\epsilon_0R}=\\frac{\\rho\\tfrac43\\pi R^3}{4\\pi\\epsilon_0 R}=\\frac{\\rho R^2}{3\\epsilon_0}\\end{aligned}',
      show: ['axes', 'outline', 'core', 'coreLab', 'vrLabel'],
    },
    {
      title: 'Bring up the next layer $dR$',
      text: 'The layer is brought in from infinity and spread over the surface at radius $R$. Move the $R/b$ slider to pick another stage of the assembly.',
      math: 'dQ_R=\\rho\\,4\\pi R^2\\,dR',
      add: ['shell', 'incoming'],
    },
    {
      title: 'Work for this layer',
      text: 'Bringing $dQ_R$ from zero potential up to $V_R$ takes the work $V_R\\,dQ_R$. It grows like $R^4$: the outer layers cost the most.',
      math: '\\begin{aligned}dW&=V_R\\,dQ_R=\\frac{\\rho R^2}{3\\epsilon_0}\\,\\rho4\\pi R^2dR\\\\&=\\frac{4\\pi}{3\\epsilon_0}\\rho^2R^4\\,dR\\end{aligned}',
      hide: ['vrLabel'],
      add: ['plot', 'strip'],
      dim: ['incoming'],
    },
    {
      title: 'Build it up: integrate from $0$ to $b$',
      text: 'Watch the sphere grow while the area under $dW/dR$ fills up.',
      math: '\\begin{aligned}W&=\\int dW=\\frac{4\\pi}{3\\epsilon_0}\\rho^2\\int_0^bR^4\\,dR\\\\&=\\frac{4\\pi\\rho^2b^5}{15\\epsilon_0}\\quad(\\mathrm{J})\\end{aligned}',
      show: ['axes', 'outline', 'grow', 'plot', 'area'],
      onEnter({ layers, k, animate }) {
        const box = layers.area;
        const P = layers.plot.userData.P;
        const set = (u) => {
          layers.grow.scale.setScalar(Math.max(0.001, u * B));
          for (const c of [...box.children]) { box.remove(c); c.geometry?.dispose(); }
          if (u > 0.002) box.add(fillUnder(k, P, (x) => x ** 4, 0, u, { color: COLORS.diff, opacity: 0.45, n: 60 }));
        };
        if (!animate) { set(1); return; }
        k.tween(3.2, set, { ease: 'linear' });
      },
    },
    {
      title: 'In terms of the total charge $Q$',
      text: 'Let $R\\to b$: the total charge is $Q=\\rho\\tfrac43\\pi b^3$. Substituting $\\rho=3Q/(4\\pi b^3)$:',
      math: '\\begin{aligned}W&=\\frac{4\\pi b^5}{15\\epsilon_0}\\Big(\\frac{3Q}{4\\pi b^3}\\Big)^2\\\\&=\\frac{3Q^2}{20\\pi\\epsilon_0 b}\\quad(\\mathrm{J})\\end{aligned}',
      show: ['axes', 'full', 'outline', 'plot', 'areaFull'],
    },
  ],

  results(p) {
    const Q = p.Q * 1e-9, b = p.b * 1e-2;
    const W = (3 * Q * Q) / (20 * Math.PI * 8.854e-12 * b);
    return [
      { label: 'Q_R/Q=(R/b)^3', value: (p.u ** 3).toFixed(3) },
      { label: 'W(R)/W=(R/b)^5', value: (p.u ** 5).toFixed(3) },
      { label: 'W=\\tfrac{3Q^2}{20\\pi\\epsilon_0 b}', value: sci(W, 'J') },
      { label: '\\tfrac{3}{5}\\cdot\\tfrac{Q^2}{4\\pi\\epsilon_0 b}', value: sci(0.6 * K_E * Q * Q / b, 'J') },
    ];
  },

  answer: '$$W=\\frac{4\\pi\\rho^2b^5}{15\\epsilon_0}=\\frac{3Q^2}{20\\pi\\epsilon_0 b}\\ \\ (\\mathrm{J})$$ The energy is proportional to $Q^2$ and inversely proportional to the radius. Example 3-23 obtains the same result from $W_e=\\frac12\\int\\rho V\\,dv$.',
};
