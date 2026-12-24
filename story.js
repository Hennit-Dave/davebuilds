// ---------------------------------------------------------------------------
// Shared behavior for every davebuilds-*.html story page:
// table-of-contents scrollspy and mobile TOC toggle. Reading progress is pure CSS (.scroll-progress, no JS needed).
// ---------------------------------------------------------------------------

function initTocScrollspy() {
  const links = document.querySelectorAll("[data-toc]");
  const sections = Array.from(links)
    .map(l => document.getElementById(l.getAttribute("href").slice(1)))
    .filter(Boolean);
  if (!sections.length) return;

  // The blue dot sits beside whichever link is active.
  const dot = document.querySelector(".toc-dot");
  const placeDot = () => {
    const link = document.querySelector("[data-toc].active");
    if (link) dot.style.setProperty("--at", `${link.offsetTop + link.offsetHeight / 2}px`);
  };
  const setActive = id => {
    links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
    placeDot();
  };
  setActive(sections[0].id);
  // Runs again when the list opens on phones, wraps or loads its font.
  new ResizeObserver(placeDot).observe(dot.parentElement);

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: "-15% 0px -70% 0px" });

  sections.forEach(s => io.observe(s));
}

function initTocToggle() {
  const toc = document.querySelector(".case-toc");
  const toggle = document.querySelector(".toc-button");
  if (!toc || !toggle) return;

  toggle.addEventListener("click", () => {
    const open = toc.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  toc.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    toc.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  initTocScrollspy();
  initTocToggle();
});
