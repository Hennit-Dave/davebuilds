// The dots beside "Selected work": one set of points that rearranges into a small
// picture for each featured project. They run through every project once when they
// come into view, then follow the project name being hovered or focused. Rota's shifts
// also trade places once its calendar has formed.
const DOT_COUNT = 300, DOT_GAP = 5.6, DOT_REACH = 46;

// Rota: 201 dots draw the calendar and 33 draw each of its three shifts.
const FRAME_DOTS = 201, SHIFTS = [[82, 112], [158, 166], [234, 220]];
// Each project has its own five-step scale, in hertz, that always sounds in tune.
const SCALES = {
  "matinee": [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3],
  "peerconnect": [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3],
  "rota": [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3]
};
const TRADE_AFTER = 1600, TRADE_TIME = 1200;

// Every picture is drawn on a 400 by 300 grid, as lines for the dots to sit on.
const DOT_PICTURES = (() => {
  const TURN = Math.PI * 2;
  const arc = (x, y, radius, from = 0, to = TURN, radiusY = radius) => Array.from({ length: 25 }, (_, i) => {
    const angle = from + (to - from) * i / 24;
    return [x + radius * Math.cos(angle), y + radiusY * Math.sin(angle)];
  });
  const person = x => [arc(x, 122, 26), arc(x, 206, 48, Math.PI, TURN, 42), [[x - 48, 206], [x + 48, 206]]];
  const frame = [[[64, 50], [336, 50], [336, 250], [64, 250], [64, 50]], [[64, 82], [336, 82]],
    ...Array.from({ length: 7 }, (_, day) => [[80 + day * 39, 66], [86 + day * 39, 66]])];
  const shift = ([x, y]) => spread([-6, 0, 6].map(by => [[x, y + by], [x + 84, y + by]]), 33);
  // Fifty seats in curved rows, six dots to a seat.
  const seats = Array.from({ length: 50 }, (_, i) => {
    const row = Math.floor(i / 10), across = i % 10 - 4.5;
    return [200 + across * (27 + row * 2) + Math.sign(across) * 8, 92 + row * 32 - across * across * 1.1];
  });

  return {
    "matinee": { size: 8, points: Array.from({ length: DOT_COUNT }, (_, i) => seats[Math.floor(i / 6)]) },
    "peerconnect": { size: 1.9, points: spread([...person(96), ...person(304), [[160, 150], [240, 150]], [[228, 140], [240, 150], [228, 160]]]) },
    "rota": {
      size: 1.9, stay: 4200, shifts: SHIFTS,
      points: [...spread(frame, FRAME_DOTS), ...SHIFTS.flatMap(shift)],
      tone: i => i < FRAME_DOTS ? "outline" : ["tertiary", "on-surface", "primary"][Math.floor((i - FRAME_DOTS) / 33)]
    }
  };
})();

// Places every dot evenly along the lines. Spare dots double up, so gaps stay visible.
function spread(lines, count = DOT_COUNT) {
  const pieces = [];
  let total = 0;
  lines.forEach(line => line.slice(1).forEach((end, i) => {
    const start = line[i], length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    if (!length) return;
    pieces.push({ start, end, from: total, length });
    total += length;
  }));
  const places = Math.min(count, Math.round(total / DOT_GAP));
  return Array.from({ length: count }, (_, i) => {
    const at = (Math.floor(i * places / count) + 0.5) / places * total;
    const { start, end, from, length } = pieces.findLast(piece => piece.from <= at);
    return [0, 1].map(k => start[k] + (end[k] - start[k]) * (at - from) / length);
  });
}

function initProjectDots() {
  const canvas = document.querySelector(".project-dots");
  const names = [...document.querySelectorAll(".project-names a")].filter(a => DOT_PICTURES[a.dataset.project]);
  const context = canvas?.getContext("2d");
  if (!context || !names.length) return;

  const sounds = createDotSounds(document.querySelector(".dots-sound"));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let picture = DOT_PICTURES[names[0].dataset.project], size = picture.size;
  let frame = 0, tour = 0, shownAt = 0, colours = {}, pointer = null, brushed = -1;
  let scale = SCALES[names[0].dataset.project];
  const dots = picture.points.map(([x, y], i) => ({ x, y, speedX: 0, speedY: 0, pull: 0.025 + 0.02 * Math.abs(Math.sin(i * 3.7)), colour: [0, 0, 0] }));
  const colourOf = i => colours[picture.tone?.(i) ?? "primary"];

  // Where a dot belongs right now. Each shift moves one place along, and the last
  // returns to the first place.
  function placeOf(i, since) {
    const [x, y] = picture.points[i], own = Math.floor((i - FRAME_DOTS) / 33);
    if (!picture.shifts || own < 0) return [x, y];
    const t = Math.max(0, Math.min(1, (since - TRADE_AFTER - own * 110) / TRADE_TIME));
    const ease = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    const from = picture.shifts[own], to = picture.shifts[(own + 1) % 3];
    const bow = Math.sin(ease * Math.PI) * (own === 2 ? -18 : 18);
    return [x + (to[0] - from[0]) * ease + bow, y + (to[1] - from[1]) * ease];
  }

  function draw() {
    const zoom = canvas.width / 400;
    context.setTransform(zoom, 0, 0, zoom, 0, 0);
    context.clearRect(0, 0, 400, 300);
    dots.forEach(dot => {
      context.fillStyle = `rgb(${dot.colour.map(Math.round)})`;
      context.beginPath();
      context.arc(dot.x, dot.y, size, 0, Math.PI * 2);
      context.fill();
    });
  }

  function rest() {
    dots.forEach((dot, i) => { [dot.x, dot.y] = placeOf(i, Infinity); dot.speedX = dot.speedY = 0; dot.colour = [...colourOf(i)]; });
    size = picture.size;
    draw();
  }

  // Dots spring towards the picture and step aside for the pointer.
  function tick(now) {
    frame = 0;
    shownAt ||= now;
    const since = now - shownAt;
    let moving = 0;
    size += (picture.size - size) * 0.09;
    dots.forEach((dot, i) => {
      let [x, y] = placeOf(i, since);
      if (pointer) {
        const awayX = dot.x - pointer.x, awayY = dot.y - pointer.y, distance = Math.hypot(awayX, awayY) || 1;
        const push = Math.max(0, DOT_REACH - distance) * 0.7 / distance;
        x += awayX * push;
        y += awayY * push;
      }
      dot.speedX = (dot.speedX + (x - dot.x) * dot.pull) * 0.76;
      dot.speedY = (dot.speedY + (y - dot.y) * dot.pull) * 0.76;
      const colour = colourOf(i);
      dot.colour = dot.colour.map((part, k) => part + (colour[k] - part) * 0.09);
      dot.x += dot.speedX;
      dot.y += dot.speedY;
      moving += Math.abs(dot.speedX) + Math.abs(dot.speedY);
    });
    draw();
    const trading = picture.shifts && since < TRADE_AFTER + TRADE_TIME + 400;
    if (trading || moving > 1.5 || Math.abs(picture.size - size) > 0.05) wake();
    else if (!pointer) rest();
  }
  function wake() { frame ||= requestAnimationFrame(tick); }

  function show(name) {
    names.forEach(a => a.classList.toggle("on", a === name));
    if (picture !== DOT_PICTURES[name.dataset.project]) shownAt = 0;
    picture = DOT_PICTURES[name.dataset.project];
    scale = SCALES[name.dataset.project];
    if (still.matches) rest();
    else wake();
  }
  // Scrolling can slide a name or the dots under a mouse that has not moved. Ignore that.
  let mouse = null;
  const unmoved = e => e.pointerType === "mouse" && e.screenX === mouse?.x && e.screenY === mouse.y;
  ["pointerdown", "pointermove"].forEach(type => document.addEventListener(type, e => { mouse = { x: e.screenX, y: e.screenY }; }));

  // Pressing a name points at it, focuses it and clicks it, so only the first is heard.
  let heard = null;
  const take = e => {
    const name = e.currentTarget;
    if (e.type === "pointerenter" && unmoved(e)) return;
    if (e.type === "click" && heard === name) return;
    clearTimeout(tour);
    seen.disconnect();
    show(name);
    if (e.type === "focus" && heard === name && !name.matches(":focus-visible")) return;
    heard = sounds.tune(scale) ? name : null;
  };
  names.forEach(a => ["pointerenter", "focus", "click"].forEach(type => a.addEventListener(type, take)));

  // Moving nearest to a new dot plays its note. The dots step aside, so measure from
  // where each one belongs.
  function brush() {
    const since = performance.now() - shownAt;
    let near = -1, closest = DOT_REACH / 2;
    dots.forEach((_, i) => {
      const [x, y] = placeOf(i, since), distance = Math.hypot(x - pointer.x, y - pointer.y);
      if (distance < closest) { closest = distance; near = i; }
    });
    if (near >= 0 && near !== brushed) sounds.note(scale, pointer.x / 400);
    brushed = near;
  }
  function touchDots(e) {
    if (still.matches || (e.type === "pointermove" && unmoved(e))) return;
    const box = canvas.getBoundingClientRect();
    pointer = { x: (e.clientX - box.left) * 400 / box.width, y: (e.clientY - box.top) * 300 / box.height };
    brush();
    wake();
  }
  const leaveDots = () => { if (pointer) { pointer = null; brushed = -1; wake(); } };
  ["pointerdown", "pointermove"].forEach(type => canvas.addEventListener(type, touchDots));
  ["pointerleave", "pointercancel"].forEach(type => canvas.addEventListener(type, leaveDots));

  // Canvas cannot read CSS variables, so take the current theme's tokens from the page.
  function readColours() {
    const css = getComputedStyle(canvas);
    colours = Object.fromEntries(["primary", "tertiary", "on-surface", "outline"].map(name => {
      const hex = css.getPropertyValue(`--portfolio-color-${name}`).trim();
      return [name, [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))];
    }));
    dots.forEach((dot, i) => { dot.colour = [...colourOf(i)]; });
  }
  new MutationObserver(() => { readColours(); draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  new ResizeObserver(() => {
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * density;
    canvas.height = canvas.clientWidth * 0.75 * density;
    draw();
  }).observe(canvas);

  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    let stop = 0;
    const next = () => {
      show(names[++stop % names.length]);
      if (stop < names.length) tour = setTimeout(next, picture.stay ?? 2200);
    };
    tour = setTimeout(next, 2200);
  }, { threshold: 0.5 });

  readColours();
  names[0].classList.add("on");
  if (!still.matches) seen.observe(canvas);
}

document.addEventListener("DOMContentLoaded", initProjectDots);
