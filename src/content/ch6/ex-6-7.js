// Example 6-7 (Cheng) — B at a distant point of a small circular loop (magnetic dipole).
import { COLORS } from '../../engine/colors.js';
import { V, fmt, integrate } from '../../engine/math.js';
import { loopField, loopBrz, COPPER } from './_a-helpers.js';

const B0 = 0.5; // loop radius b in the scene

function exactA(Rb, th) {
  // A_φ / (μ0 I / 4π) with R in units of b (b = 1)
  const f = (ph) => Math.sin(ph) / Math.sqrt(Rb * Rb + 1 - 2 * Rb * Math.sin(th) * Math.sin(ph));
  return 2 * integrate(f, -Math.PI / 2, Math.PI / 2, 400);
}

export default {
  id: '6-7',
  section: '6-5',
  title: 'Small loop at a distant point (magnetic dipole)',
  source: 'book',
  statement: `Find the magnetic flux density at a distant point of a small circular loop of radius $b$ that carries current $I$ (a *magnetic dipole*). "Distant" means $R\\gg b$.`,
  params: [
    { id: 'Rb', label: 'R/b', min: 1.5, max: 6, step: 0.1, value: 4 },
    { id: 'th', label: '\\theta', min: 5, max: 90, step: 1, value: 50, unit: '^\\circ' },
    { id: 'ph', label: "\\phi'", min: 5, max: 85, step: 1, value: 35, unit: '^\\circ', hint: 'element pair' },
  ],
  camera: { position: [3.4, -3.2, 2.2], target: [0, 0.7, 0.6] },

  build(k, p) {
    const b = B0, R = p.Rb * b, th = (p.th * Math.PI) / 180, ph = (p.ph * Math.PI) / 180;
    const P = V(0, R * Math.sin(th), R * Math.cos(th));
    const loopPts = k.circle([0, 0, 0], b, [0, 0, 1], 120);
    const geom = k.group(
      k.wire(loopPts, { radius: 0.018, color: COPPER, I: 1, count: 10, closed: true, dotSize: 0.03 }),
      k.label([b * Math.cos(-2.2), b * Math.sin(-2.2), 0], 'I', { color: COLORS.J, offset: [-10, -8] }),
      k.line([[0, 0, 0], P], { color: '#444', width: 2 }),
      k.label(P.clone().multiplyScalar(0.55), 'R', { color: '#444', offset: [-12, 8] }),
      k.sphere(P, 0.04, { color: '#222' }),
      k.label(P, 'P(R,\\theta,\\pi/2)', { offset: [52, 10], bg: 'none' }),
      k.angleArc([0, 0, 0], [0, 0, 1], P, 0.45, '\\theta', { color: '#444' }),
    );
    const elem = (phi, col) => {
      const src = V(b * Math.cos(phi), b * Math.sin(phi), 0);
      const dl = V(-Math.sin(phi), Math.cos(phi), 0);
      return {
        src, dl,
        g: k.group(
          k.arrow(src.clone().addScaledVector(dl, -0.12), dl.clone().multiplyScalar(0.26), { color: col, head: 0.09, shaft: 0.016 }),
          k.line([src, P], { color: col, width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }),
        ),
      };
    };
    const e1 = elem(ph, COLORS.diff);
    const e2 = elem(Math.PI - ph, '#c2255c');
    const one = k.group(e1.g,
      k.label(e1.src, "d\\boldsymbol{\\ell}'", { color: COLORS.diff, offset: [18, -12] }),
      k.label(e1.src.clone().lerp(P, 0.4), 'R_1', { color: COLORS.diff, offset: [14, 0] }),
      k.line([[0, 0, 0], e1.src], { color: '#888', width: 1.5 }),
      k.angleArc([0, 0, 0], [1, 0, 0], e1.src, 0.18, "\\phi'", { color: '#666' }),
    );
    // A contributions at P (parallel to the elements), and their sum along −a_x = a_φ
    const s = 0.55;
    const pair = k.group(e2.g,
      k.arrow(P, e1.dl.clone().multiplyScalar(s), { color: COLORS.A, head: 0.1, shaft: 0.015, opacity: 0.6 }),
      k.arrow(P, e2.dl.clone().multiplyScalar(s), { color: COLORS.A, head: 0.1, shaft: 0.015, opacity: 0.6 }),
      k.arrow(P, e1.dl.clone().add(e2.dl).multiplyScalar(s), { color: COLORS.A, head: 0.13, shaft: 0.03, label: '\\mathbf{a}_\\phi=-\\mathbf{a}_x', labelOffset: [-30, -16] }),
    );
    // law of cosines: P'' = projection of P on the xy-plane, ψ between OP and OP'
    const P2 = V(0, R * Math.sin(th), 0);
    const cosines = k.group(
      k.line([P, P2], { color: '#888', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([[0, 0, 0], P2], { color: '#888', width: 1.5 }),
      k.sphere(P2, 0.03, { color: '#666' }),
      k.label(P2, "P''", { color: '#555', offset: [14, -10], bg: 'none' }),
      k.label(e1.src, "P'", { color: '#555', offset: [-16, 12], bg: 'none' }),
      k.angleArc([0, 0, 0], e1.src, P, 0.28, '\\psi', { color: COLORS.diff }),
    );
    // exact flux lines vs ideal dipole lines in the yz-plane
    const Bl = loopField(b);
    const seeds = [[0, 0.5 * b, 0], [0, -0.5 * b, 0]].concat([1.6, 2.4, 3.4].flatMap((f) => [[0, f * b, 0], [0, -f * b, 0]]));
    const lines = k.fieldLines(Bl, seeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.02, maxSteps: 1400, bounds: [[-0.1, -3.5, -2.6], [0.1, 3.5, 2.6]] });
    const dash = [];
    for (const Rm of [1.6, 2.4, 3.4].map((f) => f * b)) {
      for (const sg of [1, -1]) dash.push(k.line(k.curve((t) => { const r = Rm * Math.sin(t) ** 2; return [0, sg * r * Math.sin(t), r * Math.cos(t)]; }, 0.03, Math.PI - 0.03, 120), { color: '#666', width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }));
    }
    const field = k.group(lines, ...dash, k.label([0, 2.4 * b, -0.75], '\\text{dashed: Eq. (6-44)}', { color: '#555', size: 14 }));

    return { axes: k.axes({ length: [0.9, Math.max(1.2, R * Math.sin(th) + 0.4), Math.max(1.2, R * Math.cos(th) + 0.4)], labels: true }), geom, one, pair, cosines, field };
  },

  steps: [
    {
      title: 'Geometry (Fig. 6-8)',
      text: 'The loop is centred at the origin of spherical coordinates. By symmetry $\\mathbf{B}$ does not depend on $\\phi$, so pick $P(R,\\theta,\\pi/2)$ in the $yz$-plane.',
      show: ['axes', 'geom'],
    },
    {
      title: 'Vector potential with $R_1$',
      text: '$R_1$ is the distance from the source element to $P$. Note that $\\mathbf{a}_{\\phi\'}$ at $d\\boldsymbol{\\ell}\'$ is *not* $\\mathbf{a}_\\phi$ at $P$ (which is $-\\mathbf{a}_x$).',
      math: "\\begin{gathered}\\mathbf{A}=\\frac{\\mu_0I}{4\\pi}\\oint_{C'}\\frac{d\\boldsymbol{\\ell}'}{R_1}, \\\\[4pt] d\\boldsymbol{\\ell}'=(-\\mathbf{a}_x\\sin\\phi'+\\mathbf{a}_y\\cos\\phi')\\,b\\,d\\phi'\\end{gathered}",
      add: ['one'],
    },
    {
      title: 'Symmetric pairs of elements',
      text: 'For every $I\\,d\\boldsymbol{\\ell}\'$ there is one on the other side of the $y$-axis. Their $\\mathbf{a}_y$-contributions cancel; the $-\\mathbf{a}_x$ ones add.',
      math: "\\begin{gathered}\\mathbf{A}=-\\mathbf{a}_x\\frac{\\mu_0I}{4\\pi}\\int_0^{2\\pi}\\frac{b\\sin\\phi'}{R_1}d\\phi' \\\\[4pt] =\\mathbf{a}_\\phi\\frac{\\mu_0Ib}{2\\pi}\\int_{-\\pi/2}^{\\pi/2}\\frac{\\sin\\phi'}{R_1}d\\phi'\\end{gathered}",
      add: ['pair'],
    },
    {
      title: 'Law of cosines in triangle $OPP\'$',
      text: '$R\\cos\\psi$ is the projection of $R$ on $OP\'$, the same as the projection of $OP\'\'=R\\sin\\theta$ on $OP\'$.',
      math: "\\begin{gathered}R_1^2=R^2+b^2-2bR\\cos\\psi \\\\[4pt] =R^2+b^2-2bR\\sin\\theta\\sin\\phi'\\end{gathered}",
      hide: ['pair'],
      add: ['cosines'],
    },
    {
      title: 'Far away, $R^2\\gg b^2$',
      text: 'Neglect $b^2/R^2$ and expand to first order. The live values compare the exact integral with this approximation: try small $R/b$.',
      math: "\\begin{gathered}\\frac1{R_1}\\cong\\frac1R\\Big(1+\\frac bR\\sin\\theta\\sin\\phi'\\Big)\\;\\Rightarrow\\;\\mathbf{A} \\\\[4pt] =\\mathbf{a}_\\phi\\frac{\\mu_0Ib^2}{4R^2}\\sin\\theta\\end{gathered}",
      show: ['axes', 'geom', 'one', 'pair'],
    },
    {
      title: '$\\mathbf{B}=\\nabla\\times\\mathbf{A}$',
      text: 'The same form as the far field of an electric dipole. Exact flux lines (solid) and the dipole formula (dashed) agree when $R\\gg b$.',
      math: '\\mathbf{B}=\\frac{\\mu_0Ib^2}{4R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)',
      show: ['axes', 'geom', 'field'],
      view: { position: [7.4, 0, 0.6], target: [0, 0, 0.2] },
    },
  ],

  results(p) {
    const th = (p.th * Math.PI) / 180, R = p.Rb;
    const Aex = exactA(R, th);
    const Aap = (Math.PI * Math.sin(th)) / (R * R); // μ0Ib²sinθ/4R² in units μ0I/4π, b = 1
    const [Br, Bz] = loopBrz(1, R * Math.sin(th), R * Math.cos(th));
    const Bex = Math.hypot(Br, Bz);
    const Bap = Math.sqrt(4 * Math.cos(th) ** 2 + Math.sin(th) ** 2) / (4 * R ** 3); // μ0Ib²/4R³ |…| with μ0 = I = b = 1
    return [
      { label: 'A_{\\text{exact}}/A_{(6\\text{-}43)}', value: fmt(Aex / Aap, 4) },
      { label: '|\\mathbf{B}|_{\\text{exact}}/|\\mathbf{B}|_{(6\\text{-}44)}', value: fmt(Bex / Bap, 4) },
    ];
  },

  answer: '$$\\mathbf{B}=\\frac{\\mu_0Ib^2}{4R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)$$ — a **magnetic dipole** with moment $\\mathbf{m}=\\mathbf{a}_zI\\pi b^2$.',
};
