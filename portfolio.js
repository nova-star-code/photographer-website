/**
 * Portfolio data.
 *
 * To replace with real photos: edit each category's `photos` array.
 * Each photo entry: { src: '/path/to/photo.jpg', alt: 'description' }
 * The cover image is shown on the category card.
 */
function makePhotos(seed, count) {
  const sizes = ["400/520", "520/380", "400/400", "400/600", "600/400", "500/420"];
  return Array.from({ length: count }, (_, i) => ({
    src: `https://picsum.photos/seed/${seed}-${i + 1}/${sizes[i % sizes.length]}`,
    alt: `${seed} photograph ${i + 1}`,
  }));
}

const portfolio = [
  {
    id: "portrait",
    title: "Portrait",
    cover: "https://picsum.photos/seed/portrait-cover-x/1600/1000",
    photos: makePhotos("portrait", 12),
  },
  {
    id: "street",
    title: "Street",
    cover: "https://picsum.photos/seed/street-cover-x/1600/1000",
    photos: makePhotos("street", 18),
  },
  {
    id: "travel",
    title: "Travel",
    cover: "https://picsum.photos/seed/travel-cover-x/1600/1000",
    photos: makePhotos("travel", 15),
  },
  {
    id: "event",
    title: "Event / Lifestyle",
    cover: "https://picsum.photos/seed/event-cover-x/1600/1000",
    photos: makePhotos("event", 10),
  },
];

// -- Rendering & interaction ------------------------------------------------

const grid = document.getElementById("portfolio-grid");
const expanded = document.getElementById("portfolio-expanded");

if (grid && expanded) {
  let activeId = null;
  let pendingTimer = null;

  function escape(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCards() {
    grid.innerHTML = portfolio
      .map(
        (cat) => `
      <button class="category-card" data-id="${escape(cat.id)}" type="button" aria-expanded="false">
        <div class="category-card__image" style="background-image: url('${escape(cat.cover)}')"></div>
        <div class="category-card__overlay" aria-hidden="true"></div>
        <div class="category-card__content">
          <h3 class="category-card__title">${escape(cat.title)}</h3>
          <span class="category-card__count">${cat.photos.length} photos</span>
        </div>
      </button>
    `
      )
      .join("");
  }

  function renderExpanded(cat) {
    expanded.innerHTML = `
      <div class="portfolio__expanded-head">
        <div>
          <span class="portfolio__expanded-eyebrow">Viewing</span>
          <h3 class="portfolio__expanded-title">${escape(cat.title)}</h3>
          <span class="portfolio__expanded-count">${cat.photos.length} photos</span>
        </div>
        <button class="portfolio__close" type="button" aria-label="Close ${escape(cat.title)} gallery">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="portfolio__photos">
        ${cat.photos
          .map(
            (p, i) => `
          <a class="photo-card" href="${escape(p.src)}" data-index="${i}" target="_blank" rel="noopener">
            <img loading="lazy" src="${escape(p.src)}" alt="${escape(p.alt || "")}">
          </a>
        `
          )
          .join("")}
      </div>
    `;
  }

  function updateCardStates(id) {
    grid.querySelectorAll(".category-card").forEach((card) => {
      const isActive = card.dataset.id === id;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-expanded", isActive ? "true" : "false");
    });
  }

  function openCategory(id, { animate = true } = {}) {
    const cat = portfolio.find((c) => c.id === id);
    if (!cat) return;

    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }

    const switching = activeId !== null && activeId !== id;
    const delay = switching && animate ? 250 : 0;

    if (switching) expanded.classList.remove("is-open");

    pendingTimer = setTimeout(() => {
      renderExpanded(cat);
      expanded.hidden = false;
      requestAnimationFrame(() => {
        expanded.classList.add("is-open");
      });
      pendingTimer = null;
    }, delay);

    activeId = id;
    updateCardStates(id);
  }

  function closeCategory() {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    expanded.classList.remove("is-open");
    activeId = null;
    updateCardStates(null);
    pendingTimer = setTimeout(() => {
      expanded.innerHTML = "";
      expanded.hidden = true;
      pendingTimer = null;
    }, 350);
  }

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".category-card");
    if (!card) return;
    const id = card.dataset.id;
    if (id === activeId) {
      closeCategory();
    } else {
      openCategory(id);
      // Smooth-scroll the expanded view into a comfortable position
      setTimeout(() => {
        expanded.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    }
  });

  expanded.addEventListener("click", (e) => {
    if (e.target.closest(".portfolio__close")) {
      closeCategory();
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const photoLink = e.target.closest(".photo-card");
    if (photoLink) {
      e.preventDefault();
      const idx = parseInt(photoLink.dataset.index, 10);
      if (Number.isFinite(idx)) openLightbox(activeId, idx);
    }
  });

  // ---- Lightbox -----------------------------------------------------------
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = lightbox?.querySelector(".lightbox__image");
  const lightboxCaption = lightbox?.querySelector(".lightbox__caption");
  const lightboxCounter = lightbox?.querySelector(".lightbox__counter");
  let lightboxCat = null;
  let lightboxIdx = 0;
  let lightboxCloseTimer = null;

  function renderLightbox() {
    if (!lightboxCat) return;
    const photo = lightboxCat.photos[lightboxIdx];
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt || "";
    lightboxCaption.textContent = photo.alt || "";
    lightboxCounter.textContent = `${lightboxIdx + 1} / ${lightboxCat.photos.length}`;
    // Preload neighbours for snappy navigation
    const n = lightboxCat.photos.length;
    const nextSrc = lightboxCat.photos[(lightboxIdx + 1) % n].src;
    const prevSrc = lightboxCat.photos[(lightboxIdx - 1 + n) % n].src;
    new Image().src = nextSrc;
    new Image().src = prevSrc;
  }

  function openLightbox(categoryId, idx) {
    const cat = portfolio.find((c) => c.id === categoryId);
    if (!cat) return;
    if (lightboxCloseTimer) {
      clearTimeout(lightboxCloseTimer);
      lightboxCloseTimer = null;
    }
    lightboxCat = cat;
    lightboxIdx = idx;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
  }

  function closeLightbox() {
    if (!lightboxCat) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    lightboxCloseTimer = setTimeout(() => {
      lightbox.hidden = true;
      lightboxImg.src = "";
      lightboxCat = null;
      lightboxCloseTimer = null;
    }, 250);
  }

  function lightboxNext() {
    if (!lightboxCat) return;
    lightboxIdx = (lightboxIdx + 1) % lightboxCat.photos.length;
    renderLightbox();
  }

  function lightboxPrev() {
    if (!lightboxCat) return;
    const n = lightboxCat.photos.length;
    lightboxIdx = (lightboxIdx - 1 + n) % n;
    renderLightbox();
  }

  if (lightbox) {
    lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".lightbox__prev").addEventListener("click", lightboxPrev);
    lightbox.querySelector(".lightbox__next").addEventListener("click", lightboxNext);
    // Click on dark backdrop (but not on image / controls) closes
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox__stage")) {
        closeLightbox();
      }
    });
  }

  // Keyboard: Esc closes lightbox first; if no lightbox, closes category.
  // Arrows navigate lightbox.
  document.addEventListener("keydown", (e) => {
    if (lightboxCat) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") lightboxNext();
      else if (e.key === "ArrowLeft") lightboxPrev();
      return;
    }
    if (e.key === "Escape" && activeId !== null) closeCategory();
  });

  renderCards();
}
