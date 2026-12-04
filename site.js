// Shared behaviour for every page of the Museum of Layla and Majnun.
// Include on a page with:  <script src="site.js?v=1" defer></script>

// 1. Fit each framed image to its real proportions (no assumptions about size)
document.querySelectorAll(".frame > img").forEach(img => {
  const fit = () => img.naturalWidth &&
    img.parentElement.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
  img.complete ? fit() : img.addEventListener("load", fit);
});

// 2. Hotspots: highlight on hover, and start downloading the linked page's
//    image (data-prefetch) so it's ready by the time someone clicks.
//    Spots sharing a data-item (e.g. map object + its legend line) light up together.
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

// 3. Position finder: add #edit to the end of any page's URL, then drag a box
//    over the image. The numbers to paste into style="..." appear at the bottom
//    and are copied to your clipboard.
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

// 4. Help button: added to the top bar of every page automatically.
//    The "On this page" tip changes depending on which page you're on.
(function () {
  const nav = document.querySelector(".topbar nav");
  if (!nav) return;

  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  const tips = {
    index:        "Click <strong>Explore</strong> under the title to begin.",
    introduction: "The introduction types itself out. Click anywhere to show it all at once, then click <strong>Continue to the map</strong>.",
    map:          "Hover over an object, or its line in the list at the top, to highlight it. Objects with a <strong>solid gold outline</strong> can be clicked to visit that exhibit; dashed ones are coming soon.",
    plaque:       "Scroll inside the plaque to read the full text. Use <strong>← Back to exhibit</strong> at the top (or press Esc) to return.",
  };
  const here = tips[page] ||
    "You're in an exhibit. Click the <strong>glowing plaque</strong> to read about it, or click <strong>Map</strong> at the top to choose another exhibit.";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "help-btn";
  btn.innerHTML = '<span class="q">?</span><span class="label">Help</span>';
  nav.appendChild(btn);

  const dlg = document.createElement("dialog");
  dlg.className = "help";
  dlg.innerHTML = `
    <h2>How to visit the museum</h2>
    <div class="here"><strong>On this page:</strong> ${here}</div>
    <h3>Getting around</h3>
    <ol>
      <li>Start at <strong>Home</strong> and click <strong>Explore</strong>.</li>
      <li>Read the <strong>Introduction</strong>, then continue to the <strong>Map</strong>.</li>
      <li>On the map, click an object to step into its exhibit.</li>
      <li>In an exhibit, click the <strong>glowing plaque</strong> to read about it.</li>
    </ol>
    <h3>Lost?</h3>
    <p style="margin:0">The buttons in the red bar at the top work from every page. <strong>Map</strong> always brings you back to choose another exhibit.</p>
    <button type="button" class="close">Got it</button>`;
  document.body.appendChild(dlg);

  btn.addEventListener("click", () => dlg.showModal());
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });  // click outside closes
  // Esc closes help (and doesn't also trigger a page's own Esc shortcut)
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && dlg.open) { e.stopImmediatePropagation(); e.preventDefault(); dlg.close(); }
  }, true);
})();
