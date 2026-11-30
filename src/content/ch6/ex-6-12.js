// Example 6-12 (Cheng) — refraction of H at the boundary of two magnetic media.
import { fmt } from '../../engine/math.js';
import { interfaceLayers, muParam, mu, refract, W, D, T } from './_b-interface.js';

const deg = (x) => (x * 180) / Math.PI;

export default {
  id: '6-12',
  section: '6-10',
  title: 'Refraction of H at a magnetic interface',
  source: 'slides',
  statement: `Two magnetic media with permeabilities $\\mu_1$ and $\\mu_2$ have a common boundary (Fig. 6-20). The magnetic field intensity in medium 1 at the point $P_1$ has a magnitude $H_1$ and makes an angle $\\alpha_1$ with the normal.

Determine the magnitude and the direction of the magnetic field intensity at point $P_2$ in medium 2 ($P_2$ is just across the boundary from $P_1$).`,
  params: [
    muParam('m1', '\\mu_{r1}', 1),
    muParam('m2', '\\mu_{r2}', 3),
    { id: 'a1', label: '\\alpha_1', min: 0, max: 85, step: 1, value: 35, unit: '^\\circ' },
  ],
  camera: { position: [0.9, -6.5, 1.6], target: [0, 0, -0.05] },

  build(k, p) {
    const L = interfaceLayers(k, { mu1: mu(p.m1), mu2: mu(p.m2), a1deg: p.a1 });
    return {
      media: L.media,
      normal: L.normal,
      H: L.H,
      angles: L.angles,
      Bn: L.Bn,
      Hn: L.Hn,
      Ht: L.Ht,
      Blines: L.Blines,
      axes: k.axes({ length: 0.6, origin: [-W - 0.4, -D, -T], labels: true }),
    };
  },

  steps: [
    {
      title: 'Geometry',
      text: 'Medium 1 ($\\mu_1$) above, medium 2 ($\\mu_2$) below. At $P_1$ the field $\\mathbf{H}_1$ makes the angle $\\alpha_1$ with the normal $\\mathbf{a}_{n2}$. Unknown: $H_2$ and $\\alpha_2$ at $P_2$.',
      show: ['axes', 'media', 'normal', 'H', 'angles'],
    },
    {
      title: 'Normal component of B is continuous',
      text: 'From $B_{1n}=B_{2n}$ with $\\mathbf{B}=\\mu\\mathbf{H}$, and $H_{1n}=H_1\\cos\\alpha_1$, $H_{2n}=H_2\\cos\\alpha_2$:',
      math: '\\begin{aligned}&\\mu_1H_{1n}=\\mu_2H_{2n}\\\\ \\Rightarrow\\ &\\mu_1H_1\\cos\\alpha_1=\\mu_2H_2\\cos\\alpha_2\\qquad(1)\\end{aligned}',
      add: ['Bn', 'Hn'],
      dim: ['angles'],
    },
    {
      title: 'Tangential component of H is continuous',
      text: 'Neither medium is a perfect conductor, so there is no surface current, and $H_{1t}=H_1\\sin\\alpha_1$, $H_{2t}=H_2\\sin\\alpha_2$:',
      math: '\\begin{aligned}&H_{1t}=H_{2t}\\\\ \\Rightarrow\\ &H_1\\sin\\alpha_1=H_2\\sin\\alpha_2\\qquad(2)\\end{aligned}',
      hide: ['Bn', 'Hn'],
      add: ['Ht'],
      dim: ['angles'],
    },
    {
      title: 'Direction of $\\mathbf{H}_2$',
      text: 'Divide (2) by (1). This is the refraction law of the magnetic field:',
      math: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\mu_2}{\\mu_1}\\;\\Rightarrow\\;\\alpha_2=\\tan^{-1}\\!\\Big(\\frac{\\mu_2}{\\mu_1}\\tan\\alpha_1\\Big)',
      hide: ['Ht'],
    },
    {
      title: 'Magnitude of $\\mathbf{H}_2$',
      text: 'Use $H_{2t}=H_1\\sin\\alpha_1$ from (2) and $H_{2n}=(\\mu_1/\\mu_2)H_1\\cos\\alpha_1$ from (1):',
      math: '|\\mathbf{H}_2|=\\sqrt{H_{2t}^2+H_{2n}^2}=H_1\\Big[\\sin^2\\alpha_1+\\Big(\\frac{\\mu_1}{\\mu_2}\\cos\\alpha_1\\Big)^2\\Big]^{1/2}',
      add: ['Ht', 'Hn'],
    },
    {
      title: 'Field lines across the boundary',
      extra: true,
      text: 'The **B** lines bend at the interface; each line carries the same normal flux on both sides. The equations are the same as for $\\mathbf{E}$ at a dielectric boundary, with $\\mu$ in place of $\\epsilon$.',
      show: ['axes', 'media', 'normal', 'Blines', 'H', 'angles'],
      view: 'home',
    },
    {
      title: 'Iron and air',
      extra: true,
      text: 'Medium 1 air, medium 2 iron ($\\mu_2\\gg\\mu_1$, drag $\\mu_{r2}$ up): $\\alpha_2\\to90^\\circ$ for any $\\alpha_1$ not close to zero — the field in the iron runs almost parallel to the interface. Medium 1 iron, medium 2 air: $\\alpha_2\\approx0$ — flux leaves the iron almost normal to its surface.',
    },
  ],

  results(p) {
    const m1 = mu(p.m1), m2 = mu(p.m2);
    const f = refract(m1, m2, p.a1);
    return [
      { label: '\\mu_2/\\mu_1', value: fmt(m2 / m1) },
      { label: '\\alpha_2', value: `${deg(f.a2).toFixed(1)}^\\circ` },
      { label: 'H_2', value: `${fmt(f.H2)}\\,H_1` },
      { label: 'B_2', value: `${fmt(f.B2 / f.B1)}\\,B_1` },
    ];
  },

  answer: '$$\\alpha_2=\\tan^{-1}\\Big(\\frac{\\mu_2}{\\mu_1}\\tan\\alpha_1\\Big),\\qquad H_2=H_1\\Big[\\sin^2\\alpha_1+\\Big(\\frac{\\mu_1}{\\mu_2}\\cos\\alpha_1\\Big)^2\\Big]^{1/2}$$',
};
