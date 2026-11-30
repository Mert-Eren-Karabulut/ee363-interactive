// Example 3-4 (Cheng) — E of an infinitely long straight line charge by direct (Coulomb) integration.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { plot2D, fillUnder, patchLabels } from './_helpers.js';

const ZL = 2.4; // drawn half-length of the line

export default {
  id: '3-4',
  section: '3-3',
  title: 'Infinite line charge by Coulomb integration',
  source: 'book',
  statement: `Determine the electric field intensity of an infinitely long, straight, line charge of a uniform density $\\rho_\\ell$ in air.

Use Eq. (3-36) directly: add up the contributions of the elements $\\rho_\\ell\\,dz'$. Move the source element with the $z'$ slider and the field point with $r$. (Example 3-5 gets the same result in two lines with Gauss's law.)`,

  params: [
    { id: 'zp', label: "z'", min: -2.2, max: 2.2, step: 0.01, value: 1.0, hint: 'position of the source element' },
    { id: 'r', label: 'r', min: 0.4, max: 1.4, step: 0.01, value: 0.8 },
  ],
  camera: { position: [2.2, -6.4, 1.2], target: [0.9, 0, 0] },

  build(k, p) {
    patchLabels(k);
    const r = p.r, zp = p.zp;
    const P = V(r, 0, 0);
    const line = k.group(
      k.cylinder([0, 0, -ZL], [0, 0, ZL], 0.035, { color: COLORS.pos }),
      k.label([-0.25, 0, ZL - 0.15], '\\rho_\\ell', { color: COLORS.pos }),
      k.arrow([0, 0, ZL], [0, 0, 0.3], { color: COLORS.ax.z, head: 0.1, shaft: 0.012 }),
      k.label([0, 0, ZL + 0.45], "z'", { color: COLORS.ax.z }),
      k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P', { color: '#222', offset: [0, -20] }),
      k.dimension([0, 0, -0.18], [r, 0, -0.18], 'r', { color: '#444' }),
    );
    const sc = 1.0; // drawn length per unit of r·ρℓ/(4πε0)… normalised to the largest element contribution
    const dE = (z) => {
      const R = V(r, 0, -z);
      const m = 1 / R.lengthSq(); // ∝ ρℓ dz'/R²
      return R.normalize().multiplyScalar(m * r * r * sc * 1.6);
    };
    const el = (z, col, lab) => {
      const E = dE(z);
      return k.group(
        k.box([-0.06, -0.06, z - 0.07], [0.06, 0.06, z + 0.07], { color: col }),
        k.label([-0.3, 0, z], lab, { color: col }),
        k.arrow([0, 0, z], V(r, 0, -z), { color: '#666', head: 0.1, shaft: 0.012 }),
        k.label(V(r / 2, 0, z / 2), '\\mathbf{R}', { color: '#555', offset: [10, 12] }),
        k.arrow(P, E, { color: COLORS.E, glow: true, head: 0.12, shaft: 0.025 }),
      );
    };
    const elem = el(zp, COLORS.diff, "dz'");
    const E1 = dE(zp);
    const comps = k.group(
      k.arrow(P, [E1.x, 0, 0], { color: COLORS.D, head: 0.1, shaft: 0.018, label: 'dE_r', labelOffset: [12, -14] }),
      Math.abs(E1.z) > 0.02 ? k.arrow(P, [0, 0, E1.z], { color: COLORS.D, head: 0.1, shaft: 0.018, label: 'dE_z', labelOffset: [-26, 0] }) : null,
    );
    const mirror = el(-zp, COLORS.diff, "-z'");
    const E2 = dE(-zp);
    const sum = k.group(
      k.arrow(P.clone().add(V(0, 0.02, 0)), E1.clone().add(E2), { color: COLORS.E, head: 0.14, shaft: 0.04, glow: true, label: '\\text{sum}', labelOffset: [16, 8] }),
    );
    // the integrand dE_r(z') drawn next to the line (horizontal offset ∝ r/(r²+z'²)^{3/2})
    const prof = plot2D(k, {
      origin: [r + 1.25, 0, 0], ex: [0, 0, 1], ey: [1, 0, 0], sx: 1, sy: 0.9,
      xRange: [-ZL, ZL], yRange: [0, 1.3],
      curves: [{ fn: (z) => (r ** 3) / (r * r + z * z) ** 1.5, x0: -ZL, x1: ZL, color: COLORS.E, width: 3, n: 200 }],
    });
    prof.add(fillUnder(k, prof.userData.P, (z) => (r ** 3) / (r * r + z * z) ** 1.5, -ZL, ZL, { color: COLORS.E, opacity: 0.25, n: 120 }));
    prof.add(k.label([r + 1.25 + 0.95, 0, 1.3], '\\frac{dE_r}{dz\'}\\propto\\frac{r}{(r^2+z\'^2)^{3/2}}', { color: COLORS.E }));
    prof.add(k.label([r + 1.25, 0, -ZL - 0.2], "z'", { color: '#555', size: 15 }));
    const result = k.group(
      k.arrow(P, [0.9, 0, 0], { color: COLORS.E, glow: true, head: 0.18, label: '\\mathbf{E}=\\mathbf{a}_r\\frac{\\rho_\\ell}{2\\pi\\epsilon_0r}', labelOffset: [0, 34] }),
      ...[0.6, 1.2, 1.8].flatMap((z) => [-z, z]).map((z) => k.arrow([r, 0, z], [0.9 * r / r, 0, 0], { color: COLORS.E, opacity: 0.6, head: 0.14, shaft: 0.02 })),
    );
    return { line, elem, comps, mirror, sum, prof, result };
  },

  steps: [
    {
      title: 'Line charge along the $z$-axis',
      text: 'The field cannot depend on $\\phi$ (cylindrical symmetry), so use cylindrical coordinates with the field point $P$ at distance $r$ from the line.',
      show: ['line'],
      view: { position: [0.9, -4.8, 0.5], target: [0.45, 0, 0.2] },
    },
    {
      title: "A source element $\\rho_\\ell\\,dz'$",
      text: 'Primed coordinates for the source, unprimed for the field point. $\\mathbf{R}$ is directed **from the source to the field point**.',
      math: "\\mathbf{R}=\\mathbf{a}_rr-\\mathbf{a}_zz',\\qquad d\\ell'=dz'",
      add: ['elem'],
    },
    {
      title: 'Its field and components',
      text: "Each element acts like a point charge:",
      math: "\\begin{aligned}d\\mathbf{E}&=\\frac{\\rho_\\ell dz'}{4\\pi\\epsilon_0}\\frac{\\mathbf{a}_rr-\\mathbf{a}_zz'}{(r^2+z'^2)^{3/2}}\\\\ dE_r&=\\frac{\\rho_\\ell r\\,dz'}{4\\pi\\epsilon_0(r^2+z'^2)^{3/2}}\\\\ dE_z&=\\frac{-\\rho_\\ell z'dz'}{4\\pi\\epsilon_0(r^2+z'^2)^{3/2}}\\end{aligned}",
      add: ['comps'],
    },
    {
      title: 'Symmetric elements cancel $dE_z$',
      text: "For every element at $+z'$ there is one at $-z'$: the $z$-components cancel and the sum is radial. Only $dE_r$ needs integrating.",
      show: ['line', 'elem', 'mirror', 'sum'],
    },
    {
      title: 'Integrate over the whole line',
      text: 'The integrand (shaded) is largest opposite $P$ and dies off as $|z\'|^{-3}$. Change $r$ and watch it widen.',
      math: "\\begin{aligned}\\mathbf{E}&=\\mathbf{a}_r\\frac{\\rho_\\ell r}{4\\pi\\epsilon_0}\\int_{-\\infty}^{\\infty}\\frac{dz'}{(r^2+z'^2)^{3/2}}\\\\&=\\mathbf{a}_r\\frac{\\rho_\\ell}{2\\pi\\epsilon_0r}\\quad(\\mathrm{V/m})\\end{aligned}",
      show: ['line', 'prof', 'result'],
      view: 'home',
    },
  ],

  results(p) {
    const r = p.r, z = p.zp;
    const d = (r * r + z * z) ** 1.5;
    return [
      { label: "dE_r\\ \\ [\\rho_\\ell dz'/4\\pi\\epsilon_0]", value: (r / d).toFixed(3) },
      { label: "dE_z\\ \\ [\\rho_\\ell dz'/4\\pi\\epsilon_0]", value: (-z / d).toFixed(3) },
      { label: '2\\pi\\epsilon_0E_r/\\rho_\\ell=1/r', value: (1 / r).toFixed(3) },
    ];
  },

  answer: '$$\\mathbf{E}=\\mathbf{a}_rE_r=\\mathbf{a}_r\\frac{\\rho_\\ell}{2\\pi\\epsilon_0r}\\quad(\\mathrm{V/m})\\qquad(3\\text{-}40)$$ A good approximation near a long, straight line charge.',
};
