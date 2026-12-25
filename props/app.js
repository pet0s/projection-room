{
const { smooth, P, W, H, solve, layers, rect } = JOE_PROPS, $ = i => document.getElementById(i), T3 = THREE;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const real = v => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };

// ---------- folder: layers and weight
const KG = { 3: .5, 1.5: .4, 4: 2.6, .4: .12 };                     // kg per m2, rough
const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
const LEV = []; let kilo = 0;
{ const seen = new Set();
  for (const o of P) for (const q of o.pieces) { const id = q.id || o.id + q.name + q.pack.x + q.pack.y; if (seen.has(id)) continue; seen.add(id);
    const l = LEV[q.pack.lev] ||= { h: 0, z: 0, items: [], names: new Set() }; l.items.push(q); l.names.add(q.id === 'hA' || q.id === 'hB' ? 'черенок' : q.id === 'sleeve' ? 'муфта' : q.id === 'frame' ? 'рама' : q.id === 'canvas' ? 'холст с подсолнухами' : o.id === 'axe' ? 'голова топора' : o.id === 'mop' ? 'голова швабры' : o.id === 'vase' ? q.name : o.id === 'boot' ? { борта: 'ботинок', стелька: 'стелька ботинка', язык: 'язык ботинка' }[q.name] : o.id === 'shovel' ? 'полотно лопаты' : o.id === 'easel' ? 'мольберт' : o.id === 'phone' ? 'телефон' : o.id === 'chicken' ? 'подушка-курица' : o.name.toLowerCase());
    l.h = Math.max(l.h, layers(q) * q.t + (q.pack.z || 0)); kilo += q.panels.reduce((s, p) => s + area(p.poly) - (p.holes || []).reduce((a, h) => a + area(h), 0), 0) / 1e6 * KG[q.t]; }
  let z = 4; for (const l of LEV) if (l) { l.z = z; z += l.h; } }
const TOTAL = LEV.reduce((s, l) => s + (l ? l.h : 0), 0);
const FOLDER = { id: 'folder', name: 'Папка', scene: 'все', states: ['закрыта', 'слои'] };

// ---------- paint: flat pictures, in the watercolour manner
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const COL = { boot: '#4a3a3a', sole: '#a98b63', tongue: '#5d4846', pillow: '#e9e6de', wing: '#e2c9a4', leg: '#d98a35', head: '#efe6d4', tail: '#d9b98c', cloth: '#eef0ee', chair: '#9c4a3a', seat: '#c08a4a', back: '#9c4a3a', vase: '#4b7fa8', stem: '#5f8a4e', flr: '#d2553f', fly: '#e8b23c', flb: '#5c86c4', wood: '#b98a55', sleeve: '#7d5b3c', axe: '#8d99a3', mop: '#d9d2bf', shovel: '#77848c', gold: '#c39a3f', white: '#f6f4ec', sun: '#e9c458', ghost: '#eceae3', potato: '#b58d5a', phone: '#2f292b', lid: '#332c2e', cord: '#5a4636', board: '#39434d' };
const pathOf = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
function decor(g, k, b, r) {                                        // details in the piece's own flat millimetres
  const L = (w, c, ...pts) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, dot = (x, y, a, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); };
  const ink = '#241c1ccc';
  if (k === 'boot') {
    g.fillStyle = '#1f1719'; g.fillRect(0, 0, 1560, 34); g.fillRect(1165, 0, 400, 86);
    L(5, '#d8b98a', [0, 46], [1560, 58]); g.setLineDash([16, 12]); L(4, '#e4cfa6', [0, 60], [1560, 74]); L(4, '#e4cfa6aa', [470, 40], [560, 180], [600, 340]); L(4, '#e4cfa6aa', [1140, 90], [1210, 330], [1330, 430], [1560, 450]); L(4, '#e4cfa6aa', [830, 800], [1560, 800]); g.setLineDash([]);
    for (let i = 0; i < 9; i++) { const y = 400 + i * 46, x = 775 + Math.min(i, 3) * 14; dot(x + 22, y + 14, 12, '#d8b98a'); dot(x + 22, y + 14, 6, '#1b1415'); }
    g.globalAlpha = .35; for (const [x, y, w] of [[120, 230, 260], [620, 250, 180], [1300, 650, 150], [960, 600, 90]]) { g.fillStyle = '#b89a90'; g.beginPath(); g.ellipse(x + w / 2, y - 60, w / 2, 26, .3, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  if (k === 'tongue') for (let i = 0; i < 9; i++) { const x = 560 + i * 48; L(11, '#e8dcc2', [x, -165], [x + 44, 165]); L(11, '#e8dcc2', [x, 165], [x + 44, -165]); }
  if (k === 'pillow') { for (let x = 22; x < 640; x += 46) L(9, '#7f98b5bb', [x, 0], [x + 6, 420]); }
  if (k === 'wing') for (let i = 0; i < 4; i++) L(5, ink, [270 + i * 34, 280], [280 + i * 34, 210], [300 + i * 24, 160]);
  if (k === 'head') { g.save(); g.translate(0, -42); g.fillStyle = '#cf3b2a'; pathOf(g, [[-60, 362], [-60, 420], [-215, 420], [-212, 350]]); g.fill(); g.fillStyle = '#e2962f'; pathOf(g, [[-230, 335], [-290, 306], [-228, 288]]); g.fill(); g.fillStyle = '#cf3b2a'; pathOf(g, [[-228, 290], [-196, 285], [-200, 240], [-230, 240]]); g.fill(); dot(-190, 326, 8, '#1b1415'); for (let i = 0; i < 6; i++) L(4, ink, [-30 - i * 18, 250 + i * 8], [-44 - i * 18, 236 + i * 8]); g.restore(); }
  if (k === 'tail') for (let i = 0; i < 4; i++) L(6, ink, [650, 194 + i * 28], [750 - i * 6, 204 + i * 34]);
  if (k === 'chair' || k === 'back') { for (let y = 380; y < 450; y += 22) L(4, ink, [b[0], y], [b[2], y + 4]); }
  if (k === 'seat') for (let i = 0; i < 12; i++) { L(9, '#7d5427aa', [20 + i * 34, 455], [20 + i * 34, 860]); L(9, '#e7bf80aa', [5, 470 + i * 34], [415, 470 + i * 34]); }
  if (k === 'vase') { g.fillStyle = '#e8efef'; g.fillRect(0, 95, 140, 58); L(5, '#2c5a86', [0, 95], [140, 95]); L(5, '#2c5a86', [0, 153], [140, 153]); for (let i = 0; i < 3; i++) { dot(22 + i * 38, 124, 13, '#2c5a86'); dot(22 + i * 38, 124, 5, '#e8efef'); } }
  if (k === 'wood') for (let i = 0; i < 9; i++) { const x = b[0] + (b[2] - b[0]) * r(); L(3, '#6b4722aa', [x, b[1]], [x + 6 * r(), (b[1] + b[3]) / 2], [x - 5 * r(), b[3]]); }
  if (k === 'axe') { L(5, '#eef3f5', [-128, -180], [-136, -110], [-136, -40], [-126, 20]); L(5, '#eef3f5', [-128, 218], [-136, 150], [-136, 80], [-126, 18]); }
  if (k === 'shovel') { L(5, '#3c464c', [0, 60], [0, 300]); L(5, '#dfe6e9', [-90, 80], [-104, 270]); }
  if (k === 'gold') { for (const [x0, y0, x1, y1] of [[14, 14, b[2] - 14, b[3] - 14], [b[2] > 500 ? 54 : 40, b[2] > 500 ? 54 : 40, b[2] - (b[2] > 500 ? 54 : 40), b[3] - (b[2] > 500 ? 54 : 40)]]) L(6, '#6d4f16', [x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]); g.setLineDash([22, 16]); L(9, '#f0d58a', [33, 33], [b[2] - 33, 33], [b[2] - 33, b[3] - 33], [33, b[3] - 33], [33, 33]); g.setLineDash([]); }
  if (k === 'sun') {
    g.fillStyle = '#d9a53a'; g.fillRect(0, 0, 900, 215); L(5, '#6c86a8', [60, 215], [760, 215]);
    g.fillStyle = '#d9b05c'; pathOf(g, [[340, 90], [480, 90], [505, 170], [470, 240], [350, 240], [315, 170]]); g.fill(); L(5, '#5d4320', [318, 168], [502, 168]);
    for (const [x, y, a] of [[410, 430, 60], [310, 400, 52], [510, 395, 54], [250, 310, 46], [565, 300, 48], [360, 320, 56], [465, 310, 58], [415, 245, 44]]) { L(8, '#6f7d35', [410, 230], [(x + 410) / 2, (y + 250) / 2], [x, y]); for (let i = 0; i < 17; i++) { const q = i / 17 * 6.283 + r() * .2, e = a * (1.1 + r() * .35); g.fillStyle = ['#f0b322', '#e08d1c', '#f6cf4e'][i % 3]; pathOf(g, [[x + Math.cos(q - .2) * a * .5, y + Math.sin(q - .2) * a * .5], [x + Math.cos(q) * e, y + Math.sin(q) * e], [x + Math.cos(q + .2) * a * .5, y + Math.sin(q + .2) * a * .5]]); g.fill(); } dot(x, y, a * .5, '#6b4218'); dot(x - 4, y + 4, a * .28, '#9a6a26'); }
  }
  if (k === 'ghost') { g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = b[0] + (b[2] - b[0]) * r(), y = b[1] + (b[3] - b[1]) * r(); g.globalAlpha = .10 + r() * .16; L(16 + r() * 40, r() < .55 ? '#8d8f92' : '#ffffff', [x, y], [x + 30 * (r() - .5), y - 90 - 150 * r()]); } g.globalAlpha = 1; }
  if (k === 'potato') { for (let i = 0; i < 10; i++) { const x = 14 + r() * 105, y = -34 + r() * 68; g.globalAlpha = .28; dot(x, y, 9 + r() * 9, r() < .5 ? '#7a5a30' : '#d8b983'); g.globalAlpha = 1; } for (let i = 0; i < 7; i++) { const x = 16 + r() * 100, y = -32 + r() * 64; L(2.2, '#4d351b', [x - 5, y], [x, y - 2.5], [x + 5, y]); } }
  if (k === 'lid') { dot(85, 190, 62, '#2b2526'); dot(85, 190, 56, '#e9dfc8'); dot(85, 190, 24, '#2b2526'); for (let i = 0; i < 10; i++) { const q = -.6 + i * .52; dot(85 + 40 * Math.cos(q), 190 + 40 * Math.sin(q), 7.5, '#1b1718'); } dot(85, 190, 5, '#c9a861'); }
  if (k === 'phone') { g.globalAlpha = .3; for (let i = 0; i < 7; i++) L(7, '#a99a9c', [b[0] + (b[2] - b[0]) * r(), b[1]], [b[0] + (b[2] - b[0]) * r(), b[3]]); g.globalAlpha = 1; }
  if (k === 'board') { g.setLineDash([14, 10]); L(4, '#8b98a4', [b[0] + 20, b[1] + 20], [b[2] - 20, b[1] + 20], [b[2] - 20, b[3] - 20], [b[0] + 20, b[3] - 20], [b[0] + 20, b[1] + 20]); g.setLineDash([]); }
}
const box = ps => { const x = ps.flat().map(p => p[0]), y = ps.flat().map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
function picture(k, panels) {
  const b = box(panels.map(p => p.poly)), w = b[2] - b[0], h = b[3] - b[1], q = Math.min(1.4, 1500 / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(8, Math.round(w * q)); c.height = Math.max(8, Math.round(h * q));
  const g = c.getContext('2d'), r = rnd(k.length * 977 + k.charCodeAt(0) * 31 + 7);
  g.setTransform(q, 0, 0, -q, -b[0] * q, b[3] * q);
  g.fillStyle = COL[k]; g.fillRect(b[0], b[1], w, h);
  for (let i = 0; i < 120; i++) { const x = b[0] + w * r(), y = b[1] + h * r(), a = Math.max(w, h) * (.04 + .16 * r()), d = g.createRadialGradient(x, y, a * .2, x, y, a), col = r() < .5 ? '255,250,238' : '30,24,40'; d.addColorStop(0, `rgba(${col},.025)`); d.addColorStop(.85, `rgba(${col},.05)`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.fillRect(b[0], b[1], w, h); }
  decor(g, k, b, r);
  g.lineJoin = 'round';
  if (k !== 'potato') for (const p of panels) for (const l of [p.poly, ...(p.holes || [])]) for (let n = 0; n < 2; n++) { g.beginPath(); l.forEach(([x, y], i) => { const X = x + (r() - .5) * 3, Y = y + (r() - .5) * 3; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.lineWidth = /stem|leg/.test(k) ? 2.5 : Math.min(9, Math.max(w, h) / 60); g.strokeStyle = '#1d1a22' + (n ? '66' : 'aa'); g.stroke(); }
  const t = new T3.CanvasTexture(c); t.anisotropy = 8; return { t, b };
}
const kraft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = rnd(5); g.fillStyle = '#c39a66'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 8) { g.fillStyle = `rgba(80,50,20,${.05 + .06 * r()})`; g.fillRect(i, 0, 3, 128); } const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; return t; })();

// ---------- 3D
const gl = new T3.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFSoftShadowMap; gl.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, 20, 40000); cam.up.set(0, 0, 1);
const sun = new T3.DirectionalLight(0xfff4e4, .62); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 3; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, { left: -1500, right: 1500, top: 1900, bottom: -1500, near: 100, far: 9000 });
scene.add(new T3.HemisphereLight(0xffffff, 0xb9b0a4, .72), sun, sun.target);
const floor = new T3.Mesh(new T3.PlaneGeometry(30000, 30000), new T3.ShadowMaterial({ opacity: .24 })); floor.receiveShadow = true; floor.position.z = -1; scene.add(floor);
const inkMat = new T3.LineBasicMaterial({ color: 0x2a2228, transparent: true, opacity: .75 });
function meshes(piece) {
  const g = new T3.Group(), by = {}; piece.panels.forEach(p => (by[p.paint || piece.paint] ||= []).push(p));
  const pic = {}; for (const k in by) pic[k] = picture(k, by[k]);
  const back = piece.back ? picture(piece.back, piece.panels) : null, both = /cloth|cord|phone|lid|vase|potato|ghost|fan|fl|stem|leg|wing|head|tail|mop|wood|back|seat|axe/;
  piece.panels.forEach(p => {
    const sh = new T3.Shape(p.poly.map(v => new T3.Vector2(...v))); (p.holes || []).forEach(h => sh.holes.push(new T3.Path(h.map(v => new T3.Vector2(...v)))));
    const geo = new T3.ShapeGeometry(sh), k = p.paint || piece.paint, pos = geo.attributes.position, uvs = b => { const u = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { u[i * 2] = (pos.getX(i) - b[0]) / (b[2] - b[0]); u[i * 2 + 1] = (pos.getY(i) - b[1]) / (b[3] - b[1]); } return new T3.BufferAttribute(u, 2); };
    geo.setAttribute('uv', uvs(pic[k].b));
    const m = new T3.Group(); m.matrixAutoUpdate = false;
    const f = new T3.Mesh(geo, new T3.MeshLambertMaterial({ map: pic[k].t, side: T3.FrontSide })); f.castShadow = f.receiveShadow = true; f.material.shadowSide = T3.DoubleSide; m.add(f);
    const g2 = geo.clone(); if (back) g2.setAttribute('uv', uvs(back.b)); else if (!both.test(k)) { const u = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { u[i * 2] = pos.getX(i) / 160; u[i * 2 + 1] = pos.getY(i) / 160; } g2.setAttribute('uv', new T3.BufferAttribute(u, 2)); }
    const n = new T3.Mesh(g2, new T3.MeshLambertMaterial({ map: back ? back.t : both.test(k) ? pic[k].t : kraft, side: T3.BackSide })); n.receiveShadow = true; m.add(n);
    if (k !== 'potato') for (const l of [p.poly, ...(p.holes || [])]) m.add(new T3.LineLoop(new T3.BufferGeometry().setFromPoints(l.map(v => new T3.Vector3(...v, 0))), inkMat));
    g.add(m);
  });
  return g;
}
const put = (g, piece, s, lift) => solve(piece, s, lift).forEach((m, i) => { g.children[i].matrix.set(...m); g.children[i].matrixWorldNeedsUpdate = true; });

const cover = side => ({ name: '', t: 3, paint: 'board', panels: [{ poly: rect(0, 0, 900, 650), ang: [0], lay: 0 }], pack: { x: -29, y: -28, r: 0 }, pose: [] });
const board = meshes(cover()); board.children[0].matrixAutoUpdate = true; scene.add(board);
const lid = meshes(cover()); lid.children[0].matrixAutoUpdate = true; scene.add(lid);
// a person for scale, 170 cm
const man = (() => { const r = smooth([[0, 0], [14, 0], [90, 6], [86, 40], [84, 420], [96, 700], [150, 860], [176, 960], [168, 1180], [150, 1330], [70, 1400], [36, 1420], [36, 1460], [74, 1500], [84, 1580], [66, 1660], [0, 1700]]), s = new T3.Shape([...r, ...r.map(([x, y]) => [-x, y]).reverse().slice(1, -1)].map(v => new T3.Vector2(...v))), m = new T3.Mesh(new T3.ShapeGeometry(s), new T3.MeshBasicMaterial({ color: 0x7c8894, transparent: true, opacity: .32, side: T3.DoubleSide, depthWrite: false })); m.rotation.x = Math.PI / 2; scene.add(m); return m; })();

let cur = null, groups = [], s = 0, aim = null, yaw = -.5, pitch = .3, zoom = 1, dirty = true, view = null, playing = false;
const cache = new Map(), bounds = new T3.Box3(), tmp = new T3.Box3();
const groupOf = q => { if (!cache.has(q)) cache.set(q, meshes(q)); return cache.get(q); };
const all = LEV.flatMap((l, i) => l ? l.items.map(q => ({ q, l, i })) : []);
const ease = t => t * t * (3 - 2 * t);

function pose() {
  bounds.makeEmpty();
  const F = cur === FOLDER, e = ease(Math.min(s, 1));
  if (F) { let n = 0; all.forEach(({ q, l, i }) => put(groupOf(q), q, 0, l.z + (q.pack.z || 0) + e * i * 115)); board.position.z = 0; board.visible = lid.visible = true;
    board.children[0].position.set(-450, -325, 0); lid.children[0].position.set(-450, -325, 0); lid.position.z = TOTAL + 8 + e * 1230; }
  else { groups.forEach(({ g, q }) => put(g, q, s, 4)); board.visible = s < .98; lid.visible = false; board.position.z = 0; board.children[0].position.set(-450, -325, 0); board.children[0].children.forEach(m => { m.material.transparent = true; if (m.isMesh) m.material.opacity = 1 - e; }); }
  if (F) board.children[0].children.forEach(m => { if (m.isMesh) m.material.opacity = 1; });
  groups.forEach(({ g }) => { g.updateMatrixWorld(true); bounds.union(tmp.setFromObject(g)); });
  if (board.visible && (F || s < .5)) bounds.union(tmp.setFromObject(board)); if (F) bounds.union(tmp.setFromObject(lid));
  const up = !F && cur.id !== 'sheet' && cur.id !== 'potato' && cur.id !== 'phone'; man.visible = s > .3; man.material.opacity = .32 * ease(Math.min(1, Math.max(0, (s - .3) / .6)));
  if (F) man.visible = false;
  man.position.set(-(man.half || 0) - (man.show ? 330 : 60), 320, 0);
}
function draw() {
  dirty = false; const c = $('gl').parentElement, w = c.clientWidth, h = c.clientHeight; gl.setSize(w, h, false); cam.aspect = w / h;
  pose();
  const b = bounds.clone(); if (man.visible && man.show) b.union(tmp.setFromObject(man));
  const mid = b.getCenter(new T3.Vector3()), size = b.getSize(new T3.Vector3()), room = 1 - 110 / h, tan = Math.tan(cam.fov * Math.PI / 360);
  const wide = Math.abs(Math.cos(yaw)) * size.x + Math.abs(Math.sin(yaw)) * size.y, tall = size.z * Math.cos(pitch) + Math.sin(pitch) * (Math.abs(Math.cos(yaw)) * size.y + Math.abs(Math.sin(yaw)) * size.x);
  const want = { m: mid, d: Math.max(tall / room / tan / 2, wide / (tan * cam.aspect) / 2) * 1.12 + Math.min(size.x, size.y) * .5 };
  if (!view || calm) view = want; else { const k = .16; view.m.lerp(want.m, k); view.d += (want.d - view.d) * k; if (view.m.distanceTo(want.m) > .8 || Math.abs(view.d - want.d) > .8) dirty = true; }
  const d = view.d / zoom, dir = new T3.Vector3(Math.sin(yaw) * Math.cos(pitch), -Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch));
  cam.position.copy(view.m).addScaledVector(dir, d); cam.lookAt(view.m); cam.setViewOffset(w, h, 0, 38, w, h); cam.updateProjectionMatrix();
  sun.position.set(view.m.x - 1500, view.m.y - 2300, 3600); sun.target.position.copy(view.m); 
  gl.render(scene, cam); tags(w, h);
}
function tags(w, h) {
  if (cur !== FOLDER || s < .5) { if ($('tags').childElementCount) $('tags').textContent = ''; return; }
  if (!$('tags').childElementCount) LEV.forEach((l, i) => { if (l) { const t = document.createElement('span'); t.textContent = [...l.names].slice(0, 2).join(', ') + (l.names.size > 2 ? '…' : ''); $('tags').append(t); } });
  let n = 0; LEV.forEach((l, i) => { if (!l) return; const v = new T3.Vector3(430, -297, l.z + ease(Math.min(s, 1)) * i * 115).project(cam), t = $('tags').children[n++]; t.style.transform = `translate(${Math.min(w - t.offsetWidth - 8, (v.x + 1) / 2 * w + 6)}px,${(1 - v.y) / 2 * h - 14}px)`; });
}
let last = 0; const loop = t => { const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (aim !== null) { const d = aim - s, step = dt * .42; s = Math.abs(d) <= step ? aim : s + Math.sign(d) * step; if (s === aim) { aim = null; playing = false; } $('s').value = s; stops(); dirty = true; }
  if (dirty) draw(); requestAnimationFrame(loop); };
const go = v => { if (calm) { s = v; $('s').value = v; stops(); dirty = true; } else aim = v; };

// ---------- pattern
const near = (a, b) => Math.abs(a - b) < .6;
function minus(a, b, hs) {                                           // the parts of edge a-b that no hinge covers
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let free = [[0, 1]];
  if (!l) return [];
  for (const [p, q] of hs) { const off = v => Math.abs((v[0] - a[0]) * dy - (v[1] - a[1]) * dx) / l, pos = v => ((v[0] - a[0]) * dx + (v[1] - a[1]) * dy) / l / l; if (off(p) > .8 || off(q) > .8) continue; const u = Math.min(pos(p), pos(q)), v = Math.max(pos(p), pos(q)); free = free.flatMap(([x, y]) => [[x, Math.min(y, u)], [Math.max(x, v), y]].filter(([x, y]) => (y - x) * l > 1)); }
  return free.map(([u, v]) => [[a[0] + dx * u, a[1] + dy * u], [a[0] + dx * v, a[1] + dy * v]]);
}
function nets(piece) {                                               // separate flat parts of a piece, equal ones counted
  const parts = [], of = [];
  piece.panels.forEach((p, i) => { const key = p.pin ? 'p' + (p.part ?? p.lay) : p.up >= 0 && p.up !== null && p.up !== undefined ? of[p.up] : 'r' + i; of[i] = key; let q = parts.find(x => x.key === key); if (!q) parts.push(q = { key, list: [], n: 1 }); q.list.push(p); });
  const out = [];
  for (const q of parts) { const j = JSON.stringify(q.list.filter(p => !/leg|head|tail/.test(p.paint || '')).map(p => p.poly.map(v => v.map(Math.round)))), e = out.find(x => x.j === j); if (e) { e.n++; const extra = q.list.filter(p => /leg|head|tail/.test(p.paint || '')); e.list.push(...extra.filter(p => !e.list.some(z => z.poly === p.poly))); } else out.push({ ...q, j }); }
  return out;
}
function svg(q, mm) {
  const b = box(q.list.map(p => p.poly)), pad = 6, w = b[2] - b[0] + pad * 2, h = b[3] - b[1] + pad * 2, f = v => (Math.round(v * 10) / 10), X = x => f(x - b[0] + pad), Y = y => f(b[3] - y + pad), k = mm ? .5 : Math.max(w, h) / 260;
  const line = l => l.map((v, i) => (i ? 'L' : 'M') + X(v[0]) + ' ' + Y(v[1])).join(''), pin = q.list[0].pin, st = mm ? { cut: 'stroke="#000" fill="none"', fold: 'stroke="#d00" fill="none"', sheet: 'fill="#fff"' } : { cut: 'class="cut"', fold: 'class="fold"', sheet: 'class="sheet"' };
  let a = '', c = '', d = '';
  for (const p of q.list) {
    const hs = q.list.filter(z => z !== p && z.up >= 0 && z.hinge && z.up !== null).map(z => z.hinge); if (p.hinge && q.list[0] !== p) hs.push(p.hinge);
    a += `<path ${st.sheet} fill-rule="evenodd" d="${[p.poly, ...(p.holes || [])].map(l => line(l) + 'Z').join('')}"/>`;
    for (const l of [p.poly, ...(p.holes || [])]) l.forEach((v, i) => { for (const e of minus(v, l[(i + 1) % l.length], hs)) c += line(e); });
    if (p.hinge && q.list[0] !== p) d += line(p.hinge);
  }
  return { w, h, s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" ${mm ? `width="${f(w)}mm" height="${f(h)}mm"` : `width="${Math.round(w * scale)}"`}>${a}<path ${st.cut} stroke-width="${k}" stroke-linecap="round" d="${c}"/>${d ? `<path ${st.fold} stroke-width="${k}" stroke-dasharray="${k * 5} ${k * 4}" d="${d}"/>` : ''}${pin ? `<circle ${st.fold} stroke-width="${k}" cx="${X(0)}" cy="${Y(0)}" r="3"/>` : ''}</svg>` };
}
/* How much to buy. Cloth folds are cut right through, so big things are laid out panel by panel; parts go on sheets in rows, the longest first. */
function shopping() {
  const SH = { 3: [1200, 800], 1.5: [1000, 700], 4: [1250, 830] }, got = { 3: [], 1.5: [], 4: [] }, folds = { cloth: 0, crease: 0 }, seen = new Set();
  for (const o of P) for (const q of o.pieces) {
    const id = q.id || o.id + q.name + q.pack.x + '/' + q.pack.y; if (seen.has(id)) continue; seen.add(id);
    if (!got[q.t]) continue;
    for (const n of nets(q)) for (let k = 0; k < n.n; k++) {
      const [W1, H1] = SH[q.t], whole = box(n.list.map(p => p.poly)), big = q.t >= 3 && n.list.length > 1 && (Math.max(whole[2] - whole[0], whole[3] - whole[1]) > 700);
      (big ? n.list.map(p => box([p.poly])) : [whole]).forEach(b => { const a = [b[2] - b[0] + 8, b[3] - b[1] + 8].sort((x, y) => y - x); got[q.t].push(a); });
      n.list.forEach(p => { if (p.hinge && p !== n.list[0]) folds[q.t >= 3 ? 'cloth' : 'crease'] += Math.hypot(p.hinge[1][0] - p.hinge[0][0], p.hinge[1][1] - p.hinge[0][1]) / 1000; });
    }
  }
  const sheets = t => { const [W1, H1] = SH[t], rows = []; const use = [];
    for (const [a, b] of got[t].sort((x, y) => y[1] - x[1])) { let done = false; for (const s of use) { for (const r of s.r) if (b <= r.h && r.x + a <= W1) { r.x += a; done = true; break; } if (!done && s.y + b <= H1) { s.r.push({ h: b, x: a }); s.y += b; done = true; } if (done) break; } if (!done) use.push({ y: b, r: [{ h: b, x: a }] }); }
    return use.length; };
  return { 3: sheets(3), 1.5: sheets(1.5), 4: sheets(4) };
}
let scale = .3, files = [], saver = null;
const cm = v => (Math.round(v / 1) / 10).toString().replace('.', ','), MAT = { 3: 'гофрокартон 3 мм', 1.5: 'микрогофра 1,5 мм', 4: 'фанера 4 мм', .4: 'ткань' };
function pattern() {
  $('pat').hidden = cur === FOLDER; if (cur === FOLDER) return;
  const parts = []; for (const q of cur.pieces) for (const n of nets(q)) { const j = q.t + n.j, e = parts.find(x => x.id === j); if (e) e.k += n.n; else parts.push({ id: j, q, n, k: n.n }); }
  const big = Math.max(...parts.map(({ n }) => { const b = box(n.list.map(p => p.poly)); return Math.max(b[2] - b[0], (b[3] - b[1]) * 2); })), wide = $('nets').clientWidth || 900;
  scale = Math.min(.95, wide / big * .62); files = [];
  $('nets').innerHTML = parts.map(({ q, n, k }, i) => { const v = svg(n), b = box(n.list.map(p => p.poly)); files.push([`${cur.id}-${i + 1}-x${k}.svg`, svg(n, 1).s]); return `<figure>${v.s}<figcaption>${q.paint === 'fan' ? 'стебель с цветком' : q.name}${k > 1 ? `, ${k} шт.` : ''}<br><span>${cm(b[2] - b[0])} × ${cm(b[3] - b[1])}, ${MAT[q.t]}</span></figcaption></figure>`; }).join('');
}
const sheetFile = () => { let y = 0, w = 0, o = ''; for (const [, t] of files) { const [, a, b] = t.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); o += t.replace('<svg ', `<svg x="0" y="${y}" `).replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${a}" height="${b}"`); y += +b + 20; w = Math.max(w, +a); } return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${y}mm" viewBox="0 0 ${w} ${y}">${o}</svg>`; };
Promise.resolve(window.claude?.use?.('downloads')).then(d => { saver = d || (self === top && !window.claude ? { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); } } : null); $('save').hidden = !saver; }, () => {});
$('save').onclick = () => saver?.save({ filename: `${cur.id}-1x1.svg`, data: new Blob([sheetFile()], { type: 'image/svg+xml' }) }).catch(() => {});

const E = window.JOE_EST, eur = v => v.replace('.', ',') + ' €';
$('buy').innerHTML = '<thead><tr><th>Материал</th><th>Сколько</th><th class="r o">Цена</th><th class="r">Сумма</th><th class="o">Магазин</th></tr></thead><tbody>' + E.rows.map(r => r.h ? `<tr class="g"><th colspan="5">${r.h}</th></tr>` : `<tr><td>${r.n}${r.t ? `<small>${r.t}</small>` : ''}<a class="m" href="${r.u}" target="_blank" rel="noopener">${r.s}</a></td><td>${r.q}</td><td class="r o">${eur(r.p)}</td><td class="r">${eur(r.m)}</td><td class="o"><a href="${r.u}" target="_blank" rel="noopener">${r.s}</a></td></tr>`).join('')
  + '</tbody><tfoot>' + [['Материалы и доставка', E.sum], ['Запас 20% на брак и мелочи', E.spare], ['Итого', E.total, 'sum']].map(([a, v, c]) => `<tr class="${c || ''}"><td colspan="2">${a}</td><td class="o"></td><td class="r">${eur(v)}</td><td class="o"></td></tr>`).join('') + '</tfoot>';
{ const n = shopping(); $('buyold').hidden = n[3] <= 18 && n[1.5] <= 7 && n[4] <= 1; }   // the sheet counts in estimate.py
$('xlsx').hidden = !window.SITE;

// ---------- page
function stops() { [...$('stops').children].forEach((b, i) => b.setAttribute('aria-current', Math.abs(s - i) < .02)); }
function info() {
  if (cur === FOLDER) $('info').innerHTML = `<h2>Папка</h2><p class="k">${LEV.filter(Boolean).length} слоёв, ${Math.round(TOTAL)} мм картона и ткани</p><dl><dt>Внутри</dt><dd>84 × 59 см (А1)</dd><dt>Снаружи</dt><dd>90 × 65 × 11 см</dd><dt>Вес</dt><dd>примерно ${Math.round(kilo)} кг без самой папки</dd></dl><ul class="lay">${LEV.map(l => l ? `<li><span>${[...l.names].join(', ')}</span><b>${Math.round(l.h)} мм</b><i style="--w:${l.h / 18 * 100}%"></i></li>` : '').reverse().join('')}</ul>`;
  else $('info').innerHTML = `<h2>${cur.name}</h2><p class="k">${cur.trick}</p><dl><dt>Сцена</dt><dd>${cur.scene === '?' ? '' : (window.SITE ? cur.scene.replace(/\d+/g, n => `<a href="../roadmap/#s${n}">${n}</a>`) : cur.scene) + ', '}${cur.time}</dd><dt>Размер</dt><dd>${cur.size}</dd></dl><ol>${cur.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="n">${cur.note}</p>`;
}
function pick(o, auto) {
  cur = o; groups.forEach(({ g }) => scene.remove(g));
  groups = (o === FOLDER ? all.map(({ q }) => q) : o.pieces).map(q => ({ q, g: groupOf(q) })); groups.forEach(({ g }) => scene.add(g));
  zoom = 1; yaw = o === FOLDER ? -.55 : o.yaw ?? -.42; pitch = o === FOLDER ? .32 : o.id === 'sheet' || o.id === 'potato' ? .6 : o.id === 'phone' ? .38 : .2; view = null; aim = null;
  const n = o.states.length - 1; $('s').max = n;
  if (o !== FOLDER) { s = n; man.half = 0; pose(); man.half = Math.max(-bounds.min.x, 60); man.show = bounds.max.z > 1200; }
  s = auto && !calm ? 0 : n; $('s').value = s;
  $('stops').innerHTML = o.states.map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); stops(); info(); pattern();
  [...$('list').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === o.id));
  dirty = true; if (auto) setTimeout(() => cur === o && go(n), 500);
}
const ITEMS = [FOLDER, ...['boot', 'chicken', 'chair', 'vase', 'axe', 'mop', 'shovel', 'easel', 'sun', 'people', 'narrow', 'potato', 'phone', 'sheet'].map(i => P.find(p => p.id === i))];
$('list').innerHTML = ITEMS.map(o => `<button data-id="${o.id}">${o.name}<small>${o === FOLDER ? 'все сцены' : o.scene === '?' ? 'сцена неизвестна' : 'сцена ' + o.scene}</small></button>`).join('');
$('list').onclick = e => { const b = e.target.closest('button'); if (b) { const o = ITEMS.find(x => x.id === b.dataset.id); pick(o, true); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); try { history.replaceState(null, '', '#' + o.id); } catch {} } };
$('stops').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
$('s').oninput = () => { aim = null; s = +$('s').value; stops(); dirty = true; };
$('play').onclick = () => { const n = cur.states.length - 1; if (s >= n) { s = 0; } go(n); dirty = true; };
let grab = null; const gc = $('gl');
gc.onpointerdown = e => { grab = [e.clientX, e.clientY, yaw, pitch]; gc.setPointerCapture(e.pointerId); };
gc.onpointermove = e => { if (!grab) return; yaw = grab[2] - (e.clientX - grab[0]) * .008; pitch = Math.min(1.45, Math.max(.02, grab[3] + (e.clientY - grab[1]) * .006)); dirty = true; };
gc.onpointerup = gc.onpointercancel = () => { grab = null; };
gc.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !e.altKey) return; e.preventDefault(); zoom = Math.min(4, Math.max(.6, zoom * Math.exp(-e.deltaY * .003))); dirty = true; }, { passive: false });
const ro = new ResizeObserver(() => { dirty = true; }); ro.observe($('stage'));
addEventListener('resize', pattern); addEventListener('hashchange', () => { const o = ITEMS.find(x => x.id === location.hash.slice(1)); if (o && o !== cur) pick(o, true); });
pick(ITEMS.find(x => x.id === location.hash.slice(1)) || ITEMS[1], true); if (location.hash === '#smeta') { const go = () => $('smeta').scrollIntoView(); go(); addEventListener('load', go, { once: true }); document.fonts?.ready.then(go); } requestAnimationFrame(loop);
window.JOE = { pick: (id, v) => { const o = ITEMS.find(x => x.id === id); pick(o); aim = null; s = v; view = null; $('s').value = v; stops(); draw(); view = null; draw(); }, ids: ITEMS.map(o => [o.id, o.states.length]) };
}
