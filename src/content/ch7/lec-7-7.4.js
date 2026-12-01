// Lecture 7-7.4 — The electromagnetic spectrum (Fig. 7-9, Table 7-5).
import * as THREE from 'three';
import { T, COLORS, V } from './_w-helpers.js';
import { fmt, fmtSI } from '../../engine/math.js';

const D = 0.38, X0 = -4.56;               // x = X0 + D·log10 f
const xf = (lf) => X0 + D * lf;
const C = 3e8, LOG_C = Math.log10(C);
const LOG_EV = Math.log10(2.42e14);       // 1 eV ↔ 2.42 × 10^14 Hz (footnote of p. 345)
const BH = 0.2, BD = 0.16;                // half height / half depth of the bar

// radio bands of Fig. 7-9: each from 3×10^n to 3×10^(n+1) Hz
const RADIO = [
  ['ELF', '3–30 Hz', ''],
  ['SLF', '30–300 Hz', ''],
  ['ULF', '300–3000 Hz', ''],
  ['VLF', '3–30 kHz', 'navigation, sonar'],
  ['LF', '30–300 kHz', 'navigation, radio beacon'],
  ['MF', '300–3000 kHz', 'AM, maritime radio, direction finding'],
  ['HF', '3–30 MHz', 'facsimile, SW radio, citizen’s band'],
  ['VHF', '30–300 MHz', 'TV, FM, police, mobile radio, air traffic control'],
  ['UHF', '300–3000 MHz', 'radar, TV, navigation'],
  ['SHF', '3–30 GHz', 'radar, satellite communication'],
  ['EHF', '30–300 GHz', 'radar'],
];
const LOG3 = Math.log10(3);

// Table 7-5: microwave band designations (GHz)
const OLD = [['UHF', 0.5, 1], ['L', 1, 2], ['S', 2, 4], ['C', 4, 8], ['X', 8, 12.4], ['Ku', 12.4, 18], ['K', 18, 26.5], ['Ka', 26.5, 40]];
const NEW = [['C', 0.5, 1], ['D', 1, 2], ['E', 2, 3], ['F', 3, 4], ['G', 4, 6], ['H', 6, 8], ['I', 8, 10], ['J', 10, 20], ['K', 20, 40]];

/** approximate colour of light of wavelength nm (380–720) */
function nmColor(nm, c = new THREE.Color()) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else r = 1;
  const fall = nm < 420 ? 0.35 + 0.65 * (nm - 380) / 40 : nm > 680 ? 0.35 + 0.65 * (720 - nm) / 40 : 1;
  return c.setRGB(Math.max(0, r) * fall, Math.max(0, g) * fall, Math.max(0, b) * fall);
}

/** colour of the bar above the radio bands, as a function of log10 f */
function upperColor(lf, c = new THREE.Color()) {
  const lv0 = Math.log10(4.2e14), lv1 = Math.log10(7.9e14);
  if (lf < 12) return c.set('#6c757d').lerp(new THREE.Color('#9b2226'), (lf - 11.48) / 0.52);
  if (lf < lv0) return c.set('#9b2226').lerp(new THREE.Color('#d00000'), (lf - 12) / (lv0 - 12));
  if (lf <= lv1) return nmColor(720 - ((lf - lv0) / (lv1 - lv0)) * 340, c);
  if (lf < 17) return c.set('#7b2cbf').lerp(new THREE.Color('#c8b6ff'), (lf - lv1) / (17 - lv1));
  if (lf < 20) return c.set('#c8b6ff').lerp(new THREE.Color('#6c8ebf'), (lf - 17) / 3);
  return c.set('#6c8ebf').lerp(new THREE.Color('#343a40'), Math.min(1, (lf - 20) / 4));
}

/** a box along x from x0 to x1 whose colour varies with x */
function gradBox(k, x0, x1, colorAt, { n = 120, y = BD, z = BH, z0 = 0 } = {}) {
  const geo = new THREE.BoxGeometry(x1 - x0, 2 * z, 2 * y, n, 1, 1);
  geo.rotateX(Math.PI / 2);
  geo.translate((x0 + x1) / 2, 0, z0);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { colorAt(pos.getX(i), c); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return k.mesh(geo, { color: '#ffffff', vertexColors: true, rough: 0.6 });
}

/** TeX name of the region at log10 f */
function region(lf) {
  if (lf < LOG3) return '\\text{below ELF}';
  if (lf < 11 + LOG3) return `\\text{${RADIO[Math.floor(lf - LOG3)][0]} radio band}`;
  if (lf < 12) return '\\text{mm wave}';
  if (lf < Math.log10(4.2e14)) return '\\text{infrared}';
  if (lf <= Math.log10(7.9e14)) return '\\text{visible light}';
  if (lf < 15.9) return '\\text{ultraviolet}';
  if (lf < 18.9) return '\\text{ultraviolet / X-rays}';
  if (lf < 19) return '\\text{X-rays}';
  if (lf < 20.8) return '\\text{X-rays / }\\gamma\\text{-rays}';
  return '\\gamma\\text{-rays}';
}

export default {
  section: '7-7.4',
  title: 'The Electromagnetic Spectrum',
  statement: T`$\mathbf{E}$ and $\mathbf{H}$ in source-free regions satisfy the homogeneous wave equations (7-81), (7-82) — for time-harmonic sources, Helmholtz's equations (7-105), (7-106) — whose solutions are propagating waves (Chapter 8). Two points:

- Maxwell's equations impose **no limit on the frequency**: the spectrum investigated experimentally extends from very low power frequencies through radio, television, microwave, infrared, visible light, ultraviolet, X-ray and $\gamma$-ray frequencies exceeding $10^{24}$ Hz.
- All electromagnetic waves, in whatever frequency range, propagate in a medium with the **same velocity** $u=1/\sqrt{\mu\epsilon}$ ($c\cong3\times10^8$ m/s in air).

The bar is Fig. 7-9 on a logarithmic scale; move the marker with the slider.`,
  keyEquations: [
    { tex: T`u=\frac{1}{\sqrt{\mu\epsilon}},\qquad c\cong3\times10^8\ \mathrm{m/s}\ \text{(air)},\qquad\lambda=\frac{u}{f}`, note: 'the same velocity at all frequencies' },
    { tex: T`hf\ (\mathrm{eV}),\qquad h=6.63\times10^{-34}\ (\mathrm{J\cdot s})`, note: 'photon energy; $1\\ \\mathrm{Hz}\\leftrightarrow4.14\\times10^{-15}\\ \\mathrm{eV}\\leftrightarrow3\\times10^8\\ \\mathrm{m}$, or $2.42\\times10^{14}\\ \\mathrm{Hz}\\leftrightarrow1\\ \\mathrm{eV}\\leftrightarrow1.24\\times10^{-6}\\ \\mathrm{m}$' },
    { tex: T`720\ \mathrm{nm}\ \text{to}\ 380\ \mathrm{nm}:\quad4.2\times10^{14}\ \text{to}\ 7.9\times10^{14}\ \mathrm{Hz}`, note: 'visible light, from deep red to violet' },
  ],
  params: [
    { id: 'lf', label: 'f', min: 0, max: 24, step: 0.01, value: Math.log10(2.45e9), format: (v) => (v < 12 ? fmtSI(10 ** v, 'Hz', 3) : `${fmt(10 ** v, 3)}\\ \\mathrm{Hz}`), hint: 'marker (log scale); default: microwave oven, 2.45 GHz' },
  ],
  camera: { position: [0.3, -13.0, 2.4], target: [-0.3, 0, 0.45] },

  build(k, p) {
    // ── the bar: radio bands + the rest ──
    const bar = k.group();
    const names = k.group();
    bar.add(k.box([xf(0), -BD, -BH], [xf(LOG3), BD, BH], { color: '#ced4da' }));
    RADIO.forEach(([name], i) => {
      const a = xf(i + LOG3), b = xf(i + 1 + LOG3);
      bar.add(k.box([a, -BD, -BH], [b, BD, BH], { color: i % 2 ? '#4dabf7' : '#1c7ed6' }));
      names.add(k.label([(a + b) / 2, -BD, 0], name, { color: '#fff', bg: 'none', size: 12, plain: true }));
    });
    bar.add(gradBox(k, xf(11 + LOG3), xf(24), (x, c) => upperColor((x - X0) / D, c), { n: 360 }));
    for (let n = 0; n <= 24; n++) bar.add(k.line([V(xf(n), -BD - 0.005, BH), V(xf(n), -BD - 0.005, BH + 0.07)], { color: '#333', width: 1.4 }));
    bar.add(k.line([V(xf(Math.log10(60)), -BD - 0.005, -BH), V(xf(Math.log10(60)), -BD - 0.005, BH)], { color: '#212529', width: 2 }));

    // ── frequency scale ──
    const fNames = ['1\\ (\\mathrm{Hz})', '10^3\\ (\\mathrm{kHz})', '10^6\\ (\\mathrm{MHz})', '10^9\\ (\\mathrm{GHz})', '10^{12}\\ (\\mathrm{THz})', '10^{15}\\ (\\mathrm{PHz})', '10^{18}\\ (\\mathrm{EHz})', '10^{21}', '10^{24}'];
    const fax = k.group(k.label([xf(-2.1), 0, BH + 0.2], T`f\ (\mathrm{Hz})`, { color: '#333', size: 14 }));
    fNames.forEach((t, i) => fax.add(k.label([xf(3 * i), -BD, BH + 0.2], t, { color: '#333', size: 13 })));

    // ── wavelength scale (below) ──
    const lax = k.group(k.label([xf(-1.9), 0, -BH - 0.28], T`\lambda\ (\mathrm{m})`, { color: '#0b7285', size: 14 }));
    for (let L = 8; L >= -15; L--) {
      const x = xf(LOG_C - L);
      if (x < xf(0) || x > xf(24)) continue;
      lax.add(k.line([V(x, -BD - 0.005, -BH), V(x, -BD - 0.005, -BH - 0.07)], { color: '#0b7285', width: 1.4 }));
    }
    const lNames = [[8, '10^8'], [6, '10^6\\,(\\mathrm{Mm})'], [3, '10^3\\,(\\mathrm{km})'], [0, '1\\,(\\mathrm{m})'], [-3, '10^{-3}\\,(\\mathrm{mm})'], [-6, '10^{-6}\\,(\\mu\\mathrm{m})'], [-9, '10^{-9}\\,(\\mathrm{nm})'], [-12, '10^{-12}'], [-15, '10^{-15}']];
    for (const [L, t] of lNames) lax.add(k.label([xf(LOG_C - L), -BD, -BH - 0.28], t, { color: '#0b7285', size: 13 }));

    // ── photon energy scale ──
    const ez = -BH - 0.75;
    const eax = k.group(
      k.line([V(xf(LOG_EV - 3.5), -BD, ez), V(xf(24), -BD, ez)], { color: '#862e9c', width: 2.5 }),
      k.label([xf(LOG_EV - 5.0), -BD, ez], T`hf\ (\mathrm{eV})`, { color: '#862e9c', size: 14 }),
    );
    for (let e = -3; e <= 9; e++) {
      const x = xf(LOG_EV + e);
      eax.add(k.line([V(x, -BD, ez - 0.05), V(x, -BD, ez + 0.05)], { color: '#862e9c', width: e % 3 ? 1.2 : 2 }));
    }
    [[-3, '10^{-3}\\,(\\mathrm{meV})'], [0, '1\\,(\\mathrm{eV})'], [3, '10^3\\,(\\mathrm{keV})'], [6, '10^6\\,(\\mathrm{MeV})'], [9, '10^9\\,(\\mathrm{GeV})']]
      .forEach(([e, t]) => eax.add(k.label([xf(LOG_EV + e), -BD, ez - 0.22], t, { color: '#862e9c', size: 13 })));

    // ── classification above the bar (ranges as in Fig. 7-9) ──
    const span = (a, b, z, color, tex, o = {}) => k.group(
      k.line([V(xf(a), 0, z), V(xf(b), 0, z)], { color, width: 2.6 }),
      k.line([V(xf(a), 0, z - 0.06), V(xf(a), 0, z + 0.06)], { color, width: 2 }),
      k.line([V(xf(b), 0, z - 0.06), V(xf(b), 0, z + 0.06)], { color, width: 2 }),
      k.label([xf((a + b) / 2), 0, z], tex, { color, size: o.size ?? 14, offset: [0, 14], plain: o.plain }),
    );
    const regions = k.group(
      span(LOG3, 11 + LOG3, BH + 0.62, '#1864ab', 'radio waves: ELF … EHF (3 Hz to 300 GHz)', { plain: true }),
      span(12, Math.log10(4.2e14), BH + 0.62, '#c92a2a', 'infrared', { plain: true }),
      span(Math.log10(7.9e14), 18.9, BH + 0.62, '#7048e8', 'ultraviolet', { plain: true }),
      span(15.9, 20.8, BH + 1.02, '#495057', 'X-rays', { plain: true }),
      span(19, 24, BH + 1.42, '#212529', 'γ-rays', { plain: true }),
      k.label([xf(11.75), 0, BH + 1.02], 'mm wave', { color: '#555', size: 13, plain: true }),
      k.line([V(xf(11.75), 0, BH + 0.92), V(xf(11.75), 0, BH + 0.05)], { color: '#555', width: 1.4 }),
      k.label([xf(14.75), 0, BH + 1.42], 'visible light', { color: '#e67700', size: 13, plain: true }),
      k.line([V(xf(14.75), 0, BH + 1.32), V(xf(14.75), 0, BH + 0.05)], { color: '#e67700', width: 1.6 }),
    );

    // ── radio bands: ranges and applications (Fig. 7-9) ──
    const sixty = () => k.label([xf(Math.log10(60)), -BD, BH], '60\\ \\mathrm{Hz}', { color: '#212529', size: 12, offset: [0, 12] });
    const apps = k.group(sixty());
    const box = (txt) => `<span style="display:inline-block;max-width:118px;white-space:normal;text-align:center;line-height:1.15">${txt}</span>`;
    RADIO.forEach(([name, range, app], i) => {
      const x = xf(i + 0.5 + LOG3);
      const zr = -BH - 0.24 - (i % 2 ? 0.36 : 0), za = -BH - 1.02 - (i % 2 ? 0.42 : 0);
      apps.add(k.line([V(x, -BD, -BH), V(x, -BD, zr + 0.1)], { color: '#adb5bd', width: 1.2 }));
      apps.add(k.label([x, -BD, zr], `<span style="display:inline-block;text-align:center;line-height:1.15"><b>${name}</b><br>${range}</span>`, { color: '#1864ab', size: 12, plain: true }));
      if (app) {
        apps.add(k.line([V(x, -BD, zr - 0.12), V(x, -BD, za + 0.16)], { color: '#dee2e6', width: 1 }));
        apps.add(k.label([x, -BD, za], box(app), { color: '#495057', size: 11, plain: true }));
      }
    });

    // ── microwave ──
    const micro = k.group(span(9, 12, BH + 0.95, '#e8590c', 'microwave: UHF, SHF, EHF, mm wave (1 GHz up to infrared)', { plain: true, size: 13 }));

    // ── visible light, zoomed (linear in wavelength) ──
    const vx0 = xf(14.75) - 1.5, vx1 = xf(14.75) + 1.5, vz = BH + 2.2;
    const vis = k.group(
      gradBox(k, vx0, vx1, (x, c) => nmColor(720 - ((x - vx0) / (vx1 - vx0)) * 340, c), { n: 120, z: 0.16, z0: vz }),
      k.line([V(xf(Math.log10(4.2e14)), 0, BH), V(vx0, 0, vz - 0.16)], { color: '#999', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line([V(xf(Math.log10(7.9e14)), 0, BH), V(vx1, 0, vz - 0.16)], { color: '#999', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([vx0, -BD, vz + 0.16], T`720\ \mathrm{nm}\ (4.2\times10^{14}\ \mathrm{Hz})`, { color: '#c92a2a', size: 13, offset: [0, 14] }),
      k.label([vx1, -BD, vz + 0.16], T`380\ \mathrm{nm}\ (7.9\times10^{14}\ \mathrm{Hz})`, { color: '#5f3dc4', size: 13, offset: [0, 14] }),
      k.label([(vx0 + vx1) / 2, -BD, vz - 0.16], T`\text{visible: }0.72\text{ to }0.38\ \mu\mathrm{m}`, { color: '#333', size: 13, offset: [0, -14] }),
    );

    // ── frequencies below VLF ──
    const low = k.group(sixty(),
      k.box([xf(0) - 0.03, -BD - 0.04, -BH - 0.04], [xf(3 + LOG3) + 0.03, BD + 0.04, BH + 0.04], { color: '#ffd43b', opacity: 0.3, depthWrite: false }),
      k.label([xf(2), 0, BH + 0.95], 'below VLF: huge antennas, very low data rate (proposed: submarines in seawater)', { color: '#7a5c00', size: 13, plain: true, cls: 'note' }),
    );

    // ── Table 7-5 inset: microwave band designations, log scale 0.5–40 GHz ──
    const tz = -BH - 2.0, t0 = -4.2, t1 = 4.2;
    const tx = (g) => t0 + ((Math.log10(g) - Math.log10(0.5)) / (Math.log10(40) - Math.log10(0.5))) * (t1 - t0);
    const bands = k.group(
      k.line([V(xf(Math.log10(0.5e9)), 0, -BH), V(t0, 0, tz + 0.5)], { color: '#999', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line([V(xf(Math.log10(40e9)), 0, -BH), V(t1, 0, tz + 0.5)], { color: '#999', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([t0 - 0.5, -BD, tz + 0.27], 'Old', { color: '#333', size: 13, plain: true }),
      k.label([t0 - 0.5, -BD, tz - 0.17], 'New', { color: '#333', size: 13, plain: true }),
      k.label([0, -BD, tz + 0.7], 'Table 7-5: band designations for microwave frequency ranges (GHz)', { color: '#333', size: 13, plain: true }),
    );
    const row = (list, z0, cols) => list.forEach(([n, a, b], i) => {
      bands.add(k.box([tx(a) + 0.006, -0.12, z0], [tx(b) - 0.006, 0.12, z0 + 0.36], { color: cols[i % 2] }));
      bands.add(k.label([(tx(a) + tx(b)) / 2, -0.12, z0 + 0.18], n, { color: '#fff', bg: 'none', size: 13, plain: true }));
    });
    row(OLD, tz + 0.09, ['#e8590c', '#f08c00']);
    row(NEW, tz - 0.35, ['#5f3dc4', '#7950f2']);
    for (const g of [0.5, 1, 2, 3, 4, 6, 8, 10, 12.4, 18, 20, 26.5, 40]) {
      bands.add(k.label([tx(g), -BD, tz - 0.35], String(g), { color: '#555', size: 11, plain: true, offset: [0, -12] }));
    }

    // ── marker ──
    const mx = xf(p.lf);
    const marker = k.group(
      k.cylinder([mx, 0, -BH - 0.12], [mx, 0, BH + 0.32], 0.018, { color: '#212529' }),
      k.sphere([mx, 0, BH + 0.34], 0.05, { color: '#212529' }),
    );

    return { bar, names, fax, lax, eax, regions, apps, micro, vis, low, bands, marker };
  },

  steps: [
    {
      title: 'No limit on the frequency',
      text: T`Maxwell's equations, and therefore the wave and Helmholtz's equations, impose **no limit** on the frequency. The spectrum investigated experimentally reaches from very low power frequencies (60 Hz is marked) to $\gamma$-rays above $10^{24}$ Hz. Fig. 7-9 divides it on logarithmic scales according to application and natural occurrence; the ranges above the bar overlap, as in the figure.`,
      show: ['bar', 'fax', 'regions', 'marker'],
    },
    {
      title: 'The same velocity at every frequency',
      text: T`All electromagnetic waves, in whatever frequency range, propagate in a medium with the **same velocity** $u=1/\sqrt{\mu\epsilon}$; in air $c\cong3\times10^8$ m/s. So the wavelength is simply $\lambda=c/f$ — the second scale.`,
      math: T`u=\frac{1}{\sqrt{\mu\epsilon}},\qquad\lambda=\frac{u}{f}\quad(c\cong3\times10^8\ \mathrm{m/s})`,
      show: ['bar', 'fax', 'lax', 'regions', 'marker'],
    },
    {
      title: 'Radio bands and their applications',
      text: T`The radio part of Fig. 7-9: decade-wide bands from ELF (3–30 Hz) to EHF (30–300 GHz), with the bands used for radar, satellite communication, navigation aids, television, FM and AM radio, citizen's band radio, sonar and others.`,
      show: ['bar', 'names', 'fax', 'apps', 'marker'],
      view: { position: [-2.3, -6.0, -0.35], target: [-2.3, 0, -0.55] },
    },
    {
      title: '“Microwave”',
      text: T`The term **microwave** is somewhat nebulous and imprecise: it may mean waves above 1 GHz and all the way up to the lower limit of the infrared band, encompassing the UHF, SHF, EHF and mm-wave regions.`,
      show: ['bar', 'names', 'fax', 'apps', 'micro', 'marker'],
      view: { position: [-0.9, -6.0, -0.1], target: [-0.9, 0, -0.3] },
    },
    {
      title: 'Photon energy hf',
      text: T`Beyond visible light it is customary to give the energy of a photon (quantum of radiation), $hf$ in electron-volts, with Planck's constant $h=6.63\times10^{-34}$ J·s. Conversions: $1$ Hz $\leftrightarrow4.14\times10^{-15}$ eV $\leftrightarrow3\times10^8$ m, or $2.42\times10^{14}$ Hz $\leftrightarrow1$ eV $\leftrightarrow1.24\times10^{-6}$ m.`,
      math: T`hf\ (\mathrm{eV}),\qquad h=6.63\times10^{-34}\ (\mathrm{J\cdot s})`,
      show: ['bar', 'fax', 'lax', 'eax', 'regions', 'marker'],
      view: 'home',
    },
    {
      title: 'Visible light',
      text: T`Visible light is a very narrow range: from deep red at 720 nm to violet at 380 nm (0.72 to 0.38 µm), corresponding to frequencies from $4.2\times10^{14}$ to $7.9\times10^{14}$ Hz.`,
      math: T`\lambda=720\to380\ \mathrm{nm},\qquad f=4.2\times10^{14}\to7.9\times10^{14}\ \mathrm{Hz}`,
      show: ['bar', 'fax', 'regions', 'vis', 'marker'],
      view: { position: [1.6, -7.6, 1.6], target: [1.2, 0, 1.2] },
    },
    {
      title: 'Below VLF',
      text: T`Frequencies below the VLF range are seldom used for wireless transmission: efficient radiation would need huge antennas, and the data rate is very low. There have been proposals to use them for strategic global communication with submarines submerged in conducting seawater.`,
      show: ['bar', 'names', 'fax', 'apps', 'low', 'marker'],
      view: { position: [-3.3, -6.0, -0.1], target: [-3.3, 0, -0.35] },
    },
    {
      title: 'Microwave band letters (Table 7-5)',
      text: T`In radar work it has been convenient to assign alphabet names to the microwave frequency bands. The old designations, in wide use since the early days of radar, are still in common use because of habit.`,
      show: ['bar', 'names', 'fax', 'bands', 'marker'],
      view: { position: [0, -10.5, -1.1], target: [0, 0, -1.1] },
    },
  ],

  results(p) {
    const f = 10 ** p.lf;
    return [
      { label: 'f', value: `${fmt(f)}\\ \\mathrm{Hz}` },
      { label: '\\lambda=c/f', value: `${fmt(C / f)}\\ \\mathrm{m}` },
      { label: 'hf', value: `${fmt(f / 2.42e14)}\\ \\mathrm{eV}` },
      { label: '\\text{region}', value: region(p.lf) },
    ];
  },
};
