// Example 2-12 (Cheng) — total charge of an electron cloud between two spheres (spherical volume integral).
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface, sphBlock, pathArrows } from './_helpers.js';

const SC = 0.3; // scene units per cm
const CUT0 = -1.75, CUT1 = 0.05; // the cut-away wedge (φ range removed so we can see inside)

const S = (R, t, f) => V(R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f), R * Math.cos(t));
const charge = (a, b) => -3e-8 * (1 / (a / 100) - 1 / (b / 100)) * 2 * Math.PI; // C

export default {
  id: '2-12',
  section: '2-4',
  title: 'Charge of an electron cloud between two spheres',
  source: 'book',
  bookPage: 36,
  statement: `A cloud of electrons is confined in the region between two spheres of radii $2$ cm and $5$ cm. Its charge density is
$$\\rho=-\\frac{3\\times10^{-8}}{R^4}\\cos^2\\phi\\qquad(\\mathrm{C/m^3}).$$
Find the total charge contained in the region.`,
  params: [
    { id: 'a', label: 'R_1', min: 1, max: 4, step: 0.5, value: 2, unit: '\\text{cm}' },
    { id: 'b', label: 'R_2', min: 3, max: 8, step: 0.5, value: 5, unit: '\\text{cm}' },
  ],
  camera: { position: [4.1, -5.0, 3.0], target: [0, 0, -0.1] },

  build(k, p) {
    const a = p.a, b = Math.max(p.b, p.a + 0.5);
    const Ra = a * SC, Rb = b * SC;
    const colorPhi = { map: 'heat', range: [0, 1], colorFn: (q, t, f) => Math.cos(f) ** 2 };
    // a solid, opaque shell with a wedge cut away: outer and inner spheres over the kept φ range
    // plus the two filled cut faces — the inner cavity (R < R1, empty) is seen through the cut
    const outer = paramSurface(k, (t, f) => S(Rb, t, f), [0, Math.PI], [CUT1, CUT0 + 2 * Math.PI], [36, 72], { ...colorPhi });
    const inner = paramSurface(k, (t, f) => S(Ra, t, f), [0, Math.PI], [CUT1, CUT0 + 2 * Math.PI], [24, 60], { ...colorPhi });
    // the two cut faces (φ = const half-annuli), coloured by |ρ| ∝ cos²φ / R⁴ (relative to R1)
    const wedge = (f) => paramSurface(k, (R, t) => S(R, t, f), [Ra, Rb], [0, Math.PI], [24, 36], {
      map: 'heat', range: [0, 1], colorFn: (q) => Math.cos(f) ** 2 * (Ra / q.length()) ** 4,
    });
    k.legend('heat', [0, 1], '|\\rho|\\ \\text{(relative)}', { layer: 'shell' });
    const shell = k.group(outer, inner, wedge(CUT0), wedge(CUT1),
      k.label(S(Rb, 0.75, -2.15), 'R_2=' + b + '\\,\\text{cm}', { occlude: true, size: 15, offset: [-30, 10] }),
      k.label(S(Ra, 0.45, CUT0 + 0.9), 'R_1=' + a + '\\,\\text{cm}', { occlude: true, size: 15, offset: [-30, -16] }),
    );
    const zeros = k.group(
      k.line(k.curve((t) => S(Rb + 0.02, t, Math.PI / 2), 0, Math.PI, 40), { color: '#1c7ed6', width: 3, dashed: true, dash: 0.07, gap: 0.05 }),
      k.line(k.curve((t) => S(Rb + 0.02, t, 1.5 * Math.PI), 0, Math.PI, 40), { color: '#1c7ed6', width: 3, dashed: true, dash: 0.07, gap: 0.05 }),
      k.label(S(Rb + 0.1, 0.9, Math.PI / 2), '\\rho=0\\ (\\phi=90^\\circ)', { occlude: true, color: '#1c7ed6', size: 14 }),
    );

    // differential volume element
    const R0 = (Ra + Rb) / 2;
    const dv = k.group(
      sphBlock(k, { R0, R1: R0 + 0.22, t0: 0.85, t1: 1.08, p0: -0.95, p1: -0.7 }, { color: COLORS.diff, opacity: 0.7 }, COLORS.P),
      k.label(S(R0 + 0.35, 0.95, -0.82), 'dv=R^2\\sin\\theta\\,dR\\,d\\theta\\,d\\phi', { occlude: true, color: COLORS.P, size: 15, offset: [110, -40] }),
    );

    // R from R1 to R2 along one ray
    const ray = k.group(
      k.line([S(Ra, Math.PI / 2, -0.85), S(Rb, Math.PI / 2, -0.85)], { color: '#212529', width: 5 }),
      pathArrows(k, [S(Ra, Math.PI / 2, -0.85), S(Rb, Math.PI / 2, -0.85)], [0.98], { color: '#212529', size: 0.15 }),
      k.label(S(R0, Math.PI / 2, -0.85), 'R:\\ 0.02\\to0.05\\,\\text{m}', { occlude: true, offset: [0, 22], size: 15 }),
    );
    // θ: a half circle 0 → π (rotating it through 2π in φ sweeps the whole sphere)
    const half = k.curve((t) => S(R0, t, CUT0 + 0.04), 0.02, Math.PI - 0.02, 60); // just off the cut face
    const sweep = k.curve((f) => S(R0 + 0.05, Math.PI / 2, f), CUT0, CUT0 + 1.3, 30);
    const theta = k.group(
      k.line(half, { color: '#212529', width: 5 }), pathArrows(k, half, [0.5, 0.97], { color: '#212529', size: 0.15 }),
      k.label(S(R0, 0.5, CUT0 + 0.06), '\\theta:\\ 0\\to\\pi', { occlude: true, offset: [-30, 0], size: 15 }),
      k.line(sweep, { color: '#868e96', width: 3, dashed: true, dash: 0.06, gap: 0.05 }), pathArrows(k, sweep, [0.97], { color: '#868e96', size: 0.13 }),
    );
    const phiRing = k.curve((f) => S(Rb + 0.12, Math.PI / 2, f), 0, 2 * Math.PI - 0.05, 120);
    const phi = k.group(
      k.line(phiRing, { color: '#212529', width: 4 }), pathArrows(k, phiRing, [0.25, 0.5, 0.75, 0.99], { color: '#212529', size: 0.14 }),
      k.label(S(Rb + 0.25, Math.PI / 2, 2.6), '\\phi:\\ 0\\to2\\pi', { occlude: true, size: 15 }),
    );

    return { axes: k.axes({ length: 2.1 }), shell, zeros, dv, ray, theta, phi };
  },

  steps: [
    {
      title: 'The region and the charge density',
      text: 'The cloud fills the shell between $R_1=2$ cm and $R_2=5$ cm (a wedge is cut away to show the inside). $|\\rho|$ falls off as $1/R^4$ and varies as $\\cos^2\\phi$: it vanishes on the half-planes $\\phi=90^\\circ$ and $270^\\circ$.',
      show: ['axes', 'shell', 'zeros'],
    },
    {
      title: 'Spherical coordinates and $dv$',
      text: 'The boundaries are spheres, so use spherical coordinates with the differential volume of Eq. (2-68). $\\rho$ is in C/m³, so the radii must be in metres.',
      math: '\\begin{aligned}Q&=\\int_V\\rho\\,dv\\\\&=\\int_0^{2\\pi}\\!\\!\\int_0^{\\pi}\\!\\!\\int_{0.02}^{0.05}\\rho\\,R^2\\sin\\theta\\,dR\\,d\\theta\\,d\\phi\\end{aligned}',
      show: ['axes', 'shell', 'dv'],
    },
    {
      title: 'Integrate over $R$',
      text: 'The $R^2$ of $dv$ cancels two powers of $R^4$:',
      math: '\\int_{0.02}^{0.05}\\frac{dR}{R^2}=\\frac{1}{0.02}-\\frac{1}{0.05}=30\\ \\mathrm{m^{-1}}',
      show: ['axes', 'shell', 'ray'],
    },
    {
      title: 'Integrate over $\\theta$: from $0$ to $\\pi$, not $2\\pi$',
      text: 'A **half**-circle ($0\\le\\theta\\le\\pi$) rotated about the $z$-axis through $2\\pi$ generates the whole sphere.',
      math: '\\int_0^{\\pi}\\sin\\theta\\,d\\theta=\\big[-\\cos\\theta\\big]_0^{\\pi}=2',
      show: ['axes', 'shell', 'theta'],
    },
    {
      title: 'Integrate over $\\phi$ and combine',
      text: 'The $\\cos^2\\phi$ dependence averages to one half over a full turn.',
      math: '\\begin{gathered}\\int_0^{2\\pi}\\cos^2\\phi\\,d\\phi=\\Big[\\frac{\\phi}{2}+\\frac{\\sin2\\phi}{4}\\Big]_0^{2\\pi}=\\pi\\\\ Q=-3\\times10^{-8}\\,(30)(2)(\\pi)=-1.8\\pi\\ \\mu\\mathrm{C}\\end{gathered}',
      show: ['axes', 'shell', 'phi'],
    },
  ],

  results(p) {
    const b = Math.max(p.b, p.a + 0.5);
    const Q = charge(p.a, b);
    return [
      { label: '\\int dR/R^2', value: `${fmt(1 / (p.a / 100) - 1 / (b / 100))}\\ \\mathrm{m^{-1}}` },
      { label: 'Q', value: `${fmt(Q * 1e6 / Math.PI)}\\pi\\ \\mu\\mathrm{C}=${fmt(Q * 1e6)}\\ \\mu\\mathrm{C}` },
    ];
  },

  answer: '$$Q=-1.8\\pi\\ \\mu\\mathrm{C}\\approx-5.65\\ \\mu\\mathrm{C}.$$ Note the two pitfalls: convert the radii to metres, and integrate $\\theta$ only from $0$ to $\\pi$.',
};
