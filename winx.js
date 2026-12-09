/* v447 (2026-12-08): the Winx rooms. One look per member, made like the princess closet: osamu's Gemini edit of
   bg/closet.jpg with the member's pattern on the back wall and the lacquer frame in her colour (bg/winx-<name>.jpg,
   1170 wide, pinned to the top so the ceiling light shows). The walls are pale and busy, so these looks use light
   palettes (dark ink), and their words get a soft pale halo (style.css, html[data-winx]). Shelves are glossy lacquer
   in the frame's colour. No objects (osamu, v435); lights and trims can come later. */
(() => {
  const D = window.Decor; if (!D) return;
  // name, label, frame lacquer, wall (bg), ink (fg), accent
  const ROOMS = [
    ["bloom", "Bloom's room", "#4a82ae", "#dfe9f4", "#123a63", "#f08a2c"],
    ["stella", "Stella's room", "#d9bb6f", "#fbf1d2", "#7a2410", "#e8423a"],
    ["flora", "Flora's room", "#d8a4a9", "#fbe6ea", "#7a1d3c", "#e45a86"],
    ["musa", "Musa's room", "#27488a", "#f6dce8", "#1b2f6e", "#e0284f"],
    ["tecna", "Tecna's room", "#b99ec3", "#efe6f4", "#3e1f5c", "#8cc63f"],
    ["aisha", "Aisha's room", "#bfba70", "#f3f1d2", "#14506b", "#e8478f"],
  ];
  const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const keys = new Set();
  for (const [n, , frame, wall, ink, accent] of ROOMS) {
    const label = n[0].toUpperCase() + n.slice(1); // v459 (osamu): just the name, "Bloom" not "Bloom's room"
    const K = "winx" + n[0].toUpperCase() + n.slice(1);
    keys.add(K);
    D.BACKDROPS[K] = { label, tone: "light", fx: "", css: () => `url('bg/winx-${n}.jpg?v=1') center top / cover no-repeat, ${frame}` };
    D.MATERIALS[K] = { sheen: 1, label: label + " lacquer", base: frame, tex: () => ["linear-gradient(180deg, transparent 4.8px, rgba(255,255,255,.45) 5.3px, rgba(255,255,255,.1) 6.6px, transparent 9px)", "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.2) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,.12) 78%, rgba(255,255,255,0))"] };
    // [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme]
    D.PALETTES[K] = { label, t: [wall, ink, mix(wall, "#ffffff", 0.35), mix(wall, "#ffffff", 0.6), mix(wall, ink, 0.1), mix(ink, wall, 0.3), mix(wall, ink, 0.25), mix(wall, ink, 0.14), mix(wall, ink, 0.3), "light"] };
    D.LOOKS[K] = { label, set: { theme: K, accent, shelfMat: K, backdrop: K, lights: { style: "winxPend", colour: "warm", on: true }, headFont: "kavoon", tileInk: "#ffffff" } };
    if (D.READER_PAGES) D.READER_PAGES[K] = { bg: mix(wall, "#ffffff", 0.5), fg: ink };
  }
  // a flag on <html> while a Winx room is up, for the text halo in style.css
  // v457: each room's candy "jelly" colours for its buttons, pills and search bar (light, deep, deep as r,g,b)
  const JELLY = { winxBloom: ["#8fd0ff", "#2f86d6"], winxStella: ["#ffe07a", "#f0941c"], winxFlora: ["#ffa9cf", "#e2508f"],
    winxMusa: ["#7fb0ff", "#2a4fb8"], winxTecna: ["#d2adff", "#7b3fd1"], winxAisha: ["#86f2d6", "#16a892"] };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
  const flag = () => {
    const r = document.documentElement, k = r.dataset.bdk || "";
    if (keys.has(k)) {
      r.dataset.winx = "1"; const [a, b] = JELLY[k];
      r.style.setProperty("--wxJ1", a); r.style.setProperty("--wxJ2", b); r.style.setProperty("--wxJr", rgb(b));
    } else { delete r.dataset.winx; ["--wxJ1", "--wxJ2", "--wxJr"].forEach((v) => r.style.removeProperty(v)); }
  };
  new MutationObserver(flag).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bdk"] });
})();
