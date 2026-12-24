// The dots beside "Selected work": one set of points that rearranges into a small
// picture for each featured project. They run through every project once when they
// come into view, then follow the project name being hovered or focused.
const DOT_COUNT = 300, DOT_GAP = 5.6, DOT_REACH = 46;

// Every picture is drawn on a 400 by 300 grid, as lines for the dots to sit on.
const DOT_PICTURES = (() => {
  const TURN = Math.PI * 2;
  const arc = (x, y, radius, from = 0, to = TURN, radiusY = radius) => Array.from({ length: 25 }, (_, i) => {
    const angle = from + (to - from) * i / 24;
    return [x + radius * Math.cos(angle), y + radiusY * Math.sin(angle)];
  });
  const curve = (a, b, c, d) => Array.from({ length: 17 }, (_, i) => {
    const t = i / 16, u = 1 - t;
    return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
  });
  const person = x => [arc(x, 122, 26), arc(x, 206, 48, Math.PI, TURN, 42), [[x - 48, 206], [x + 48, 206]]];
  const shift = (x, y, width) => [-6, 0, 6].map(by => [[x, y + by], [x + width, y + by]]);
  const brace = side => {
    const x = by => 200 + side * by;
    return [
      curve([x(76), 62], [x(118), 62], [x(108), 92], [x(108), 112]),
      curve([x(108), 112], [x(108), 140], [x(118), 150], [x(136), 150]),
      curve([x(136), 150], [x(118), 150], [x(108), 160], [x(108), 188]),
      curve([x(108), 188], [x(108), 208], [x(118), 238], [x(76), 238])
    ];
  };
  // Fifty seats in curved rows, six dots to a seat.
  const seats = Array.from({ length: 50 }, (_, i) => {
    const row = Math.floor(i / 10), across = i % 10 - 4.5;
    return [200 + across * (27 + row * 2) + Math.sign(across) * 8, 92 + row * 32 - across * across * 1.1];
  });

  return {
    "matinee": { size: 8, points: Array.from({ length: DOT_COUNT }, (_, i) => seats[Math.floor(i / 6)]) },
    "peerconnect": { size: 1.9, points: spread([...person(96), ...person(304), [[160, 150], [240, 150]], [[228, 140], [240, 150], [228, 160]]]) },
    "rota": { size: 1.9, points: spread([[[70, 60], [330, 60], [330, 240], [70, 240], [70, 60]], [[70, 94], [330, 94]], ...shift(92, 122, 90), ...shift(160, 164, 120), ...shift(222, 206, 84)]) },
    "freelance-marketplace-api": { size: 1.9, points: spread([...brace(-1), ...brace(1), arc(160, 150, 7), arc(200, 150, 7), arc(240, 150, 7)]) },
    "phunmix-delight": { size: 1.9, points: spread([[[110, 70], [290, 70], [200, 168], [110, 70]], [[132, 94], [268, 94]], [[200, 168], [200, 240]], [[156, 240], [244, 240]], [[214, 128], [262, 36]], arc(170, 108, 9)]) }
  };
})();

// Places every dot evenly along the lines. Spare dots double up, so gaps stay visible.
function spread(lines) {
  const pieces = [];
  let total = 0;
  lines.forEach(line => line.slice(1).forEach((end, i) => {
    const start = line[i], length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    if (!length) return;
    pieces.push({ start, end, from: total, length });
    total += length;
  }));
  const places = Math.min(DOT_COUNT, Math.round(total / DOT_GAP));
  return Array.from({ length: DOT_COUNT }, (_, i) => {
    const at = (Math.floor(i * places / DOT_COUNT) + 0.5) / places * total;
    const { start, end, from, length } = pieces.findLast(piece => piece.from <= at);
    return [0, 1].map(k => start[k] + (end[k] - start[k]) * (at - from) / length);
  });
}

function initProjectDots() {
  const canvas = document.querySelector(".project-dots");
  const names = [...document.querySelectorAll(".project-names a")].filter(a => DOT_PICTURES[a.dataset.project]);
  const context = canvas?.getContext("2d");
  if (!context || !names.length) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let picture = DOT_PICTURES[names[0].dataset.project], size = picture.size;
  let frame = 0, tour = 0, colour = "", pointer = null;
  const dots = picture.points.map(([x, y], i) => ({ x, y, speedX: 0, speedY: 0, pull: 0.025 + 0.02 * Math.abs(Math.sin(i * 3.7)) }));

  function draw() {
    const scale = canvas.width / 400;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, 400, 300);
    context.fillStyle = colour;
    context.beginPath();
    dots.forEach(dot => {
      context.moveTo(dot.x + size, dot.y);
      context.arc(dot.x, dot.y, size, 0, Math.PI * 2);
    });
    context.fill();
  }

  function rest() {
    dots.forEach((dot, i) => { [dot.x, dot.y] = picture.points[i]; dot.speedX = dot.speedY = 0; });
    size = picture.size;
    draw();
  }

  // Dots spring towards the picture and step aside for the pointer.
  function tick() {
    frame = 0;
    let moving = 0;
    size += (picture.size - size) * 0.09;
    dots.forEach((dot, i) => {
      let [x, y] = picture.points[i];
      if (pointer) {
        const awayX = dot.x - pointer.x, awayY = dot.y - pointer.y, distance = Math.hypot(awayX, awayY) || 1;
        const push = Math.max(0, DOT_REACH - distance) * 0.7 / distance;
        x += awayX * push;
        y += awayY * push;
      }
      dot.speedX = (dot.speedX + (x - dot.x) * dot.pull) * 0.76;
      dot.speedY = (dot.speedY + (y - dot.y) * dot.pull) * 0.76;
      dot.x += dot.speedX;
      dot.y += dot.speedY;
      moving += Math.abs(dot.speedX) + Math.abs(dot.speedY);
    });
    draw();
    if (moving > 1.5 || Math.abs(picture.size - size) > 0.05) wake();
    else if (!pointer) rest();
  }
  function wake() { frame ||= requestAnimationFrame(tick); }

  function show(name) {
    names.forEach(a => a.classList.toggle("on", a === name));
    picture = DOT_PICTURES[name.dataset.project];
    if (still.matches) rest();
    else wake();
  }
  const take = e => { clearInterval(tour); seen.disconnect(); show(e.currentTarget); };
  names.forEach(a => { a.addEventListener("pointerenter", take); a.addEventListener("focus", take); });

  canvas.addEventListener("pointermove", e => {
    if (still.matches || e.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    pointer = { x: (e.clientX - box.left) * 400 / box.width, y: (e.clientY - box.top) * 300 / box.height };
    wake();
  });
  canvas.addEventListener("pointerleave", () => { if (pointer) { pointer = null; wake(); } });

  // Canvas cannot read CSS variables, so take the current theme's token from the page.
  const readColour = () => { colour = getComputedStyle(canvas).getPropertyValue("--portfolio-color-primary").trim(); };
  new MutationObserver(() => { readColour(); draw(); })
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
    tour = setInterval(() => {
      show(names[++stop % names.length]);
      if (stop === names.length) clearInterval(tour);
    }, 2200);
  }, { threshold: 0.5 });

  readColour();
  names[0].classList.add("on");
  if (!still.matches) seen.observe(canvas);
}

document.addEventListener("DOMContentLoaded", initProjectDots);
