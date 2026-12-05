document.querySelectorAll(".frame > img").forEach(img => {
  const fit = () => img.naturalWidth &&
    img.parentElement.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
  img.complete ? fit() : img.addEventListener("load", fit);
});

const prefetched = new Set();
function prefetch(url) {
  if (!url || prefetched.has(url)) return;
  prefetched.add(url);
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = url;
  document.head.appendChild(link);
}
document.querySelectorAll(".spot").forEach(spot => {
  const group = () => spot.dataset.item
    ? document.querySelectorAll(`.spot[data-item="${spot.dataset.item}"]`)
    : [spot];
  const on  = () => { group().forEach(s => s.classList.add("lit")); prefetch(spot.dataset.prefetch); };
  const off = () => group().forEach(s => s.classList.remove("lit"));
  spot.addEventListener("mouseenter", on);
  spot.addEventListener("mouseleave", off);
  spot.addEventListener("focus", on);
  spot.addEventListener("blur", off);
  spot.addEventListener("touchstart", on, { passive: true });
});

if (location.hash === "#edit") {
  const frame = document.querySelector(".frame");
  if (frame) {
    document.body.classList.add("editing");
    const panel = Object.assign(document.createElement("div"),
      { className: "edit-panel", textContent: "EDIT MODE: drag a box over the image" });
    document.body.appendChild(panel);
    const box = Object.assign(document.createElement("div"), { className: "edit-box" });
    let start = null;
    const pct = e => {
      const r = frame.getBoundingClientRect();
      return {
        x: Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * 100,
        y: Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1) * 100,
      };
    };
    const draw = (a, b) => {
      const s = {
        left: Math.min(a.x, b.x), top: Math.min(a.y, b.y),
        width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y),
      };
      Object.entries(s).forEach(([k, v]) => box.style[k] = v + "%");
      return Object.entries(s).map(([k, v]) => `${k}:${v.toFixed(2)}%`).join(";");
    };
    frame.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); }, true);
    frame.addEventListener("pointerdown", e => {
      e.preventDefault();
      start = pct(e);
      frame.appendChild(box);
      draw(start, start);
    });
    window.addEventListener("pointermove", e => { if (start) panel.textContent = draw(start, pct(e)); });
    window.addEventListener("pointerup", e => {
      if (!start) return;
      const css = draw(start, pct(e));
      start = null;
      panel.textContent = css + "   (copied)";
      navigator.clipboard?.writeText(css).catch(() => panel.textContent = css);
    });
  }
}

// Help button: a plain popup with the basics of getting around
(function () {
  const nav = document.querySelector(".topbar nav");
  if (!nav) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "help-btn";
  btn.textContent = "Help";
  nav.appendChild(btn);

  const dlg = document.createElement("dialog");
  dlg.className = "help";
  dlg.innerHTML = `
    <h2>How to get around</h2>
    <p>Use the buttons at the top to go to Home, Introduction, or Map.</p>
    <p>On the map, click an object to open its exhibit. In an exhibit, click the plaque to read about it.</p>
    <button type="button" class="close">Close</button>`;
  document.body.appendChild(dlg);

  btn.addEventListener("click", () => dlg.showModal());
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
})();