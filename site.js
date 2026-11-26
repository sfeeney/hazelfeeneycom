/* ==========================================================================
   Shared Site Interactions — Navigation, Spam-Safe Email & Studio Lightbox
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");

  if (navToggle && siteNav) {
    const closeNav = function () {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && siteNav.classList.contains("open")) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Spam-Resistant Email Assembly (enquiries@hazelfeeney.com)
     Assembled client-side on interaction so scrapers don't harvest mailto:.
     ------------------------------------------------------------------------ */
  function getEmailAddress() {
    const user = "enquiries";
    const domain = ["hazelfeeney", "com"].join(".");
    return user + "@" + domain;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedPiece = params.get("piece");

  const pieceBanner = document.getElementById("piece-context");
  const pieceNameSpan = document.getElementById("piece-context-name");
  if (pieceBanner && pieceNameSpan && requestedPiece) {
    pieceNameSpan.textContent = requestedPiece;
    pieceBanner.classList.add("visible");
  }

  document.querySelectorAll("[data-email-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const addr = getEmailAddress();
      const subject = requestedPiece
        ? "Enquiry about " + requestedPiece
        : "Enquiry — Hazel Feeney Ceramics and Bronzes";
      window.location.href = "mailto:" + addr + "?subject=" + encodeURIComponent(subject);
    });
  });

  document.querySelectorAll("[data-email-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const addr = getEmailAddress();
      const feedback = document.getElementById("copy-feedback");

      function showMessage(msg) {
        if (feedback) {
          feedback.textContent = msg;
          setTimeout(function () {
            feedback.textContent = "";
          }, 3000);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          function () {
            showMessage("Email address copied to clipboard.");
          },
          function () {
            showMessage("Email: " + addr);
          }
        );
      } else {
        showMessage("Email: " + addr);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Studio Photo Lightbox (used on contact.html)
     ------------------------------------------------------------------------ */
  const studioButtons = Array.from(document.querySelectorAll("[data-studio-photo]"));
  const studioLightbox = document.getElementById("studio-lightbox");

  if (studioButtons.length && studioLightbox) {
    const lbImg = studioLightbox.querySelector("[data-lb-img]");
    const lbCaption = studioLightbox.querySelector("[data-lb-caption]");
    const lbCounter = studioLightbox.querySelector("[data-lb-counter]");
    const lbClose = studioLightbox.querySelector("[data-lb-close]");
    const lbPrev = studioLightbox.querySelector("[data-lb-prev]");
    const lbNext = studioLightbox.querySelector("[data-lb-next]");

    let currentIndex = 0;
    let lastFocused = null;
    let touchStartX = null;

    function renderStudioPhoto(index) {
      currentIndex = (index + studioButtons.length) % studioButtons.length;
      const btn = studioButtons[currentIndex];
      lbImg.src = btn.getAttribute("data-src");
      lbImg.alt = btn.getAttribute("data-alt") || "Studio photograph";
      lbCaption.textContent = btn.getAttribute("data-caption") || "";
      lbCounter.textContent = (currentIndex + 1) + " / " + studioButtons.length;
    }

    function openStudioLightbox(index) {
      lastFocused = document.activeElement;
      renderStudioPhoto(index);
      studioLightbox.classList.add("open");
      studioLightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      lbClose.focus();
    }

    function closeStudioLightbox() {
      studioLightbox.classList.remove("open");
      studioLightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    studioButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        openStudioLightbox(idx);
      });
    });

    lbClose.addEventListener("click", closeStudioLightbox);
    lbPrev.addEventListener("click", function () {
      renderStudioPhoto(currentIndex - 1);
    });
    lbNext.addEventListener("click", function () {
      renderStudioPhoto(currentIndex + 1);
    });

    studioLightbox.addEventListener("click", function (e) {
      if (e.target === studioLightbox) {
        closeStudioLightbox();
      }
    });

    studioLightbox.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );

    studioLightbox.addEventListener(
      "touchend",
      function (e) {
        if (touchStartX === null || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 45) {
          renderStudioPhoto(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );

    document.addEventListener("keydown", function (e) {
      if (!studioLightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeStudioLightbox();
      else if (e.key === "ArrowLeft") renderStudioPhoto(currentIndex - 1);
      else if (e.key === "ArrowRight") renderStudioPhoto(currentIndex + 1);
    });
  }
})();
