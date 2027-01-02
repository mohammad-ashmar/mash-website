/* ==========================================================================
   M.ASH — motion layer (GSAP + ScrollTrigger)
   Optional: if GSAP is missing or the visitor prefers reduced motion, nothing
   here runs and the CSS in style.css still gives a complete page.

   Who owns what:
   - CSS: the hero entrance, one-shot reveals, hover states.
   - GSAP: anything tied to scroll position or the pointer.
   Where CSS already transforms an element, GSAP only writes custom properties.
   ========================================================================== */

(() => {
  "use strict";

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Plays once when `trigger` scrolls in; keyboard focus completes it at once
  // Anything already on screen when this starts is left alone, so nothing blinks out
  const revealOnce = (trigger, start, build, signal) => {
    if (trigger.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger, start, once: true } });
    build(tl);
    trigger.addEventListener("focusin", () => tl.progress(1), { once: true, signal });
  };

  /* Each part is set up in its own idle moment, in page order, so start-up
     never blocks the first tap or scroll. gsap.matchMedia re-runs a part when a
     condition changes and reverts it when reduced motion is switched on. */
  const conditions = {
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 900px)",
    mouse: "(hover: hover) and (pointer: fine)",
  };
  const idle = window.requestIdleCallback
    ? (fn) => window.requestIdleCallback(fn, { timeout: 500 })
    : (fn) => setTimeout(fn, 60);
  const queue = [];
  const part = (setup) => queue.push(setup);
  const runNext = () => {
    const setup = queue.shift();
    if (!setup) return;
    gsap.matchMedia().add(conditions, (context) => {
      if (!context.conditions.motion) return undefined;
      const abort = new AbortController();
      const { signal } = abort;
      const on = (el, type, fn) => el.addEventListener(type, fn, { passive: true, signal });
      const cleanup = setup({ ...context.conditions, signal, on });
      return () => {
        abort.abort();
        if (cleanup) cleanup();
      };
    });
    idle(runNext);
  };

  // .gsap-on switches style.css to the rules that read the custom properties
  const hero = $(".hero");
  const glow = $(".hero-glow");
  const openBr = $(".hero-br--open");
  const closeBr = $(".hero-br--close");

  part(({ desktop }) => {
    root.classList.add("gsap-on");

    /* ---------- Hero: the tag opens as it scrolls away ---------- */
    const exit = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
    });
    const drift = desktop ? [-3, 2.5, -1.5] : [-2, 2, -1];
    $$(".hero .hl").forEach((line, i) => exit.fromTo(line, { xPercent: 0 }, { xPercent: drift[i] }, 0));
    exit
      .fromTo(openBr, { "--sx": "0em" }, { "--sx": "-0.2em" }, 0)
      .fromTo(closeBr, { "--sx": "0em" }, { "--sx": "0.5em" }, 0);

    // Each block fades against its own position, so nothing dims while it is being read
    [".founder", ".hero-foot"].forEach((selector) => {
      const el = $(selector);
      gsap.fromTo(
        el,
        { y: 0, opacity: 1 },
        { y: 24, opacity: 0.15, ease: "none", scrollTrigger: { trigger: el, start: "top 22%", end: "bottom top", scrub: true } }
      );
    });

    // The ambient drift rests while the hero is off screen
    ScrollTrigger.create({
      trigger: hero,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => { glow.style.animationPlayState = self.isActive ? "" : "paused"; },
    });

    return () => {
      glow.style.animationPlayState = "";
      root.classList.remove("gsap-on");
    };
  });

  part(({ desktop, signal }) => {
    /* ---------- Section intros ---------- */
    $$("main .section").forEach((section) => {
      const slash = $(".rail span", section);
      const lede = $(".section-lede", section);
      revealOnce(section, "top 78%", (tl) => {
        tl.from(slash, { xPercent: -160, rotation: -35, opacity: 0, clearProps: "all" }, 0)
          .from(lede, { y: 18, opacity: 0, clearProps: "all" }, 0.25);
      }, signal);
    });

    /* ---------- Section hand-over: the last screenful recedes ---------- */
    if (desktop) {
      $$("main .section:not(.contact)").forEach((section) => {
        gsap.fromTo(
          $(".wrap", section),
          { y: 0, opacity: 1 },
          { y: 48, opacity: 0.3, ease: "none", scrollTrigger: { trigger: section, start: "bottom 38%", end: "bottom top", scrub: true } }
        );
      });
    }
  });

  part(({ desktop }) => {
    /* ---------- Process: the line follows the scroll ---------- */
    const steps = $("[data-steps]");
    const stepItems = $$(".step", steps);
    const lightSteps = (p) =>
      stepItems.forEach((step, i) => {
        // dots sit at the start of each column on desktop, beside each row on phones
        const at = desktop ? i / stepItems.length : step.offsetTop / steps.offsetHeight;
        step.classList.toggle("is-lit", p > at + 0.005);
      });
    gsap.fromTo(
      steps,
      { "--p": 0 },
      {
        "--p": 1,
        ease: "none",
        onUpdate() { lightSteps(this.progress()); },
        scrollTrigger: {
          trigger: steps,
          start: desktop ? "top 82%" : "top 68%",
          end: desktop ? "top 38%" : "bottom 58%",
          scrub: 0.5,
        },
      }
    );
  });

  part(({ signal }) => {
    /* ---------- Contact ---------- */
    const form = $("#contact-form");
    revealOnce(form, "top 84%", (tl) => {
      tl.from([...form.children], { y: 26, opacity: 0, stagger: 0.07, clearProps: "all" });
    }, signal);

    const channels = $(".channels");
    revealOnce(channels, "top 88%", (tl) => {
      tl.from($("h3", channels), { y: 14, opacity: 0, clearProps: "all" })
        .from($$("li", channels), { x: -22, opacity: 0, stagger: 0.09, clearProps: "all" }, 0.1);
    }, signal);

    /* ---------- Footer: the brackets part to reveal the name ---------- */
    const footer = $(".site-footer");
    const mark = $(".footer-mark", footer);
    const brackets = $$(".br[aria-hidden]", mark);
    const name = $(".footer-name", mark);
    const half = () => name.offsetWidth / 2;
    revealOnce(footer, "top 90%", (tl) => {
      const open = { duration: 1.2, ease: "expo.inOut", clearProps: "all" };
      tl.fromTo(name, { clipPath: "inset(-10% 50% -10% 50%)" }, { clipPath: "inset(-10% 0% -10% 0%)", ...open }, 0)
        .from(brackets[0], { x: half, ...open }, 0)
        .from(brackets[1], { x: () => -half(), ...open }, 0)
        .from([$(".footer-tagline", footer), ...$$(".footer-group", footer)], { y: 18, opacity: 0, stagger: 0.09, clearProps: "all" }, 0.55)
        .from($(".footer-bottom", footer), { opacity: 0, clearProps: "all" }, 0.85);
    }, signal);
  });

  part(({ mouse }) => {
    /* ---------- Device drift for browsers without view() timelines ---------- */
    if (!CSS.supports("animation-timeline: view()")) {
      $$(".device").forEach((device) => {
        gsap.fromTo(
          device,
          { "--dy": "7%" },
          { "--dy": "-7%", ease: "none", scrollTrigger: { trigger: device.parentElement, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });
    }

    /* ---------- Touch: the service being read gets the lime rule ---------- */
    if (!mouse) {
      $$(".service").forEach((service) => {
        ScrollTrigger.create({ trigger: service, start: "top 58%", end: "bottom 58%", toggleClass: "is-current" });
      });
    }
  });

  part(({ mouse, on }) => {
    /* ---------- Pointer ---------- */
    if (!mouse) return;
    const follow = { duration: 0.7, ease: "power3.out", overwrite: "auto" };

    // Hero: brackets lean with the pointer, the light trails behind it
    on(hero, "pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      gsap.to(openBr, { "--bx": `${nx * -14}px`, "--by": `${ny * 10}px`, ...follow });
      gsap.to(closeBr, { "--bx": `${nx * 22}px`, ...follow });
      gsap.to(glow, { "--gx": `${nx * 90}px`, "--gy": `${ny * 70}px`, ...follow, duration: 1.6 });
    });
    on(hero, "pointerleave", () => {
      gsap.to([openBr, closeBr], { "--bx": "0px", "--by": "0px", ...follow });
      gsap.to(glow, { "--gx": "0px", "--gy": "0px", ...follow, duration: 1.6 });
    });

    // Buttons: gentle pull, and the fill grows from where the pointer came in
    $$(".btn, .nav-cta").forEach((btn) => {
      let box;
      on(btn, "pointerenter", (e) => {
        box = btn.getBoundingClientRect();
        btn.style.setProperty("--px", `${e.clientX - box.left}px`);
        btn.style.setProperty("--py", `${e.clientY - box.top}px`);
      });
      on(btn, "pointermove", (e) => {
        if (!box) return;
        gsap.to(btn, {
          "--tx": `${((e.clientX - box.left) / box.width - 0.5) * 10}px`,
          "--ty": `${((e.clientY - box.top) / box.height - 0.5) * 8}px`,
          ...follow,
          duration: 0.4,
        });
      });
      on(btn, "pointerleave", () => {
        gsap.to(btn, { "--tx": "0px", "--ty": "0px", ...follow });
      });
    });

    // Work: the device turns toward the pointer and the grid lights up under it
    $$(".case-stage").forEach((stage) => {
      const device = $(".device", stage);
      on(stage, "pointermove", (e) => {
        const box = stage.getBoundingClientRect();
        const nx = (e.clientX - box.left) / box.width;
        const ny = (e.clientY - box.top) / box.height;
        gsap.to(device, { "--ry": `${(nx - 0.5) * 7}deg`, "--rx": `${(0.5 - ny) * 5}deg`, ...follow });
        gsap.to(stage, { "--mx": `${nx * 100}%`, "--my": `${ny * 100}%`, ...follow });
      });
      on(stage, "pointerleave", () => {
        gsap.to(device, { "--ry": "0deg", "--rx": "0deg", ...follow });
        gsap.to(stage, { "--mx": "50%", "--my": "50%", ...follow });
      });
    });
  });

  part(({ desktop, on }) => {
    /* ---------- Navigation: one underline that glides between links ---------- */
    if (!desktop) return undefined;
    const nav = $("#site-nav");
    const links = $$(".nav-list a:not(.nav-cta)", nav);
    const ink = document.createElement("span");
    ink.className = "nav-ink";
    ink.setAttribute("aria-hidden", "true");
    nav.append(ink);
    let shown = false;

    const moveInk = (link) => {
      if (!link) {
        shown = false;
        gsap.to(ink, { scaleX: 0, duration: 0.4, overwrite: true });
        return;
      }
      const pad = parseFloat(getComputedStyle(link).paddingLeft);
      const x = link.getBoundingClientRect().left - nav.getBoundingClientRect().left + pad;
      const scaleX = (link.offsetWidth - pad * 2) / 100; // the line is 100px wide in CSS
      if (!shown) gsap.set(ink, { x, scaleX: 0, overwrite: true });
      shown = true;
      gsap.to(ink, { x, scaleX, duration: 0.55, overwrite: true });
    };
    const settle = () => moveInk(links.find((link) => link.classList.contains("is-active")));

    links.forEach((link) => {
      on(link, "pointerenter", () => moveInk(link));
      on(link, "focus", () => moveInk(link));
      on(link, "blur", settle);
    });
    on($(".nav-list", nav), "pointerleave", settle);
    on(window, "resize", settle);

    // index.js marks the current section; follow it
    const navWatcher = new MutationObserver(() => { if (!nav.matches(":hover")) settle(); });
    links.forEach((link) => navWatcher.observe(link, { attributes: true, attributeFilter: ["class"] }));
    settle();

    return () => {
      navWatcher.disconnect();
      ink.remove();
    };
  });

  idle(runNext);

  // Search, filters and form errors change the page height; keep triggers accurate
  // (true = wait for any scroll in progress, so anchor scrolling is not cut short)
  let height = document.body.offsetHeight;
  let timer;
  new ResizeObserver(() => {
    if (Math.abs(document.body.offsetHeight - height) < 2) return;
    height = document.body.offsetHeight;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(true), 200);
  }).observe(document.body);
})();
