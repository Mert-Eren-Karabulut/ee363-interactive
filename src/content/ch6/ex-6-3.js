// Example 6-3 (Cheng) — B inside an infinitely long solenoid with air core.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';
import { ampPath, solenoidBrz, COPPER } from './_a-helpers.js';

const A = 0.42; // solenoid radius (scene)
const HL = 2.6; // half length of the drawn solenoid

/** Bend the solenoid (axis along x, |s| ≤ HL) into an arc in the xy-plane; f = 1 closes it into a toroid. */
function bender(f) {
  const kap = (f * 2 * Math.PI) / (2 * HL);
  return (s, u, w) => {
    if (kap < 1e-6) return V(s, u, w);
    const al = kap * s;
    const c = V(Math.sin(al) / kap, (1 - Math.cos(al)) / kap, 0);
    const nrm = V(-Math.sin(al), Math.cos(al), 0);
    return c.addScaledVector(nrm, u).add(V(0, 0, w));
  };
}

export default {
  id: '6-3',
  section: '6-2',
  title: 'B inside a long solenoid',
  source: 'book',
  statement: `Determine the magnetic flux density inside an infinitely long solenoid with air core having $n$ closely wound turns per unit length and carrying a current $I$.

Solve it in two ways: (a) as a direct application of Ampère’s circuital law; (b) as a special case of the toroid of Example 6-2.`,
  params: [
    { id: 'n', label: 'n', min: 200, max: 3000, step: 100, value: 1000, unit: '\\text{turns/m}' },
    { id: 'I', label: 'I', min: 0.1, max: 5, step: 0.1, value: 1, unit: '\\text{A}' },
  ],
  camera: { position: [0.3, -7.4, 2.4], target: [0, 0, 0] },

  build(k, p) {
    const turns = Math.max(10, Math.min(60, Math.round((p.n / 1000) * 24)));
    // winding: as s increases the wire turns so that B inside points along −x (right to left, Fig. 6-4)
    const coil = (map, rr = A * 1.04) => {
      const pts = [];
      const M = turns * 20;
      for (let i = 0; i <= M; i++) {
        const t = i / M, s = -HL + 2 * HL * t, ps = 2 * Math.PI * turns * t;
        pts.push(map(s, rr * Math.cos(ps), -rr * Math.sin(ps)));
      }
      return pts;
    };
    const straight = bender(0);
    const wpts = coil(straight);
    const solenoid = k.group(
      k.cylinder([-HL, 0, 0], [HL, 0, 0], A, { color: '#dfe7ef', opacity: 0.2, open: true }),
      k.line(wpts, { color: COPPER, width: 2.6 }),
      k.flow(wpts, { count: 3 * turns, speed: 1.0, size: 0.03 }),
      k.label([-HL - 0.15, 0, -A - 0.3], 'I', { color: COLORS.J }),
      k.label([0, 0, -A - 0.34], 'n\\ \\text{turns per unit length}', { color: COPPER, size: 15 }),
    );

    // exact field of the finite (but long) solenoid, K = −1 → B along −x
    const B = (x) => {
      const rho = Math.hypot(x.y, x.z);
      const [Br, Bx] = solenoidBrz(A, 2 * HL, rho, x.x);
      if (rho < 1e-9) return V(-Bx, 0, 0);
      return V(-Bx, (-Br * x.y) / rho, (-Br * x.z) / rho);
    };
    const seeds = [];
    for (const z of [-0.3, -0.15, 0, 0.15, 0.3]) seeds.push([0, 0, z]);
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.6, arrows: 4, step: 0.04, maxSteps: 900, bounds: [[-5, -3, -2.6], [5, 3, 2.6]] });
    const arrows = k.vectorField(B, [-1.8, -0.9, 0, 0.9, 1.8].map((x) => V(x + 0.25, 0, 0)), { color: COLORS.B, scale: 0.5, mode: 'unit' });
    const Blines = k.group(lines, arrows, k.label([1.6, 0, 0.12], '\\mathbf{B}', { color: COLORS.B }));

    const L = 1.3, z0 = 0.14, z1 = A + 0.55;
    const C = k.group(
      ampPath(k, [[L / 2, 0, z0], [-L / 2, 0, z0], [-L / 2, 0, z1], [L / 2, 0, z1], [L / 2, 0, z0]]),
      k.arrow([0.3, 0, z0], [-0.35, 0, 0], { color: COLORS.amp, head: 0.12, shaft: 0.015 }),
      k.label([L / 2 + 0.05, 0, z1], 'C', { color: COLORS.amp, offset: [14, 0] }),
      k.dimension([-L / 2, 0, z1 + 0.12], [L / 2, 0, z1 + 0.12], 'L', { color: '#444' }),
    );

    // bending frames: straight solenoid → toroid (b → ∞ in reverse)
    const frames = [];
    const NF = 7;
    for (let j = 0; j < NF; j++) {
      const f = j / (NF - 1);
      const map = bender(f);
      const pts = coil(map);
      const core = [];
      for (let i = 0; i <= 60; i++) core.push(map(-HL + (2 * HL * i) / 60, 0, 0));
      const g = k.group(
        k.line(pts, { color: COPPER, width: 2.2 }),
        k.line(core, { color: COLORS.B, width: 3, dashed: true, dash: 0.1, gap: 0.06 }),
      );
      const mid = map(0, 0, 0), ahead = map(-0.5, 0, 0);
      g.add(k.arrow(mid, ahead.sub(mid).normalize().multiplyScalar(0.55), { color: COLORS.B, head: 0.16 }));
      if (j === NF - 1) g.add(k.label([1.75, 0.83, 0], '\\text{toroid: } N=2\\pi b\\,n', { color: '#444', size: 14 }));
      g.visible = j === 0;
      frames.push(g);
    }
    const bend = k.group(...frames);
    bend.userData.frames = frames;

    return { axes: k.axes({ length: [HL + 0.6, 1.0, 1.0], labels: true }), solenoid, Blines, C, bend };
  },

  steps: [
    {
      title: 'A long solenoid',
      text: '$n$ closely wound turns per unit length carry the current $I$ (Fig. 6-4). The drawn solenoid is long compared with its radius.',
      show: ['axes', 'solenoid'],
    },
    {
      title: 'Field lines',
      text: 'Inside, $\\mathbf{B}$ is uniform and parallel to the axis. Outside an infinitely long solenoid there is no magnetic field (here the field lines return outside only far away, around the ends).',
      add: ['Blines'],
      view: { position: [0.6, -8.2, 1.4], target: [0, 0, 0] },
      style: { solenoid: { opacity: 0.45 } },
    },
    {
      title: '(a) Ampère’s law on a rectangle',
      text: 'Take a rectangular contour $C$ of length $L$, partly inside and partly outside. Only the side inside contributes: outside $\\mathbf{B}=0$, and on the short sides $\\mathbf{B}\\perp d\\boldsymbol{\\ell}$. $C$ links $nL$ turns.',
      math: 'BL=\\mu_0\\,nL\\,I\\quad\\Longrightarrow\\quad B=\\mu_0 nI',
      add: ['C'],
      view: { position: [0.2, -4.2, 0.9], target: [0, 0, 0.35] },
      style: { solenoid: { opacity: 0.45 } },
    },
    {
      title: 'Direction of $\\mathbf{B}$',
      text: 'By the right-hand rule (fingers along the current in the turns, thumb along $\\mathbf{B}$), $\\mathbf{B}$ goes from right to left here, as in Fig. 6-4.',
      show: ['axes', 'solenoid', 'Blines'],
      view: { position: [2.4, -5.6, 2.6], target: [0, 0, 0] },
      style: { solenoid: { opacity: 0.45 } },
    },
    {
      title: '(b) As a special case of the toroid',
      text: 'Bend the solenoid into a toroid: the straight solenoid is a toroid with $b\\to\\infty$. When $a\\ll b$, $B$ is constant over the cross section and $N/2\\pi b=n$.',
      math: 'B=\\mu_0\\Big(\\frac{N}{2\\pi b}\\Big)I=\\mu_0 nI',
      show: ['bend'],
      view: { position: [0.4, -2.6, 6.4], target: [0, 0.6, 0] },
      onEnter({ layers, k, animate }) {
        const fr = layers.bend.userData.frames;
        const set = (j) => fr.forEach((g, i) => (g.visible = i === j));
        if (!animate) return set(fr.length - 1);
        set(0);
        k.tween(2.4, (u) => set(Math.min(fr.length - 1, Math.floor(u * fr.length))), { ease: 'linear' });
      },
    },
  ],

  results(p) {
    return [
      { label: 'B=\\mu_0 nI', value: fmtSI(MU0 * p.n * p.I, 'T') },
    ];
  },

  answer: '$$B=\\mu_0 nI\\qquad\\text{(uniform inside, zero outside)}$$',
};
