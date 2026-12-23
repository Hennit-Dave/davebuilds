// Pure rendering functions shared by the browser and static build.
/* exported renderProjectCard, renderSeatRush, renderProjectImage, renderShot, escapeMarkup, heroicon */
function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderProjectImage(image, sizes = "(max-width: 600px) calc(100vw - 48px), (max-width: 1100px) 45vw, 380px") {
  return `<figure class="project-figure${image.portrait ? " portrait" : ""}">
    <a href="${escapeMarkup(image.srcset.split(", ").at(-1).split(" ")[0])}" aria-label="View full screenshot: ${escapeMarkup(image.alt)}">
      <img src="${escapeMarkup(image.src)}" srcset="${escapeMarkup(image.srcset)}"
        sizes="${sizes}" width="${image.width}" height="${image.height}"
        alt="${escapeMarkup(image.alt)}" loading="lazy" decoding="async">
    </a>
    <figcaption>${escapeMarkup(image.caption)}</figcaption>
  </figure>`;
}

// Heroicons v2 outline arrows (MIT), inlined so cards need no icon font or request.
const HEROICON_PATHS = {
  "arrow-right": "M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3",
  "arrow-up-right": "m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25"
};
function heroicon(name, extraClass = "") {
  return `<svg class="icon${extraClass ? ` ${extraClass}` : ""}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${HEROICON_PATHS[name]}"/></svg>`;
}

function renderShot(image, sizes, className = "") {
  return `<img${className ? ` class="${className}"` : ""} src="${escapeMarkup(image.src)}" srcset="${escapeMarkup(image.srcset)}" sizes="${sizes}" width="${image.width}" height="${image.height}" alt="${escapeMarkup(image.alt)}" loading="lazy" decoding="async">`;
}

function renderProjectLinks(p) {
  const links = p.links ?? [
    p.liveDemo && { label: "Live site", url: p.liveDemo },
    p.github && { label: "GitHub", url: p.github }
  ].filter(Boolean);
  return `<div class="link-row">${[
    p.storyUrl && { label: "Read case study", url: p.storyUrl }, ...links
  ].filter(Boolean).map(link => `<a class="link" href="${escapeMarkup(link.url)}">${escapeMarkup(link.label)}</a>`).join("")}</div>`;
}

// Step text, the label that travels between the two people, and where it stops (0 student, 100 tutor).
const REQUEST_STEPS = [
  ["A student posts a help request for a subject.", "Help request", 0],
  ["Tutors who offer that subject get an in-app notification.", "Notification", 100],
  ["One tutor claims the request. That creates a booking.", "Booking", 100],
  ["The requester picks a time from the tutor's availability.", "Time", 0],
  ["They chat in the app, then meet on an embedded video call.", "Video call", 50],
  ["Afterwards they rate each other.", "Ratings", 50]
];

const DEMOS = {
  request: () => `<div class="request-demo" data-demo="request">
      <div>
        <div class="request-ends text-body-medium"><span>Student</span><span>Tutor</span></div>
        <div class="request-track"><span class="request-packet" style="--at: 0">${REQUEST_STEPS[0][1]}</span></div>
      </div>
      <ol class="request-steps">${REQUEST_STEPS.map(([text, label, at], i) => `<li><button class="text-body-medium" type="button" aria-pressed="${i === 0}" data-label="${escapeMarkup(label)}" data-at="${at}"><span class="mono">${i + 1}</span><span>${escapeMarkup(text)}</span></button></li>`).join("")}</ol>
    </div>`,
  swap: () => `<div class="swap-demo text-body-medium" data-demo="swap">
      <div class="swap-shifts">
        <span>Saturday, 09:00 to 17:00</span>
        <div class="swap-person">Dave Hennit</div>
        <span>Sunday, 12:00 to 20:00</span>
        <div class="swap-person">Dave Testin</div>
      </div>
      <p class="swap-status mono" aria-live="polite">Published</p>
      <button class="btn btn-ghost" type="button">Request swap</button>
      <p class="swap-note">A swap request shows straight away, and the original shift still applies until a manager approves, so nobody turns up to the wrong shift.</p>
    </div>`
};

// How far each phone screen drifts while the page scrolls.
const DRIFTS = ["drift-a", "drift-b", "drift-c"];

function renderProjectCard(p) {
  if (p.home === "row") {
    const image = p.images[p.storyImageIndex ?? 0];
    return `<article class="row project-row" aria-labelledby="project-${p.slug}">
    <h3 class="text-title-large" id="project-${p.slug}">${escapeMarkup(p.name)}</h3>
    <div class="project-row-copy">
      <p>${escapeMarkup(p.description)}</p>
      <p class="quiet">${escapeMarkup(p.role)}</p>
      ${renderProjectLinks(p)}
    </div>
    <div class="frame">${renderShot(image, "200px")}</div>
  </article>`;
  }
  const images = p.images ?? [];
  const shots = images.map((image, i) => renderShot(image, images.length > 1 ? "(max-width: 880px) 30vw, 210px" : "210px", `drift ${DRIFTS[i % 3]}`)).join("");
  return `<article class="project-panel" aria-labelledby="project-${p.slug}">
    <div class="project-copy rise">
      <h3 class="text-headline-large" id="project-${p.slug}">${escapeMarkup(p.name)}</h3>
      <p>${escapeMarkup(p.description)}</p>
      <p class="quiet"><strong>My role</strong><br>${escapeMarkup(p.role)}</p>
      ${p.note ? `<p class="quiet">${escapeMarkup(p.note)}</p>` : ""}
      <p class="quiet text-body-medium mono">${escapeMarkup(p.stack.join(", "))}</p>
      ${renderProjectLinks(p)}
    </div>
    <div class="project-stage${images.length > 1 ? " project-screens" : ""}">${shots}${p.demo ? DEMOS[p.demo]() : ""}</div>
  </article>`;
}

// The Matinee load test: flat seats and final numbers, upgraded to 3D by seat-rush.js.
function renderSeatRush() {
  return `<div class="seat-stage" role="img" aria-label="Fifty cinema seats. 500 virtual users rush them at once: 50 bookings, zero double bookings.">
      <div class="seat-grid" aria-hidden="true"></div>
      <canvas aria-hidden="true"></canvas>
    </div>
    <div class="seat-counts">
      <p><span class="text-headline-large" data-seat="asked">500</span><span class="quiet text-body-medium">virtual users</span></p>
      <p><span class="text-headline-large seat-booked" data-seat="booked">50</span><span class="quiet text-body-medium">bookings</span></p>
      <p><span class="text-headline-large">0</span><span class="quiet text-body-medium">double bookings</span></p>
      <div class="seat-run"><button class="btn btn-ghost" type="button" hidden>Run it</button></div>
    </div>`;
}
