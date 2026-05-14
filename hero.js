// ══════════════════════════════════════════════════════════════════
//  ComplaintAI — Hero Overlay
//  Animated landing screen with SVG paths + letter animation
//  Depends on: styles.css (hero CSS tokens)
// ══════════════════════════════════════════════════════════════════

(function initHero() {
  const svgNS = "http://www.w3.org/2000/svg";
  const layer = document.getElementById("hero-svg-layer");
  const vw = window.innerWidth  || 1200;
  const vh = window.innerHeight || 700;

  /* ── Generate animated SVG paths (2 mirrored sets × 36) ── */
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

  [-1, 1].forEach(pos => {
    for (let i = 0; i < 36; i++) {
      const p = document.createElementNS(svgNS, "path");
      const ox = vw * 0.1;
      const d =
        `M${ox - 380 - i * 5 * pos} ${-189 + i * 6}` +
        `C${ox - 380 - i * 5 * pos} ${-189 + i * 6}` +
        ` ${ox - 312 - i * 5 * pos} ${216 - i * 6}` +
        ` ${ox + 152 - i * 5 * pos} ${vh * 0.5 + 343 - i * 6}` +
        `C${ox + 616 - i * 5 * pos} ${vh * 0.5 + 470 - i * 6}` +
        ` ${ox + 684 - i * 5 * pos} ${vh * 0.5 + 875 - i * 6}` +
        ` ${ox + 684 - i * 5 * pos} ${vh * 0.5 + 875 - i * 6}`;

      p.setAttribute("d", d);
      p.setAttribute("stroke", `rgba(255,255,255,${(0.08 + i * 0.018).toFixed(3)})`);
      p.setAttribute("stroke-width", (0.4 + i * 0.025).toFixed(3));
      p.setAttribute("fill", "none");

      const dur   = (20 + Math.random() * 12).toFixed(1);
      const delay = (Math.random() * 8).toFixed(1);
      p.style.animation = `pathAnim ${dur}s ${delay}s linear infinite`;
      svg.appendChild(p);
    }
  });

  layer.appendChild(svg);

  /* ── Letter-by-letter title animation ── */
  const TITLE   = "ComplaintAI";
  const titleEl = document.getElementById("hero-title");

  TITLE.split("").forEach((ch, i) => {
    const span = document.createElement("span");
    span.className = "hero-letter";
    span.textContent = ch;
    span.style.transitionDelay = `${(0.3 + i * 0.045).toFixed(3)}s`;
    titleEl.appendChild(span);
  });

  // Trigger in next paint cycle so CSS transitions fire
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      titleEl.querySelectorAll(".hero-letter")
             .forEach(l => l.classList.add("visible"));
    });
  });
})();

/* ── Dismiss hero and reveal the app ── */
function dismissHero() {
  const overlay = document.getElementById("hero-overlay");
  overlay.classList.add("hidden");
  setTimeout(() => { overlay.style.display = "none"; }, 750);
}
