// Lecture 6-12.1 — Magnetic energy in terms of field quantities; energy density in a finite solenoid.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { ringGrid, solenoidRings, helixPts, loopBrz } from './_b-helpers.js';

const A = 0.6; // coil radius (scene units)

/** Field of a finite solenoid normalised so that B∞ = μ0 n I = 1, and its energy integral. */
let memo = null;
function solve(p) {
  const a = p.a, l = p.l;
  if (memo && memo.a === a && memo.l === l) return memo.s;
  const rmax = a + 2.0, zr = l / 2 + 2.0;
  const g = ringGrid(solenoidRings(a, -l / 2, l / 2, 100, l), { rmax, zmin: -zr, zmax: zr, nr: 52, nz: 100 });
  // W = ∫ (B²/2) 2πr dr dz (units μ0 = 1, nI = 1) on a separate grid whose cell centres stay clear of the
  // discrete rings (r = a is a cell boundary; ring spacing < half a cell), over a domain 4a beyond the coil.
  const rings = solenoidRings(a, -l / 2, l / 2, 100, l);
  const dr = a / 8, ext = 4 * a / 0.6;
  const nr = Math.ceil((a + ext) / dr), nz = Math.ceil((l + 2 * ext) / dr), z0 = -(nz * dr) / 2;
  let Win = 0, Wout = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) {
    const r = (i + 0.5) * dr, z = z0 + (j + 0.5) * dr;
    let br = 0, bz = 0;
    for (const q of rings) { const [x, y] = loopBrz(q.a, q.z, r, z); br += q.I * x; bz += q.I * y; }
    const dW = 0.5 * (br * br + bz * bz) * 2 * Math.PI * r * dr * dr;
    if (r < a && Math.abs(z) < l / 2) Win += dW; else Wout += dW;
  }
  const out = { g, Win, Wout, Wideal: 0.5 * Math.PI * a * a * l };
  memo = { a, l, s: out };
  return out;
}

export default {
  section: '6-12.1',
  title: 'Magnetic Energy in Terms of Field Quantities',
  statement: `The energy $W_m=\\tfrac12\\sum I_k\\Phi_k$ of a set of loops can be rewritten as an integral over the current distribution, and then over the **field**: the energy is stored in space wherever $\\mathbf{B}\\neq0$, with density $w_m=\\tfrac12\\mathbf{H}\\cdot\\mathbf{B}$.

The colour map is $w_m$ in a plane through the axis of a finite solenoid, computed from its field. The live values integrate it to get $L=2W_m/I^2$.`,
  keyEquations: [
    { tex: 'W_m=\\tfrac12\\int_{V\'}\\mathbf{A}\\cdot\\mathbf{J}\\,dv\'\\quad(\\mathrm{J})', note: '$V\'$: volume of the loop or linear medium in which $\\mathbf{J}$ exists' },
    { tex: 'W_m=\\tfrac12\\int_{V\'}\\mathbf{H}\\cdot\\mathbf{B}\\,dv\'\\quad(\\mathrm{J})' },
    { tex: 'W_m=\\tfrac12\\int_{V\'}\\frac{B^2}{\\mu}dv\'\\quad(\\mathrm{J})\\qquad W_m=\\tfrac12\\int_{V\'}\\mu H^2dv\'\\quad(\\mathrm{J})' },
    { tex: 'w_m=\\tfrac12\\mathbf{H}\\cdot\\mathbf{B}=\\frac{B^2}{2\\mu}=\\tfrac12\\mu H^2\\quad(\\mathrm{J/m^3})', note: 'magnetic energy density' },
    { tex: 'L=\\frac{2W_m}{I^2}\\quad(\\mathrm{H})', note: 'inductance from stored energy' },
  ],
  params: [
    { id: 'r', label: '\\ell/a', min: 1, max: 8, step: 0.1, value: 4, hint: 'length / radius of the coil' },
  ],
  camera: { position: [0.8, -6.4, 1.6], target: [0, 0, 0.0] },

  build(k, p) {
    const a = A, l = p.r * A;
    const s = solve({ a, l });
    const R = a + 2.0, Z = l / 2 + 1.6;
    // half of the helix (the back half) so that the plane y = 0 stays visible
    const hp = helixPts(a, -l / 2, l / 2, Math.round(l * 6), 40).filter((q) => q.y >= -0.02);
    const segs = [];
    let cur = [];
    for (const q of hp) { if (cur.length && q.distanceTo(cur[cur.length - 1]) > 0.2) { segs.push(cur); cur = []; } cur.push(q); }
    if (cur.length) segs.push(cur);
    const coil = k.group(...segs.filter((c) => c.length > 2).map((c) => k.line(c, { color: '#b5651d', width: 3 })),
      k.line([[a, 0, -l / 2], [a, 0, l / 2]], { color: '#8a4b12', width: 2 }), k.line([[-a, 0, -l / 2], [-a, 0, l / 2]], { color: '#8a4b12', width: 2 }));
    const current = k.flow(hp, { I: 1, count: 70, size: 0.028, speed: 1.2, closed: false });

    // w / w∞; bridge the thin band next to the discrete rings (|r − a| < δ) linearly to hide ring ripple
    const w0 = (r, z) => s.g.mag(r, z) ** 2;
    const dl = 0.07;
    const w = (q) => {
      const r = Math.abs(q.x);
      if (Math.abs(r - a) >= dl || Math.abs(q.z) > l / 2 + dl) return w0(r, q.z);
      const u = (r - (a - dl)) / (2 * dl);
      return (1 - u) * w0(a - dl, q.z) + u * w0(a + dl, q.z);
    };
    const plane = k.scalarPlane(w, { origin: [-R, 0.002, -Z], u: [2 * R, 0, 0], v: [0, 0, 2 * Z], n: [100, 120], map: 'heat', range: [0, 1.05], contours: [0.02, 0.1, 0.3, 0.6], contourColor: '#7a2e00' });
    k.legend('heat', [0, 1], 'w_m\\,/\\,\\tfrac{1}{2}\\mu_0(nI)^2', { layer: 'energy' });
    const energy = k.group(plane, k.label([0, 0, 0], 'w_m\\approx\\tfrac12\\mu_0n^2I^2', { color: '#5c1d00' }));

    const seeds = [];
    for (const f of [0.2, 0.5, 0.8]) { seeds.push([f * a, 0, 0]); seeds.push([-f * a, 0, 0]); }
    const lines = k.fieldLines(s.g.B, seeds, { color: COLORS.B, width: 2.2, step: 0.03, maxSteps: 1500, arrows: 3, bounds: [[-R + 0.05, -0.1, -Z - 0.35], [R - 0.05, 0.1, Z + 0.35]] });
    const surf = k.group(
      // a faint closed surface drawn by its far side only, outlined by a few great circles
      k.sphere([0, 0, 0], Z + 0.3, { color: COLORS.gauss, opacity: 0.1, side: 'back', segments: 48 }),
      ...[[0, 0, 1], [1, 0, 0], [0, 1, 0]].map((n) => k.line(k.circle([0, 0, 0], Z + 0.3, n, 120), { color: COLORS.gauss, width: 1.8, opacity: 0.7 })),
      k.label([0, 0, Z + 0.3], "S'\\to\\infty", { color: COLORS.gauss, offset: [0, 14] }),
    );
    return { coil, current, energy, lines, surf };
  },

  steps: [
    {
      title: 'From loops to a current distribution',
      text: 'The equation $W_m=\\tfrac12\\sum_{k=1}^NI_k\\Phi_k$ can be generalized to a continuous distribution of current within a volume. A single current loop can be considered as a large number $N$ of contiguous filamentary current elements with closed paths $C_k$, each with a current $\\Delta I_k$ flowing in an infinitesimal cross-sectional area $\\Delta a_k\'$ and linking with magnetic flux $\\Phi_k$:',
      math: '\\Phi_k=\\int_{S_k}\\mathbf{B}\\cdot\\mathbf{a}_n\\,ds_k\'=\\oint_{C_k}\\mathbf{A}\\cdot d\\boldsymbol{\\ell}_k\'',
      show: ['coil', 'current', 'lines'],
    },
    {
      title: 'Energy in terms of $\\mathbf{A}$ and $\\mathbf{J}$',
      text: 'Substitute $\\Phi_k$ into the sum and use $\\Delta I_k\\,d\\boldsymbol{\\ell}_k\'=J(\\Delta a_k\')\\,d\\ell_k\'=\\mathbf{J}\\,\\Delta v_k\'$. As $N\\to\\infty$, $\\Delta v_k\'$ becomes $dv\'$ ($V\'$: volume of the loop or linear medium in which $\\mathbf{J}$ exists):',
      math: '\\begin{aligned}W_m&=\\frac12\\sum_{k=1}^N\\Delta I_k\\oint_{C_k}\\mathbf{A}\\cdot d\\boldsymbol{\\ell}_k\'\\\\ \\to\\ W_m&=\\frac12\\int_{V\'}\\mathbf{A}\\cdot\\mathbf{J}\\,dv\'\\quad(\\mathrm{J})\\end{aligned}',
    },
    {
      title: 'Into field quantities',
      text: 'With $\\nabla\\cdot(\\mathbf{A}\\times\\mathbf{H})=\\mathbf{H}\\cdot(\\nabla\\times\\mathbf{A})-\\mathbf{A}\\cdot(\\nabla\\times\\mathbf{H})$ we get $\\mathbf{A}\\cdot\\mathbf{J}=\\mathbf{H}\\cdot\\mathbf{B}-\\nabla\\cdot(\\mathbf{A}\\times\\mathbf{H})$. On a very large surface $S\'$, $|\\mathbf{A}\\times\\mathbf{H}|\\sim1/R^3$ while the area grows as $R^2$: the surface term vanishes.',
      math: "W_m=\\tfrac12\\int_{V'}\\mathbf{H}\\cdot\\mathbf{B}\\,dv'-\\tfrac12\\oint_{S'}(\\mathbf{A}\\times\\mathbf{H})\\cdot\\mathbf{a}_n\\,ds'\\;\\to\\;\\tfrac12\\int_{V'}\\mathbf{H}\\cdot\\mathbf{B}\\,dv'",
      add: ['surf'],
      view: { position: [1.2, -9.5, 2.4], target: [0, 0, 0] },
    },
    {
      title: 'Three equivalent forms',
      text: 'Since $\\mathbf{H}=\\mathbf{B}/\\mu$ (compare with $W_e$ in electrostatics):',
      math: "W_m=\\tfrac12\\int_{V'}\\mathbf{H}\\cdot\\mathbf{B}\\,dv'=\\tfrac12\\int_{V'}\\frac{B^2}{\\mu}dv'=\\tfrac12\\int_{V'}\\mu H^2dv'\\quad(\\mathrm{J})",
      show: ['coil', 'lines'],
      view: 'home',
    },
    {
      title: 'Energy density',
      text: 'Define $w_m$ by $W_m=\\int_{V\'}w_m\\,dv\'$. In the solenoid the energy is concentrated inside, where $B\\approx\\mu_0nI$; a little leaks out near the ends. Change the length: a short coil stores relatively more energy outside.',
      math: 'w_m=\\tfrac12\\mathbf{H}\\cdot\\mathbf{B}=\\frac{B^2}{2\\mu}=\\tfrac12\\mu H^2\\quad(\\mathrm{J/m^3})',
      show: ['coil', 'energy'],
    },
    {
      title: 'Inductance from energy',
      text: 'Integrating $w_m$ over all space (live values) gives $L$ directly — often easier than finding flux linkages (see Example 6-20). For a long coil it approaches $\\mu_0n^2S\\ell$.',
      math: 'L=\\frac{2W_m}{I^2}\\quad(\\mathrm{H})',
      show: ['coil', 'energy', 'lines'],
    },
  ],

  results(p) {
    const s = solve({ a: A, l: p.r * A });
    const W = s.Win + s.Wout;
    return [
      { label: 'W_{\\text{outside}}/W_m', value: `${(100 * s.Wout / W).toFixed(1)}\\%` },
      { label: 'L/(\\mu_0n^2S\\ell)\\ \\text{from }2W_m/I^2', value: fmt(W / s.Wideal) },
      { label: '\\text{Wheeler: }1/(1+0.9a/\\ell)', value: fmt(1 / (1 + 0.9 / p.r)) },
    ];
  },
};
