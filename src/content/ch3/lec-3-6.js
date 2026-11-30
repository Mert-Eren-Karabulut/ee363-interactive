// Lecture 3-6 — Conductors in a static electric field.
// An uncharged conducting spherical shell in a uniform field E0 a_z (exact solution, cf. Example 4-10):
// induced surface charge ρs = 3ε0E0 cosθ, E = 0 inside, E normal at the surface, shielding of the cavity.
import { COLORS } from '../../engine/colors.js';
import { V, dipoleField } from '../../engine/math.js';
import { ballShell, cutOpen, sci, EPS0_SI } from './_helpers.js';

const B = 0.95; // radius of the conductor
const TH = (40 * Math.PI) / 180; // where the small path / pillbox sit on the surface
const ZB = 2.3;

const Eext = (x) => (x.length() < B ? V() : V(0, 0, 1).add(dipoleField([0, 0, 1])(x).multiplyScalar(B ** 3)));

export default {
  section: '3-6',
  title: 'Conductors in Static Electric Field',
  statement: `In a conductor the outer electrons move freely. Charges put inside (or induced by an external field) move until **both the charge and the field inside vanish**; this takes about $10^{-19}$ s in copper. The charge sits on the surface, the field just outside is normal to it, and the whole conductor is an equipotential body.

The scene: an uncharged conducting spherical shell placed in a uniform field $\\mathbf{E}_0=\\mathbf{a}_zE_0$ (field lines from the exact solution, derived in Example 4-10).`,
  keyEquations: [
    { tex: '\\rho=0,\\qquad\\mathbf{E}=0', note: 'inside a conductor under static conditions (3-69, 3-70)' },
    { tex: 'E_t=0', note: 'tangential $\\mathbf{E}$ on a conductor surface (3-71)' },
    { tex: 'E_n=\\frac{\\rho_s}{\\epsilon_0}', note: 'normal $\\mathbf{E}$ at a conductor/free-space boundary (3-72)' },
  ],
  params: [
    { id: 'E0', label: 'E_0', min: 1, max: 100, step: 1, value: 10, unit: '\\,\\mathrm{kV/m}', hint: 'live values only' },
  ],
  camera: { position: [1.2, -7.6, 1.4], target: [0, 0, 0] },

  build(k) {
    const xs = [-1.9, -1.45, -1.05, -0.7, -0.38, -0.12, 0.12, 0.38, 0.7, 1.05, 1.45, 1.9];
    const bounds = [[-3, -1, -ZB], [3, 1, ZB]];
    // uniform field before the conductor is introduced
    const uniform = k.group(...xs.map((x) => k.fieldLines(() => V(0, 0, 1), [[x, 0, -ZB]], { color: COLORS.E, width: 2.2, direction: 'forward', step: 0.1, bounds, arrows: 2 })),
      k.label([2.25, 0, 1.6], '\\mathbf{E}_0=\\mathbf{a}_zE_0', { color: COLORS.E }));
    const ghost = k.line(k.circle([0, 0, 0], B, [0, 1, 0], 100), { color: '#888', width: 1.5, dashed: true, dash: 0.07, gap: 0.05 });

    // lines with the conductor present: trace from the bottom; those that land on the sphere restart on top
    const stop = (x) => x.length() < B + 0.005;
    const bottom = xs.map((x) => [x, 0, -ZB]);
    const hits = bottom.filter((s) => k.traceLine(Eext, s, { direction: 'forward', step: 0.03, maxSteps: 400, bounds, stop }).at(-1).length() < B + 0.05);
    const lines = k.group(
      k.fieldLines(Eext, bottom, { color: COLORS.E, width: 2.4, direction: 'forward', step: 0.03, maxSteps: 400, bounds, stop, arrows: 2 }),
      k.fieldLines(Eext, hits.map(([x]) => [x, 0, ZB]), { color: COLORS.E, width: 2.4, direction: 'backward', step: 0.03, maxSteps: 400, bounds, stop, arrows: 2 }),
    );

    // the conductor: a cut-away shell coloured by ρs = 3ε0E0 cosθ
    // closed shell B−0.07 ≤ R ≤ B, a wedge facing the camera (−y, half-angle 0.55) cut away: the
    // cut faces are drawn filled, so the metal looks solid and the hollow cavity is visible
    const shellM = ballShell(k, B - 0.07, B, { color: '#ffffff', rough: 0.4 });
    k.colorMesh(shellM, (x) => (x.length() > B - 0.035 ? x.z / B : 0), { map: 'diverging', range: [-1, 1] });
    const al = 0.55;
    cutOpen(k, shellM, [
      { normal: [-Math.cos(al), -Math.sin(al), 0], point: [0, 0, 0] },
      { normal: [Math.cos(al), -Math.sin(al), 0], point: [0, 0, 0] },
    ], { mode: 'intersection', cap: '#aab2bb' });
    const conductor = k.group(shellM,
      k.label([0, -0.3, 0.05], '\\mathbf{E}=0', { color: '#333' }),
      k.label([-B * 0.6, -0.3, B + 0.45], '\\rho_s=3\\epsilon_0E_0\\cos\\theta', { color: '#444', size: 15 }),
      k.label([-0.75, -0.2, B + 0.05], '\\rho_s>0', { color: COLORS.pos }),
      k.label([-0.75, -0.2, -B - 0.05], '\\rho_s<0', { color: COLORS.neg }),
    );

    // local frame on the surface
    const n = V(Math.sin(TH), 0, Math.cos(TH)), t = V(Math.cos(TH), 0, -Math.sin(TH));
    const S = n.clone().multiplyScalar(B);
    const at = (u, h) => S.clone().addScaledVector(t, u).addScaledVector(n, h);
    const w = 0.22, hh = 0.1;
    const path = k.group(
      k.line([at(-w, hh), at(w, hh), at(w, -hh), at(-w, -hh), at(-w, hh)], { color: COLORS.amp, width: 4 }),
      k.label(at(0, hh + 0.12), '\\Delta w', { color: COLORS.amp, size: 15 }),
      k.label(at(-w - 0.12, 0), 'a', { color: COLORS.amp, bg: 'none' }),
      k.label(at(w + 0.12, 0), 'b', { color: COLORS.amp, bg: 'none' }),
      k.arrow(at(-0.1, 0.06), n.clone().multiplyScalar(0.55), { color: COLORS.E, glow: true, head: 0.12, label: '\\mathbf{a}_nE_n', labelOffset: [24, -6] }),
    );
    const pill = k.group(
      k.cylinder(at(0, -0.09), at(0, 0.09), 0.2, { color: COLORS.gauss, opacity: 0.45 }),
      k.arrow(at(0, 0.09), n.clone().multiplyScalar(0.55), { color: COLORS.E, glow: true, head: 0.12, label: 'E_n', labelOffset: [20, -6] }),
      k.label(at(0.42, 0), '\\Delta S', { color: COLORS.gauss }),
    );

    return { uniform, ghost, lines, conductor, path, pill };
  },

  steps: [
    {
      title: 'A uniform external field',
      text: 'Before the conductor is placed (dashed outline), the field is $\\mathbf{E}_0=\\mathbf{a}_zE_0$.',
      show: ['uniform', 'ghost'],
    },
    {
      title: 'Induced surface charge',
      text: 'Free electrons move against the field: negative charge collects on the lower half, positive on the upper half (colour). In equilibrium the induced field cancels $\\mathbf{E}_0$ everywhere inside.',
      math: '\\text{inside: }\\ \\rho=0,\\quad\\mathbf{E}=0',
      show: ['conductor', 'lines'],
    },
    {
      title: 'Field lines meet the surface at right angles',
      text: 'A tangential component would move the surface charges, so in equilibrium $\\mathbf{E}$ is normal to the surface and the surface is an equipotential. Lines end on $-$ charges and start on $+$ charges.',
    },
    {
      title: 'Tangential component: path $abcda$',
      text: 'Half of the small path is in free space, half in the conductor where $\\mathbf{E}=0$. Let $\\Delta h\\to0$:',
      math: '\\oint_{abcda}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=E_t\\Delta w=0\\;\\Rightarrow\\;E_t=0',
      add: ['path'],
      style: { lines: { opacity: 0.4 } },
      view: { position: [2.2, -4.4, 1.6], target: [0.5, 0, 0.6] },
    },
    {
      title: 'Normal component: pillbox',
      text: 'Top face in free space, bottom face in the conductor ($\\mathbf{E}=0$):',
      math: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=E_n\\Delta S=\\frac{\\rho_s\\Delta S}{\\epsilon_0}\\;\\Rightarrow\\;E_n=\\frac{\\rho_s}{\\epsilon_0}',
      hide: ['path'],
      add: ['pill'],
      style: { lines: { opacity: 0.4 } },
    },
    {
      title: 'Electrostatic shielding',
      text: 'The shell is hollow, yet the cavity is field-free: nothing outside can produce a field inside a closed conductor. This is why sensitive equipment is put in metal boxes.',
      show: ['conductor', 'lines'],
      view: 'home',
    },
  ],

  results(p) {
    const E0 = p.E0 * 1e3;
    return [
      { label: '\\rho_{s,\\max}=3\\epsilon_0E_0', value: sci(3 * EPS0_SI * E0 * 1e9, 'nC/m^2') },
      { label: 'E_n\\ \\text{at the poles}=3E_0', value: sci(3 * E0 / 1e3, 'kV/m') },
    ];
  },
};
