// Matinee landing page: the 3D cinema. matinee.js loads this after the page has shown,
// owns the visitor's seat and the scroll timeline, and keeps the flat map if this fails.
// Room: 16 raked, curved rows of 20 with the cinema screen at z = 0.
window.createMatineeRoom = (THREE, { canvas, seats, seatName, small, onLost }) => {
  const ROWS = 16, COLS = 20, WIDTH = 0.62, AISLE = 1.3, DEPTH = 1.12, RISE = 0.36, FRONT = 6.5, CURVE = 46;
  const HALF = (COLS * WIDTH + AISLE) / 2;
  const SCREEN_W = 11.4, SCREEN_H = 5.4, SCREEN_Y = 4.1;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  const bend = x => -x * x / (2 * CURVE);

  // A software renderer would crawl, so it counts as no 3D.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  const gl = renderer.getContext(), info = gl.getExtension("WEBGL_debug_renderer_info");
  if (/swiftshader|llvmpipe|software/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) {
    renderer.dispose();
    throw new Error("Software rendering");
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  canvas.addEventListener("webglcontextlost", onLost, { once: true });

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0e0e0f");
  scene.fog = new THREE.Fog("#0e0e0f", 18, 44);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90);

  const places = seats.map((seat, i) => {
    const x = seat.c * WIDTH + (seat.c >= COLS / 2 ? AISLE : 0) + WIDTH / 2 - HALF;
    return { i, seat, x, y: seat.r * RISE, z: FRONT + seat.r * DEPTH + bend(x), turn: x / CURVE, tone: seat.sold ? 1 : 0, fold: seat.sold ? 1 : 0, lit: 0 };
  });
  const placeOf = new Map(places.map(q => [q.seat, q]));

  // ---- Seats ----
  function block(w, h, d, radius, bevel = 0.035) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + radius, y);
    s.lineTo(x + w - radius, y); s.quadraticCurveTo(x + w, y, x + w, y + radius);
    s.lineTo(x + w, y + h - radius); s.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    s.lineTo(x + radius, y + h); s.quadraticCurveTo(x, y + h, x, y + h - radius);
    s.lineTo(x, y + radius); s.quadraticCurveTo(x, y, x + radius, y);
    return new THREE.ExtrudeGeometry(s, {
      depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel,
      bevelSegments: small ? 2 : 3, curveSegments: small ? 4 : 6
    }).translate(0, 0, -(d - bevel * 2) / 2);
  }

  let seed = 11;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const weaveCanvas = document.createElement("canvas"), weaveInk = weaveCanvas.getContext("2d");
  weaveCanvas.width = weaveCanvas.height = 128;
  weaveInk.fillStyle = "#808080"; weaveInk.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 5200; i++) {
    const l = Math.floor(95 + random() * 70);
    weaveInk.fillStyle = `rgb(${l},${l},${l})`;
    weaveInk.fillRect(random() * 128, random() * 128, 1, 2 + random() * 2);
  }
  const weave = new THREE.CanvasTexture(weaveCanvas);
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(3, 3);

  const cloth = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.92, bumpMap: weave, bumpScale: 0.6 });
  const plastic = new THREE.MeshStandardMaterial({ color: "#222225", roughness: 0.45, metalness: 0.25 });
  const repeat = (geometry, material, count = places.length) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const tilt = new THREE.Matrix4().makeRotationX(0.2);
  const back = repeat(block(0.52, 0.66, 0.13, 0.1).applyMatrix4(tilt).translate(0, 0.8, 0.27), cloth);
  const pad = repeat(block(0.4, 0.17, 0.07, 0.06, 0.02).applyMatrix4(tilt).translate(0, 1.0, 0.235), cloth);
  const cushion = repeat(block(0.5, 0.46, 0.15, 0.08).rotateX(-Math.PI / 2).translate(0, 0, -0.23), cloth);
  const arms = [-0.31, 0.31].flatMap(x => [
    block(0.055, 0.055, 0.42, 0.02, 0.012).translate(x, 0.68, -0.03),
    block(0.045, 0.62, 0.1, 0.015, 0.01).translate(x, 0.35, 0.12)
  ]).map(geometry => repeat(geometry, plastic));

  const holder = new THREE.Object3D(), matrix = new THREE.Matrix4(), hinge = new THREE.Matrix4(), tint = new THREE.Color();
  const FREE = new THREE.Color("#6f6f75"), GONE = new THREE.Color("#1d1d20"), MINE = new THREE.Color("#f6f5f2"), HOVER = new THREE.Color("#a8a8a3");
  const standing = q => {
    holder.position.set(q.x, q.y, q.z);
    holder.rotation.set(0, -q.turn, 0);
    holder.updateMatrix();
    return holder.matrix;
  };
  for (const q of places) [back, pad, ...arms].forEach(mesh => mesh.setMatrixAt(q.i, standing(q)));

  function paint(hover) {
    for (const q of places) {
      tint.copy(FREE).lerp(GONE, q.tone);
      if (q.seat === hover && q.tone < 0.5) tint.copy(HOVER);
      tint.lerp(MINE, q.lit);
      back.setColorAt(q.i, tint);
      cushion.setColorAt(q.i, tint);
      pad.setColorAt(q.i, tint.multiplyScalar(lerp(0.86, 0.93, q.lit)));
      // Free seats are tipped up; sold seats and yours are down.
      hinge.makeRotationX(lerp(1.18, 0.05, q.fold)).setPosition(0, 0.47, 0.2);
      cushion.setMatrixAt(q.i, matrix.multiplyMatrices(standing(q), hinge));
    }
    [back, pad, cushion].forEach(mesh => { mesh.instanceColor.needsUpdate = true; });
    cushion.instanceMatrix.needsUpdate = true;
  }

  // ---- Steps, walls, aisle lights ----
  function steps(profile) {
    const across = 24, reach = HALF + 1.1, position = [], index = [];
    for (const [y, z] of profile) {
      for (let i = 0; i <= across; i++) {
        const x = lerp(-reach, reach, i / across);
        position.push(x, y, z + bend(x));
      }
    }
    for (let a = 0; a < profile.length - 1; a++) {
      for (let i = 0; i < across; i++) {
        const u = a * (across + 1) + i, d = u + across + 1;
        index.push(u, u + 1, d, u + 1, d + 1, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setIndex(index);
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    return flat;
  }
  const profile = [[0, -12], [0, FRONT + DEPTH - 0.62]];
  for (let r = 1; r < ROWS; r++) profile.push([r * RISE, FRONT + r * DEPTH - 0.62], [r * RISE, FRONT + (r + 1) * DEPTH - 0.62]);
  profile.push([ROWS * RISE, FRONT + ROWS * DEPTH - 0.6], [ROWS * RISE, FRONT + ROWS * DEPTH + 3]);
  const floor = new THREE.Mesh(steps(profile), new THREE.MeshStandardMaterial({ color: "#19191b", roughness: 1, side: THREE.DoubleSide }));
  floor.receiveShadow = true;
  scene.add(floor);
  const wall = new THREE.MeshStandardMaterial({ color: "#17171a", roughness: 0.95 });
  const box = (w, h, d, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall);
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };
  for (const side of [-1, 1]) {
    box(0.3, 11, 32, side * (HALF + 1.3), 4.6, 11);
    for (let i = 0; i < 7; i++) box(0.14, 5, 0.5, side * (HALF + 1.1), 5.2, 4 + i * 3.2);
  }
  const aisle = repeat(new THREE.BoxGeometry(0.3, 0.025, 0.03), new THREE.MeshBasicMaterial({ color: "#8d8a80" }), ROWS - 1);
  aisle.castShadow = false;
  for (let r = 1; r < ROWS; r++) aisle.setMatrixAt(r - 1, matrix.makeTranslation(0, r * RISE + 0.015, FRONT + r * DEPTH - 0.6));

  // ---- The cinema screen shows the visitor's own ticket ----
  const ticketCanvas = document.createElement("canvas"), ink = ticketCanvas.getContext("2d");
  ticketCanvas.width = 1368; ticketCanvas.height = 648;
  const ticketTexture = new THREE.CanvasTexture(ticketCanvas);
  ticketTexture.colorSpace = THREE.SRGBColorSpace;
  ticketTexture.anisotropy = 4;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), new THREE.MeshBasicMaterial({ map: ticketTexture, toneMapped: false, fog: false }));
  screen.position.set(0, SCREEN_Y, 0);
  scene.add(screen);
  const STUB = new Path2D("M16 0H284A16 16 0 0 1 300 16V77A18 18 0 0 0 300 113V174A16 16 0 0 1 284 190H16A16 16 0 0 1 0 174V113A18 18 0 0 0 0 77V16A16 16 0 0 1 16 0Z");
  function drawTicket(seat) {
    ink.fillStyle = "#deddd8"; ink.fillRect(0, 0, 1368, 648);
    ink.save(); ink.translate(334, 102); ink.scale(2.33, 2.33); ink.fillStyle = "#0e0e0f"; ink.fill(STUB); ink.restore();
    ink.textAlign = "center";
    const line = (text, font, fill, y) => { ink.font = font; ink.fillStyle = fill; ink.fillText(text, 684, y); };
    line("Your seat", "400 34px Inter", "#a8a8a3", 212);
    line(seatName(seat), "400 190px Newsreader", "#f6f5f2", 392);
    line("Demo ticket, not a real booking", "400 30px Inter", "#a8a8a3", 480);
    ticketTexture.needsUpdate = true;
  }

  // ---- Light ----
  const house = new THREE.HemisphereLight("#f6f5f2", "#1a1a1c", 1);
  const beam = new THREE.SpotLight("#f3f1ea", 260, 46, 0.95, 0.7, 1.6);
  beam.position.set(0, 8.6, -1.5);
  beam.target.position.set(0, 2.4, 15);
  beam.castShadow = true;
  beam.shadow.mapSize.setScalar(small ? 1024 : 2048);
  beam.shadow.camera.near = 4; beam.shadow.camera.far = 36;
  beam.shadow.bias = -0.0006; beam.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight("#cfd6e2", 0.55);
  rim.position.set(-6, 9, 30);
  const own = new THREE.SpotLight("#fffaf0", 0, 9, 0.34, 0.8, 1.4);
  scene.add(house, beam, beam.target, rim, own, own.target);

  // ---- Camera: front of house, then your seat, then sitting in it ----
  const UP = vec(0, 1, 0), looker = new THREE.Matrix4();
  const aim = (from, to) => new THREE.Quaternion().setFromRotationMatrix(looker.lookAt(from, to, UP));
  const seen = new THREE.PerspectiveCamera();
  // Where points land for a camera pose, in units of focal length.
  function spread(points, position, turn) {
    seen.position.copy(position); seen.quaternion.copy(turn); seen.updateMatrixWorld();
    const inverse = seen.matrixWorld.clone().invert();
    const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (const point of points) {
      const v = point.clone().applyMatrix4(inverse), x = v.x / -v.z, y = v.y / v.z;
      b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
    }
    return b;
  }
  // The focal length and centre that put those points inside a rectangle of the page.
  function frameIn(b, rect, focal = Math.min(rect.w / (b.x1 - b.x0), rect.h / (b.y1 - b.y0))) {
    return { focal, x: rect.x + rect.w / 2 - focal * (b.x0 + b.x1) / 2, y: rect.y + rect.h / 2 - focal * (b.y0 + b.y1) / 2 };
  }
  const blend = (a, b, t) => ({ focal: a.focal * (b.focal / a.focal) ** t, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  const corners = [-1, 1].flatMap(x => [-1, 1].map(y => vec(x * SCREEN_W / 2, SCREEN_Y + y * SCREEN_H / 2, 0)));
  const edges = places.filter(q => q.seat.c % (COLS - 1) === 0 || q.seat.r % (ROWS - 1) === 0)
    .flatMap(q => [-0.33, 0.33].flatMap(x => [0.05, 1.15].map(y => vec(q.x + x, q.y + y, q.z))));

  let width = 1, height = 1, lens = null, settled = false;
  function setCamera(s) {
    const { z, sit, wide, hero, free, mine } = s, q = placeOf.get(mine);
    const seat = vec(q.x, q.y, q.z), side = q.x > 0 ? 1 : -1, space = HALF + 0.75 - Math.abs(q.x);
    const openAt = wide ? vec(-1.6, 9.2, -7.4) : vec(0, 8.8, -5.2), openTo = wide ? vec(0, 2.2, 12.6) : vec(0, 2.3, 13);
    const nearAt = seat.clone().add(vec(side * Math.min(1.25, space), 1.75, -3)), nearTo = seat.clone().add(vec(0, 0.62, 0));
    const sitAt = seat.clone().add(vec(side * 0.05, 1.62, 1.02)), sitTo = vec(0, SCREEN_Y - 0.1, 0);
    const openTurn = aim(openAt, openTo), nearTurn = aim(nearAt, nearTo), sitTurn = aim(sitAt, sitTo);

    const position = openAt.clone().lerp(nearAt, z), turn = openTurn.clone().slerp(nearTurn, z);
    if (sit > 0) {
      const over = seat.clone().add(vec(side * Math.min(2.1, space), 2.7, 0.2)), a = 1 - sit;
      position.copy(nearAt).multiplyScalar(a * a).add(over.multiplyScalar(2 * a * sit)).add(sitAt.clone().multiplyScalar(sit * sit));
      // Turn past the side wall, never through the ceiling.
      const past = aim(vec(0, 2.7, 0), vec(-side * 4, 0.9, -1.6));
      if (sit < 0.5) turn.copy(nearTurn).slerp(past, ease(sit * 2));
      else turn.copy(past).slerp(sitTurn, ease(sit * 2 - 1));
    }

    const open = frameIn(spread(edges, openAt, openTurn), hero);
    const middle = seat.clone().add(vec(0, 0.62, 0)), nearSpread = spread([middle], nearAt, nearTurn);
    const near = frameIn(nearSpread, { x: free.x, w: free.w, y: free.y + free.h * 0.08, h: free.h }, wide ? height * 1.63 : Math.min(height * 1.18, width * 2.4));
    const screenRect = wide
      ? { x: free.x + 24, w: free.w - 88, y: height * 0.14, h: height * 0.56 }
      : { x: 12, w: width - 24, y: free.y + 24, h: free.h * 0.62 };
    const seated = frameIn(spread(corners, sitAt, sitTurn), screenRect);
    lens = sit > 0 ? blend(near, seated, sit) : blend(open, near, z);

    if (z > 0 && sit === 0) {
      // On the way in, the picked seat stays in the frame and clear of the words.
      const area = { x: lerp(hero.x, free.x, s.early), y: lerp(hero.y, free.y, s.early), w: lerp(hero.w, free.w, s.early), h: lerp(hero.h, free.h, s.early) };
      const body = spread([-0.33, 0.33].flatMap(x => [0, 1.2].map(y => seat.clone().add(vec(x, y, 0)))), position, turn);
      const shift = (lo, hi, from, to) => lo < from ? from - lo : hi > to ? to - hi : 0;
      const inset = 16 * s.early, clear = (wide ? 90 : 70) * s.early;
      lens.x += shift(lens.x + lens.focal * body.x0, lens.x + lens.focal * body.x1, area.x + (wide ? clear : inset), area.x + area.w - inset);
      lens.y += shift(lens.y + lens.focal * body.y0, lens.y + lens.focal * body.y1, area.y + (wide ? inset : clear), area.y + area.h - inset);
    }

    camera.position.copy(position);
    camera.quaternion.copy(turn);
    camera.aspect = width / height;
    camera.fov = 2 * Math.atan(height / 2 / lens.focal) * 180 / Math.PI;
    camera.setViewOffset(width, height, width / 2 - lens.x, height / 2 - lens.y, width, height);
    camera.updateMatrixWorld();
    return { seat, side };
  }

  const probe = vec(0, 0, 0);
  function toPage(x, y, z) {
    probe.set(x, y, z).project(camera);
    return { x: (probe.x + 1) / 2 * width, y: (1 - probe.y) / 2 * height };
  }

  return {
    resize(w, h, ratio) {
      width = w; height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      renderer.shadowMap.needsUpdate = true;
    },
    simplify() {
      // Slower device: fewer pixels and no moving shadows to redraw.
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      beam.shadow.mapSize.setScalar(512);
      beam.shadow.map?.dispose();
      beam.shadow.map = null;
      renderer.shadowMap.needsUpdate = true;
    },
    drawTicket,
    // Compile everything before the room is seen, so the first real frame isn't a stall.
    warm: () => renderer.compileAsync(scene, camera),
    moved() { settled = false; },
    // Where a seat sits on the page, for taps, the countdown and the change from flat to 3D.
    project(seat) {
      const q = placeOf.get(seat), a = toPage(q.x, q.y + 0.75, q.z + 0.15), b = toPage(q.x + 0.25, q.y + 0.75, q.z + 0.15);
      return { x: a.x, y: a.y, size: Math.hypot(b.x - a.x, b.y - a.y) * 2 };
    },
    clockAt(seat) {
      const q = placeOf.get(seat);
      return toPage(q.x, q.y + 1.2, q.z + 0.35);
    },
    place: setCamera,
    // Returns true while seats are still folding or changing colour.
    render(s) {
      const { seat, side } = setCamera(s), rate = 1 - Math.exp(-s.dt * 10);
      let changed = !settled;
      let moving = false;
      for (const q of places) {
        const mine = q.seat === s.mine;
        const sold = q.seat.sold ? 1 : !mine && s.order.has(q.seat) ? clamp(s.wave - s.order.get(q.seat)) : 0;
        for (const [key, target] of [["tone", mine ? 0 : sold], ["fold", mine ? 1 : sold], ["lit", mine ? 1 : 0]]) {
          if (q[key] === target) continue;
          q[key] = Math.abs(q[key] - target) < 0.01 || s.instant ? target : lerp(q[key], target, rate);
          changed = moving = true;
        }
      }
      if (changed) {
        paint(s.hover);
        if (!moving) { renderer.shadowMap.needsUpdate = true; settled = true; } else settled = false;
      }
      const { dark, z, sit } = s;
      house.intensity = lerp(3.6, 0.85, dark) * (1 - 0.35 * z);
      beam.intensity = lerp(80, 430, dark) * lerp(1, 0.6, z) * lerp(1, 1.5, sit);
      own.position.copy(seat).add(vec(-side * 0.6, 4.2, -1.6));
      own.target.position.copy(seat).add(vec(0, 0.6, 0));
      // Rows at the back sit deeper in the dark, so your seat there gets more light from afar.
      own.intensity = lerp(26 * (1 + s.mine.r * 0.3), 38, z) * dark * (1 - 0.55 * sit);
      screen.material.color.setScalar(lerp(0.12, 1, s.glow));
      scene.fog.far = lerp(44, 54, sit);
      renderer.render(scene, camera);
      return moving || !settled;
    },
    dispose() { renderer.dispose(); renderer.forceContextLoss(); }
  };
};
