// Lecture 6-7 — Magnetic field intensity and relative permeability.
import { COLORS } from '../../engine/colors.js';
import { fromCyl, fmt } from '../../engine/math.js';
import { ampPath, plot2D, COPPER } from './_a-helpers.js';

const A = 0.55, C = 1.15, HZ = 1.2; // sleeve radii and half-length

export default {
  section: '6-7',
  title: 'Magnetic Field Intensity and Relative Permeability',
  statement: `In a magnetic material the field is produced by the free current $\\mathbf{J}$ **and** by the magnetization current $\\mathbf{J}_m=\\nabla\\times\\mathbf{M}$. Moving $\\mathbf{M}$ to the left side of the curl equation defines the **magnetic field intensity** $\\mathbf{H}$, whose curl depends on the free current only.

Scene: a straight wire with current $I$ inside a thick sleeve of a linear magnetic material ($a\\le r\\le c$). Change $\\mu_r$: $\\mathbf{H}$ does not change, but $\\mathbf{B}$ and $\\mathbf{M}$ inside the sleeve do.`,
  keyEquations: [
    { tex: '\\mathbf{H}=\\frac{\\mathbf{B}}{\\mu_0}-\\mathbf{M}\\quad(\\mathrm{A/m})', note: 'magnetic field intensity' },
    { tex: '\\nabla\\times\\mathbf{H}=\\mathbf{J}\\quad(\\mathrm{A/m^2})', note: '$\\mathbf{J}$ = volume density of **free** current' },
    { tex: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I\\quad(\\mathrm{A})', note: "another form of Ampère's circuital law; $C$ bounds $S$, $I$ = total free current through $S$; $C$ and $I$ follow the right-hand rule" },
    { tex: '\\begin{gathered}\\mathbf{B}=\\mu_0(1+\\chi_m)\\mathbf{H} \\\\[4pt] =\\mu_0\\mu_r\\mathbf{H}=\\mu\\mathbf{H}\\quad(\\mathrm{Wb/m^2})\\end{gathered}', note: 'linear, isotropic medium, $\\mathbf{M}=\\chi_m\\mathbf{H}$; $\\chi_m$ = magnetic susceptibility (dimensionless)' },
    { tex: '\\mathbf{H}=\\frac1\\mu\\mathbf{B}\\quad(\\mathrm{A/m})' },
    { tex: '\\mu_r=1+\\chi_m=\\frac{\\mu}{\\mu_0}', note: 'relative permeability; $\\mu=\\mu_0\\mu_r$ = absolute permeability' },
    { tex: '\\begin{array}{c|c}\\text{Electrostatics}&\\text{Magnetostatics}\\\\\\hline\\mathbf{E}&\\mathbf{B}\\\\\\mathbf{D}&\\mathbf{H}\\\\\\epsilon&1/\\mu\\\\\\mathbf{P}&-\\mathbf{M}\\\\\\rho&\\mathbf{J}\\\\V&\\mathbf{A}\\\\\\cdot&\\times\\\\\\times&\\cdot\\end{array}', note: 'electrostatics ↔ magnetostatics' },
  ],
  params: [
    { id: 'mur', label: '\\mu_r', min: 0.5, max: 8, step: 0.1, value: 4, hint: 'sleeve a ≤ r ≤ c' },
  ],
  camera: { position: [3.4, -4.6, 2.8], target: [0.3, 0, 0.4] },

  build(k, p) {
    const chi = p.mur - 1;
    const H = (x) => fromCyl(x, 0, 1 / Math.max(0.05, Math.hypot(x.x, x.y)), 0); // units I/2π
    const wire = k.group(
      k.wire([[0, 0, -HZ], [0, 0, HZ]], { radius: 0.05, color: COPPER, I: 1, count: 7, dotSize: 0.06 }),
      k.label([0, 0, HZ + 0.2], 'I', { color: COLORS.J }),
    );
    // solid sleeve (front quadrant open). `sleeveCut`: the same sleeve cut at z = 0, the removed top
    // drawn as a faint ghost, so that C and the H lines in that plane are seen inside the material.
    const shellOf = (z0, z1, mat) => k.shell({ a: A, b: C, phi0: 0, phi1: 1.5 * Math.PI, z0, z1 }, { color: COLORS.core, ...mat });
    const sleeveCut = k.group(
      k.section(shellOf(-HZ, HZ, {}), { remove: [{ normal: [0, 0, 1], point: [0, 0, -0.012] }], cap: '#a1887f' }),
      shellOf(0, HZ, { opacity: 0.16 }),
    );
    sleeveCut.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    const sleeve = shellOf(-HZ, HZ, {});
    const sleeveLbl = k.group(
      k.label([C * Math.cos(-0.9) + 0.35, C * Math.sin(-0.9), -HZ - 0.1], '\\mu=\\mu_0\\mu_r', { color: '#6d4c41' }),
      k.dimension([0, 0, HZ + 0.02], [A * Math.cos(-0.4), A * Math.sin(-0.4), HZ + 0.02], 'a', { color: '#444' }),
      k.dimension([0, 0, -HZ - 0.02], [C * Math.cos(-1.1), C * Math.sin(-1.1), -HZ - 0.02], 'c', { color: '#444' }),
    );
    const Hlines = k.group(
      ...[0.004, 0.75].map((z) => k.fieldLines(H, [0.3, 0.85, 1.5].map((r) => [r, 0, z]), { color: COLORS.H, width: 2.6, arrows: 3, step: 0.03, maxSteps: 900 })),
      k.label([-1.5 * Math.SQRT1_2, -1.5 * Math.SQRT1_2, 0.75], '\\mathbf{H}=\\mathbf{a}_\\phi\\frac{I}{2\\pi r}', { color: COLORS.H }),
    );
    const rc = (A + C) / 2;
    const Cp = k.group(
      ampPath(k, k.circle([0, 0, 0.006], rc, [0, 0, 1], 120)),
      k.label([rc * Math.cos(-2.2), rc * Math.sin(-2.2), 0], 'C', { color: COLORS.amp, offset: [-14, -10] }),
    );
    // magnetization surface currents: inner +a_z χm I/2πa, outer −a_z χm I/2πc (totals ±χm I)
    const ms = k.group();
    if (Math.abs(chi) > 0.02) {
      const s = Math.sign(chi);
      for (let i = 0; i < 8; i++) {
        const ph = (1.5 * Math.PI * (i + 0.5)) / 8;
        ms.add(k.flow([[A * Math.cos(ph), A * Math.sin(ph), -HZ], [A * Math.cos(ph), A * Math.sin(ph), HZ]], { I: s, count: 3, size: 0.03, speed: 0.25 * Math.min(3, Math.abs(chi)) }));
        ms.add(k.flow([[C * Math.cos(ph), C * Math.sin(ph), -HZ], [C * Math.cos(ph), C * Math.sin(ph), HZ]], { I: -s, count: 3, size: 0.03, speed: 0.25 * Math.min(3, Math.abs(chi)) }));
      }
      ms.add(k.label([A * Math.cos(0.3), A * Math.sin(0.3), -HZ - 0.15], s > 0 ? '+\\chi_mI' : '\\chi_mI', { color: COLORS.J, size: 15 }));
      ms.add(k.label([C * Math.cos(0.3), C * Math.sin(0.3), -HZ - 0.15], s > 0 ? '-\\chi_mI' : '-\\chi_mI', { color: COLORS.J, size: 15 }));
    }
    // profiles H, B/μ0 and M versus r (units I/2π), drawn in the plane y = 0 above
    const rMax = 1.9;
    const Bmu = (r) => (r >= A && r <= C ? p.mur : 1) / r;
    const Mr = (r) => (r >= A && r <= C ? chi / r : 0);
    const vmax = Math.max(3.5, (p.mur / A) * 1.05);
    const pl = plot2D(k, { origin: [0, HZ + 0.55], w: 2.4, h: 1.3, x: [0, rMax], v: [Math.min(0, -0.5 / A), vmax], xlabel: 'r' });
    const h0 = 0.25;
    pl.curve((r) => 1 / r, h0, rMax, { color: COLORS.H, width: 3.5 });
    pl.curve(Bmu, h0, A - 1e-4, { color: COLORS.B, width: 3, dashed: true });
    pl.curve(Bmu, A + 1e-4, C - 1e-4, { color: COLORS.B, width: 3.5 });
    pl.curve(Bmu, C + 1e-4, rMax, { color: COLORS.B, width: 3, dashed: true });
    pl.poly([[A, 1 / A], [A, p.mur / A]], { color: COLORS.B, width: 1.5, dashed: true });
    pl.poly([[C, 1 / C], [C, p.mur / C]], { color: COLORS.B, width: 1.5, dashed: true });
    if (Math.abs(chi) > 0.02) pl.curve(Mr, A + 1e-4, C - 1e-4, { color: COLORS.M, width: 3.5 });
    pl.tickX(A, 'a');
    pl.tickX(C, 'c');
    pl.group.add(k.label(pl.P(1.75, 1 / 1.75 + 0.35), 'H', { color: COLORS.H, size: 15, bg: 'none' }));
    pl.group.add(k.label(pl.P(C + 0.08, p.mur / C + 0.3), 'B/\\mu_0', { color: COLORS.B, size: 15, bg: 'none' }));
    if (Math.abs(chi) > 0.02) pl.group.add(k.label(pl.P((A + C) / 2, chi / ((A + C) / 2) - 0.35 * Math.sign(chi)), 'M', { color: COLORS.M, size: 15, bg: 'none' }));

    return { axes: k.axes({ length: [1.9, 1.6, HZ + 0.25], labels: true }), wire, sleeve, sleeveLbl, sleeveCut, Hlines, Cp, ms, profile: pl.group };
  },

  steps: [
    {
      title: 'Free current and magnetization current',
      text: 'The resultant magnetic flux density in the presence of a magnetic material is different from its value in free space: include the magnetization current in the curl equation of $\\mathbf{B}$ and collect the curls on one side.',
      math: '\\begin{gathered}\\frac1{\\mu_0}\\nabla\\times\\mathbf{B}=\\mathbf{J}+\\mathbf{J}_m \\\\[4pt] =\\mathbf{J}+\\nabla\\times\\mathbf{M}\\;\\Rightarrow\\;\\nabla\\times\\Big(\\frac{\\mathbf{B}}{\\mu_0}-\\mathbf{M}\\Big)=\\mathbf{J}\\end{gathered}',
      show: ['axes', 'wire', 'sleeve', 'sleeveLbl'],
    },
    {
      title: 'Define $\\mathbf{H}$',
      text: 'With $\\mathbf{H}=\\mathbf{B}/\\mu_0-\\mathbf{M}$ we no longer have to deal with $\\mathbf{M}$ or $\\mathbf{J}_m$ explicitly. $\\nabla\\cdot\\mathbf{B}=0$ and $\\nabla\\times\\mathbf{H}=\\mathbf{J}$ are the two fundamental equations of magnetostatics.',
      math: '\\mathbf{H}=\\frac{\\mathbf{B}}{\\mu_0}-\\mathbf{M},\\qquad\\nabla\\times\\mathbf{H}=\\mathbf{J}',
      hide: ['sleeve'],
      add: ['sleeveCut', 'Hlines'],
    },
    {
      title: 'Ampère’s law for $\\mathbf{H}$',
      text: 'Integrate over a surface $S$ bounded by $C$ (Stokes). $I$ is the total **free** current through $S$; $C$ and $I$ follow the right-hand rule. Here $C$ lies inside the material, but $\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I$ just as in air: $\\mathbf{H}=\\mathbf{a}_\\phi I/2\\pi r$ for every $\\mu_r$.',
      math: '\\begin{gathered}\\int_S(\\nabla\\times\\mathbf{H})\\cdot d\\mathbf{s}=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}\\\\[4pt] \\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I\\quad(\\mathrm{A})\\end{gathered}',
      add: ['Cp'],
      view: { position: [2.4, -3.2, 3.6], target: [0, 0, 0.2] },
    },
    {
      title: 'Linear material: $\\mathbf{B}=\\mu\\mathbf{H}$',
      text: 'When the magnetic properties of the medium are linear and isotropic, $\\mathbf{M}=\\chi_m\\mathbf{H}$ ($\\chi_m$: magnetic susceptibility, dimensionless). Then $\\mathbf{B}$ in the sleeve is $\\mu_r$ times larger than in air, while $\\mathbf{H}$ is continuous (graph above; $\\mathbf{B}/\\mu_0$ dashed in air).',
      math: '\\begin{gathered}\\mathbf{M}=\\chi_m\\mathbf{H}\\\\[4pt] \\mathbf{B}=\\mu_0(1+\\chi_m)\\mathbf{H}=\\mu_0\\mu_r\\mathbf{H}=\\mu\\mathbf{H}\\\\[4pt] \\mathbf{H}=\\frac1\\mu\\mathbf{B},\\qquad \\mu_r=1+\\chi_m=\\frac{\\mu}{\\mu_0}\\end{gathered}',
      show: ['axes', 'wire', 'sleeveCut', 'sleeveLbl', 'Hlines', 'profile'],
      view: { position: [1.4, -6.4, 2.6], target: [0.8, 0, 1.2] },
    },
    {
      title: 'Where does the extra $\\mathbf{B}$ come from?',
      extra: true,
      text: 'From the magnetization currents. $\\mathbf{M}=\\mathbf{a}_\\phi\\chi_mI/2\\pi r$ has $\\nabla\\times\\mathbf{M}=0$ inside the sleeve, but on its surfaces $\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n$: a total $+\\chi_mI$ on the inner surface and $-\\chi_mI$ on the outer one. For $a<r<c$, $\\mathbf{B}$ "sees" $I+\\chi_mI=\\mu_rI$.',
      math: '\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=\\mu_0(I+\\chi_mI)=\\mu_0\\mu_rI',
      show: ['axes', 'wire', 'sleeveCut', 'sleeveLbl', 'ms', 'Cp', 'profile'],
    },
    {
      title: 'Electrostatics ↔ magnetostatics',
      text: 'Left: electrostatics; right: the analogous magnetostatic quantity. With this table most equations of electrostatics convert into magnetostatic ones.',
      math: '\\begin{array}{c|c}\\text{Electrostatics}&\\text{Magnetostatics}\\\\\\hline\\mathbf{E}&\\mathbf{B}\\\\\\mathbf{D}&\\mathbf{H}\\\\\\epsilon&1/\\mu\\\\\\mathbf{P}&-\\mathbf{M}\\\\\\rho&\\mathbf{J}\\\\V&\\mathbf{A}\\\\\\cdot&\\times\\\\\\times&\\cdot\\end{array}',
      show: ['axes', 'wire', 'sleeveCut', 'sleeveLbl', 'Hlines'],
      view: 'home',
    },
  ],

  results(p) {
    const chi = p.mur - 1;
    return [
      { label: '\\chi_m=\\mu_r-1', value: fmt(chi, 3) },
      { label: '\\text{material}', value: chi < -1e-3 ? '\\text{diamagnetic-like}\\ (\\mu_r<1)' : chi > 1e-3 ? '\\text{magnetic}\\ (\\mu_r>1)' : '\\text{air}' },
      { label: 'B/B_{\\text{air}}\\ (a<r<c)', value: fmt(p.mur, 3) },
      { label: 'H/H_{\\text{air}}', value: '1' },
    ];
  },
};
