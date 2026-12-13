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
    // v571 (osamu: shelf titles too big, "Did not finish" pushed its count onto the next line): smaller stones, so the
    // longest built-in name plus its count and the shelf pill fit on one line on a phone
    const R = 0.95, cssW = main ? Math.round(Math.min(270, innerWidth * 0.7)) : Math.round(R / data.med), cssH = Math.round(cssW / data.ar), pad = 14;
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
    gr.addColorStop(0, `rgba(255,150,235,${0.4 * a})`); gr.addColorStop(0.4, `rgba(214,80,255,${0.2 * a})`); gr.addColorStop(1, "rgba(160,40,255,0)");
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
    // v572 (osamu: "the sparkle animation of the font is not good"): no sweeping band any more (it washed whole letters out).
    // Like real rhinestones, single stones catch the light on their own: each has its own slow cycle (6-14 s) with one short
    // glint (~0.9 s) where it brightens, a few opening into a small star; cycles scale with the number of stones so only
    // two or three glint at a time on any title.
    const flares = [];
    for (const s of rec.stones) {
      if (!s.gp) { const base = Math.max(6000, rec.stones.length * 220); s.gp = base * (0.8 + Math.random() * 0.4); s.go = Math.random() * s.gp; } // ~2-3 stones glinting at once per title
      const ph = ((now + s.go) % s.gp) / 900, gl = ph < 1 ? Math.pow(Math.sin(ph * Math.PI), 2) : 0;
      if (!rec.plainStones) {
        const sp = sprite(s.r * dpr);
        g.globalAlpha = 0.88 + gl * 0.12;
        g.drawImage(sp.c, s.x - sp.R / dpr, s.y - sp.R / dpr, (sp.R * 2) / dpr, (sp.R * 2) / dpr);
      }
      if (gl > 0.02) {
        g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = gl * 0.45;
        const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.2);
        gr.addColorStop(0, "rgba(255,230,248,.9)"); gr.addColorStop(0.5, "rgba(235,140,255,.3)"); gr.addColorStop(1, "rgba(200,60,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r * 2.2, 0, 6.2832); g.fill(); g.restore();
        if (s.ph > 3.9) flares.push([s, gl]); // about 3 in 10 glints open into a star
      }
    }
    g.globalAlpha = 1;
    for (const [s, a] of flares) star(g, s.x, s.y, Math.max(5, s.r * 6.5), a * 0.85);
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
  // v576: lit twin retinted to the theme pinks (obj/closet-heart-bulb-lit2.webp, princess/hearts/lit/mk3.py)
  // v568 (osamu: the v559-v567 light drawn over the bulbs "doesn't even look like lights"): no more drawn haze, rays or
  // sparkle. Like the tea lanterns and the witch dew, each bulb has a LIT TWIN of osamu's own painting, made in code
  // (project files princess/hearts/lit/mk2.py: the pink glass glowing from inside, the painted filament white-hot, the bevel
  // and the board round it lit pink). A canvas over the apron draws the lit twin per bulb and only its opacity moves: the
  // bulbs catch one after another with a short stutter, then breathe very gently; tap a heart to switch that shelf's lamps
  // off or on.
  const TILE = 59.8, TILE_H = 59.5, HX0 = 16.1, HX1 = 44.1, HY0 = 13.6, HY1 = 37.6; // heart incl. bevel, in apron-tile px
  const LIT = new Image(); LIT.decoding = "async"; LIT.src = "obj/closet-heart-bulb-lit2.webp";
  const hearts = new Map(); // plank -> rec
  const lampOn = new Map(); // shelf number -> on/off (the app rebuilds shelves often; a rebuilt lit shelf stays lit, no re-ignite)
  function heartRec(pl, idx) {
    const W = pl.clientWidth; if (W < 40) return null;
    const n = Math.max(1, Math.round(W / TILE)), tw = W / n, dpr = Math.min(3, devicePixelRatio || 1);
    const cv = document.createElement("canvas"); cv.className = "prHeartsLit"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(W * dpr); cv.height = Math.round(TILE_H * dpr); cv.style.width = W + "px"; cv.style.height = TILE_H + "px";
    const hits = document.createElement("div"); hits.className = "prHeartHits";
    const now = performance.now(), seen = lampOn.has(idx), on = seen ? lampOn.get(idx) : true, bulbs = [];
    if (!seen) lampOn.set(idx, true);
    for (let i = 0; i < n; i++) {
      const k = tw / TILE, b = document.createElement("button");
      b.type = "button"; b.className = "prHeartHit"; b.setAttribute("aria-label", "Heart lamps on or off");
      b.style.left = (i * tw + HX0 * k) + "px"; b.style.width = ((HX1 - HX0) * k) + "px"; b.style.top = HY0 + "px"; b.style.height = (HY1 - HY0) + "px";
      b.addEventListener("click", (e) => { e.stopPropagation(); toggleLamps(pl); });
      hits.append(b);
      bulbs.push({ x: i * tw, ph: Math.random() * 6.283, per: 2600 + Math.random() * 1400, jit: 0.8 + Math.random() * 0.4 });
    }
    pl.append(cv, hits);
    return { pl, idx, cv, hits, g: cv.getContext("2d"), dpr, W, tw, bulbs, on, t0: seen ? -1e9 : now + 250, offAt: -1e9, offFrom: null, last: 0 };
  }
  function toggleLamps(pl) {
    const r = hearts.get(pl); if (!r) return;
    const now = performance.now();
    if (r.on) { r.on = false; r.offAt = now; r.offFrom = r.bulbs.map((b) => b.lvl || 0); }
    else { r.on = true; r.t0 = now; }
    lampOn.set(r.idx, r.on);
  }
  // a bulb catching: a weak first flash, out, a brighter stutter, out again, then it settles bright (all within ~0.8s)
  const IGN = [[0, 0], [40, 0.45], [90, 0.08], [150, 0.12], [190, 0.72], [240, 0.2], [300, 0.35], [360, 0.9], [520, 0.82], [800, 1]];
  function ignite(t, jit) {
    t /= jit; if (t <= 0) return 0; if (t >= 800) return 1;
    for (let i = 1; i < IGN.length; i++) if (t < IGN[i][0]) { const [a, va] = IGN[i - 1], [b, vb] = IGN[i]; const k = (t - a) / (b - a); return va + (vb - va) * k * k * (3 - 2 * k); }
    return 1;
  }
  // v577 (osamu: more like lamps, some flicker, the light fading now and then, nicer switching): while lit, every bulb on
  // its own clock now and then either flickers (a few quick dips, like a loose filament) or slowly fades down and comes
  // back (like the power sagging); bulbs stay mostly steady so it doesn't look broken
  const OFF = [[0, 1], [50, 1.12], [100, 0.25], [170, 0.7], [230, 0.12], [300, 0.45], [420, 0.25]];
  function keyed(K, t) {
    if (t <= K[0][0]) return K[0][1]; if (t >= K[K.length - 1][0]) return K[K.length - 1][1];
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; const k = (t - a) / (b - a); return va + (vb - va) * k * k * (3 - 2 * k); }
    return 1;
  }
  function nextEvent(b, now) {
    const fl = Math.random() < 0.6;
    b.ev = { at: now + 3500 + Math.random() * 11000, type: fl ? "flick" : "fade" };
    if (fl) { // 2-5 quick dips of different depths
      const K = [[0, 1]]; let t = 0; const n = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < n; k++) { t += 40 + Math.random() * 50; K.push([t, 0.3 + Math.random() * 0.45]); t += 40 + Math.random() * 70; K.push([t, 0.85 + Math.random() * 0.15]); }
      K.push([t + 80, 1]); b.ev.K = K; b.ev.len = t + 80;
    } else { b.ev.depth = 0.35 + Math.random() * 0.2; b.ev.len = 1800 + Math.random() * 1600; }
  }
  function litLevel(b, now) {
    let v = 0.95 + 0.05 * Math.sin((now / b.per) * 6.283 + b.ph);
    if (reduce.matches) return v;
    if (!b.ev) nextEvent(b, now);
    const t = now - b.ev.at;
    if (t > b.ev.len) nextEvent(b, now);
    else if (t > 0) v *= b.ev.type === "flick" ? keyed(b.ev.K, t) : 1 - b.ev.depth * Math.pow(Math.sin((t / b.ev.len) * Math.PI), 2);
    return v;
  }
  function drawHearts(r, now) {
    if (now - r.last < 30) return; r.last = now;
    const g = r.g; g.setTransform(r.dpr, 0, 0, r.dpr, 0, 0); g.clearRect(0, 0, r.W, TILE_H);
    if (!LIT.complete || !LIT.naturalWidth) return;
    for (let i = 0; i < r.bulbs.length; i++) {
      const b = r.bulbs[i]; let lvl;
      if (r.on) {
        lvl = reduce.matches ? 1 : ignite(now - r.t0 - i * 170, b.jit);
        if (lvl >= 1) lvl = litLevel(b, now); // v577: steady glow with now-and-then flickers and slow fades
      } else { // v577 switching off: the bulb sputters (bright, out, a weak catch) and its filament dies away
        const t = now - r.offAt - i * 90, from = r.offFrom ? r.offFrom[i] : 1;
        lvl = t <= 0 ? from : t < 420 ? from * keyed(OFF, t) : from * 0.25 * Math.exp(-(t - 420) / 260);
      }
      b.lvl = lvl;
      if (lvl < 0.005) continue;
      g.globalAlpha = Math.min(1, lvl);
      g.drawImage(LIT, b.x, 0, r.tw, TILE_H);
    }
    g.globalAlpha = 1;
  }
  function dropRec(r) { r.cv.remove(); r.hits.remove(); }
  function scanHearts() {
    let idx = 0;
    for (const pl of document.querySelectorAll(".shelf .plank")) {
      const r = hearts.get(pl), at = idx++;
      if (r && r.cv.isConnected && Math.abs(r.W - pl.clientWidth) < 2) continue;
      if (r) { dropRec(r); hearts.delete(pl); }
      const n = heartRec(pl, at); if (n) { if (r && r.on) n.t0 = r.t0; hearts.set(pl, n); }
    }
    for (const [pl, r] of hearts) if (!pl.isConnected) { dropRec(r); hearts.delete(pl); }
  }
  function loop(now) {
    raf = 0; if (!on) return;
    for (const rec of live.values()) if (rec.ctx && rec.vis && rec.cv.isConnected) draw(rec, now);
    for (const r of hearts.values()) if (r.cv.isConnected) drawHearts(r, now);
    if (!reduce.matches) raf = requestAnimationFrame(loop);
  }

  // v605 (osamu: "change the barbie font to the one I've attached"): the titles are now real text in Starella Script with
  // a CSS shine (style.css), so the rhinestone pictures and drawn stones are off; the heart lamps below stay
  const STONE_TITLES = false;
  function scan() {
    if (!on) return;
    for (const el of STONE_TITLES ? document.querySelectorAll(".title, .sectionTitle") : []) {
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
    if (!on) { for (const r of hearts.values()) dropRec(r); hearts.clear(); for (const [el, rec] of live) { (rec.box || rec.cv).remove(); el.classList.remove("prPic"); } live.clear(); cancelAnimationFrame(raf); raf = 0; return; }
    if (!io && "IntersectionObserver" in window) io = new IntersectionObserver((es) => { for (const e of es) { const r = live.get(e.target); if (r) r.vis = e.isIntersecting; } });
    const go = () => soon();
    if (document.fonts && document.fonts.load) document.fonts.load(`${WEIGHT} 32px ${FONT}`).then(go, go); else go();
  }

  new MutationObserver(setOn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bdk"] });
  const startBody = () => {
    new MutationObserver((ms) => { if (!on) return; for (const m of ms) if (m.target.nodeType === 1 && !(m.target.classList && m.target.classList.contains("prStones"))) { for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "prStones" && n.className !== "prPicBox" && n.className !== "prHeartsLit" && n.className !== "prHeartHits") { soon(); return; } if (m.type === "characterData") { soon(); return; } } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", soon);
    setOn();
  };
  if (document.body) startBody(); else addEventListener("DOMContentLoaded", startBody);
})();
