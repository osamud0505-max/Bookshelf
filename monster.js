/* v492 (2026-12-10): the coffin rooms, one look per girl (osamu's Monster High idea). Each backdrop is osamu's Gemini
   picture (bg/mh-<name>.jpg, 1170 wide): a coffin-shaped niche cut into a wall in her colour, with her pattern as flat
   wallpaper inside and a small downlight at the top. Shelves are glossy black lacquer (the black-and-colour look).
   The walls are bold and busy, so words are white with a black outline (style.css, html[data-mh]).
   No objects (osamu, v435); lights, shelf trim and sounds can come later. */
(() => {
  const D = window.Decor; if (!D) return;
  // name, wall (from the picture), accent
  const ROOMS = [
    ["frankie", "#11b8ec", "#7fe0c4"],
    ["draculaura", "#c51b71", "#ff7cc0"],
    ["clawdeen", "#5b277c", "#c9a0f0"],
    ["cleo", "#b8913f", "#2bb38a"],
    ["lagoona", "#286a7a", "#5ee0d0"],
    ["ghoulia", "#b02e3a", "#ff8a8a"],
    ["abbey", "#8fb3cc", "#e0559a"],
  ];
  const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const BLACK = "#16121a";
  D.MATERIALS.mhBlack = { sheen: 1, label: "Black lacquer", base: BLACK, tex: () => ["linear-gradient(180deg, transparent 4.8px, rgba(255,255,255,.34) 5.3px, rgba(255,255,255,.08) 6.6px, transparent 9px)", "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.12) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,.08) 78%, rgba(255,255,255,0))"] };
  const keys = new Set();
  for (const [n, wall, accent] of ROOMS) {
    const label = n[0].toUpperCase() + n.slice(1);
    const K = "mh" + label;
    keys.add(K);
    const bg = mix(wall, "#000000", 0.72), fg = "#ffffff";
    D.BACKDROPS[K] = { label, tone: "dark", fx: "", css: () => `url('bg/mh-${n}.jpg?v=1') center top / cover no-repeat, ${wall}` };
    // [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme]
    D.PALETTES[K] = { label, t: [bg, fg, mix(bg, wall, 0.18), mix(bg, wall, 0.24), mix(bg, wall, 0.28), mix(fg, wall, 0.3), mix(bg, wall, 0.45), mix(bg, wall, 0.35), mix(bg, wall, 0.55), "dark"] };
    D.LOOKS[K] = { label, set: { theme: K, accent, shelfMat: "mhBlack", backdrop: K, lights: { style: "mhNeon", colour: "warm", on: true }, headFont: "fredoka", tileInk: "#ffffff" } };
    if (D.READER_PAGES) D.READER_PAGES[K] = { bg: mix(wall, "#ffffff", 0.82), fg: "#1a1020" };
  }
  // v493: the shelf front shows her wallpaper pattern (obj/mh-band-<name>.webp, a strip cut from her coffin
  // at the wall's scale: exactly whole repeats of the pattern where it repeats, ends crossfaded where it doesn't), in a black lacquer band with a row of stitches in her colour (style.css html[data-mh])
  const STITCH = { frankie: "#9ff0dc", draculaura: "#ff9fd0", clawdeen: "#e6c46a", cleo: "#f2d27a", lagoona: "#bff6ee", ghoulia: "#ffffff", abbey: "#ff8cc6" };
  // v498: shelf top = her wall colour sampled from the backdrop at shelf height (osamu: match the background); v497: shelf top in her colour (osamu: black top "doesn't really look good"): far, near, front-edge highlight
  const TOP = { frankie: ["#085a76", "#0e9fcf", "#93def6"], draculaura: ["#610e37", "#ab1861", "#e498be"], clawdeen: ["#29103a", "#481c66", "#b19bc0"], cleo: ["#5c4827", "#a17e45", "#dfcdaf"], lagoona: ["#123038", "#1f5563", "#9cb8bf"], ghoulia: ["#541218", "#941f29", "#d89ca1"], abbey: ["#626b71", "#adbcc7", "#e5edf2"] };
  // v495: osamu's Gemini shelf strips: one repeat of each, [css width, css height] (obj/mh-shelf-<name>.webp is 2x)
  const SHELF = { ghoulia: [110, 66], frankie: [78, 58], draculaura: [107.5, 58], clawdeen: [85.5, 58], cleo: [73, 58], lagoona: [118, 58], abbey: [75, 58] };
  // v505: interface colours per girl (osamu: "fix the rest of the theme, the fonts and all that"): [title + rim colour, deep shade]
  const UI = { frankie: ["#7fe8c8", "#0a4d44"], draculaura: ["#ff8cc8", "#5c0a33"], clawdeen: ["#d4a6ff", "#2e0f47"], cleo: ["#f5d27a", "#4a3410"],
    lagoona: ["#6ff0dc", "#0b3d44"], ghoulia: ["#c8f04a", "#3d4a08"], abbey: ["#ff9ad0", "#2c4a63"] };
  const flag = () => {
    const r = document.documentElement, k = r.dataset.bdk || "";
    if (keys.has(k)) { r.dataset.mh = "1"; const n = k.slice(2).toLowerCase(); r.style.setProperty("--mhBand", `url(obj/mh-band-${n}.webp?v=2)`); r.style.setProperty("--mhSt", STITCH[n] || "#fff");
      const [sw, sh] = SHELF[n]; r.style.setProperty("--mhShelf", `url(obj/mh-shelf-${n}.webp?v=7)`); r.style.setProperty("--mhShW", sw + "px"); r.style.setProperty("--mhShH", sh + "px");
      const [t1, t2, t3] = TOP[n]; r.style.setProperty("--mhT1", t1); r.style.setProperty("--mhT2", t2); r.style.setProperty("--mhT3", t3);
      const [ua, ud] = UI[n]; r.style.setProperty("--mhAcc", ua); r.style.setProperty("--mhDeep", ud); }
    else { delete r.dataset.mh; r.style.removeProperty("--mhBand"); r.style.removeProperty("--mhSt"); ["--mhShelf", "--mhShW", "--mhShH", "--mhT1", "--mhT2", "--mhT3", "--mhAcc", "--mhDeep"].forEach((v) => r.style.removeProperty(v)); }
  };
  // v515 (osamu: hang the neon hearts in the middle under each shelf, like the Winx pendants): light style "mhNeon" = her
  // neon heart sign (osamu's Gemini picture, obj/mh-neon-<name>.webp, all cut at the same height) floating under the middle
  // of every shelf, just below her shelf strip. Tap = switch (on: the tubes stutter alight; off: they die back to dark glass).
  D.LIGHT_STYLES.mhNeon = "Neon heart";
  const NEON_W = { frankie: 521, draculaura: 831, clawdeen: 523, cleo: 545, lagoona: 596, ghoulia: 492, abbey: 515 }; // px at 480 tall
  function neonEl(w, cfg) {
    const k = document.documentElement.dataset.bdk || "", n = keys.has(k) ? k.slice(2).toLowerCase() : "frankie";
    const phone = w < 600, ph = phone ? 92 : 112, pw = ph * (NEON_W[n] || 520) / 480, gap = (SHELF[n] ? SHELF[n][1] : 58) + 8;
    let hsh = 0; for (const ch of String(cfg.seed || "")) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    const el = document.createElement("div");
    el.className = "lights mhNeon" + (cfg.on ? " on" : "");
    el.style.height = Math.ceil(gap + ph + 18) + "px";
    el.innerHTML = `<div class="mhNF" style="left:${(w / 2 - pw / 2).toFixed(1)}px;top:${gap}px;width:${pw.toFixed(1)}px;height:${ph}px;animation-delay:${(-(hsh % 997) / 997 * 4.6).toFixed(2)}s">`
      + `<img src="obj/mh-neon-${n}.webp?v=3" alt="" draggable="false" decoding="async"></div>`;
    setTimeout(() => el.classList.add("tReady"), 1000);
    el.style.pointerEvents = "auto"; el.style.touchAction = "pan-y";
    el.addEventListener("click", (ev) => {
      const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (Math.abs(x - w / 2) > pw / 2 || y < gap || y > gap + ph) return;
      const cord = el.parentNode && el.parentNode.querySelector(".pullCord"); if (cord) cord.click();
    });
    let was = el.classList.contains("on");
    new MutationObserver(() => { const on = el.classList.contains("on"); if (on === was) return; was = on;
      el.classList.remove("nIn", "nOut"); void el.offsetWidth; el.classList.add(on ? "nIn" : "nOut"); }).observe(el, { attributes: true, attributeFilter: ["class"] });
    return el;
  }
  const baseLights = D.lightsEl;
  D.lightsEl = (w, cfg) => (cfg && cfg.style === "mhNeon" ? neonEl(w, cfg) : baseLights(w, cfg));
  new MutationObserver(flag).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bdk"] });
})();
