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
    D.BACKDROPS[K] = { label, tone: "dark", fx: "mhSparkle", css: () => `url('bg/mh-${n}.jpg?v=1') center top / cover no-repeat, ${wall}` };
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
  // v524 (osamu): her interface colour = the colour of her neon heart's glow (sampled from obj/mh-neon-<n>.webp)
  const UI = { frankie: ["#0feff8", "#0a4d44"], draculaura: ["#fa047c", "#5c0a33"], clawdeen: ["#aa2bee", "#2e0f47"], cleo: ["#f5cd05", "#4a3410"],
    lagoona: ["#5adace", "#0b3d44"], ghoulia: ["#ee1b0c", "#4a0806"], abbey: ["#05d2f6", "#2c4a63"] };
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
  const NEON_W = { frankie: [488, 480], draculaura: [928, 610], clawdeen: [588, 480], cleo: [572, 480], lagoona: [616, 480], ghoulia: [541, 480], abbey: [589, 586] }; // file px; 480 = one heart height (wings/caps go beyond)
  function neonEl(w, cfg) {
    const k = document.documentElement.dataset.bdk || "", n = keys.has(k) ? k.slice(2).toLowerCase() : "frankie";
    const phone = w < 600, ph = phone ? 92 : 112, nw = NEON_W[n] || [520, 480], pw = ph * nw[0] / 480, gap = (SHELF[n] ? SHELF[n][1] : 58) + 8;
    let hsh = 0; for (const ch of String(cfg.seed || "")) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    const el = document.createElement("div");
    el.className = "lights mhNeon" + (cfg.on ? " on" : "");
    el.style.height = Math.ceil(gap + ph * nw[1] / 480 + 18) + "px";
    el.innerHTML = `<div class="mhNF" style="left:${(w / 2 - pw / 2).toFixed(1)}px;top:${gap}px;width:${pw.toFixed(1)}px;height:${(ph * nw[1] / 480).toFixed(1)}px;animation-delay:${(-(hsh % 997) / 997 * 4.6).toFixed(2)}s">`
      + `<img src="obj/mh-neon-${n}.webp?v=10" alt="" draggable="false" decoding="async"></div>`;
    setTimeout(() => el.classList.add("tReady"), 1000);
    
    // v516 (osamu): always lit, no switch (in app.js NO_SWITCH)
    let was = el.classList.contains("on");
    new MutationObserver(() => { const on = el.classList.contains("on"); if (on === was) return; was = on;
      el.classList.remove("nIn", "nOut"); void el.offsetWidth; el.classList.add(on ? "nIn" : "nOut"); }).observe(el, { attributes: true, attributeFilter: ["class"] });
    return el;
  }
  const baseLights = D.lightsEl;
  D.lightsEl = (w, cfg) => (cfg && cfg.style === "mhNeon" ? neonEl(w, cfg) : baseLights(w, cfg));
  new MutationObserver(flag).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bdk"] });

  // v526 (osamu: "sparkle coming from the light on the top of the coffin, or something for each girl"): the ceiling
  // light never changes; fine glitter dust drifts down through its beam (twinkling, now and then a tiny star glint) and a
  // few of her own little things float in the coffin, faint and slow: Frankie sparks, Draculaura hearts, Clawdeen stars,
  // Cleo gold dust, Lagoona bubbles (rising), Ghoulia embers, Abbey snowflakes. One canvas in a .paintBox pinned to the
  // top, so the light spot (x .5, y .037 of the picture) lines up with the painted light.
  const mhSparkle = () => `<div class="paintBox pinTop mhDust" style="--r:${(1170 / 2612).toFixed(4)}"><div class="mhDark"></div><canvas></canvas></div>`;
  const MOTIF = { frankie: "spark", draculaura: "heart", clawdeen: "star", cleo: "gold", lagoona: "bubble", ghoulia: "ember", abbey: "flake" };
  let dustOn = false, tilt = 0; const FLECKS = {};
  // v527 (osamu: make the pattern inside the coffin sparkly): glitter flecks spread over her coffin pattern (obj/mh-glitter-<n>.json,
  // made by project files monsterhigh/glitter/flecks.py: [x, y per mille, r, g, b, phase, speed], colour from the print under it);
  // each one flashes briefly, and scrolling turns them like tilting a glittery surface. The light is never changed.
  addEventListener("scroll", (e) => { const t = e.target; tilt += Math.abs((t.scrollTop || 0) - (t._mhLast || 0)); t._mhLast = t.scrollTop || 0; }, { capture: true, passive: true });
  const dustLoop = () => {
    if (dustOn) return; dustOn = true;
    let cv = null, ctx = null, last = 0, motes = [], things = [], girl = "";
    const flk = { next: performance.now() + 2500, steps: null, at: 0, shown: -1 };
    const burst = () => {   // [ms, darkness]: quick stutters, sometimes a longer dead moment, always ending lit
      const out = [], n = 2 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++) { out.push([rnd(40, 120), rnd(.75, 1)]); out.push([rnd(30, 160), rnd(0, .25)]); }
      if (Math.random() < 0.4) { out.push([rnd(350, 900), 1]); out.push([rnd(50, 90), .2]); out.push([rnd(60, 140), .9]); }
      out.push([1, 0]); return out; };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const mote = (w, h, fresh) => {   // a glitter fleck inside the beam: starts near the light, drifts down and spreads out
      const d = fresh ? Math.random() : 0, y = h * (0.045 + d * 0.62), spread = (y / h) * w * 0.42;
      return { x: w * 0.5 + rnd(-1, 1) * spread * Math.random(), y, vy: rnd(5, 13), vx: rnd(-3, 3), ph: rnd(0, 6.3), sp: rnd(1.2, 3.4), r: rnd(0.6, 1.5), hot: Math.random() < 0.12 };
    };
    const thing = (w, h, fresh) => {
      const up = MOTIF[girl] === "bubble";
      return { x: w * rnd(0.22, 0.78), y: fresh ? h * rnd(0.1, 0.9) : (up ? h * 1.02 : h * 0.06), vy: (up ? -1 : 1) * rnd(8, 16), ph: rnd(0, 6.3), s: rnd(0.8, 1.35), spin: rnd(-0.6, 0.6), a: 0, life: 0, flash: 0 };
    };
    const shape = (k, t, x, y, s, acc, a) => {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = acc; ctx.strokeStyle = acc; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.shadowColor = acc; ctx.shadowBlur = 6 * s;
      if (k === "heart") { ctx.rotate(Math.sin(t) * 0.25); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 3); ctx.bezierCurveTo(-6, -1, -3.5, -6, 0, -2.6); ctx.bezierCurveTo(3.5, -6, 6, -1, 0, 3); ctx.fill(); }
      else if (k === "star" || k === "gold") { const L = (k === "gold" ? 2.6 : 4.2) * s; ctx.rotate(t * 0.3); ctx.beginPath();
        for (let i = 0; i < 8; i++) { const r = i % 2 ? L * 0.28 : L, an = i * Math.PI / 4; ctx[i ? "lineTo" : "moveTo"](Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); }
      else if (k === "bubble") { ctx.shadowBlur = 0; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 0, 3.6 * s, 0, 6.3); ctx.stroke();
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-1.2 * s, -1.3 * s, 0.8 * s, 0, 6.3); ctx.fill(); }
      else if (k === "flake") { ctx.rotate(t * 0.4); ctx.lineWidth = 0.8; ctx.strokeStyle = "#fff"; ctx.beginPath();
        for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3, c = Math.cos(an), sn = Math.sin(an), L = 4 * s; ctx.moveTo(0, 0); ctx.lineTo(c * L, sn * L);
          ctx.moveTo(c * L * 0.55, sn * L * 0.55); ctx.lineTo(c * L * 0.55 + Math.cos(an + 0.8) * 1.3 * s, sn * L * 0.55 + Math.sin(an + 0.8) * 1.3 * s); } ctx.stroke(); }
      else if (k === "spark") { ctx.lineWidth = 1; ctx.rotate(t); ctx.beginPath(); ctx.moveTo(-4 * s, -2 * s); ctx.lineTo(-0.5 * s, 0.6 * s); ctx.lineTo(0.6 * s, -0.8 * s); ctx.lineTo(4 * s, 2 * s); ctx.stroke(); }
      else if (k === "ember") { ctx.beginPath(); ctx.arc(0, 0, 1.3 * s, 0, 6.3); ctx.fill(); }
      ctx.restore();
    };
    const frame = (now) => {
      const el = document.querySelector("#backdrop .mhDust canvas");
      if (!el) { dustOn = false; return; }
      requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return;
      const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      const dpr = Math.min(devicePixelRatio || 1, 2.5), w = el.clientWidth, h = el.clientHeight;
      const k = (document.documentElement.dataset.bdk || "").slice(2).toLowerCase();
      if (el !== cv || el.width !== Math.round(w * dpr) || k !== girl) {
        cv = el; ctx = cv.getContext("2d"); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); girl = k;
        motes = Array.from({ length: 0 }, () => mote(w, h, true)); things = Array.from({ length: MOTIF[girl] === "gold" ? 14 : 8 }, () => thing(w, h, true));
      }
      const acc0 = getComputedStyle(document.documentElement).getPropertyValue("--mhAcc").trim() || "#ffffff", t = now / 1000, acc = mix(acc0, "#ffffff", 0.45);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = "lighter";
      const lx = w * 0.5, ly = h * 0.037;
      // v528 (osamu: "the light should flicker / turn on and off quickly like a haunted house in scary movies"): the beam dust
      // is gone; instead the ceiling light stays on, then now and then stutters: a burst of quick off/on flicks, sometimes a
      // short blackout, then back on. Darkness = .mhDark over her backdrop (opacity only); glitter and her floating bits dim with it.
      if (now >= flk.next) { flk.steps = burst(); flk.next = Infinity; flk.at = now; }
      let dark = 0;
      if (flk.steps) { let el2 = now - flk.at, i = 0; while (i < flk.steps.length && el2 > flk.steps[i][0]) { el2 -= flk.steps[i][0]; i++; }
        if (i >= flk.steps.length) { flk.steps = null; flk.next = now + rnd(4500, 11000); } else dark = flk.steps[i][1]; }
      if (dark !== flk.shown) { flk.shown = dark; const dk = el.parentNode.querySelector(".mhDark"); if (dk) dk.style.opacity = dark; }
      const lit = 1 - dark;
      if (girl && !(girl in FLECKS)) { FLECKS[girl] = null; fetch(`obj/mh-glitter-${girl}.json?v=1`).then((r) => r.json()).then((d) => { FLECKS[girl] = d; }).catch(() => {}); }
      const fl = FLECKS[girl];
      if (fl && lit > 0.3) { const kx = w / 1000, ky = h / 1000, tl = tilt * 0.01, unit = Math.max(0.75, w / 560);
        for (let i = 0; i < fl.length; i++) {
          const f = fl[i], v = Math.sin(f[5] + t * f[6] * 1.3 + tl * f[6]);
          if (v < 0.88) continue;
          const p = Math.pow((v - 0.88) / 0.12, 3), x = f[0] * kx, y = f[1] * ky, wm = 0.3 + p * 0.7;
          const r = Math.round(f[2] + (255 - f[2]) * wm), g = Math.round(f[3] + (255 - f[3]) * wm), b = Math.round(f[4] + (255 - f[4]) * wm);
          const rad = (0.5 + p * 0.95) * unit, gr = ctx.createRadialGradient(x, y, 0, x, y, rad * 2.4);
          gr.addColorStop(0, `rgba(${r},${g},${b},${(0.9 * p + 0.15) * lit})`); gr.addColorStop(0.4, `rgba(${r},${g},${b},${0.35 * p * lit})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = gr; ctx.fillRect(x - rad * 2.4, y - rad * 2.4, rad * 4.8, rad * 4.8);
          if (p > 0.9) { const L = rad * 2.6; ctx.strokeStyle = `rgba(255,255,255,${(p - 0.9) * 4})`; ctx.lineWidth = 0.4;
            ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke(); }
        } }
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]; m.y += m.vy * dt; m.x += (m.vx + Math.sin(t * 0.7 + m.ph) * 2) * dt;
        const spread = ((m.y - ly) / h) * w * 0.46;
        if (m.y > h * 0.72 || Math.abs(m.x - lx) > spread + 6) { motes[i] = mote(w, h, false); continue; }
        const beam = 1 - Math.min(1, Math.abs(m.x - lx) / (spread + 1)), fall = 1 - (m.y - ly) / (h * 0.68);
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * m.sp + m.ph), 3), a = Math.min(1, (0.35 + 0.85 * tw) * (0.35 + 0.65 * beam) * fall);
        if (a < 0.02) continue;
        const r = m.r * (1 + tw * 0.6), g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r * 3);
        g.addColorStop(0, `rgba(255,248,236,${0.9 * a})`); g.addColorStop(0.45, `rgba(255,236,210,${0.3 * a})`); g.addColorStop(1, "rgba(255,236,210,0)");
        ctx.fillStyle = g; ctx.fillRect(m.x - r * 3, m.y - r * 3, r * 6, r * 6);
        if (m.hot && tw > 0.85) { const L = r * 4.5 * (tw - 0.85) / 0.15; ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`; ctx.lineWidth = 0.45;
          ctx.beginPath(); ctx.moveTo(m.x - L, m.y); ctx.lineTo(m.x + L, m.y); ctx.moveTo(m.x, m.y - L); ctx.lineTo(m.x, m.y + L); ctx.stroke(); }
      }
      const kind = MOTIF[girl];
      if (kind) for (let i = 0; i < things.length; i++) {
        const o = things[i]; o.life += dt; o.y += o.vy * dt; o.x += Math.sin(t * 0.6 + o.ph) * 6 * dt;
        if (o.y < -20 || o.y > h + 20) { things[i] = thing(w, h, false); continue; }
        let a = Math.min(1, o.life / 2) * (kind === "bubble" ? 0.7 : 0.6);
        if (kind === "spark") { a *= Math.pow(Math.max(0, Math.sin(t * 2.2 + o.ph * 3)), 12); }          // short electric flicks
        else if (kind === "star" || kind === "gold") a *= 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + o.ph), 2);
        else if (kind === "ember") a *= 0.5 + 0.5 * Math.sin(t * 3 + o.ph);
        if (a < 0.02) continue;
        shape(kind, t * o.spin + o.ph, o.x, o.y, o.s * Math.max(1, w / 420), kind === "gold" ? "#ffd970" : acc, a * (0.35 + 0.65 * lit));
      }
    };
    requestAnimationFrame(frame);
  };
  const baseFx = D.backdropFx;
  D.backdropFx = (kinds) => String(kinds).split(" ").map((k) => (k === "mhSparkle" ? (setTimeout(dustLoop, 0), mhSparkle()) : baseFx(k))).join("");
})();
