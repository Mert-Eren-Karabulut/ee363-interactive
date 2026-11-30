// Example 6-10 (Cheng, solved in the slides) — toroidal ferromagnetic core with an air gap.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fromCyl, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { ampPath, resistor, source, COPPER } from './_a-helpers.js';

const R0 = 1.3; // mean radius in the scene (r0 = 10 cm)
const AS = 0.2; // cross-section radius in the scene (a = 1 cm, drawn larger)
const R0_SI = 0.1, A_SI = 0.01;
const GAPX = 6; // the gap is drawn 6× wider than to scale

function solve(p) {
  const mu = p.mur * MU0, lg = p.lg * 1e-3, NI = p.N * p.I0;
  const lf = 2 * Math.PI * R0_SI - lg;
  const Bf = (MU0 * mu * NI) / (MU0 * lf + mu * lg);
  const S = Math.PI * A_SI * A_SI;
  const Rf = lf / (mu * S), Rg = lg / (MU0 * S);
  return { Bf, Hf: Bf / mu, Hg: Bf / MU0, Rf, Rg, Phi: NI / (Rf + Rg), NI, lf };
}

export default {
  id: '6-10',
  section: '6-8',
  title: 'Toroidal core with an air gap',
  source: 'slides',
  statement: `Assume that $N$ turns of wire are wound around a toroidal core of a ferromagnetic material with permeability $\\mu$. The core has a mean radius $r_o$, a circular cross section of radius $a$ ($a\\ll r_o$), and a narrow air gap of length $\\ell_g$, as shown in Fig. 6-13. A steady current $I_o$ flows in the wire. Determine (a) the magnetic flux density, $\\mathbf{B}_f$, in the ferromagnetic core; (b) the magnetic field intensity, $\\mathbf{H}_f$, in the core; and (c) the magnetic field intensity, $\\mathbf{H}_g$, in the air gap.

Live values use $r_o=10$ cm and $a=1$ cm.`,
  params: [
    { id: 'mur', label: '\\mu_r', min: 100, max: 5000, step: 50, value: 1000 },
    { id: 'lg', label: '\\ell_g', min: 0.2, max: 10, step: 0.1, value: 2, unit: '\\text{mm}' },
    { id: 'N', label: 'N', min: 50, max: 1000, step: 10, value: 500 },
    { id: 'I0', label: 'I_o', min: 0.1, max: 5, step: 0.1, value: 1, unit: '\\text{A}' },
  ],
  camera: { position: [2.4, -3.6, 2.8], target: [0, 0, 0] },

  build(k, p) {
    const s = solve(p);
    const gap = Math.max(0.03, p.lg * 0.013 * GAPX); // scene length of the gap
    const ga = gap / R0; // angular width of the gap, centred at φ = 0
    const core = k.torus(R0, AS, { color: COLORS.core, arc: 2 * Math.PI - ga, radial: 140 });
    core.rotation.z = ga / 2;
    // gap faces
    const faceN = (ph) => V(-Math.sin(ph), Math.cos(ph), 0);
    const faces = k.group(
      k.disk(V(R0 * Math.cos(ga / 2), R0 * Math.sin(ga / 2), 0), AS, faceN(ga / 2), { color: '#5d4037', polygonOffset: -1 }),
      k.disk(V(R0 * Math.cos(-ga / 2), R0 * Math.sin(-ga / 2), 0), AS, faceN(-ga / 2), { color: '#5d4037', polygonOffset: -1 }),
    );
    // the core cut open along its mid-plane z = 0 (top half removed, filled cut face; the removed
    // half is drawn as a faint ghost) so that C and the flux lines in the mid-plane are visible
    const ZC = -0.012;
    const keepTop = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -ZC)];   // keeps z ≥ ZC
    const keepBot = [new THREE.Plane(new THREE.Vector3(0, 0, -1), ZC)];   // keeps z ≤ ZC
    const solid = k.torus(R0, AS, { color: COLORS.core, arc: 2 * Math.PI - ga, radial: 140 });
    solid.rotation.z = ga / 2;
    k.section(solid, { remove: [{ normal: [0, 0, 1], point: [0, 0, ZC] }], cap: '#a1887f' });
    const ghost = k.torus(R0, AS, { color: COLORS.core, opacity: 0.18, arc: 2 * Math.PI - ga, radial: 140 });
    ghost.rotation.z = ga / 2;
    ghost.material.clippingPlanes = keepTop;
    const cutFaces = k.group(
      k.disk(V(R0 * Math.cos(ga / 2), R0 * Math.sin(ga / 2), 0), AS, faceN(ga / 2), { color: '#5d4037' }),
      k.disk(V(R0 * Math.cos(-ga / 2), R0 * Math.sin(-ga / 2), 0), AS, faceN(-ga / 2), { color: '#5d4037' }),
    );
    cutFaces.traverse((m) => { if (m.isMesh) m.material.clippingPlanes = keepBot; });
    const coreCut = k.group(solid, ghost, cutFaces);
    coreCut.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    // winding on the left half (ψ = −n t → B along +a_φ for current along +t)
    const n = Math.max(12, Math.min(70, Math.round(p.N / 10)));
    const t0 = 0.55 * Math.PI, t1 = 1.45 * Math.PI, ra = AS * 1.12;
    const pts = [];
    const M = n * 18;
    for (let i = 0; i <= M; i++) {
      const t = t0 + ((t1 - t0) * i) / M, psi = -2 * Math.PI * n * (i / M);
      const r = R0 + ra * Math.cos(psi);
      pts.push(V(r * Math.cos(t), r * Math.sin(t), ra * Math.sin(psi)));
    }
    const lead = (q, dir) => [q, q.clone().add(dir)];
    const winding = k.group(
      k.line(pts, { color: COPPER, width: 2.4 }),
      k.flow(pts, { count: 2 * n, size: 0.022, speed: 0.6 }),
      k.line(lead(pts[0], V(-0.35, -0.35, 0)), { color: COPPER, width: 2.4 }),
      k.line(lead(pts[pts.length - 1], V(-0.35, 0.35, 0)), { color: COPPER, width: 2.4 }),
      k.label(pts[0].clone().add(V(-0.45, -0.45, 0)), 'I_o', { color: COLORS.J }),
      k.label(V(-R0 - 0.45, 0, 0.3), 'N\\ \\text{turns}', { color: COPPER, size: 15 }),
    );
    const dims = k.group(
      k.dimension([0, 0, 0], [R0 * Math.cos(2.3), R0 * Math.sin(2.3), 0], 'r_o', { color: '#444' }),
      k.label(V(R0 + AS + 0.3, 0, 0), '\\ell_g', { color: '#444' }),
      k.label(V(R0 + 0.1, -0.5, -AS - 0.35), '\\text{gap drawn } 6\\times\\text{ wider}', { color: '#777', size: 13 }),
    );
    const C = k.group(ampPath(k, k.circle([0, 0, 0], R0, [0, 0, 1], 180)), k.label([R0 * Math.cos(-1.9), R0 * Math.sin(-1.9), 0], 'C', { color: COLORS.amp, offset: [0, -14] }));

    // B lines: the same Bf in core and gap (no leakage, no fringing)
    const Bfn = (x) => fromCyl(x, 0, 1, 0);
    const Bl = k.group(
      k.fieldLines(Bfn, [[R0, 0, 0], [R0 - 0.5 * AS, 0, 0], [R0 + 0.5 * AS, 0, 0], [R0, 0, 0.55 * AS], [R0, 0, -0.55 * AS]], { color: COLORS.B, width: 2.6, arrows: 5, step: 0.03, maxSteps: 1200 }),
      k.label(V(-R0 * 0.7, -R0 * 0.7, AS + 0.15), '\\mathbf{B}_f=\\mathbf{B}_g=\\mathbf{a}_\\phi B_f', { color: COLORS.B }),
    );
    // leakage and fringing (neglected)
    const fr = k.group();
    const pA = V(R0 * Math.cos(ga / 2), R0 * Math.sin(ga / 2), 0), pB = V(R0 * Math.cos(-ga / 2), R0 * Math.sin(-ga / 2), 0);
    for (const [dz, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = pB.clone().sub(pA).normalize();
      const bul = k.curve((u) => {
        const q = pA.clone().lerp(pB, u).addScaledVector(t, (u - 0.5) * 0.3); // start a bit inside the faces
        const b = 0.85 * AS + Math.sin(Math.PI * u) * 0.14;
        return [q.x + dr * b, q.y, q.z + dz * b];
      }, 0, 1, 30);
      fr.add(k.line(bul, { color: COLORS.B, width: 2, dashed: true, dash: 0.04, gap: 0.03 }));
    }
    for (const ph of [2.3, 3.6]) {
      fr.add(k.line(k.curve((u) => { const a = ph - 0.5 + u; const r = R0 + 0.45 * Math.sin(Math.PI * u); return [r * Math.cos(a), r * Math.sin(a), 0.4 * Math.sin(Math.PI * u)]; }, 0, 1, 30), { color: COLORS.B, width: 2, dashed: true, dash: 0.04, gap: 0.03 }));
    }
    fr.add(k.label(V(R0 + 0.35, -0.45, 0.5), '\\text{fringing}', { color: COLORS.B, size: 14 }));
    fr.add(k.label(V(R0 * Math.cos(2.9) - 0.3, R0 * Math.sin(2.9), 0.65), '\\text{leakage flux}', { color: COLORS.B, size: 14 }));

    // H: small in the core, μr times larger in the gap (arrow lengths on a log scale)
    const hl = (H) => 0.12 + 0.12 * Math.log10(H / s.Hf + 1) * 1.6;
    const Hset = k.group(
      ...[2.0, 3.2, 4.4].map((ph) => k.arrow(V(R0 * Math.cos(ph), R0 * Math.sin(ph), AS + 0.12), faceN(ph).multiplyScalar(hl(s.Hf)), { color: COLORS.H, head: 0.07, shaft: 0.014 })),
      k.label(V(R0 * Math.cos(3.2), R0 * Math.sin(3.2), AS + 0.3), '\\mathbf{H}_f=\\mathbf{a}_\\phi B_f/\\mu', { color: COLORS.H }),
      k.arrow(V(R0, -hl(s.Hg) / 2, AS + 0.12), V(0, hl(s.Hg), 0), { color: COLORS.H, head: 0.12, shaft: 0.03 }),
      k.label(V(R0 + 0.3, 0, AS + 0.35), '\\mathbf{H}_g=\\mathbf{a}_\\phi B_f/\\mu_0', { color: COLORS.H }),
    );

    // equivalent magnetic circuit (Fig. 6-14a) and the analogous electric circuit, in the plane y = 0 above the toroid
    const zc = 2.6, xl = -1.5, xr = -0.5, xl2 = 0.7, xr2 = 1.7;
    const wire = (pts2, col = '#333') => k.line(pts2, { color: col, width: 3 });
    const circ = k.group(
      wire([[xl, 0, zc + 0.25], [xl, 0, zc + 0.8], [xr, 0, zc + 0.8], [xr, 0, zc + 0.55]]),
      resistor(k, [xr, 0, zc + 0.55], [xr, 0, zc], { label: '\\mathcal{R}_f', labelSide: 0.32 }),
      resistor(k, [xr, 0, zc], [xr, 0, zc - 0.55], { label: '\\mathcal{R}_g', labelSide: 0.32 }),
      wire([[xr, 0, zc - 0.55], [xr, 0, zc - 0.8], [xl, 0, zc - 0.8], [xl, 0, zc - 0.25]]),
      source(k, [xl, 0, zc], 0.25, { label: '\\mathcal{V}_m=NI_o', labelSide: -0.75 }),
      k.arrow([xl + 0.3, 0, zc + 0.8], [0.3, 0, 0], { color: COLORS.B, head: 0.12, shaft: 0.02, label: '\\Phi', labelOffset: [0, 14] }),
      k.label([(xl + xr) / 2, 0, zc - 1.1], '\\text{(a) magnetic circuit}', { color: '#555', size: 14 }),
      wire([[xl2, 0, zc + 0.25], [xl2, 0, zc + 0.8], [xr2, 0, zc + 0.8], [xr2, 0, zc + 0.55]]),
      resistor(k, [xr2, 0, zc + 0.55], [xr2, 0, zc], { label: 'R_f', labelSide: 0.3 }),
      resistor(k, [xr2, 0, zc], [xr2, 0, zc - 0.55], { label: 'R_g', labelSide: 0.3 }),
      wire([[xr2, 0, zc - 0.55], [xr2, 0, zc - 0.8], [xl2, 0, zc - 0.8], [xl2, 0, zc - 0.25]]),
      source(k, [xl2, 0, zc], 0.25, { label: '\\mathcal{V}', labelSide: -0.42 }),
      k.arrow([xl2 + 0.3, 0, zc + 0.8], [0.3, 0, 0], { color: COLORS.J, head: 0.12, shaft: 0.02, label: 'I', labelOffset: [0, 14] }),
      k.label([(xl2 + xr2) / 2, 0, zc - 1.1], '\\text{(b) electric circuit}', { color: '#555', size: 14 }),
    );

    return { axes: k.axes({ length: [R0 + 0.7, R0 + 0.7, 0.8], labels: true }), core, faces, coreCut, winding, dims, C, Bl, fr, Hset, circ };
  },

  steps: [
    {
      title: 'Coil on a ferromagnetic toroid with an air gap (Fig. 6-13)',
      text: '$N$ turns carry $I_o$. The core has permeability $\\mu$, mean radius $r_o$ and a narrow gap of length $\\ell_g$.',
      show: ['axes', 'core', 'faces', 'winding', 'dims'],
    },
    {
      title: 'Ampère’s circuital law around $C$',
      text: 'The contour $C$ of mean radius $r_o$ links all $N$ turns.',
      math: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=NI_o',
      hide: ['core', 'faces'],
      add: ['coreCut', 'C'],
    },
    {
      title: 'Neglect leakage and fringing',
      text: 'If no flux leaks out and the flux does not spread at the gap, the same $\\mathbf{B}$ exists in the core and in the gap. (Dashed: the leakage and fringing fluxes that we neglect.)',
      math: '\\mathbf{B}_f=\\mathbf{B}_g=\\mathbf{a}_\\phi B_f',
      hide: ['C', 'dims'],
      add: ['Bl', 'fr'],
    },
    {
      title: 'Different $\\mathbf{H}$ in core and gap',
      text: 'The permeabilities differ, so the field intensities differ. The gap arrow is much longer (log scale): $H_g/H_f=\\mu/\\mu_0$.',
      math: '\\mathbf{H}_f=\\mathbf{a}_\\phi\\frac{B_f}{\\mu},\\qquad\\mathbf{H}_g=\\mathbf{a}_\\phi\\frac{B_f}{\\mu_0}',
      hide: ['fr'],
      add: ['Hset'],
    },
    {
      title: '(a) Substitute into Ampère’s law',
      text: 'The path in the core has length $2\\pi r_o-\\ell_g$, the path in the gap $\\ell_g$.',
      math: '\\begin{gathered}\\frac{B_f}{\\mu}(2\\pi r_o-\\ell_g)+\\frac{B_f}{\\mu_0}\\ell_g=NI_o \\\\[4pt] \\mathbf{B}_f=\\mathbf{a}_\\phi\\frac{\\mu_0\\mu NI_o}{\\mu_0(2\\pi r_o-\\ell_g)+\\mu\\ell_g}\\end{gathered}',
      show: ['axes', 'coreCut', 'winding', 'Bl'],
    },
    {
      title: '(b), (c) $\\mathbf{H}_f$ and $\\mathbf{H}_g$',
      text: 'Since $H_g/H_f=\\mu/\\mu_0$, the field intensity in the gap is much stronger than in the core: most of the mmf $NI_o$ is “spent” across the narrow gap. Increase $\\ell_g$ and watch $B_f$ drop.',
      math: '\\begin{gathered}\\mathbf{H}_f=\\frac{\\mathbf{B}_f}{\\mu}=\\mathbf{a}_\\phi\\frac{\\mu_0NI_o}{\\mu_0(2\\pi r_o-\\ell_g)+\\mu\\ell_g} \\\\[4pt] \\mathbf{H}_g=\\frac{\\mathbf{B}_f}{\\mu_0}=\\mathbf{a}_\\phi\\frac{\\mu NI_o}{\\mu_0(2\\pi r_o-\\ell_g)+\\mu\\ell_g}\\end{gathered}',
      add: ['Hset'],
    },
    {
      title: 'Reluctances: the magnetic circuit',
      text: 'With $a\\ll r_o$, $\\Phi\\cong B_fS$. Dividing gives the form of Ohm’s law: mmf $\\mathcal{V}_m=NI_o$ drives the flux $\\Phi$ through the **reluctances** of the core and of the gap in series (Fig. 6-14).',
      math: '\\begin{gathered}\\Phi=\\frac{\\mathcal{V}_m}{\\mathcal{R}_f+\\mathcal{R}_g},\\quad I=\\frac{\\mathcal{V}}{R_f+R_g} \\\\[4pt] \\mathcal{R}_f=\\frac{2\\pi r_o-\\ell_g}{\\mu S}=\\frac{\\ell_f}{\\mu S},\\quad\\mathcal{R}_g=\\frac{\\ell_g}{\\mu_0S}\\end{gathered}',
      show: ['circ'],
      view: { position: [-0.15, -6.9, 2.5], target: [-0.15, 0, 2.5] },
    },
  ],

  results(p) {
    const s = solve(p);
    return [
      { label: 'B_f', value: fmtSI(s.Bf, 'T') },
      { label: 'H_f', value: fmtSI(s.Hf, 'A/m') },
      { label: 'H_g', value: fmtSI(s.Hg, 'A/m') },
      { label: '\\mathcal{R}_f', value: fmtSI(s.Rf, 'H^{-1}') },
      { label: '\\mathcal{R}_g', value: fmtSI(s.Rg, 'H^{-1}') },
      { label: '\\Phi', value: fmtSI(s.Phi, 'Wb') },
      { label: 'H_g\\ell_g/NI_o', value: fmt((s.Hg * p.lg * 1e-3) / s.NI, 3) },
    ];
  },

  answer: '$$\\mathbf{B}_f=\\mathbf{a}_\\phi\\frac{\\mu_0\\mu NI_o}{\\mu_0(2\\pi r_o-\\ell_g)+\\mu\\ell_g},\\quad \\mathbf{H}_f=\\frac{\\mathbf{B}_f}{\\mu},\\quad \\mathbf{H}_g=\\frac{\\mathbf{B}_f}{\\mu_0}$$',
};
