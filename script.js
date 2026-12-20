/* ==========================================================================
   MATEEN AFTAB PORTFOLIO — INTERACTIVE BEHAVIORS
   Vanilla JavaScript (no frameworks, no backend dependencies)
   - Mobile navigation toggle & keyboard/outside-click closing
   - Active section link highlighting via IntersectionObserver
   - Subtle scroll-reveal animations (respecting prefers-reduced-motion)
   - Subtle cursor-following glow & robot companion tilt
   - Configurable contact placeholders & copy helper
   - Automatic copyright year
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     CONFIGURABLE CONTACT PLACEHOLDERS
     Replace these values before publishing your live site.
     ------------------------------------------------------------------------ */
  const CONTACT_CONFIG = {
    email: "[mateenaftab39@gmail.com]",
    whatsapp: "[7411561675]",
    linkedin: "[www.linkedin.com/in/syed-abdul-mateen-aftab-30067b2a5]",
    github: "[https://github.com/mateenaftab39-dev]",
    instagram: "[https://www.instagram.com/syed.mateen110?avpt=Y3kwOTQ5cTA4eXN6&utm_source=qr]"
  };

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. NAVBAR SCROLL STATE & MOBILE MENU
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function handleNavbarScroll() {
    if (!navbar) return;
    navbar.classList.toggle("is-scrolled", window.scrollY > 16);
  }

  function setMobileMenuState(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    mobileMenu.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuState(!currentlyOpen);
    });

    // Close mobile menu when a link inside it is clicked
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuState(false));
    });

    // Close mobile menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuState(false);
        menuToggle.focus();
      }
    });

    // Close mobile menu when clicking outside the header
    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        navbar &&
        !navbar.contains(event.target)
      ) {
        setMobileMenuState(false);
      }
    });
  }

  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* ------------------------------------------------------------------------
     2. ACTIVE NAVIGATION HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link[href^='#']"));

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const linkMap = new Map();
    navLinks.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      linkMap.set(id, link);
    });

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          navLinks.forEach((link) => link.classList.remove("active"));
          const activeLink = linkMap.get(activeId);
          if (activeLink) {
            activeLink.classList.add("active");
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. REVEAL-ON-SCROLL ANIMATIONS
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -60px 0px",
        threshold: 0.08
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. SUBTLE CURSOR GLOW & ROBOT ASSISTANT POINTER RESPONSE
     ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById("cursorGlow");
  const robotCompanion = document.getElementById("robotCompanion");
  const hasFinePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (!prefersReducedMotion && hasFinePointer && (cursorGlow || robotCompanion)) {
    let rafId = null;
    let pointerX = 0;
    let pointerY = 0;

    function updatePointerEffects() {
      if (cursorGlow) {
        cursorGlow.style.left = `${pointerX}px`;
        cursorGlow.style.top = `${pointerY}px`;
        cursorGlow.style.opacity = "1";
      }

      if (robotCompanion) {
        const rect = robotCompanion.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = Math.max(-1, Math.min(1, (pointerX - centerX) / 420));
        const dy = Math.max(-1, Math.min(1, (pointerY - centerY) / 420));
        robotCompanion.style.transform = `translate3d(${(dx * 6).toFixed(2)}px, ${(dy * 5).toFixed(2)}px, 0)`;
      }

      rafId = null;
    }

    document.addEventListener(
      "pointermove",
      (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!rafId) {
          rafId = window.requestAnimationFrame(updatePointerEffects);
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      if (cursorGlow) cursorGlow.style.opacity = "0";
      if (robotCompanion) robotCompanion.style.transform = "";
    });
  }

  /* ------------------------------------------------------------------------
     5. CONTACT PLACEHOLDERS & COPY-TO-CLIPBOARD
     ------------------------------------------------------------------------ */
  const fieldMap = {
    email: document.getElementById("contactEmailText"),
    whatsapp: document.getElementById("contactWhatsappText"),
    linkedin: document.getElementById("contactLinkedinText"),
    github: document.getElementById("contactGithubText"),
    instagram: document.getElementById("contactInstagramText")
  };

  Object.entries(fieldMap).forEach(([key, el]) => {
    if (el && CONTACT_CONFIG[key]) {
      el.textContent = CONTACT_CONFIG[key];
    }
  });

  const toast = document.getElementById("copyToast");
  let toastTimeout = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const key = button.getAttribute("data-copy-target");
      const value = CONTACT_CONFIG[key] || "";

      if (!value || value.startsWith("[YOUR_")) {
        showToast("Placeholder not configured yet — update CONTACT_CONFIG in script.js.");
        return;
      }

      try {
        await navigator.clipboard.writeText(value);
        showToast("Copied email to clipboard.");
      } catch {
        showToast("Unable to copy automatically.");
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. DYNAMIC COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    const nowYear = new Date().getFullYear();
    yearEl.textContent = String(Math.max(2026, nowYear));
  }
})();
