/* ==========================================================================
   M.ASH — interaction layer
   Vanilla, dependency-free, progressive enhancement. Every section is fully
   readable and usable without this file.
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const CONTACT_EMAIL = "mohammadashmar238@gmail.com";
  const WHATSAPP_NUMBER = "96178839492";

  /* ------------------------------------------------------------------
     1. Headline splitting (words wrapped in masks for the reveal)
  ------------------------------------------------------------------ */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent.trim().replace(/\s+/g, " ");
    el.setAttribute("aria-label", text);
    el.textContent = "";
    text.split(" ").forEach((word, i, words) => {
      const w = document.createElement("span");
      w.className = "w";
      w.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.className = "w-in";
      inner.style.setProperty("--wi", i);
      inner.textContent = word;
      w.appendChild(inner);
      el.appendChild(w);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  // Stagger index for list reveals
  document.querySelectorAll(".service-list, .principles").forEach((list) => {
    list.querySelectorAll("[data-reveal]").forEach((item, i) => item.style.setProperty("--ri", i % 4));
  });

  /* ------------------------------------------------------------------
     2. Scroll reveals (one-shot IntersectionObserver)
  ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll("[data-split], [data-reveal], .case, [data-steps]");

  if ("IntersectionObserver" in window) {
    root.classList.add("motion-ready");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
     3. Header: condensed when scrolled, hides on scroll down
  ------------------------------------------------------------------ */
  const header = document.querySelector("[data-header]");
  let lastY = window.scrollY;
  let ticking = false;

  const updateHeader = () => {
    const y = window.scrollY;
    const menuOpen = document.body.classList.contains("menu-open");
    header.classList.toggle("is-scrolled", y > 16);
    if (!menuOpen && !header.contains(document.activeElement)) {
      header.classList.toggle("is-hidden", y > lastY && y > 480);
    }
    if (y < lastY || menuOpen) header.classList.remove("is-hidden");
    lastY = y;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    },
    { passive: true }
  );
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
  window.requestAnimationFrame(updateHeader);

  /* ------------------------------------------------------------------
     4. Mobile navigation (focus-managed overlay)
  ------------------------------------------------------------------ */
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  const mobileQuery = window.matchMedia("(max-width: 899px)");

  nav.querySelectorAll(".nav-list li").forEach((li, i) => li.style.setProperty("--i", i));

  const setMenu = (open, { restoreFocus = true } = {}) => {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-toggle-label").textContent = open ? "Close" : "Menu";
    document.querySelector("main").inert = open;
    document.querySelector(".site-footer").inert = open;
    if (open) {
      header.classList.remove("is-hidden");
      const first = nav.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else if (restoreFocus) {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a") && nav.classList.contains("is-open")) {
      setMenu(false, { restoreFocus: false });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!nav.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      setMenu(false);
      return;
    }
    // keep Tab inside the header (logo, menu links, close button)
    if (event.key === "Tab") {
      const focusables = [...header.querySelectorAll("a, button")].filter((el) => el.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  mobileQuery.addEventListener("change", (e) => {
    if (!e.matches && nav.classList.contains("is-open")) setMenu(false, { restoreFocus: false });
  });

  /* ------------------------------------------------------------------
     5. Active section in the navigation
  ------------------------------------------------------------------ */
  if ("IntersectionObserver" in window) {
    const navLinks = new Map(
      [...document.querySelectorAll("[data-nav]")].map((a) => [a.dataset.nav, a])
    );
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = navLinks.get(entry.target.id);
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach((a) => {
              a.classList.remove("is-active");
              a.removeAttribute("aria-current");
            });
            link.classList.add("is-active");
            link.setAttribute("aria-current", "location");
          } else if (link.classList.contains("is-active")) {
            link.classList.remove("is-active");
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));
  }

  /* ------------------------------------------------------------------
     6. Project filters — rendered only when projects span 2+ categories
  ------------------------------------------------------------------ */
  const filterBar = document.querySelector("[data-filters]");
  const cases = [...document.querySelectorAll("[data-cases] .case")];
  const CATEGORY_LABELS = {
    websites: "Business websites",
    "landing-pages": "Landing pages",
    "e-commerce": "E-commerce",
    "full-stack": "Full-stack apps",
  };
  const counts = cases.reduce((acc, c) => {
    acc[c.dataset.category] = (acc[c.dataset.category] || 0) + 1;
    return acc;
  }, {});

  if (filterBar && Object.keys(counts).length > 1) {
    filterBar.setAttribute("role", "group");
    filterBar.setAttribute("aria-label", "Filter projects by category");
    const makeBtn = (key, label, count) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.dataset.filter = key;
      btn.setAttribute("aria-pressed", String(key === "all"));
      btn.innerHTML = `${label}<sup>${count}</sup>`;
      return btn;
    };
    filterBar.appendChild(makeBtn("all", "All projects", cases.length));
    Object.keys(CATEGORY_LABELS).forEach((key) => {
      if (counts[key]) filterBar.appendChild(makeBtn(key, CATEGORY_LABELS[key], counts[key]));
    });
    filterBar.hidden = false;

    filterBar.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-btn");
      if (!btn) return;
      const selected = btn.dataset.filter;
      filterBar.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const apply = () =>
        cases.forEach((c) => {
          c.hidden = !(selected === "all" || c.dataset.category === selected);
          c.classList.add("is-in");
        });
      if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply);
      else apply();
    });
  }

  /* ------------------------------------------------------------------
     7. Service links pre-select the service in the contact form
  ------------------------------------------------------------------ */
  const serviceSelect = document.querySelector("#service");
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      if (serviceSelect) serviceSelect.value = link.dataset.service;
    });
  });

  /* ------------------------------------------------------------------
     8. Contact form — composes the inquiry in the visitor's own email
        client or WhatsApp (no backend required)
  ------------------------------------------------------------------ */
  const form = document.querySelector("#contact-form");

  if (form) {
    const messages = {
      name: "Enter your full name.",
      email: "Enter an email address like name@example.com.",
      service: "Choose the service you need.",
      message: "Describe your project in a sentence or two.",
    };

    const validateField = (field) => {
      const error = document.getElementById(`${field.id}-error`);
      if (!error) return true;
      const valid = field.checkValidity() && String(field.value).trim() !== "";
      field.setAttribute("aria-invalid", String(!valid));
      error.textContent = valid ? "" : messages[field.name];
      return valid;
    };

    form.querySelectorAll("[required]").forEach((field) => {
      field.addEventListener("blur", () => {
        if (field.value) validateField(field);
      });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const required = [...form.querySelectorAll("[required]")];
      const results = required.map(validateField);
      const firstInvalid = required[results.indexOf(false)];
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const get = (k) => String(data.get(k) || "").trim();
      const name = get("name");
      const service = get("service");
      const lines = [
        "Hello M.ASH,",
        "",
        "I would like to discuss a project.",
        "",
        `Full name: ${name}`,
        `Email: ${get("email")}`,
        `Business: ${get("business") || "Not provided"}`,
        `Service: ${service}`,
        "",
        "Project description:",
        get("message"),
        "",
        "Sent from the M.ASH website.",
      ].join("\n");

      const channel = event.submitter && event.submitter.value === "whatsapp" ? "whatsapp" : "email";
      if (channel === "whatsapp") {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`, "_blank", "noopener");
      } else {
        const subject = `New ${service} inquiry — ${name}`;
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
      }
    });
  }

  /* ------------------------------------------------------------------
     9. Footer year
  ------------------------------------------------------------------ */
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
