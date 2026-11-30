// Lecture 6-9 — Behavior of magnetic materials: dia-, para-, ferromagnetism, domains, hysteresis.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI } from '../../engine/math.js';
import { plot2D } from './_a-helpers.js';

// illustrative materials (normalised loop: h = H/H_ax, b = B/B_s)
const MATS = {
  soft: { hc: 0.1, w: 0.12, Hax: 400, Bs: 1.5, name: 'soft (annealed iron)' },
  hard: { hc: 0.45, w: 0.3, Hax: 3e5, Bs: 1.0, name: 'hard (permanent magnet)' },
};

function loopModel(m, hm) {
  const fa = (h) => Math.tanh((h - m.hc) / m.w); // ascending branch shape
  const fd = (h) => Math.tanh((h + m.hc) / m.w); // descending branch shape
  const bi = (h) => 0.5 * (fa(h) + fd(h)); // normal magnetization curve O P1 P2 P3
  const bt = bi(hm);
  const al = -(fa(hm) + fa(-hm)) / 2;
  const be = (2 * bt - fa(hm) + fa(-hm)) / (2 * hm);
  const asc = (h) => fa(h) + al + be * h;
  const desc = (h) => -asc(-h);
  let a = -hm, b = 0;
  for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (desc(c) > 0) b = c; else a = c; }
  const hc = -(a + b) / 2, br = desc(0);
  // loop area ∮ H dB (normalised)
  let area = 0;
  const n = 400;
  for (let i = 0; i < n; i++) {
    const h0 = -hm + (2 * hm * i) / n, h1 = -hm + (2 * hm * (i + 1)) / n, hmid = (h0 + h1) / 2;
    area += hmid * (asc(h1) - asc(h0)) - hmid * (desc(h1) - desc(h0));
  }
  return { asc, desc, bi, bt, hc, br, area };
}

function rnd(i) { const s = Math.sin(i * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); }

/** Power diagram of the seeds inside the rectangle [x0,x1]×[z0,z1] (convex polygons, plane y = 0). */
function domains(seeds, wts, [x0, x1, z0, z1]) {
  return seeds.map((si, i) => {
    let poly = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    seeds.forEach((sj, j) => {
      if (i === j) return;
      const nx = 2 * (sj[0] - si[0]), nz = 2 * (sj[1] - si[1]);
      const c = sj[0] ** 2 + sj[1] ** 2 - si[0] ** 2 - si[1] ** 2 - wts[j] + wts[i];
      const inside = (q) => nx * q[0] + nz * q[1] <= c;
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length];
        const ia = inside(a), ib = inside(b);
        if (ia) out.push(a);
        if (ia !== ib) {
          const da = nx * a[0] + nz * a[1] - c, db = nx * b[0] + nz * b[1] - c;
          const t = da / (da - db);
          out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        }
      }
      poly = out;
    });
    return poly;
  });
}

export default {
  section: '6-9',
  title: 'Behavior of Magnetic Materials',
  statement: `Magnetic materials are classified by their relative permeability $\\mu_r=1+\\chi_m$:

- **diamagnetic**, $\\mu_r\\lesssim1$ ($\\chi_m$ a very small negative number);
- **paramagnetic**, $\\mu_r\\gtrsim1$ ($\\chi_m$ a very small positive number);
- **ferromagnetic**, $\\mu_r\\gg1$ ($\\chi_m$ a large positive number).

Ferromagnetic materials are made of magnetized **domains**; their $B$–$H$ relation is nonlinear and shows **hysteresis**.`,
  keyEquations: [
    { tex: '\\mu_r=1+\\chi_m', note: 'dia: $\\chi_m\\approx-10^{-5}$ (Cu, Ge, Ag, Au); para: $\\chi_m\\approx10^{-5}$ (Al, Mg, Ti, W)' },
    { tex: 'B_r', note: 'residual (remanent) flux density at $H=0$' },
    { tex: 'H_c', note: 'coercive field intensity: $H$ needed to bring $B$ back to zero' },
    { tex: 'w_h=\\oint H\\,dB', note: 'loop area = hysteresis loss per unit volume per cycle (J/m³)' },
  ],
  params: [
    { id: 'Ha', label: 'H_{\\text{applied}}', min: 0, max: 1, step: 0.01, value: 0, hint: 'domain picture (steps 3–4)' },
    { id: 'mat', type: 'select', title: 'Material (steps 5–6)', options: [{ value: 'soft', label: 'Soft ferromagnetic' }, { value: 'hard', label: 'Hard ferromagnetic' }], value: 'soft' },
    { id: 'hm', label: 'H_{max}/H_{ax}', min: 0.3, max: 1, step: 0.01, value: 0.9, hint: 'loop amplitude' },
  ],
  camera: { position: [0, -7.2, 0], target: [0, 0, 0] },

  build(k, p) {
    // ── three classes ──
    const cls = k.group();
    const cases = [
      { x: -2.1, m: -0.18, name: '\\text{diamagnetic}', mu: '\\mu_r\\lesssim1', ex: '\\text{Cu, Ag, Au}', col: '#a5d8ff' },
      { x: 0, m: 0.18, name: '\\text{paramagnetic}', mu: '\\mu_r\\gtrsim1', ex: '\\text{Al, Mg, Ti, W}', col: '#d0bfff' },
      { x: 2.1, m: 1.0, name: '\\text{ferromagnetic}', mu: '\\mu_r\\gg1', ex: '\\text{Fe, Co, Ni}', col: '#bcaaa4' },
    ];
    for (const c of cases) {
      cls.add(k.sphere([c.x, 0, 0], 0.45, { color: c.col, opacity: 0.45 }));
      cls.add(k.arrow([c.x - 0.75, 0, -0.55], [0, 0, 1.1], { color: COLORS.B, head: 0.14, shaft: 0.025, label: '\\mathbf{B}_0', labelOffset: [-18, 0] }));
      cls.add(k.arrow([c.x, -0.5, -c.m * 0.5], [0, 0, c.m], { color: COLORS.M, head: Math.min(0.16, Math.abs(c.m) * 0.6), shaft: 0.04, label: c.m > 0.5 ? '\\mathbf{M}' : undefined }));
      cls.add(k.label([c.x, 0, 0.85], c.name, { color: '#333' }));
      cls.add(k.label([c.x, 0, -0.85], c.mu, { color: '#333' }));
      cls.add(k.label([c.x, 0, -1.2], c.ex, { color: '#666', size: 15 }));
    }

    // ── domains (power diagram: walls move toward the domains that are not aligned with H) ──
    const box = [-1.7, 1.7, -1.05, 1.05];
    const N = 18;
    const seeds = [], ang = [];
    for (let i = 0; i < N; i++) {
      seeds.push([box[0] + 0.15 + (box[1] - box[0] - 0.3) * rnd(i), box[2] + 0.12 + (box[3] - box[2] - 0.24) * rnd(i + 50)]);
      ang.push((2 * Math.PI * ((i * 7) % N + 0.3 * rnd(i + 100))) / N);
    }
    const Ha = p.Ha;
    const wall = Math.min(1, Ha / 0.7), rot = Math.max(0, (Ha - 0.7) / 0.3);
    const wts = ang.map((a) => 0.35 * wall * Math.cos(a));
    const polys = domains(seeds, wts, box);
    const dom = k.group();
    let mx = 0, area = 0;
    polys.forEach((poly, i) => {
      if (poly.length < 3) return;
      let a = ang[i];
      a = Math.atan2(Math.sin(a), Math.cos(a)) * (1 - rot);
      const pos = [];
      let cx = 0, cz = 0, A = 0;
      for (let j = 1; j < poly.length - 1; j++) {
        pos.push(poly[0][0], 0, poly[0][1], poly[j][0], 0, poly[j][1], poly[j + 1][0], 0, poly[j + 1][1]);
        const t = ((poly[j][0] - poly[0][0]) * (poly[j + 1][1] - poly[0][1]) - (poly[j + 1][0] - poly[0][0]) * (poly[j][1] - poly[0][1])) / 2;
        A += Math.abs(t);
        cx += Math.abs(t) * (poly[0][0] + poly[j][0] + poly[j + 1][0]) / 3;
        cz += Math.abs(t) * (poly[0][1] + poly[j][1] + poly[j + 1][1]) / 3;
      }
      cx /= A; cz /= A;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const col = new THREE.Color('#f1f3f5').lerp(new THREE.Color('#b197fc'), (Math.cos(a) + 1) / 2);
      dom.add(k.mesh(g, { color: '#' + col.getHexString(), side: 'double' }));
      dom.add(k.line([...poly, poly[0]].map((q) => V(q[0], -0.01, q[1])), { color: '#495057', width: 2.2 }));
      const L = Math.min(0.32, 0.55 * Math.sqrt(A));
      dom.add(k.arrow(V(cx - (L / 2) * Math.cos(a), -0.03, cz - (L / 2) * Math.sin(a)), V(L * Math.cos(a), 0, L * Math.sin(a)), { color: COLORS.M, head: 0.1, shaft: 0.02 }));
      mx += A * Math.cos(a);
      area += A;
    });
    dom.userData.M = mx / area;
    dom.add(k.arrow([box[0], 0, box[3] + 0.25], [0.25 + 1.2 * Ha, 0, 0], { color: COLORS.H, head: 0.14, shaft: 0.03, label: '\\mathbf{H}', labelOffset: [16, 0] }));
    dom.add(k.label([1.1, 0, box[3] + 0.25], `\\langle M_x\\rangle/M_{sat}=${fmt(Math.max(0, mx / area), 2)}`, { color: COLORS.M, size: 15 }));
    dom.add(k.label([0, 0, box[2] - 0.25], '\\text{domain wall}\\approx100\\ \\text{atoms thick}', { color: '#555', size: 14 }));

    // ── hysteresis loop ──
    const m = MATS[p.mat] ?? MATS.soft;
    const lm = loopModel(m, p.hm);
    const pl = plot2D(k, { origin: [-1.7, -1.25], w: 3.4, h: 2.5, x: [-1, 1], v: [-1.15, 1.15], xlabel: 'H', vlabel: 'B', vlabelColor: COLORS.B });
    pl.curve(lm.asc, -p.hm, p.hm, { color: COLORS.B, width: 4 });
    pl.curve(lm.desc, -p.hm, p.hm, { color: COLORS.B, width: 4 });
    pl.curve(lm.bi, 0, p.hm, { color: '#555', width: 2.5, dashed: true });
    pl.dot(0, lm.br, '#c92a2a', 0.05);
    pl.dot(-lm.hc, 0, '#c92a2a', 0.05);
    pl.group.add(k.label(pl.P(0, lm.br), 'B_r', { color: '#c92a2a', offset: [-22, 10] }));
    pl.group.add(k.label(pl.P(-lm.hc, 0), '-H_c', { color: '#c92a2a', offset: [-24, -14] }));
    for (const [f, nm] of [[0.3, 'P_1'], [0.7, 'P_2']]) {
      let a = 0, b = p.hm;
      for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (lm.bi(c) < f * lm.bt) a = c; else b = c; }
      pl.dot(a, lm.bi(a), '#333', 0.035);
      pl.group.add(k.label(pl.P(a, lm.bi(a)), nm, { color: '#333', offset: [18, -6], bg: 'none', size: 15 }));
    }
    pl.group.add(k.label(pl.P(p.hm, lm.bt), 'P_3', { color: '#333', offset: [18, 0] }));
    pl.group.add(k.label(pl.P(-p.hm, -lm.bt), "P_3'", { color: '#333', offset: [-20, 0] }));
    pl.group.add(k.label(pl.P(0, 0), 'O', { color: '#333', offset: [12, -12], bg: 'none' }));
    pl.group.add(k.label(pl.P(0.62, -0.75), `\\text{${m.name}}`, { color: '#555', size: 14 }));
    // moving operating point: H(t) = Hmax sin ωt
    const dot = k.sphere(pl.P(0, 0), 0.06, { color: '#e8590c' });
    pl.group.add(dot);
    const T = 6;
    k.tick((dt, t) => {
      const ph = (2 * Math.PI * t) / T;
      const h = p.hm * Math.sin(ph);
      const rising = Math.cos(ph) > 0;
      const first = t < T / 4;
      const b = first ? lm.bi(h) : rising ? lm.asc(h) : lm.desc(h);
      dot.position.copy(pl.P(h, b));
    });

    // ── spin structures (Fig. 6-18) ──
    const spins = k.group();
    const rows = [
      { z: 0.9, a: [1, 1, 1, 1, 1, 1], name: '\\text{(a) ferromagnetic}' },
      { z: 0, a: [1, -1, 1, -1, 1, -1], name: '\\text{(b) antiferromagnetic}' },
      { z: -0.9, a: [1, -0.5, 1, -0.5, 1, -0.5], name: '\\text{(c) ferrimagnetic}' },
    ];
    for (const r of rows) {
      r.a.forEach((s, i) => {
        const x = -1.2 + i * 0.42;
        spins.add(k.sphere([x, 0, r.z], 0.07, { color: '#868e96' }));
        spins.add(k.arrow([x, -0.02, r.z - 0.3 * s], [0, 0, 0.6 * s], { color: COLORS.M, head: 0.12, shaft: 0.02 }));
      });
      spins.add(k.label([1.95, 0, r.z], r.name, { color: '#333', size: 15 }));
    }

    return { cls, dom, loop: pl.group, spins };
  },

  steps: [
    {
      title: 'Three kinds of magnetic material',
      text: 'In an applied field $\\mathbf{B}_0$ a material acquires a magnetization $\\mathbf{M}$ (arrows below each sphere, not to scale): slightly *against* $\\mathbf{B}_0$ (dia), slightly *along* it (para), or strongly along it (ferro).',
      show: ['cls'],
    },
    {
      title: 'Diamagnetism and paramagnetism',
      text: '**Diamagnetism** comes from the orbital motion of the electrons. The applied field perturbs the orbits and, by Lenz’s law, induces a moment that *opposes* it. It exists in all materials but is weak, and disappears when the field is removed.\n\n**Paramagnetism** comes mainly from the spin magnetic moments of the electrons, which the field tends to align, against thermal agitation (so it is temperature dependent).',
    },
    {
      title: 'Ferromagnetism: magnetized domains',
      text: 'Fe, Co, Ni consist of small domains (microns to ~1 mm, $10^{15}$–$10^{16}$ atoms) that are fully magnetized even without an applied field. Between domains is a domain wall about 100 atoms thick. With random orientations the specimen has no net magnetization (Fig. 6-16).',
      show: ['dom'],
    },
    {
      title: 'Applying $\\mathbf{H}$: walls move, then domains rotate',
      text: 'Drag $H_{\\text{applied}}$. Weak fields: the walls move so that the domains aligned with $\\mathbf{H}$ grow (reversible). Stronger fields: wall motion becomes irreversible, and the domains rotate toward $\\mathbf{H}$ until saturation.',
    },
    {
      title: 'Hysteresis loop (Fig. 6-17)',
      text: 'Dashed: the **normal magnetization curve** $OP_1P_2P_3$. When $H$ is reduced from $P_3$ to zero, $B$ does not return to zero: the **residual (remanent) flux density** $B_r$ remains. To make $B=0$ we need the **coercive field intensity** $-H_c$. The orange point follows one cycle ($B$ lags behind $H$).',
      show: ['loop'],
    },
    {
      title: 'Soft and hard materials',
      text: 'Switch the material. **Soft** (tall, narrow loop, small area, $H_c\\lesssim50$ A/m): generators, motors, transformers. **Hard** (short, fat loop, $H_c\\gtrsim10^5$ A/m): permanent magnets. The loop area is the energy lost as heat per unit volume per cycle.',
      math: 'w_h=\\oint H\\,dB\\quad(\\mathrm{J/m^3\\ per\\ cycle})',
    },
    {
      title: 'Curie temperature, antiferro- and ferrimagnetism',
      text: 'Above the **Curie temperature** a ferromagnet becomes paramagnetic (iron: 770 °C). In **antiferromagnetic** materials (Cr, Mn) neighbouring spins are antiparallel and cancel. In **ferrimagnetic** ones they are antiparallel but unequal. **Ferrites** are ferrimagnetic ceramics with very low conductivity, hence low eddy-current loss at high frequency: FM-antenna cores, high-frequency transformers, memory cores.',
      show: ['spins'],
    },
  ],

  results(p) {
    const m = MATS[p.mat] ?? MATS.soft;
    const lm = loopModel(m, p.hm);
    return [
      { label: 'B_r', value: fmtSI(lm.br * m.Bs, 'T') },
      { label: 'H_c', value: fmtSI(lm.hc * m.Hax, 'A/m') },
      { label: 'w_h=\\oint H\\,dB', value: fmtSI(lm.area * m.Hax * m.Bs, 'J/m^3') },
    ];
  },
};
