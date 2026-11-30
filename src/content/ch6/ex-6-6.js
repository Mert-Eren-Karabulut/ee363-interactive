// Example 6-6 (Cheng) — B on the axis of a circular loop.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { loopField, COPPER } from './_a-helpers.js';

const BS = 1; // loop radius in the scene

export default {
  id: '6-6',
  section: '6-4',
  title: 'Circular loop: B on its axis',
  source: 'book',
  statement: `Find the magnetic flux density at a point on the axis of a circular loop of radius $b$ that carries a direct current $I$.`,
  params: [
    { id: 'zb', label: 'z/b', min: -2.5, max: 2.5, step: 0.01, value: 1.2, hint: 'height of P' },
    { id: 'ph', label: "\\phi'", min: 0, max: 360, step: 1, value: 205, unit: '^\\circ', hint: "element dℓ'" },
    { id: 'b', label: 'b', min: 2, max: 20, step: 0.5, value: 10, unit: '\\text{cm}' },
    { id: 'I', label: 'I', min: 1, max: 20, step: 1, value: 5, unit: '\\text{A}' },
  ],
  camera: { position: [3.6, -3.8, 2.6], target: [0, 0, 0.6] },

  build(k, p) {
    const b = BS, z = p.zb * b;
    const P = V(0, 0, z);
    const loopPts = k.circle([0, 0, 0], b, [0, 0, 1], 160);
    const loop = k.group(
      k.wire(loopPts, { radius: 0.03, color: COPPER, I: 1, count: 16, closed: true, dotSize: 0.045 }),
      k.label([b * Math.cos(2.3), b * Math.sin(2.3), 0], 'I', { color: COLORS.J, offset: [-12, 12] }),
      k.sphere(P, 0.045, { color: '#222' }),
      k.label(P, 'P(0,0,z)', { offset: [-40, -10], bg: 'none' }),
    );
    const scaleB = 1.6; // drawn length of dB for the element at z = 0 is ~ scaleB
    const el = (phi, col = COLORS.diff, lbl = true) => {
      const src = V(b * Math.cos(phi), b * Math.sin(phi), 0);
      const aphi = V(-Math.sin(phi), Math.cos(phi), 0);
      const R = P.clone().sub(src);
      const dB = aphi.clone().cross(R).divideScalar(Math.pow(R.length(), 3)); // ∝ dℓ'×R/R³
      const g = k.group(
        k.arrow(src.clone().addScaledVector(aphi, -0.18), aphi.clone().multiplyScalar(0.36), { color: col, head: 0.11, shaft: 0.02, label: lbl ? "d\\boldsymbol{\\ell}'" : undefined }),
        k.arrow(src, R, { color: '#444', head: 0.11, shaft: 0.011 }),
      );
      if (lbl) g.add(k.label(src.clone().lerp(P, 0.5), '\\mathbf{R}', { color: '#444', offset: [12, 0] }));
      return { g, dB: dB.multiplyScalar(scaleB * b * b), src };
    };
    const ph = (p.ph * Math.PI) / 180;
    const e1 = el(ph);
    const elem = k.group(
      e1.g,
      k.line([[0, 0, 0], e1.src], { color: '#888', width: 1.5, dashed: true, dash: 0.04, gap: 0.03 }),
      k.label(e1.src.clone().multiplyScalar(0.5), 'b', { color: '#444', bg: 'none', offset: [0, 12] }),
    );
    const dBv = e1.dB;
    const dBr = V(dBv.x, dBv.y, 0), dBz = V(0, 0, dBv.z);
    const dB1 = k.group(
      k.arrow(P, dBv, { color: COLORS.B, label: 'd\\mathbf{B}', head: 0.13 }),
      k.arrow(P, dBr, { color: COLORS.B, opacity: 0.5, head: 0.1, shaft: 0.015, label: 'dB_r', labelColor: '#555', labelSize: 14 }),
      k.arrow(P, dBz, { color: COLORS.B, opacity: 0.5, head: 0.1, shaft: 0.015, label: 'dB_z', labelColor: '#555', labelSize: 14, labelOffset: [-26, 0] }),
      k.line([P.clone().add(dBr), P.clone().add(dBv), P.clone().add(dBz)], { color: '#999', width: 1.2, dashed: true, dash: 0.03, gap: 0.03 }),
    );
    // diametrically opposite element: radial parts cancel
    const e2 = el(ph + Math.PI, '#c2255c', false);
    const pair = k.group(
      e2.g,
      k.arrow(P, e2.dB, { color: COLORS.B, label: "d\\mathbf{B}'", head: 0.13 }),
      k.arrow(P, V(0, 0, dBv.z * 2), { color: COLORS.B, head: 0.15, shaft: 0.035, label: 'd\\mathbf{B}+d\\mathbf{B}\'', labelOffset: [40, 0] }),
    );
    // the cone of all dB's
    const cone = k.group();
    for (let i = 0; i < 16; i++) {
      const q = el((2 * Math.PI * i) / 16);
      cone.add(k.arrow(P, q.dB, { color: COLORS.B, opacity: 0.45, head: 0.08, shaft: 0.01 }));
    }
    // B_z(z) along the axis, drawn beside the axis in the plane y = 0 (x = Bz/B0 · 0.9)
    const B0 = 1 / (2 * b);
    const Bz = (zz) => (b * b) / (2 * Math.pow(zz * zz + b * b, 1.5));
    const prof = k.curve((zz) => [0.9 * (Bz(zz) / B0), 0, zz], -2.6, 2.6, 200);
    const profile = k.group(
      k.line(prof, { color: COLORS.B, width: 4 }),
      k.label([0.95, 0, 0.12], 'B(0)=\\frac{\\mu_0I}{2b}', { color: COLORS.B, offset: [46, 0] }),
      k.sphere([0.9 * (Bz(z) / B0), 0, z], 0.04, { color: COLORS.B }),
      k.line([[0, 0, z], [0.9 * (Bz(z) / B0), 0, z]], { color: COLORS.B, width: 1.5, dashed: true, dash: 0.04, gap: 0.03 }),
    );
    const B = loopField(b);
    const seeds = [0.15, 0.45, 0.7, 0.88].flatMap((x) => [[x, 0, 0], [-x, 0, 0]]);
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.03, maxSteps: 900, bounds: [[-5, -5, -4], [5, 5, 4]] });

    return { axes: k.axes({ length: [1.6, 1.6, 2.8], labels: true }), loop, elem, dB1, pair, cone, profile, lines };
  },

  steps: [
    {
      title: 'Geometry (Fig. 6-7)',
      text: 'The loop of radius $b$ lies in the $xy$-plane; $P(0,0,z)$ is on its axis.',
      show: ['axes', 'loop'],
    },
    {
      title: 'Current element and $\\mathbf{R}$',
      text: '$\\mathbf{R}$ is the vector **from** the source element $d\\boldsymbol{\\ell}\'$ to the field point $P$.',
      math: "\\begin{gathered}d\\boldsymbol{\\ell}'=\\mathbf{a}_\\phi\\,b\\,d\\phi', \\\\[4pt] \\mathbf{R}=\\mathbf{a}_zz-\\mathbf{a}_rb,\\qquad R=(z^2+b^2)^{1/2}\\end{gathered}",
      add: ['elem'],
    },
    {
      title: '$d\\mathbf{B}$ of one element',
      text: '$d\\mathbf{B}$ is perpendicular to $d\\boldsymbol{\\ell}\'$ and to $\\mathbf{R}$. It has a radial part and a $z$-part. Drag $\\phi\'$ to move the element.',
      math: "\\begin{gathered}d\\boldsymbol{\\ell}'\\times\\mathbf{R}=\\mathbf{a}_\\phi b\\,d\\phi'\\times(\\mathbf{a}_zz-\\mathbf{a}_rb) \\\\[4pt] =\\mathbf{a}_r\\,bz\\,d\\phi'+\\mathbf{a}_z\\,b^2d\\phi'\\end{gathered}",
      add: ['dB1'],
    },
    {
      title: 'The radial parts cancel',
      text: 'The element diametrically opposite gives the same $z$-part and the opposite radial part. Around the loop the $d\\mathbf{B}$’s form a cone; only the $\\mathbf{a}_z$-components add up.',
      hide: ['dB1'],
      add: ['pair', 'cone'],
      style: { axes: { opacity: 0.3 } },
      view: { position: [3.2, -3.4, 3.6], target: [0, 0, 0.8] },
    },
    {
      title: 'Integrate over $\\phi\'$',
      text: 'The integrand does not depend on $\\phi\'$. Move $P$ along the axis with $z/b$: $B$ is largest at the centre and falls as $1/z^3$ far away.',
      math: "\\begin{gathered}\\mathbf{B}=\\frac{\\mu_0I}{4\\pi}\\int_0^{2\\pi}\\mathbf{a}_z\\frac{b^2d\\phi'}{(z^2+b^2)^{3/2}} \\\\[4pt] =\\mathbf{a}_z\\frac{\\mu_0Ib^2}{2(z^2+b^2)^{3/2}}\\quad(\\mathrm{T})\\end{gathered}",
      show: ['axes', 'loop', 'profile'],
      view: { position: [0.8, -6.0, 0.6], target: [0.4, 0, 0] },
    },
    {
      title: 'Flux lines of the loop',
      text: 'On the axis $\\mathbf{B}$ is along $\\mathbf{a}_z$; off the axis the lines bend around the wire and close on themselves.',
      show: ['axes', 'loop', 'lines'],
      view: { position: [0.4, -6.4, 0.8], target: [0, 0, 0] },
    },
  ],

  results(p) {
    const b = p.b * 1e-2, z = p.zb * b;
    const B = (MU0 * p.I * b * b) / (2 * Math.pow(z * z + b * b, 1.5));
    return [
      { label: 'B(0)=\\mu_0I/2b', value: fmtSI((MU0 * p.I) / (2 * b), 'T') },
      { label: 'B_z(z)', value: fmtSI(B, 'T') },
      { label: 'B_z(z)/B(0)', value: fmt(B / ((MU0 * p.I) / (2 * b)), 3) },
    ];
  },

  answer: '$$\\mathbf{B}=\\mathbf{a}_z\\frac{\\mu_0Ib^2}{2(z^2+b^2)^{3/2}}\\quad(\\mathrm{T})$$',
};
