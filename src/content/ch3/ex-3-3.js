// Example 3-3 (Cheng) — electrostatic deflection system of a cathode-ray oscilloscope.
// Cheng's coordinates: beam along z, deflection along y. Drawn with world x = z, world z = y (world y = x).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { axesCustom, plateZ, gridPoints, sci } from './_helpers.js';

const SC = 20; // drawn units per metre
const W = 0.02, L = 0.2; // plate width w and distance to the screen L (m)
const U0 = 1e7; // initial speed (m/s)
const EM = 1.759e11; // e/m (C/kg)
const GAP = 0.25; // drawn half-separation of the plates

function traj(p) {
  const a = (EM * p.Ed * 1e3) / (U0 * U0); // 1/m : y = a z²/2 inside
  const d1 = 0.5 * a * W * W;
  const slope = a * W;
  const y = (z) => (z <= 0 ? 0 : z <= W ? 0.5 * a * z * z : d1 + slope * (z - W));
  return { a, d1, d2: slope * (L - W), d0: a * W * (L - W / 2), slope, y };
}
const P = (z, y) => V(z * SC, 0, y * SC);

export default {
  id: '3-3',
  section: '3-3',
  title: 'Electrostatic deflection in a cathode-ray tube',
  source: 'book',
  statement: `Electrons from a heated cathode are given an initial velocity $\\mathbf{u}_0=\\mathbf{a}_zu_0$ by a positively charged anode. They enter at $z=0$ a region of deflection plates where a uniform field $\\mathbf{E}_d=-\\mathbf{a}_yE_d$ is maintained over a width $w$. Ignoring gravitational effects, find the vertical deflection of the electrons on the fluorescent screen at $z=L$.

Live values use $u_0=10^7$ m/s, $w=2$ cm, $L=20$ cm; set $E_d$ with the slider.`,

  params: [
    { id: 'Ed', label: 'E_d', min: 0, max: 15, step: 0.5, value: 8, unit: '\\,\\mathrm{kV/m}' },
  ],
  camera: { position: [1.55, -8.4, 1.2], target: [1.45, 0, 0.55] },

  build(k, p) {
    const t = traj(p);
    const zw = W * SC, zL = L * SC;
    const plates = k.group(
      plateZ(k, [zw / 2, 0, GAP], zw / 2, 0.45, 0.04),
      plateZ(k, [zw / 2, 0, -GAP], zw / 2, 0.45, 0.04),
      k.label([zw / 2, -0.45, GAP + 0.2], '\\text{deflection plates}', { color: '#444', size: 15 }),
      k.dimension([0, -0.45, -GAP - 0.25], [zw, -0.45, -GAP - 0.25], 'w', { color: '#444' }),
      k.box([-1.25, -0.12, -0.12], [-0.95, 0.12, 0.12], { color: '#555', metal: true }),
      k.label([-1.1, -0.15, -0.35], '\\text{cathode}', { color: '#444', size: 15 }),
    );
    const screen = k.group(
      k.rect([zL, -0.9, -0.6], [0, 1.8, 0], [0, 0, 2.6], { color: '#94d82d', opacity: 0.28, depthWrite: false, edges: '#5c940d' }),
      k.label([zL - 0.3, -0.9, 2.2], '\\text{screen},\\ z=L', { color: '#5c940d' }),
      k.dimension([0, -0.9, -0.8], [zL, -0.9, -0.8], 'L', { color: '#444' }),
    );
    const field = k.group(
      k.vectorField(() => V(0, 0, -1), gridPoints([0.03, -0.3, GAP - 0.03], [zw - 0.06, 0, 0], [0, 0.6, 0], 2, 2), { color: COLORS.E, scale: 2 * GAP - 0.08, max: 5, thickness: 0.4, mode: 'unit' }),
      k.label([zw + 0.45, 0, -0.05], '\\mathbf{E}_d=-\\mathbf{a}_yE_d', { color: COLORS.E }),
    );
    // trajectory and moving electrons
    const pts = [];
    for (let i = 0; i <= 200; i++) { const z = -0.06 + ((L + 0.06) * i) / 200; pts.push(P(z, t.y(z))); }
    const beam = k.group(
      k.line(pts, { color: COLORS.neg, width: 3 }),
      k.flow(pts, { count: 14, speed: 0.9, color: COLORS.neg, size: 0.04 }),
      k.sphere(P(L, t.d0), 0.07, { color: '#94d82d', emissive: '#94d82d' }),
    );
    const u0 = k.arrow(P(-0.045, 0), [0.6, 0, 0], { color: COLORS.u, head: 0.12, shaft: 0.02, label: '\\mathbf{u}_0', labelOffset: [0, 16] });
    const force = k.arrow(P(W * 0.5, t.y(W * 0.5)), [0, 0, 0.42], { color: COLORS.F, glow: true, head: 0.12, label: '\\mathbf{F}=\\mathbf{a}_yeE_d', labelOffset: [-60, 10] });
    // deflection at the exit and on the screen, straight-line extrapolation back to z = w/2
    const dims = k.group(
      k.dimension(P(W, 0).add(V(0.12, 0, 0)), P(W, t.d1).add(V(0.12, 0, 0)), 'd_1', { color: COLORS.diff }),
      k.dimension(P(L, 0).add(V(0.15, 0, 0)), P(L, t.d0).add(V(0.15, 0, 0)), 'd_0', { color: COLORS.diff }),
      k.line([P(W / 2, 0), P(L, t.d0)], { color: '#888', width: 1.6, dashed: true, dash: 0.08, gap: 0.05 }),
      k.line([P(0, 0), P(L, 0)], { color: '#888', width: 1.2, dashed: true, dash: 0.04, gap: 0.06 }),
      k.label(P(W / 2, 0).add(V(0, 0, -0.18)), 'w/2', { color: '#666', size: 14 }),
      t.d0 > 0.002 ? k.angleArc(P(L, t.d0), [-1, 0, 0], V(-1, 0, -t.slope), 0.7, '\\alpha', { color: '#555' }) : null,
    );
    return {
      axes: axesCustom(k, [[[1, 0, 0], 'z', COLORS.ax.z, 0.6], [[0, 0, 1], 'y', COLORS.ax.y, 0.6], [[0, 1, 0], 'x', COLORS.ax.x, 0.5]], { origin: [-1.1, 0.6, 0.9] }),
      plates, screen, field, beam, u0, force, dims,
    };
  },

  steps: [
    {
      title: 'The deflection system',
      text: 'Electrons enter the plates at $z=0$ with $\\mathbf{u}_0=\\mathbf{a}_zu_0$. Between the plates (width $w$) the field is $\\mathbf{E}_d=-\\mathbf{a}_yE_d$; the screen is at $z=L$.',
      show: ['axes', 'plates', 'screen', 'field', 'u0'],
    },
    {
      title: 'The force is vertical',
      text: 'There is no force along $z$, so $u_z=u_0$ throughout. On a charge $-e$:',
      math: '\\mathbf{F}=(-e)\\mathbf{E}_d=\\mathbf{a}_yeE_d',
      add: ['force'],
      focus: ['force'], keep: ['axes', 'u0'],
      view: { position: [0.6, -3.0, 0.6], target: [0.4, 0, 0.1] },
    },
    {
      title: 'Motion between the plates: a parabola',
      text: "Newton's second law in $y$, with $u_y=0$ and $y=0$ at $t=0$:",
      math: '\\begin{aligned}m\\frac{du_y}{dt}&=eE_d\\\\ u_y&=\\frac{e}{m}E_dt,\\qquad y=\\frac{e}{2m}E_dt^2\\end{aligned}',
      add: ['beam'],
      style: { field: { opacity: 0.4 } },
    },
    {
      title: 'At the exit, $t=w/u_0$',
      math: '\\begin{aligned}d_1&=\\frac{eE_d}{2m}\\Big(\\frac{w}{u_0}\\Big)^2\\\\ u_{y1}&=\\frac{eE_d}{m}\\Big(\\frac{w}{u_0}\\Big)\\end{aligned}',
      text: 'Vertical position and velocity when the electrons leave the plates.',
      add: ['dims'],
      style: { field: { opacity: 0.4 } },
    },
    {
      title: 'Straight on to the screen',
      text: 'No force beyond the plates: the remaining distance $L-w$ takes $(L-w)/u_0$ seconds.',
      math: 'd_2=u_{y1}\\Big(\\frac{L-w}{u_0}\\Big)=\\frac{eE_d}{m}\\,\\frac{w(L-w)}{u_0^2}',
      view: 'home',
      hide: ['force'],
      style: { field: { opacity: 0.4 } },
    },
    {
      title: 'Total deflection',
      text: 'The straight part of the path extrapolates back to the middle of the plates, $z=w/2$ (dashed), so $d_0=(L-w/2)\\tan\\alpha$. The deflection is proportional to $E_d$ — try the slider.',
      math: 'd_0=d_1+d_2=\\frac{eE_d}{mu_0^2}\\,w\\Big(L-\\frac w2\\Big)',

      style: { field: { opacity: 0.4 } },
    },
  ],

  results(p) {
    const t = traj(p);
    return [
      { label: 'd_1', value: sci(t.d1 * 1e3, 'mm') },
      { label: 'd_2', value: sci(t.d2 * 1e3, 'mm') },
      { label: 'd_0=d_1+d_2', value: sci(t.d0 * 1e2, 'cm') },
    ];
  },

  answer: '$$d_0=\\frac{eE_d}{mu_0^2}\\,w\\Big(L-\\frac w2\\Big)$$ The trajectory is a parabola between the plates and a straight line after them. Ink-jet printers deflect charged ink droplets in the same way.',
};
