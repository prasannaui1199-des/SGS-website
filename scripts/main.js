"use strict";

/* Runs fn now if the DOM is parsed, otherwise on DOMContentLoaded */
const ready = (fn) =>
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", fn)
    : fn();

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   AOS (scroll animations)
   index.html loads aos.js BEFORE this file.
   ========================================================= */
ready(() => {
  if (!window.AOS) return; // page without AOS
  AOS.init({
    once: true,
    offset: 60,
    disable: prefersReducedMotion,
  });
  // images change the page height after load, so recalculate trigger points
  window.addEventListener("load", () => AOS.refresh());
});

/* =========================================================
   Stacked card slider (testimonials)
   ========================================================= */
ready(() => {
  const stack = document.getElementById("cardStack");
  if (!stack) return; // only runs on pages that have the slider

  const LOOP = true; // true = last card goes back to first; false = stops at the ends

  const section = document.getElementById("testimonials") || stack;
  const cards = [...stack.querySelectorAll(".stack-card")];
  const prevBtn = document.getElementById("stackPrev");
  const nextBtn = document.getElementById("stackNext");
  const countEl = document.getElementById("stackCount");
  if (!cards.length) return;

  let current = 0;

  function render() {
    cards.forEach((card, i) => {
      const d = i - current;
      card.classList.toggle("is-active", d === 0);
      card.classList.toggle("is-past", d < 0);
      card.inert = d !== 0; // only the front card is focusable / readable
      card.setAttribute("aria-hidden", String(d !== 0));
    });
    if (countEl) countEl.textContent = `${current + 1} / ${cards.length}`;
    if (!LOOP) {
      if (prevBtn) prevBtn.disabled = current === 0;
      if (nextBtn) nextBtn.disabled = current === cards.length - 1;
    }
  }

  function go(step) {
    const n = current + step;
    current = LOOP
      ? (n + cards.length) % cards.length
      : Math.min(Math.max(n, 0), cards.length - 1);
    render();
  }

  nextBtn?.addEventListener("click", () => go(1));
  prevBtn?.addEventListener("click", () => go(-1));

  /* Swipe (touch / pen only): left = next, right = previous.
     touch-action: pan-y lets the browser keep vertical scrolling but hands
     horizontal gestures to us; without it the browser cancels the pointer
     on a horizontal swipe and pointerup never fires. Mouse is ignored so
     selecting text with the mouse doesn't flip the card. */
  stack.style.touchAction = "pan-y";
  let startX = null;
  let startY = 0;
  stack.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    startX = e.clientX;
    startY = e.clientY;
  });
  stack.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  stack.addEventListener("pointercancel", () => {
    startX = null;
  });

  // keyboard arrows (when focus is inside the section)
  section.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });

  render();
});

/* =========================================================
   Video modal (YouTube)
   ========================================================= */
ready(() => {
  const modal = document.getElementById("videoModal");
  const frame = document.getElementById("videoFrame");
  if (!modal || !frame) return; // only runs on pages that have the modal

  // accepts youtu.be, watch?v=, embed and shorts links
  function toEmbedUrl(url) {
    const m = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
    );
    return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` : url;
  }

  modal.addEventListener("show.bs.modal", (e) => {
    // relatedTarget is missing if the modal is opened from code
    const url = e.relatedTarget?.dataset.video;
    if (url) frame.src = toEmbedUrl(url);
  });
  // stop playback as soon as closing starts, not after the fade finishes
  modal.addEventListener("hide.bs.modal", () => {
    frame.src = "";
  });
});

/* =========================================================
   Partner logo marquee
   The CSS animation moves the track by -50%, so the track must be
   two identical halves, each at least as wide as the screen.
   Rebuilt on resize so a wider window never shows a gap.
   ========================================================= */
ready(() => {
  const marquee = document.querySelector(".marquee");
  const track = marquee?.querySelector(".marquee__track");
  if (!track) return; // only runs on pages that have the marquee

  const originals = [...track.children];
  if (!originals.length) return;

  function copyOf(items) {
    items.forEach((li) => {
      const clone = li.cloneNode(true);
      clone.dataset.clone = "";
      clone.setAttribute("aria-hidden", "true");
      clone.querySelector("img")?.setAttribute("alt", "");
      track.appendChild(clone);
    });
  }

  function build() {
    track.querySelectorAll("[data-clone]").forEach((el) => el.remove());

    // 1. repeat the logos until one half is wider than the screen
    //    (capped so a zero-width layout can never loop forever)
    let guard = 0;
    while (track.scrollWidth < marquee.offsetWidth && guard++ < 20) {
      copyOf(originals);
    }
    // 2. duplicate that whole half once, so -50% lands exactly on the start
    copyOf([...track.children]);
  }

  build();

  let lastWidth = marquee.offsetWidth;
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (marquee.offsetWidth !== lastWidth) {
        lastWidth = marquee.offsetWidth;
        build();
      }
    }, 200);
  });
});

/* =========================================================
   Back-to-top button with scroll-progress ring
   ========================================================= */
ready(() => {
  const backToTop = document.getElementById("backToHero");
  const ringFill = document.querySelector(".progress-ring__fill");
  if (!backToTop || !ringFill) return;

  const radius = ringFill.r.baseVal.value; // 26
  const circumference = 2 * Math.PI * radius; // ~163.36
  const showAfter = 200; // px scrolled before the button appears

  ringFill.style.strokeDasharray = `${circumference} ${circumference}`;
  ringFill.style.strokeDashoffset = circumference;

  function updateButton() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

    ringFill.style.strokeDashoffset = circumference * (1 - progress);
    backToTop.classList.toggle("is-visible", scrollTop > showAfter);
  }

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  });

  window.addEventListener("scroll", updateButton, { passive: true });
  window.addEventListener("resize", updateButton);
  updateButton();
});

/* =========================================================
   Office tabs (contact page): buttons swap the map panels
   ========================================================= */
ready(() => {
  const tabs = [...document.querySelectorAll('.offices [role="tab"]')];
  if (!tabs.length) return; // only runs on the contact page

  const panelOf = (tab) =>
    document.getElementById(tab.getAttribute("aria-controls"));

  function select(tab, moveFocus = false) {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
      const panel = panelOf(t);
      if (panel) panel.hidden = !active;
    });
    if (moveFocus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      const step = {
        ArrowDown: 1,
        ArrowRight: 1,
        ArrowUp: -1,
        ArrowLeft: -1,
      }[e.key];
      if (step) {
        e.preventDefault();
        select(tabs[(i + step + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") {
        e.preventDefault();
        select(tabs[0], true);
      } else if (e.key === "End") {
        e.preventDefault();
        select(tabs[tabs.length - 1], true);
      }
    });
  });
});
