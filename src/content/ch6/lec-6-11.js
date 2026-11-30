// Lecture 6-11 — Inductances and inductors (reference implementation of a lecture page).
import { COLORS } from '../../engine/colors.js';
import { V, biotSavartPolyline, fmtSI, MU0 } from '../../engine/math.js';

const R1 = 0.9; // radius of C1 (m)
const R2 = 0.65; // radius of C2 (m)

function loop2(p) {
  const t = (p.tilt * Math.PI) / 180;
  const n = V(Math.sin(t), 0, Math.cos(t));
  return { center: V(p.dx, 0, p.h), normal: n };
}

/** Neumann formula, numerically: L12 = μ0/4π ∮∮ dl1·dl2 / R */
function neumann(c1, c2) {
  let s = 0;
  for (let i = 0; i < c1.length - 1; i++) {
    const d1 = c1[i + 1].clone().sub(c1[i]);
    const m1 = c1[i].clone().add(c1[i + 1]).multiplyScalar(0.5);
    for (let j = 0; j < c2.length - 1; j++) {
      const d2 = c2[j + 1].clone().sub(c2[j]);
      const m2 = c2[j].clone().add(c2[j + 1]).multiplyScalar(0.5);
      s += d1.dot(d2) / m1.distanceTo(m2);
    }
  }
  return (MU0 / (4 * Math.PI)) * s;
}

export default {
  section: '6-11',
  title: 'Inductances and Inductors',
  statement: `A current $I_1$ in loop $C_1$ produces a magnetic field $\\mathbf{B}_1$. Part of its flux passes through the surface $S_2$ bounded by a second loop $C_2$: this is the **mutual flux** $\\Phi_{12}$. The constant ratio of flux linkage to current is the **inductance**.

Move and tilt $C_2$ with the sliders and watch $L_{12}$ change.`,
  keyEquations: [
    { tex: '\\Phi_{12}=\\int_{S_2}\\mathbf{B}_1\\cdot d\\mathbf{s}_2\\quad(\\mathrm{Wb}),\\qquad\\Phi_{12}=L_{12}I_1', note: 'mutual flux; $L_{12}$: mutual inductance between $C_1$ and $C_2$' },
    { tex: '\\Lambda_{12}=N_2\\Phi_{12}\\quad(\\mathrm{Wb})', note: 'magnetic flux linkage ($C_2$ has $N_2$ turns)' },
    { tex: '\\Lambda_{12}=L_{12}I_1\\quad(\\mathrm{Wb})' },
    { tex: 'L_{12}=\\frac{\\Lambda_{12}}{I_1}\\quad(\\mathrm{H})', note: 'mutual inductance, linear media' },
    { tex: 'L_{12}=\\frac{d\\Lambda_{12}}{dI_1}\\quad(\\mathrm{H})', note: 'in general' },
    { tex: 'L_{11}=\\frac{\\Lambda_{11}}{I_1}\\quad(\\mathrm{H})', note: 'self-inductance of loop $C_1$, $\\Lambda_{11}=N_1\\Phi_{11}$' },
    { tex: 'L_{11}=\\frac{d\\Lambda_{11}}{dI_1}\\quad(\\mathrm{H})', note: 'in general' },
    { tex: 'L_{12}=\\frac{\\mu_0 N_1N_2}{4\\pi}\\oint_{C_1}\\oint_{C_2}\\frac{d\\boldsymbol{\\ell}_1\\cdot d\\boldsymbol{\\ell}_2}{R}=L_{21}', note: 'Neumann formula (Cheng) — used for the live value; not on the photographed slides' },
  ],
  params: [
    { id: 'h', label: 'h', min: 0.3, max: 2.2, step: 0.01, value: 1.0, unit: '\\text{m}', hint: 'height of C₂' },
    { id: 'dx', label: '\\Delta x', min: -1.5, max: 1.5, step: 0.01, value: 0.0, unit: '\\text{m}' },
    { id: 'tilt', label: '\\alpha', min: 0, max: 90, step: 1, value: 0, unit: '^\\circ', hint: 'tilt of C₂' },
    { id: 'N2', label: 'N_2', min: 1, max: 8, step: 1, value: 1 },
  ],
  camera: { position: [4.2, -4.6, 2.6], target: [0, 0, 0.5] },

  build(k, p) {
    const c1 = k.circle([0, 0, 0], R1, [0, 0, 1], 120);
    const { center, normal } = loop2(p);
    const c2 = k.circle(center, R2, normal, 96);
    const B1 = biotSavartPolyline(c1, 1, false);

    // B1 field lines in two meridian planes
    const seeds = [];
    for (const phi of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
      for (const r of [0.15, 0.45, 1.25]) seeds.push([r * Math.cos(phi), r * Math.sin(phi), 0]);
    }
    const lines = k.fieldLines(B1, seeds, { color: COLORS.B, width: 2.4, step: 0.03, maxSteps: 900, arrows: 2, bounds: [[-4, -4, -3], [4, 4, 4]] });

    // turns of coil 2 (stacked slightly along its normal)
    const turns = [];
    for (let i = 0; i < p.N2; i++) {
      const c = center.clone().addScaledVector(normal, (i - (p.N2 - 1) / 2) * 0.05);
      turns.push(k.line(k.circle(c, R2, normal, 96), { color: '#8a5a2b', width: 4 }));
    }

    // surface S2 and B1 on it
    const S2 = k.circle(center, R2 * 0.999, normal, 64);
    const disk = k.disk(center, R2, normal, { color: COLORS.gauss, opacity: 0.28 });
    const samples = [];
    const u = Math.abs(normal.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const e1 = u.addScaledVector(normal, -u.dot(normal)).normalize(), e2 = normal.clone().cross(e1);
    for (const rr of [0, 0.3, 0.55]) {
      const n = rr === 0 ? 1 : rr < 0.4 ? 6 : 10;
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        samples.push(center.clone().addScaledVector(e1, rr * Math.cos(t)).addScaledVector(e2, rr * Math.sin(t)));
      }
    }
    const S1disk = k.disk([0, 0, 0], R1, [0, 0, 1], { color: COLORS.gauss, opacity: 0.22 });

    return {
      axes: k.axes({ length: 1.6 }),
      C1: k.group(
        k.wire(c1, { radius: 0.03, I: 1, color: '#b08d57' }),
        k.label([R1 * Math.cos(-0.9), R1 * Math.sin(-0.9), 0], 'C_1,\\ I_1', { color: '#8a5a2b', offset: [24, 18] }),
      ),
      C2: k.group(...turns, k.label(S2[18], 'C_2,\\ N_2', { color: '#8a5a2b', offset: [22, -10] })),
      B1lines: lines,
      S2: k.group(disk, k.label(center.clone().addScaledVector(e1, -R2 * 0.55), 'S_2', { color: COLORS.gauss }),
        k.vectorField(B1, samples, { color: COLORS.B, scale: 0.28, mode: 'log' }),
        k.arrow(center, normal.clone().multiplyScalar(0.45), { color: COLORS.normal, label: 'd\\mathbf{s}_2', head: 0.1, shaft: 0.012 })),
      S1: k.group(S1disk, k.label([0.35, 0.35, 0.02], 'S_1', { color: COLORS.gauss })),
    };
  },

  steps: [
    { title: 'Two neighbouring loops', text: 'Two neighbouring closed loops $C_1$ and $C_2$ with bounding surfaces $S_1$ and $S_2$ (two magnetically coupled loops).', show: ['axes', 'C1', 'C2'] },
    { title: 'Mutual flux $\\Phi_{12}$', text: 'If $I_1$ flows in $C_1$, it produces $\\mathbf{B}_1$; the part of its flux that passes through $S_2$ is the **mutual flux**. Tilt $C_2$ with the slider: when its normal is perpendicular to $\\mathbf{B}_1$ the flux drops.', math: '\\Phi_{12}=\\int_{S_2}\\mathbf{B}_1\\cdot d\\mathbf{s}_2\\quad(\\mathrm{Wb})', add: ['B1lines', 'S2'], style: { B1lines: { opacity: 0.6 } } },
    { title: '$\\Phi_{12}$ is proportional to $I_1$', text: 'From the Biot–Savart law we know that $\\mathbf{B}_1\\propto I_1$, so $\\Phi_{12}\\propto I_1$. The constant of proportionality $L_{12}$ is the **mutual inductance** between loops $C_1$ and $C_2$.', math: '\\Phi_{12}\\propto I_1,\\qquad\\Phi_{12}=L_{12}I_1', style: { B1lines: { opacity: 0.5 } } },
    { title: 'Flux linkage and mutual inductance', text: 'If $C_2$ has $N_2$ turns, the flux links it $N_2$ times: the **magnetic flux linkage** is $\\Lambda_{12}=N_2\\Phi_{12}$, which generalizes to $\\Lambda_{12}=L_{12}I_1$ (Wb). For linear media the mutual inductance between the two circuits is $L_{12}=\\Lambda_{12}/I_1$; in general $L_{12}=d\\Lambda_{12}/dI_1$.', math: '\\Lambda_{12}=N_2\\Phi_{12}=L_{12}I_1,\\qquad L_{12}=\\frac{\\Lambda_{12}}{I_1}\\quad(\\mathrm{H})', style: { B1lines: { opacity: 0.5 } } },
    { title: 'Self-inductance', text: 'The total flux linkage with $C_1$ caused by $I_1$ is larger than $N_1\\Phi_{12}$. The self-inductance of loop $C_1$ is $L_{11}=\\Lambda_{11}/I_1$; in general $L_{11}=d\\Lambda_{11}/dI_1$.', math: '\\Lambda_{11}=N_1\\Phi_{11}>N_1\\Phi_{12},\\qquad L_{11}=\\frac{\\Lambda_{11}}{I_1}\\quad(\\mathrm{H})', hide: ['S2'], add: ['S1'], style: { B1lines: { opacity: 0.5 } } },
    {
      title: 'Procedure for finding $L$',
      text: '- **1.** Choose an appropriate coordinate system for the given geometry.\n- **2.** Assume a current $I$ in the conducting wire.\n- **3.** Find $\\mathbf{B}$ from $I$ by Ampère’s circuital law if symmetry exists; if not, the Biot–Savart law must be used.\n- **4.** Find the flux linking with each turn, $\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}$, where $S$ is the area over which $\\mathbf{B}$ exists and links with the assumed current.\n- **5.** Find the flux linkage $\\Lambda$ by multiplying $\\Phi$ by the number of turns.\n- **6.** Find $L$ by taking the ratio $L=\\Lambda/I$.\n\nFor the mutual inductance $L_{12}$: assume $I_1$ → find $\\mathbf{B}_1$ → find $\\Phi_{12}$ by integrating $\\mathbf{B}_1$ over $S_2$ → $\\Lambda_{12}=N_2\\Phi_{12}$ → $L_{12}=\\Lambda_{12}/I_1$.',
      show: ['axes', 'C1', 'C2', 'B1lines', 'S2'],
    },
  ],

  results(p) {
    const c1 = circlePts(V(0, 0, 0), R1, V(0, 0, 1), 120);
    const { center, normal } = loop2(p);
    const c2 = circlePts(center, R2, normal, 120);
    const M = neumann(c1, c2) * p.N2;
    return [
      { label: 'L_{12}\\ (N_1=1)', value: fmtSI(M, 'H') },
      { label: '\\text{tilt}', value: `${p.tilt}^\\circ` },
    ];
  },
};

function circlePts(c, r, normal, n) {
  const nz = normal.clone().normalize();
  const a = Math.abs(nz.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  const u = a.addScaledVector(nz, -a.dot(nz)).normalize(), w = nz.clone().cross(u);
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    out.push(c.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t)));
  }
  return out;
}
