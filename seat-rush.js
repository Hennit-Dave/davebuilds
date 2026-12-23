// The Matinee load test, replayed in 3D: 500 people rush 50 seats, one booking each.
// The page ships with flat seats and the final numbers. Three.js loads only when the
// scene is near the screen, and the flat seats stay if WebGL or the script fails.
const SEATS = 50, PEOPLE = 500, RUN_SECONDS = 5.4;

let threeScript;
function loadThree() {
  threeScript ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "assets/vendor/three.min.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return threeScript;
}

function initSeatRush(root) {
  const stage = root.querySelector(".seat-stage");
  const useFlatSeats = () => {
    stage.classList.remove("in-3d");
    root.querySelector(".seat-run").hidden = true;
  };
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    loadThree().then(() => buildSeatRush(root, stage, useFlatSeats)).catch(useFlatSeats);
  }, { rootMargin: "300px" });
  // Let the page finish loading first, so the text never waits for the scene.
  if (document.readyState === "complete") near.observe(stage);
  else window.addEventListener("load", () => near.observe(stage), { once: true });
}

// A rounded block, the shape of a seat back or base.
function seatBlock(THREE, width, height, depth, radius) {
  const shape = new THREE.Shape(), x = -width / 2, y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  const block = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 5
  });
  return block.translate(0, 0, -depth / 2);
}

function buildSeatRush(root, stage, useFlatSeats) {
  const { THREE } = window;
  const canvas = stage.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const button = root.querySelector(".seat-run button");
  const askedText = root.querySelector("[data-seat=asked]");
  const bookedText = root.querySelector("[data-seat=booked]");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
  const skylight = new THREE.HemisphereLight(undefined, undefined, 1.5);
  const keyLight = new THREE.DirectionalLight(undefined, 2.6);
  keyLight.position.set(-5, 9, 7);
  const rimLight = new THREE.DirectionalLight(undefined, 1.6);
  rimLight.position.set(6, 5, -9);
  scene.add(skylight, keyLight, rimLight);

  const back = seatBlock(THREE, 0.8, 0.86, 0.1, 0.2).rotateX(-0.16).translate(0, 0.62, -0.32);
  const base = seatBlock(THREE, 0.8, 0.62, 0.14, 0.14).rotateX(-Math.PI / 2).translate(0, 0.22, 0.04);
  const seatParts = [back, base].map(shape =>
    new THREE.InstancedMesh(shape, new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.05 }), SEATS));
  const people = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.5 }), PEOPLE);
  people.frustumCulled = false;
  scene.add(...seatParts, people);

  // Five curved rows of ten, each with an aisle line in front.
  const aisle = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 });
  const seats = [];
  for (let row = 0; row < 5; row++) {
    const radius = 9.5 + row * 1.3, y = row * 0.52, line = [];
    for (let column = 0; column < 10; column++) {
      const angle = (column - 4.5) * (1.06 / radius);
      seats.push({ x: Math.sin(angle) * radius, y, z: 9.5 - Math.cos(angle) * radius, turn: -angle });
    }
    for (let i = 0; i <= 48; i++) {
      const angle = (i / 48 - 0.5) * (14 / radius);
      line.push(new THREE.Vector3(Math.sin(angle) * (radius - 0.62), y, 9.5 - Math.cos(angle) * (radius - 0.62)));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), aisle));
  }

  const free = new THREE.Color(), sold = new THREE.Color(), mixed = new THREE.Color();
  const spot = new THREE.Object3D();
  // Rests on the finished result, to match the numbers, until a run starts.
  let crowd, wonAt, time = Infinity, running = false, played = false;
  let frame = 0, last = 0, counted = 0, distance = 15.5;
  let pointerX = 0, pointerY = 0, viewX = 0, viewY = 0;

  // Three.js cannot read CSS variables, so take the current theme's tokens from the page.
  function readColours() {
    const css = getComputedStyle(document.documentElement);
    const token = name => css.getPropertyValue(`--portfolio-color-${name}`).trim();
    free.set(token("secondary-container"));
    sold.set(token("primary"));
    rimLight.color.set(token("primary"));
    skylight.groundColor.set(token("shadow"));
    people.material.color.set(token("on-surface"));
    aisle.color.set(token("outline"));
  }

  // Ten people go for each seat; the first to arrive wins it.
  function planRush() {
    wonAt = Array(SEATS).fill(Infinity);
    crowd = Array.from({ length: PEOPLE }, (_, i) => {
      const seat = i % SEATS, start = Math.random() * 2.6, length = 0.95 + Math.random() * 0.5;
      wonAt[seat] = Math.min(wonAt[seat], start + length);
      return {
        seat, start, arrives: start + length, length,
        x: (Math.random() * 2 - 1) * 9, z: 5.2 + Math.random() * 2.6,
        drift: (Math.random() - 0.5) * 5, jump: 0.8 + Math.random() * 1.2
      };
    });
  }

  function placeSeat(seat, i) {
    const taken = Math.max(0, Math.min(1, (time - wonAt[i]) / 0.45));
    const pop = taken > 0 && taken < 1 ? Math.sin(taken * Math.PI) * 0.16 : 0;
    spot.position.set(seat.x, seat.y + pop, seat.z);
    spot.rotation.set(0, seat.turn, 0);
    spot.scale.setScalar(1 + pop * 0.5);
    spot.updateMatrix();
    mixed.copy(free).lerp(sold, taken);
    seatParts.forEach(part => { part.setMatrixAt(i, spot.matrix); part.setColorAt(i, mixed); });
  }

  function placePerson(person, i) {
    const seat = seats[person.seat];
    const progress = Math.max(0, Math.min(1, (time - person.start) / person.length));
    const ease = progress * progress * (3 - 2 * progress);
    let x = person.x + (seat.x - person.x) * ease;
    let y = -0.6 + (seat.y + 1.22) * ease + Math.sin(progress * Math.PI) * person.jump;
    let z = person.z + (seat.z + 0.05 - person.z) * ease;
    let size = progress > 0 ? 1 : 0.0001;
    if (time > person.arrives) {
      if (person.arrives === wonAt[person.seat]) size = 1.5;
      else {
        const fall = Math.min(time - person.arrives, 0.9);
        x += person.drift * fall;
        y += 2.6 * fall - 5.5 * fall * fall;
        z += 3.4 * fall;
        size = Math.max(0.0001, 1 - fall / 0.9);
      }
    }
    spot.position.set(x, y, z);
    spot.rotation.set(0, 0, 0);
    spot.scale.setScalar(size);
    spot.updateMatrix();
    people.setMatrixAt(i, spot.matrix);
  }

  function draw() {
    const zoom = distance / 15.5;
    camera.position.set(viewX * 5, (6.6 - viewY * 2) * zoom, 12.4 * zoom - 1);
    camera.lookAt(0, 0.9, -2.3);
    seats.forEach(placeSeat);
    crowd.forEach(placePerson);
    seatParts.forEach(part => { part.instanceMatrix.needsUpdate = true; part.instanceColor.needsUpdate = true; });
    people.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function showCounts(asked, booked) {
    askedText.textContent = asked;
    bookedText.textContent = booked;
  }

  function finish() {
    running = false;
    time = Infinity;
    showCounts(PEOPLE, SEATS);
    button.textContent = played ? "Run it again" : "Run it";
  }

  function nextFrame() { frame ||= requestAnimationFrame(tick); }

  function tick(now) {
    frame = 0;
    const step = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    if (running) {
      time += step;
      if (time > RUN_SECONDS) finish();
      else if (now - counted > 80) {
        counted = now;
        showCounts(crowd.filter(p => p.start <= time).length, wonAt.filter(at => at <= time).length);
      }
    }
    viewX += (pointerX - viewX) * 0.08;
    viewY += (pointerY - viewY) * 0.08;
    draw();
    if (running || Math.abs(pointerX - viewX) + Math.abs(pointerY - viewY) > 0.004) nextFrame();
    else last = 0;
  }

  function start() {
    if (running) return;
    planRush();
    if (still.matches) { played = true; finish(); draw(); return; }
    running = played = true;
    time = last = counted = 0;
    showCounts(0, 0);
    button.textContent = "Running";
    nextFrame();
  }

  function fit() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    distance = Math.max(15.5, 15.5 * (1.95 / camera.aspect));
    camera.updateProjectionMatrix();
    draw();
  }

  readColours();
  planRush();
  fit();
  stage.classList.add("in-3d");
  button.hidden = false;

  new ResizeObserver(fit).observe(stage);
  new MutationObserver(() => { readColours(); draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  canvas.addEventListener("webglcontextlost", () => { finish(); useFlatSeats(); });
  button.addEventListener("click", start);
  stage.addEventListener("pointermove", e => {
    if (still.matches || e.pointerType === "touch") return;
    const box = stage.getBoundingClientRect();
    pointerX = (e.clientX - box.left) / box.width - 0.5;
    pointerY = (e.clientY - box.top) / box.height - 0.5;
    nextFrame();
  });
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    if (!played && !still.matches) start();
  }, { threshold: 0.35 });
  seen.observe(stage);
}

document.querySelectorAll(".seat-rush").forEach(initSeatRush);
