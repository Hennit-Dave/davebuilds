// The story index includes only entries with a real case-study route.
/* exported renderStoryCards */
function renderStoryCards() {
  return PROJECTS.filter(p => p.storyUrl).map(p => {
    const image = p.storyImage ?? p.images?.[p.storyImageIndex ?? 0];
    const badges = p.storyBadges ?? p.badges;
    const stack = p.storyStack ?? p.stack;
    const meta = [p.readingTime, p.dateCompleted && `Completed ${p.dateCompleted}`].filter(Boolean).join(" · ");
    return `<article class="row story-row">
      <div class="story-row-title">
        <h2 class="text-headline-small">${escapeMarkup(p.name)}</h2>
        ${meta ? `<p class="quiet text-body-medium">${escapeMarkup(meta)}</p>` : ""}
      </div>
      <div class="story-row-copy">
        <p>${escapeMarkup(p.storyTeaser)}</p>
        ${badges?.length ? `<p class="quiet text-body-medium">${escapeMarkup(badges.join(", "))}</p>` : ""}
        <p class="quiet text-body-medium mono">${escapeMarkup(stack.join(", "))}</p>
        <a class="link" href="${escapeMarkup(p.storyUrl)}">Read story</a>
      </div>
      ${image ? `<div class="frame">${renderShot(image, "(max-width: 600px) calc(100vw - 48px), 300px", image.portrait ? "pan" : "")}</div>` : ""}
    </article>`;
  }).join("");
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const list = document.getElementById("story-list");
    if (list && !list.querySelector(".story-row")) list.innerHTML = renderStoryCards();
  });
}
