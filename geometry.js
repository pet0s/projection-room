/* The room and the projection maths. Same numbers and formulas as dah.py:
   metres, Y up, the audience looks toward -Z. Runs in the page and in node (tests). */
const DAH = (() => {
  const PI = Math.PI;
  // name: pixels, size in metres, centre, rotation (XYZ order)
  const SCREENS = {
    FRONT: { px: [2904, 1920], size: [7.26, 4.8], pos: [0, 2.65, -5.5], rot: [0, 0, 0] },
    FRONT_LEFT: { px: [2040, 1920], size: [5.1, 4.8], pos: [-3.68, 2.65, -2.95], rot: [0, PI / 2, 0] },
    FRONT_RIGHT: { px: [2152, 1920], size: [5.38, 4.8], pos: [3.68, 2.65, -2.81], rot: [0, -PI / 2, 0] },
    BACK_LEFT: { px: [1840, 1016], size: [4.6, 2.54], pos: [-3.68, 2.65, 1.9], rot: [0, PI / 2, 0] },
    BACK_RIGHT: { px: [1776, 1016], size: [4.44, 2.54], pos: [3.68, 2.65, 2.1], rot: [0, -PI / 2, 0] },
    CANON_LEFT_BOTTOM: { px: [2752, 976], size: [4.6, 1.63], pos: [-5.02, .565, 1.895], rot: [0, PI / 2, 0] },
    CR1: { px: [1096, 1040], size: [1.72, 1.63], pos: [4.86, .565, .75], rot: [0, -PI / 2, 0] },
    CR2: { px: [1064, 1040], size: [1.67, 1.63], pos: [4.27, .565, 2.2], rot: [0, -PI * .75, 0] },
    BACK_CENTER: { px: [2904, 1064], size: [7.26, 2.66], pos: [0, 3.061, 4.079], rot: [-PI / 18, PI - Math.atan(.12 / 7.26), 0] },
  };
  // the eight walls that carry the picture; BACK_CENTER only takes a ready-made file
  const WALLS = ['FRONT', 'FRONT_LEFT', 'FRONT_RIGHT', 'BACK_LEFT', 'BACK_RIGHT', 'CANON_LEFT_BOTTOM', 'CR1', 'CR2'];

  // columns of the rotation matrix Rx·Ry·Rz
  function rot([a, b, c]) {
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    return {
      x: [cb * cc, ca * sc + sa * sb * cc, sa * sc - ca * sb * cc],
      y: [-cb * sc, ca * cc - sa * sb * sc, sa * cc + ca * sb * sc],
      z: [sb, -sa * cb, ca * cb],
    };
  }

  // the real outline of a screen in its own metres, centre at 0,0
  function outline(name) {
    const [t, n] = SCREENS[name].size, w = t / 2, h = n / 2;
    if (name === 'FRONT_RIGHT' || name === 'FRONT_LEFT') {
      const r = (n - 2.54) / 2;
      const p = [[-w, -h], [w - .25 * t, -h], [w - .1 * t, -h + r], [w, -h + r], [w, h - r], [w - .1 * t, h - r], [w - .1 * t, h], [-w, h]];
      return name === 'FRONT_RIGHT' ? p : p.map(([x, y]) => [-x, y]).reverse();
    }
    const r = n * Math.tan(PI / 18);
    if (name === 'BACK_RIGHT') return [[-w, -h], [w, -h], [w - r, h], [-w, h]];
    if (name === 'BACK_LEFT') return [[-w, -h], [w, -h], [w, h], [-w + r, h]];
    return [[-w, -h], [w, -h], [w, h], [-w, h]];
  }

  function toWorld(name, [x, y]) {
    const s = SCREENS[name], R = rot(s.rot);
    return [0, 1, 2].map(i => s.pos[i] + R.x[i] * x + R.y[i] * y);
  }

  // 3x3 matrices are row lists
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const apply = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

  function pixelToWorld(name) {
    const { px: [pw, ph], size: [w, h], pos } = SCREENS[name], R = rot(SCREENS[name].rot);
    return [0, 1, 2].map(i => [R.x[i] * w / pw, -R.y[i] * h / ph, pos[i] - R.x[i] * w / 2 + R.y[i] * h / 2]);
  }

  // (point - eye) -> flat-picture pixel. fov: across the picture, degrees
  function view([W, H], { fov, horizon, shift }) {
    const f = W / 2 / Math.tan(fov * PI / 360);
    return [[f, 0, -(W * (.5 + shift))], [0, -f, -(H * (.5 + horizon))], [0, 0, -1]];
  }

  // screen pixel -> flat-picture pixel
  function homography(name, size, p) {
    const M = pixelToWorld(name);
    M.forEach((r, i) => { r[2] -= p.eye[i]; });
    return mul(view(size, p), M);
  }

  // share of the real outline that gets no picture; exact, by clipping the outline
  function uncovered(name, size, p) {
    const V = view(size, p), [W, H] = size;
    let poly = outline(name).map(pt => {
      const q = apply(V, toWorld(name, pt).map((c, i) => c - p.eye[i]));
      return [pt[0], pt[1], q[0] / W, q[1] / H, q[2]];
    });
    const area = a => Math.abs(a.reduce((s, u, i) => { const v = a[(i + 1) % a.length]; return s + u[0] * v[1] - v[0] * u[1]; }, 0)) / 2;
    const full = area(poly);
    for (const side of [q => q[4] - 1e-6, q => q[2], q => q[4] - q[2], q => q[3], q => q[4] - q[3]]) {
      const out = [];
      poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length], da = side(a), db = side(b);
        if (da >= 0) out.push(a);
        if (da >= 0 !== db >= 0) out.push(a.map((v, k) => v + (b[k] - v) * da / (da - db)));
      });
      poly = out;
      if (!poly.length) return 1;
    }
    return Math.max(0, 1 - area(poly) / full);
  }

  // which screen a file belongs to, from its name; its pixel size is the second hint
  function recognise(file, w, h) {
    const s = file.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9а-яё]+/g, ' ');
    const has = (...r) => r.every(x => x.test(s));
    const L = /left|(^| )l( |$)|лев/, R = /(^|[^b])right|(^| )r( |$)|прав/;
    if (/cr ?1(?!\d)/.test(s)) return 'CR1';
    if (/cr ?2(?!\d)/.test(s)) return 'CR2';
    if (/floor|(^| )пол( |$)/.test(s)) return 'FLOOR';
    if (/cann?on/.test(s) || has(/bottom|низ/, L)) return 'CANON_LEFT_BOTTOM';
    if (has(/back|зад/, /cent|центр/)) return 'BACK_CENTER';
    if (has(/front|перед/, L)) return 'FRONT_LEFT';
    if (has(/front|перед/, R)) return 'FRONT_RIGHT';
    if (has(/back|single|зад/, L)) return 'BACK_LEFT';
    if (has(/back|single|зад/, R)) return 'BACK_RIGHT';
    if (/front|фронт/.test(s)) return 'FRONT';
    return Object.keys(SCREENS).find(n => SCREENS[n].px[0] === w && SCREENS[n].px[1] === h) || null;
  }

  return { SCREENS, WALLS, rot, outline, toWorld, pixelToWorld, view, homography, uncovered, recognise, mul, apply };
})();
if (typeof module !== 'undefined') module.exports = DAH;
