/* The folding props: data and fold maths. Used by index.html (3D, patterns) and check.mjs.
   All in mm. A piece is a flat net: panels in flat x,y joined by hinges. One set of numbers gives
   the packed state, the assembled thing, the cutting pattern and the place in the folder.
   Panel: poly, holes, up (index of the parent panel), hinge [[x,y],[x,y]], ang [state0, state1, ...] in degrees,
   pin [x,y] for a turn in the plane, lay = layer number when packed, k = 'cloth' for fabric.
   Piece: t thickness, pack {x,y,r,lev} place in the folder (841 x 594), pose [{p,r}, ...] for states 1, 2, ...
   Flat y goes up when r = [90,0,0]. World: x right, y away from the viewer, z up. */
(function (root) {
const D = Math.PI / 180;
const W = 841, H = 594;                       // the inside of an A1 folder

// ---------- curves
const smooth = (p, n = 6) => {                // open Catmull-Rom line through the points
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  o.push(p[p.length - 1]);
  return o;
};
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const mirrorX = (p, c = 0) => p.map(([x, y]) => [2 * c - x, y]).reverse();
const oval = (cx, cy, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)]);
const V = (x, y0, y1) => [[x, y0], [x, y1]], Z = (y, x0, x1) => [[x0, y], [x1, y]];

// ---------- parts used more than once
const star = (half, n, y0, y1) => Array.from({ length: n }, (_, i) => ({ poly: half, hinge: V(0, y0, y1), ang: [0, 360 / n * i], lay: i }));
const tube = (w, h) => [0, 1, 2, 3].map(i => ({ poly: rect(i * w, 0, i * w + w, h), up: i - 1, hinge: i ? V(i * w, 0, h) : null, ang: [i === 2 ? 180 : 0, 90], lay: i < 2 ? 0 : 1 }));
const stand = (x, y, z, rx = 90, ry = 0, rz = 0) => ({ p: [x, y, z], r: [rx, ry, rz] });

const P = [];
const add = o => P.push(o);

// ---------- boot
{
  const w = 520, f = Math.asin(175 / w) / D, sides = [];
  const toe = [[0, 0], [w, 0], [w, 350], [0, 180]];
  const mid = [[w, 0], [900, 0], ...smooth([[935, 18], [975, 44], [2 * w, 50]], 4), [2 * w, 820], [800, 820], ...smooth([[800, 820], [806, 700], [792, 560], [760, 470]], 5).slice(1), [w, 350]];
  const heel = [[2 * w, 50], [1140, 50], [1165, 0], [3 * w, 0], [3 * w, 820], [2 * w, 820]];
  for (const s of [-1, 1]) {
    const b = sides.length, k = s < 0 ? 0 : 1;
    sides.push({ poly: toe, hinge: V(0, 0, 180), ang: [0, s * 1.5, s * f], lay: k },
      { poly: mid, up: b, hinge: V(w, 0, 350), ang: [180, -s * 1.5, -s * f], lay: 2 + k },
      { poly: heel, up: b + 1, hinge: V(2 * w, 50, 820), ang: [-180, 0, -s * f], lay: 4 + k });
  }
  const x1 = w * Math.cos(f * D), sl = Math.hypot(x1, 170), a1 = Math.atan2(170, x1) / D, a2 = Math.atan2(120, 240) / D, l2 = Math.hypot(240, 120), h = 172;
  add({ id: 'boot', n: '6', name: 'Ботинок Тео', scene: '2', time: 'бал',
    size: '150 × 35 × 82 см', states: ['в папке', 'развернули', 'обулись'],
    how: ['Вынуть пачку, поставить на подошву и растянуть за носок и пятку: гармошка раскрывается в плоский ботинок длиной полтора метра.', 'Нажать на бока: по тем же двум сгибам борта выгибаются наружу, ботинок становится объёмным.', 'Опустить внутрь стельку: она распирает борта и не даёт им сложиться. Язык со шнуровкой положить на подъём и зацепить за борта.'],
    note: 'Сгибы работают в обе стороны, поэтому там не биговка, а петля из ткани или армированного скотча с двух сторон. Три куска по 52 см можно резать отдельно, большой лист не нужен.',
    trick: 'По тем же сгибам, по которым он сложен, он становится объёмным.',
    pieces: [
      { name: 'борта', t: 3, paint: 'boot', panels: sides, pack: { x: 820, y: 0, r: 90, lev: 1 }, pose: [stand(-780, 0, 0), stand(-750, 0, 0)] },
      { name: 'стелька', t: 3, paint: 'sole', delay: [.45, 1], pack: { x: 31, y: 173, r: 0, lev: 2 }, pose: [{ p: [-750, 0, 1150], r: [0, 0, 0] }, { p: [-750, 0, 62], r: [0, 0, 0] }],
        panels: [{ poly: [[0, 0], [x1, -h], [x1, h]], ang: [0], lay: 0 }, { poly: rect(x1, -h, x1 + w, h), up: 0, hinge: V(x1, -h, h), ang: [180, 0], lay: 1 }, { poly: [[x1 + w, -h], [x1 * 2 + w, 0], [x1 + w, h]], up: 1, hinge: V(x1 + w, -h, h), ang: [-180, 0], lay: 2 }] },
      { name: 'язык', t: 3, paint: 'tongue', delay: [.6, 1], pack: { x: 0, y: 175, r: 0, lev: 8 }, pose: [{ p: [-750, 0, 1300], r: [0, -a1, 0] }, { p: [-750, 0, 186], r: [0, -a1, 0] }],
        panels: [{ poly: [[0, -8], [sl, -h], [sl, h], [0, 8]], ang: [0], lay: 0 }, { poly: rect(sl, -h, sl + l2, h), up: 0, hinge: V(sl, -h, h), ang: [180, 0, a1 - a2], lay: 1 },
          { poly: [[sl + l2, -h], [sl + l2 + 200, -h + 14], ...smooth([[sl + l2 + 250, -h + 50], [sl + l2 + 264, 0], [sl + l2 + 250, h - 50]], 5), [sl + l2 + 200, h - 14], [sl + l2, h]], up: 1, hinge: V(sl + l2, -h, h), ang: [-180, 0, a2 - 84], lay: 2 }] },
    ] });
}

// ---------- pillow that becomes a chicken
{
  const L = 213, f = Math.asin(70 / L) / D, y = 400, pan = [];
  const edge = (a, b, c) => smooth(a, 4).concat([]);
  const top = x => y - 34 * Math.sin(Math.PI * x / (3 * L)), bot = x => 34 * Math.sin(Math.PI * x / (3 * L));
  const seg = (a, b) => { const p = []; for (let i = 0; i <= 8; i++) { const x = a + (b - a) * i / 8; p.push([x, bot(x)]); } for (let i = 8; i >= 0; i--) { const x = a + (b - a) * i / 8; p.push([x, top(x)]); } return p; };
  for (const s of [-1, 1]) {
    const b = pan.length, k = s < 0 ? 3 : 0;
    const wing = [[250, 300], [390, 300], ...smooth([[430 - 12, 250], [404, 190], [372, 150], [330, 118], [286, 128], [252, 190], [240, 250]], 4)];
    pan.push({ poly: seg(0, L), hinge: V(0, 20, 380), ang: [0, s * f, s * f], lay: k },
      { poly: seg(L, 2 * L), holes: [wing], up: b, hinge: V(L, bot(L), top(L)), ang: [0, -s * f, -s * f], lay: k },
      { poly: seg(2 * L, 3 * L), up: b + 1, hinge: V(2 * L, bot(L), top(L)), ang: [0, -s * f, -s * f], lay: k },
      { poly: wing, up: b + 1, hinge: Z(300, 250, 390), ang: [0, 0, s * 52], lay: k, paint: 'wing', win: [.45, .85] });
    const lx = s < 0 ? 262 : 338, by = bot(L * 1.5);
    pan.push({ poly: [[lx, by], [lx + 34, by], [lx + 26, by - 118], [lx + 62, by - 150], [lx + 24, by - 143], [lx + 14, by - 164], [lx + 4, by - 143], [lx - 40, by - 150], [lx + 8, by - 118]], up: b + 1, hinge: Z(by, lx, lx + 34), ang: [s * -179, s * -174, 0], lay: s < 0 ? 2 : 1, paint: 'leg', win: [0, .5] });
  }
  const head = [[0, 170], [0, 372], ...smooth([[-70, 362], [-112, 372], [-128, 398], [-146, 372], [-162, 402], [-180, 372], [-200, 390], [-212, 352], [-232, 330]], 3), [-282, 306], [-230, 292], ...smooth([[-226, 270], [-214, 246], [-196, 262], [-176, 262], [-120, 240], [-60, 176]], 4)].map(([x, y]) => [x, y - 42]);
  const tail = [[3 * L, 200], ...smooth([[3 * L + 60, 190], [3 * L + 130, 214], [3 * L + 176, 262]], 4), ...smooth([[3 * L + 128, 282], [3 * L + 184, 330], [3 * L + 118, 330], [3 * L + 150, 392], [3 * L + 70, 352]], 4), [3 * L, 340]].map(([x, y]) => [x, y - 36]);
  pan.push({ poly: head, up: 0, hinge: V(0, 128, 330), ang: [0, f, f], slide: [285, 285, 0], lay: 1, paint: 'head', win: [.2, .7] });
  pan.push({ poly: tail, up: 2, hinge: V(3 * L, 164, 304), ang: [0, -f, -f], slide: [-178, -178, 0], lay: 2, paint: 'tail', win: [.3, .8] });
  add({ id: 'chicken', n: '3, 4', name: 'Подушка → курица', scene: '1 и 4', time: 'комната, рынок',
    size: '64 × 40 × 14 см', states: ['в папке', 'подушка', 'курица'],
    how: ['Сжать конверт с торцов: он раздувается, это подушка первой сцены.', 'На рынке вытянуть из одного торца голову, из другого хвост: они лежали внутри и ходят в прорези, как ящик.', 'Отогнуть крылья и опустить лапы. Обратно так же, и снова подушка.'],
    note: 'Одна вещь вместо двух. Снаружи полоски и перья одной краской, чтобы подушка читалась до превращения.',
    trick: 'Голова, хвост и лапы спрятаны внутри подушки.',
    pieces: [{ name: 'подушка-курица', t: 1.5, paint: 'pillow', panels: pan, pack: { x: 0, y: 0, r: 0, lev: 7 }, pose: [stand(-300, 0, 0), stand(-300, 0, 131)] }] });
}

// ---------- sheet
{
  const pan = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const i = pan.length;
    pan.push({ poly: rect(c * 500, r * 500, c * 500 + 500, r * 500 + 500), up: c ? i - 1 : r ? i - 3 : -1, hinge: c ? V(c * 500, r * 500, r * 500 + 500) : r ? Z(r * 500, 0, 500) : null,
      ang: [c ? (c % 2 ? 180 : -180) : r ? (r % 2 ? 180 : -180) : 0, 0], lay: r * 3 + (r % 2 ? 2 - c : c), win: c ? [.45, 1] : [0, .55] });
  }
  add({ id: 'sheet', n: '2', name: 'Простыня', scene: '1', time: 'комната', size: '150 × 200 см', states: ['в папке', 'расстелили'],
    how: ['Взять за два пришитых уголка и встряхнуть: настоящая ткань раскрывается сама.', 'Складывается втрое по ширине и вчетверо по длине, в квадрат 50 × 50 см.'],
    note: 'Настоящая тонкая ткань, не картон. Рисунок складок можно написать разбавленной акварелью по ткани.', trick: 'Единственная вещь из ткани.',
    pieces: [{ name: 'ткань', t: .4, k: 'cloth', paint: 'cloth', panels: pan, pack: { x: 0, y: 0, r: 0, lev: 9 }, pose: [{ p: [-750, -900, 2], r: [0, 0, 0] }] }] });
}

// ---------- chair
{
  const a = 420, h = 450, x = i => i * a;
  const leg = i => [[x(i), 0], [x(i) + 62, 0], ...smooth([[x(i) + 70, 230], [x(i) + 100, 318], [x(i) + 210, 345], [x(i) + 320, 318], [x(i) + 350, 230]], 4), [x(i) + 358, 0], [x(i) + a, 0], [x(i) + a, h], [x(i), h]];
  const T = [0, 1, 2, 3].map(i => ({ poly: leg(i), up: i - 1, hinge: i ? V(x(i), 0, h) : null, ang: [i === 2 ? 180 : 0, 90, 90], lay: i < 2 ? 0 : 2 }));
  const back = [[x(2), h], [x(3), h], [x(3), h + 330], ...smooth([[x(3) - 14, h + 390], [x(3) - 90, h + 428], [x(2) + 210, h + 440], [x(2) + 90, h + 428], [x(2) + 14, h + 390]], 4), [x(2), h + 330]];
  const slot = c => { const p = oval(x(2) + c, h + 215, 42, 130, 28); return p; };
  T.push({ poly: rect(4, h, a - 4, h + a - 6), up: 0, hinge: Z(h, 4, a - 4), ang: [-179.5, -176, -90], lay: 1, win: [.45, 1], paint: 'seat' },
    { poly: back, holes: [slot(100), slot(210), slot(320)], up: 2, hinge: Z(h, x(2), x(3)), ang: [180, 178, 0], lay: 3, win: [0, .5], paint: 'back' });
  add({ id: 'chair', n: '7', name: 'Стул', scene: '3', time: 'квартира', size: '42 × 42 × 89 см', states: ['в папке', 'коробка', 'стул'],
    how: ['Поставить пачку на ножки и толкнуть угол: плоский рукав сам раскрывается в квадрат.', 'Поднять спинку.', 'Опустить сиденье внутрь: оно запирает квадрат, и стул больше не складывается.'],
    note: 'В таком виде это декорация, на него не садятся. Если актриса должна сесть, нужен стул из фанеры 9 мм с металлическими петлями и отдельная проверка под весом.', trick: 'Сиденье работает замком.',
    pieces: [{ name: 'стул', t: 3, paint: 'chair', panels: T, pack: { x: 0, y: 0, r: 0, lev: 3 }, pose: [stand(-210, -210, 0), stand(-210, -210, 0)] }] });
}

// ---------- vase and flowers
{
  const prof = smooth([[62, 0], [98, 40], [126, 110], [112, 185], [62, 245], [46, 285], [74, 340]], 5).map(p => p.map(v => v * .92));
  const half = [[0, 0], ...prof, [0, 313]];
  const stems = [[-38, 330, 'r'], [-18, 400, 'y'], [2, 440, 'b'], [21, 385, 'r'], [40, 320, 'y']], fan = [];
  stems.forEach(([a, l, c], i) => {
    const R = 50, petals = Array.from({ length: 40 }, (_, k) => { const q = k / 40 * 2 * Math.PI, r = R * (.78 + .22 * Math.cos(6 * q)); return [r * Math.cos(q), l - R + r * Math.sin(q)]; });
    const pin = { pin: [0, 0], ang: [i % 2 ? 1.5 : -1.5, a], lay: i };
    fan.push({ poly: [[-6, -60], [6, -60], [5, l - 2 * R + 8], [-5, l - 2 * R + 8]], ...pin, paint: 'stem' }, { poly: petals, ...pin, paint: 'fl' + c },
      { poly: [[3, l * .3], ...smooth([[26, l * .38], [44, l * .5], [40, l * .56], [18, l * .46]], 4), [3, l * .4]], ...pin, paint: 'stem' });
  });
  add({ id: 'vase', n: '8, 9', name: 'Ваза с цветами', scene: '3', time: 'квартира', size: 'ваза 23 × 31 см, с цветами 70 см', states: ['в папке', 'раскрыли', 'букет в вазе'],
    how: ['Взять книжку за первую и последнюю страницу и сомкнуть их по кругу: восемь половинок дают круглую вазу. Держит магнит.', 'Букет раскрыть, как веер: пять стеблей на одной заклёпке.', 'Опустить букет в вазу.'],
    note: 'Одно движение на вазу и одно на букет.', trick: 'Ваза складывается, как книга, букет, как веер.',
    pieces: [{ name: 'ваза', t: 1.5, paint: 'vase', panels: star(half, 8, 0, 313), pack: { x: 524, y: 124, r: -90, lev: 8 }, pose: [stand(-250, 0, 0), stand(0, 0, 0)] },
      { name: 'букет', t: 1.5, paint: 'fan', panels: fan, delay: [.4, 1], pack: { x: 65, y: 522, r: -90, lev: 3 }, L: 7, pose: [stand(230, 0, 90), stand(0, -4, 265)] }] });
}

// ---------- one handle, three heads
const half = (id, x, y, lev, pose, z = 0) => ({ name: 'половина черенка', id, t: 3, paint: 'wood', panels: tube(34, 700), pack: { x, y, r: -90, lev, z }, pose });
const sleeve = pose => ({ name: 'муфта', id: 'sleeve', t: 3, paint: 'sleeve', panels: tube(39, 200), pack: { x: 560, y: 535, r: -90, lev: 3 }, pose, delay: [.5, 1] });
const hA = pose => half('hA', 0, 592, 1, pose), hB = pose => half('hB', 0, 592, 1, pose, 6);
{
  // a household wood axe from the market stall: flat silhouette, a card sleeve over the handle
  const k = ([x, y]) => [x < -26 ? -26 + (x + 26) * .63 : x, y];
  const body = [[-26, 0], [58, 0], [58, -118], ...smooth([[-22, -120], [-70, -130], [-124, -152], [-176, -196]], 5), ...smooth([[-176, -196], [-198, -110], [-202, -40], [-184, 34]], 5).slice(1), ...smooth([[-184, 34], [-120, 6], [-60, 0]], 4).slice(1)].map(k);
  const flip = p => p.map(([x, y]) => [x, 38 - y]).reverse();
  const cap = [{ poly: body, ang: [0], lay: 0 }, { poly: rect(-26, 0, 58, 38), up: 0, hinge: Z(0, -26, 58), ang: [0, 0, -90], lay: 0 }, { poly: flip(body), up: 1, hinge: Z(38, -26, 58), ang: [-180, -120, -90], lay: 1 }];
  add({ id: 'axe', n: '5', name: 'Топор', scene: '4', time: 'рынок', size: '73 × 20 см', states: ['в папке', 'детали', 'топор'],
    how: ['Сдавить полоску по рёбрам: она становится квадратным черенком.', 'Надеть сверху голову, согнутую пополам.'],
    note: 'Хозяйственный топор из лавки, чистый силуэт из картона. Черенок тот же, что у швабры и лопаты.', trick: 'Один черенок на три вещи.',
    pieces: [hA([stand(60, -17, 0), stand(-17, -17, 0)]), { name: 'голова', t: 1.5, paint: 'axe', panels: cap, delay: [.3, 1], pack: { x: 780, y: 230, r: 0, lev: 7 }, pose: [stand(-140, -20, 300), stand(-20, -20, 700)] }] });

  const comb = s => { const p = [[0, 0], [380, 0]]; for (let i = 19; i >= 0; i--) { const x = i * 19; p.push([x + 19, -190 - 12 * Math.sin(i * 2.3)], [x + 11, -195 - 10 * Math.sin(i * 1.7)], [x + 10, -78], [x + 9, -78]); } p.push([0, -190]); return p; };
  const mop = [{ poly: comb(), ang: [0], lay: 0 }, { poly: rect(0, 0, 380, 34), holes: [], up: 0, hinge: Z(0, 0, 380), ang: [0, 0, -78], lay: 0 }, { poly: comb().map(([x, y]) => [x, 34 - y]).reverse(), up: 1, hinge: Z(34, 0, 380), ang: [-180, -150, -78], lay: 1 }];
  add({ id: 'mop', n: '15', name: 'Швабра', scene: '8', time: 'пансион', size: '157 × 38 см', states: ['в папке', 'детали', 'швабра'],
    how: ['Сдавить обе полоски в черенки, поставить один на другой, надвинуть муфту на стык.', 'Насадить голову: она согнута пополам, бахрома из надрезанной бумаги или ткани.'],
    note: 'Тот же черенок, что у топора и лопаты, плюс вторая половина.', trick: 'Меняется только голова.',
    pieces: [hA([stand(150, -17, 0), stand(-17, -17, 170)]), hB([stand(270, -17, 0), stand(-17, -17, 870)]), sleeve([stand(400, -20, 0), stand(-19.5, -19.5, 770)]),
      { name: 'голова', t: 1.5, paint: 'mop', panels: mop, delay: [.3, 1], pack: { x: 0, y: 558, r: 0, lev: 2 }, pose: [stand(-330, -17, 214), stand(-190, -20, 206)] }] });

  const c = 55, e = 118, y1 = 300;
  const L3 = [{ poly: [[-c, 0 + 26], ...smooth([[-c, 26], [-20, 5], [0, 0], [20, 5], [c, 26]], 4).slice(1, -1), [c, 26], [c, y1], [-c, y1]], ang: [0], lay: 0 },
    { poly: [[-c, 26], [-c, y1], [-e, y1 - 16], [-e, 110]], up: 0, hinge: V(-c, 26, y1), ang: [0, 0, 28], lay: 0 }, { poly: [[c, 26], [e, 110], [e, y1 - 16], [c, y1]], up: 0, hinge: V(c, 26, y1), ang: [0, 0, -28], lay: 0 }];
  add({ id: 'shovel', n: '17', name: 'Лопата', scene: '11', time: 'могила', size: '162 × 24 см', states: ['в папке', 'детали', 'лопата'],
    how: ['Черенок собрать так же, как у швабры.', 'Полотно согнуть по двум линиям и продеть черенок в две прорези.'],
    note: 'Полотно лежит в один слой.', trick: 'Два сгиба делают из листа совок.',
    pieces: [hA([stand(150, -17, 0), stand(-17, 6, 220)]), hB([stand(270, -17, 0), stand(-17, 6, 920)]), sleeve([stand(400, -20, 0), stand(-19.5, 3.5, 820)]),
      { name: 'полотно', t: 3, paint: 'shovel', panels: L3, delay: [.2, .8], pack: { x: 650, y: 20, r: 0, lev: 2 }, pose: [stand(-200, 0, 0), stand(0, 0, 0)] }] });
}

// ---------- canvas, frame, easel, sunflowers
const FR = { w: 820, h: 580, b: 66 };
const frame = pose => ({ name: 'рама', id: 'frame', t: 3, paint: 'gold', back: 'gold', panels: [{ poly: rect(0, 0, FR.w, FR.h), holes: [rect(FR.b, FR.b, FR.w - FR.b, FR.h - FR.b)], ang: [0], lay: 0 }], pack: { x: 10, y: 7, r: 0, lev: 5 }, pose });
const canvas = pose => ({ name: 'холст', id: 'canvas', t: 3, paint: 'white', back: 'sun', panels: [{ poly: rect(FR.b + 2, FR.b + 2, FR.w - FR.b - 2, FR.h - FR.b - 2), ang: [0], lay: 0 }], pack: { x: 10, y: 7, r: 0, lev: 5 }, pose });
{
  const legP = () => [{ poly: rect(-34, 0, 34, 780), ang: [0], lay: 0 }, { poly: [[-34, 780], [34, 780], [34, 1530], [20, 1560], [-20, 1560], [-34, 1530]], up: 0, hinge: Z(780, -34, 34), ang: [180, 0, 0], lay: 1 }];
  const leg = (i, pose) => ({ name: 'нога', t: 4, paint: 'wood', panels: legP(), pack: { x: 0, y: 332 + i * 71, r: -90, lev: 6 }, pose });
  add({ id: 'easel', n: '10, 11, 12', name: 'Мольберт, холст, рама', scene: '9', time: 'кухня', size: 'высота 154 см, холст 68 × 44 см', states: ['в папке', 'мольберт', 'холст в раме'],
    how: ['Разогнуть три ноги, каждая сложена пополам. Кольцо надвинуть на сгиб, и нога прямая.', 'Верх трёх ног продеть на одну шпильку, развести треногой, повесить полочку на два крючка.', 'Холст вставить в раму, повернуть четыре картонные вертушки сзади, поставить на полочку.'],
    note: 'Ноги и полочка из фанеры 4 мм, картон здесь согнётся. Холст лежит в проёме рамы и толщины не добавляет.', trick: 'Холст вырезан из середины рамы.',
    pieces: [leg(0, [stand(-300, -150, 0, 82, 10)]), leg(1, [stand(300, -150, 0, 82, -10)]), leg(2, [stand(0, 590, 0, 109.5, 0)]),
      { name: 'полочка', t: 4, paint: 'wood', panels: [{ poly: rect(0, 0, 640, 66), ang: [0], lay: 0 }], pack: { x: 100, y: 512, r: 0, lev: 6 }, pose: [stand(-320, -92, 520)] },
      { ...frame([stand(-410, -620, 0), stand(-410, -92, 588, 82)]), delay: [.05, 1] }, { ...canvas([stand(-410, -616, 0), stand(-410, -88, 588, 82)]), delay: [.05, 1] }] });
  add({ id: 'sun', n: '18', name: 'Подсолнухи', scene: '12', time: 'ближе к концу', size: '82 × 58 см', states: ['в папке', 'белый холст', 'подсолнухи'],
    how: ['Взять раму с белым холстом из девятой сцены.', 'Повернуть её обратной стороной: там подсолнухи.'],
    note: 'Это моя идея: одна доска на две сцены. Если картины нужны рядом, холст будет второй, это ещё 3 мм в папке.', trick: 'Обратная сторона того же холста.',
    pieces: [frame([stand(-410, 0, 0), stand(410, 0, 0, 90, 0, 180)]), canvas([stand(-410, 2, 0), stand(410, -2, 0, 90, 0, 180)])] });
}

// ---------- narrow frame
{
  const u = [[0, 0], [286, 0], [286, 820], [236, 820], [236, 50], [50, 50], [50, 820], [0, 820]];
  add({ id: 'narrow', n: '16', name: 'Узкая рама', scene: '?', time: 'сцена не выбрана', size: '164 × 29 см', states: ['в папке', 'развернули'],
    how: ['Разогнуть пополам.', 'Надвинуть два зажима на стыки, рама прямая.'],
    note: 'В рост человека: в неё можно встать, как в портрет или в зеркало.', trick: 'Просто пополам.',
    pieces: [{ name: 'рама', t: 3, paint: 'gold', pack: { x: 10, y: 291, r: -90, lev: 6 }, pose: [stand(-143, 0, 0)],
      panels: [{ poly: u, ang: [0], lay: 0 }, { poly: u.map(([x, y]) => [x, 1640 - y]).reverse(), up: 0, hinge: Z(820, 0, 286), ang: [180, 0], lay: 1 }] }] });
}

// ---------- visitors
{
  const w = 470, H2 = 815, pan = [];
  const F = [ // right and left outlines of the lower half (y 0..815) and of the upper half
    { lo: [[[470, 0], [470, 70], [330, 90], [336, 420], [400, 620], [470, 700], [470, 790], [440, 815]], [[30, 815], [0, 790], [0, 700], [70, 600], [120, 420], [130, 90], [0, 70], [0, 0]]],
      up: [[440, 815], [410, 1000], [396, 1200], [360, 1330], [280, 1372], [276, 1410], [308, 1450], [318, 1520], [296, 1590], [238, 1625], [178, 1600], [156, 1530], [166, 1452], [196, 1410], [190, 1370], [110, 1330], [76, 1200], [60, 1000], [30, 815]] },
    { lo: [[[470, 0], [470, 60], [440, 80], [420, 300], [392, 560], [440, 690], [470, 715], [470, 785], [410, 815]], [[70, 815], [0, 785], [0, 715], [44, 680], [90, 560], [60, 300], [34, 80], [0, 60], [0, 0]]],
      up: [[410, 815], [372, 960], [352, 1080], [372, 1230], [330, 1310], [262, 1336], [260, 1370], [288, 1410], [292, 1470], [272, 1520], [292, 1560], [262, 1600], [214, 1598], [190, 1560], [204, 1522], [180, 1470], [186, 1408], [214, 1370], [210, 1336], [140, 1308], [100, 1230], [122, 1080], [104, 960], [70, 815]] },
    { lo: [[[470, 0], [470, 70], [352, 90], [350, 420], [390, 640], [470, 720], [470, 790], [430, 815]], [[50, 815], [0, 790], [0, 720], [84, 620], [104, 420], [120, 90], [0, 70], [0, 0]]],
      up: [[430, 815], [432, 1000], [418, 1190], [372, 1300], [296, 1340], [290, 1376], [322, 1420], [326, 1480], [380, 1500], [320, 1520], [298, 1586], [230, 1596], [176, 1560], [164, 1512], [110, 1494], [168, 1476], [176, 1418], [204, 1376], [198, 1340], [118, 1300], [78, 1190], [62, 1000], [50, 815]] }];
  F.forEach((f, k) => {
    const X = p => p.map(([x, y]) => [x + k * w, y]), s = k % 2 ? -1 : 1, b = pan.length;
    const [r, l] = f.lo;
    pan.push({ poly: X([[0, 0], ...r.slice(0, 3), ...smooth(r.slice(2, -2), 4).slice(1), ...r.slice(-2), ...l.slice(0, 2), ...smooth(l.slice(2, -2), 4), ...l.slice(-2, -1)]), up: k ? b - 2 : -1, hinge: k ? V(k * w, 0, 70) : null, ang: [k ? s * 180 : 0, k ? s * 172 : 0, k ? s * 76 : 38], lay: k });
    if (!k) pan[b].hinge = V(0, 0, 70);
    pan.push({ poly: X(smooth(f.up, 4)), up: b, hinge: Z(H2, k * w + 80, k * w + 400), ang: [s * 180, 0, 0], lay: 5 - k });
  });
  add({ id: 'people', n: '13', name: 'Силуэты посетителей', scene: '7', time: 'первая выставка', size: 'три фигуры, 163 см', states: ['в папке', 'подняли', 'гармошка'],
    how: ['Поставить пачку на пол и поднять верх: все три фигуры разгибаются в поясе разом.', 'Потянуть за край: они расходятся гармошкой, держась за руки, и стоят сами.'],
    note: 'В проекции посетители уже ходят. Картонные нужны, если актриса должна пройти между ними. Гармошку можно сделать на 5–6 фигур, каждая добавляет 6 мм.', trick: 'Бумажные человечки в рост человека.',
    pieces: [{ name: 'гармошка', t: 3, paint: 'ghost', panels: pan, pack: { x: 826, y: 2, r: 90, lev: 4 }, pose: [stand(-235, 0, 0), stand(-560, 0, 0)] }] });
}

// ---------- potatoes
{
  const R = [[58, 40], [50, 44], [62, 46], [54, 38], [48, 42]], at = [[-190, -60, 20], [-40, 60, 100], [70, -90, 160], [190, 30, 65], [10, -230, 130]];
  add({ id: 'potato', n: '14', name: 'Картошка', scene: '8', time: 'пансион', size: '5 штук по 9–12 см', states: ['в папке', 'на столе'],
    how: ['Сомкнуть крайние страницы: шесть половинок дают круглую картофелину, магнит держит.', 'Пять штук сидят на одном шнурке: потянуть за конец, и раскрываются все сразу.'],
    note: 'Тот же приём, что у вазы. Если картошку надо чистить или бросать, проще взять настоящую.', trick: 'Пять штук на одном шнурке.',
    pieces: R.map(([a, b], i) => {
      const prof = Array.from({ length: 13 }, (_, k) => { const q = -Math.PI / 2 + k / 12 * Math.PI; return [b * Math.cos(q) * (1 + .07 * Math.sin(q * 3 + i)), a * Math.sin(q)]; });
      return { name: 'картофелина', t: 1.5, paint: 'potato', panels: star([...prof], 6, -a, a), pack: { x: 545 + i * 58, y: 215, r: 0, lev: 8 }, pose: [{ p: [at[i][0], at[i][1], b - 2], r: [0, 0, at[i][2]] }] };
    }) });
}

// ---------- fold maths: 4x4 matrices, row by row
const mul = (a, b) => { const o = new Array(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[r * 4 + c] += a[r * 4 + k] * b[k * 4 + c]; return o; };
const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];
const rot = (ax, ay, az, d) => { const c = Math.cos(d * D), s = Math.sin(d * D), t = 1 - c; return [t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay, 0, t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax, 0, t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c, 0, 0, 0, 0, 1]; };
const ease = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
const at = (list, s, win) => {                                  // value of a list of states at s
  const i = Math.min(Math.floor(s), 9), f = s - i, a = list[Math.min(i, list.length - 1)], b = list[Math.min(i + 1, list.length - 1)];
  const w = win || [0, 1]; return a + (b - a) * ease((f - w[0]) / (w[1] - w[0]));
};
const quat = ([x, y, z]) => { const [a, b, c] = [x, y, z].map(v => v * D / 2), [sx, sy, sz] = [a, b, c].map(Math.sin), [cx, cy, cz] = [a, b, c].map(Math.cos);   // Rz Ry Rx
  return [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz - sx * sy * cz, cx * cy * cz + sx * sy * sz]; };
const slerp = (a, b, t) => { let d = a.reduce((s, v, i) => s + v * b[i], 0); if (d < 0) { b = b.map(v => -v); d = -d; } if (d > .9995) { const q = a.map((v, i) => v + (b[i] - v) * t), l = Math.hypot(...q); return q.map(v => v / l); } const o = Math.acos(d), s = Math.sin(o); return a.map((v, i) => (Math.sin((1 - t) * o) * v + Math.sin(t * o) * b[i]) / s); };
const fromQ = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 0, 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 0, 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1];

/* Matrices of all panels of a piece at state s. lift: height of the packed piece above the floor. centre: packed place seen from the folder's middle. */
function solve(piece, s, lift = 0) {
  const poses = [{ p: [piece.pack.x - W / 2, piece.pack.y - H / 2, lift], r: [0, 0, piece.pack.r] }, ...piece.pose];
  const last = poses.length - 1, i = Math.min(Math.floor(s), last), a = poses[i], b = poses[Math.min(i + 1, last)];
  const w = (piece.delay && i > 0) ? piece.delay : [0, 1], e = ease((s - i - w[0]) / (w[1] - w[0]));
  const up = i === 0 && last ? 260 * Math.sin(Math.PI * e) : 0;
  const M = mul(T(...a.p.map((v, k) => v + (b.p[k] - v) * e + (k === 2 ? up : 0))), fromQ(slerp(quat(a.r), quat(b.r), e)));
  const out = [], pk = 1 - ease(s * 1.4);
  piece.panels.forEach(q => {
    let m = q.up >= 0 && q.up !== undefined && q.up !== null && q.up > -1 ? out[q.up] : M;
    const v = at(q.ang, s, s >= 1 || piece.k ? q.win : null);
    if (q.pin) m = mul(m, mul(T(q.pin[0], q.pin[1], 0), mul(rot(0, 0, 1, v), T(-q.pin[0], -q.pin[1], 0))));
    else if (q.hinge && v) { const [[x, y], [x2, y2]] = q.hinge, l = Math.hypot(x2 - x, y2 - y); m = mul(m, mul(T(x, y, 0), mul(rot((x2 - x) / l, (y2 - y) / l, 0, v), T(-x, -y, 0)))); }
    if (q.slide) m = mul(m, T(at(q.slide, s, q.win), 0, 0));
    out.push(m);
  });
  return out.map((m, k) => { const n = m.slice(); n[11] += piece.panels[k].lay * piece.t * pk + piece.panels[k].lay * .02; return n; });
}
const apply = (m, [x, y]) => [m[0] * x + m[1] * y + m[3], m[4] * x + m[5] * y + m[7], m[8] * x + m[9] * y + m[11]];
const layers = p => p.L || Math.max(...p.panels.map(q => q.lay)) + 1;

root.JOE_PROPS = { smooth, P, W, H, solve, apply, layers, rect };
})(typeof window === 'undefined' ? globalThis : window);
