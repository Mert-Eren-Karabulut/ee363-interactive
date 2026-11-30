// Lecture 6-3 — Vector magnetic potential.
import { COLORS } from '../../engine/colors.js';
import { V, fromCyl, fmt } from '../../engine/math.js';
import { ampPath, helix, COPPER } from './_a-helpers.js';

const L = 1.5; // half-length of the wire
const AS = 0.5; // solenoid radius
const HS = 1.6; // solenoid half-length

/** A_z of a straight wire from −L to L on the z-axis, units μ0I/4π (Eq. 6-34). */
function Az(r, z) {
  r = Math.max(r, 0.03);
  const p = z + L + Math.hypot(z + L, r), m = z - L + Math.hypot(z - L, r);
  return Math.log(p / Math.max(m, 1e-9));
}

export default {
  section: '6-3',
  title: 'Vector Magnetic Potential',
  statement: `Because $\\nabla\\cdot\\mathbf{B}=0$, $\\mathbf{B}$ is solenoidal and can be written as the curl of a **vector magnetic potential** $\\mathbf{A}$ (Wb/m). Choosing $\\nabla\\cdot\\mathbf{A}=0$ (Coulomb gauge) turns $\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}$ into a vector Poisson's equation: each Cartesian component of $\\mathbf{A}$ is produced by the same component of $\\mathbf{J}$, exactly as $V$ is produced by $\\rho$.

So $\\mathbf{A}$ points along the current. Its line integral around a closed path equals the magnetic flux through the path.`,
  keyEquations: [
    { tex: '\\mathbf{B}=\\nabla\\times\\mathbf{A}\\quad(\\mathrm{T})', note: 'definition of $\\mathbf{A}$' },
    { tex: '\\nabla\\cdot\\mathbf{A}=0', note: 'Coulomb condition (Coulomb gauge)' },
    { tex: '\\nabla^2\\mathbf{A}=-\\mu_0\\mathbf{J}', note: "vector Poisson's equation" },
    { tex: "\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V'}\\frac{\\mathbf{J}}{R}\\,dv'\\quad(\\mathrm{Wb/m})", note: "compare $V=\\frac{1}{4\\pi\\epsilon_0}\\int_{V'}\\frac{\\rho}{R}dv'$" },
    { tex: '\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{Wb})', note: 'magnetic flux through $S$ bounded by $C$' },
  ],
  params: [
    { id: 'rc', label: 'r_C', min: 0.15, max: 2.2, step: 0.01, value: 1.1, hint: 'radius of path C (solenoid, steps 4–5)' },
  ],
  camera: { position: [3.6, -5.2, 2.2], target: [0, 0, 0] },

  build(k, p) {
    // ── straight wire: A ∥ J ──
    const wire = k.group(
      k.wire([[0, 0, -L], [0, 0, L]], { radius: 0.045, color: COPPER, I: 1, count: 7, dotSize: 0.055 }),
      k.label([0, 0, L + 0.2], 'I', { color: COLORS.J }),
    );
    const plane = k.scalarPlane((q) => Az(Math.abs(q.x), q.z), {
      origin: [-2.2, 0, -2.0], u: [4.4, 0, 0], v: [0, 0, 4.0], n: [110, 100], map: 'magnitude', range: [0, 3.2], opacity: 0.35, contours: [0.3, 0.6, 1.0, 1.5, 2.1], contourColor: COLORS.A, contourWidth: 2,
    });
    const Aat = (x) => V(0, 0, Az(Math.hypot(x.x, x.y), x.z));
    const pts = [];
    for (const x of [-1.8, -1.15, -0.6, 0.6, 1.15, 1.8]) for (const z of [-1.4, -0.7, 0, 0.7, 1.4]) pts.push(V(x, -0.02, z - 0.2));
    const Aw = k.group(
      plane,
      k.vectorField(Aat, pts, { color: COLORS.A, scale: 0.45, mode: 'log' }),
      k.label([1.15, 0, 1.45], '\\mathbf{A}=\\mathbf{a}_zA_z', { color: COLORS.A }),
    );
    const Bw = (x) => {
      const r = Math.hypot(x.x, x.y);
      const z = x.z;
      const Bphi = (1 / r) * ((z + L) / Math.hypot(z + L, r) - (z - L) / Math.hypot(z - L, r)); // = −∂Az/∂r
      return fromCyl(x, 0, Bphi, 0);
    };
    const BwL = k.group(
      ...[-0.8, 0.2, 1.0].map((z) => k.fieldLines(Bw, [0.35, 0.75, 1.3].map((r) => [r, 0, z]), { color: COLORS.B, width: 2.6, arrows: 3, step: 0.03, maxSteps: 900 })),
      k.label([-1.35, 0.2, 1.6], '\\mathbf{B}=\\nabla\\times\\mathbf{A}', { color: COLORS.B }),
    );

    // ── long solenoid: flux = circulation of A ──
    const wpts = helix([0, 0, -HS], [0, 0, HS], AS * 1.03, 22, 20);
    const sol = k.group(
      k.cylinder([0, 0, -HS], [0, 0, HS], AS, { color: '#dfe7ef', opacity: 0.22, open: true }),
      k.line(wpts, { color: COPPER, width: 1.8 }),
      k.flow(wpts, { count: 60, speed: 1.0, size: 0.028 }),
      k.vectorField(() => V(0, 0, 1), [[0, 0, -0.9], [0.25, 0, 0.1], [-0.25, 0, 0.1], [0, 0.25, -0.5], [0, -0.25, 0.7]].map((q) => V(...q)), { color: COLORS.B, scale: 0.55, mode: 'unit', thickness: 0.95 }),
      k.label([0.95, 0, HS + 0.2], '\\mathbf{B}\\ \\text{inside only}', { color: COLORS.B }),
    );
    const Aphi = (r) => (r < AS ? r / 2 : (AS * AS) / (2 * r)); // units μ0 n I
    const Asol = (x) => fromCyl(x, 0, Aphi(Math.hypot(x.x, x.y)), 0);
    const zc = 0.45;
    const ringPts = [];
    for (const r of [0.85, 1.4, 2.0]) {
      const n = Math.round(6 + 6 * r);
      for (let i = 0; i < n; i++) { const t = (2 * Math.PI * (i + 0.5)) / n; ringPts.push(V(r * Math.cos(t), r * Math.sin(t), zc)); }
    }
    const Afield = k.group(
      k.vectorField(Asol, ringPts, { color: COLORS.A, scale: 0.5 }),
      k.label([2.05, 0, zc], '\\mathbf{A}=\\mathbf{a}_\\phi A_\\phi', { color: COLORS.A, offset: [30, 0] }),
    );
    const rc = p.rc;
    const C = k.group(
      ampPath(k, k.circle([0, 0, zc], rc, [0, 0, 1], 120)),
      k.disk([0, 0, zc], rc, [0, 0, 1], { color: COLORS.gauss, opacity: 0.2 }),
      k.label([rc * Math.cos(-0.8), rc * Math.sin(-0.8), zc], 'C', { color: COLORS.amp, offset: [16, 10] }),
      k.label([-rc * 0.7, rc * 0.7, zc], 'S', { color: COLORS.gauss }),
    );

    return { axes: k.axes({ length: 1.9, labels: true }), wire, Aw, BwL, sol, Afield, C };
  },

  steps: [
    {
      title: '$\\nabla\\cdot\\mathbf{B}=0\\;\\Rightarrow\\;\\mathbf{B}=\\nabla\\times\\mathbf{A}$',
      text: 'The divergence of a curl is always zero, so a solenoidal $\\mathbf{B}$ can be written as the curl of a vector field $\\mathbf{A}$. A vector is specified by its curl *and* its divergence, so we must still choose $\\nabla\\cdot\\mathbf{A}$.',
      math: '\\nabla\\times\\nabla\\times\\mathbf{A}=\\nabla(\\nabla\\cdot\\mathbf{A})-\\nabla^2\\mathbf{A}=\\mu_0\\mathbf{J}',
      show: ['axes', 'wire', 'BwL'],
    },
    {
      title: 'Coulomb gauge → vector Poisson’s equation',
      text: 'With $\\nabla\\cdot\\mathbf{A}=0$, each component obeys a scalar Poisson’s equation, $\\nabla^2A_x=-\\mu_0J_x$, … . The current here has only a $z$-component, so $\\mathbf{A}$ is everywhere parallel to the wire. Colour and green contours show $A_z$ in the $xz$-plane.',
      math: "\\nabla^2\\mathbf{A}=-\\mu_0\\mathbf{J}\\;\\Rightarrow\\;\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V'}\\frac{\\mathbf{J}}{R}\\,dv'",
      show: ['axes', 'wire', 'Aw'],
      onEnter({ layers }) { layers.Aw.children[0].visible = true; },
      view: { position: [0.4, -6.4, 0.8], target: [0, 0, 0] },
    },
    {
      title: '$\\mathbf{B}=\\nabla\\times\\mathbf{A}$ circles around $\\mathbf{A}$',
      text: 'Taking the curl of $\\mathbf{a}_zA_z(r,z)$ gives $B_\\phi=-\\partial A_z/\\partial r$: $\\mathbf{B}$ is perpendicular to $\\mathbf{A}$ and strongest where $A_z$ changes fastest (close to the wire).',
      math: '\\mathbf{B}=\\nabla\\times(\\mathbf{a}_zA_z)=-\\mathbf{a}_\\phi\\frac{\\partial A_z}{\\partial r}',
      show: ['axes', 'wire', 'Aw', 'BwL'],
      onEnter({ layers }) { layers.Aw.children[0].visible = false; },
      view: { position: [3.6, -5.2, 2.2], target: [0, 0, 0] },
    },
    {
      title: 'Flux as a line integral of $\\mathbf{A}$',
      text: 'By Stokes’s theorem the flux through $S$ equals the circulation of $\\mathbf{A}$ around its boundary $C$. Long solenoid: $\\mathbf{B}$ is uniform inside, and $\\mathbf{A}$ circles around the axis like the current in the turns.',
      math: '\\Phi=\\int_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}',
      show: ['axes', 'sol', 'Afield', 'C'],
      view: { position: [3.4, -4.6, 3.4], target: [0, 0, 0] },
    },
    {
      title: '$\\mathbf{A}\\neq0$ where $\\mathbf{B}=0$',
      text: 'Outside the solenoid $\\mathbf{B}=0$, but $A_\\phi\\propto1/r$ is not zero: $2\\pi r A_\\phi$ stays equal to the flux $\\Phi$ inside. Drag $r_C$: once $C$ is outside the solenoid, $\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}$ no longer changes.',
      view: { position: [2.2, -3.2, 4.8], target: [0, 0, 0] },
      math: '\\begin{gathered}\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}=2\\pi r_CA_\\phi \\\\[4pt] =\\begin{cases}\\mu_0nI\\,\\pi r_C^2 & r_C<a\\\\ \\mu_0nI\\,\\pi a^2 & r_C>a\\end{cases}\\end{gathered}',
    },
  ],

  results(p) {
    const r = p.rc;
    const circ = 2 * Math.PI * r * (r < AS ? r / 2 : (AS * AS) / (2 * r));
    const flux = Math.PI * Math.min(r, AS) ** 2;
    const u = '\\,\\mu_0nI';
    return [
      { label: 'r_C/a', value: fmt(r / AS, 3) },
      { label: '\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', value: fmt(circ, 3) + u },
      { label: '\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}', value: fmt(flux, 3) + u },
    ];
  },
};
