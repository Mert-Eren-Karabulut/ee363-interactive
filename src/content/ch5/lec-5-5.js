// Lecture 5-5 — Power dissipation and Joule's law.
import { COLORS } from '../../engine/colors.js';
import { V, integrate } from '../../engine/math.js';
import { lathe, particles } from './_helpers.js';

const HALF = 2.0; // half-length of the bar
const R0 = 0.55; // radius at the ends
const W = 0.55; // width of the neck

const radius = (x, n) => R0 * (1 - (1 - n) * Math.exp(-(x * x) / (W * W)));

export default {
  section: '5-5',
  title: "Power Dissipation and Joule's Law",
  statement: `Conduction electrons drifting under $\\mathbf{E}$ collide with the lattice atoms: energy is transferred from the field to thermal vibration. The power per unit volume is $\\mathbf{E}\\cdot\\mathbf{J}$, and its volume integral is **Joule's law**. (The unit of $P$ is the watt, not the joule.)

The second bar has a neck: with the same total current, $J$ is larger where the cross-section is smaller, and the power density $p=J^2/\\sigma$ grows like $1/S^2$ — that is where a fuse melts. Move the slider to narrow the neck.`,
  keyEquations: [
    { tex: 'p=\\lim_{\\Delta t\\to0}\\frac{\\Delta w}{\\Delta t}=q\\mathbf{E}\\cdot\\mathbf{u}', note: 'power delivered to one carrier' },
    { tex: '\\frac{dP}{dv}=\\mathbf{E}\\cdot\\mathbf{J}\\quad(\\mathrm{W/m^3})', note: 'power density' },
    { tex: 'P=\\int_V\\mathbf{E}\\cdot\\mathbf{J}\\,dv\\quad(\\mathrm{W})', note: 'Joule’s law' },
    { tex: 'P=\\int_LE\\,d\\ell\\int_SJ\\,ds=VI=I^2R', note: 'conductor of constant cross-section' },
  ],
  params: [
    { id: 'n', label: 'r_{\\text{neck}}/r_0', min: 0.25, max: 1, step: 0.01, value: 0.5, hint: 'second bar' },
  ],
  camera: { position: [1.4, -6.0, 2.4], target: [0, 0, 0] },

  build(k, p) {
    const n = p.n;
    // ── uniform bar ──
    const ubar = k.cylinder([-HALF, 0, 0], [HALF, 0, 0], R0, { color: '#ffd08a', opacity: 0.45 });
    const ulines = [];
    for (const [y, z] of [[0, 0], [0.3, 0.2], [-0.3, 0.2], [0, -0.35], [0.3, -0.2], [-0.3, -0.2]]) {
      const pts = [[-HALF, y, z], [HALF, y, z]];
      ulines.push(k.line(pts, { color: COLORS.J, width: 2.2, opacity: 0.8 }), k.flow(pts, { color: '#e67700', size: 0.035, speed: 0.5, count: 8 }));
    }
    const uniform = k.group(ubar, ...ulines,
      k.label([-HALF - 0.2, 0, R0 + 0.2], '1', { color: '#444' }), k.label([HALF + 0.2, 0, R0 + 0.2], '2', { color: '#444' }),
      k.dimension([-HALF, 0, -R0 - 0.3], [HALF, 0, -R0 - 0.3], 'L', { color: '#444' }));
    const dv = k.group(
      k.box([0.35, -0.12, 0.05], [0.6, 0.13, 0.3], { color: COLORS.diff, opacity: 0.75, edges: COLORS.diff }),
      k.arrow([0.1, -0.02, 0.48], [0.75, 0, 0], { color: COLORS.E, label: '\\mathbf{E}', head: 0.14, shaft: 0.025 }),
      k.arrow([0.1, -0.02, -0.12], [0.75, 0, 0], { color: COLORS.J, label: '\\mathbf{J}', head: 0.14, shaft: 0.03 }),
      k.label([0.48, 0, 0.05], 'dv', { color: COLORS.diff, offset: [-30, 0] }),
      k.dimension([0.35, -0.13, 0.32], [0.6, -0.13, 0.32], 'd\\ell', { color: COLORS.diff }),
      k.label([0.48, 0.13, 0.17], 'ds', { color: COLORS.diff, offset: [24, 0] }),
    );

    // ── bar with a neck, coloured by p = J²/σ ∝ 1/r⁴ ──
    const prof = Array.from({ length: 81 }, (_, i) => { const x = -HALF + (2 * HALF * i) / 80; return [radius(x, n), x]; });
    const shape = [[0, -HALF], ...prof, [0, HALF]];
    const nbar = lathe(k, shape, { color: '#ffffff', rough: 0.9, opacity: 0.6 }, 64);
    nbar.rotation.y = Math.PI / 2; // lathe axis z → x
    const pmax = n ** -4;
    k.colorMesh(nbar, (w) => (R0 / radius(w.x, n)) ** 4 / pmax, { map: 'heat', range: [0, 1] });
    // streamlines follow the shape; dots move with speed ∝ J ∝ 1/r²
    const tab = [0];
    const NX = 200;
    for (let i = 1; i <= NX; i++) { const x = -HALF + (2 * HALF * (i - 0.5)) / NX; tab.push(tab[i - 1] + radius(x, n) ** 2); }
    const T = tab[NX];
    const xOf = (u) => { // inverse of the travel-time table
      const s = u * T;
      let i = 1;
      while (i < NX && tab[i] < s) i++;
      const f = (s - tab[i - 1]) / (tab[i] - tab[i - 1] || 1);
      return -HALF + (2 * HALF * (i - 1 + f)) / NX;
    };
    const fr = [[0, 0], [0.6, 0], [0.6, 2.1], [0.6, 4.2], [0.85, 1.05], [0.85, 3.15], [0.85, 5.25]];
    const nlines = fr.map(([f, ph]) => k.line(k.curve((x) => [x, f * radius(x, n) * Math.cos(ph), f * radius(x, n) * Math.sin(ph)], -HALF, HALF, 80), { color: '#e67700', width: 2, opacity: 0.85 }));
    const per = 8;
    const dots = particles(k, fr.length * per, (i, t, out) => {
      const [f, ph] = fr[Math.floor(i / per)];
      const u = ((i % per) / per + t / (8 * T)) % 1;
      const x = xOf(u), r = f * radius(x, n);
      out.set(x, r * Math.cos(ph), r * Math.sin(ph));
    }, { r: 0.035, color: '#c2410c' });
    const neck = k.group(nbar, ...nlines, dots,
      k.label([0, 0, radius(0, n) + 0.35], 'p=\\dfrac{J^2}{\\sigma}\\ \\text{largest}', { color: '#8f2d00' }));
    k.legend('heat', [0, 1], 'p/p_{\\max}', { layer: 'neck' });

    return { uniform, dv, neck };
  },

  steps: [
    {
      title: 'Work done on the carriers',
      text: 'Moving a charge $q$ by $\\Delta\\boldsymbol{\\ell}$, the field does work $\\Delta w=q\\mathbf{E}\\cdot\\Delta\\boldsymbol{\\ell}$. With the drift velocity $\\mathbf{u}$:',
      math: 'p=\\lim_{\\Delta t\\to0}\\frac{\\Delta w}{\\Delta t}=q\\mathbf{E}\\cdot\\mathbf{u}',
      show: ['uniform'],
      view: { position: [1.4, -6.0, 2.4], target: [0, 0, 0] },
    },
    {
      title: 'Power density',
      text: 'Sum over all carriers in $dv$ and use $\\mathbf{J}=\\sum_iN_iq_i\\mathbf{u}_i$ (Eq. 5-18):',
      math: '\\begin{gathered}dP=\\mathbf{E}\\cdot\\Big(\\sum_iN_iq_i\\mathbf{u}_i\\Big)dv=\\mathbf{E}\\cdot\\mathbf{J}\\,dv\\\\[4pt] \\frac{dP}{dv}=\\mathbf{E}\\cdot\\mathbf{J}\\quad(\\mathrm{W/m^3})\\end{gathered}',
      add: ['dv'],
      style: { uniform: { opacity: 0.35 } }, // the element dv inside the bar is the topic
      view: { position: [0.95, -3.1, 1.35], target: [0.45, 0, 0.15] },
    },
    {
      title: 'Joule’s law',
      text: 'The total electric power converted into heat in a volume $V$:',
      math: 'P=\\int_V\\mathbf{E}\\cdot\\mathbf{J}\\,dv\\quad(\\mathrm{W})',
      style: { uniform: { opacity: 0.35 } },
    },
    {
      title: 'Conductor of constant cross-section',
      text: 'Take $dv=ds\\,d\\ell$ with $d\\ell$ along $\\mathbf{J}$. $E$ is constant over the cross-section and $J$ along the length:',
      math: 'P=\\int_LE\\,d\\ell\\int_SJ\\,ds=VI=I^2R\\quad(\\mathrm{W})',
      view: { position: [1.4, -6.0, 2.4], target: [0, 0, 0] },
    },
    {
      title: 'Where is the heat? A neck',
      text: 'Same current $I$ through a bar with a narrow neck. Since $J\\approx I/S(x)$, the dots speed up in the neck, and $p=\\mathbf{E}\\cdot\\mathbf{J}=J^2/\\sigma\\propto1/S^2$ peaks there (colour). Halving the radius multiplies the local power density by 16.',
      math: 'p=\\frac{J^2}{\\sigma}\\approx\\frac{I^2}{\\sigma S(x)^2}',
      show: ['neck'],
      view: { position: [1.0, -5.2, 2.2], target: [0, 0, 0] },
    },
  ],

  results(p) {
    const n = p.n;
    const Rn = integrate((x) => 1 / radius(x, n) ** 2, -HALF, HALF, 400);
    const Ru = (2 * HALF) / R0 ** 2;
    return [
      { label: 'p_{\\text{neck}}/p_{\\text{end}}=(r_0/r_{\\text{neck}})^4', value: (n ** -4).toFixed(1) },
      { label: 'P_{\\text{neck bar}}/P_{\\text{uniform}}\\ (\\text{same }I)', value: (Rn / Ru).toFixed(2) },
    ];
  },
};
