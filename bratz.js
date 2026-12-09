/* v482 (2026-12-09): the Bratz room. osamu's Gemini room (bg/bratz.jpg, 1170 wide): Y2K loft with a teal circle wall,
   starry purple ceiling, hot-pink pendants, a leopard-lips poster in Hollywood bulbs, lips sofa, egg chair, zebra rug.
   The wall is dark teal, so this is a dark palette with white words. Shelves are glossy hot-pink lacquer.
   v484: osamu's sharpened picture (gemini-v4-sharp). v485: only the glitter stars sparkle (no light animation).
   No objects (osamu, v435); shelf trim, lights and sounds can come later. */
(() => {
  const D = window.Decor; if (!D) return;
  const K = "bratz", PINK = "#e0287a";
  D.BACKDROPS[K] = { label: "Bratz room", tone: "dark", fx: "bratzGlitter", css: () => `url('bg/bratz.jpg?v=3') center top / cover no-repeat, #123c3e` };
  D.MATERIALS[K] = { sheen: 1, label: "Hot pink lacquer", base: PINK, tex: () => ["linear-gradient(180deg, transparent 4.8px, rgba(255,255,255,.5) 5.3px, rgba(255,255,255,.12) 6.6px, transparent 9px)", "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.22) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,.14) 78%, rgba(255,255,255,0))"] };
  // [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme]
  D.PALETTES[K] = { label: "Bratz", t: ["#0e2c2f", "#fff0f8", "#163a3e", "#1a4246", "#1d4549", "#b9d6d6", "#2c5a5e", "#245054", "#3a6a6e", "dark"] };
  D.LOOKS[K] = { label: "Bratz", set: { theme: K, accent: "#ff4fb0", shelfMat: K, backdrop: K, lights: { style: "none", colour: "warm", on: false }, headFont: "fredoka", tileInk: "#ffffff" } };
  // v485 (osamu): no light animation at all (v484's chasing bulbs, lamp glows, spot pools and ceiling twinkles are gone).
  // Only the glitter stars move, like real glitter: obj/bratz-glitter.json holds ~2350 flecks, the bright specks found
  // inside each star's outline (made by /mnt/project-files/bookshelf/bratz/glitter-mask.py): [x, y per mille of the
  // picture, r, g, b, phase, speed]. Each fleck flashes briefly when its angle catches the light; scrolling tilts the
  // "angle" too, so the stars sparkle as you move through the shelves. Drawn on one canvas in a .paintBox pinned to the top.
  const bratzGlitter = () => `<div class="paintBox pinTop bzGlitter" style="--r:${(1170 / 2080).toFixed(4)}"><canvas></canvas></div>`;
  let flecks = null, running = false, tilt = 0;
  addEventListener("scroll", (e) => { const t = e.target; tilt += Math.abs((t.scrollTop || 0) - (t._bzLast || 0)); t._bzLast = t.scrollTop || 0; }, { capture: true, passive: true });
  const glitterLoop = () => {
    if (running) return; running = true;
    let cv = null, ctx = null, cw = 0, chh = 0, last = 0;
    const frame = (now) => {
      const el = document.querySelector("#backdrop .bzGlitter canvas");
      if (!el) { running = false; return; }
      requestAnimationFrame(frame);
      if (document.hidden || !flecks || now - last < 33) return; last = now;
      if (el !== cv) { cv = el; ctx = cv.getContext("2d"); cw = 0; }
      const dpr = Math.min(devicePixelRatio || 1, 2.5), w = cv.clientWidth, h = cv.clientHeight;
      if (Math.round(w * dpr) !== cw || Math.round(h * dpr) !== chh) { cw = cv.width = Math.round(w * dpr); chh = cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = "lighter";
      const t = now / 1000, k = w / 1000, kk = h / 1000, tl = tilt * 0.01, unit = Math.max(0.7, w / 600);
      for (let i = 0; i < flecks.length; i++) {
        const f = flecks[i], v = Math.sin(f[5] + t * f[6] * 1.3 + tl * f[6]);
        if (v < 0.9) continue;
        const p = Math.pow((v - 0.9) / 0.1, 3);           // a short, sharp flash
        const x = f[0] * k, y = f[1] * kk, wm = 0.35 + p * 0.65;  // hot flashes go nearly white
        const r = Math.round(f[2] + (255 - f[2]) * wm), g = Math.round(f[3] + (255 - f[3]) * wm), b = Math.round(f[4] + (255 - f[4]) * wm);
        const rad = (0.45 + p * 0.9) * unit;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, rad * 2.4);
        gr.addColorStop(0, `rgba(${r},${g},${b},${0.95 * p + 0.15})`); gr.addColorStop(0.4, `rgba(${r},${g},${b},${0.35 * p})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gr; ctx.fillRect(x - rad * 2.4, y - rad * 2.4, rad * 4.8, rad * 4.8);
        if (p > 0.9) {                                         // the very brightest catch a faint hair-thin glint
          const L = rad * 2.6; ctx.strokeStyle = `rgba(255,255,255,${(p - 0.9) * 4})`; ctx.lineWidth = 0.35;
          ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke();
        }
      }
    };
    if (!flecks) fetch("obj/bratz-glitter.json?v=1").then((r) => r.json()).then((d) => { flecks = d; }).catch(() => {});
    requestAnimationFrame(frame);
  };
  const baseFx = D.backdropFx;
  D.backdropFx = (kinds) => String(kinds).split(" ").map((k) => (k === "bratzGlitter" ? (setTimeout(glitterLoop, 0), bratzGlitter()) : baseFx(k))).join("");
  if (D.READER_PAGES) D.READER_PAGES[K] = { bg: "#fdeef6", fg: "#3a1030" };
})();
