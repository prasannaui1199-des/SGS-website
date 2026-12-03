// ---- Stacked card slider ----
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

videoModal.addEventListener("show.bs.modal", (e) => {
  videoFrame.src = toEmbedUrl(e.relatedTarget.dataset.video);
});
videoModal.addEventListener("hidden.bs.modal", () => {
  videoFrame.src = "";
});




  (function () {
    const marquee = document.querySelector('.marquee');
    const track = marquee.querySelector('.marquee__track');
    const originals = Array.from(track.children);

    function addCopy(items) {
      items.forEach(function (li) {
        const c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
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

