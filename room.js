/* The room in three.js: walls lit by the picture, the unfolded strip, the camera and the cutter.
   The picture is projected per fragment: world point -> eye -> flat picture, as in dah.py. */
const Room = (() => {
  const S = DAH.SCREENS, NAMES = Object.keys(S);
  const ACCENT = 0xe58f78;
  const V3 = (a) => new THREE.Vector3(...a);

  // middle of every wall on the unfolded strip, metres along the walls from the middle of FRONT
  const FLAT = { FRONT: 0, FRONT_LEFT: -6.18, BACK_LEFT: -11.03, CANON_LEFT_BOTTOM: -11.025, FRONT_RIGHT: 6.32, BACK_RIGHT: 11.23, CR1: 9.88, CR2: 11.575 };
  const FLAT_BOX = { x0: -13.33, x1: 13.45, y0: -.25, y1: 5.05 };

  // the paper the whole show is on: 0 as painted, 1 the white brought down, 2 an old tea-coloured sheet. Same sums as anim/paper.py tone()
  const PAPER = `
    uniform float tone; uniform sampler2D paper;
    vec3 toned(vec3 x, vec2 uv) {
      if (tone < .5) return x;
      if (tone > 1.5) { vec3 o = pow(max(x, 0.), vec3(1.06)) * texture2D(paper, uv).rgb; float g = (o.r + o.g + o.b) / 3.; return g + (o - g) * 1.06; }
      float y = max(x.r, max(x.g, x.b)), u = clamp((y - .38) / .62, 0., 1.), y2 = y < .38 ? y : .38 + (.8353 - .38) * (1.32 * u - .32 * u * u);
      float pale = clamp((min(x.r, min(x.g, x.b)) - .75) / .2, 0., 1.);
      return x * y2 / max(y, 1e-3) * mix(vec3(1.), vec3(1., .9859, .9531), pale);
    }`;
  const PROJECT = `
    uniform sampler2D map; uniform mat3 V; uniform vec3 eye; uniform float direct, has;
    varying vec3 vRoom; varying vec2 vPix; varying vec2 vLoc;
    // xy: place in the picture, 0..1 from its top left corner; z: 1 inside the picture
    vec3 place() {
      if (direct > .5) return vec3(vPix, has);
      vec3 q = V * (vRoom - eye);
      vec2 uv = q.xy / (abs(q.z) > 1e-6 ? q.z : 1e-6);
      float ok = step(1e-6, q.z) * step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
      return vec3(uv, ok * has);
    }`;
  const WALL_V = `
    attribute vec3 room; attribute vec2 pix; attribute vec2 loc;
    varying vec3 vRoom; varying vec2 vPix; varying vec2 vLoc;
    void main() { vRoom = room; vPix = pix; vLoc = loc; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const WALL_F = PAPER + PROJECT + `
    uniform float gaps, density, back; uniform vec3 accent;
    void main() {
      vec3 p = place();
      vec4 t = texture2D(map, p.xy);
      vec3 empty = vec3(.045, .042, .038);
      float s = fract((vLoc.x + vLoc.y) * density), w = fwidth((vLoc.x + vLoc.y) * density);
      float line = smoothstep(.0, w, s) * (1. - smoothstep(.22, .22 + w, s));
      empty = mix(empty, accent, gaps * line * .62);
      vec3 c = mix(empty, toned(t.rgb * t.a, p.xy), p.z);
      gl_FragColor = back > .5 ? vec4(c * .55 + .02, .34) : vec4(c, 1.);
    }`;

  // furniture and floor: light that falls on them from the walls, 26 small areas
  const N_LIGHT = 26;
  const SOLID_V = `varying vec3 vW, vN; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const SOLID_F = `
    uniform vec3 lp[${N_LIGHT}], ln[${N_LIGHT}], lc[${N_LIGHT}]; uniform float la[${N_LIGHT}]; uniform vec3 albedo;
    varying vec3 vW, vN;
    void main() {
      vec3 n = normalize(vN), e = vec3(.012);
      for (int i = 0; i < ${N_LIGHT}; i++) {
        vec3 d = lp[i] - vW; float r2 = dot(d, d); d *= inversesqrt(r2);
        e += lc[i] * la[i] * max(dot(n, d), 0.) * max(-dot(ln[i], d), 0.) / (3.1416 * r2 + la[i]);
      }
      gl_FragColor = vec4(pow(albedo * e, vec3(1. / 2.2)), 1.);
    }`;

  // one slice, pixel for pixel; the same cubic filter as cv2.remap(INTER_CUBIC, BORDER_CONSTANT)
  const CUT_F = PAPER + `
    uniform sampler2D map; uniform mat3 H; uniform float probe;
    vec4 w4(float x) {
      const float A = -.75;
      float a = x + 1., b = x, c = 1. - x;
      float w0 = ((A * a - 5. * A) * a + 8. * A) * a - 4. * A;
      float w1 = ((A + 2.) * b - (A + 3.)) * b * b + 1.;
      float w2 = ((A + 2.) * c - (A + 3.)) * c * c + 1.;
      return vec4(w0, w1, w2, 1. - w0 - w1 - w2);
    }
    void main() {
      vec3 q = H * vec3(gl_FragCoord.xy, 1.);
      if (probe > .5) { gl_FragColor = vec4(q.xy / q.z, q.z, 1.); return; }
      gl_FragColor = vec4(0., 0., 0., 1.);
      if (q.z <= 1e-6) return;
      ivec2 size = textureSize(map, 0);
      vec2 s = q.xy / q.z - .5;
      if (s.x < -2. || s.y < -2. || s.x > float(size.x) + 1. || s.y > float(size.y) + 1.) return;
      s = floor(s * 32. + .5) / 32.;
      ivec2 i = ivec2(floor(s)); vec4 wx = w4(s.x - floor(s.x)), wy = w4(s.y - floor(s.y)); vec3 c = vec3(0.);
      for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
        ivec2 k = i + ivec2(x - 1, y - 1);
        if (k.x < 0 || k.y < 0 || k.x >= size.x || k.y >= size.y) continue;
        vec4 t = texelFetch(map, k, 0);
        c += t.rgb * t.a * wx[x] * wy[y];
      }
      gl_FragColor = vec4(clamp(toned(clamp(c, 0., 1.), q.xy / q.z / vec2(size)), 0., 1.), 1.);
    }`;

  function wallGeometry(name, place) {
    const pts = DAH.outline(name), [w, h] = S[name].size, g = new THREE.BufferGeometry();
    const tri = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), []);
    const set = (k, n, f) => g.setAttribute(k, new THREE.Float32BufferAttribute(pts.flatMap(f), n));
    set('position', 3, place); set('room', 3, p => DAH.toWorld(name, p)); set('loc', 2, p => p);
    set('pix', 2, p => [p[0] / w + .5, .5 - p[1] / h]);
    g.setIndex(tri.flat());
    return g;
  }
  const loop = (pts, color, opacity) => {
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(V3)), m);
  };

  return function Room(canvas) {
    const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    gl.autoClear = false;
    gl.setClearColor(0x0c0b0a);
    const maxTexture = Math.min(gl.capabilities.maxTextureSize, 8192);
    const scene = new THREE.Scene(), flat = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(60, 1, .05, 80);
    const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);

    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    const sheet = new THREE.Texture(), sheetPic = new Image(); sheet.flipY = false;
    sheetPic.onload = () => { sheet.image = sheetPic; sheet.needsUpdate = true; onPaper(); }; sheetPic.src = 'paper_tea.jpg';
    let onPaper = () => {};
    const papers = { tone: { value: 1 }, paper: { value: sheet } };
    const shared = { ...papers, V: { value: new THREE.Matrix3() }, eye: { value: new THREE.Vector3() }, direct: { value: 0 }, accent: { value: new THREE.Vector3(.898, .56, .47) }, gaps: { value: 0 } };
    const walls = {}, frames = [], cutFrames = [];

    for (const name of NAMES) {
      const own = { map: { value: black }, has: { value: 0 } };
      const mat = (extra, opt) => new THREE.ShaderMaterial({ uniforms: { ...shared, ...own, density: { value: 5 }, back: { value: 0 }, ...extra }, vertexShader: WALL_V, fragmentShader: WALL_F, ...opt });
      const g = wallGeometry(name, p => DAH.toWorld(name, p));
      scene.add(new THREE.Mesh(g, mat({}, {})));
      const rear = new THREE.Mesh(g, mat({ back: { value: 1 } }, { side: THREE.BackSide, transparent: true, depthWrite: false }));
      rear.renderOrder = 5; scene.add(rear);
      const line = loop(DAH.outline(name).map(p => DAH.toWorld(name, p)), 0xebe5d9, .13); scene.add(line); frames.push(line);
      const [w, h] = S[name].size, full = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
      const fullLine = loop(full.map(p => DAH.toWorld(name, p)), ACCENT, .75); fullLine.visible = false; scene.add(fullLine); cutFrames.push(fullLine);
      walls[name] = { own };
      if (name in FLAT) {
        const at = p => [FLAT[name] + p[0], S[name].pos[1] + p[1], 0];
        flat.add(new THREE.Mesh(wallGeometry(name, at), mat({ density: { value: 1.6 }, gaps: { value: 1 } }, { depthTest: false })));
        const l = loop(DAH.outline(name).map(at), 0xebe5d9, .3); l.renderOrder = 1; flat.add(l);
        const f = loop(full.map(at), ACCENT, .75); f.visible = false; f.renderOrder = 2; flat.add(f); cutFrames.push(f);
      }
    }

    // ---- light from the walls
    const tiles = [];
    for (const [name, nx, ny] of [['FRONT', 3, 2], ['FRONT_LEFT', 3, 2], ['FRONT_RIGHT', 3, 2], ['BACK_LEFT', 2, 1], ['BACK_RIGHT', 2, 1], ['CANON_LEFT_BOTTOM', 2, 1], ['CR1', 1, 1], ['CR2', 1, 1]]) {
      const [w, h] = S[name].size, n = DAH.rot(S[name].rot).z;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const spots = [];
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
          const u = (i + (a + .5) / 3) / nx, v = (j + (b + .5) / 3) / ny;
          spots.push({ u, v, at: DAH.toWorld(name, [(u - .5) * w, (.5 - v) * h]) });
        }
        tiles.push({ name, n, area: w * h / nx / ny, at: DAH.toWorld(name, [((i + .5) / nx - .5) * w, (.5 - (j + .5) / ny) * h]), spots, c: [0, 0, 0] });
      }
    }
    const light = {
      lp: { value: tiles.map(t => V3(t.at)) }, ln: { value: tiles.map(t => V3(t.n)) },
      lc: { value: tiles.map(() => new THREE.Vector3()) }, la: { value: tiles.map(t => t.area) },
    };
    const small = document.createElement('canvas'); small.width = 48; small.height = 27;
    const sctx = small.getContext('2d', { willReadFrequently: true });
    function peek(el) {
      sctx.fillStyle = '#000'; sctx.fillRect(0, 0, 48, 27);
      try { sctx.drawImage(el, 0, 0, 48, 27); return sctx.getImageData(0, 0, 48, 27).data; } catch { return null; }
    }
    function updateLight(ease) {
      const seen = new Map(), get = m => { if (!seen.has(m)) seen.set(m, peek(m.el)); return seen.get(m); };
      let moving = false;
      tiles.forEach((t, k) => {
        const m = state.direct ? state.files[t.name] : state.source, d = m && get(m), c = [0, 0, 0];
        if (d) for (const s of t.spots) {
          let { u, v } = s;
          if (!state.direct) {
            const q = DAH.apply(state.Vd, s.at.map((x, i) => x - state.p.eye[i]));
            if (q[2] <= 1e-6) continue;
            u = q[0] / q[2]; v = q[1] / q[2];
          }
          if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
          const i = (Math.floor(v * 27) * 48 + Math.floor(u * 48)) * 4;
          for (let j = 0; j < 3; j++) c[j] += (d[i + j] / 255) ** 2.2 / 9;
        }
        for (let j = 0; j < 3; j++) { const e = c[j] - t.c[j]; t.c[j] += e * ease; if (Math.abs(e) > .004) moving = true; }
        light.lc.value[k].set(...t.c);
      });
      return moving && ease < 1;
    }

    // ---- stage, benches, column, entrance, floor
    const solid = (g, albedo, pos = [0, 0, 0], ry = 0, edges = true) => {
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...light, albedo: { value: new THREE.Vector3(albedo, albedo * .97, albedo * .92) } }, vertexShader: SOLID_V, fragmentShader: SOLID_F, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
      m.position.set(...pos); m.rotation.y = ry; scene.add(m);
      if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 40), new THREE.LineBasicMaterial({ color: 0xebe5d9, transparent: true, opacity: .1 })));
      return m;
    };
    const box = (s) => new THREE.BoxGeometry(...s);
    solid(box([6.9, .853, 2.55]), .2, [0, -.777, -4.1]);
    solid(box([7.26, .6, 1.25]), .2, [0, -.05, -4.82]);
    solid(new THREE.CylinderGeometry(.09, .09, 1.73, 24), .14, [-3.68, .515, 1.9]);
    solid(box([1.67, 1.63, .12]), .16, [4.27, .565, 3.38], -Math.PI / 4);
    const b = new THREE.Shape();
    b.moveTo(-5.02, -2.94); b.lineTo(-5.02, 4.82); b.lineTo(4.86, 4.82); b.lineTo(4.86, -2.94); b.lineTo(3.327, -2.94); b.lineTo(3.327, 3.12);
    b.quadraticCurveTo(3.327, 3.718, 2.72, 3.718); b.lineTo(-2.72, 3.718); b.quadraticCurveTo(-3.327, 3.718, -3.327, 3.12); b.lineTo(-3.327, -2.94);
    const bench = new THREE.ExtrudeGeometry(b, { depth: .853, bevelEnabled: false, curveSegments: 20 }); bench.rotateX(Math.PI / 2);
    solid(bench, .15, [0, -.35, 0]);
    const FLOOR_Y = -1.2035;
    const floor = new THREE.PlaneGeometry(9.88, 7.76); floor.rotateX(-Math.PI / 2);
    solid(floor, .3, [-.08, FLOOR_Y, .94], 0, false).material.side = THREE.FrontSide;

    // ---- a standing figure, one metre high in its own units
    const f = new THREE.Shape();
    f.moveTo(-.155, 0); f.quadraticCurveTo(-.13, .3, -.07, .56); f.quadraticCurveTo(-.125, .42, -.13, .4); f.lineTo(-.155, .415);
    f.quadraticCurveTo(-.14, .62, -.112, .76); f.quadraticCurveTo(-.1, .815, -.03, .832); f.lineTo(-.028, .86);
    f.quadraticCurveTo(-.066, .89, -.058, .94); f.quadraticCurveTo(-.05, .985, -.018, .985); f.quadraticCurveTo(.004, 1.012, .026, .985);
    f.quadraticCurveTo(.06, .97, .056, .92); f.quadraticCurveTo(.052, .88, .028, .86); f.lineTo(.03, .832); f.quadraticCurveTo(.1, .815, .112, .76);
    f.quadraticCurveTo(.14, .62, .155, .415); f.lineTo(.13, .4); f.quadraticCurveTo(.125, .42, .07, .56); f.quadraticCurveTo(.13, .3, .155, 0);
    const person = new THREE.Mesh(new THREE.ShapeGeometry(f, 10), new THREE.MeshBasicMaterial({ color: 0x0b0a09, side: THREE.DoubleSide }));
    person.position.set(0, .25, -4.42); scene.add(person);
    person.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(f.getPoints(10)), new THREE.LineBasicMaterial({ color: 0xebe5d9, transparent: true, opacity: .28 })));

    // ---- the eye, its rays and the flat picture as a small plate in front of it
    const ray = new THREE.Group(); scene.add(ray);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), new THREE.MeshBasicMaterial({ color: ACCENT })); ray.add(dot);
    const rayMat = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: .55 });
    const rays = new THREE.LineSegments(new THREE.BufferGeometry(), rayMat); ray.add(rays); rays.frustumCulled = false;
    const plate = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
      uniforms: { map: { value: black } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec2 pix; varying vec2 p; void main() { p = pix; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 p; void main() { gl_FragColor = vec4(texture2D(map, p).rgb, .93); }' }));
    plate.frustumCulled = false; plate.renderOrder = 8; ray.add(plate);
    function drawRays() {
      const { eye, fov, horizon, shift } = state.p, [W, H] = state.size, t = Math.tan(fov * Math.PI / 360) * 2, D = 1.3;
      const dir = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [(u - .5 - shift) * t, -(v - .5 - horizon) * t * H / W, -1]);
      const at = (d, k) => new THREE.Vector3(...d.map((c, i) => eye[i] + c * k));
      dot.position.set(...eye);
      const reach = Math.max(D, eye[2] + 5.5);
      rays.geometry.setFromPoints(dir.flatMap((d, i) => [at(d, 0), at(d, reach), at(d, D), at(dir[(i + 1) % 4], D)]));
      const g = plate.geometry; g.setFromPoints(dir.map(d => at(d, D))); g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('pix', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    }

    // ---- state from the page
    const state = { p: { eye: [0, .75, 5.5], fov: 98, horizon: .1, shift: 0 }, size: [1920, 1080], source: null, direct: false, files: {}, Vd: null, rays: true, personHeight: 1, person: true };
    function sync() {
      const [W, H] = state.size, V = DAH.view(state.size, state.p);
      state.Vd = [V[0].map(x => x / W), V[1].map(x => x / H), V[2]];
      shared.V.value.set(...state.Vd.flat()); shared.eye.value.set(...state.p.eye); shared.direct.value = state.direct ? 1 : 0;
      for (const n of NAMES) {
        const m = state.direct ? state.files[n] : (n in FLAT ? state.source : null);
        walls[n].own.map.value = m ? m.tex : black; walls[n].own.has.value = m ? 1 : 0;
      }
      plate.material.uniforms.map.value = state.source ? state.source.tex : black;
      drawRays();
    }

    // ---- camera. walk: `at` is the head; orbit: `at` is what we turn around
    const view = { mode: 'walk', at: [0, .5, 3.12], yaw: 0, pitch: 0, dist: 8, fov: 60 };
    const forward = (v = view) => [-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch)];
    const head = (v = view) => v.mode === 'walk' ? v.at : v.at.map((c, i) => c - forward(v)[i] * v.dist);
    function aim(aspect) {
      cam.position.set(...head());
      cam.rotation.set(view.pitch, view.yaw, 0, 'YXZ');
      const wide = Math.atan(Math.tan(32 * Math.PI / 180) / aspect) * 360 / Math.PI;    // keep at least 64 degrees across
      cam.fov = view.exact ? view.fov : Math.min(100, Math.max(view.fov, wide * view.fov / 60));
      cam.aspect = aspect; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }

    let W = 0, H = 0;
    function render(roomRect, flatRect) {
      const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2);
      if (w !== W || h !== H || gl.getPixelRatio() !== r) { gl.setPixelRatio(r); gl.setSize(w, h, false); W = w; H = h; }
      const part = (q, s, c) => {
        if (q.width < 2 || q.height < 2) return;
        const y = h - q.bottom; gl.setViewport(q.left, y, q.width, q.height); gl.setScissor(q.left, y, q.width, q.height); gl.clear(); gl.render(s, c);
      };
      gl.setScissorTest(false); gl.clear(); gl.setScissorTest(true);
      aim(roomRect.width / Math.max(1, roomRect.height));
      const eyeSeen = !state.direct && state.rays && view.mode === 'orbit';
      ray.visible = eyeSeen;
      person.visible = state.person; person.scale.setScalar(state.personHeight);
      person.rotation.y = Math.atan2(cam.position.x - person.position.x, cam.position.z - person.position.z);
      part(roomRect, scene, cam);
      if (flatRect) {
        const k = flatScale(flatRect), cx = (FLAT_BOX.x0 + FLAT_BOX.x1) / 2, cy = (FLAT_BOX.y0 + FLAT_BOX.y1) / 2;
        flatCam.left = cx - flatRect.width / 2 / k; flatCam.right = cx + flatRect.width / 2 / k;
        flatCam.top = cy + flatRect.height / 2 / k; flatCam.bottom = cy - flatRect.height / 2 / k; flatCam.updateProjectionMatrix();
        part(flatRect, flat, flatCam);
      }
      gl.setScissorTest(false);
    }
    const flatScale = q => Math.min(q.width / (FLAT_BOX.x1 - FLAT_BOX.x0 + .1), q.height / (FLAT_BOX.y1 - FLAT_BOX.y0 + .1));
    // a wall's place on the strip, css pixels from the strip's corner
    function flatPlace(name, q) {
      const k = flatScale(q), [w, h] = S[name].size, x = q.width / 2 + (FLAT[name] - w / 2 - (FLAT_BOX.x0 + FLAT_BOX.x1) / 2) * k;
      return { x, y: q.height / 2 - (S[name].pos[1] + h / 2 - (FLAT_BOX.y0 + FLAT_BOX.y1) / 2) * k, w: w * k, h: h * k };
    }
    // where a room point falls in the room rectangle, or null when it is behind the camera
    function screenPlace(p, q) {
      const v = V3(p).project(cam), z = V3(p).applyMatrix4(cam.matrixWorldInverse).z;
      return z > -.1 ? null : { x: (v.x + 1) / 2 * q.width, y: (1 - v.y) / 2 * q.height };
    }

    // ---- cutting
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { ...papers, map: { value: black }, H: { value: new THREE.Matrix3() }, probe: { value: 0 } },
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: CUT_F, depthTest: false }));
    quad.frustumCulled = false;
    const cutScene = new THREE.Scene(); cutScene.add(quad);
    async function cut(name, probe = false) {
      const [w, h] = S[name].px;
      const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, type: probe ? THREE.FloatType : THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      quad.material.uniforms.map.value = state.source.tex;
      quad.material.uniforms.H.value.set(...DAH.homography(name, state.size, state.p).flat());
      quad.material.uniforms.probe.value = probe ? 1 : 0;
      gl.setRenderTarget(rt); gl.render(cutScene, flatCam); gl.setRenderTarget(null);
      const buf = probe ? new Float32Array(w * h * 4) : new Uint8ClampedArray(w * h * 4);
      await gl.readRenderTargetPixelsAsync(rt, 0, 0, w, h, probe ? buf : new Uint8Array(buf.buffer));
      rt.dispose();
      return { w, h, data: buf };                       // first row is the top row: the shader counts rows from the top
    }

    const show = {
      paper: (n, redraw) => { papers.tone.value = n; if (redraw) onPaper = redraw; },
      gaps: on => { shared.gaps.value = on ? 1 : 0; },
      rays: on => { state.rays = on; },
      cuts: on => { cutFrames.forEach(l => { l.visible = on; }); frames.forEach(l => { l.material.opacity = on ? .8 : .13; }); },
      person: on => { state.person = on; },
    };
    sync();
    return { gl, cam, state, view, head, forward, sync, render, updateLight, flatPlace, screenPlace, cut, show, maxTexture, FLAT, FLOOR_Y, NAMES };
  };
})();
