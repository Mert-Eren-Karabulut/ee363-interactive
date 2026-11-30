// Lecture 6-10 — Boundary conditions for magnetostatic fields.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { interfaceLayers, pillbox, pathABCD, surfaceCurrent, muParam, mu, refract, W, D, T } from './_b-interface.js';

const deg = (x) => (x * 180) / Math.PI;

export default {
  section: '6-10',
  title: 'Boundary Conditions for Magnetostatic Fields',
  statement: `At the interface of two magnetic media, $\\mathbf{B}$ and $\\mathbf{H}$ must satisfy conditions that follow from the two governing equations $\\nabla\\cdot\\mathbf{B}=0$ and $\\nabla\\times\\mathbf{H}=\\mathbf{J}$, applied to a small **pillbox** and a small **closed path** that straddle the interface.

The normal component of $\\mathbf{B}$ is always continuous. The tangential component of $\\mathbf{H}$ jumps only where a surface current $\\mathbf{J}_s$ flows; between ordinary media $\\mathbf{J}_s=0$ and the field lines **refract**.`,
  keyEquations: [
    { tex: 'B_{1n}=B_{2n}\\quad(\\mathrm{T})', note: 'from $\\nabla\\cdot\\mathbf{B}=0$ (pillbox)' },
    { tex: '\\mu_1H_{1n}=\\mu_2H_{2n}', note: 'linear & isotropic media, $\\mathbf{B}_1=\\mu_1\\mathbf{H}_1$, $\\mathbf{B}_2=\\mu_2\\mathbf{H}_2$' },
    { tex: 'H_{1t}-H_{2t}=J_{sn}\\quad(\\mathrm{A/m})', note: '$J_{sn}$: surface current density on the interface normal to the contour' },
    { tex: '\\mathbf{a}_{n2}\\times(\\mathbf{H}_1-\\mathbf{H}_2)=\\mathbf{J}_s\\quad(\\mathrm{A/m})', note: '$\\mathbf{a}_{n2}$: outward unit normal from medium 2 at the interface' },
    { tex: 'H_{1t}=H_{2t}', note: 'both conductivities finite: no free surface current' },
  ],
  params: [
    muParam('m1', '\\mu_{r1}', 1),
    muParam('m2', '\\mu_{r2}', 3),
    { id: 'a1', label: '\\alpha_1', min: 0, max: 80, step: 1, value: 35, unit: '^\\circ' },
    { id: 'Js', label: 'J_{sn}', min: -0.8, max: 0.8, step: 0.02, value: 0, hint: 'surface current, in units of H₁' },
  ],
  camera: { position: [0.9, -6.5, 1.6], target: [0, 0, -0.05] },

  build(k, p) {
    const m1 = mu(p.m1), m2 = mu(p.m2);
    const L = interfaceLayers(k, { mu1: m1, mu2: m2, a1deg: p.a1, Jsn: p.Js });
    const f = L.f;

    // pillbox with B1, B2 through its faces
    const cx = -1.45;
    const sB = 1.0 / Math.max(f.B1, f.B2);
    const pill = k.group(
      pillbox(k, cx),
      k.arrow([cx, 0, 0.14], L.d1.clone().multiplyScalar(sB * f.B1), { color: COLORS.B, label: '\\mathbf{B}_1', head: 0.2, shaft: 0.032 }),
      k.arrow(V(cx, 0, -0.14).addScaledVector(L.d2, -sB * f.B2), L.d2.clone().multiplyScalar(sB * f.B2), { color: COLORS.B, head: 0.2, shaft: 0.032 }),
      k.label(V(cx, 0, -0.14).addScaledVector(L.d2, -sB * f.B2 - 0.15), '\\mathbf{B}_2', { color: COLORS.B }),
    );

    // closed path abcda with H1, H2 along its long sides
    const px = 1.5;
    const path = k.group(
      pathABCD(k, px),
      k.arrow([px - 0.25, 0, 0.16], L.d1.clone().multiplyScalar(0.7), { color: COLORS.H, label: '\\mathbf{H}_1', head: 0.15, shaft: 0.022 }),
      k.arrow(V(px - 0.25, 0, -0.16).addScaledVector(L.d2, -Math.min(0.7 * f.H2, 1.2)), L.d2.clone().multiplyScalar(Math.min(0.7 * f.H2, 1.2)), { color: COLORS.H, head: 0.15, shaft: 0.022 }),
      k.label(V(px - 0.25, 0, -0.16).addScaledVector(L.d2, -Math.min(0.7 * f.H2, 1.2) - 0.15), '\\mathbf{H}_2', { color: COLORS.H }),
    );

    return {
      axes: k.axes({ length: 0.6, origin: [-W - 0.4, -D, -T], labels: true }),
      media: L.media,
      normal: L.normal,
      pill,
      path,
      Js: surfaceCurrent(k, p.Js),
      H: L.H, Ht: L.Ht, Hn: L.Hn, Bn: L.Bn, Bvec: L.Bvec,
      angles: L.angles,
      Blines: L.Blines,
    };
  },

  steps: [
    {
      title: 'Two magnetic media',
      text: 'A plane interface separates medium 1 ($\\mu_1$, top) from medium 2 ($\\mu_2$, bottom). $\\mathbf{a}_{n2}$ is the outward unit normal from medium 2.',
      show: ['axes', 'media', 'normal'],
    },
    {
      title: 'Pillbox: $\\nabla\\cdot\\mathbf{B}=0$',
      text: 'Apply the divergence theorem to a flat pillbox of face area $\\Delta S$. As $\\Delta h\\to0$ the side wall contributes nothing, so the flux in through the bottom equals the flux out through the top.',
      math: '\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=(\\mathbf{B}_1\\cdot\\mathbf{a}_{n2}+\\mathbf{B}_2\\cdot\\mathbf{a}_{n1})\\Delta S=0\\;\\Rightarrow\\;B_{1n}=B_{2n}',
      add: ['pill'],
      hide: ['normal'],
    },
    {
      title: 'Normal components',
      text: 'For linear media $\\mathbf{B}=\\mu\\mathbf{H}$. The normal **B** is continuous, so the normal **H** jumps by the ratio of the permeabilities.',
      math: '\\mu_1H_{1n}=\\mu_2H_{2n}',
      hide: ['pill'],
      add: ['Bn', 'Hn', 'H', 'normal'],
      view: { position: [0.2, -6.4, 0.9], target: [-0.3, 0, 0] },
    },
    {
      title: 'Closed path: $\\oint\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I$',
      text: 'Take the path $abcda$ with sides $\\Delta w$ parallel to the interface and $bc=da=\\Delta h\\to0$. The only current enclosed is a surface current $J_{sn}$ normal to the path. Try the $J_{sn}$ slider.',
      math: '\\oint_{abcda}\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=\\mathbf{H}_1\\cdot\\Delta\\mathbf{w}+\\mathbf{H}_2\\cdot(-\\Delta\\mathbf{w})=J_{sn}\\Delta w\\;\\Rightarrow\\;H_{1t}-H_{2t}=J_{sn}',
      show: ['axes', 'media', 'normal', 'path', 'Js', 'Ht', 'H'],
      dim: ['H'],
      view: { position: [1.3, -6.6, 1.4], target: [0.3, 0, 0] },
    },
    {
      title: 'Vector form',
      text: 'Direction and magnitude together: the jump of tangential $\\mathbf{H}$ equals the surface current, with $\\mathbf{a}_{n2}$ pointing from medium 2 into medium 1. Positive $J_{sn}$ here flows along $+\\mathbf{a}_y$, into the screen.',
      math: '\\mathbf{a}_{n2}\\times(\\mathbf{H}_1-\\mathbf{H}_2)=\\mathbf{J}_s\\quad(\\mathrm{A/m})',
      view: { position: [3.6, -5.6, 2.6], target: [0, 0, 0] },
      dim: ['H'],
    },
    {
      title: 'Ordinary media: no surface current',
      text: 'When the conductivities of both media are **finite**, currents are defined by volume current densities and free surface currents do not exist at the interface ($J_{sn}=0$: set the slider to zero). So the tangential component of $\\mathbf{H}$ is continuous across the boundary of almost all physical media; it is discontinuous only at an interface with an ideal perfect conductor (superconductor).',
      math: 'H_{1t}=H_{2t}',
      show: ['axes', 'media', 'normal', 'Blines', 'H'],
      style: { Blines: { opacity: 0.5 } },
      view: 'home',
    },
    {
      title: 'Refraction of the field lines',
      extra: true,
      text: 'Dividing $H_{1t}=H_{2t}$ by $\\mu_1H_{1n}=\\mu_2H_{2n}$ gives the refraction law (derived on the slides in Example 6-12). The blue lines are **B** lines; each crosses the interface with the same normal flux.',
      math: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\mu_2}{\\mu_1}',
      add: ['angles'],
      style: { Blines: { opacity: 0.45 } },
    },
    {
      title: 'Air and iron',
      extra: true,
      text: 'Make medium 2 ferromagnetic ($\\mu_{r2}\\to1000$): $\\alpha_2\\to90^\\circ$, the field inside the iron runs almost parallel to the surface. Make medium 1 the iron instead: $\\alpha_2\\to0$, flux leaves iron almost normal to its surface.',
      show: ['axes', 'media', 'normal', 'Blines', 'H', 'angles'],
    },
  ],

  results(p) {
    const m1 = mu(p.m1), m2 = mu(p.m2);
    const f = refract(m1, m2, p.a1, p.Js);
    return [
      { label: '\\mu_2/\\mu_1', value: fmt(m2 / m1) },
      { label: '\\alpha_2', value: `${deg(f.a2).toFixed(1)}^\\circ` },
      { label: 'H_2/H_1', value: fmt(f.H2) },
      { label: 'B_2/B_1', value: fmt(f.B2 / f.B1) },
      { label: 'B_{1n}=B_{2n}', value: `${fmt(f.Bn / f.B1)}\\,B_1` },
    ];
  },
};
