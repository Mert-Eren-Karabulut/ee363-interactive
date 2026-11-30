// Example 3-12 (Cheng) — point charge +Q at the centre of a dielectric spherical shell: E, V, D, P versus R,
// and the polarization surface charges on the two shell surfaces.
import { COLORS } from '../../engine/colors.js';
import { ROUT, radial, shellDots, shellBody, gaussCircle, graph } from './_shells.js';

const N = 16;
const all = [...Array(N).keys()];

const fields = (p) => {
  const Ri = p.Ri, Ro = Math.max(p.Ro, p.Ri + 0.1), er = p.er;
  const k1 = 1 - 1 / er;
  const E = (R) => (R > Ri && R < Ro ? 1 / (er * R * R) : 1 / (R * R)); // [Q/4πε0]
  const D = (R) => 1 / (R * R); // [Q/4π]
  const P = (R) => (R > Ri && R < Ro ? k1 / (R * R) : 0); // [Q/4π]
  const Vf = (R) => (R >= Ro ? 1 / R : R >= Ri ? k1 / Ro + 1 / (er * R) : k1 / Ro - k1 / Ri + 1 / R);
  return { Ri, Ro, er, k1, E, D, P, Vf };
};

export default {
  id: '3-12',
  section: '3-8',
  title: 'Point charge inside a dielectric shell',
  source: 'book',
  statement: `A positive point charge $Q$ is at the center of a spherical dielectric shell of an inner radius $R_i$ and an outer radius $R_o$. The dielectric constant of the shell is $\\epsilon_r$. Determine $\\mathbf{E}$, $V$, $\\mathbf{D}$, and $\\mathbf{P}$ as functions of the radial distance $R$.

Same geometry as Example 3-11, with the conductor replaced by a dielectric. Use Gauss's law for $\\mathbf{D}$, then $\\mathbf{E}=\\mathbf{D}/\\epsilon$ and $\\mathbf{P}=\\mathbf{D}-\\epsilon_0\\mathbf{E}=\\epsilon_0(\\epsilon_r-1)\\mathbf{E}$ (3-107).`,

  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 8, step: 0.1, value: 3 },
    { id: 'Ri', label: 'R_i', min: 0.35, max: 0.9, step: 0.01, value: 0.55 },
    { id: 'Ro', label: 'R_o', min: 0.5, max: 1.3, step: 0.01, value: 0.95 },
  ],
  camera: { position: [1.3, -6.6, 0.8], target: [1.2, 0, -0.1] },

  build(k, p) {
    const { Ri, Ro, er, k1, E, D, P, Vf } = fields(p);
    const shell = k.group(
      shellBody(k, Ri, Ro, { color: COLORS.dielectric, opacity: 0.55 }, '#1c7c63', '#bfeedd'),
      k.charge([0, 0, 0], 1, { r: 0.08 }),
      k.label([0.05, -0.1, 0.17], '+Q', { color: COLORS.pos, offset: [18, 4] }),
      k.label([(Ri + Ro) / 2 * Math.cos(0.3), -0.1, (Ri + Ro) / 2 * Math.sin(0.3)], '\\epsilon_r', { color: '#1c7c63' }),
    );
    // E lines: all pass in air; only ~1/εr of them continue through the dielectric
    const through = all.filter((i) => Math.floor((i + 1) / er) > Math.floor(i / er));
    const Elines = k.group(radial(k, N, 0.1, Ri, all), radial(k, N, Ro, ROUT, all), radial(k, N, Ri, Ro, through));
    const nb = Math.round(20 + 60 * k1);
    const bound = k1 > 0.02 ? k.group(shellDots(Ri + 0.015, Math.round(nb * 0.6), COLORS.neg), shellDots(Ro + 0.015, nb, COLORS.pos),
      k.label([-Ri * 0.6, -0.1, -Ri * 0.45], '\\rho_{ps}<0', { color: COLORS.neg, size: 15 }),
      k.label([-Ro * 0.8, -0.1, Ro * 0.9], '\\rho_{ps}>0', { color: COLORS.pos, size: 15 })) : k.group();
    const S1 = gaussCircle(k, (Ro + ROUT) / 2 + 0.1, 'S_1');
    const S2 = gaussCircle(k, (Ri + Ro) / 2, 'S_2');
    const S3 = gaussCircle(k, Ri * 0.6, 'S_3', -1.0);
    // radius dimensions: only in the first steps (later the cavity is full of field lines)
    const dims = k.group(
      k.dimension([0, -0.1, 0], [Ri * Math.cos(2.7), -0.1, Ri * Math.sin(2.7)], 'R_i', { color: '#222' }),
      k.dimension([0, -0.1, 0], [Ro * Math.cos(1.25), -0.1, Ro * Math.sin(1.25)], 'R_o', { color: '#222' }),
    );

    const ticks = [{ x: Ri, tex: 'R_i' }, { x: Ro, tex: 'R_o' }];
    const s = Ri * Ri; // normalise to the value just inside R_i
    const plots = k.group(
      graph(k, [1.95, 0, 0.25], 'D_R,\\ \\epsilon_0E_R,\\ P_R', [
        { fn: (R) => Math.min(1.4, E(R) * s), color: COLORS.E },
        { fn: (R) => Math.min(1.4, D(R) * s), color: COLORS.D, dashed: true, width: 2.5 },
        { fn: (R) => Math.min(1.4, P(R) * s), color: COLORS.P, width: 2.5 },
      ], ticks),
      graph(k, [1.95, 0, -1.25], 'V', [{ fn: (R) => Math.min(1.4, Vf(R) * Ri * 0.75), color: COLORS.equip }], ticks),
    );
    return { shell, dims, Elines, bound, S1, S2, S3, plots };
  },

  steps: [
    {
      title: 'A dielectric shell around $+Q$',
      text: 'Spherical symmetry again: $\\mathbf{E}$, $\\mathbf{D}$ and $\\mathbf{P}$ have only radial components. Three regions.',
      math: '\\mathbf{P}=\\mathbf{D}-\\epsilon_0\\mathbf{E}=\\epsilon_0(\\epsilon_r-1)\\mathbf{E}',
      show: ['shell', 'dims'],
    },
    {
      title: '(a) Outside, $R>R_o$',
      text: 'Exactly as in Example 3-11:',
      math: '\\begin{aligned}E_{R1}&=\\frac{Q}{4\\pi\\epsilon_0R^2},\\quad V_1=\\frac{Q}{4\\pi\\epsilon_0R}\\\\ D_{R1}&=\\epsilon_0E_{R1}=\\frac{Q}{4\\pi R^2},\\quad P_{R1}=0\\end{aligned}',
      add: ['S1'],
    },
    {
      title: '(b) In the dielectric, $R_i<R<R_o$',
      text: "Gauss's law for $\\mathbf{D}$ sees only the free charge $Q$, so $D_{R2}$ is the same expression as $D_{R1}$; $E_R$ and $P_R$ jump at $R=R_o$.",
      math: '\\begin{aligned}E_{R2}&=\\frac{Q}{4\\pi\\epsilon_0\\epsilon_rR^2},\\quad D_{R2}=\\frac{Q}{4\\pi R^2}\\\\ P_{R2}&=\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{Q}{4\\pi R^2}\\\\ V_2&=\\frac{Q}{4\\pi\\epsilon_0}\\Big[\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{1}{R_o}+\\frac{1}{\\epsilon_rR}\\Big]\\end{aligned}',
      hide: ['S1'],
      add: ['S2'],
    },
    {
      title: '(c) Inside, $R<R_i$',
      text: 'Same medium as outside, so the same $E_R$, $D_R$ and $P_R=0$. Add to $V_2(R_i)$ the line integral of $E_{R3}$:',
      math: 'V_3=\\frac{Q}{4\\pi\\epsilon_0}\\Big[\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{1}{R_o}-\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{1}{R_i}+\\frac1R\\Big]',
      hide: ['S2'],
      add: ['S3'],
    },
    {
      title: 'Polarization charges',
      text: 'Negative bound charge on the inner surface, positive on the outer, none in the volume. Their field points inward and reduces $\\mathbf{E}$ in the shell: only about $1/\\epsilon_r$ of the $\\mathbf{E}$ lines cross it.',
      math: '\\begin{aligned}\\rho_{ps}\\big|_{R_i}&=-\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{Q}{4\\pi R_i^2}\\\\ \\rho_{ps}\\big|_{R_o}&=\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\frac{Q}{4\\pi R_o^2}\\\\ \\rho_p&=-\\frac{1}{R^2}\\frac{\\partial}{\\partial R}(R^2P_{R2})=0\\end{aligned}',
      show: ['shell', 'Elines', 'bound'],
    },
    {
      title: 'The profiles',
      text: '$D_R$ (dashed) is continuous; $\\epsilon_0E_R$ dips in the dielectric and $P_R=D_R-\\epsilon_0E_R$ exists only there; $V$ is continuous (Fig. 3-21). Compare with Example 3-11, where $E_R$ dropped to zero.',
      show: ['shell', 'Elines', 'bound', 'plots'],
    },
  ],

  results(p) {
    const { Ri, Ro, k1, Vf } = fields(p);
    return [
      { label: '\\rho_{ps}(R_i)\\ [Q/4\\pi R_i^2]', value: (-k1).toFixed(3) },
      { label: '\\rho_{ps}(R_o)\\ [Q/4\\pi R_o^2]', value: k1.toFixed(3) },
      { label: '\\text{total bound charge}', value: `${(-k1 + k1).toFixed(3)}\\,Q` },
      { label: 'V(R_i),\\ V(R_o)\\ [Q/4\\pi\\epsilon_0]', value: `${Vf(Ri).toFixed(3)},\\ ${Vf(Ro).toFixed(3)}` },
    ];
  },

  answer: 'All fields are radial. $D_R=Q/4\\pi R^2$ everywhere; $E_R=Q/4\\pi\\epsilon_0R^2$ in air and $Q/4\\pi\\epsilon_0\\epsilon_rR^2$ in the shell; $P_R=(1-1/\\epsilon_r)Q/4\\pi R^2$ only in the shell. $V$ is given by Eqs. (3-113) and (3-114). Bound surface charge $\\mp(1-1/\\epsilon_r)Q$ sits on the inner and outer surfaces; $\\rho_p=0$.',
};
