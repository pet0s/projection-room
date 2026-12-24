{
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---------- words
const T = {
  ru: {
    title: 'Комната', bare: 'Только комната', unbare: 'Показать панели', hint: 'Тяните, чтобы смотреть. WASD — идти.', hintTouch: 'Ведите пальцем, чтобы смотреть.', hintOrbit: 'Тяните, чтобы вращать. Колесо — ближе и дальше.', hintOrbitTouch: 'Ведите пальцем, чтобы вращать. Двумя — ближе и дальше.', pad: 'Идти',
    paper: { raw: 'Бумага: белая', low: 'Бумага: приглушённая', tea: 'Бумага: чайная' }, paperT: 'Нажать, чтобы сменить бумагу',
    ok: 'Понятно', loop: 'По кругу', sound: 'Звук', more: 'Настройки', play: 'Пуск', pause: 'Пауза', time: 'Время', modeFlat: 'Одна картинка', modeReady: 'Готовые экраны',
    source: 'Картинка', tab: { new: 'Новые', anim: 'Первые тесты', video: 'Видео', pic: 'Картины' }, own: 'Открыть свой файл', point: 'Точка зрителя', left: 'Стены без картинки', files: 'Файлы по экранам',
    filesHelp: 'По одному файлу на экран. Экран узнаём по имени: FRONT, FRONT_LEFT, CR1…', openMany: 'Открыть файлы', fromCut: 'Взять текущий кадр',
    showH: 'Показывать', cutH: 'Нарезка', cut: 'Нарезать этот кадр', cmdHelp: 'Весь ролик режет dah.py на компьютере, с этими же настройками:', copy: 'Скопировать команду', copied: 'Скопировано', copyFail: 'Выделите и скопируйте вручную',
    slices: 'Нарезанный кадр', zip: 'Сохранить всё (ZIP)', save: 'Сохранить', close: 'Закрыть', drop: 'Отпустите файлы здесь',
    noSave: 'Здесь браузер не даёт сохранять файлы. Правый клик или долгое нажатие на картинке → «Сохранить изображение».', saveFail: 'Не сохранилось. Попробуйте ещё раз.',
    sliceNote: 'Точные размеры экранов. Линия — настоящий край экрана со срезанными углами.',
    v: { start: 'Общий вид', seat: 'С места', stage: 'Со сцены', eye: 'Из точки зрителя', top: 'Сверху', outside: 'Снаружи', back: 'Из-за сцены' },
    s: { x: 'Вбок', y: 'Высота', z: 'От сцены', fov: 'Угол, °', horizon: 'Горизонт', shift: 'Сдвиг' },
    p: { scene: 'Для этой сцены', start: 'Общая', std: 'Обычная', room: 'Комната', show: 'Выставка' },
    sh: { gaps: 'Где нет картинки', rays: 'Точка зрителя и лучи', names: 'Имена экранов', cuts: 'Срезанные углы', person: 'Человек на сцене' },
    height: h => `${String(h).replace('.', ',')} м`, scene: n => `сцена ${n}`,
    total: p => ['Без картинки: ', `${p}%`, ' площади стен'], empty: p => `без картинки ${p}%`, loading: p => `Загружаю ролик, ${p}%`, reading: 'Открываю файл…', cutting: n => `Режу: ${n}`,
    pick: 'экран не выбран', remove: 'Убрать', missing: a => `Пустые экраны: ${a}`, all: 'Файлы есть для всех восьми стен.', size: (a, b) => `${a}, у экрана ${b}`, noFile: 'нет файла',
    floor: 'Пол не используем: картинка идёт только на стены.', ownFile: (n, w, h) => `${n}, ${w} × ${h}`, shrunk: (a, b) => `. Для показа уменьшено с ${a} до ${b} точек в ширину`,
    codecT: 'Браузер не читает это видео', codec: (n, c) => `${n}: ${c ? `кодек ${c}` : 'кодек не поддерживается'}. Сделайте копию в MP4 (H.264) и откройте её:`,
    imageT: 'Не получилось открыть картинку', image: n => `${n}. Подойдут PNG, JPG и WebP. TIFF и PSD сохраните как PNG.`, typeT: 'Это не картинка и не видео',
    netT: 'Ролик не загрузился', net: 'Показан стоп-кадр. Проверьте интернет и выберите ролик ещё раз.', glT: 'Нет трёхмерной графики', gl: 'Этот браузер не запустил WebGL 2. Откройте страницу в свежем Chrome, Safari или Firefox.',
  },
  en: {
    title: 'The room', bare: 'Room only', unbare: 'Show panels', hint: 'Drag to look. WASD to walk.', hintTouch: 'Drag to look.', hintOrbit: 'Drag to turn. Wheel to zoom.', hintOrbitTouch: 'Drag to turn. Pinch to zoom.', pad: 'Walk',
    paper: { raw: 'Paper: white', low: 'Paper: soft white', tea: 'Paper: tea' }, paperT: 'Click to change the paper',
    ok: 'OK', loop: 'Loop', sound: 'Sound', more: 'Settings', play: 'Play', pause: 'Pause', time: 'Time', modeFlat: 'One picture', modeReady: 'Ready screens',
    source: 'Picture', tab: { new: 'New', anim: 'First tests', video: 'Videos', pic: 'Paintings' }, own: 'Open your file', point: 'Viewer’s point', left: 'Walls without picture', files: 'Files by screen',
    filesHelp: 'One file per screen. The screen is read from the name: FRONT, FRONT_LEFT, CR1…', openMany: 'Open files', fromCut: 'Use the current frame',
    showH: 'Show', cutH: 'Cutting', cut: 'Cut this frame', cmdHelp: 'dah.py cuts the whole clip on the computer with the same settings:', copy: 'Copy the command', copied: 'Copied', copyFail: 'Select it and copy by hand',
    slices: 'The frame, cut', zip: 'Save all (ZIP)', save: 'Save', close: 'Close', drop: 'Drop the files here',
    noSave: 'This browser view cannot save files. Right-click or long-press a picture and choose “Save image”.', saveFail: 'Not saved. Please try again.',
    sliceNote: 'Exact screen sizes. The line is the real edge of the screen, with its cut corners.',
    v: { start: 'Overview', seat: 'From a seat', stage: 'From the stage', eye: 'From the viewer’s point', top: 'Top', outside: 'Outside', back: 'Behind the stage' },
    s: { x: 'Sideways', y: 'Height', z: 'From stage', fov: 'Angle, °', horizon: 'Horizon', shift: 'Shift' },
    p: { scene: 'For this scene', start: 'Wide', std: 'Standard', room: 'Room', show: 'Exhibition' },
    sh: { gaps: 'Where picture is missing', rays: 'Viewer’s point and rays', names: 'Screen names', cuts: 'Cut corners', person: 'Person on stage' },
    height: h => `${h} m`, scene: n => `scene ${n}`,
    total: p => ['Without picture: ', `${p}%`, ' of the wall area'], empty: p => `${p}% without picture`, loading: p => `Loading the clip, ${p}%`, reading: 'Opening the file…', cutting: n => `Cutting: ${n}`,
    pick: 'no screen chosen', remove: 'Remove', missing: a => `Empty screens: ${a}`, all: 'All eight walls have a file.', size: (a, b) => `${a}, the screen is ${b}`, noFile: 'no file',
    floor: 'The floor is not used: only the walls carry picture.', ownFile: (n, w, h) => `${n}, ${w} × ${h}`, shrunk: (a, b) => `. Reduced for viewing from ${a} to ${b} px wide`,
    codecT: 'The browser cannot read this video', codec: (n, c) => `${n}: ${c ? `${c} codec` : 'codec not supported'}. Make an MP4 (H.264) copy and open that:`,
    imageT: 'The picture did not open', image: n => `${n}. PNG, JPG and WebP work. Save a TIFF or PSD as PNG first.`, typeT: 'This is not a picture or a video',
    netT: 'The clip did not load', net: 'A still is shown instead. Check the connection and pick the clip again.', glT: 'No 3D graphics', gl: 'This browser did not start WebGL 2. Open the page in a recent Chrome, Safari or Firefox.',
  },
};
let lang = 'ru', t = T.ru;

// what the site shows: file, scene, tab, name in both languages, the original file for the command. A missing file is left out of the list.
const CLIPS = [
  ['m3_guests', 3, 'new', 'Гости в квартире, чёрные', 'Guests in the apartment, black'],
  ['v1_room_to_ball', 1, 'new', 'Кровать, пальто, окно уходят, бал', 'Bed, coat, window go, the ball'],
  ['v2_guests', 2, 'new', 'Гости танцуют, цветные', 'The guests dance, in colour'],
  ['v2_theo_in', 2, 'new', 'Тео разбивает окно и входит', 'Theo breaks the window and comes in'],
  ['v2_theo_dance', 2, 'new', 'Тео танцует, спокойно', 'Theo dances, gently'],
  ['v2_theo_out', 2, 'new', 'Тео тянет руку и уходит в окно', 'Theo reaches out and leaves by the window'],
  ['m3_drawing', 3, 'new', 'Квартира рисуется', 'The apartment is drawn'],
  ['v3_doors', 3, 'new', 'Двери открываются', 'The doors open'],
  ['m3_clouds', 3, 'new', 'Облака, пустая квартира', 'Clouds, empty apartment'],
  ['m3_furniture_words', 3, 'new', 'Мебель 1: из надписей', 'Furniture 1: out of words'],
  ['m3_furniture_hand', 3, 'new', 'Мебель 2: рука Тео', "Furniture 2: Theo's hand"],
  ['m3_furniture_fall', 3, 'new', 'Мебель 3: падает на места', 'Furniture 3: falls into place'],
  ['m3_clouds_furnished', 3, 'new', 'Облака, с мебелью', 'Clouds, furnished'],
  ['m3_plants_in', 3, 'new', 'Вырастают растения', 'Plants grow'],
  ['m3_clouds_plants', 3, 'new', 'Облака и растения', 'Clouds and plants'],
  ['v3_theo_door', 3, 'new', 'Дверь Тео захлопывается', "Theo's door slams"],
  ['v3_theo_open', 3, 'new', 'Дверь Тео открывается', "Theo's door opens"],
  ['v3_guests_in', 3, 'new', 'Гости входят в квартиру', 'The guests come in'],
  ['m3_smokers', 3, 'new', 'Художники курят', 'The painters smoke'],
  ['m3_smokers_gone', 3, 'new', 'Исчезают, как дым', 'Gone like smoke'],
  ['m3_smoke_ceiling', 3, 'new', 'Дым под потолком', 'Smoke under the ceiling'],
  ['m4_leaving', 4, 'new', 'Гости уходят, чёрные', 'The guests leave, black'],
  ['v4_door_dark_market', 4, 'new', 'Дверь, темнота, лавки рынка', 'Door, dark, market stalls'],
  ['v5_paintings', 5, 'new', 'Картины по одной, в одном темпе', 'Paintings one by one, at one pace'],
  ['v5_collapse', 5, 'new', 'Квартира складывается в пустоту', 'The apartment folds into emptiness'],
  ['m6_winter_in', 6, 'new', 'Зимняя квартира появляется', 'The winter apartment appears'],
  ['m6_winter', 6, 'new', 'Снег', 'Snow'],
  ['v6_sower', 6, 'new', '«Сеятель» проступает', 'The Sower soaks in'],
  ['v6_sower_loop', 6, 'new', '«Сеятель», петля', 'The Sower, loop'],
  ['v6_theo', 6, 'new', 'Портрет Тео проступает рядом', "Theo's portrait soaks in beside it"],
  ['v6_theo_loop', 6, 'new', 'Две картины, петля', 'Two paintings, loop'],
  ['m7_hall_in', 7, 'new', 'Появляется зал', 'The hall appears'],
  ['m7_enter', 7, 'new', 'Посетители заходят', 'Visitors come in'],
  ['m7_visit', 7, 'new', 'Посетители ходят', 'Visitors stroll'],
  ['v7_groups', 7, 'new', 'Три группы подряд', 'Three groups in a row'],
  ['m7_group_1_in', 7, 'new', 'Группа 1: подходит', 'Group 1: walks up'],
  ['m7_group_1_look', 7, 'new', 'Группа 1: стоит', 'Group 1: looks'],
  ['v7_1_to_2', 7, 'new', 'Группа 1 тает, 2 появляется', 'Group 1 fades, 2 appears'],
  ['m7_group_2_look', 7, 'new', 'Группа 2: стоит', 'Group 2: looks'],
  ['v7_2_to_3', 7, 'new', 'Группа 2 тает, 3 появляется', 'Group 2 fades, 3 appears'],
  ['m7_group_3_look', 7, 'new', 'Группа 3: стоит', 'Group 3: looks'],
  ['m7_group_3_gone', 7, 'new', 'Группа 3: испаряется', 'Group 3: evaporates'],
  ['v8_kitchen_night', 8, 'new', 'Кухня ночью, свечи', 'Kitchen at night, candles'],
  ['v9_exhibition_grows', 9, 'new', 'Большая выставка растёт из окошка', 'The large exhibition grows out of the window'],
  ['v9_vision_fades', 9, 'new', 'Видение гаснет', 'The vision fades'],
  ['m10_hall_dull', 10, 'new', 'Серый зал', 'The grey hall'],
  ['v10_unpack', 10, 'new', 'Выставку распаковывают', 'The exhibition is unpacked'],
  ['m10_open', 10, 'new', 'Открытие: выходят из двери', 'Opening: they come through the door'],
  ['m10_visit', 10, 'new', 'Открытие: ходят', 'Opening: they stroll'],
  ['v10_whirl', 10, 'new', 'Вихрь, черновик 1', 'The whirl, draft 1'],
  ['v10_whirl_b', 10, 'new', 'Картины втягивают людей, черновик 2', 'The paintings draw people in, draft 2'],
  ['v11_cemetery', 11, 'new', 'Кладбище', 'Cemetery'],
  ['v11_story', 11, 'new', 'Кладбище: вся история', 'Cemetery: the whole story'],
  ['v11_skull_loop', 11, 'new', 'Череп, петля', 'The skull, loop'],
  ['v11_man_loop', 11, 'new', 'Молодой человек, петля', 'The young man, loop'],
  ['v11_wash_to_room', 11, 'new', 'Смыв в комнату', 'Washes into the room'],
  ['v12_painting', 12, 'new', 'Проступает картина с подсолнухами', 'A painting of sunflowers soaks in'],
  ['v12_loop', 12, 'new', 'Комната с картиной', 'The room with the painting'],
  ['v12_gone', 12, 'new', 'Всё исчезает по одному', 'Everything goes, one by one'],
  ['v13_drawn_to_real', 13, 'new', 'Музей: от карандаша к настоящему', 'The museum: from pencil to real'],
  ['v13_tv_in', 13, 'new', 'Экран уже висит в зале', 'The screen hangs in the hall'],
  ['m13_tv_loop', 13, 'new', 'Экран в музее, петля', 'The museum screen, loop'],
  ['v13_tv_off', 13, 'new', 'Запись на экране кончается', 'The film on the screen ends'],
  ['m13_timeline', 13, 'new', 'Тексты в одну линию', 'The texts in one line'],
  ['a34_guests', 3, 'anim', 'Гости в квартире', 'Guests in the apartment'],
  ['b1_theo_in', 2, 'anim', 'Тео на балу: вход', 'Theo at the ball: enters'],
  ['b2_theo_dance', 2, 'anim', 'Тео на балу: танец', 'Theo at the ball: dances'],
  ['b3_theo_out', 2, 'anim', 'Тео на балу: уход', 'Theo at the ball: leaves'],
  ['r1_rain_closed', 1, 'anim', 'Дождь за окном', 'Rain at the window'],
  ['t5_paintings', 5, 'anim', 'Квартира с картинами', 'Apartment with paintings'],
  ['t11_s06_pictures', 6, 'anim', 'Зимняя квартира', 'Winter apartment'],
  ['t1_kitchen', 8, 'anim', 'Кухня', 'Kitchen'],
  ['t12_s10_exhibition', 10, 'anim', 'Выставка', 'Exhibition'],
  ['n34_theo_door', 3, 'anim', 'Дверь Тео захлопывается', "Theo's door slams"],
  ['n34_theo_open', 3, 'anim', 'Дверь Тео открывается', "Theo's door opens"],
  ['n34_smokers', 3, 'anim', 'Художники курят на диване', 'Painters smoke on the sofa'],
  ['n6_market', 4, 'anim', 'Рынок по бокам', 'Market at the sides'],
  ['n34_leaving', 4, 'anim', 'Гости уходят', 'The guests leave'],
  ['n34_dark', 4, 'anim', 'Двери закрываются, темнеет', 'Doors close, it gets dark'],
  ['n5_one_by_one', 5, 'anim', 'Картины одна за другой', 'Paintings one by one'],
  ['n5_theo_wrecks', 5, 'anim', 'Тео рушит комнату', 'Theo wrecks the room'],
  ['n6_winter', 6, 'anim', 'Снег', 'Snow'],
  ['n7_enter', 7, 'anim', 'Посетители заходят', 'Visitors come in'],
  ['n7_visit', 7, 'anim', 'Посетители среди картин', 'Visitors among the paintings'],
  ['n7_leave_smoke', 7, 'anim', 'Исчезают, как дым', 'Gone like smoke'],
  ['n7_big_enter', 10, 'anim', 'Большая выставка: заходят', 'Big exhibition: they come in'],
  ['n7_big_visit', 10, 'anim', 'Большая выставка: ходят', 'Big exhibition: they stroll'],
  ['n6_cemetery', 11, 'anim', 'Кладбище', 'Cemetery'],
  ['n11_story', 11, 'anim', 'Кладбище: вся история', 'Cemetery: the whole story'],
  ['n13_fly', 13, 'anim', 'Пролёт по музею (черновик)', 'Museum fly-through (draft)'],
  ['n13_timeline', 13, 'anim', 'Тексты-таймлайн', 'The timeline texts'],
  ['o1_room_whole', 1, 'video', 'Комната целиком', 'The room, whole', 'output/room1.mov'],
  ['o11_rain_closed', 1, 'video', '1.1 Окно закрыто', '1.1 Window closed', 'output/1.1 loop closed win.mov'],
  ['o12_window_opens', 1, 'video', '1.2 Окно открывается', '1.2 Window opens', 'output/1.2 win openning.mov'],
  ['o13_rain_open', 1, 'video', '1.3 Окно открыто', '1.3 Window open', 'output/1.3 loop opened win.mov'],
  ['o15_transition', 1, 'video', '1.5 Переход', '1.5 Transition', 'output/1.5 transition.mov'],
  ['o21_ball', 2, 'video', '2.1 Бал', '2.1 Ball', 'output/2.1 ball.mov'],
  ['o22_ball_theo', 2, 'video', '2.2 Бал, Тео', '2.2 Ball, Theo', 'output/2.2 ball teo.mov'],
  ['o31_drawing', 3, 'video', '3.1 Рисунок', '3.1 Drawing', 'output/3.1 drawing.mov'],
  ['o32_door_opens', 3, 'video', '3.2 Дверь открывается', '3.2 Door opens', 'output/3.2 door open.mov'],
  ['o33_furnishing', 3, 'video', '3.3 Мебель', '3.3 Furnishing', "output/3.3 furnishing'.mov"],
  ['o34_visitors', 3, 'video', '3.4 Гости', '3.4 Visitors', 'output/3.4 visitors.mov'],
  ['o35_theo', 3, 'video', '3.5 Тео', '3.5 Theo', 'output/3.5 teo.mov'],
  ['o36_collapse', 3, 'video', '3.6 Обрушение', '3.6 Collapse', 'output/3.6 collapse.mov'],
  ['o37_collapse_2', 3, 'video', '3.7 Обрушение 2', '3.7 Collapse 2', 'output/3.7 collapse v2.mov'],
  ['i01_dark_room', 1, 'pic', 'Тёмная комната', 'The dark room'],
  ['i02_ball_paper', 2, 'pic', 'Бал на бумаге', 'The ball on paper'],
  ['i03_empty', 3, 'pic', 'Пустая квартира', 'Empty apartment'],
  ['i03_furnished', 3, 'pic', 'Квартира с мебелью', 'Furnished apartment'],
  ['i05_paintings', 5, 'pic', 'Квартира с картинами', 'Apartment with paintings'],
  ['i05_paintings_dark', 5, 'pic', 'То же, темнее', 'The same, darker'],
  ['i06_winter', 6, 'pic', 'Зимняя квартира', 'Winter apartment'],
  ['i06_winter_pictures', 6, 'pic', 'Зимняя, с картинами', 'Winter, with pictures'],
  ['i07_panorama', 7, 'pic', 'Первая выставка', 'First exhibition'],
  ['i07_panorama_people', 7, 'pic', 'Первая выставка, люди', 'First exhibition, people'],
  ['i08_kitchen', 8, 'pic', 'Кухня', 'Kitchen'],
  ['i08_kitchen_paintings', 8, 'pic', 'Кухня с картинами', 'Kitchen with paintings'],
  ['i10_hall', 10, 'pic', 'Зал', 'The hall'],
  ['i10_hall_paintings', 10, 'pic', 'Зал с картинами', 'The hall with paintings'],
  ['i10_hall_people', 10, 'pic', 'Зал с посетителями', 'The hall with visitors'],
].map(([f, n, tab, ru, en, src]) => ({ f, n, tab, ru, en, src: src || (tab === 'pic' ? `clips/${f}.jpg` : `out/${f}.mp4`), here: false }));
const PRESETS = {
  start: { eye: [.01, 1.66, 9], fov: 54.7, horizon: .17, shift: .012 },
  std: { eye: [0, .75, 5.5], fov: 98, horizon: .1, shift: 0 },
  room: { eye: [.01, .75, 5.63], fov: 106.4, horizon: .205, shift: 0 },
  show: { eye: [-.19, .85, 5.5], fov: 115, horizon: .089, shift: 0 },
};
// each picture has its own horizon, so the cut changes with it; a clip not named here takes "room". What a person sets by hand is kept for that clip.
const AIM = [
  [/^(n6_cemetery|n11_story|m11_|i11_)/, { fov: 108, horizon: -.03 }],
  [/^(i10_|t12_|n7_big|m10_|v10_|v9_vision)/, { fov: 106.4, horizon: .15 }],
];
const aimOf = f => { const p = { ...PRESETS.room, eye: [...PRESETS.room.eye] }; for (const [re, q] of AIM) if (re.test(f)) Object.assign(p, q); return p; };
const kept = { all: {}, load() { try { this.all = JSON.parse(localStorage.getItem('joe-room-cut') || '{}'); } catch {} }, save() { try { localStorage.setItem('joe-room-cut', JSON.stringify(this.all)); } catch {} } };
kept.load();
// what a first visit shows (chosen 21 Dec 2026): the clip, the second it starts from, his settings and where he stood
const START = { clip: 0, at: 29.44, p: 'room', view: { mode: 'walk', at: [.077, 1.324, 4.421], yaw: -.0295, pitch: .1474, fov: 87.47 }, person: 1.7 };
const SLIDERS = [['x', -3.5, 3.5, .01], ['y', -.2, 4, .01], ['z', -4, 9, .01], ['fov', 20, 150, .1], ['horizon', -.5, 1, .001], ['shift', -.5, .5, .001]];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');

function note(title, text, code) {
  const n = $('note'); n.querySelector('b').textContent = title; n.querySelector('p').textContent = text;
  n.querySelector('pre').textContent = code || ''; n.querySelector('pre').hidden = !code; n.hidden = false; n.querySelector('button').focus();
}
$('note').querySelector('button').onclick = () => { $('note').hidden = true; };
const busy = s => { $('busy').textContent = s || ''; $('busy').hidden = !s; };

let room = null;
try { room = Room($('gl')); } catch (e) { note(t.glT, t.gl); $('note').querySelector('button').hidden = true; }
if (room) start();

function start() {
const { state, view } = room, S = DAH.SCREENS;
const copyOf = p => ({ ...p, eye: [...p.eye] });
state.p = copyOf(PRESETS[START.p]);
let dirty = true, playing = false, loop = true, sound = false, clip = START.clip, tab = CLIPS[START.clip].tab, own = null, base = '', nowView = 'start', token = 0, hintDone = false;
const files = [];                                            // ready screens: { name, media, screen }
const touch = () => { dirty = true; };

// ---------- media
const VIDEO = /\.(mp4|mov|m4v|webm|mkv|avi|mxf)$/i, IMAGE = /\.(png|jpe?g|webp|gif|bmp|avif|tiff?|psd)$/i;
async function codecOf(file) {
  const n = file.size, parts = [file.slice(0, 2 << 20), file.slice(Math.max(0, n - (6 << 20)))];
  for (const p of parts) {
    const s = new TextDecoder('latin1').decode(await p.arrayBuffer());
    for (const [re, name] of [[/ap(4h|4x|ch|cn|cs|co)/, 'ProRes'], [/hvc1|hev1/, 'HEVC (H.265)'], [/AVdn|AVdh/, 'DNxHD'], [/stsd[\s\S]{8,16}(rle |png )/, 'Animation / PNG'], [/CFHD/, 'CineForm']]) if (re.test(s)) return name;
  }
  return '';
}
function openVideo(src, name, file) {
  return new Promise((yes, no) => {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src });
    const fail = async () => { clearTimeout(timer); no({ codec: file ? await codecOf(file) : '', video: true, name }); };
    const timer = setTimeout(fail, 20000);
    v.onerror = fail;
    v.onloadeddata = () => {
      if (!v.videoWidth) return fail();                       // sound only: the picture's codec is unknown
      clearTimeout(timer); v.onerror = null;
      const tex = new THREE.VideoTexture(v); prepare(tex); tex.needsUpdate = true;
      v.addEventListener('seeked', () => { tex.needsUpdate = true; touch(); tick(); });
      yes({ el: v, tex, w: v.videoWidth, h: v.videoHeight, video: true, name, src });
    };
  });
}
function prepare(tex) {
  tex.flipY = false; tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 8;
}
async function openImage(blob, name) {
  const opt = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  let bmp;
  try { bmp = await createImageBitmap(blob, opt); } catch { throw { image: true, name }; }
  const full = bmp.width, k = room.maxTexture / Math.max(bmp.width, bmp.height);
  if (k < 1) { const small = await createImageBitmap(bmp, { ...opt, resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: 'high' }); bmp.close(); bmp = small; }
  const tex = new THREE.Texture(bmp); prepare(tex); tex.needsUpdate = true;
  return { el: bmp, tex, w: bmp.width, h: bmp.height, name, full: k < 1 ? full : 0 };
}
async function openFile(file) {
  if (file.type.startsWith('video/') || VIDEO.test(file.name)) return openVideo(URL.createObjectURL(file), file.name, file);
  if (file.type.startsWith('image/') || IMAGE.test(file.name)) return openImage(file, file.name);
  throw { type: true, name: file.name };
}
function complain(e) {
  if (e && e.video) note(t.codecT, t.codec(e.name, e.codec), `ffmpeg -i "${e.name}" -c:v libx264 -crf 16 -pix_fmt yuv420p "${e.name.replace(/\.[^.]+$/, '')}_h264.mp4"`);
  else if (e && e.image) note(t.imageT, t.image(e.name));
  else if (e && e.type) note(t.typeT, t.image(e.name));
  else throw e;
}
function drop(m) {
  if (!m) return;
  m.tex.dispose();
  if (m.video) { m.el.pause(); m.el.removeAttribute('src'); m.el.load(); if (m.src) URL.revokeObjectURL(m.src); } else m.el.close?.();
}

// ---------- the flat source
function setSource(m) {
  const old = state.source; state.source = m; state.size = [m.w, m.h];
  if (old && old !== m) drop(old);
  recalc(); transport(); showPaper();
}
async function loadClip(i, at = 0) {
  const my = ++token, f = CLIPS[i].f, pic = CLIPS[i].tab === 'pic';
  clip = i; own = null; base = f; state.p = copyOf(kept.all[f]?.eye?.length === 3 ? kept.all[f] : aimOf(f)); marks();
  if ($('toRoadmap')) $('toRoadmap').href = `roadmap/#s${CLIPS[i].n}`;   // the site's top bar follows the scene
  if (pic) {
    try {
      busy(t.reading);
      const r = await fetch(`clips/${f}.jpg`); if (!r.ok) throw 0;
      const m = await openImage(await r.blob(), f); if (my !== token) return drop(m);
      setSource(m);
    } catch { if (my === token) note(t.netT, t.net); } finally { if (my === token) busy(); }
    return;
  }
  try {
    const poster = await openImage(await (await fetch(`clips/${f}.jpg`)).blob(), f);
    if (my !== token) return drop(poster);
    setSource(poster);
  } catch { /* the clip itself follows */ }
  try {
    busy(t.loading(0));
    const r = await fetch(`clips/${f}.mp4`); if (!r.ok) throw 0;
    const size = +r.headers.get('content-length') || 0, chunks = []; let got = 0;
    for (const rd = r.body.getReader(); ;) {
      const { done, value } = await rd.read(); if (done) break;
      chunks.push(value); got += value.length;
      if (my !== token) return rd.cancel();
      busy(size ? t.loading(Math.min(99, Math.round(got / size * 100))) : t.loading(0).replace(/, 0%/, `: ${(got / 1e6).toFixed(1)} MB`));
    }
    const m = await openVideo(URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' })), f);
    if (my !== token) return drop(m);
    if (at) m.el.currentTime = at; else if (calm.matches) m.el.currentTime = m.el.duration * .9;
    setSource(m); if (!calm.matches) play(true);
  } catch (e) { if (my === token) note(t.netT, t.net); }
  finally { if (my === token) busy(); }
}
async function loadOwn(file) {
  const my = ++token; busy(t.reading);
  try {
    const m = await openFile(file); if (my !== token) return drop(m);
    own = file.name; base = file.name.replace(/\.[^.]+$/, ''); setSource(m); marks(); if (m.video && !calm.matches) play(true);
  } catch (e) { complain(e); } finally { if (my === token) busy(); }
}

// ---------- playing one clip, or several in step
const active = () => state.direct ? files.filter(f => f.screen && f.media.video).map(f => f.media.el) : state.source?.video ? [state.source.el] : [];
const lead = () => active().reduce((a, v) => !a || v.duration > a.duration ? v : a, null);
function play(on) {
  playing = on && !!lead();
  const list = active(), m = lead();
  if (playing && m.currentTime >= m.duration - .05) list.forEach(v => { v.currentTime = 0; });
  list.forEach((v, i) => {
    v.loop = loop && list.length === 1; v.muted = !(sound && v === m); v.playbackRate = 1;
    if (!playing) return v.pause();
    if (v.currentTime < v.duration - .02) v.play().catch(e => { if (e.name === 'NotAllowedError' && !v.muted) { v.muted = true; sound = false; v.play().catch(() => play(false)); transport(); } else if (e.name === 'NotAllowedError') play(false); });
  });
  $('app').classList.toggle('playing', playing); $('play').setAttribute('aria-label', playing ? t.pause : t.play); touch();
}
function keepStep() {
  const list = active(), m = lead(); if (!m || !playing) return;
  if (m.ended) {
    if (!loop) return play(false);
    list.forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }); return;
  }
  for (const v of list) if (v !== m && m.currentTime < v.duration - .1) {
    const d = v.currentTime - m.currentTime;
    if (Math.abs(d) > .25) { if (!v.seeking) v.currentTime = m.currentTime; } else v.playbackRate = Math.abs(d) > .02 ? 1 - Math.max(-.15, Math.min(.15, d * 1.5)) : 1;
  }
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function transport() {
  const m = lead(); $('app').classList.toggle('still', !m);
  $('loop').setAttribute('aria-pressed', loop); $('sound').setAttribute('aria-pressed', sound);
  if (!m) { playing = false; $('app').classList.remove('playing'); }
  tick();
}
function tick() {
  const m = lead(); if (!m) return;
  if (document.activeElement !== $('seek') || playing) $('seek').value = m.currentTime / m.duration || 0;
  $('seek').style.setProperty('--at', $('seek').value * 100 + '%'); $('time').value = `${clock(m.currentTime)} / ${clock(m.duration)}`;
}
$('play').onclick = () => play(!playing);
// the paper: the same picture as painted, with the white brought down, or on an old tea-coloured sheet. A person's own files are shown as they are.
const PAPERS = ['raw', 'low', 'tea']; let paper = 'low'; try { const k = localStorage.getItem('joe-paper'); if (PAPERS.includes(k)) paper = k; } catch {}
const showPaper = () => { const k = own || state.direct ? 'raw' : paper; room.show.paper(PAPERS.indexOf(k), touch); $('paper').textContent = t.paper[k]; $('paper').disabled = !!own || state.direct; $('paper').title = t.paperT; touch(); };
$('paper').onclick = () => { paper = PAPERS[(PAPERS.indexOf(paper) + 1) % 3]; try { localStorage.setItem('joe-paper', paper); } catch {} showPaper(); };
$('loop').onclick = () => { loop = !loop; play(playing); transport(); };
$('sound').onclick = () => { sound = !sound; play(playing); transport(); };
$('seek').oninput = () => { const m = lead(); if (!m) return; const at = $('seek').value * m.duration; active().forEach(v => { v.currentTime = Math.min(at, v.duration - .001); }); tick(); };

// ---------- point of view: sliders, presets, what stays black
const get = k => ({ x: state.p.eye[0], y: state.p.eye[1], z: state.p.eye[2] })[k] ?? state.p[k];
const keep = () => { if (!own) { kept.all[CLIPS[clip].f] = copyOf(state.p); kept.save(); } };
function set(k, v) { const i = 'xyz'.indexOf(k); if (i >= 0) state.p.eye[i] = v; else state.p[k] = v; }
const trim = (v, d = 3) => String(+v.toFixed(d));
for (const [k, lo, hi, step] of SLIDERS) {
  const r = el('input', { type: 'range', id: 's-' + k, min: lo, max: hi, step }), n = el('input', { type: 'number', id: 'n-' + k, min: lo, max: hi, step });
  r.oninput = () => { set(k, +r.value); keep(); recalc(); };
  n.onchange = () => { const v = parseFloat(n.value); if (isFinite(v)) set(k, Math.min(hi, Math.max(lo, v))); keep(); recalc(); };
  const lab = el('label', {}, el('span', { id: 'l-' + k }), r, n); $('sliders').append(lab);
}
const round = x => x > 0 && x < .005 ? '<1' : x < 1 && x > .995 ? '>99' : String(Math.round(x * 100));
function command() {
  const p = state.p, file = (n => /[^\w.\-/]/.test(n) ? `"${n}"` : n)(own || CLIPS[clip].src);
  return `python dah.py cut ${file} --eye ${p.eye.map(v => trim(v)).join(',')} --fov ${trim(p.fov)} --horizon ${trim(p.horizon)} --shift ${trim(p.shift)}`;
}
const strip = {};
for (const n of DAH.WALLS) {
  const b = el('button', { id: 'w-' + n, className: ['CANON_LEFT_BOTTOM', 'CR1', 'CR2'].includes(n) ? 'down' : 'up' }, el('span'));
  b.onclick = () => lookAt(n); $('flat').append(b); strip[n] = b;
}
function recalc() {
  room.sync();
  for (const [k, lo, hi] of SLIDERS) {
    const v = get(k), r = $('s-' + k); r.value = v; r.style.setProperty('--at', (v - lo) / (hi - lo) * 100 + '%');
    if (document.activeElement !== $('n-' + k)) $('n-' + k).value = trim(v);
  }
  let sum = 0, all = 0; const rows = [];
  for (const n of DAH.WALLS) {
    const pts = DAH.outline(n), area = Math.abs(pts.reduce((s, a, i) => { const b = pts[(i + 1) % pts.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
    const u = state.direct ? (state.files[n] ? 0 : 1) : DAH.uncovered(n, state.size, state.p); sum += u * area; all += area;
    const b = el('b', { textContent: state.direct ? '' : round(u) + '%', className: u > .004 ? 'gap' : '' });
    strip[n].firstChild.replaceChildren(n === 'CANON_LEFT_BOTTOM' ? 'CANON_LEFT' : n, ' ', b); strip[n].title = `${n}: ${state.direct ? (u ? t.noFile : S[n].px.join(' × ')) : t.empty(round(u))}`;
    const bar = el('i'); bar.style.setProperty('--at', u * 100 + '%'); rows.push(el('div', {}, el('span', { textContent: n }), bar, el('b', { textContent: round(u) + '%' })));
  }
  $('rows').replaceChildren(...rows);
  const [a, b, c] = t.total(round(sum / all)); $('total').replaceChildren(...(state.direct ? [] : [a, el('b', { textContent: b }), c]));
  $('cmd').textContent = command();
  for (const b of $('presets').children) { const q = b.dataset.p === 'scene' ? aimOf(own ? '' : CLIPS[clip].f) : PRESETS[b.dataset.p]; b.setAttribute('aria-pressed', JSON.stringify(q) === JSON.stringify(state.p)); }
  if (nowView === 'eye') Object.assign(view, VIEWS.eye());
  layout(); touch();
}
function marks() {
  for (const b of $('clips').children) b.setAttribute('aria-pressed', !own && +b.dataset.i === clip);
  const m = state.source; $('sourceName').textContent = own && m ? t.ownFile(own, m.full || m.w, m.full ? Math.round(m.full * m.h / m.w) : m.h) + (m.full ? t.shrunk(m.full, m.w) : '') : ''; $('sourceName').hidden = !own;
}

// ---------- camera
const turn = (from, to) => { const d = to.map((c, i) => c - from[i]); return { yaw: Math.atan2(-d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), len: Math.hypot(...d) }; };
const walkTo = (at, to, fov = 60) => { const { yaw, pitch } = turn(at, to); return { mode: 'walk', at, yaw, pitch, fov }; };
const orbitTo = (from, at, fov = 50) => { const { yaw, pitch, len } = turn(from, at); return { mode: 'orbit', at, yaw, pitch, dist: len, fov }; };
const VIEWS = {
  start: () => ({ ...START.view, at: [...START.view.at] }),
  seat: () => walkTo([0, .5, 3.12], [0, .48, -2.8]),
  stage: () => walkTo([0, 1.75, -3.9], [0, 1.45, 3]),
  eye: () => walkTo([...state.p.eye], [state.p.eye[0], state.p.eye[1], state.p.eye[2] - 5], Math.min(100, 2 * Math.atan((.5 + Math.abs(state.p.horizon)) * 2 * Math.tan(state.p.fov * Math.PI / 360) * state.size[1] / state.size[0]) * 180 / Math.PI)),
  top: () => ({ mode: 'orbit', at: [0, 0, -.35], yaw: 0, pitch: -Math.PI / 2, dist: 18.5, fov: 50 }),
  outside: () => orbitTo([11, 9, 14], [0, 1.2, 0]),
  back: () => orbitTo([0, 5, -14], [0, 1.6, 3]),
};
let flight = null;
function fly(to, name) {
  nowView = name || ''; flight = null;
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === name);
  $('pad').classList.toggle('on', to.mode === 'walk'); hint(to.mode);
  if (calm.matches) { Object.assign(view, to); return touch(); }
  const a = { at: [...room.head()], yaw: view.yaw, pitch: view.pitch, fov: view.fov }, end = room.head(to);
  const w = Math.PI * 2, dy = ((to.yaw - a.yaw + Math.PI) % w + w) % w - Math.PI;
  flight = { t0: performance.now(), step(now) {
    const k = Math.min(1, (now - this.t0) / 900), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    if (k === 1) { Object.assign(view, to); flight = null; } else Object.assign(view, { mode: 'walk', at: a.at.map((c, i) => c + (end[i] - c) * e), yaw: a.yaw + dy * e, pitch: a.pitch + (to.pitch - a.pitch) * e, fov: a.fov + (to.fov - a.fov) * e });
    touch();
  } };
}
function free() { flight = null; if (nowView) { nowView = ''; for (const b of $('views').children) b.setAttribute('aria-pressed', false); } if (!hintDone) { hintDone = true; $('hint').style.opacity = 0; } touch(); }
function hint(mode) { const k = (mode === 'walk' ? 'hint' : 'hintOrbit') + (coarse.matches ? 'Touch' : ''); $('hint').textContent = t[k]; }
function lookAt(n) {
  const c = S[n].pos, z = DAH.rot(S[n].rot).z, far = Math.max(...S[n].size) * .75;
  const at = [Math.max(-3.2, Math.min(3.2, c[0] + z[0] * far)), .5, Math.max(-2.4, Math.min(3.3, c[2] + z[2] * far))];
  fly(walkTo(at, c));
}
// the ground under the walker, and where the walls stop him
function ground([x, , z]) {
  if (z < -2.825 && Math.abs(x) < 3.45) return z < -4.195 ? .25 : -.35;
  return Math.abs(x) > 3.327 || z > 3.718 ? -.35 : room.FLOOR_Y;
}
function clamp(p) {
  p[2] = Math.max(-5.2, Math.min(4.6, p[2]));
  const l = p[2] < -.3 ? 3.45 : 4.75, r = p[2] < -.05 ? 3.45 : 4.6; p[0] = Math.max(-l, Math.min(r, p[0]));
  const c = S.CR2.pos, n = DAH.rot(S.CR2.rot).z, d = (p[0] - c[0]) * n[0] + (p[2] - c[2]) * n[2];
  if (d < .15 && p[2] > 1.5) { p[0] += n[0] * (.15 - d); p[2] += n[2] * (.15 - d); }
}
const keys = new Set(); let stick = [0, 0];
function walk(dt) {
  const f = (keys.has('KeyW') || keys.has('ArrowUp')) - (keys.has('KeyS') || keys.has('ArrowDown')) + stick[1], s = (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft')) + stick[0];
  if (!f && !s) return;
  free();
  const v = (keys.has('ShiftLeft') ? 4 : 1.8) * dt * (view.mode === 'orbit' ? 2 : 1), a = [...view.at];
  a[0] += (-Math.sin(view.yaw) * f + Math.cos(view.yaw) * s) * v; a[2] += (-Math.cos(view.yaw) * f - Math.sin(view.yaw) * s) * v;
  if (view.mode === 'walk') { clamp(a); const y = ground(a) + 1.7035; a[1] += (y - a[1]) * Math.min(1, dt * 7); }
  view.at = a;
}
const typing = e => e.target.matches?.('input:not([type=range]):not([type=checkbox]), select, textarea') || $('slices').open;
addEventListener('keydown', e => {
  if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) { if (e.target.type === 'range' && e.code.startsWith('Arrow')) return; keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); }
  if (e.code === 'Space' && !e.target.closest('button, input, label')) { e.preventDefault(); play(!playing); }
  if (e.code === 'Escape' && document.body.classList.contains('bare')) bare(false);
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());

const V = $('view'), fingers = new Map(); let pinch = 0;
V.addEventListener('pointerdown', e => {
  if (e.target.closest('button, #note, #pad')) return;
  if (document.activeElement !== document.body) document.activeElement.blur();
  V.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; V.classList.add('drag');
});
V.addEventListener('pointermove', e => {
  const o = fingers.get(e.pointerId); if (!o) return;
  const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY;
  if (Math.abs(dx) + Math.abs(dy)) free();
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoom(pinch / d); pinch = d; if (view.mode === 'orbit') slide(dx / 2, dy / 2); return;
  }
  if (view.mode === 'orbit' && (e.buttons & 6 || e.shiftKey)) return slide(dx, dy);
  const k = view.mode === 'walk' ? room.cam.fov * Math.PI / 180 / V.clientHeight : -.0055;
  view.yaw += dx * k; view.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, view.pitch + dy * k));
});
for (const k of ['pointerup', 'pointercancel']) V.addEventListener(k, e => { fingers.delete(e.pointerId); pinch = 0; if (!fingers.size) V.classList.remove('drag'); });
V.addEventListener('contextmenu', e => { if (view.mode === 'orbit') e.preventDefault(); });
V.addEventListener('wheel', e => { if (e.target.closest('#note')) return; e.preventDefault(); free(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0022)); }, { passive: false });
function zoom(k) { if (view.mode === 'orbit') view.dist = Math.max(1, Math.min(40, view.dist * k)); else view.fov = Math.max(20, Math.min(95, view.fov * k)); touch(); }
function slide(dx, dy) {
  const k = view.dist * 2 * Math.tan(room.cam.fov * Math.PI / 360) / V.clientHeight, e = room.cam.matrixWorld.elements;
  view.at = view.at.map((c, i) => c - e[i] * dx * k + e[4 + i] * dy * k);
}
const pad = $('pad'), nub = pad.firstElementChild;
const steer = e => { const q = pad.getBoundingClientRect(); let x = (e.clientX - q.left) / q.width * 2 - 1, y = (e.clientY - q.top) / q.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; stick = [x, -y]; nub.style.transform = `translate(${x * 34}px, ${y * 34}px)`; touch(); };
pad.addEventListener('pointerdown', e => { e.stopPropagation(); pad.setPointerCapture(e.pointerId); steer(e); });
pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) steer(e); });
for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => { stick = [0, 0]; nub.style.transform = ''; });

// ---------- ready screens
function setMode(ready) {
  play(false); state.direct = ready;
  for (const b of $('mode').children) b.setAttribute('aria-pressed', (b.dataset.mode === 'ready') === ready);
  $('flatMode').hidden = $('cutting').hidden = ready; $('readyMode').hidden = !ready;
  assign(); transport(); showPaper(); if (!calm.matches) play(true);
}
for (const b of $('mode').children) b.onclick = () => setMode(b.dataset.mode === 'ready');
function assign() {
  state.files = {}; for (const f of files) if (f.screen) state.files[f.screen] = f.media;
  const rows = files.map((f, i) => {
    const sel = el('select', { id: 'f-' + i, ariaLabel: f.name }, el('option', { value: '', textContent: t.pick }), ...room.NAMES.map(n => el('option', { value: n, textContent: n })));
    sel.value = f.screen || '';
    sel.onchange = () => { for (const g of files) if (g.screen === sel.value) g.screen = null; f.screen = sel.value || null; assign(); transport(); play(playing || f.media.video && !calm.matches); };
    const rm = el('button', { textContent: '×', ariaLabel: `${t.remove}: ${f.name}`, title: t.remove }); rm.onclick = () => { files.splice(files.indexOf(f), 1); drop(f.media); assign(); transport(); };
    const label = el('span', {}, f.name), a = `${f.media.w} × ${f.media.h}`, b = f.screen && S[f.screen].px.join(' × ');
    if (b && a !== b) label.append(el('br'), el('small', { textContent: t.size(a, b) }));
    return el('div', { className: f.screen ? '' : 'bad' }, label, sel, rm);
  });
  $('files').replaceChildren(...rows);
  const miss = DAH.WALLS.filter(n => !state.files[n]); $('missing').textContent = files.length ? (miss.length ? t.missing(miss.join(', ')) : t.all) : ''; $('missing').hidden = !files.length;
  recalc();
}
function add(media, name, screen) { if (files.some(f => f.screen === screen)) files.filter(f => f.screen === screen).forEach(f => { files.splice(files.indexOf(f), 1); drop(f.media); }); files.push({ media, name, screen }); }
async function loadMany(list) {
  if (!state.direct) setMode(true);
  busy(t.reading); let floor = false, bad = null;
  for (const file of list) {
    try {
      const m = await openFile(file), n = DAH.recognise(file.name, m.w, m.h);
      if (n === 'FLOOR') { floor = true; drop(m); } else if (n) add(m, file.name, n); else files.push({ media: m, name: file.name, screen: null });
    } catch (e) { if (!e.type) bad = bad || e; }
  }
  files.sort((a, b) => room.NAMES.indexOf(a.screen) - room.NAMES.indexOf(b.screen));
  busy(); assign(); transport(); active().forEach(v => { v.currentTime = 0; }); if (!calm.matches) play(true);
  if (bad) complain(bad); else if (floor) note('FLOOR', t.floor);
}
$('fromCut').onclick = async () => {
  if (!state.source) return;
  for (const n of DAH.WALLS) { busy(t.cutting(n)); const s = await slice(n), m = await openImage(await png(s), n); add(m, `${n}.png`, n); }
  busy(); assign(); transport();
};

// ---------- cutting
async function slice(n) { await new Promise(r => setTimeout(r)); return room.cut(n); }
function png({ w, h, data }) { const c = el('canvas', { width: w, height: h }); c.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0); return new Promise(r => c.toBlob(r, 'image/png')); }
let made = [], saver = null;
Promise.resolve(window.claude?.use?.('downloads')).then(d => { saver = d || null; if (made.length) sheet(); }, () => {});
const canSave = () => saver || (self === top && !window.claude);
async function save(filename, data) {
  if (saver) { try { await saver.save({ filename, data }); } catch (e) { if (e.code !== 'declined') $('saveNote').textContent = ['rate_limited', 'too_large'].includes(e.code) ? t.saveFail : t.noSave; } return; }
  const a = el('a', { href: URL.createObjectURL(data), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
$('cut').onclick = async () => {
  if (!state.source) return;
  $('cut').disabled = true; play(false); await new Promise(r => setTimeout(r, 120));
  made.forEach(m => URL.revokeObjectURL(m.url)); made = [];
  try {
    for (const n of DAH.WALLS) { busy(t.cutting(n)); const blob = await png(await slice(n)); made.push({ n, blob, url: URL.createObjectURL(blob), u: DAH.uncovered(n, state.size, state.p) }); }
    sheet(); $('slices').showModal();
  } finally { busy(); $('cut').disabled = false; }
};
function sheet() {
  $('saveNote').textContent = canSave() ? t.sliceNote : t.noSave; $('zip').hidden = !canSave();
  const figures = made.map(({ n, blob, url, u }) => {
    const [w, h] = S[n].px, [sw, sh] = S[n].size, ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'polygon');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); p.setAttribute('points', DAH.outline(n).map(([x, y]) => `${(x / sw + .5) * w},${(.5 - y / sh) * h}`).join(' '));
    for (const [k, v] of Object.entries({ fill: 'none', stroke: '#ebe5d9', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke', 'stroke-opacity': .8 })) p.setAttribute(k, v); svg.append(p);
    const b = el('button', { textContent: t.save, hidden: !canSave() }); b.onclick = () => save(`${n}.png`, blob);
    const fig = el('figure', {}, el('div', { className: 'pic' }, el('img', { src: url, width: w, height: h, alt: n }), svg),
      el('figcaption', {}, el('span', {}, n, el('small', {}, `${w} × ${h}`, ...(u > .0005 ? [', ', el('b', { textContent: t.empty(round(u)) })] : []))), b));
    fig.style.setProperty('--a', w / h); return fig;
  });
  $('sheet').replaceChildren(...[[0, 3], [3, 5], [5, 8]].map(r => el('div', {}, ...figures.slice(...r))));
}
$('close').onclick = () => $('slices').close();
$('zip').onclick = async () => save(`${base}_screens.zip`, await zip(made.map(m => [`${m.n}.png`, m.blob])));
// a plain ZIP without compression: PNG is packed already
async function zip(list) {
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; });
  const parts = [], tail = []; let at = 0;
  for (const [name, blob] of list) {
    const d = new Uint8Array(await blob.arrayBuffer()), nm = new TextEncoder().encode(name); let c = -1; for (const x of d) c = table[(c ^ x) & 255] ^ c >>> 8;
    const now = new Date(), date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate(), time = now.getHours() << 11 | now.getMinutes() << 5;
    const head = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)), o = extra ? 2 : 0; b.setUint32(0, sig, true); if (extra) b.setUint16(4, 20, true); b.setUint16(4 + o, 20, true); b.setUint16(10 + o, time, true); b.setUint16(12 + o, date, true); b.setUint32(14 + o, ~c >>> 0, true); b.setUint32(18 + o, d.length, true); b.setUint32(22 + o, d.length, true); b.setUint16(26 + o, nm.length, true); if (extra) b.setUint32(42, at, true); return b; };
    parts.push(head(0x04034b50), nm, d); tail.push(head(0x02014b50, true), nm); at += 30 + nm.length + d.length;
  }
  const size = tail.reduce((s, x) => s + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, list.length, true); end.setUint16(10, list.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...parts, ...tail, end], { type: 'application/zip' });
}
$('copy').onclick = async () => {
  let ok = true; try { await navigator.clipboard.writeText(command()); } catch { ok = false; const r = document.createRange(); r.selectNodeContents($('cmd')); getSelection().removeAllRanges(); getSelection().addRange(r); }
  $('copy').textContent = ok ? t.copied : t.copyFail; setTimeout(() => { $('copy').textContent = t.copy; }, 1800);
};

// ---------- files by hand and by dropping
$('own').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) loadOwn(f); };
$('many').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) loadMany(f); };
async function unfold(items) {
  const out = [], go = async e => { if (e.isFile) out.push(await new Promise((y, n) => e.file(y, n))); else { const r = e.createReader(); for (let a; (a = await new Promise((y, n) => r.readEntries(y, n))).length;) for (const x of a) await go(x); } };
  for (const e of items) await go(e); return out.filter(f => !f.name.startsWith('.'));
}
let over = 0;
addEventListener('dragover', e => { e.preventDefault(); $('drop').hidden = false; clearTimeout(over); over = setTimeout(() => { $('drop').hidden = true; }, 250); });
addEventListener('drop', async e => {
  e.preventDefault(); $('drop').hidden = true;
  const entries = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry?.()).filter(Boolean), flat = [...e.dataTransfer.files];
  const list = entries.length ? await unfold(entries) : flat; if (!list.length) return;
  if (list.length > 1 || state.direct) loadMany(list); else loadOwn(list[0]);
});

// ---------- what to show
const SHOWS = { gaps: false, rays: true, names: false, cuts: false, person: true };
function applyShow(k) { if (k === 'names') $('names').hidden = !SHOWS.names; else room.show[k](SHOWS[k]); touch(); }
const TAG_AT = { BACK_LEFT: [1.3, 0], BACK_RIGHT: [-1.3, 0], CANON_LEFT_BOTTOM: [-1, 0], CR2: [.3, 0] };          // off the middle, so that names do not cover each other
const tags = Object.fromEntries(room.NAMES.map(n => { const s = el('span', { textContent: n }); $('names').append(s); return [n, s]; }));

// ---------- the list of clips, videos and pictures
function shelf() {
  const on = CLIPS.map((c, i) => ({ ...c, i })).filter(c => c.here || c.i === clip), tabs = ['new', 'anim', 'video', 'pic'].filter(k => on.some(c => c.tab === k));
  $('tabs').hidden = tabs.length < 2;
  $('tabs').replaceChildren(...tabs.map(k => { const b = el('button', { textContent: t.tab[k] }); b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; shelf(); $('clips').scrollTo(0, 0); }; return b; }));
  $('clips').replaceChildren(...on.filter(c => c.tab === tab).map(c => {
    const b = el('button', {}, el('img', { src: `clips/${c.f}${c.tab === 'pic' ? '_s' : ''}.jpg`, alt: '' }), `${c[lang]}, ${t.scene(c.n)}`);
    b.dataset.i = c.i; b.onclick = () => loadClip(c.i); return b;
  }));
  marks();
}
// only files that are really on the site get a place in the list
async function look() {
  await Promise.all(CLIPS.map(async c => { try { c.here = (await fetch(`clips/${c.f}.${c.tab === 'pic' ? 'jpg' : 'mp4'}`, { method: 'HEAD' })).ok; } catch { c.here = false; } }));
  shelf();
}

// ---------- words into the page
function speak() {
  document.documentElement.lang = lang; t = T[lang]; showPaper();
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const e of document.querySelectorAll('[data-en]')) { e.dataset.ru ??= e.textContent; e.textContent = e.dataset[lang]; }
  for (const e of document.querySelectorAll('[data-ta]')) { e.setAttribute('aria-label', t[e.dataset.ta]); e.title = t[e.dataset.ta]; }
  $('seek').setAttribute('aria-label', t.time); $('play').setAttribute('aria-label', playing ? t.pause : t.play);
  $('lang').textContent = lang === 'ru' ? 'EN' : 'RU'; $('lang').lang = lang === 'ru' ? 'en' : 'ru';
  $('views').replaceChildren(...Object.keys(VIEWS).map(k => { const b = el('button', { textContent: t.v[k] }); b.dataset.v = k; b.setAttribute('aria-pressed', k === nowView); b.onclick = () => fly(VIEWS[k](), k); return b; }));
  shelf();
  $('presets').replaceChildren(...['scene', ...Object.keys(PRESETS)].map(k => { const b = el('button', { textContent: t.p[k] }); b.dataset.p = k; b.onclick = () => { if (k === 'scene') { state.p = aimOf(own ? '' : CLIPS[clip].f); if (!own) { delete kept.all[CLIPS[clip].f]; kept.save(); } } else { state.p = copyOf(PRESETS[k]); keep(); } recalc(); }; return b; }));
  for (const [k] of SLIDERS) $('l-' + k).textContent = t.s[k];
  $('shows').replaceChildren(...Object.keys(SHOWS).map(k => {
    const c = el('input', { type: 'checkbox', id: 'show-' + k, checked: SHOWS[k] }); c.onchange = () => { SHOWS[k] = c.checked; applyShow(k); };
    const l = el('label', {}, c, t.sh[k]); if (k !== 'person') return l;
    const s = el('select', { id: 'height', ariaLabel: t.s.y }, ...[1, 1.7].map(h => el('option', { value: h, textContent: t.height(h) }))); s.value = state.personHeight; s.onchange = () => { state.personHeight = +s.value; touch(); }; l.append(s); return l;
  }));
  hint(view.mode); marks(); assign(); if (made.length) sheet();
}
$('lang').onclick = () => { lang = lang === 'ru' ? 'en' : 'ru'; speak(); };
function bare(on) { document.body.classList.toggle('bare', on); $('app').classList.toggle('bare', on); $('unbare').hidden = !on; if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); requestAnimationFrame(layout); }
$('bare').onclick = () => { bare(true); document.documentElement.requestFullscreen?.().catch(() => {}); };
$('unbare').onclick = () => bare(false);
$('more').onclick = () => { const o = $('app').classList.toggle('open'); $('more').setAttribute('aria-expanded', o); layout(); };

// ---------- frame by frame
function layout() {
  const q = $('flat').getBoundingClientRect();
  if (q.width) for (const n of DAH.WALLS) { const r = room.flatPlace(n, q); Object.assign(strip[n].style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); }
  touch();
}
const sizes = new ResizeObserver(layout); sizes.observe($('flat')); sizes.observe($('view')); addEventListener('resize', layout);
let last = 0, lit = 0, step = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (flight) flight.step(now); walk(dt);
  if (playing) { dirty = true; if (now - step > 200) { step = now; keepStep(); tick(); } }
  if (!dirty) return;
  if (now - lit > 80) { lit = now; const more = room.updateLight(playing ? .45 : 1); dirty = more; } else dirty = true;
  const q = V.getBoundingClientRect(), s = $('strip').offsetParent === null && getComputedStyle($('strip')).display === 'none' ? null : $('flat').getBoundingClientRect();
  room.render(q, s);
  if (SHOWS.names) for (const n of room.NAMES) {
    const c = S[n], p = room.screenPlace(DAH.toWorld(n, TAG_AT[n] || [0, 0]), q), z = DAH.rot(c.rot).z, h = room.head(), faces = c.pos.reduce((a, v, i) => a + (h[i] - v) * z[i], 0) > 0;
    const on = p && p.x > 0 && p.x < q.width && p.y > 0 && p.y < q.height && (n !== 'BACK_CENTER' || state.files[n]); tags[n].hidden = !on; if (on) { tags[n].style.left = p.x + 'px'; tags[n].style.top = p.y + 'px'; tags[n].style.opacity = faces ? 1 : .5; }
  }
}
state.personHeight = START.person; speak(); Object.assign(view, VIEWS.start()); fly(VIEWS.start(), 'start'); for (const k in SHOWS) applyShow(k);
// room.html#n7_visit opens that clip
const asked = () => CLIPS.findIndex(c => c.f === location.hash.slice(1));
const open = i => { tab = CLIPS[i].tab; loadClip(i); shelf(); };
addEventListener('hashchange', () => { if (asked() >= 0) open(asked()); });
layout(); look(); asked() >= 0 ? open(asked()) : loadClip(START.clip, START.at); requestAnimationFrame(frame);

// a new version of the page keeps the settings
window.claude?.hot?.snapshot?.(() => ({ p: state.p, lang, clip: CLIPS[clip].f }));
window.claude?.hot?.ready?.(d => { if (!d?.p) return; if (d.lang in T) lang = d.lang; speak(); const i = CLIPS.findIndex(c => c.f === d.clip); if (i > 0) { tab = CLIPS[i].tab; loadClip(i); shelf(); } state.p = d.p; recalc(); });
window.roomApp = { room, state, view, VIEWS, recalc, loadOwn, loadMany, files, play, command, get playing() { return playing; } };   // for tests
}
}
