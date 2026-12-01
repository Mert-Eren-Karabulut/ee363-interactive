// Lecture 7-5.1 — Interface between two lossless linear media (Cheng p. 330, Table 7-3).
// σ = 0, no free surface charge or current: ρs = 0, Js = 0 in (7-66a…d). E (left) and H (right) cross the
// interface z = 0 upward at the angle α1 in medium 1; their components obey (7-67a…d). Fields ∝ cos ωt.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, mediaLayers, W, T } from './_m-helpers.js';
import { cone } from '../ch6/_b-interface.js';

const PE = V(-1.2, 0, 0); // where E1, E2 meet the interface
const PH = V(1.4, 0, 0); // where H1, H2 meet the interface
const deg = (x) => (x * 180) / Math.PI;

function fields(p) {
  const a1 = (p.a1 * Math.PI) / 180;
  const t = Math.sin(a1), n = Math.cos(a1);
  const E2n = (p.e1 / p.e2) * n, H2n = (p.m1 / p.m2) * n; // ε1E1n = ε2E2n, μ1H1n = μ2H2n
  return {
    a1, t, n, E2n, H2n,
    aE: Math.atan2(t, E2n), aH: Math.atan2(t, H2n),
    E2: Math.hypot(t, E2n), H2: Math.hypot(t, H2n),
  };
}

/** Refracted field lines in the plane y through interface points xmin…xmax (d1 up in medium 1, d2 in medium 2). */
function refrLines(k, d1, d2, xmin, xmax, y, color) {
  const g = k.group();
  const clip = (o, dir, zlo, zhi) => {
    let t0 = 0, t1 = 20;
    for (const [pp, qq] of [[-dir.x, o.x - xmin], [dir.x, xmax - o.x], [-dir.z, o.z - zlo], [dir.z, zhi - o.z]]) {
      if (Math.abs(pp) < 1e-12) { if (qq < 0) return null; continue; }
      const r = qq / pp;
      if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    }
    return t1 > t0 + 0.05 ? [o.clone().addScaledVector(dir, t0), o.clone().addScaledVector(dir, t1)] : null;
  };
  for (let x0 = xmin - 8; x0 <= xmax + 8; x0 += 0.5) {
    const o = V(x0, y, 0);
    for (const [seg, dir] of [[clip(o, d1, 0, T), d1], [clip(o, d2.clone().negate(), -T, 0), d2]]) {
      if (!seg) continue;
      g.add(k.line(seg, { color, width: 2.4, opacity: 0.8 }));
      if (seg[0].distanceTo(seg[1]) > 0.35) g.add(cone(k, seg[0].clone().lerp(seg[1], 0.5), dir, 0.09, color));
    }
  }
  return g;
}

export default {
  section: '7-5.1',
  title: 'Interface between Two Lossless Linear Media',
  statement: `A lossless linear medium is specified by a permittivity $\\epsilon$ and a permeability $\\mu$, with $\\sigma=0$. There are usually no free charges and no surface currents at the interface between two lossless media, so we set $\\rho_s=0$ and $\\mathbf{J}_s=0$ in Eqs. (7-66a–d) and obtain the boundary conditions of **Table 7-3**.

Left: $\\mathbf{E}$ crossing the interface; right: $\\mathbf{H}$. Change the constitutive parameters and the angle $\\alpha_1$ with the sliders.`,
  keyEquations: [
    { tex: 'E_{1t}=E_{2t}\\;\\rightarrow\\;\\frac{D_{1t}}{D_{2t}}=\\frac{\\epsilon_1}{\\epsilon_2}', note: 'Eq. (7-67a)' },
    { tex: 'H_{1t}=H_{2t}\\;\\rightarrow\\;\\frac{B_{1t}}{B_{2t}}=\\frac{\\mu_1}{\\mu_2}', note: 'Eq. (7-67b)' },
    { tex: 'D_{1n}=D_{2n}\\;\\rightarrow\\;\\epsilon_1E_{1n}=\\epsilon_2E_{2n}', note: 'Eq. (7-67c)' },
    { tex: 'B_{1n}=B_{2n}\\;\\rightarrow\\;\\mu_1H_{1n}=\\mu_2H_{2n}', note: 'Eq. (7-67d)' },
  ],
  params: [
    { id: 'e1', label: '\\epsilon_{r1}', min: 1, max: 10, step: 0.1, value: 1 },
    { id: 'e2', label: '\\epsilon_{r2}', min: 1, max: 10, step: 0.1, value: 4 },
    { id: 'm1', label: '\\mu_{r1}', min: 1, max: 10, step: 0.1, value: 1 },
    { id: 'm2', label: '\\mu_{r2}', min: 1, max: 10, step: 0.1, value: 2.5 },
    { id: 'a1', label: '\\alpha_1', min: 0, max: 80, step: 1, value: 40, unit: '^\\circ', hint: 'angle of E₁ and H₁ from the normal' },
    animParam,
  ],
  camera: { position: [0.6, -6.6, 1.5], target: [0, 0, -0.05] },

  build(k, p) {
    const f = fields(p);
    const { media, normal, mlabels } = mediaLayers(k, {
      label1: '\\text{Medium 1: }\\epsilon_1,\\mu_1,\\ \\sigma_1=0',
      label2: '\\text{Medium 2: }\\epsilon_2,\\mu_2,\\ \\sigma_2=0',
      normalX: -0.05,
    });
    const osc = [];
    const A = (at, vec, color, o) => { const a = oscArrow(k, at, vec, color, { head: 0.17, shaft: 0.028, minLabel: 0.2, ...o }); osc.push(a); return a.obj; };
    const cap = (L) => Math.min(L, 1.55);
    const S = 1.15; // display length of E1, H1

    const vecs = (P, col, comp, x2n, name) => {
      const L2 = cap(S * Math.hypot(f.t, x2n));
      const d2 = V(f.t, 0, x2n).normalize();
      const main = k.group(
        A(P.clone().add(V(0, 0, 0.02)), V(f.t, 0, f.n).multiplyScalar(S), col, { seg: 1, label: `\\mathbf{${name}}_1` }),
        A(P.clone().add(V(0, 0, -0.02)), d2.multiplyScalar(L2), col, { seg: -1, label: `\\mathbf{${name}}_2`, labelTail: true, labelOffset: [4, -10] }),
        k.sphere(P, 0.035, { color: '#222' }),
      );
      const tg = k.group(
        f.t > 0.01 ? A(P.clone().add(V(0, 0, 0.1)), V(S * f.t, 0, 0), comp, { seg: 1, label: `${name}_{1t}`, head: 0.12, shaft: 0.018, labelOffset: [10, 12] }) : k.group(),
        f.t > 0.01 ? A(P.clone().add(V(0, 0, -0.1)), V(S * f.t, 0, 0), comp, { seg: 1, label: `${name}_{2t}`, head: 0.12, shaft: 0.018, labelOffset: [10, -12] }) : k.group(),
      );
      const nx = P.x - 1.05;
      const nm = k.group(
        A(V(nx, 0, 0.02), V(0, 0, S * f.n), comp, { seg: 1, label: `${name}_{1n}`, head: 0.12, shaft: 0.018, minLabel: 0.08, labelOffset: [-24, 0] }),
        x2n > 0.01 ? A(V(nx, 0, -0.02), V(0, 0, cap(S * x2n)), comp, { seg: -1, label: `${name}_{2n}`, head: 0.12, shaft: 0.018, minLabel: 0.08, labelOffset: [-26, 4], labelTail: true }) : k.group(),
      );
      const ang = k.group(
        k.line([P.clone().add(V(0, 0, -1.3)), P.clone().add(V(0, 0, 1.3))], { color: '#444', width: 1.5, dashed: true, dash: 0.07, gap: 0.05 }),
        f.a1 > 0.02 ? k.angleArc(P, [0, 0, 1], [f.t, 0, f.n], 0.55, '\\alpha_1', { color: '#1c4f8a' }) : null,
        f.a1 > 0.02 ? k.angleArc(P, [0, 0, -1], [-f.t, 0, -x2n], 0.55, '\\alpha_2', { color: '#5c4a2a' }) : null,
      );
      return { main, tg, nm, ang };
    };
    const e = vecs(PE, COLORS.E, '#d9480f', f.E2n, 'E');
    const h = vecs(PH, COLORS.H, '#0b7285', f.H2n, 'H');

    const Elines = refrLines(k, V(f.t, 0, f.n), V(f.t, 0, f.E2n).normalize(), -W, -0.05, 0.6, COLORS.E);
    const Hlines = refrLines(k, V(f.t, 0, f.n), V(f.t, 0, f.H2n).normalize(), 0.05, W, 0.6, COLORS.H);

    k.tick((dt, t) => {
      const c = Math.cos(omegaT(t, p.anim));
      for (const a of osc) a.set(c);
    });

    return {
      media, normal, mlabels,
      E: e.main, Et: e.tg, En: e.nm, Eang: e.ang,
      H: h.main, Ht: h.tg, Hn: h.nm, Hang: h.ang,
      lines: k.group(Elines, Hlines),
    };
  },

  steps: [
    {
      title: 'Two lossless media: $\\rho_s=0$, $\\mathbf{J}_s=0$',
      text: 'Both media are lossless ($\\sigma=0$), specified by $\\epsilon$ and $\\mu$. With no free charges and no surface currents at the interface, $\\rho_s=0$ and $\\mathbf{J}_s=0$ in Eqs. (7-66a–d). $\\mathbf{E}$ (left) and $\\mathbf{H}$ (right) oscillate in time; the conditions hold at every instant.',
      show: ['media', 'mlabels', 'normal', 'E', 'H'],
    },
    {
      title: 'Tangential $\\mathbf{E}$ (7-67a)',
      text: 'From (7-66a). Since $\\mathbf{D}=\\epsilon\\mathbf{E}$, the tangential components of $\\mathbf{D}$ are in the ratio of the permittivities.',
      math: 'E_{1t}=E_{2t}\\;\\rightarrow\\;\\frac{D_{1t}}{D_{2t}}=\\frac{\\epsilon_1}{\\epsilon_2}',
      show: ['media', 'normal', 'E', 'Et'],
      view: { position: [-0.9, -5.0, 0.9], target: [-1.0, 0, 0.1] },
    },
    {
      title: 'Tangential $\\mathbf{H}$ (7-67b)',
      text: 'From (7-66b) with $\\mathbf{J}_s=0$. Since $\\mathbf{B}=\\mu\\mathbf{H}$, the tangential components of $\\mathbf{B}$ are in the ratio of the permeabilities.',
      math: 'H_{1t}=H_{2t}\\;\\rightarrow\\;\\frac{B_{1t}}{B_{2t}}=\\frac{\\mu_1}{\\mu_2}',
      show: ['media', 'normal', 'H', 'Ht'],
      view: { position: [1.5, -5.0, 0.9], target: [1.1, 0, 0.1] },
    },
    {
      title: 'Normal $\\mathbf{D}$ (7-67c)',
      text: 'From (7-66c) with $\\rho_s=0$: the normal component of $\\mathbf{D}$ is continuous, so the normal component of $\\mathbf{E}$ is smaller in the medium with the larger permittivity.',
      math: 'D_{1n}=D_{2n}\\;\\rightarrow\\;\\epsilon_1E_{1n}=\\epsilon_2E_{2n}',
      show: ['media', 'normal', 'E', 'En'],
      view: { position: [-0.9, -5.0, 0.9], target: [-1.0, 0, 0.1] },
    },
    {
      title: 'Normal $\\mathbf{B}$ (7-67d)',
      text: 'From (7-66d): the normal component of $\\mathbf{B}$ is continuous, so the normal component of $\\mathbf{H}$ is smaller in the medium with the larger permeability.',
      math: 'B_{1n}=B_{2n}\\;\\rightarrow\\;\\mu_1H_{1n}=\\mu_2H_{2n}',
      show: ['media', 'normal', 'H', 'Hn'],
      view: { position: [1.5, -5.0, 0.9], target: [1.1, 0, 0.1] },
    },
    {
      title: 'Refraction of the field lines',
      extra: true,
      text: 'Dividing the tangential by the normal condition gives the refraction of the field lines, as in Sections 3-9 and 6-10 for static fields: $\\mathbf{E}$ lines bend by the permittivity ratio, $\\mathbf{H}$ lines by the permeability ratio. Try the sliders.',
      math: '\\frac{\\tan\\alpha_{2E}}{\\tan\\alpha_1}=\\frac{\\epsilon_2}{\\epsilon_1},\\qquad\\frac{\\tan\\alpha_{2H}}{\\tan\\alpha_1}=\\frac{\\mu_2}{\\mu_1}',
      show: ['media', 'mlabels', 'normal', 'E', 'H', 'Eang', 'Hang', 'lines'],
      view: 'home',
    },
  ],

  results(p) {
    const f = fields(p);
    return [
      { label: '\\alpha_{2}\\ (\\mathbf{E})', value: `${deg(f.aE).toFixed(1)}^\\circ` },
      { label: '\\alpha_{2}\\ (\\mathbf{H})', value: `${deg(f.aH).toFixed(1)}^\\circ` },
      { label: 'E_2/E_1', value: fmt(f.E2) },
      { label: 'H_2/H_1', value: fmt(f.H2) },
      { label: 'D_{1t}/D_{2t}=\\epsilon_1/\\epsilon_2', value: fmt(p.e1 / p.e2) },
      { label: 'B_{1t}/B_{2t}=\\mu_1/\\mu_2', value: fmt(p.m1 / p.m2) },
    ];
  },
};
