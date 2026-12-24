// ---------------------------------------------------------------------------
// index.html-specific behavior. Shared behavior (theme, mobile menu, footer)
// lives in common.js. Project data lives in data.js.
// ---------------------------------------------------------------------------

function renderProjects() {
  const list = document.getElementById("project-list");
  if (list && !list.querySelector("article")) list.innerHTML = PROJECTS.filter(p => p.featured).map(renderProjectCard).join("");
  const names = document.getElementById("project-names");
  if (names && !names.children.length) names.innerHTML = PROJECTS.filter(p => p.featured).map(renderProjectName).join("");
}

// ---------------------------------------------------------------------------
// Active nav link on scroll
// ---------------------------------------------------------------------------
function initActiveNav() {
  const links = document.querySelectorAll("[data-nav]");
  const sections = ["home", "projects", "about", "contact"]
    .map(id => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === `index.html#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px" });

  sections.forEach(s => io.observe(s));
}

// ---------------------------------------------------------------------------
// Project demos. Each plays through once when it comes into view, and stops for
// good as soon as the visitor takes over. With reduced motion it rests finished.
// ---------------------------------------------------------------------------
function playOnce(el, { last, delay, threshold, show }) {
  let step = 0, timer = 0, done = false;
  const go = next => { step = next; show(step); };
  const stop = () => { done = true; clearInterval(timer); };
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || timer || done) return;
    io.disconnect();
    timer = setInterval(() => {
      go(step + 1);
      if (step >= last) stop();
    }, delay);
  }, { threshold });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    done = true;
    go(last);
  } else io.observe(el);
  return { take: next => { stop(); go(typeof next === "function" ? next(step) : next); } };
}

function initRequestDemo() {
  const demo = document.querySelector("[data-demo=request]");
  if (!demo) return;
  const packet = demo.querySelector(".request-packet");
  const buttons = [...demo.querySelectorAll("button")];
  const player = playOnce(demo, {
    last: buttons.length - 1, delay: 1700, threshold: 0.5,
    show: step => {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === step)));
      packet.textContent = buttons[step].dataset.label;
      packet.style.setProperty("--at", buttons[step].dataset.at);
    }
  });
  buttons.forEach((b, i) => b.addEventListener("click", () => player.take(i)));
}

function initSwapDemo() {
  const demo = document.querySelector("[data-demo=swap]");
  if (!demo) return;
  const states = [
    ["Published", "Request swap"],
    ["Swap requested. Original shifts still apply.", "Approve as manager"],
    ["Approved. Shifts swapped.", "Start over"]
  ];
  const status = demo.querySelector(".swap-status");
  const button = demo.querySelector("button");
  const player = playOnce(demo, {
    last: states.length - 1, delay: 2000, threshold: 0.6,
    show: step => {
      [status.textContent, button.textContent] = states[step];
      demo.classList.toggle("swapped", step === states.length - 1);
    }
  });
  button.addEventListener("click", () => player.take(step => (step + 1) % states.length));
}

// ---------------------------------------------------------------------------
// The map pins beside "Open to remote roles". Each lands once when it comes into
// view, and ripples again on hover once it has settled.
// ---------------------------------------------------------------------------
function initPins() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".availability").forEach(line => {
    const pin = line.querySelector(".pin");
    pin.classList.add("waiting");
    new IntersectionObserver(([entry], io) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      pin.classList.replace("waiting", "landing");
    }, { threshold: 1 }).observe(line);
    pin.addEventListener("animationend", e => {
      if (e.animationName === "pin-hop") pin.classList.remove("landing", "hopping");
    });
    line.addEventListener("pointerenter", () => {
      if (!pin.matches(".waiting, .landing")) pin.classList.add("hopping");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  initActiveNav();
  initRequestDemo();
  initSwapDemo();
  initPins();
});
