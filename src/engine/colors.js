// One visual language for the whole course. Use these instead of ad-hoc colours so that
// "orange always means E", "blue always means B", etc. — students learn the code once.
export const COLORS = {
  E: '#f76707',        // electric field intensity E
  D: '#c2410c',        // electric flux density D (darker orange)
  P: '#a61e4d',        // polarization P
  B: '#1971c2',        // magnetic flux density B
  H: '#0c8599',        // magnetic field intensity H (teal)
  M: '#7048e8',        // magnetization M
  A: '#5c940d',        // vector magnetic potential A
  J: '#f59f00',        // current / current density (amber)
  F: '#c2255c',        // force
  T: '#862e9c',        // torque
  u: '#495057',        // velocity
  pos: '#e03131',      // positive charge
  neg: '#3b5bdb',      // negative charge
  gauss: '#2f9e44',    // Gaussian surfaces
  amp: '#ae3ec9',      // Ampèrian paths / contours
  diff: '#e64980',     // differential elements dl, ds, dv, dr strips
  conductor: '#adb5bd',
  dielectric: '#38d9a9',
  core: '#8d6e63',     // ferromagnetic core
  ground: '#495057',
  equip: '#7950f2',    // equipotentials
  normal: '#212529',   // unit normal a_n
  ax: { x: '#c92a2a', y: '#2b8a3e', z: '#1864ab' },
};

// Theme-dependent values used by the viewer.
export const THEMES = {
  light: { bg: '#f7f6f2', grid: '#d9d6cc', text: '#1f2933', axisOpacity: 0.9 },
  dark: { bg: '#11151c', grid: '#2a3140', text: '#e9edf3', axisOpacity: 0.9 },
};
