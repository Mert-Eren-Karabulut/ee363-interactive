// Lecture 5-6 — Boundary conditions for current density.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { refract, twoMedia, pow10, balls, spreadGrid } from './_helpers.js';

const deg = (r) => (r * 180) / Math.PI;
// ρs in units of ε1 J1n/σ1, for current flowing from medium 1 (top) into medium 2 (bottom):
// ρs = J_n (ε2/σ2 − ε1/σ1)  ⇒  ρs* = (ε2/ε1)/(σ2/σ1) − 1
const rhoStar = (p) => p.er / 10 ** p.lr - 1;

export default {
  section: '5-6',
  title: 'Boundary Conditions for Current Density',
  statement: `When a steady current crosses obliquely the interface between two media of different conductivities, $\\mathbf{J}$ changes both in direction and in magnitude. The conditions follow from $\\nabla\\cdot\\mathbf{J}=0$ and $\\nabla\\times(\\mathbf{J}/\\sigma)=0$, exactly as those for $\\mathbf{D}$ and $\\mathbf{E}$ in Section 3-9: $\\mathbf{J}$ and $\\sigma$ play the roles of $\\mathbf{D}$ and $\\epsilon$.

Change $\\sigma_2/\\sigma_1$ and the angle of incidence; for lossy dielectrics change $\\epsilon_2/\\epsilon_1$ and watch the interface charge.`,
  keyEquations: [
    { tex: '\\nabla\\cdot\\mathbf{J}=0,\\qquad \\nabla\\times\\Big(\\frac{\\mathbf{J}}{\\sigma}\\Big)=0', note: 'governing equations for steady current' },
    { tex: 'J_{1n}=J_{2n}', note: 'normal component continuous (A/m²)' },
    { tex: '\\frac{J_{1t}}{J_{2t}}=\\frac{\\sigma_1}{\\sigma_2}', note: 'tangential components' },
    { tex: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\sigma_2}{\\sigma_1}', note: 'refraction of current lines (Ex. 5-3)' },
    { tex: '\\rho_s=\\Big(\\epsilon_1\\frac{\\sigma_2}{\\sigma_1}-\\epsilon_2\\Big)E_{2n}=\\Big(\\epsilon_1-\\epsilon_2\\frac{\\sigma_1}{\\sigma_2}\\Big)E_{1n}', note: 'interface charge between lossy dielectrics; $\\mathbf{a}_n$ outward from medium 2' },
    { tex: '\\rho_s=\\epsilon_1E_{1n}=D_{1n}', note: 'medium 2 a much better conductor ($\\sigma_2\\gg\\sigma_1$, $\\sigma_1/\\sigma_2\\to0$)' },
  ],
  params: [
    { id: 'lr', label: '\\sigma_2/\\sigma_1', min: -2, max: 2, step: 0.05, value: 0.5, format: pow10 },
    { id: 'a1', label: '\\alpha_1', min: 0, max: 75, step: 1, value: 40, unit: '^\\circ' },
    { id: 'er', label: '\\epsilon_2/\\epsilon_1', min: 0.25, max: 6, step: 0.05, value: 2 },
  ],
  camera: { position: [3.2, -6.6, 2.4], target: [0, 0, -0.1] },

  build(k, p) {
    const r = 10 ** p.lr;
    const a1 = (p.a1 * Math.PI) / 180;
    const { a2, J2 } = refract(a1, r);
    const d1 = V(Math.sin(a1), 0, -Math.cos(a1));
    const d2 = V(Math.sin(a2), 0, -Math.cos(a2));
    const media = twoMedia(k, { Lx: 2.2, Ly: 1.4, h1: 1.5, h2: 1.5 });

    // current lines (a sheaf of streamlines) in three planes y = const
    const lines = [];
    const seeds = [[-0.9, 0], [0, 0], [0.9, 0], [-0.45, -0.9], [0.45, -0.9], [-0.45, 0.9], [0.45, 0.9]];
    for (const [x0, y] of seeds) {
      const s1 = Math.min(1.45 / Math.max(Math.cos(a1), 1e-3), (x0 + 2.2) / Math.max(Math.sin(a1), 1e-3));
      const s2 = Math.min(1.45 / Math.max(Math.cos(a2), 1e-3), (2.2 - x0) / Math.max(Math.sin(a2), 1e-3));
      const enter = V(x0, y, 0);
      const top = enter.clone().addScaledVector(d1, -s1), bot = enter.clone().addScaledVector(d2, s2);
      lines.push(k.line([top, enter, bot], { color: COLORS.J, width: 2.4, opacity: 0.8 }));
      lines.push(k.flow([top, enter], { color: '#e67700', size: 0.032, speed: 0.4, count: 4 }));
      lines.push(k.flow([enter, bot], { color: '#e67700', size: 0.032, speed: 0.4 * J2, count: Math.max(2, Math.round((4 * s2) / s1)) }));
    }
    const streams = k.group(...lines,
      k.label(V(-0.9, 0, 0).addScaledVector(d1, -1.0), '\\mathbf{J}_1', { color: '#b35900', offset: [-20, 0] }),
      k.label(V(-0.9, 0, 0).addScaledVector(d2, 0.9), '\\mathbf{J}_2', { color: '#b35900', offset: [-20, 0] }),
    );

    // pillbox at the interface
    const pc = V(-1.45, -0.9, 0);
    const pill = k.group(
      k.cylinder(pc.clone().add(V(0, 0, -0.18)), pc.clone().add(V(0, 0, 0.18)), 0.3, { color: COLORS.gauss, opacity: 0.35 }),
      k.arrow(pc.clone().add(V(0, 0, 0.62)), [0, 0, -0.4], { color: '#7048e8', label: 'J_{1n}', head: 0.12, shaft: 0.02, labelOffset: [-26, 0] }),
      k.arrow(pc.clone().add(V(0, 0, -0.2)), [0, 0, -0.4 * 1], { color: '#7048e8', label: 'J_{2n}', head: 0.12, shaft: 0.02, labelOffset: [-26, 0] }),
      k.label(pc.clone().add(V(0.42, 0, 0.3)), '\\Delta S', { color: COLORS.gauss }),
    );

    // rectangular contour straddling the interface (in the xz-plane, front)
    const cy = -1.4, x0 = 0.9, x1 = 1.7, h = 0.18;
    const contour = k.group(
      k.line([[x0, cy, -h], [x1, cy, -h], [x1, cy, h], [x0, cy, h], [x0, cy, -h]], { color: COLORS.amp, width: 3.5, dashed: true, dash: 0.07, gap: 0.04 }),
      k.arrow([x0 + 0.05, cy, h + 0.32], [0.5, 0, 0], { color: '#7048e8', label: 'J_{1t}', head: 0.1, shaft: 0.016, labelOffset: [-6, -14] }),
      k.arrow([x0 + 0.05, cy, -h - 0.32], [0.5 * Math.min(2.5, r), 0, 0], { color: '#7048e8', label: 'J_{2t}', head: 0.1, shaft: 0.016, labelOffset: [-6, 14] }),
      k.label([x1 + 0.15, cy, 0], '\\Delta w', { color: COLORS.amp }),
    );

    const normal = k.group(
      k.line([[0, 0, -1.45], [0, 0, 1.45]], { color: COLORS.normal, width: 1.4, dashed: true }),
      a1 > 0.02 ? k.angleArc([0, 0, 0], [0, 0, 1], d1.clone().negate(), 0.6, '\\alpha_1', { color: '#1864ab' }) : null,
      a2 > 0.02 ? k.angleArc([0, 0, 0], [0, 0, -1], d2, 0.6, '\\alpha_2', { color: '#d9480f' }) : null,
    );

    // interface charge (lossy dielectrics)
    const rs = rhoStar(p);
    const n = Math.abs(rs) < 0.02 ? 0 : Math.max(1, Math.round(64 * Math.min(1, Math.abs(rs) / 2)));
    const charge = k.group(
      n ? balls(k, spreadGrid([0, 0, 0.01], [1, 0, 0], [0, 1, 0], 2.1, 1.3, n), { r: 0.055, color: rs > 0 ? COLORS.pos : COLORS.neg }) : null,
      k.label([2.2, 1.4, 0], Math.abs(rs) < 0.02 ? '\\rho_s=0' : rs > 0 ? '\\rho_s>0' : '\\rho_s<0', { color: Math.abs(rs) < 0.02 ? '#495057' : rs > 0 ? COLORS.pos : COLORS.neg, offset: [30, 0] }),
      k.arrow([-1.9, 1.1, 0], [0, 0, 0.5], { color: COLORS.normal, label: '\\mathbf{a}_{n2}', head: 0.1, shaft: 0.014 }),
    );

    return { media, streams, pill, contour, normal, charge };
  },

  steps: [
    {
      title: 'Current crossing an interface',
      text: 'Medium 1 ($\\sigma_1$) above, medium 2 ($\\sigma_2$) below. Away from sources, steady $\\mathbf{J}$ obeys',
      math: '\\begin{gathered}\\nabla\\cdot\\mathbf{J}=0\\iff\\oint_S\\mathbf{J}\\cdot d\\mathbf{s}=0\\\\[4pt] \\nabla\\times\\Big(\\frac{\\mathbf{J}}{\\sigma}\\Big)=0\\iff\\oint_C\\frac1\\sigma\\mathbf{J}\\cdot d\\boldsymbol{\\ell}=0\\end{gathered}',
      show: ['media', 'streams'],
      view: { position: [3.2, -6.6, 2.4], target: [0, 0, -0.1] },
    },
    {
      title: 'Normal component (pillbox)',
      text: 'The normal component of a divergenceless field is continuous: as much current enters the flat pillbox from above as leaves it below.',
      math: 'J_{1n}=J_{2n}\\quad(\\mathrm{A/m^2})',
      add: ['pill'],
      style: { streams: { opacity: 0.3 }, media: { opacity: 0.6 } }, // the pillbox is the topic
    },
    {
      title: 'Tangential component (contour)',
      text: 'The tangential component of the curl-free field $\\mathbf{J}/\\sigma=\\mathbf{E}$ is continuous. Around the thin contour: $J_{1t}\\Delta w/\\sigma_1-J_{2t}\\Delta w/\\sigma_2=0$.',
      math: '\\frac{J_{1t}}{J_{2t}}=\\frac{\\sigma_1}{\\sigma_2}',
      hide: ['pill'],
      add: ['contour'],
      style: { streams: { opacity: 0.3 }, media: { opacity: 0.6 } },
      view: { position: [2.4, -6.8, 1.4], target: [0.4, 0, -0.1] },
    },
    {
      title: 'Refraction of the current lines',
      text: 'Combining both conditions (Ex. 5-3). In the better conductor the lines make the larger angle with the normal. A very good conductor ($\\sigma_2/\\sigma_1\\to0$ on the slider) receives or emits current almost normal to its surface.',
      math: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\sigma_2}{\\sigma_1}',
      hide: ['contour'],
      add: ['normal'],
      view: { position: [0.6, -7.6, 0.8], target: [0, 0, -0.1] },
    },
    {
      title: 'Homogeneous medium: Laplace’s equation',
      text: 'With constant $\\sigma$, $\\nabla\\times\\mathbf{J}=0$, so $\\mathbf{J}=-\\nabla\\psi$ and $\\nabla^2\\psi=0$ with $\\psi=\\sigma V$. Steady-current problems are solved like electrostatic ones — the basis of the **electrolytic tank**.',
      math: '\\mathbf{J}=-\\nabla\\psi,\\qquad\\nabla^2\\psi=0',
    },
    {
      title: 'Lossy dielectrics: interface charge',
      text: 'Interface between two different lossy dielectrics: each medium also has a permittivity. $E_{1t}=E_{2t}$ still holds, but the normal components must satisfy two conditions at once ($\\mathbf{a}_n$ outward from medium 2). Unless $\\sigma_2/\\sigma_1=\\epsilon_2/\\epsilon_1$, a surface charge must exist at the interface.',
      math: '\\begin{gathered}\\sigma_1E_{1n}=\\sigma_2E_{2n},\\quad \\epsilon_1E_{1n}-\\epsilon_2E_{2n}=\\rho_s\\\\[4pt] \\rho_s=\\Big(\\epsilon_1\\frac{\\sigma_2}{\\sigma_1}-\\epsilon_2\\Big)E_{2n}\\\\[4pt] \\phantom{\\rho_s}=\\Big(\\epsilon_1-\\epsilon_2\\frac{\\sigma_1}{\\sigma_2}\\Big)E_{1n}\\end{gathered}',
      add: ['charge'],
      view: { position: [3.2, -6.0, 3.4], target: [0, 0, -0.1] },
    },
    {
      title: 'Medium 2 a much better conductor',
      text: 'If medium 2 is a much better conductor than medium 1 ($\\sigma_2\\gg\\sigma_1$, or $\\sigma_1/\\sigma_2\\to0$), the surface charge between the two media reduces to the familiar result for a conductor surface, Eq. (3-122).',
      math: '\\rho_s=\\epsilon_1E_{1n}=D_{1n}',
    },
  ],

  results(p) {
    const r = 10 ** p.lr;
    const a1 = (p.a1 * Math.PI) / 180;
    const { a2, J2 } = refract(a1, r);
    return [
      { label: '\\alpha_2', value: `${deg(a2).toFixed(1)}^\\circ` },
      { label: 'J_2/J_1', value: J2.toFixed(3) },
      { label: '\\rho_s\\big/\\big(\\epsilon_1J_{n}/\\sigma_1\\big)', value: rhoStar(p).toFixed(3) },
    ];
  },
};
