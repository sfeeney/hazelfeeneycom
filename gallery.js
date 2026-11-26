/* ==========================================================================
   Interactive Sculpture Gallery & Museum Lightbox
   ========================================================================== */

(function () {
  "use strict";

  const items = Array.isArray(window.GALLERY_ITEMS) ? window.GALLERY_ITEMS : [];
  const grid = document.getElementById("gallery-grid");
  const countLabel = document.getElementById("filter-count");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const lightbox = document.getElementById("gallery-lightbox");

  if (!grid || !lightbox || !items.length) return;

  const lbImg = lightbox.querySelector("[data-lb-img]");
  const lbCategory = lightbox.querySelector("[data-lb-category]");
  const lbTitle = lightbox.querySelector("[data-lb-title]");
  const lbDesc = lightbox.querySelector("[data-lb-desc]");
  const lbMedium = lightbox.querySelector("[data-lb-medium]");
  const lbCounter = lightbox.querySelector("[data-lb-counter]");
  const lbEnquire = lightbox.querySelector("[data-lb-enquire]");
  const lbClose = lightbox.querySelector("[data-lb-close]");
  const lbPrev = lightbox.querySelector("[data-lb-prev]");
  const lbNext = lightbox.querySelector("[data-lb-next]");

  let activeCategory = "all";
  let filteredItems = items.slice();
  let activeLightboxIndex = 0;
  let lastFocused = null;
  let touchStartX = null;

  function imagePath(item) {
    return "./images/" + item.fileName + "." + item.fileType;
  }

  function updateCounts() {
    const bronzeCount = items.filter(function (i) { return i.category === "Bronze"; }).length;
    const ceramicCount = items.filter(function (i) { return i.category === "Ceramic"; }).length;

    filterButtons.forEach(function (btn) {
      const f = btn.getAttribute("data-filter");
      if (f === "all") btn.textContent = "All Works (" + items.length + ")";
      else if (f === "Bronze") btn.textContent = "Bronzes (" + bronzeCount + ")";
      else if (f === "Ceramic") btn.textContent = "Ceramics (" + ceramicCount + ")";
    });
  }

  function renderGrid() {
    filteredItems = activeCategory === "all"
      ? items.slice()
      : items.filter(function (item) { return item.category === activeCategory; });

    grid.innerHTML = "";

    filteredItems.forEach(function (item, idx) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "artwork-card";
      card.setAttribute("aria-label", "View " + item.title + " (" + item.category + ")");

      const badgeClass = item.category.toLowerCase();
      card.innerHTML =
        '<div class="artwork-frame">' +
          '<img src="' + imagePath(item) + '" alt="' + escapeHtml(item.alt) + '" width="360" height="540" loading="lazy" decoding="async">' +
          '<span class="artwork-badge ' + badgeClass + '">' + escapeHtml(item.category) + '</span>' +
        '</div>' +
        '<div class="artwork-info">' +
          '<span class="artwork-title">' + escapeHtml(item.title) + '</span>' +
          '<span class="artwork-sub">' + escapeHtml(item.description) + '</span>' +
        '</div>';

      card.addEventListener("click", function () {
        openLightbox(idx);
      });

      grid.appendChild(card);
    });

    if (countLabel) {
      countLabel.textContent =
        "Showing " + filteredItems.length + (filteredItems.length === 1 ? " sculpture" : " sculptures");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function preloadAdjacent(index) {
    if (filteredItems.length < 2) return;
    const prevItem = filteredItems[(index - 1 + filteredItems.length) % filteredItems.length];
    const nextItem = filteredItems[(index + 1) % filteredItems.length];
    [prevItem, nextItem].forEach(function (it) {
      const img = new Image();
      img.src = imagePath(it);
    });
  }

  function renderLightboxItem(index) {
    activeLightboxIndex = (index + filteredItems.length) % filteredItems.length;
    const item = filteredItems[activeLightboxIndex];

    lbImg.src = imagePath(item);
    lbImg.alt = item.alt;
    lbCategory.textContent = item.category;
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.description;
    lbMedium.textContent = item.medium;
    lbCounter.textContent = (activeLightboxIndex + 1) + " of " + filteredItems.length;

    const pieceLabel = item.title + " (" + item.category + ")";
    lbEnquire.href = "contact.html?piece=" + encodeURIComponent(pieceLabel);

    preloadAdjacent(activeLightboxIndex);
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    renderLightboxItem(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  /* Filter clicks */
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCategory = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (b) {
        const isSelected = b === btn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-pressed", String(isSelected));
      });
      renderGrid();
    });
  });

  /* Lightbox controls */
  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () {
    renderLightboxItem(activeLightboxIndex - 1);
  });
  lbNext.addEventListener("click", function () {
    renderLightboxItem(activeLightboxIndex + 1);
  });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  lightbox.addEventListener(
    "touchstart",
    function (e) {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    function (e) {
      if (touchStartX === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 45) {
        renderLightboxItem(dx < 0 ? activeLightboxIndex + 1 : activeLightboxIndex - 1);
      }
    },
    { passive: true }
  );

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") renderLightboxItem(activeLightboxIndex - 1);
    else if (e.key === "ArrowRight") renderLightboxItem(activeLightboxIndex + 1);
  });

  /* Initialise from URL query params (?category=Bronze|Ceramic & ?img=0..38) */
  const params = new URLSearchParams(window.location.search);
  const paramCategory = params.get("category");
  if (paramCategory) {
    const matchBtn = filterButtons.find(function (b) {
      return b.getAttribute("data-filter").toLowerCase() === paramCategory.toLowerCase();
    });
    if (matchBtn) {
      activeCategory = matchBtn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        const isSelected = b === matchBtn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-pressed", String(isSelected));
      });
    }
  }

  updateCounts();
  renderGrid();

  const imgParam = params.get("img");
  if (imgParam !== null && /^\d+$/.test(imgParam)) {
    const idx = parseInt(imgParam, 10);
    if (idx >= 0 && idx < items.length) {
      const targetItem = items[idx];
      const filteredIdx = filteredItems.indexOf(targetItem);
      if (filteredIdx !== -1) {
        openLightbox(filteredIdx);
      }
    }
  }
})();
