// Matinee landing page: the visitor's seat, the flat seat map with its scroll scene, the change
// to the 3D room in matinee-3d.js, and the load test replay. The page reads fully without this file.
(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const css = getComputedStyle(root);
  const colour = name => css.getPropertyValue(`--m-${name}`).trim();
  const C = {
    free: colour("seat-available"), mine: colour("seat-selected"), tick: colour("seat-selected-mark"),
    sold: colour("seat-sold"), cross: colour("seat-sold-mark"), surface: colour("surface")
  };

  // Seeded, so the room is the same on every visit and matches seat-map.svg.
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // ---- The room: 16 rows of 20 with an aisle, seen from the screen ----
  // Row A is nearest the screen at the bottom, and seat 1 is on the right.
  const ROWS = 16, COLS = 20, PITCH = 20, AISLE = 30, SEAT = 15;
  const MAP_W = COLS * PITCH + AISLE, MAP_H = 350, MAP_MID = 15;
  const seats = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      seats.push({
        r, c, sold: random() < 0.3,
        x: MAP_W / 2 - (c * PITCH + (c >= COLS / 2 ? AISLE : 0) + PITCH / 2),
        y: (ROWS / 2 - r) * PITCH - PITCH / 2
      });
    }
  }
  const seatName = s => String.fromCharCode(65 + s.r) + (s.c + 1);
  let mine = seats[7 * COLS + 13];
  mine.sold = false;

  // ---- Flat map ----
  const stage = $("stage"), pin = $("pin"), area = $("map-area"), canvas = $("map"), g = canvas.getContext("2d");
  const hero = $("hero"), clock = $("clock"), ticket = $("ticket");
  const scenes = Object.fromEntries([...document.querySelectorAll(".scene[data-scene]")].map(el => [el.dataset.scene, el]));
  const people = Array.from({ length: 9 }, (_, i) => ({ angle: i / 9 * 6.283 + 0.3, delay: i * 0.02 }));
  const opened = performance.now();
  let scroll = false, wide = false, w = 0, h = 0, dpr = 1, frame = 0;
  let box = { x: 0, y: 0, w: 0, h: 0 }, wordsEnd = 0, seatAt = null, order = new Map();

  // The 3D room, once it is ready. "shown" runs from 0 (flat) to 1 (3D) and back if 3D has to stop.
  let room = null, shown = 0, wanted = 0, changedAt = 0, glide = false, eased = 0, last = 0, hover = null;
  const shade = $("shade");

  const progress = () => {
    if (!scroll) return 0;
    const b = stage.getBoundingClientRect();
    return clamp(-b.top / (b.height - pin.clientHeight));
  };

  function measure() {
    scroll = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 540px)").matches;
    root.classList.toggle("scroll", scroll);
    wide = matchMedia("(min-width: 1000px)").matches;
    const p = pin.getBoundingClientRect(), a = area.getBoundingClientRect();
    if (scroll) {
      canvas.removeAttribute("style");
      canvas.style.opacity = flatAlpha();
      box = { x: a.left - p.left, y: a.top - p.top, w: a.width, h: a.height };
      w = p.width; h = p.height;
      wordsEnd = wide
        ? scenes.problem.offsetLeft + scenes.problem.offsetWidth
        : Math.max(...Object.values(scenes).map(el => el.offsetTop + el.offsetHeight));
    } else {
      Object.assign(canvas.style, { left: `${a.left - p.left}px`, top: `${a.top - p.top}px`, width: `${a.width}px`, height: `${a.height}px` });
      w = a.width; h = a.height;
      box = { x: 0, y: 0, w, h };
    }
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (room && scroll) room.resize(w, h, pixelRatio());
    draw(performance.now());
  }

  function drawSeat(s, x, y, k, tone) {
    const size = SEAT * k, radius = 2.5 * k;
    g.beginPath();
    if (s === mine) {
      g.roundRect(x - size / 2, y - size / 2, size, size, radius);
      g.fillStyle = C.mine; g.fill();
      g.strokeStyle = C.tick; g.lineWidth = 1.8 * k; g.lineCap = g.lineJoin = "round";
      g.beginPath(); g.moveTo(x - 3.4 * k, y + 0.2 * k); g.lineTo(x - 0.9 * k, y + 2.7 * k); g.lineTo(x + 3.6 * k, y - 2.4 * k); g.stroke();
    } else if (tone > 0.5) {
      g.roundRect(x - size / 2, y - size / 2, size, size, radius);
      g.fillStyle = C.sold; g.fill();
      const m = 2.4 * k;
      g.strokeStyle = C.cross; g.lineWidth = k; g.lineCap = "butt";
      g.beginPath(); g.moveTo(x - m, y - m); g.lineTo(x + m, y + m); g.moveTo(x + m, y - m); g.lineTo(x - m, y + m); g.stroke();
    } else {
      const line = Math.max(1, 1.1 * k);
      g.roundRect(x - (size - line) / 2, y - (size - line) / 2, size - line, size - line, radius);
      g.strokeStyle = C.free; g.lineWidth = line; g.stroke();
    }
  }

  function draw(now) {
    frame = 0;
    const live = room && scroll, dt = Math.min(0.05, (now - last) / 1000), goal = progress();
    if (live) watchSpeed(now - last);
    last = now;
    eased = live ? lerp(eased, goal, 1 - Math.exp(-dt * 9)) : goal;
    if (Math.abs(goal - eased) < 0.0004) eased = goal;
    if (live && shown !== wanted) shown = clamp(shown + Math.sign(wanted - shown) * dt / 0.9);
    const p = eased, glided = glide ? ease(clamp(shown / 0.55)) : 0, intro = scroll ? clamp((now - opened) / 1500) : 1;
    const fit = Math.min(box.w / MAP_W, box.h / MAP_H);
    const z = seg(p, 0.1, 0.42), early = seg(p, 0.07, 0.1); // the words' space is clear before they show
    const k = lerp(fit, (wide ? 110 : 72) / SEAT, z);

    // From the hero's map area to the space the words leave free.
    const free = wide ? { x: wordsEnd, y: 0, w: w - wordsEnd, h } : { x: 0, y: wordsEnd, w, h: h - wordsEnd };
    const area = { x: lerp(box.x, free.x, early), y: lerp(box.y, free.y, early), w: lerp(box.w, free.w, early), h: lerp(box.h, free.h, early) };
    const heroX = box.x + box.w / 2, heroY = box.y + box.h / 2 - MAP_MID * fit;
    const endX = free.x + free.w / 2, endY = free.y + free.h * 0.52;
    const edge = SEAT * k / 2 + 16 * z, fade = wide ? 80 : 48;
    let mx = lerp(heroX + mine.x * fit, endX, z), my = lerp(heroY + mine.y * fit, endY, z);
    if (z > 0) {
      // The picked seat never leaves the frame or slides under the words.
      mx = clamp(mx, area.x + edge + (wide ? fade * early : 0), area.x + area.w - edge);
      my = clamp(my, area.y + edge + (wide ? 0 : fade * early), area.y + area.h - edge);
    }
    const X = x => mx + (x - mine.x) * k, Y = y => my + (y - mine.y) * k;
    const sit = seg(p, 0.7, 0.92), hold = seg(p, 0.47, 0.52) * (1 - seg(p, 0.68, 0.72)), wave = seg(p, 0.13, 0.42) * order.size;
    let folding = false;
    if (live) {
      folding = room.render({
        dt, z, sit, early, wide, hero: box, free, mine, hover, order, wave,
        dark: lerp(0.5, 1, ease(clamp((now - changedAt) / 2000))), glow: seg(p, 0.8, 0.94)
      });
      // The words keep a dark edge of their own, however the room is framed behind them.
      const start = wide ? "x" : "y", from = lerp(box[start] - 56, free[start] - 24, early), to = lerp(box[start] + 4, free[start] + (wide ? lerp(150, 12, sit) : lerp(70, 16, sit)), early);
      shade.style.background = `linear-gradient(${wide ? "90deg" : "180deg"}, var(--m-surface) ${from}px, transparent ${to}px)`;
      shade.style.opacity = roomCanvas.style.opacity = ease(clamp((shown - 0.3) / 0.45));
      root.classList.toggle("room-3d", shown > 0.5);
    }
    canvas.style.opacity = flatAlpha();

    // A seat's place on the page. While flat turns into 3D, seats glide to where the room has them.
    seatAt = s => {
      const flat = { x: X(s.x), y: Y(s.y), k };
      if (!live || (shown < 1 && !glided)) return flat;
      const real = room.project(s);
      if (shown === 1) return real;
      return { x: lerp(flat.x, real.x, glided), y: lerp(flat.y, real.y, glided), k: lerp(k, real.size / SEAT, glided) };
    };

    if (shown < 1) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (intro < 1) {
        // House lights go down as the page opens.
        const light = g.createRadialGradient(w / 2, -h * 0.2, 0, w / 2, -h * 0.2, h * 1.3);
        light.addColorStop(0, `rgba(246,245,242,${0.3 * (1 - ease(intro))})`);
        light.addColorStop(1, "rgba(246,245,242,0)");
        g.fillStyle = light; g.fillRect(0, 0, w, h);
      }
      drawFlat({ p, z, k, early, area, fade, glided, hold, wave, X, Y });
    }
    if (scroll) {
      const spot = live && shown > 0.5 ? room.clockAt(mine) : { x: mx, y: my - SEAT * k * 0.62 - 2 };
      words(p, hold, spot, { x: mx, y: my, size: SEAT * k }, endX, endY);
    }
    if (intro < 1 || (live && (eased !== goal || shown !== wanted || folding || now - changedAt < 2000))) ask();
    else running = 0;
    if (room && !wanted && !shown) dropRoom();
  }

  function drawFlat({ p, z, k, early, area, fade, glided, hold, wave, X, Y }) {
    if (z < 1) {
      g.globalAlpha = (1 - early) * (1 - glided); g.fillStyle = C.free;
      g.beginPath(); g.roundRect(X(-150), Y(178), 300 * k, 5 * k, 2.5 * k); g.fill();
    }

    const gone = 1 - seg(p, 0.7, 0.8), size = SEAT * k;
    for (const s of seats) {
      if (s === mine) continue;
      const { x, y, k: seatK } = seatAt(s);
      if (x < -size || x > w + size || y < -size || y > h + size) continue;
      const clear = wide ? clamp((x - size / 2 - area.x) / fade) : clamp((y - size / 2 - area.y) / fade);
      const alpha = gone * lerp(1, 0.45, z) * lerp(1, clear, early);
      if (alpha <= 0) continue;
      g.globalAlpha = alpha;
      drawSeat(s, x, y, seatK, s.sold || (order.has(s) && wave > order.get(s)) ? 1 : 0);
    }
    const mineAlpha = 1 - seg(p, 0.73, 0.76);
    const { x: mx, y: my, k: mineK } = seatAt(mine);
    if (mineAlpha > 0) { g.globalAlpha = mineAlpha; drawSeat(mine, mx, my, mineK, 0); }

    if (hold > 0) {
      g.globalAlpha = hold; g.strokeStyle = C.mine; g.lineWidth = 2;
      g.beginPath(); g.roundRect(mx - size * 0.62, my - size * 0.62, size * 1.24, size * 1.24, 4 * k); g.stroke();
      for (const person of people) {
        // Others try for the seat and are turned away.
        const t = clamp((p - 0.49 - person.delay) / 0.08);
        if (t <= 0 || t >= 1) continue;
        const far = size * 2.2, d = t < 0.5 ? lerp(far, size * 1.05, ease(t * 2)) : lerp(size * 1.05, far, ease(t * 2 - 1));
        g.globalAlpha = hold * Math.sin(t * Math.PI); g.fillStyle = t < 0.5 ? C.free : C.cross;
        g.beginPath(); g.arc(mx + Math.cos(person.angle) * d, my + Math.sin(person.angle) * d, 6, 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  function words(p, hold, clockSpot, seat, endX, endY) {
    const left = Math.round(lerp(598, 107, clamp((p - 0.52) / 0.12)));
    clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`;
    clock.classList.toggle("urgent", left < 120);
    clock.style.opacity = hold;
    clock.style.transform = `translate(${clockSpot.x}px, ${clockSpot.y - 30}px) translate(-50%, -50%)`;

    const f = seg(p, 0.73, 0.86), tw = ticket.offsetWidth, th = ticket.offsetHeight;
    ticket.style.opacity = clamp((p - 0.73) / 0.03) * flatAlpha();
    ticket.style.transform = `translate(${lerp(seat.x, endX, f) - tw / 2}px, ${lerp(seat.y, endY, f) - th / 2}px) scale(${lerp(seat.size / tw, 1, f)}) rotate(${-4 * f}deg)`;

    const heroOn = 1 - seg(p, 0.04, 0.08);
    hero.style.opacity = heroOn;
    // Nothing invisible can take focus; the words stay available to screen readers.
    hero.querySelectorAll("a, button").forEach(el => { el.inert = heroOn < 0.5; });
    canvas.tabIndex = heroOn < 0.5 ? -1 : 0;
    canvas.style.cursor = heroOn < 0.5 || (shown === 1 && matchMedia("(hover: hover)").matches && !hover) ? "default" : "";
    scenes.problem.style.opacity = seg(p, 0.1, 0.14) * (1 - seg(p, 0.25, 0.28));
    scenes.pick.style.opacity = seg(p, 0.3, 0.34) * (1 - seg(p, 0.42, 0.45));
    scenes.held.style.opacity = seg(p, 0.47, 0.51) * (1 - seg(p, 0.68, 0.71));
    scenes.ticket.style.opacity = shown > 0.5 ? seg(p, 0.86, 0.91) : seg(p, 0.78, 0.84);
  }

  function resetWords() {
    hero.removeAttribute("style");
    hero.querySelectorAll("a, button").forEach(el => { el.inert = false; });
    Object.values(scenes).forEach(el => el.removeAttribute("style"));
    canvas.tabIndex = 0;
  }

  function ask() { frame ||= requestAnimationFrame(draw); }

  // ---- Flat to 3D ----
  // The page is complete without this. It starts after everything else has loaded, and the
  // flat map stays if 3D is missing, fails, or runs slowly.
  const roomCanvas = document.createElement("canvas");
  roomCanvas.className = "room";
  roomCanvas.setAttribute("aria-hidden", "true");
  let asked = false, running = 0, slow = 0, simple = false;
  const flatAlpha = () => scroll ? 1 - ease(clamp((shown - 0.6) / 0.4)) : 1;
  const pixelRatio = () => simple ? 1 : Math.min(devicePixelRatio || 1, w <= 760 ? 1.75 : 2);
  const script = src => new Promise((resolve, reject) => {
    document.head.append(Object.assign(document.createElement("script"), { src, onload: resolve, onerror: reject }));
  });

  async function loadRoom() {
    if (asked || !scroll || navigator.connection?.saveData) return;
    asked = true;
    try {
      await script("/assets/vendor/three.min.js");
      await script("/matinee-3d.js");
      await Promise.all(["400 40px Newsreader", "400 20px Inter"].map(font => document.fonts.load(font)));
      if (!scroll) { asked = false; return; }
      pin.prepend(roomCanvas);
      const made = window.createMatineeRoom(window.THREE, { canvas: roomCanvas, seats, seatName, small: w <= 760, onLost: () => { shown = 0; dropRoom(); ask(); } });
      made.resize(w, h, pixelRatio());
      made.drawTicket(mine);
      await made.warm();
      await new Promise(resolve => setTimeout(resolve, Math.max(0, opened + 1500 - performance.now())));
      room = made;
      eased = progress();
      glide = eased < 0.06; // further down the page, a plain fade
      wanted = 1;
      changedAt = last = performance.now();
      ask();
    } catch {
      shown = 0;
      dropRoom();
    }
  }

  function dropRoom() {
    room?.dispose();
    room = null;
    wanted = 0;
    roomCanvas.remove();
    shade.removeAttribute("style");
    root.classList.remove("room-3d");
    canvas.style.opacity = "";
  }

  // Counts only unbroken runs of frames. Under about 28 a second it first lowers the quality,
  // then goes back to the flat map at the same place.
  function watchSpeed(gap) {
    if (shown < 1 || !wanted) return;
    if (!running++) slow = 0;
    if (running < 4) return;
    slow += gap;
    const frames = running - 3;
    if (frames < 30 && !(frames >= 5 && slow > 1000)) return;
    if (slow / frames > 36) {
      if (simple) { glide = eased < 0.06; wanted = 0; } else { simple = true; room.simplify(); }
    }
    running = 0;
  }
  // Time spent in another tab is not a slow frame.
  document.addEventListener("visibilitychange", () => { running = 0; last = performance.now(); });

  // ---- Picking a seat ----
  function plan() {
    // The seats nearest yours sell first.
    const near = seats.filter(s => !s.sold && s !== mine)
      .map(s => [Math.hypot(s.x - mine.x, (s.y - mine.y) * 1.5) + (s.r * 7 + s.c * 13) % 10, s])
      .sort((a, b) => a[0] - b[0]).slice(0, 46);
    order = new Map(near.map(([, s], i) => [s, i]));
  }

  function pick(s) {
    if (!s || s.sold) return;
    mine = s;
    plan();
    document.querySelectorAll("[data-seat]").forEach(el => { el.textContent = seatName(s); });
    room?.drawTicket(s);
    $("seat-status").textContent = `You picked ${seatName(s)}.`;
    ask();
  }

  const nearestFree = (distance, skip) => seats.reduce((best, s) => {
    if (s.sold || s === skip) return best;
    const d = distance(s);
    return !best || d < best.d ? { s, d } : best;
  }, null).s;

  canvas.addEventListener("click", e => {
    if (progress() > 0.06) return;
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    // Taps on the words side of the room are not taps on a seat.
    if (x < box.x - 24 || x > box.x + box.w + 24 || y < box.y - 24 || y > box.y + box.h + 24) return;
    pick(nearestFree(s => { const at = seatAt(s); return (at.x - x) ** 2 + (at.y - y) ** 2; }));
  });

  canvas.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !room || shown < 1) return;
    let next = null;
    if (progress() < 0.06) {
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      const far = s => { const at = seatAt(s); return Math.hypot(at.x - x, at.y - y); };
      next = nearestFree(far);
      if (far(next) > 30) next = null;
    }
    if (next === hover) return;
    hover = next;
    room.moved();
    ask();
  });

  canvas.addEventListener("keydown", e => {
    const step = { ArrowLeft: [0, 1], ArrowRight: [0, -1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[e.key];
    if (!step || progress() > 0.06) return;
    e.preventDefault();
    let { r, c } = mine;
    do {
      r += step[0]; c += step[1];
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    } while (seats[r * COLS + c].sold);
    pick(seats[r * COLS + c]);
  });

  // Each press jumps to a different part of the room.
  const spots = [[0, 0], [15, 19], [5, 5], [0, 19], [15, 0], [10, 14]];
  let spot = 0;
  $("another").addEventListener("click", () => {
    const [r, c] = spots[spot++ % spots.length];
    pick(nearestFree(s => (s.r - r) ** 2 + (s.c - c) ** 2, mine));
  });

  // ---- Load test replay: 500 tries, 10 for each of 50 seats, one sold each ----
  const rush = $("rush"), rushCanvas = rush.querySelector("canvas"), q = rushCanvas.getContext("2d");
  const soldCount = $("sold-count"), takenCount = $("taken-count");
  const tries = Array.from({ length: 500 }, (_, i) => ({
    seat: i % 50, wins: i < 50, angle: random() * 6.283, delay: i < 50 ? random() * 0.15 : 0.15 + random() * 0.85, spread: random()
  }));
  let runStart = 0, runFrame = 0, played = false;

  function drawRush(now) {
    runFrame = 0;
    const rw = rushCanvas.clientWidth, rh = rushCanvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (rushCanvas.width !== Math.round(rw * d) || rushCanvas.height !== Math.round(rh * d)) {
      rushCanvas.width = Math.round(rw * d); rushCanvas.height = Math.round(rh * d);
    }
    q.setTransform(d, 0, 0, d, 0, 0);
    q.clearRect(0, 0, rw, rh);
    const time = scroll ? Math.max(0, (now - runStart) / 1000) : 9;
    const gap = Math.min(44, (rw - 40) / 10), size = gap * 0.68, far = Math.max(rw, rh) * 0.62;
    const at = i => [rw / 2 + (i % 10 - 4.5) * gap, rh / 2 + (Math.floor(i / 10) - 2) * gap];
    const dot = (x, y, radius, fill, alpha) => { q.globalAlpha = alpha; q.fillStyle = fill; q.beginPath(); q.arc(x, y, radius, 0, 7); q.fill(); };
    const filled = new Set();
    let sold = 0, taken = 0;
    for (const u of tries) {
      const [x, y] = at(u.seat), t = clamp((time - u.delay * 1.6) / 0.9);
      if (u.wins) {
        if (t >= 1) { sold++; filled.add(u.seat); }
        const away = (1 - ease(t)) * far;
        if (t > 0 && t < 1) dot(x + Math.cos(u.angle) * away, y + Math.sin(u.angle) * away, 3.5, C.mine, t);
      } else {
        const back = clamp((time - u.delay * 1.6 - 0.9) / 1.1);
        if (back > 0.05) taken++;
        const away = t < 1 ? lerp(far, size * 0.8, ease(t)) : lerp(size * 0.8, far * (0.8 + u.spread * 0.4), ease(back));
        if (t > 0 && back < 1) dot(x + Math.cos(u.angle) * away, y + Math.sin(u.angle) * away, 2.6, t < 1 ? C.free : C.cross, (t < 1 ? t : 1 - back) * 0.8);
      }
    }
    q.globalAlpha = 1;
    for (let i = 0; i < 50; i++) {
      const [x, y] = at(i);
      q.beginPath(); q.roundRect(x - size / 2, y - size / 2, size, size, 4);
      q.fillStyle = filled.has(i) ? C.mine : C.surface; q.fill();
      if (!filled.has(i)) { q.strokeStyle = C.free; q.lineWidth = 1.25; q.stroke(); }
    }
    soldCount.textContent = sold;
    takenCount.textContent = taken;
    if (time < 4) runFrame = requestAnimationFrame(drawRush);
  }

  function run() {
    cancelAnimationFrame(runFrame);
    rush.querySelector("svg").style.visibility = "hidden";
    rushCanvas.hidden = false;
    runStart = performance.now();
    runFrame = requestAnimationFrame(drawRush);
  }
  $("again").addEventListener("click", run);
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting || played || !scroll) return;
    played = true;
    watcher.disconnect();
    run();
  }, { threshold: 0.45 }).observe(rush);

  // ---- Closing ticket: starts on its back and turns over as you scroll ----
  const lastTicket = $("closing-ticket"), front = lastTicket.querySelector(".ticket-front"), back = lastTicket.querySelector(".ticket-back");
  let turned = 0, turnFrame = 0, turnedAt = 0, closingSeen = false;

  // 0 as the ticket comes into view, 1 when it is comfortably in view. The end is capped just
  // above the bottom of the page, so the ticket always finishes, however tall the window is.
  function turnGoal() {
    const top = lastTicket.getBoundingClientRect().top + scrollY, high = lastTicket.offsetHeight;
    const start = top - innerHeight + high * 0.15;
    const end = Math.min(top + high / 2 - innerHeight * 0.52, root.scrollHeight - innerHeight - 24);
    return clamp((scrollY - start) / Math.max(1, end - start));
  }

  function placeTicket() {
    const t = seg(turned, 0.08, 0.96), u = 1 - t, small = innerWidth < 1000;
    const side = extra => scroll ? `translateY(${(small ? 36 : -70) * u}px) rotateZ(${(small ? -7 : -14) * u}deg) rotateX(${18 * u}deg) rotateY(${180 * u}deg) scale(${0.8 + 0.2 * t})${extra}` : "";
    front.style.transform = side("");
    back.style.transform = side(" rotateY(180deg)");
    // The sides swap when the ticket is edge-on. backface-visibility let the front show through
    // in Safari's engine. Opacity keeps the seat readable to screen readers.
    front.style.opacity = scroll && u > 0.5 ? 0 : "";
    back.style.opacity = u > 0.5 ? "" : 0;
  }

  function turn(now) {
    turnFrame = 0;
    const goal = turnGoal(), gap = Math.min(50, now - turnedAt);
    turnedAt = now;
    turned = Math.abs(goal - turned) < 0.001 ? goal : lerp(goal, turned, 0.86 ** (gap / 16.7));
    placeTicket();
    if (turned !== goal) turnFrame = requestAnimationFrame(turn);
  }

  // Asks for a frame only while the section is on screen and the ticket is not where it should be.
  function askTurn() {
    if (turnFrame || !scroll || !closingSeen || turnGoal() === turned) return;
    turnedAt = performance.now();
    turnFrame = requestAnimationFrame(turn);
  }

  // Straight to the right place, with no movement.
  function settleTicket() {
    cancelAnimationFrame(turnFrame);
    turnFrame = 0;
    turned = turnGoal();
    placeTicket();
  }

  new IntersectionObserver(([entry]) => {
    closingSeen = entry.isIntersecting;
    if (closingSeen) askTurn(); else settleTicket();
  }).observe(lastTicket.closest(".closing"));

  // ---- Start ----
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Seat map demo. Use the arrow keys to move your seat.");
  canvas.tabIndex = 0;
  canvas.hidden = false;
  plan();
  measure();
  area.querySelector("img").style.visibility = "hidden";
  const resize = () => { resetWords(); measure(); loadRoom(); if (played && !runFrame) runFrame = requestAnimationFrame(drawRush); settleTicket(); };
  addEventListener("scroll", () => { if (scroll && stage.getBoundingClientRect().bottom > 0) ask(); askTurn(); }, { passive: true });
  addEventListener("resize", resize);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", resize);
  document.fonts.ready.then(measure);
  const whenIdle = () => (window.requestIdleCallback || setTimeout)(loadRoom);
  if (document.readyState === "complete") whenIdle();
  else addEventListener("load", whenIdle, { once: true });
})();
