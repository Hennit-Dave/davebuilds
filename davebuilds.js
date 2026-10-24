// The story index includes only entries with a real case-study route.
/* exported renderStoryCards */
function renderStoryCards() {
  return PROJECTS.filter(p => p.storyUrl).map(p => {
    const image = p.images?.[p.storyImageIndex ?? 0];
    const badges = p.storyBadges ?? p.badges;
    const stack = p.storyStack ?? p.stack;
    const thumb = image ? renderProjectImage(image) : p.thumbnail
      ? `<div class="story-card-thumb"><img src="${escapeMarkup(p.thumbnail)}" alt="${escapeMarkup(p.thumbnailAlt)}" width="${p.thumbnailWidth}" height="${p.thumbnailHeight}" loading="lazy" decoding="async"></div>`
      : "";
    return `<article class="story-card glass">
      ${thumb}
      <div class="story-card-body">
        <h2 class="story-card-title">${escapeMarkup(p.name)}</h2>
        <p class="story-card-desc">${escapeMarkup(p.storyTeaser)}</p>
        ${badges?.length ? `<div class="project-status">${badges.map(b => `<span class="status-badge">${escapeMarkup(b)}</span>`).join("")}</div>` : ""}
        <div class="project-tags">${stack.map(t => `<span>${escapeMarkup(t)}</span>`).join("")}</div>
        ${p.dateCompleted ? `<p class="story-card-meta">${escapeMarkup(p.readingTime)} · Completed ${escapeMarkup(p.dateCompleted)}</p>` : p.readingTime ? `<p class="story-card-meta">${escapeMarkup(p.readingTime)}</p>` : ""}
        <a class="story-card-cta" href="${escapeMarkup(p.storyUrl)}">Read story ${heroicon("arrow-right", "story-arrow")}</a>
      </div>
    </article>`;
  }).join("");
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("story-grid");
    if (grid && !grid.querySelector(".story-card")) grid.innerHTML = renderStoryCards();
    initReveal();
  });
}
