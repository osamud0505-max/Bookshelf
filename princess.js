// v552 (osamu: princess theme lettering): in the Princess closet look the titles are set in rhinestones: a flowing script
// written in round crystal stones, white with a blush of pink, and a slow sparkle that sweeps along the words now and
// then, lighting the stones it passes and flaring a few into pink-violet star glints. The main title wears a small
// rhinestone crown. The words are laid out by the page as usual (in the same script, transparent), and a canvas over each
// title draws the stones along the centre line of every stroke, so the letters sit exactly where the text would.
(() => {
  const FONT = "'Princess Sofia'", WEIGHT = 400;
  const SWEEP_MS = 7000; // one slow sweep along the words, then a rest before the next
  const live = new Map(); // element -> rec
  let raf = 0, io = null, on = false;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const isOn = () => document.documentElement.dataset.bdk === "closet";

  // ---- stones along the middle of every stroke: a distance map of the drawn words (how far each inked pixel is from the
  // edge), then stones placed deepest first, each kept only if no stone sits closer than `gap`. The middles of the strokes
  // fill first, so the stones run in one tidy row along each stroke, like hand-set crystals
  function stonesFrom(m, W, H, gap) {
    const INF = 1e9, dt = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) dt[i] = m[i] ? INF : 0;
    const A = 1, D = 1.414;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!dt[i]) continue; let v = dt[i];
      if (x > 0) v = Math.min(v, dt[i - 1] + A); if (y > 0) { v = Math.min(v, dt[i - W] + A); if (x > 0) v = Math.min(v, dt[i - W - 1] + D); if (x < W - 1) v = Math.min(v, dt[i - W + 1] + D); } dt[i] = v; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!dt[i]) continue; let v = dt[i];
      if (x < W - 1) v = Math.min(v, dt[i + 1] + A); if (y < H - 1) { v = Math.min(v, dt[i + W] + A); if (x < W - 1) v = Math.min(v, dt[i + W + 1] + D); if (x > 0) v = Math.min(v, dt[i + W - 1] + D); } dt[i] = v; }
    const cand = [];
    for (let i = 0; i < W * H; i++) if (dt[i] >= 1.5) cand.push(i);
    cand.sort((p, q) => dt[q] - dt[p]);
    const cell = gap, GW = Math.ceil(W / cell) + 1, grid = new Map(), out = [];
    for (const i of cand) {
      const x = i % W, y = (i / W) | 0, cx = (x / cell) | 0, cy = (y / cell) | 0;
      let ok = true;
      for (let yy = cy - 1; yy <= cy + 1 && ok; yy++) for (let xx = cx - 1; xx <= cx + 1 && ok; xx++) {
        const l = grid.get(yy * GW + xx); if (l) for (const s of l) if ((s.x - x) ** 2 + (s.y - y) ** 2 < gap * gap) { ok = false; break; } }
      if (!ok) continue;
      const s = { x, y, dt: dt[i] }; out.push(s); const key = cy * GW + cx; (grid.get(key) || grid.set(key, []).get(key)).push(s);
    }
    return out;
  }

  // a small crown over the main title, as stone positions in a 100 x 60 box: band, five points with a jewel on each tip
  function crownStones(cx, top, w) {
    const s = w / 100, pts = [], jewels = [];
    const line = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) pts.push({ x: cx + (x0 + (x1 - x0) * i / n - 50) * s, y: top + (y0 + (y1 - y0) * i / n) * s }); };
    line(14, 56, 86, 56, 12); line(16, 48, 84, 48, 11); // the band, two rows
    const tips = [[6, 16], [28, 6], [50, 0], [72, 6], [94, 16]], vall = [[18, 34], [39, 26], [61, 26], [82, 34]];
    const zig = [[16, 46], tips[0], vall[0], tips[1], vall[1], tips[2], vall[2], tips[3], vall[3], tips[4], [84, 46]];
    for (let k = 0; k < zig.length - 1; k++) { const [a, b] = zig[k], [c, d] = zig[k + 1]; line(a, b, c, d, Math.max(2, Math.round(Math.hypot(c - a, d - b) / 6.5))); }
    for (const [x, y] of tips) jewels.push({ x: cx + (x - 50) * s, y: top + (y - 7) * s, big: true });
    return { pts, jewels };
  }

  // ---- v553: osamu's own Gemini rhinestone pictures for the main title and the four built-in shelves. Each picture comes with
  // its stones (found offline by sources in project files princess/titles: centre + radius, as fractions of the width), so the
  // sparkle lands on real stones. Other shelf names keep the drawn stones below
  const PICS = { "reading": "reading", "to read": "toread", "read": "read", "did not finish": "dnf" };
  const PIC_V = 3, picCache = new Map();
  function picData(name) {
    if (picCache.has(name)) return picCache.get(name);
    const img = new Image(); img.decoding = "async"; img.src = `obj/pr-t-${name}.webp?v=${PIC_V}`;
    const pr = Promise.all([fetch(`obj/pr-t-${name}.json?v=${PIC_V}`).then((r) => r.json()), img.decode().then(() => img)]);
    picCache.set(name, pr); return pr;
  }
  function picName(el) {
    if (el.classList.contains("title")) return "princess";
    const tb = textBox(el); return tb ? PICS[tb.text.trim().toLowerCase()] || null : null;
  }
  function buildPic(el, name, key, data, img) {
    const main = name === "princess";
    // one stone size for every title so they match: a median stone is R css px across its radius
    // v558: the main title (now "Princess closet") is sized by width, so the longer picture doesn't grow: at most 270 px or 70% of the screen
    const R = 1.2, cssW = main ? Math.round(Math.min(270, innerWidth * 0.7)) : Math.round(R / data.med), cssH = Math.round(cssW / data.ar), pad = 14;
    const dpr = Math.min(3, devicePixelRatio || 1);
    const box = document.createElement("span"); box.className = "prPicBox"; box.setAttribute("aria-hidden", "true");
    box.style.cssText = `width:${cssW}px;height:${cssH}px`;
    const cv = document.createElement("canvas"); cv.className = "prStones";
    cv.width = Math.round((cssW + pad * 2) * dpr); cv.height = Math.round((cssH + pad * 2) * dpr);
    cv.style.cssText = `width:${cssW + pad * 2}px;height:${cssH + pad * 2}px;left:${-pad}px;top:${-pad}px`;
    box.append(cv); el.prepend(box); el.classList.add("prPic");
    const stones = data.s.map(([x, y, r]) => ({ x: pad + x * cssW, y: pad + y * cssW, r: r * cssW, ph: Math.random() * 6.28 }));
    let jewels = [];
    if (main) { // the crown's big tip stones glint on their own
      const big = stones.filter((s) => s.r >= data.med * cssW * 1.3 && s.y < pad + cssH * 0.55).sort((a, b) => a.y - b.y);
      jewels = big.slice(0, 5);
    }
    const set = document.createElement("canvas"); set.width = cv.width; set.height = cv.height;
    { const sg = set.getContext("2d"); sg.drawImage(img, pad * dpr, pad * dpr, cssW * dpr, cssH * dpr); }
    const rec = { set, setAlpha: 1, el, cv, box, ctx: cv.getContext("2d"), dpr, cssW: cssW + pad * 2, cssH: cssH + pad * 2, stones, jewels, plainStones: true,
      fs: main ? 40 : 26, key, t0: performance.now() - Math.random() * SWEEP_MS, vis: true };
    if (io) io.observe(el);
    return rec;
  }

  function textBox(el) {
    // the words only, not the count beside them
    const r = document.createRange(); let tn = null;
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { tn = n; break; }
    if (!tn) return null;
    r.selectNodeContents(tn);
    return { rect: r.getBoundingClientRect(), text: tn.textContent };
  }

  function build(el) {
    const tb = textBox(el); if (!tb || tb.rect.width < 4) return null;
    const host = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize), dpr = Math.min(3, devicePixelRatio || 1);
    const crown = el.classList.contains("title");
    const padX = fs * 0.5, padTop = fs * (crown ? 1.05 : 0.35), padBot = fs * 0.45;
    const cssW = Math.ceil(tb.rect.width + padX * 2), cssH = Math.ceil(tb.rect.height + padTop + padBot);
    // the words drawn big enough to thin cleanly (strokes ~ 9 px), whatever the screen
    const k = 3.2, W = Math.ceil(cssW * k), H = Math.ceil(cssH * k);
    const oc = document.createElement("canvas"); oc.width = W; oc.height = H;
    const g = oc.getContext("2d", { willReadFrequently: true });
    g.font = `${WEIGHT} ${fs * k}px ${FONT}`; g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
    // the baseline where the page put it: the font's ascent from the text box top
    const mtx = g.measureText(tb.text), asc = mtx.fontBoundingBoxAscent || fs * k * 0.9;
    const lineTop = (tb.rect.height * k - (asc + (mtx.fontBoundingBoxDescent || fs * k * 0.3))) / 2;
    g.fillText(tb.text, padX * k, padTop * k + lineTop + asc);
    const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    const r0 = fs * 0.056; // stone radius, css px
    const stones = stonesFrom(m, W, H, r0 * 2.08 * k).map((p) => ({ x: p.x / k, y: p.y / k, r: r0 * (0.94 + Math.random() * 0.12) }));
    const jewels = [];
    if (crown) {
      const cw = Math.min(fs * 1.1, cssW * 0.4), c = crownStones(cssW / 2, padTop - cw * 0.62, cw);
      for (const p of c.pts) stones.push({ x: p.x, y: p.y, r: r0 * 0.78 });
      for (const j of c.jewels) { const s = { x: j.x, y: j.y, r: r0 * 1.35 }; stones.push(s); jewels.push(s); }
    }
    for (const s of stones) { s.ph = Math.random() * 6.28; s.tw = 0; }
    const cv = document.createElement("canvas"); cv.className = "prStones"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    cv.style.cssText = `width:${cssW}px;height:${cssH}px;left:${tb.rect.left - host.left - padX}px;top:${tb.rect.top - host.top - padTop}px`;
    el.append(cv);
    // the letter shapes themselves, kept as a faint dark setting under the stones, so the words read even where the stones are small
    const set = document.createElement("canvas"); set.width = Math.round(cssW * dpr); set.height = Math.round(cssH * dpr);
    { const sg = set.getContext("2d"); sg.filter = `blur(${(fs * 0.03 * dpr).toFixed(1)}px)`; sg.globalAlpha = 0.5; sg.drawImage(oc, 0, 0, set.width, set.height);
      sg.filter = "none"; sg.globalAlpha = 1; sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#4a0030"; sg.fillRect(0, 0, set.width, set.height); }
    const rec = { set, el, cv, ctx: cv.getContext("2d"), dpr, cssW, cssH, stones, jewels, fs, key: tb.text + "|" + fs + "|" + Math.round(tb.rect.width), t0: performance.now() - Math.random() * SWEEP_MS, vis: true, sprite: null };
    if (io) io.observe(el);
    return rec;
  }

  // one stone, drawn once per size into a sprite: crystal sphere, white core, blush rim, tiny highlight top-left
  const spriteCache = new Map();
  function sprite(rPx) {
    const key = Math.round(rPx * 4); if (spriteCache.has(key)) return spriteCache.get(key);
    const R = Math.ceil(rPx) + 2, c = document.createElement("canvas"); c.width = c.height = R * 2; const g = c.getContext("2d");
    const sh = g.createRadialGradient(R, R + rPx * 0.25, rPx * 0.6, R, R + rPx * 0.25, rPx + 2);
    sh.addColorStop(0, "rgba(70,0,40,.55)"); sh.addColorStop(1, "rgba(70,0,40,0)"); g.fillStyle = sh; g.fillRect(0, 0, R * 2, R * 2);
    let gr = g.createRadialGradient(R - rPx * 0.25, R - rPx * 0.3, rPx * 0.05, R, R, rPx);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.55, "#fff4fa"); gr.addColorStop(0.85, "#f8cde6"); gr.addColorStop(1, "#d98ab9");
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, rPx, 0, 6.2832); g.fill();
    // facets: a faint lighter wedge and a darker one, so it reads as cut crystal, not a pearl
    g.globalAlpha = 0.35; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(R, R); g.arc(R, R, rPx * 0.9, 3.6, 4.6); g.fill();
    g.globalAlpha = 0.18; g.fillStyle = "#a0407e"; g.beginPath(); g.moveTo(R, R); g.arc(R, R, rPx * 0.9, 0.3, 1.3); g.fill();
    g.globalAlpha = 1; g.fillStyle = "#fff"; g.beginPath(); g.arc(R - rPx * 0.35, R - rPx * 0.38, rPx * 0.22, 0, 6.2832); g.fill();
    const s = { c, R }; spriteCache.set(key, s); return s;
  }

  function star(g, x, y, len, a) {
    // a four-point glint with a soft violet-pink bloom
    g.save(); g.globalCompositeOperation = "lighter";
    let gr = g.createRadialGradient(x, y, 0, x, y, len * 0.9);
    gr.addColorStop(0, `rgba(255,150,235,${0.55 * a})`); gr.addColorStop(0.4, `rgba(214,80,255,${0.28 * a})`); gr.addColorStop(1, "rgba(160,40,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, len * 0.9, 0, 6.2832); g.fill();
    g.globalAlpha = a; g.fillStyle = "#fff";
    for (const [dx, dy, l] of [[1, 0, len], [0, 1, len], [0.7, 0.7, len * 0.42], [0.7, -0.7, len * 0.42]]) {
      const w = l * 0.075 + 0.4;
      g.beginPath(); g.moveTo(x - dx * l, y - dy * l); g.lineTo(x - dy * w, y + dx * w); g.lineTo(x + dx * l, y + dy * l); g.lineTo(x + dy * w, y - dx * w); g.closePath(); g.fill();
    }
    g.beginPath(); g.arc(x, y, len * 0.09 + 0.6, 0, 6.2832); g.fill();
    g.restore();
  }

  function draw(rec, now) {
    const g = rec.ctx, dpr = rec.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, rec.cv.width, rec.cv.height); g.globalAlpha = rec.setAlpha || 0.75; g.drawImage(rec.set, 0, 0); g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the sweep: a band of light that travels left to right over SWEEP_MS * .55, then rests
    const t = ((now - rec.t0) % SWEEP_MS) / SWEEP_MS, run = t / 0.55, live = run <= 1;
    const bandX = -rec.fs + run * (rec.cssW + rec.fs * 2), bandW = rec.fs * 1.1;
    const flares = [];
    for (const s of rec.stones) {
      const near = live ? Math.max(0, 1 - Math.abs(s.x - bandX) / bandW) : 0;
      const tw = 0.5 + 0.5 * Math.sin(now / 900 + s.ph); // every stone breathes a little on its own
      const lit = Math.min(1, near * 1.15 + tw * 0.12);
      if (!rec.plainStones) {
        const sp = sprite(s.r * dpr);
        g.globalAlpha = 0.86 + lit * 0.14;
        g.drawImage(sp.c, s.x - sp.R / dpr, s.y - sp.R / dpr, (sp.R * 2) / dpr, (sp.R * 2) / dpr);
      }
      if (lit > 0.05) {
        g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = lit * 0.75;
        const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.6);
        gr.addColorStop(0, "rgba(255,220,245,.9)"); gr.addColorStop(0.5, "rgba(230,110,255,.35)"); gr.addColorStop(1, "rgba(200,60,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r * 2.6, 0, 6.2832); g.fill(); g.restore();
      }
      // a few stones the band passes flare into stars (chosen by phase so it's a different few each time)
      if (near > 0.55 && Math.sin(s.ph * 7.3 + Math.floor((now - rec.t0) / SWEEP_MS) * 1.7) > 0.72) flares.push([s, (near - 0.55) / 0.45]);
    }
    g.globalAlpha = 1;
    for (const [s, a] of flares) star(g, s.x, s.y, rec.fs * 0.3, Math.sin(a * 1.5708));
    // the crown jewels always glint softly, slowly, out of step
    for (const j of rec.jewels) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(now / 1400 + j.ph)); star(g, j.x, j.y, rec.fs * 0.2 * (0.7 + a * 0.3), a); }
  }


  // ---- v559 (osamu: light and shine inside the shelf hearts, like their twinkling glitter-lights clip): a canvas behind the
  // heart apron of every shelf (so it only shows through the heart holes) with a soft pink glow and glitter that twinkles in
  // pink and white, a few specks flaring into little star crosses. The apron tile is 59.8 x 60 px, repeated "round", and its
  // heart hole spans x 18.1-43.5, y 14.8-36.3 of a tile
  // v560 (osamu: "filled with vibrant pink, like glass where you can still semi see the rod, then sparkling that comes out
  // of the hole and light coming out of it"): two canvases per shelf. Under the apron: the heart's tinted glass (vibrant pink
  // you see the rail through, a glossy streak, a brighter core breathing). Over the apron: the light spilling out round each
  // heart and glitter that pours out of the hole and drifts down over the shelf front, twinkling pink and white.
  const TILE = 59.8, HX0 = 17.6, HX1 = 42.3, HY0 = 15.2, HY1 = 35.0, OUT = 26, DOWN = 170; // DOWN (v567): room under the apron for the lamp light cast onto the closet // v564: osamu's painted bulb apron (obj/closet-heart-bulb.webp) // OUT: room over the apron for light/sparkles
  const hearts = new Map(); // plank -> rec
  function heartPath(g, h) { // the heart hole's outline (matches the apron's cut-out)
    const w = h.x1 - h.x0, H = h.y1 - h.y0, x = h.x0, y = h.y0;
    g.beginPath();
    g.moveTo(x + w * 0.5, y + H * 0.24);
    g.bezierCurveTo(x + w * 0.38, y - H * 0.04, x - w * 0.02, y + H * 0.02, x + w * 0.02, y + H * 0.36);
    g.bezierCurveTo(x + w * 0.06, y + H * 0.62, x + w * 0.36, y + H * 0.8, x + w * 0.5, y + H);
    g.bezierCurveTo(x + w * 0.64, y + H * 0.8, x + w * 0.94, y + H * 0.62, x + w * 0.98, y + H * 0.36);
    g.bezierCurveTo(x + w * 1.02, y + H * 0.02, x + w * 0.62, y - H * 0.04, x + w * 0.5, y + H * 0.24);
    g.closePath();
  }
  function heartRec(pl) {
    const W = pl.clientWidth; if (W < 40) return null;
    const n = Math.max(1, Math.round(W / TILE)), tw = W / n, dpr = Math.min(2, devicePixelRatio || 1);
    const mk = (cls, h) => { const c = document.createElement("canvas"); c.className = cls; c.setAttribute("aria-hidden", "true");
      c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); c.style.width = W + "px"; c.style.height = h + "px"; return c; };
    const glass = mk("prHearts", 60), over = mk("prHeartsOut", 60 + OUT * 2), cast = mk("prHeartsCast", DOWN); // v567: cast sits in the closet rail layer (in front of the clothes)
    pl.prepend(glass); pl.append(over);
    const host = pl.parentElement && pl.parentElement.querySelector(".lights"); if (host) host.append(cast);
    const holes = [];
    for (let i = 0; i < n; i++) {
      const k = tw / TILE, x0 = i * tw + HX0 * k, x1 = i * tw + HX1 * k;
      holes.push({ x0, x1, y0: HY0, y1: HY1, cx: (x0 + x1) / 2, cy: (HY0 + HY1) / 2 + 1, ph: Math.random() * 6.28, sp: [] });
    }
    return { pl, cv: glass, over, g1: glass.getContext("2d"), g2: over.getContext("2d"), dpr, W, holes, last: 0, t0: performance.now(), cast: host ? cast : null, g3: cast.getContext("2d"), host, posAt: 0 };
  }
  const HEART_SPARKLE = false;
  function lampIgnite(t, h) { // 0 -> 1 over ~1.1s with two quick flickers, like a bulb catching
    if (t <= 0) return 0; if (t > 1100) return 1;
    const k = t / 1100, base = k * k * (3 - 2 * k);
    const fl = (t > 120 && t < 200) || (t > 330 && t < 390) ? 0.25 : 1;
    return base * fl;
  }
  function drawHearts(r, now) {
    if (now - r.last < 30) return; r.last = now; // ~30 fps, smooth enough for slow light
    const g = r.g1, o = r.g2;
    g.setTransform(r.dpr, 0, 0, r.dpr, 0, 0); g.clearRect(0, 0, r.W, 60);
    o.setTransform(r.dpr, 0, 0, r.dpr, 0, r.dpr * OUT); o.clearRect(0, -OUT, r.W, 60 + OUT * 2);
    const c3 = r.cast ? r.g3 : null, CY = 40; // cast canvas starts at plank y CY
    if (c3) {
      if (now - r.posAt > 500) { r.posAt = now; const a = r.pl.getBoundingClientRect(), b = r.host.getBoundingClientRect();
        r.cast.style.left = (a.left - b.left) + "px"; r.cast.style.top = (a.top - b.top + CY) + "px"; }
      c3.setTransform(r.dpr, 0, 0, r.dpr, 0, -r.dpr * CY); c3.clearRect(0, CY, r.W, DOWN);
    }
    for (let i = 0; i < r.holes.length; i++) {
      const h = r.holes[i];
      // v567 (osamu: "no light coming out, they need to work like lamps"): each bulb switches on with a short stutter, left to
      // right, then breathes slowly with now and then a soft filament dip; its light washes the shelf front and pools on the closet below
      const ig = lampIgnite(now - r.t0 - i * 140, h);
      if (!h.dipAt || now > h.dipAt + 400) { if (!h.dipAt || Math.random() < 0.004) h.dipAt = now + 2000 + Math.random() * 9000; }
      const dt = now - h.dipAt, dip = dt > 0 && dt < 400 ? 1 - 0.22 * Math.sin(dt / 400 * Math.PI) : 1;
      const br = ig * dip * (0.84 + 0.16 * Math.sin(now / 1700 + h.ph));
      if (br < 0.01) continue;
      {
        const w0 = h.x1 - h.x0;
        o.save(); o.globalCompositeOperation = "screen";
        let lg = o.createRadialGradient(h.cx, h.cy, w0 * 0.4, h.cx, h.cy, w0 * 2.3); // the lamp lighting the shelf front around it
        lg.addColorStop(0, `rgba(255,95,190,${0.55 * br})`); lg.addColorStop(0.45, `rgba(255,70,175,${0.22 * br})`); lg.addColorStop(1, "rgba(255,60,170,0)");
        o.fillStyle = lg; o.fillRect(h.cx - w0 * 2.3, -OUT, w0 * 4.6, 60 + OUT * 2);
        o.restore();
        if (c3) { // the light pooling down onto the rail and clothes under the shelf
          c3.save(); c3.globalCompositeOperation = "lighter";
          c3.save(); c3.translate(h.cx, 50); c3.scale(1, 2.2); // pool of light
          lg = c3.createRadialGradient(0, 0, 0, 0, 0, w0 * 2.1);
          lg.addColorStop(0, `rgba(255,120,200,${0.42 * br})`); lg.addColorStop(0.35, `rgba(200,50,150,${0.2 * br})`); lg.addColorStop(1, "rgba(160,30,120,0)");
          c3.fillStyle = lg; c3.beginPath(); c3.arc(0, 0, w0 * 2.1, 0, 6.2832); c3.fill(); c3.restore();
          // soft beam of light falling from the lamp, slowly swelling
          const sw = 1 + 0.08 * Math.sin(now / 2600 + h.ph), top = 44, bot = 44 + DOWN * 0.95, hw0 = w0 * 0.42, hw1 = w0 * 1.15 * sw;
          lg = c3.createLinearGradient(0, top, 0, bot);
          lg.addColorStop(0, `rgba(255,150,215,${0.32 * br})`); lg.addColorStop(0.5, `rgba(255,90,190,${0.12 * br})`); lg.addColorStop(1, "rgba(255,80,180,0)");
          c3.fillStyle = lg; c3.filter = `blur(${4}px)`;
          c3.beginPath(); c3.moveTo(h.cx - hw0, top); c3.lineTo(h.cx + hw0, top); c3.lineTo(h.cx + hw1, bot); c3.lineTo(h.cx - hw1, bot); c3.closePath(); c3.fill();
          c3.filter = "none"; c3.restore();
        }
      }
      const w = h.x1 - h.x0, H = h.y1 - h.y0;
      // v564: the bulbs are osamu's painting now (the apron is solid, nothing shows through), so the light is laid over it: the
      // filament glows white-hot and lights the pink glass from inside, breathing slowly
      let gr;
      o.save(); heartPath(o, h); o.clip(); o.globalCompositeOperation = "lighter";
      gr = o.createRadialGradient(h.cx, h.cy + H * 0.08, 0, h.cx, h.cy + H * 0.05, w * 0.55); // v564b: softer so the painted pink glass + filament still read
      gr.addColorStop(0, `rgba(255,215,235,${0.6 * br})`); gr.addColorStop(0.3, `rgba(255,70,175,${0.38 * br})`);
      gr.addColorStop(0.65, `rgba(255,60,165,${0.1 * br})`); gr.addColorStop(1, "rgba(255,40,150,0)");
      o.fillStyle = gr; o.fillRect(h.x0 - 1, h.y0 - 1, w + 2, H + 2);
      o.restore();
      // the bulb's bloom over the shelf front: the heart's own shape glowing out (canvas blur), then a wide soft halo
      o.save(); o.globalCompositeOperation = "lighter";
      o.shadowColor = `rgba(255,50,180,${0.7 * br})`; o.shadowBlur = 14 * r.dpr; o.fillStyle = `rgba(255,120,210,${0.07 * br})`;
      heartPath(o, h); o.fill(); o.shadowBlur = 26 * r.dpr; o.shadowColor = `rgba(255,90,200,${0.55 * br})`; heartPath(o, h); o.fill();
      o.shadowBlur = 0; o.shadowColor = "transparent";
      gr = o.createRadialGradient(h.cx, h.cy, w * 0.3, h.cx, h.cy, w * 1.35);
      gr.addColorStop(0, `rgba(255,120,210,${0.3 * br})`); gr.addColorStop(0.55, `rgba(255,80,190,${0.1 * br})`); gr.addColorStop(1, "rgba(255,80,190,0)");
      o.fillStyle = gr; o.beginPath(); o.arc(h.cx, h.cy, w * 1.35, 0, 6.2832); o.fill();
      o.restore();
      // v562 (osamu: smoother, slower, more real; light coming from the hearts that moves like light): soft rays of pink light
      // fan out of each heart and slowly turn and swell, over a breathing halo
      o.save(); o.globalCompositeOperation = "lighter";
      let gr2 = null; gr = o.createRadialGradient(h.cx, h.cy, w * 0.2, h.cx, h.cy, w * 1.05);
      gr.addColorStop(0, `rgba(255,90,200,${0.12 * br})`); gr.addColorStop(0.5, `rgba(255,60,180,${0.05 * br})`); gr.addColorStop(1, "rgba(255,60,180,0)");
      o.fillStyle = gr; o.beginPath(); o.arc(h.cx, h.cy, w * 1.05, 0, 6.2832); o.fill();
      const rays = 7, rot = now / 9000 + h.ph;
      for (let k = 0; k < rays; k++) {
        const ang = rot + k * (6.2832 / rays) + Math.sin(now / 3100 + k * 1.7 + h.ph) * 0.18;
        const L = w * (0.95 + 0.35 * Math.sin(now / 2300 + k * 2.3 + h.ph)), sp = 0.13;
        const ra = 0.26 + 0.14 * Math.sin(now / 1900 + k * 1.3 + h.ph * 2);
        const rg = o.createRadialGradient(h.cx, h.cy, w * 0.45, h.cx, h.cy, L); // v567: rays start at the bulb's edge (no star drawn over the bulb)
        rg.addColorStop(0, "rgba(255,190,240,0)"); rg.addColorStop(0.2, `rgba(255,170,230,${ra})`); rg.addColorStop(0.6, `rgba(255,120,215,${ra * 0.45})`); rg.addColorStop(1, "rgba(255,90,200,0)");
        o.fillStyle = rg; o.beginPath(); o.moveTo(h.cx, h.cy);
        o.arc(h.cx, h.cy, L, ang - sp, ang + sp); o.closePath(); o.fill();
      }
      if (HEART_SPARKLE) { // v566: osamu "the sparkle is very bad" -> off; glow + rays only
      // glitter: each point twinkles on its own slow cycle, rising smoothly to a peak where it opens into a soft cross-shaped
      // star (wider than tall) and fading away again; a few motes drift slowly down out of the heart's tip
      if (!h.pts) {
        h.pts = [];
        while (h.pts.length < 22) { const x = h.x0 + Math.random() * w, y = h.y0 + Math.random() * H; heartPath(o, h); if (o.isPointInPath(x * r.dpr, (y + OUT) * r.dpr)) h.pts.push({ x, y }); }
        for (let k = 0; k < 12; k++) { const t = k / 12 * 6.2832 + Math.random() * 0.3, rx = w * 0.5, ry = H * 0.5;
          h.pts.push({ x: h.cx + Math.sin(t) * rx * 1.02, y: h.cy - 1 - Math.cos(t) * ry * (Math.cos(t) > 0 ? 0.75 : 1.02) }); }
        for (const p of h.pts) { p.per = 1600 + Math.random() * 2600; p.off = Math.random() * p.per; p.white = Math.random() < 0.45; p.big = Math.random() < 0.35; }
        h.motes = [];
      }
      for (const p of h.pts) {
        const t = ((now + p.off) % p.per) / p.per, v = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 3); // smooth, peaky
        if (v < 0.02) continue;
        const col = p.white ? "255,255,255" : "255,90,205";
        let gl = o.createRadialGradient(p.x, p.y, 0, p.x, p.y, 2 + v * 3.5); gl.addColorStop(0, `rgba(${col},${0.8 * v})`); gl.addColorStop(1, `rgba(${col},0)`);
        o.fillStyle = gl; o.beginPath(); o.arc(p.x, p.y, 2 + v * 3.5, 0, 6.2832); o.fill();
        if (p.big && v > 0.25) {
          const k = (v - 0.25) / 0.75, Lx = 3 + k * 9, Ly = Lx * 0.6;
          let lg = o.createLinearGradient(p.x - Lx, 0, p.x + Lx, 0); lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(0.5, `rgba(${col},${k})`); lg.addColorStop(1, `rgba(${col},0)`);
          o.fillStyle = lg; o.fillRect(p.x - Lx, p.y - 0.55, Lx * 2, 1.1);
          lg = o.createLinearGradient(0, p.y - Ly, 0, p.y + Ly); lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(0.5, `rgba(${col},${k})`); lg.addColorStop(1, `rgba(${col},0)`);
          o.fillStyle = lg; o.fillRect(p.x - 0.55, p.y - Ly, 1.1, Ly * 2);
        }
        o.fillStyle = `rgba(255,255,255,${v})`; o.beginPath(); o.arc(p.x, p.y, 0.5 + v * 0.7, 0, 6.2832); o.fill();
      }
      if (h.motes.length < 4 && Math.random() < 0.03) h.motes.push({ x: h.cx + (Math.random() - 0.5) * 3, y: h.y1 - 2, t0: now, life: 2600 + Math.random() * 1600, dx: (Math.random() - 0.5) * 4, white: Math.random() < 0.5 });
      for (let j = h.motes.length - 1; j >= 0; j--) {
        const m = h.motes[j], t = (now - m.t0) / m.life; if (t >= 1) { h.motes.splice(j, 1); continue; }
        const x = m.x + m.dx * t + Math.sin(t * 6 + h.ph) * 1.2, y = m.y + t * 20, a = Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.sin(now / 260 + j));
        const col = m.white ? "255,255,255" : "255,110,215";
        const gl = o.createRadialGradient(x, y, 0, x, y, 3); gl.addColorStop(0, `rgba(${col},${a})`); gl.addColorStop(1, `rgba(${col},0)`);
        o.fillStyle = gl; o.beginPath(); o.arc(x, y, 3, 0, 6.2832); o.fill();
      }
      }
      o.restore();
    }
  }
  function scanHearts() {
    for (const pl of document.querySelectorAll(".shelf .plank")) {
      const r = hearts.get(pl);
      if (r && r.cv.isConnected && r.over.isConnected && (!r.cast || r.cast.isConnected) && Math.abs(r.W - pl.clientWidth) < 2) continue;
      if (r) { r.cv.remove(); r.over.remove(); r.cast && r.cast.remove(); hearts.delete(pl); }
      const n = heartRec(pl); if (n) hearts.set(pl, n);
    }
    for (const [pl, r] of hearts) if (!pl.isConnected) { r.cv.remove(); r.over.remove(); r.cast && r.cast.remove(); hearts.delete(pl); }
  }

  function loop(now) {
    raf = 0; if (!on) return;
    for (const rec of live.values()) if (rec.ctx && rec.vis && rec.cv.isConnected) draw(rec, now);
    for (const r of hearts.values()) if (r.cv.isConnected) drawHearts(r, now);
    if (!reduce.matches) raf = requestAnimationFrame(loop);
  }

  function scan() {
    if (!on) return;
    for (const el of document.querySelectorAll(".title, .sectionTitle")) {
      const pn = picName(el), old = live.get(el);
      if (pn) {
        const key = "pic:" + pn;
        if (old && old.key === key && old.cv.isConnected) continue;
        if (old && old.pending === key) continue;
        if (old) { (old.box || old.cv).remove(); live.delete(el); el.classList.remove("prPic"); }
        live.set(el, { pending: key, cv: { isConnected: true, remove() {} } });
        picData(pn).then(([data, img]) => {
          const cur = live.get(el); if (!on || !cur || cur.pending !== key || !el.isConnected) return;
          live.set(el, buildPic(el, pn, key, data, img)); if (!raf) raf = requestAnimationFrame(loop);
        }, () => { live.delete(el); });
        continue;
      }
      el.classList.remove("prPic");
      const tb = textBox(el), fs = parseFloat(getComputedStyle(el).fontSize);
      const key = tb ? tb.text + "|" + fs + "|" + Math.round(tb.rect.width) : "";
      if (old && old.key === key && old.cv.isConnected) continue;
      if (old) { (old.box || old.cv).remove(); live.delete(el); }
      const rec = key ? build(el) : null; if (rec) live.set(el, rec);
    }
    scanHearts();
    for (const [el, rec] of live) if (!el.isConnected) { (rec.box || rec.cv).remove(); live.delete(el); if (io) io.unobserve(el); }
    if (!raf) raf = requestAnimationFrame(loop);
  }

  let scanT = 0;
  const soon = () => { clearTimeout(scanT); scanT = setTimeout(scan, 60); };
  function setOn() {
    const want = isOn();
    if (want === on) { if (on) soon(); return; }
    on = want;
    if (!on) { for (const r of hearts.values()) { r.cv.remove(); r.over.remove(); r.cast && r.cast.remove(); } hearts.clear(); for (const [el, rec] of live) { (rec.box || rec.cv).remove(); el.classList.remove("prPic"); } live.clear(); cancelAnimationFrame(raf); raf = 0; return; }
    if (!io && "IntersectionObserver" in window) io = new IntersectionObserver((es) => { for (const e of es) { const r = live.get(e.target); if (r) r.vis = e.isIntersecting; } });
    const go = () => soon();
    if (document.fonts && document.fonts.load) document.fonts.load(`${WEIGHT} 32px ${FONT}`).then(go, go); else go();
  }

  new MutationObserver(setOn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bdk"] });
  const startBody = () => {
    new MutationObserver((ms) => { if (!on) return; for (const m of ms) if (m.target.nodeType === 1 && !(m.target.classList && m.target.classList.contains("prStones"))) { for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "prStones" && n.className !== "prPicBox" && n.className !== "prHearts" && n.className !== "prHeartsOut" && n.className !== "prHeartsCast") { soon(); return; } if (m.type === "characterData") { soon(); return; } } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", soon);
    setOn();
  };
  if (document.body) startBody(); else addEventListener("DOMContentLoaded", startBody);
})();
