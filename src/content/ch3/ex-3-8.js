// Example 3-8 (Cheng) — equipotential lines R = cV √cosθ and field lines R = cE sin²θ of an electric dipole.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { revolve, patchLabels } from './_helpers.js';

const CV = [0.75, 1.0, 1.3, 1.7]; // equipotentials drawn
const CE = [0.7, 1.1, 1.7, 2.6, 4.2]; // field lines drawn
const RMAX = 2.6;

// points of R = cV √|cosθ| in the xz-plane for the half-plane x ≥ 0 (s = +1 upper, −1 lower)
const equip = (c, s, side = 1) => {
  const out = [];
  for (let i = 0; i <= 90; i++) {
    const th = s > 0 ? (Math.PI / 2) * (i / 90) : Math.PI / 2 + (Math.PI / 2) * (i / 90);
    const R = c * Math.sqrt(Math.abs(Math.cos(th)));
    out.push(V(side * R * Math.sin(th), 0, R * Math.cos(th)));
  }
  return out;
};
const fieldLine = (c, side = 1) => {
  const out = [];
  for (let i = 0; i <= 160; i++) {
    const th = 0.02 + (Math.PI - 0.04) * (i / 160);
    const R = c * Math.sin(th) ** 2;
    if (R > RMAX) { out.push(null); continue; }
    out.push(V(side * R * Math.sin(th), 0, R * Math.cos(th)));
  }
  return out;
};
const split = (pts) => { const segs = [[]]; for (const q of pts) { if (q) segs[segs.length - 1].push(q); else if (segs[segs.length - 1].length) segs.push([]); } return segs.filter((s) => s.length > 1); };

export default {
  id: '3-8',
  section: '3-5',
  title: 'Equipotentials and field lines of a dipole',
  source: 'book',
  statement: `Make a two-dimensional sketch of the equipotential lines and the electric field lines for an electric dipole.

Start from the dipole potential $V=\\dfrac{qd\\cos\\theta}{4\\pi\\epsilon_0R^2}$ (3-53a). The sliders pick one equipotential ($c_V$) and one field line ($c_E$) to highlight.`,

  params: [
    { id: 'cv', label: 'c_V', min: 0.6, max: 2.2, step: 0.01, value: 1.3 },
    { id: 'ce', label: 'c_E', min: 0.6, max: 5, step: 0.01, value: 1.7 },
  ],
  camera: { position: [0, -8.2, 0.2], target: [0, 0, 0] },

  build(k, p) {
    patchLabels(k);
    const d = 0.18;
    const dipole = k.group(
      k.charge([0, 0, d / 2], 1, { r: 0.07 }), k.charge([0, 0, -d / 2], -1, { r: 0.07 }),
      k.label([0.25, 0, 0.22], '+q', { color: COLORS.pos, size: 15 }), k.label([0.25, 0, -0.22], '-q', { color: COLORS.neg, size: 15 }),
      k.line([[0, 0, 0], [0, 0, 2.6]], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.05 }),
      k.label([0.12, 0, 2.75], 'z', { color: COLORS.ax.z }),
    );
    const eqLines = [];
    for (const c of CV) for (const s of [1, -1]) for (const side of [1, -1]) eqLines.push(k.line(equip(c, s, side), { color: COLORS.equip, width: 2.4 }));
    const equi = k.group(...eqLines,
      k.label([0.25, 0, 1.75], 'V>0', { color: COLORS.equip }), k.label([0.25, 0, -1.75], 'V<0', { color: COLORS.equip }));
    const hiV = k.group(...[1, -1].flatMap((s) => [1, -1].map((side) => k.line(equip(p.cv, s, side), { color: COLORS.equip, width: 5 }))));

    const fl = [];
    const heads = [];
    for (const c of CE) for (const side of [1, -1]) {
      for (const seg of split(fieldLine(c, side))) fl.push(k.line(seg, { color: COLORS.E, width: 2.4, dashed: true, dash: 0.09, gap: 0.05 }));
      if (c <= RMAX) heads.push(k.arrow([side * c, 0, 0.12], [0, 0, -0.24], { color: COLORS.E, head: 0.12, shaft: 0.012 }));
    }
    const field = k.group(...fl, ...heads);
    const hiE = k.group(...[1, -1].flatMap((side) => split(fieldLine(p.ce, side)).map((seg) => k.line(seg, { color: COLORS.E, width: 5 }))));

    // 3-D: equipotential surfaces of revolution (cut away in front)
    const prof = (c, s) => equip(c, s, 1).map((q) => [q.x, q.z]);
    const surf = k.group(
      revolve(k, prof(p.cv, 1), { color: COLORS.equip, opacity: 0.3, depthWrite: false }, { phi0: Math.PI * 0.1 - Math.PI / 2 + Math.PI, phiLen: 1.6 * Math.PI }),
      revolve(k, prof(p.cv, -1), { color: COLORS.equip, opacity: 0.3, depthWrite: false }, { phi0: Math.PI * 0.1 - Math.PI / 2 + Math.PI, phiLen: 1.6 * Math.PI }),
    );
    // angle θ and R at a point on the highlighted equipotential
    const th = 0.75, R = p.cv * Math.sqrt(Math.cos(th));
    const Pp = V(R * Math.sin(th), 0, R * Math.cos(th));
    const geo = k.group(
      k.line([[0, 0, 0], Pp], { color: '#333', width: 2 }), k.sphere(Pp, 0.04, { color: '#222' }),
      k.angleArc([0, 0, 0], [0, 0, 1], Pp, 0.4, '\\theta', { color: '#333' }),
      k.label(Pp.clone().multiplyScalar(0.55), 'R', { color: '#333', offset: [12, 0] }),
    );
    return { dipole, equi, hiV, field, hiE, surf, geo };
  },

  steps: [
    {
      title: 'The dipole potential',
      text: 'For a fixed dipole, $V$ is constant where $\\cos\\theta/R^2$ is constant.',
      math: 'V=\\frac{qd\\cos\\theta}{4\\pi\\epsilon_0R^2}=\\frac{\\mathbf{p}\\cdot\\mathbf{a}_R}{4\\pi\\epsilon_0R^2}',
      show: ['dipole', 'geo'],
      view: { position: [0.5, -3.6, 0.5], target: [0.25, 0, 0.3] },
    },
    {
      title: 'Equipotential lines',
      text: '$R$ is largest at $\\theta=0$ and zero at $\\theta=90^\\circ$. $V>0$ for $0\\le\\theta<\\pi/2$; a mirror image gives $V<0$ below. The thick curve is the one selected by $c_V$.',
      math: 'R=c_V\\sqrt{\\cos\\theta}\\qquad(3\\text{-}55)',
      add: ['equi', 'hiV'],
      view: 'home',
    },
    {
      title: 'In three dimensions',
      text: 'Everything is independent of $\\phi$: the equipotentials are surfaces of revolution about the dipole axis (cut away in front).',
      show: ['dipole', 'equi', 'surf'],
      view: { position: [3.6, -6.0, 2.4], target: [0, 0, 0] },
    },
    {
      title: 'Field lines',
      text: 'A field line is everywhere along $\\mathbf{E}$: $d\\boldsymbol{\\ell}=k\\mathbf{E}$. With $E_\\phi=0$:',
      math: '\\begin{aligned}\\frac{dR}{E_R}&=\\frac{R\\,d\\theta}{E_\\theta}\\;\\Rightarrow\\;\\frac{dR}{2\\cos\\theta}=\\frac{R\\,d\\theta}{\\sin\\theta}\\\\ \\frac{dR}{R}&=\\frac{2\\,d(\\sin\\theta)}{\\sin\\theta}\\;\\Rightarrow\\;R=c_E\\sin^2\\theta\\end{aligned}',
      show: ['dipole', 'field', 'hiE'],
      view: 'home',
    },
    {
      title: 'Field lines ⟂ equipotentials',
      text: 'The dashed field lines cross every equipotential at right angles, leaving $+q$ and returning to $-q$ (Fig. 3-15).',
      show: ['dipole', 'equi', 'field'],
    },
  ],

  results(p) {
    return [
      { label: 'V\\ \\text{on the } c_V \\text{ curve}', value: `\\pm${(1 / (p.cv * p.cv)).toFixed(3)}\\ \\tfrac{p}{4\\pi\\epsilon_0}` },
      { label: 'R_{\\max}\\ \\text{of the } c_E \\text{ line}', value: `${p.ce.toFixed(2)}\\ (\\theta=90^\\circ)` },
    ];
  },

  answer: 'Equipotentials: $R=c_V\\sqrt{\\cos\\theta}$; field lines: $R=c_E\\sin^2\\theta$. Both are rotationally symmetric about the $z$-axis and everywhere normal to each other.',
};
