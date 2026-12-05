// ---- Stacked card slider ----
// Guard: only runs on pages that have the testimonial slider
if (document.getElementById("cardStack")) {
  const LOOP = true; // true = last card goes back to first; false = stops at the ends

  const section = document.getElementById("testimonials");
  const stack = document.getElementById("cardStack");
  const cards = [...stack.querySelectorAll(".stack-card")];
  const prevBtn = document.getElementById("stackPrev");
  const nextBtn = document.getElementById("stackNext");
  const countEl = document.getElementById("stackCount");
  let current = 0;

  function render() {
    cards.forEach((card, i) => {
      const d = i - current;
      card.classList.toggle("is-active", d === 0);
      card.classList.toggle("is-past", d < 0);
      card.inert = d !== 0; // only the front card is focusable
      card.setAttribute("aria-hidden", d !== 0);
    });
    countEl.textContent = `${current + 1} / ${cards.length}`;
    if (!LOOP) {
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === cards.length - 1;
    }
  }

  function go(step) {
    const n = current + step;
    current = LOOP
      ? (n + cards.length) % cards.length
      : Math.min(Math.max(n, 0), cards.length - 1);
    render();
  }

  nextBtn.addEventListener("click", () => go(1));
  prevBtn.addEventListener("click", () => go(-1));

  // swipe: left = next, right = previous
  let startX = 0;
  stack.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
  });
  stack.addEventListener("pointerup", (e) => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  // keyboard arrows (when focus is inside the section)
  section.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });

  render();
}

// ---- Video modal ----
const videoModal = document.getElementById("videoModal");
const videoFrame = document.getElementById("videoFrame");

// accepts youtu.be, watch?v=, embed and shorts links
function toEmbedUrl(url) {
  const m = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
  );
  return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` : url;
}

// Guard: only runs on pages that have the video modal
if (videoModal && videoFrame) {
  videoModal.addEventListener("show.bs.modal", (e) => {
    videoFrame.src = toEmbedUrl(e.relatedTarget.dataset.video);
  });
  videoModal.addEventListener("hidden.bs.modal", () => {
    videoFrame.src = "";
  });
}

(function () {
  const marquee = document.querySelector(".marquee");
  if (!marquee) return; // Guard: only runs on pages that have the marquee

  const track = marquee.querySelector(".marquee__track");
  const originals = Array.from(track.children);

  function addCopy(items) {
    items.forEach(function (li) {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    });
  }

  // 1. repeat the logos until one half is wider than the screen
  while (track.scrollWidth < marquee.offsetWidth) {
    addCopy(originals);
  }

  // 2. duplicate that whole half once, so -50% lands exactly on the start
  addCopy(Array.from(track.children));
})();

// Map Tab buttons

document.addEventListener("DOMContentLoaded", () => {
  const backToTop = document.getElementById("backToHero");
  const ringFill = document.querySelector(".progress-ring__fill");
  if (!backToTop || !ringFill) return;

  const radius = ringFill.r.baseVal.value; // 26
  const circumference = 2 * Math.PI * radius; // ~163.36
  const showAfter = 200; // px scrolled before button appears

  ringFill.style.strokeDasharray = `${circumference} ${circumference}`;
  ringFill.style.strokeDashoffset = circumference;

  function updateButton() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollTop / docHeight : 0;

    // Fill the ring
    ringFill.style.strokeDashoffset = circumference * (1 - progress);

    // Show / hide button
    backToTop.classList.toggle("is-visible", scrollTop > showAfter);
  }

  // Scroll to top on click
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", updateButton, { passive: true });
  window.addEventListener("resize", updateButton);
  updateButton();
});

(() => {
  const tabs = [...document.querySelectorAll('.offices [role="tab"]')];

  const select = (tab, moveFocus = false) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", active);
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
    });
    if (moveFocus) tab.focus();
  };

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
})();
