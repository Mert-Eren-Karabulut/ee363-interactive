// Example 7-8 (Cheng) — average power dissipated per unit volume in a lossy dielectric; the microwave oven.
import { T, PH, TAU, clockParams, phaseAt, tickWhile, dynArrow, dynSegment, COLORS, V } from './_w-helpers.js';
import { fmt, fmtSI } from '../../engine/math.js';

const EPS0B = 1e-9 / (36 * Math.PI); // the book's value of ε0
const S = 0.8;                        // half side of the drawn cube (1 m³)
const GX = 1.55, GW = 2.6, GH = 1.5;  // power graph: left end, width (two periods), max height
const NP = 160;

function calc(p) {
  const steak = !!p.steak;
  const f = steak ? 2.45e9 : p.f * 1e9;
  const er = steak ? 40 : p.er;
  const tan = steak ? 0.35 : 10 ** p.lt;
  const E = p.E;
  const sigma = tan * TAU * f * EPS0B * er;
  return { steak, f, er, tan, E, sigma, pav: 0.5 * sigma * E * E };
}

export default {
  id: '7-8',
  section: '7-7.3',
  title: 'Power dissipated in a lossy dielectric',
  source: 'book',
  statement: T`A sinusoidal electric field intensity of amplitude 250 (V/m) and frequency 1 (GHz) exists in a lossy dielectric medium that has a relative permittivity of 2.5 and a loss tangent of 0.001. Find the average power dissipated in the medium per cubic meter.`,
  params: [
    { id: 'E', label: 'E', min: 50, max: 500, step: 5, value: 250, unit: '\\mathrm{V/m}', hint: 'amplitude' },
    { id: 'f', label: 'f', min: 0.1, max: 10, step: 0.05, value: 1, unit: '\\mathrm{GHz}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 80, step: 0.5, value: 2.5 },
    { id: 'lt', label: '\\tan\\delta_c', min: -4, max: 0, step: 0.05, value: -3, format: (v) => fmt(10 ** v, 2), hint: 'log scale' },
    { id: 'steak', type: 'toggle', label: 'Beef steak in a microwave oven (2.45 GHz, $\\epsilon_r=40$, $\\tan\\delta_c=0.35$)', value: false },
    ...clockParams(0),
  ],
  camera: { position: [2.0, -7.6, 2.6], target: [1.75, 0, 0] },

  build(k, p) {
    const c = calc(p);
    // heat: the cube glows more with larger p (log scale, 1 W/m³ … 100 kW/m³)
    const heat = Math.max(0, Math.min(1, Math.log10(Math.max(1, c.pav)) / 5));
    const col = c.steak ? '#c4704f' : '#c5a880';
    const cube = k.group(
      k.box([-S, -S, -S], [S, S, S], { color: col, opacity: 0.32, depthWrite: false, emissive: heat > 0.05 ? '#ff6b00' : undefined }),
      k.label([0, -S, -S], c.steak ? T`1\ \mathrm{m^3}\ \text{of steak}:\ \epsilon_r=40,\ \tan\delta_c=0.35` : T`1\ \mathrm{m^3}:\ \epsilon_r=${fmt(c.er)},\ \tan\delta_c=${fmt(c.tan, 2)}`, { color: '#7a5c2e', offset: [0, -18] }),
    );
    if (heat > 0.05) cube.children[0].material.emissiveIntensity = 0.15 + 0.6 * heat;
    const xs = [-0.45, 0.15];
    const eA = xs.map(() => dynArrow(k, COLORS.E, { shaft: 0.04, head: 0.17 }));
    const jA = dynArrow(k, COLORS.J, { shaft: 0.05, head: 0.17 });
    const fields = k.group(...eA.map((a) => a.obj), jA.obj,
      k.label([xs[0] + 0.3, -S, S], T`\mathbf{E}`, { color: COLORS.E, offset: [0, -2] }),
      k.label([0.55, -S, S], T`\mathbf{J}=\sigma\mathbf{E}`, { color: '#b07400', offset: [24, -2] }),
    );

    // p(t) = σE²cos²ωt over two periods, with its average
    const pt = (wt) => Math.cos(wt) ** 2;
    const at = (wt, v) => V(GX + (GW * wt) / (2 * TAU), 0, -0.75 + GH * v);
    const pts = Array.from({ length: NP }, (_, i) => at((2 * TAU * i) / (NP - 1), pt((2 * TAU * i) / (NP - 1))));
    const dot = k.sphere([0, 0, 0], 0.055, { color: COLORS.F });
    const cur = dynSegment(k, { color: '#999', radius: 0.006, opacity: 0.7 });
    const graph = k.group(
      k.line([at(0, 0), at(2 * TAU, 0).add(V(0.2, 0, 0))], { color: '#555', width: 1.6 }),
      k.line([at(0, 0), at(0, 1).add(V(0, 0, 0.15))], { color: '#555', width: 1.6 }),
      k.label(at(2 * TAU, 0).add(V(0.35, 0, 0)), 't', { color: '#555', bg: 'none' }),
      k.line(pts, { color: COLORS.F, width: 3.4 }),
      k.label(at(0, 1), T`\sigma E^2`, { color: '#555', offset: [-26, 0] }),
      k.label(at(TAU, 1), T`p(t)=JE=\sigma E^2\cos^2\omega t`, { color: COLORS.F, offset: [0, 24] }),
      dot, cur.obj,
    );
    const avg = k.group(
      k.line([at(0, 0.5), at(2 * TAU, 0.5)], { color: '#212529', width: 2.6, dashed: true, dash: 0.08, gap: 0.05 }),
      k.label(at(TAU, 0), T`\text{average (dashed)}:\ \tfrac12\sigma E^2=${fmtSI(c.pav, 'W/m^3')}`, { color: '#212529', offset: [0, -30] }),
    );

    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const wt = phaseAt(t, p), cc = Math.cos(wt);
      eA.forEach((a, i) => a.set([xs[i], 0, -0.6 * cc], [0, 0, 1.2 * cc]));
      jA.set([0.5, -0.3, -0.45 * cc], [0, 0, 0.9 * cc]);
      const w2 = ((wt % (2 * TAU)) + 2 * TAU) % (2 * TAU);
      const q = at(w2, pt(wt));
      dot.position.copy(q);
      cur.set(at(w2, 0), q);
    });

    return { _clock: clock, cube, fields, graph, avg };
  },

  steps: [
    {
      title: 'The lossy dielectric',
      text: T`One cubic metre of the medium with a sinusoidal $\mathbf{E}$ of amplitude 250 V/m at 1 GHz ($\epsilon_r=2.5$, $\tan\delta_c=0.001$). The losses act like a conduction current $\mathbf{J}=\sigma\mathbf{E}$ in phase with $\mathbf{E}$.`,
      show: ['cube', 'fields'],
    },
    {
      title: 'Effective conductivity from the loss tangent',
      text: T`First find the effective conductivity of the lossy medium from the loss tangent, Eq. (7-115), with $\epsilon=\epsilon_0\epsilon_r$:`,
      math: T`\tan\delta_c=0.001=\frac{\sigma}{\omega\epsilon_0\epsilon_r}`,
    },
    {
      title: 'Numbers',
      text: T`With $\omega=2\pi\times10^9$ rad/s and $\epsilon_0\cong10^{-9}/36\pi$ F/m:`,
      math: T`\sigma=0.001\thinspace (2\pi10^9)\Big(\frac{10^{-9}}{36\pi}\Big)(2.5)=1.39\times10^{-4}\ (\mathrm{S/m})`,
    },
    {
      title: 'Power dissipated: instantaneous',
      text: T`The power density is $JE=\sigma E^2\cos^2\omega t$: it pulses at $2\omega$ between 0 and $\sigma E^2$, never negative — energy only flows into the medium as heat.`,
      math: T`p(t)=J(t)E(t)=\sigma E^2\cos^2\omega t`,
      add: ['graph'],
      extra: true,
    },
    {
      title: 'Average power per unit volume',
      text: T`The time average of $\cos^2\omega t$ is $\tfrac12$, so the average power dissipated per unit volume is:`,
      math: T`p=\tfrac12JE=\tfrac12\sigma E^2=\tfrac12\times(1.39\times10^{-4})\times250^2=4.34\ (\mathrm{W/m^3})`,
      add: ['avg'],
    },
    {
      title: 'The microwave oven',
      text: T`A microwave oven heats food with microwave power from a magnetron, usually at 2.45 GHz. For a beef steak, $\epsilon_r\approx40$ and $\tan\delta_c\approx0.35$ at 2.45 GHz; the same calculation gives $\sigma=1.91$ S/m and $p=59.6$ kW/m³ (switch on **Beef steak**). Since high-frequency currents concentrate near the surface (skin effect, Subsection 8-3.2), this is only a rough estimate.`,
      math: T`\sigma=0.35\thinspace (2\pi\times2.45\times10^9)\Big(\frac{10^{-9}}{36\pi}\Big)(40)=1.91\ \mathrm{S/m},\qquad p=\tfrac12\sigma E^2=59.6\ \mathrm{kW/m^3}`,
      show: ['cube', 'fields', 'graph', 'avg'],
    },
  ],

  results(p) {
    const c = calc(p);
    return [
      { label: '\\sigma=\\omega\\epsilon_0\\epsilon_r\\tan\\delta_c', value: `${fmt(c.sigma)}\\ \\mathrm{S/m}` },
      { label: 'p=\\tfrac12\\sigma E^2', value: fmtSI(c.pav, 'W/m^3') },
      ...(c.steak ? [{ label: '\\text{(steak values used)}', value: `f=2.45\\ \\mathrm{GHz}` }] : []),
    ];
  },

  answer: T`$\sigma=\omega\epsilon_0\epsilon_r\tan\delta_c=1.39\times10^{-4}$ S/m and $p=\tfrac12\sigma E^2=4.34$ W/m³. (Beef steak at 2.45 GHz: $\sigma=1.91$ S/m, $p=59.6$ kW/m³.)`,
};
