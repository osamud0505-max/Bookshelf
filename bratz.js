/* v482 (2026-12-09): the Bratz room. osamu's Gemini room (bg/bratz.jpg, 1170 wide): Y2K loft with a teal circle wall,
   starry purple ceiling, hot-pink pendants, a leopard-lips poster in Hollywood bulbs, lips sofa, egg chair, zebra rug.
   The wall is dark teal, so this is a dark palette with white words. Shelves are glossy hot-pink lacquer.
   No objects (osamu, v435); shelf trim, lights and sounds can come later. */
(() => {
  const D = window.Decor; if (!D) return;
  const K = "bratz", PINK = "#e0287a";
  D.BACKDROPS[K] = { label: "Bratz room", tone: "dark", fx: "", css: () => `url('bg/bratz.jpg?v=1') center top / cover no-repeat, #123c3e` };
  D.MATERIALS[K] = { sheen: 1, label: "Hot pink lacquer", base: PINK, tex: () => ["linear-gradient(180deg, transparent 4.8px, rgba(255,255,255,.5) 5.3px, rgba(255,255,255,.12) 6.6px, transparent 9px)", "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.22) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,.14) 78%, rgba(255,255,255,0))"] };
  // [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme]
  D.PALETTES[K] = { label: "Bratz", t: ["#0e2c2f", "#fff0f8", "#163a3e", "#1a4246", "#1d4549", "#b9d6d6", "#2c5a5e", "#245054", "#3a6a6e", "dark"] };
  D.LOOKS[K] = { label: "Bratz", set: { theme: K, accent: "#ff4fb0", shelfMat: K, backdrop: K, lights: { style: "none", colour: "warm", on: false }, headFont: "fredoka", tileInk: "#ffffff" } };
  if (D.READER_PAGES) D.READER_PAGES[K] = { bg: "#fdeef6", fg: "#3a1030" };
})();
