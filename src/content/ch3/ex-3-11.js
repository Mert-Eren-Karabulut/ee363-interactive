// Example 3-11 (Cheng) — point charge +Q at the centre of a conducting spherical shell: E and V versus R.
import { COLORS } from '../../engine/colors.js';
import { ROUT, radial, shellDots, shellBody, gaussCircle, graph } from './_shells.js';

const N = 16;
const all = [...Array(N).keys()];

const fields = (p) => {
  const Ri = p.Ri, Ro = Math.max(p.Ro, p.Ri + 0.1);
  const E = (R) => (R < Ri ? 1 / (R * R) : R < Ro ? 0 : 1 / (R * R)); // [Q/4πε0]
  const Vf = (R) => (R >= Ro ? 1 / R : R >= Ri ? 1 / Ro : 1 / R + 1 / Ro - 1 / Ri);
  return { Ri, Ro, E, Vf };
};

export default {
  id: '3-11',
  section: '3-6',
  title: 'Point charge inside a conducting shell',
  source: 'book',
  statement: `A positive point charge $Q$ is at the center of a spherical conducting shell of an inner radius $R_i$ and an outer radius $R_o$. Determine $\\mathbf{E}$ and $V$ as functions of the radial distance $R$.

Spherical symmetry: find $\\mathbf{E}=\\mathbf{a}_RE_R$ with Gauss's law in three regions, then $V$ by integrating from infinity.`,

  params: [
    { id: 'Ri', label: 'R_i', min: 0.35, max: 0.9, step: 0.01, value: 0.55 },
    { id: 'Ro', label: 'R_o', min: 0.5, max: 1.3, step: 0.01, value: 0.95 },
  ],
  camera: { position: [1.3, -6.6, 0.8], target: [1.2, 0, -0.1] },

  build(k, p) {
    const { Ri, Ro, E, Vf } = fields(p);
    const shell = k.group(
      shellBody(k, Ri, Ro, { color: COLORS.conductor, metal: true }, '#333'),
      k.charge([0, 0, 0], 1, { r: 0.08 }),
      k.label([0.05, -0.1, 0.17], '+Q', { color: COLORS.pos, offset: [18, 4] }),
    );
    const induced = k.group(shellDots(Ri + 0.015, 60, COLORS.neg), shellDots(Ro + 0.015, 140, COLORS.pos),
      k.label([-Ri * 0.75, -0.1, -Ri * 0.45], '-Q', { color: COLORS.neg }), k.label([-Ro * 0.75, -0.1, Ro * 0.85], '+Q', { color: COLORS.pos }));
    const outer = radial(k, N, Ro, ROUT, all);
    const inner = radial(k, N, 0.1, Ri, all);
    const S1 = gaussCircle(k, (Ro + ROUT) / 2 + 0.1, 'S_1');
    const S2 = gaussCircle(k, (Ri + Ro) / 2, 'S_2');
    const S3 = gaussCircle(k, Ri * 0.6, 'S_3', -1.0);
    // radius dimensions: only in the first steps (later the cavity is full of field lines)
    const dims = k.group(
      k.dimension([0, -0.1, 0], [Ri * Math.cos(2.7), -0.1, Ri * Math.sin(2.7)], 'R_i', { color: '#222' }),
      k.dimension([0, -0.1, 0], [Ro * Math.cos(1.25), -0.1, Ro * Math.sin(1.25)], 'R_o', { color: '#222' }),
    );

    const ticks = [{ x: Ri, tex: 'R_i' }, { x: Ro, tex: 'R_o' }];
    const plots = k.group(
      graph(k, [1.95, 0, 0.25], 'E_R', [{ fn: (R) => Math.min(1.4, E(R) * Ri * Ri), color: COLORS.E }], ticks),
      graph(k, [1.95, 0, -1.25], 'V', [{ fn: (R) => Math.min(1.4, Vf(R) * Ri * 0.75), color: COLORS.equip }], ticks),
    );
    return { shell, dims, induced, outer, inner, S1, S2, S3, plots };
  },

  steps: [
    {
      title: 'The geometry',
      text: 'Three regions: (a) $R>R_o$, (b) $R_i<R<R_o$ (inside the conductor), (c) $R<R_i$. Use concentric spherical Gaussian surfaces.',
      show: ['shell', 'dims'],
    },
    {
      title: '(a) Outside, $R>R_o$',
      text: 'Surface $S_1$ encloses $Q$: the field is that of the point charge alone. The potential referred to infinity:',
      math: '\\begin{aligned}E_{R1}&=\\frac{Q}{4\\pi\\epsilon_0R^2}\\\\ V_1&=-\\int_\\infty^R E_{R1}\\,dR=\\frac{Q}{4\\pi\\epsilon_0R}\\end{aligned}',
      add: ['outer', 'S1'],
    },
    {
      title: '(b) In the conductor, $R_i<R<R_o$',
      text: '$\\mathbf{E}=0$ inside a conductor, so $S_2$ must enclose zero net charge: $-Q$ is induced on the inner surface and $+Q$ on the outer surface. The shell is an equipotential body.',
      math: 'E_{R2}=0,\\qquad V_2=V_1\\big|_{R=R_o}=\\frac{Q}{4\\pi\\epsilon_0R_o}',
      hide: ['S1', 'dims'],
      add: ['induced', 'S2'],
    },
    {
      title: '(c) In the cavity, $R<R_i$',
      text: '$S_3$ encloses only $Q$, so the field is again that of the point charge. The constant $C$ makes $V_3(R_i)=V_2$:',
      math: '\\begin{aligned}E_{R3}&=\\frac{Q}{4\\pi\\epsilon_0R^2},\\qquad V_3=\\frac{Q}{4\\pi\\epsilon_0R}+C\\\\ C&=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_o}-\\frac{1}{R_i}\\Big)\\\\ V_3&=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac1R+\\frac{1}{R_o}-\\frac{1}{R_i}\\Big)\\end{aligned}',
      hide: ['S2'],
      add: ['inner', 'S3'],
    },
    {
      title: '$E_R$ and $V$ versus $R$',
      text: '$E_R$ jumps at the surfaces (Fig. 3-19b); $V$ is continuous (Fig. 3-19c) — a jump in $V$ would mean an infinite $E$. Change $R_i$ and $R_o$.',
      show: ['shell', 'induced', 'outer', 'inner', 'plots'],
    },
  ],

  results(p) {
    const { Ri, Ro, Vf } = fields(p);
    return [
      { label: 'V_2=V(R_i)\\ [Q/4\\pi\\epsilon_0]', value: Vf(Ri).toFixed(3) },
      { label: 'V(R_o)', value: (1 / Ro).toFixed(3) },
      { label: '\\text{induced: } -Q \\text{ at } R_i,\\ +Q \\text{ at } R_o', value: '\\checkmark' },
    ];
  },

  answer: '$$E_R=\\frac{Q}{4\\pi\\epsilon_0R^2}\\ (R<R_i,\\ R>R_o),\\qquad E_R=0\\ (R_i<R<R_o)$$ $$V=\\frac{Q}{4\\pi\\epsilon_0R}\\ (R\\ge R_o),\\quad \\frac{Q}{4\\pi\\epsilon_0R_o}\\ (R_i\\le R\\le R_o),\\quad \\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac1R+\\frac1{R_o}-\\frac1{R_i}\\Big)\\ (R\\le R_i)$$',
};
