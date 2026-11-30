// Problem P.5-17 (Cheng) — resistance of a truncated conical block (non-uniform cross-section).
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, sph, fmtSI } from '../../engine/math.js';
import { lathe, particles, rng } from './_helpers.js';

const SC = 0.7; // scene units per cm
const SIGMA_CU = 5.8e7;

const geom = (p) => {
  const R1 = p.R1, R2 = Math.max(p.R2, p.R1 + 0.5);
  return { R1, R2, t0: (p.t0 * Math.PI) / 180, A: R1 * SC, B: R2 * SC };
};
const arc = (R, t0, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (t0 * i) / n; return [R * Math.sin(t), R * Math.cos(t)]; });

export default {
  id: 'P5-17',
  section: '5-7',
  title: 'Resistance of a truncated conical block',
  source: 'book',
  bookPage: 223,
  statement: `A homogeneous material of uniform conductivity $\\sigma$ is shaped like a truncated conical block defined in spherical coordinates by
$$R_1\\le R\\le R_2,\\qquad 0\\le\\theta\\le\\theta_0.$$
Determine the resistance between the $R=R_1$ and $R=R_2$ surfaces. The cross-section grows like $R^2$: a conductor of **non-uniform** cross-section.`,

  params: [
    { id: 'R1', label: 'R_1', min: 0.5, max: 2.5, step: 0.05, value: 1, unit: '\\text{cm}' },
    { id: 'R2', label: 'R_2', min: 1.5, max: 4, step: 0.05, value: 3, unit: '\\text{cm}' },
    { id: 't0', label: '\\theta_0', min: 10, max: 80, step: 1, value: 30, unit: '^\\circ' },
  ],
  camera: { position: [3.3, -2.7, 2.5], target: [0, 0, 1.35] },

  build(k, p) {
    const { A, B, t0 } = geom(p);
    const Vn = (R) => (1 / R - 1 / B) / (1 / A - 1 / B); // V/V0, V0 on the inner face
    const profile = [[0, A], ...arc(A, t0).slice(1), ...arc(B, t0).reverse()];
    // the block with a cut-away quarter
    const mk = (mat) => lathe(k, profile, mat, 72, 0, 1.5 * Math.PI);
    const plain = mk({ color: '#c8834a', metal: true, rough: 0.45 });
    const colored = mk({ color: '#ffffff', rough: 0.7 });
    k.colorMesh(colored, (w) => Vn(w.length()), { map: 'potential', range: [0, 1] });
    // cut faces (planes φ = π/4 and φ = 2π) so the inside is visible
    const sector = (phi) => {
      const shape = new THREE.Shape();
      const pts = [...arc(A, t0), ...arc(B, t0).reverse()];
      shape.moveTo(pts[0][0], pts[0][1]);
      for (const [x, y] of pts.slice(1)) shape.lineTo(x, y);
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(Math.PI / 2); // (x, y) → (x, 0, y)
      geo.rotateZ(phi);
      return geo;
    };
    const faces = k.group(...[0, 1.5 * Math.PI].map((phi) => {
      const m = k.mesh(sector(phi), { color: '#ffffff', rough: 0.7, side: 'double' });
      k.colorMesh(m, (w) => Vn(w.length()), { map: 'potential', range: [0, 1] });
      return m;
    }));
    // the plain (copper) block gets its own filled cut faces, so it never looks hollow
    plain.add(...[0, 1.5 * Math.PI].map((phi) => k.mesh(sector(phi), { color: '#c8834a', metal: true, rough: 0.45, side: 'double' })));

    // electrodes on the spherical faces
    const cap = (R, color) => lathe(k, arc(R * (R === A ? 0.996 : 1.004), t0), { color, metal: true }, 72, 0, 1.5 * Math.PI);
    const electrodes = k.group(cap(A, '#e8590c'), cap(B, COLORS.conductor),
      k.label(sph(A, t0, 0).add(V(0.3, 0, -0.05)), 'V_0', { color: '#c2410c', occlude: true }),
      k.label(sph(B, 0, 0).add(V(0, 0, 0.25)), 'V=0', { color: '#343a40', occlude: true }),
    );

    const dims = k.group(
      k.line([[0, 0, 0], sph(B * 1.15, 0, 0)], { color: '#868e96', width: 1.5, dashed: true }),
      k.line([[0, 0, 0], sph(B, t0, -0.3 * Math.PI)], { color: '#868e96', width: 1.5, dashed: true }),
      k.angleArc([0, 0, 0], [0, 0, 1], sph(1, t0, -0.3 * Math.PI), 0.32, '\\theta_0', { color: '#444' }),
      k.label(sph(A, t0, -0.3 * Math.PI), 'R_1', { color: '#444', offset: [-22, 0], occlude: true }),
      k.label(sph(B, t0, -0.3 * Math.PI), 'R_2', { color: '#444', offset: [-22, 0], occlude: true }),
      k.label([0, 0, -0.15], 'O', { color: '#444', bg: 'none' }),
      k.unitVectors(sph(0.55 * A + 0.45 * B, t0 * 0.5, -0.25 * Math.PI), 'sph', { length: 0.32 }),
    );

    // radial current, dR/dt ∝ 1/R²  ⇒  R³ = R1³ + (R2³ − R1³)τ
    const dirs = [[0, 0]];
    for (const f of [0.35, 0.7, 0.95]) dirs.push([f * t0, -0.03], [f * t0, 1.5 * Math.PI + 0.03]);
    const per = 5, N = dirs.length * per;
    const rnd = rng(11);
    const ph = Array.from({ length: N }, (_, i) => (i % per) / per + 0.1 * rnd());
    const flow = particles(k, N, (i, t, out) => {
      const [th, phi] = dirs[Math.floor(i / per)];
      const tau = (t / 3 + ph[i]) % 1;
      const R = Math.cbrt(A ** 3 + (B ** 3 - A ** 3) * tau);
      out.copy(sph(R, th, phi));
    }, { r: 0.035, color: COLORS.J });
    const current = k.group(flow, ...dirs.map(([th, phi]) => k.line([sph(A, th, phi), sph(B, th, phi)], { color: COLORS.J, width: 2, opacity: 0.7 })),
      k.label(sph(B, t0, 0.1 * Math.PI).add(V(0.45, 0, 0.1)), '\\mathbf{J}=\\mathbf{a}_R\\,J_R(R)', { color: '#b35900', occlude: true }));

    // integration surface: spherical cap at radius R
    const Rm = 0.55 * A + 0.45 * B;
    const surf = k.group(
      lathe(k, arc(Rm, t0), { color: COLORS.gauss, opacity: 0.6 }, 72, -0.5 * Math.PI, 0.5 * Math.PI),
      k.label(sph(Rm, t0, -0.1 * Math.PI).add(V(0.35, 0, 0)), 'S:\\ R=\\text{const}', { color: COLORS.gauss, occlude: true }),
      k.arrow(sph(Rm, 0.5 * t0, -0.25 * Math.PI), sph(0.5, 0.5 * t0, -0.25 * Math.PI), { color: COLORS.diff, label: 'd\\mathbf{s}', head: 0.1, shaft: 0.016 }),
    );

    k.legend('potential', [0, 1], 'V/V_0', { layer: 'colored' });
    return { plain, colored, faces, electrodes, dims, current, surf };
  },

  steps: [
    {
      title: 'Geometry',
      text: 'The block is bounded by two spheres and a cone: **spherical coordinates** fit. The cross-section through which current flows grows like $R^2$, so $R=\\ell/\\sigma S$ cannot be used.',
      show: ['plain', 'dims'],
      view: { position: [3.3, -2.7, 2.5], target: [0, 0, 1.35] },
    },
    {
      title: 'Assume $V_0$ and solve Laplace’s equation',
      text: 'Electrodes on the spherical faces: $V(R_1)=V_0$, $V(R_2)=0$. By symmetry $V=V(R)$ only.',
      math: '\\frac{1}{R^2}\\frac{d}{dR}\\Big(R^2\\frac{dV}{dR}\\Big)=0\\;\\Rightarrow\\;V=\\frac{c_1}{R}+c_2',
      hide: ['plain'],
      add: ['colored', 'faces', 'electrodes'],
    },
    {
      title: 'Potential and field',
      text: 'Apply the two boundary conditions. The equipotentials are spheres; $\\mathbf{E}$ and $\\mathbf{J}$ are radial and fall off like $1/R^2$.',
      math: '\\begin{gathered}V=V_0\\,\\frac{1/R-1/R_2}{1/R_1-1/R_2}\\\\[4pt] \\mathbf{E}=-\\nabla V=\\mathbf{a}_R\\frac{V_0}{R^2(1/R_1-1/R_2)}\\end{gathered}',
      add: ['current'],
      hide: ['dims'],
    },
    {
      title: 'Total current',
      text: 'Integrate $\\mathbf{J}=\\sigma\\mathbf{E}$ over any spherical cap $R=$ const inside the block — the result does not depend on $R$.',
      math: '\\begin{aligned}I&=\\int_S\\sigma\\mathbf{E}\\cdot d\\mathbf{s},\\quad d\\mathbf{s}=\\mathbf{a}_RR^2\\sin\\theta\\,d\\theta\\,d\\phi\\\\ &=\\frac{\\sigma V_0}{1/R_1-1/R_2}\\int_0^{2\\pi}\\!\\!\\int_0^{\\theta_0}\\sin\\theta\\,d\\theta\\,d\\phi\\\\ &=\\frac{2\\pi\\sigma V_0(1-\\cos\\theta_0)}{1/R_1-1/R_2}\\end{aligned}',
      show: ['colored', 'faces', 'electrodes', 'current', 'surf'],
      view: { position: [2.8, -2.6, 3.0], target: [0, 0, 1.35] },
    },
    {
      title: 'Resistance',
      text: 'Check: for $\\theta_0\\to\\pi$ the block becomes a full spherical shell and $R\\to(1/R_1-1/R_2)/4\\pi\\sigma$ (Problem P.5-15).',
      math: 'R=\\frac{V_0}{I}=\\frac{1}{2\\pi\\sigma(1-\\cos\\theta_0)}\\Big(\\frac{1}{R_1}-\\frac{1}{R_2}\\Big)',
      show: ['colored', 'faces', 'electrodes', 'current', 'dims'],
      view: { position: [3.3, -2.7, 2.5], target: [0, 0, 1.35] },
    },
  ],

  results(p) {
    const { R1, R2, t0 } = geom(p);
    const g = (1 / R1 - 1 / R2) * 100; // 1/m
    const R = g / (2 * Math.PI * SIGMA_CU * (1 - Math.cos(t0)));
    return [
      { label: '1-\\cos\\theta_0', value: (1 - Math.cos(t0)).toFixed(3) },
      { label: 'R\\ (\\text{copper})', value: fmtSI(R, '\\Omega') },
    ];
  },

  answer: '$$R=\\frac{1}{2\\pi\\sigma(1-\\cos\\theta_0)}\\Big(\\frac{1}{R_1}-\\frac{1}{R_2}\\Big)\\quad(\\Omega)$$',
};
