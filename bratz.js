/* v482 (2026-12-09): the Bratz room. osamu's Gemini room (bg/bratz.jpg, 1170 wide): Y2K loft with a teal circle wall,
   starry purple ceiling, hot-pink pendants, a leopard-lips poster in Hollywood bulbs, lips sofa, egg chair, zebra rug.
   The wall is dark teal, so this is a dark palette with white words. Shelves are glossy hot-pink lacquer.
   v484: osamu's sharpened picture (gemini-v4-sharp) + moving lights (bratzLights fx, style.css .bratzFx).
   No objects (osamu, v435); shelf trim, lights and sounds can come later. */
(() => {
  const D = window.Decor; if (!D) return;
  const K = "bratz", PINK = "#e0287a";
  D.BACKDROPS[K] = { label: "Bratz room", tone: "dark", fx: "bratzLights", css: () => `url('bg/bratz.jpg?v=3') center top / cover no-repeat, #123c3e` };
  D.MATERIALS[K] = { sheen: 1, label: "Hot pink lacquer", base: PINK, tex: () => ["linear-gradient(180deg, transparent 4.8px, rgba(255,255,255,.5) 5.3px, rgba(255,255,255,.12) 6.6px, transparent 9px)", "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.22) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,.14) 78%, rgba(255,255,255,0))"] };
  // [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme]
  D.PALETTES[K] = { label: "Bratz", t: ["#0e2c2f", "#fff0f8", "#163a3e", "#1a4246", "#1d4549", "#b9d6d6", "#2c5a5e", "#245054", "#3a6a6e", "dark"] };
  D.LOOKS[K] = { label: "Bratz", set: { theme: K, accent: "#ff4fb0", shelfMat: K, backdrop: K, lights: { style: "none", colour: "warm", on: false }, headFont: "fredoka", tileInk: "#ffffff" } };
  // v484 (osamu): the room's lights move. Spots measured on bg/bratz.jpg (percent of the picture): marquee bulbs round the
  // poster chase, the pendants breathe, the spotlights throw slowly shifting pink/lilac pools, ceiling stars twinkle and the
  // glitter stars catch a glint now and then. All in a .paintBox pinned to the top like the cover background.
  const BULBS = [36.84,45.39,40.13,45.39,43.42,45.39,46.71,45.39,50.00,45.39,53.29,45.39,56.58,45.39,59.87,45.39,63.16,45.39,63.16,47.22,63.16,49.06,63.16,50.90,63.16,52.74,63.16,54.57,63.16,56.41,63.16,58.25,63.16,60.08,63.16,61.92,63.16,63.76,63.16,65.60,63.16,67.43,63.16,69.27,59.87,69.27,56.58,69.27,53.29,69.27,50.00,69.27,46.71,69.27,43.42,69.27,40.13,69.27,36.84,69.27,36.84,67.43,36.84,65.60,36.84,63.76,36.84,61.92,36.84,60.08,36.84,58.25,36.84,56.41,36.84,54.57,36.84,52.74,36.84,50.90,36.84,49.06,36.84,47.22];
  const PEND = [16.27,27.27,83.53,27.27];
  const SPOTS = [15.74,39.14,28.37,40.18,41.87,40.55,57.74,40.55,71.36,40.18,84.13,39.14];
  const GLINT = [29.33,46.97,71.77,48.52,75.91,52.60,70.39,55.90,28.99,57.84,24.50,64.25,24.50,54.93,74.19,62.50,71.08,66.38,31.19,68.13];
  const at = (x, y) => `left:${x}%;top:${y}%`;
  const bratzLights = () => {
    let seed = 7; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let h = "";
    for (let i = 0; i < SPOTS.length; i += 2) h += `<i class="bzPool" style="${at(SPOTS[i], SPOTS[i + 1] + 4.2)};--d:-${(i / 2) * 1.7}s"></i><i class="bzSpot" style="${at(SPOTS[i], SPOTS[i + 1])};--d:-${(R() * 5).toFixed(1)}s"></i>`;
    for (let i = 0; i < PEND.length; i += 2) h += `<i class="bzPend" style="${at(PEND[i], PEND[i + 1])};--d:-${i * 1.6}s"></i>`;
    const n = BULBS.length / 2;
    for (let i = 0; i < n; i++) h += `<i class="bzBulb" style="${at(BULBS[i * 2], BULBS[i * 2 + 1])};--d:${(i * 0.09 - n * 0.09).toFixed(2)}s"></i>`;
    for (let i = 0; i < 46; i++) h += `<i class="bzStar" style="${at((R() * 100).toFixed(2), (R() * 10.5).toFixed(2))};--t:${(2.2 + R() * 3.5).toFixed(1)}s;--d:-${(R() * 6).toFixed(1)}s;--s:${(0.6 + R() * 0.8).toFixed(2)}"></i>`;
    for (let i = 0; i < GLINT.length; i += 2) h += `<i class="bzGlint" style="${at(GLINT[i], GLINT[i + 1])};--t:${(5 + R() * 6).toFixed(1)}s;--d:-${(R() * 10).toFixed(1)}s"></i>`;
    return `<div class="paintBox pinTop bratzFx" style="--r:${(1170 / 2080).toFixed(4)}">${h}</div>`;
  };
  const baseFx = D.backdropFx;
  D.backdropFx = (kinds) => String(kinds).split(" ").map((k) => (k === "bratzLights" ? bratzLights() : baseFx(k))).join("");
  if (D.READER_PAGES) D.READER_PAGES[K] = { bg: "#fdeef6", fg: "#3a1030" };
})();
