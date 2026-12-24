// ---------------------------------------------------------------------------
// Shared across every page (index.html, davebuilds.html, davebuilds-*.html):
// theme switch, mobile menu, page transitions, footer back-to-top, footer year.
// Page-specific behavior (project rendering, TOC scrollspy, etc.) lives in
// that page's own script.
// ---------------------------------------------------------------------------

// Initial data-theme is already set by the inline anti-flash script in
// <head> (reads localStorage, falls back to prefers-color-scheme) — this
// only wires up the sun and moon switch and keeps the page live-synced to the
// OS/browser theme afterward.
function initTheme() {
  const root = document.documentElement;
  const choices = document.querySelectorAll("[data-set-theme]");

  let chosen;
  const applyTheme = (theme) => {
    chosen = theme;
    root.setAttribute("data-theme", theme);
    choices.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.setTheme === theme)));
  };

  applyTheme(root.getAttribute("data-theme") || "dark");

  // The chosen theme opens as a circle growing from the button pressed (styles.css).
  // Without support, or with reduced motion, the colours just change.
  let latest;
  const openTheme = (theme, button) => {
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(theme);
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    root.style.setProperty("--open-x", `${left + width / 2}px`);
    root.style.setProperty("--open-y", `${top + height / 2}px`);
    root.classList.add("theme-opening");
    const opening = latest = document.startViewTransition(() => applyTheme(theme));
    opening.ready.catch(() => { /* A quicker second press skipped this one. */ });
    opening.finished.finally(() => { if (opening === latest) root.classList.remove("theme-opening"); });
  };

  choices.forEach(button => button.addEventListener("click", () => {
    const { setTheme } = button.dataset;
    if (setTheme === chosen) return;
    chosen = setTheme;
    try { localStorage.setItem("theme", setTheme); } catch { /* Theme still works without storage. */ }
    openTheme(setTheme, button);
  }));

  // Live-follow the device/browser theme in real time, in both directions.
  // The switch still lets you flip it instantly for the current view,
  // but the next real OS/browser theme change always takes over again —
  // it's treated as the user's latest, most deliberate signal.
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  darkQuery.addEventListener("change", (e) => {
    const next = e.matches ? "dark" : "light";
    try { localStorage.setItem("theme", next); } catch { /* Theme still works without storage. */ }
    applyTheme(next);
  });
}

function initMobileMenu() {
  const btn = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const desktop = window.matchMedia("(min-width: 761px)");
  if (!btn || !menu) return;

  const close = (restoreFocus = false) => {
    menu.hidden = true;
    menu.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Open menu");
    if (restoreFocus) btn.focus();
  };
  const open = () => {
    if (desktop.matches) return;
    menu.hidden = false;
    menu.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Close menu");
  };
  btn.addEventListener("click", () => menu.hidden ? open() : close());
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => close()));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !menu.hidden) close(true);
  });
  document.addEventListener("click", e => {
    if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close();
  });
  desktop.addEventListener("change", () => {
    const focusWasInMenu = menu.contains(document.activeElement) || document.activeElement === btn;
    close();
    if (desktop.matches && focusWasInMenu) document.querySelector(".nav-links a")?.focus();
  });
  close();
}

function initFooter() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const topBtn = document.querySelector(".footer-top");
  if (topBtn) {
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-availability]").forEach(el => {
    el.textContent = SITE.availability;
  });
  initTheme();
  initMobileMenu();
  initFooter();
});

// Opening a story: the row's title and picture take the names the story page uses
// for its own (styles.css), so the browser moves one into the other. The names stay
// on the row, so going back plays the same move in reverse.
window.addEventListener("pageswap", e => {
  const to = e.viewTransition && e.activation?.entry?.url;
  if (!to || document.querySelector(".case-head")) return;
  const path = new URL(to).pathname;
  document.querySelectorAll(".moves-title, .moves-shot").forEach(el => el.classList.remove("moves-title", "moves-shot"));
  const row = [...document.querySelectorAll(".row a, .project-panel a")].find(a => a.pathname === path)?.closest(".row, .project-panel");
  row?.querySelector("h2, h3").classList.add("moves-title");
  row?.querySelector(".frame, .project-stage > :first-child")?.classList.add("moves-shot");
});
