// Example 5-1 (Cheng) — space-charge-limited vacuum diode: the Child–Langmuir law.
import { COLORS } from '../../engine/colors.js';
import { fmt, fmtSI, EPS0 } from '../../engine/math.js';
import { battery, particles, plot2D, rng } from './_helpers.js';

const E_CH = 1.6e-19; // electron charge magnitude (C), as in Cheng
const M_E = 9.11e-31; // electron mass (kg)
const W = 1.2; // half-width of the plates

function solve(p) {
  const d = p.d * 1e-2;
  const ud = Math.sqrt((2 * E_CH * p.V0) / M_E);
  const J = ((4 * EPS0) / (9 * d * d)) * Math.sqrt((2 * E_CH) / M_E) * p.V0 ** 1.5;
  return { d, ud, J, T: (3 * d) / ud };
}

export default {
  id: '5-1',
  section: '5-2',
  title: 'Space-charge-limited vacuum diode (Child–Langmuir law)',
  source: 'slides',
  bookPage: 200,
  statement: `In vacuum-tube diodes, electrons are emitted from a hot cathode at zero potential and collected by an anode maintained at a potential $V_0$, resulting in a convection current flow. Assume that the cathode and the anode are parallel conducting plates and that the electrons leave the cathode with zero initial velocity (space-charge limited condition).

Find the relation between the current density $J$ and $V_0$, i.e. $J=f(V_0)$.`,

  params: [
    { id: 'V0', label: 'V_0', min: 10, max: 500, step: 5, value: 200, unit: '\\text{V}' },
    { id: 'd', label: 'd', min: 0.2, max: 2, step: 0.05, value: 1, unit: '\\text{cm}' },
  ],
  camera: { position: [0.3, -6.9, 2.2], target: [0.2, 0, 0.75] },

  build(k, p) {
    const D = 1.0 + 0.6 * p.d; // gap drawn in the scene
    const plates = k.group(
      k.box([-W, -W, -0.07], [W, W, 0], { color: '#495057', metal: true }),
      k.box([-W, -W, D], [W, W, D + 0.07], { color: COLORS.conductor, metal: true }),
      k.label([-0.2, -W, -0.25], '\\text{Cathode},\\ V=0', { color: '#343a40' }),
      k.label([-0.2, -W, D + 0.27], '\\text{Anode},\\ V=V_0', { color: '#343a40' }),
    );
    // battery on the left
    const xb = -W - 0.7;
    const bat = battery(k, [xb, 0, D / 2], { dir: [0, 0, 1], perp: [1, 0, 0], label: 'V_0', labelOffset: [-0.05, 0, 0] });
    const circuit = k.group(
      bat.group,
      k.line([bat.plus, [xb, 0, D + 0.035], [-W, 0, D + 0.035]], { color: '#343a40', width: 3 }),
      k.line([bat.minus, [xb, 0, -0.035], [-W, 0, -0.035]], { color: '#343a40', width: 3 }),
    );
    // y axis (Cheng's y is normal to the plates — drawn vertically)
    const yaxis = k.group(
      k.line([[W + 0.25, -W, 0], [W + 0.25, -W, D + 0.55]], { color: COLORS.ax.y, width: 2.5 }),
      k.arrow([W + 0.25, -W, D + 0.4], [0, 0, 0.2], { color: COLORS.ax.y, head: 0.16, shaft: 0.015 }),
      k.label([W + 0.25, -W, D + 0.75], 'y', { color: COLORS.ax.y, cls: 'axis' }),
      k.label([W + 0.25, -W, 0], '0', { color: '#555', bg: 'none', offset: [16, 0] }),
      k.label([W + 0.25, -W, D], 'd', { color: '#555', bg: 'none', offset: [16, 0] }),
    );

    // electrons: emitted at a uniform rate, y(t) = d (t/T)^3 (since u ∝ y^{2/3})
    const N = 170;
    const rnd = rng(7);
    const cols = Array.from({ length: N }, () => [(rnd() * 2 - 1) * 0.95 * W, (rnd() * 2 - 1) * 0.95 * W, rnd()]);
    const T = Math.min(8, Math.max(1.4, 3.2 * Math.sqrt(200 / p.V0) * (p.d / 1)));
    const electrons = particles(k, N, (i, t, out) => {
      const [x, y, ph] = cols[i];
      const tau = (t / T + ph) % 1;
      out.set(x, y, 0.035 + (D - 0.07) * tau ** 3);
    }, { r: 0.04, color: COLORS.neg });

    // J (down) and u (up) arrows
    const ux = 0.45 * W, uy = -W - 0.05;
    const uArrows = [], jArrows = [];
    for (const s of [0.15, 0.4, 0.65, 0.9]) {
      const L = 0.55 * s ** (2 / 3);
      uArrows.push(k.arrow([ux, uy, s * D - L / 2], [0, 0, L], { color: COLORS.u, head: Math.min(0.13, L * 0.45), shaft: 0.02 }));
    }
    for (const x of [-0.85 * W, -0.6 * W]) jArrows.push(k.arrow([x, -W - 0.05, 0.72 * D], [0, 0, -0.45 * D], { color: COLORS.J, head: 0.14, shaft: 0.028 }));
    const flow = k.group(
      ...uArrows, ...jArrows,
      k.label([ux + 0.12, uy, 0.52 * D], '\\mathbf{u}=\\mathbf{a}_y u(y)', { color: COLORS.u, offset: [50, 0] }),
      k.label([-0.6 * W, -W - 0.05, 0.5 * D], '\\mathbf{J}=-\\mathbf{a}_yJ', { color: '#b35900', offset: [58, 0] }),
    );

    // profiles: abscissa = normalised value, ordinate = y (0 … d)
    const n = 60;
    const prof = (f) => Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [f(s), s]; });
    const box = { o: [W + 0.75, 0, 0], ex: [1, 0, 0], ey: [0, 0, 1], w: 1.5, h: D };
    const axesPlot = plot2D(k, { ...box, yLabel: 'y', xLabel: '', ticks: [{ at: [0, 1], tex: 'd', offset: [12, 0] }, { at: [1, 0], tex: '1', offset: [0, -12] }] });
    const uCurve = plot2D(k, { ...box, curves: [{ pts: prof((s) => s ** (2 / 3)), color: COLORS.u, label: 'u/u_d', labelAt: [0.62, 0.5] }] });
    const rhoCurve = plot2D(k, { ...box, curves: [{ pts: prof((s) => 0.33 * Math.max(s, 1e-4) ** (-2 / 3)).filter(([x]) => x <= 1.02), color: COLORS.neg, label: '|\\rho|', labelAt: [0.42, 0.2] }] });
    const VCurve = plot2D(k, { ...box, curves: [
      { pts: prof((s) => s ** (4 / 3)), color: '#1d3a8a', width: 4.5, label: 'V/V_0\\propto y^{4/3}', labelAt: [0.7, 1.12], labelOffset: [0, 0] },
      { pts: [[0, 0], [1, 1]], color: '#868e96', width: 2, dashed: true },
    ] });
    const noSC = k.label([W + 0.75 + 1.5 * 0.9, 0, 0.42 * D], '\\text{no space charge}', { color: '#868e96', bg: 'none', size: 13, occlude: true });

    const E0 = k.label([0.2, 0, 0.18], '\\mathbf{E}(0)=0', { color: COLORS.E });
    return { plates, circuit, yaxis, electrons, flow, E0, axesPlot, uCurve, rhoCurve, VCurve: k.group(VCurve, noSC) };
  },

  steps: [
    {
      title: 'Setup: space-charge limited',
      text: 'A cloud of electrons (negative space charge) sits near the hot cathode. Its repulsion makes the emitted electrons leave with essentially zero velocity: the net field at the cathode is zero. Fringing is neglected.',
      math: '\\mathbf{E}(0)=\\mathbf{a}_yE_y(0)=-\\mathbf{a}_y\\frac{dV(y)}{dy}\\Big|_{y=0}=0',
      show: ['plates', 'circuit', 'yaxis', 'electrons', 'E0'],
      view: { position: [0.3, -6.9, 2.2], target: [0.2, 0, 0.75] },
    },
    {
      title: 'Steady state: $J$ is independent of $y$',
      text: 'Electrons move up ($+\\mathbf{a}_y$), so the current flows down. $\\rho(y)$ is negative. The electrons speed up as they go: where they are fast, they are sparse.',
      math: '\\mathbf{J}=-\\mathbf{a}_yJ=\\mathbf{a}_y\\,\\rho(y)\\,u(y)',
      add: ['flow'],
    },
    {
      title: 'Newton’s law → velocity',
      style: { electrons: { opacity: 0.35 } },
      text: 'With $m\\,du/dt=mu\\,du/dy=\\frac{d}{dy}(\\frac12mu^2)$, and $u(0)=V(0)=0$:',
      math: '\\begin{gathered}\\mathbf{F}=m\\mathbf{a}=q\\mathbf{E}\\\\[4pt] m\\frac{du(y)}{dt}=-eE(y)=e\\frac{dV(y)}{dy}\\\\[4pt] \\tfrac12mu^2=eV\\;\\Rightarrow\\;u=\\Big(\\frac{2e}{m}V\\Big)^{1/2}\\end{gathered}',
      hide: ['E0'],
      add: ['axesPlot', 'uCurve'],
      view: { position: [1.3, -8.2, 2.0], target: [1.0, 0, 0.8] },
    },
    {
      title: 'Poisson’s equation',
      style: { electrons: { opacity: 0.35 } },
      text: 'Express $\\rho$ through $V$ with $\\rho=-J/u$, then use $\\nabla^2V=-\\rho/\\epsilon_0$.',
      math: '\\begin{gathered}\\rho=-\\frac{J}{u}=-J\\sqrt{\\frac{m}{2e}}\\,V^{-1/2}\\\\[4pt] \\frac{d^2V}{dy^2}=-\\frac{\\rho}{\\epsilon_0}=\\frac{J}{\\epsilon_0}\\sqrt{\\frac{m}{2e}}\\,V^{-1/2}\\end{gathered}',
      add: ['rhoCurve'],
    },
    {
      title: 'First integration',
      style: { electrons: { opacity: 0.35 } },
      text: 'Multiply both sides by $2\\,dV/dy$. At $y=0$: $V=0$ and $dV/dy=0$, so $c=0$.',
      math: '\\Big(\\frac{dV}{dy}\\Big)^2=\\frac{4J}{\\epsilon_0}\\sqrt{\\frac{m}{2e}}\\,V^{1/2}+c,\\qquad c=0',
    },
    {
      title: 'Second integration',
      style: { electrons: { opacity: 0.35 } },
      text: 'Separate variables and integrate from $V=0$ to $V_0$ and from $y=0$ to $d$. The potential grows like $y^{4/3}$, not linearly.',
      math: '\\begin{gathered}V^{-1/4}dV=2\\sqrt{\\frac{J}{\\epsilon_0}}\\Big(\\frac{m}{2e}\\Big)^{1/4}dy\\\\[4pt] \\tfrac43V_0^{3/4}=2\\sqrt{\\frac{J}{\\epsilon_0}}\\Big(\\frac{m}{2e}\\Big)^{1/4}d\\end{gathered}',
      hide: ['uCurve', 'rhoCurve'],
      add: ['VCurve'],
    },
    {
      title: 'Child–Langmuir law',
      text: 'Solve for $J$. In a space-charge-limited vacuum diode the current density goes as the **three-halves power** of the voltage: a nonlinear relation, not Ohm’s law.',
      math: 'J=\\frac{4\\epsilon_0}{9d^2}\\sqrt{\\frac{2e}{m}}\\;V_0^{3/2}\\quad(\\mathrm{A/m^2})',
      show: ['plates', 'circuit', 'yaxis', 'electrons', 'flow', 'axesPlot', 'VCurve'],
    },
  ],

  results(p) {
    const s = solve(p);
    return [
      { label: 'u(d)=\\sqrt{2eV_0/m}', value: `${fmt(s.ud)}\\ \\mathrm{m/s}` },
      { label: 'J', value: `${fmt(s.J)}\\ \\mathrm{A/m^2}` },
      { label: '\\text{transit time } 3d/u(d)', value: fmtSI(s.T, 's') },
    ];
  },

  answer: '$$J=\\frac{4\\epsilon_0}{9d^2}\\sqrt{\\frac{2e}{m}}\\,V_0^{3/2}\\ \\ (\\mathrm{A/m^2})$$ (Child–Langmuir law), with $V(y)=V_0\\,(y/d)^{4/3}$.',
};
