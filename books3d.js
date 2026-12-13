/* Real 3D books (v288, osamu's 3D test shelf, approved 2026-11-11).
   Each shelf gets one WebGL canvas behind its row. The flat CSS books stay in place, invisible, so tapping, swiping, turning,
   dragging and piles all keep working exactly as before; every time the row is laid out, each 3D book is moved to where its
   flat twin is. One light from the front and upper left throws real soft shadows onto see-through floor and wall planes, so
   they fall on whatever room is painted behind. */
(function () {
  let THREE = null;
  const waiting = [];
  window.addEventListener("three-ready", () => { THREE = window.THREE; waiting.splice(0).forEach((f) => f()); });
  if (window.THREE) THREE = window.THREE;

  const D = 5000;          // eye distance, the same as the flat books' perspective
  const live = new Set();

  // ---------- shared textures ----------
  let clothTex = null;
  function cloth() {
    if (clothTex) return clothTex;
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 1 + Math.random() * 2); }
    for (let y = 0; y < 128; y += 2) { g.fillStyle = "rgba(0,0,0,.025)"; g.fillRect(0, y, 128, 1); }
    clothTex = new THREE.CanvasTexture(c); clothTex.colorSpace = THREE.SRGBColorSpace; clothTex.wrapS = clothTex.wrapT = THREE.RepeatWrapping;
    clothTex.repeat.set(1 / 60, 1 / 60);
    return clothTex;
  }
  // v592: a soft warm room for foil page edges to reflect: bright ceiling, light strips, darker floor (shared by every book)
  let foilEnvT = null;
  function foilEnv() {
    if (foilEnvT) return foilEnvT;
    const ev = document.createElement("canvas"); ev.width = 256; ev.height = 128; const e = ev.getContext("2d"), eg = e.createLinearGradient(0, 0, 0, 128);
    [[0, "#fffaf0"], [0.35, "#f4ead8"], [0.55, "#b9a993"], [0.8, "#6d6052"], [1, "#2e2822"]].forEach(([o, col]) => eg.addColorStop(o, col));
    e.fillStyle = eg; e.fillRect(0, 0, 256, 128);
    e.fillStyle = "rgba(255,255,248,.9)"; [[24, 16], [88, 10], [150, 20], [210, 12]].forEach(([x, w]) => e.fillRect(x, 14, w, 56));
    e.fillStyle = "rgba(40,30,20,.45)"; [[60, 14], [126, 12], [236, 10]].forEach(([x, w]) => e.fillRect(x, 8, w, 84));
    foilEnvT = new THREE.CanvasTexture(ev); foilEnvT.colorSpace = THREE.SRGBColorSpace; foilEnvT.mapping = THREE.EquirectangularReflectionMapping;
    return foilEnvT;
  }
  const texCache = new Map(); // url -> texture (covers and painted spines)
  function urlTex(url, onload) {
    if (!url) return null;
    // v549: a picture still loading tells every view that asked for it (the book page's spine and edge views share one)
    if (texCache.has(url)) { const t0 = texCache.get(url); if (onload && !t0.userData.ok && !t0.userData.failed) t0.userData.wait.push(onload); return t0; }
    const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const img = new Image(); img.crossOrigin = "anonymous"; img.referrerPolicy = "no-referrer";
    t.userData.wait = [];
    img.onload = () => { t.image = img; t.needsUpdate = true; t.userData.ok = true; onload && onload(); t.userData.wait.splice(0).forEach((f) => f()); };
    img.onerror = () => { t.userData.failed = true; onload && onload(); t.userData.wait.splice(0).forEach((f) => f()); };
    img.src = url; texCache.set(url, t);
    return t;
  }

  // v536 (osamu: a whole cover wrap per book, back + spine + front in one picture): one strip of the wrap picture,
  // u0..u1 across its width, as its own texture sharing the loaded image
  function regionTex(url, u0, u1, onload) {
    const base = urlTex(url, onload); if (!base) return null;
    const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(Math.max(0.001, u1 - u0), 1); t.offset.set(u0, 0);
    const take = () => { if (base.userData.ok) { t.image = base.image; t.needsUpdate = true; t.userData.ok = true; } else t.userData.failed = true; onload && onload(); };
    if (base.userData.ok || base.userData.failed) take(); else base.userData.wait.push(take);
    return t;
  }
  // v536 (osamu: sprayed edges): the page block's edges painted for this book, as a canvas: x along the book's height,
  // y across its thickness. style solid | ombre (c1 at the top fading to c2 at the bottom) | speckle (c2 flecks on c1)
  // v537: x across the thickness, y down the height (top of the picture = top of the book); style "art" = osamu's Gemini picture
  function edgeTex(e, onload) {
    if (e.style === "art") { const t = urlTex(e.url, onload); return t && t.userData.ok ? t : t; }
    const W = 64, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    if (e.style === "ombre") { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, e.c1); gr.addColorStop(1, e.c2 || e.c1); g.fillStyle = gr; }
    else g.fillStyle = e.c1;
    g.fillRect(0, 0, W, H);
    // sprayed paint: a fine grain, and the leaves showing through as faint lines across the thickness
    const img = g.getImageData(0, 0, W, H), p = img.data;
    for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - 0.5) * 18; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    g.putImageData(img, 0, 0);
    for (let x = 0; x < W; x += 2) { g.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.05})`; g.fillRect(x, 0, 1, H); }
    if (e.style === "speckle") for (let k = 0; k < 900; k++) { g.fillStyle = e.c2 || "#000"; g.globalAlpha = 0.5 + Math.random() * 0.5; const r = Math.random() < 0.85 ? 0.6 : 1.3; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, r, 0, 6.3); g.fill(); }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // v464 (osamu: spines without generating each one): a book with a cover and no spine of its own gets a spine made from
  // its cover. The cover's left edge, as wide as the spine is in proportion, is laid on the spine mirrored, so the column
  // that meets the front board is the cover's own edge and the art seems to wrap round. Softened a little so cut-off
  // letters read as texture, with the cover's colour washed over the middle where the title goes. Returns false (plain
  // cloth) until the cover has loaded, and calls redo() when it does.
  function coverBack(o, g, W, H, redo) {
    if (!o.coverSpine || !o.coverUrl) return false;
    const ct = urlTex(o.coverUrl, o.onTex);
    if (!ct) return false;
    if (!ct.userData.ok) { if (!ct.userData.failed && redo) ct.userData.wait.push(redo); return false; }
    const im = ct.image, cw = im.naturalWidth || im.width, ch = im.naturalHeight || im.height;
    if (!cw || !ch) return false;
    const sw = Math.max(4, Math.min(cw * 0.32, (o.d / o.h) * ch * 1.1));
    g.save();
    g.fillStyle = o.color || "#555"; g.fillRect(0, 0, W, H);
    try { g.filter = `blur(${Math.max(1, W * 0.025).toFixed(1)}px) saturate(1.05)`; } catch (e) { /* no canvas filters */ }
    g.translate(W, 0); g.scale(-1, 1);
    g.drawImage(im, 0, 0, sw, ch, -W * 0.04, -H * 0.01, W * 1.08, H * 1.02);
    g.restore(); g.filter = "none";
    // the cover's own colour, faintly over the middle of the spine, so the lettering sits on a calm field
    const lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "rgba(0,0,0,0)"); lg.addColorStop(0.12, hexA(o.color, 0.32)); lg.addColorStop(0.88, hexA(o.color, 0.32)); lg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    return true;
  }
  const hexA = (h, a) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return `rgba(80,80,80,${a})`; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  // letters on a cover spine get a soft halo in the opposite tone, as the field under them is no longer one flat colour
  const inkHalo = (g, ink, k) => { const light = /^#?([0-9a-f]{6})$/i.test(ink || "") && (() => { const n = parseInt(ink.replace("#", ""), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 140; })();
    g.shadowColor = light ? "rgba(0,0,0,.75)" : "rgba(255,255,255,.7)"; g.shadowBlur = k; g.shadowOffsetX = 0; g.shadowOffsetY = 0; };

  // ---------- one book, built to its own size (px) ----------
  function buildBook(o) {
    const { h, w, d, hard } = o;
    const t = hard ? Math.max(1.5, h * 0.009) : 0.7;        // board thickness
    // v600 (osamu: hardcovers come with a rounded or a square spine): a rounded back curves out like a barrel; a square back is
    // flat across with only its two corners turned, so the same U is built with a curve too shallow to see
    const square = hard && o.spineShape === "square";
    const bulge = square ? Math.min(d * 0.06, t * 0.8 + 0.4) : hard ? Math.min(d * 0.24, w * 0.2) : d * 0.07;
    const sq = hard ? Math.max(1.8, h * 0.012) : 0.4;        // the boards stand this much above and below the pages
    const g = new THREE.Group();
    const mats = [];

    // the case: front board, round spine, back board, as one U seen from above, raised to the book's height
    const s = new THREE.Shape();
    s.moveTo(-d / 2, 0); s.lineTo(-d / 2, w - bulge);
    s.absellipse(0, w - bulge, d / 2, bulge, Math.PI, 0, true);
    s.lineTo(d / 2, 0); s.lineTo(d / 2 - t, 0); s.lineTo(d / 2 - t, w - bulge);
    s.absellipse(0, w - bulge, d / 2 - t, Math.max(0.3, bulge - t * 0.8), 0, Math.PI, false);
    s.lineTo(-d / 2 + t, 0); s.closePath();
    const bev = hard ? 0.35 : 0.15;
    const caseGeo = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 20 });
    caseGeo.rotateX(Math.PI / 2); caseGeo.translate(0, h - bev, -w / 2);
    const clothMat = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.glossy ? 0.38 : 0.8, metalness: 0, map: cloth() });
    mats.push(clothMat);
    const caseMesh = new THREE.Mesh(caseGeo, clothMat); caseMesh.castShadow = caseMesh.receiveShadow = true; g.add(caseMesh);

    // the page block, inside the U, shorter than the boards and set back a little from the fore-edge
    const gap = 0.25, back = hard ? 1.2 : 0.3;
    const p = new THREE.Shape();
    p.moveTo(-d / 2 + t + gap, back); p.lineTo(-d / 2 + t + gap, w - bulge);
    p.absellipse(0, w - bulge, d / 2 - t - gap, Math.max(0.3, bulge - t - gap), Math.PI, 0, true);
    p.lineTo(d / 2 - t - gap, back); p.closePath();
    const PH = h - sq * 2;
    const pagesGeo = new THREE.ExtrudeGeometry(p, { depth: PH, bevelEnabled: false, curveSegments: 16 });
    { const pos = pagesGeo.attributes.position, uv = pagesGeo.attributes.uv;
      // v549 (osamu: a painted edge showed as dark stripes): which face a vertex belongs to comes from the geometry's groups. The
      // side walls also have vertices at z = 0 and z = PH, and testing z alone gave them the caps' UVs, so the whole fore-edge
      // showed one row of the picture stretched down its height
      const capEnd = pagesGeo.groups.length > 1 ? pagesGeo.groups[1].start : pos.count;
      // v589 (osamu: Gemini paints ALL sides of the page block): edge art with panels [s0, s1] is one picture of three upright
      // strips side by side: the top of the pages (left), the fore-edge (middle) and the bottom (right). Each face takes its
      // own strip; in the top and bottom strips the picture's top is the spine end
      const pan = o.edges && o.edges.style === "art" && Array.isArray(o.edges.panels) ? o.edges.panels : null;
      for (let k = 0; k < pos.count; k++) { const z = pos.getZ(k), ux = (pos.getX(k) + d / 2) / d;
        if (pan && k >= capEnd) uv.setXY(k, pan[0] + (pan[1] - pan[0]) * ux, 1 - z / PH);
        else if (k < capEnd) uv.setXY(k, ux, 1 - pos.getY(k) / w); else uv.setXY(k, ux, 1 - z / PH); }
      uv.needsUpdate = true; }
    pagesGeo.rotateX(Math.PI / 2); pagesGeo.translate(0, h - sq, -w / 2);
    // the page top, painted for this book: leaf lines, and the shade the raised covers throw on it, shaped like the spine's curve
    const spray = o.edges && o.edges.style && o.edges.style !== "none" ? o.edges : null;
    const sideMap = spray ? edgeTex(spray, o.onTex) : null, panels = !!(spray && spray.style === "art" && Array.isArray(spray.panels));
    // v590 (osamu: uploaded edges lost the shadow the covers throw on the page top): with a three-strip picture the top is
    // still this canvas: the picture's top strip is painted in once it loads, then the same cover shade goes over it
    const W = panels ? 128 : 96, Hh = panels ? 512 : 256, tc = document.createElement("canvas"); tc.width = W; tc.height = Hh; const c = tc.getContext("2d");
    const paintTop = () => {
      const im = panels && sideMap && sideMap.userData.ok ? sideMap.image : null;
      if (im) c.drawImage(im, 0, 0, Math.max(1, spray.panels[0] * im.naturalWidth), im.naturalHeight, 0, 0, W, Hh);
      else {
        c.fillStyle = spray ? spray.c1 : "#f1e8d5"; c.fillRect(0, 0, W, Hh);
        for (let x = 0; x < W; x += 2) { c.fillStyle = `rgba(110,90,60,${0.05 + Math.random() * 0.1})`; c.fillRect(x, 0, 1, Hh); }
      }
      if (hard) {
        const edge = W * 0.3;
        let gr = c.createLinearGradient(0, 0, edge, 0); gr.addColorStop(0, "rgba(40,25,10,.6)"); gr.addColorStop(0.35, "rgba(40,25,10,.22)"); gr.addColorStop(1, "rgba(40,25,10,0)");
        c.fillStyle = gr; c.fillRect(0, 0, edge, Hh);
        gr = c.createLinearGradient(W, 0, W - edge, 0); gr.addColorStop(0, "rgba(40,25,10,.5)"); gr.addColorStop(0.35, "rgba(40,25,10,.18)"); gr.addColorStop(1, "rgba(40,25,10,0)");
        c.fillStyle = gr; c.fillRect(W - edge, 0, edge, Hh);
        const bv = (bulge / w) * Hh, k = Math.min(Hh * 0.5, (Math.max(12, h * 0.12) / w) * Hh);
        for (let x = 0; x < W; x++) {
          const tt = ((x + 0.5) / W) * 2 - 1, e = bv * (1 - Math.sqrt(Math.max(0, 1 - tt * tt)));
          const g2 = c.createLinearGradient(0, e, 0, e + bv + k);
          g2.addColorStop(0, "rgba(40,25,10,.75)"); g2.addColorStop(0.4, "rgba(40,25,10,.45)"); g2.addColorStop(1, "rgba(40,25,10,0)");
          c.fillStyle = g2; c.fillRect(x, 0, 1, e + bv + k);
        }
      }
    };
    paintTop();
    const topTex = new THREE.CanvasTexture(tc); topTex.colorSpace = THREE.SRGBColorSpace; topTex.flipY = false; topTex.anisotropy = 4;
    if (panels && sideMap && !sideMap.userData.ok && !sideMap.userData.failed) sideMap.userData.wait.push(() => { paintTop(); topTex.needsUpdate = true; });
    const pageTop = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, map: topTex, ...(spray && spray.shiny ? { metalness: 0.8, roughness: 0.38, envMap: foilEnv(), envMapIntensity: 1.1 } : {}) });
    // v591: foil edges (uploaded with Shiny foil chosen) are a little metallic, so the light glints off them as the book turns
    // v592: real metal now (the picture's own painted reflections are evened out on upload), reflecting a soft room so a
    // highlight slides across the edges as the book turns
    const foil = spray && spray.shiny ? { metalness: 0.85, roughness: 0.34, envMap: foilEnv(), envMapIntensity: 1.25 } : null;
    const pageSide = spray ? new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, map: sideMap, ...(foil || {}) }) : new THREE.MeshStandardMaterial({ color: "#ece2cc", roughness: 0.95 });
    mats.push(pageTop, pageSide);
    const pages = new THREE.Mesh(pagesGeo, [pageTop, pageSide]); pages.castShadow = pages.receiveShadow = true; g.add(pages);

    // the spine's face: a thin skin on the curve, carrying the painted spine or the title
    const N = square ? 32 : 18, R = bev + 0.45, pos = [], uvs = [], idx = []; // just outside the case and its rounded edge, so the two never flicker through each other
    for (let j = 0; j <= N; j++) {
      const a = Math.PI - (j / N) * Math.PI;                  // left to right across the spine
      // a square back is flat, so its picture is spread evenly across it (by width, not by angle round the curve)
      const u = (j / N) * 2 - 1, rx = d / 2 + R, ry = bulge + R;
      const x = square ? u * rx : Math.cos(a) * rx, z = w / 2 - bulge + (square ? Math.sqrt(Math.max(0, 1 - u * u)) : Math.sin(a)) * ry;
      pos.push(x, 0, z, x, h, z); uvs.push(j / N, 0, j / N, 1);
      if (j < N) { const q = j * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); sg.setIndex(idx); sg.computeVertexNormals();
    // v424: a painted spine still loading (or one that failed) showed as a black spine; the title spine stands in until it is ready
    const wr = o.wrapUrl && o.wrap ? o.wrap : null;
    const spinePlain = o.design ? designTex(o) : titleTex(o), spineUt = o.spineUrl ? urlTex(o.spineUrl, o.onTex) : wr ? regionTex(o.wrapUrl, wr[0], wr[1], o.onTex) : null;
    const spineMat = new THREE.MeshStandardMaterial({ map: spineUt && spineUt.userData.ok ? spineUt : spinePlain, roughness: o.glossy ? 0.4 : 0.8, color: "#ffffff" });
    spineMat.userData = { plain: spinePlain, ct: spineUt };
    mats.push(spineMat); g.userData.spine = spineMat;
    const spineMesh = new THREE.Mesh(sg, spineMat); spineMesh.receiveShadow = true; g.add(spineMesh);

    // the front cover, on the board that turns towards you: the cover picture, or until it loads (or if its site won't share it)
    // a plain cloth cover with the title, like the flat books
    {
      const plain = plainCover(o);
      const ct = wr ? regionTex(o.wrapUrl, wr[1], 1, o.onTex) : o.coverUrl ? urlTex(o.coverUrl, o.onTex) : null;
      const cw = w - bulge - 0.5;
      const cm = new THREE.MeshStandardMaterial({ map: ct && ct.userData.ok ? ct : plain, roughness: o.glossy ? 0.35 : 0.75 });
      cm.userData = { plain, ct }; mats.push(cm);
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(cw, h - 0.6), cm);
      cover.rotation.y = Math.PI / 2; cover.position.set(d / 2 + bev + 0.45, h / 2, -w / 2 + cw / 2);
      cover.receiveShadow = true; g.add(cover);
      g.userData.cover = cover; g.userData.geos_extra = cover.geometry;
      // v536: with a full cover wrap, the back board shows the wrap's back cover too
      if (wr) {
        const bt = regionTex(o.wrapUrl, 0, wr[0], o.onTex);
        const bm = new THREE.MeshStandardMaterial({ map: bt && bt.userData.ok ? bt : plain, roughness: o.glossy ? 0.35 : 0.75 });
        bm.userData = { plain, ct: bt }; mats.push(bm);
        const backM = new THREE.Mesh(cover.geometry, bm);
        backM.rotation.y = -Math.PI / 2; backM.position.set(-(d / 2 + bev + 0.45), h / 2, -w / 2 + cw / 2);
        backM.receiveShadow = true; g.add(backM); g.userData.back = bm;
      }
    }
    g.userData.mats = mats; g.userData.geos = [caseGeo, pagesGeo, sg];
    return g;
  }
  function plainCover(o) {
    const W = 256, H = Math.round((256 * o.h) / o.w);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    g.fillStyle = o.color || "#555"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 30; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * W, Math.random() * H, 1, 1 + Math.random() * 2); }
    const fam = (o.font && o.font.family) || "Georgia, serif", wt = (o.font && o.font.weight) || 600;
    g.fillStyle = o.ink || "#efe3c4"; g.globalAlpha = 0.55; g.fillRect(W * 0.16, H * 0.12, W * 0.24, 2.5); g.globalAlpha = 1;
    g.textAlign = "center"; let fs = 26; g.font = `${wt} ${fs}px ${fam}`;
    const t = o.title || ""; while (fs > 12 && g.measureText(t).width > W * 0.78) { fs--; g.font = `${wt} ${fs}px ${fam}`; }
    g.fillText(t, W / 2, H * 0.24);
    if (o.author) { g.font = `500 ${Math.max(10, fs * 0.55)}px ${fam}`; g.globalAlpha = 0.85; g.fillText(o.author.toUpperCase(), W / 2, H * 0.9); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    return tx;
  }
  // v428 (osamu): the spine as designed on the book page (Spine → Design it myself, or the automatic layout): each line of text
  // with its own font, size, spacing, place and colour, drawn the way the flat spine drew it. Redrawn once its fonts have loaded
  function designTex(o) {
    const H = 1024, W = Math.max(48, Math.round((H * o.d) / o.h) * 2);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const kx = W / o.d, ky = H / o.h; // canvas px per css px across and along the spine
    const noise = [];
    for (let i = 0; i < (W * H) / 60; i++) noise.push([Math.random() * W, Math.random() * H, 1 + Math.random() * 2, Math.random() * 0.07]);
    const paint = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const cov = coverBack(o, g, W, H, () => { paint(); o.onTex && o.onTex(); });
      if (!cov) { g.fillStyle = o.color || "#555"; g.fillRect(0, 0, W, H); }
      for (const [x, y, hh, a] of noise) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(x, y, 1, hh); }
      // v466: the printed ornaments of the automatic spines (rules, bands, panels, frames, little emblems), in css px of the book
      g.setTransform(kx, 0, 0, ky, 0, 0); g.shadowColor = "transparent";
      for (const x of o.design.deco || []) {
        const D = o.d, Hh = o.h, cx = D / 2;
        g.fillStyle = g.strokeStyle = x.c || "#ddd";
        if (x.t === "rule") { const i = (x.inset || 0) * D; g.fillRect(i, x.y * Hh - x.w / 2, D - 2 * i, x.w); if (x.dbl) g.fillRect(i, x.y * Hh + x.dbl - x.w * 0.3, D - 2 * i, x.w * 0.6); }
        else if (x.t === "band") g.fillRect(0, x.y0 * Hh, D, (x.y1 - x.y0) * Hh);
        else if (x.t === "panel") {
          const i = x.inset * D, y = x.y0 * Hh, w = D - 2 * i, hh = (x.y1 - x.y0) * Hh, r = (x.r || 0) * D;
          g.beginPath(); if (g.roundRect) g.roundRect(i, y, w, hh, r); else g.rect(i, y, w, hh);
          if (x.line) { g.lineWidth = x.line; g.stroke(); } else g.fill();
        }
        else if (x.t === "frame") { g.lineWidth = x.w; const i = x.inset * D; g.strokeRect(i, x.y0 * Hh, D - 2 * i, (x.y1 - x.y0) * Hh); }
        else if (x.t === "dot" || x.t === "circle") { g.beginPath(); g.arc(cx, x.y * Hh, x.r, 0, Math.PI * 2); g.fill(); }
        else if (x.t === "emblem") { g.lineWidth = Math.max(0.5, x.r * 0.18); g.beginPath(); g.arc(cx, x.y * Hh, x.r, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx, x.y * Hh, x.r * 0.38, 0, Math.PI * 2); g.fill(); }
        else if (x.t === "diamond") { const y = x.y * Hh, r = x.r; g.beginPath(); g.moveTo(cx, y - r); g.lineTo(cx + r * 0.62, y); g.lineTo(cx, y + r); g.lineTo(cx - r * 0.62, y); g.closePath(); g.fill(); }
        else if (x.t === "star") { const y = x.y * Hh, r = x.r; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.42 : r; g[k ? "lineTo" : "moveTo"](cx + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
      }
      const dir0 = o.design.dir;
      // v467 (osamu: "nothing overlapping, everything in line and centred"): a part with a slot (from..to along the spine)
      // is measured with its real font and shrunk until it fits that slot and its share of the width, then centred in it.
      // A chain lays several parts end to end, centred as one line, with a dot between them.
      const fitted = o.design.parts.map((p) => ({ ...p }));
      const setF = (p) => { g.font = `${p.weight} ${p.size}px ${p.family}`; try { g.letterSpacing = (p.spacing * p.size).toFixed(2) + "px"; } catch (e) { /* no spacing */ } };
      const lenOf = (p) => { setF(p); return Math.max(...p.text.split("\n").map((l) => g.measureText(l).width)) - p.spacing * p.size; };
      g.setTransform(kx, 0, 0, ky, 0, 0);
      for (const p of fitted) {
        if (!p.slot) continue;
        const across = (p.dir || dir0) === "across", nl = p.text.split("\n").length;
        const room = across ? o.d * (p.maxW || 0.84) : (p.slot[1] - p.slot[0]) * o.h * 0.96;
        const thick = across ? (p.slot[1] - p.slot[0]) * o.h : o.d * (p.maxW || 0.62);
        let L = lenOf(p); if (L > room) p.size *= room / L;
        if (p.size * (1 + (nl - 1) * 1.1) > thick) p.size = thick / (1 + (nl - 1) * 1.1);
        p.pos = ((p.slot[0] + p.slot[1]) / 2) * 100;
      }
      const ch = o.design.chain;
      if (ch) {
        const ps = ch.parts.map((i) => fitted[i]).filter((p) => p && p.text);
        const room = (ch.y1 - ch.y0) * o.h * 0.96;
        for (const p of ps) if (p.size > o.d * (p.maxW || 0.62)) p.size = o.d * (p.maxW || 0.62);
        let gap = ch.gap * o.h, tot = ps.reduce((a, p) => a + lenOf(p), 0) + gap * (ps.length - 1);
        if (tot > room) { const k = (room - gap * (ps.length - 1)) / (tot - gap * (ps.length - 1)); ps.forEach((p) => (p.size *= k)); }
        const ls = ps.map(lenOf); tot = ls.reduce((a, b) => a + b, 0) + gap * (ps.length - 1);
        let y = ((ch.y0 + ch.y1) / 2) * o.h - tot / 2;
        ps.forEach((p, i) => { p.pos = ((y + ls[i] / 2) / o.h) * 100; y += ls[i];
          if (i < ps.length - 1) { if (ch.dot) { g.fillStyle = ch.dot; g.beginPath(); g.arc(o.d / 2, y + gap / 2, Math.max(0.8, Math.min(1.8, o.d * 0.05)), 0, Math.PI * 2); g.fill(); } y += gap; } });
      }
      for (const p of fitted) {
        const dir = p.dir || dir0;
        g.setTransform(kx, 0, 0, ky, 0, 0);
        if (cov) inkHalo(g, p.color, 6); else g.shadowColor = "transparent";
        setF(p);
        g.fillStyle = p.color; g.textAlign = "center"; g.textBaseline = "alphabetic";
        const cx = o.d * (0.5 + p.shift / 100), cy = o.h * (p.pos / 100), lh = p.size * 1.1;
        // centre on the letters' own ink, not the font box: half way between the tallest and lowest marks of this text
        const inkMid = (l) => { const m = g.measureText(l); return (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 || p.size * 0.35; };
        const sp = p.spacing * p.size / 2; // letter spacing adds a gap after the last letter too: take half of it back
        if (dir === "across") {
          const maxW = o.d * 0.88, lines = [];
          for (const para of p.text.split("\n")) {
            let cur = "";
            for (const word of para.split(" ")) { const tryL = cur ? cur + " " + word : word; if (cur && g.measureText(tryL).width > maxW) { lines.push(cur); cur = word; } else cur = tryL; }
            lines.push(cur);
          }
          lines.forEach((l, i) => g.fillText(l, cx + sp, cy + (i - (lines.length - 1) / 2) * lh + inkMid(l)));
        } else {
          // written down the spine (or up it), lines stacked right to left as in vertical writing
          g.translate(cx, cy); g.rotate(dir === "up" ? -Math.PI / 2 : Math.PI / 2);
          const lines = p.text.split("\n");
          lines.forEach((l, i) => g.fillText(l, sp, (i - (lines.length - 1) / 2) * lh + inkMid(l)));
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      t.needsUpdate = true;
    };
    paint();
    if (document.fonts && document.fonts.load) {
      Promise.all(o.design.parts.map((p) => document.fonts.load(`${p.weight} ${Math.round(p.size)}px ${p.family}`).catch(() => {})))
        .then(() => { paint(); o.onTex && o.onTex(); });
    }
    return t;
  }
  function titleTex(o) {
    const H = 512, W = Math.max(24, Math.round((H * o.d) / o.h) * 2);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = "transparent";
    // painted on the book's own cloth colour (dark letters on a see-through canvas came out speckled), or on its cover (v464)
    const cov = coverBack(o, g, W, H, () => { paint(); t.needsUpdate = true; o.onTex && o.onTex(); });
    if (!cov) g.fillStyle = o.color || "#555", g.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 40; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * W, Math.random() * H, 1, 1 + Math.random() * 2); }
    g.save(); g.translate(W / 2, H / 2); g.rotate(Math.PI / 2); if (cov) inkHalo(g, o.ink, 5);
    g.fillStyle = o.ink || "#efe3c4"; g.textAlign = "center"; g.textBaseline = "middle";
    const fam = (o.font && o.font.family) || "Georgia, serif", wt = (o.font && o.font.weight) || 600;
    let fs = Math.min(W * 0.42, 40);
    const title = (o.font && o.font.upper ? (o.title || "").toUpperCase() : o.title || "").slice(0, 60);
    g.font = `${wt} ${fs}px ${fam}`;
    while (fs > 10 && g.measureText(title).width > H * 0.62) { fs -= 1; g.font = `${wt} ${fs}px ${fam}`; }
    g.fillText(title, -H * 0.06, 0);
    if (o.author) { const af = Math.max(8, fs * 0.55); g.font = `${wt} ${af}px ${fam}`; g.globalAlpha = 0.8; g.fillText(o.author.split(" ").slice(-1)[0], H * 0.37, 0); }
    g.restore(); g.globalAlpha = 1;
    };
    paint();
    return t;
  }

  // a soft-edged dark patch: solid in the middle, fading out over the outer `edge` of each side
  const softCache = new Map();
  function softTex(edge) {
    if (softCache.has(edge)) return softCache.get(edge);
    const N = 128, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), img = g.createImageData(N, N);
    const f = (u) => { const t = Math.min(u, 1 - u) / edge; return t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = f((x + 0.5) / N) * f((y + 0.5) / N); const k = (y * N + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.round(a * 255); }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); softCache.set(edge, t); return t;
  }
  // v321: 3D objects no longer cast the key light's long shadow (osamu: "the shadows are not right at all"; it fell off to
  // the right as a hard dark block cut off at the wall). Each gets one soft footprint shadow instead, the shape of its base,
  // like the painted objects: a dark core hugging the base and a softer spread a little wider, mostly to the right (the
  // light is upper left) and in front. Nothing reaches behind the object's back, so nothing shows on the backdrop.
  function footShadow(group, cx, cz, w, d, round) {
    const mk = (pw, pd, edge, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), new THREE.MeshBasicMaterial({ color: "#1a0812", map: softTex(edge), transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; group.add(m); return m; };
    mk(w + 8, d + 16, round ? 0.42 : 0.14, 0.92).position.set(cx + 1, 0.3, cz + 8);
    mk(w + 50, d + 50, 0.5, 0.55).position.set(cx + 10, 0.25, cz + 25);
  }
  const noCast = (o) => o.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  // ---- the 3D lipstick lamp, measured off osamu's painting (units: the painting's 95.3 x 200 box, y up from the case's foot)
  const LIP_3D = false;
  // v331: off again; the lamp is all pictures now (closet.js). v330 (osamu): the painted case (closet-lipstick-case4, its opening and the back of its rim cut out) with the 3D bullet. The 3D
  // case stays behind it, so only its back rim and inside show through the cut, and the bullet rises in front of them. Its rim
  // sits LIP_DY lower than the model's to meet the painting
  const LIP_HYBRID = false, LIP_DY = 0, LIP_RIM_S = 149.7; // LIP_RIM_S: the painted rim's height in picture units
  const LIP_VW = 95.3, LIP_CX = 36.6, LIP_BASE_R = 25.3, LIP_REST = 52, LIP_BACK = 0.9; // LIP_BACK: how far behind the books' fronts, in base radii // v406: osamu's slim chrome Barbie case
  let lipShared = null;
  function lipParts() {
    if (lipShared) return lipShared;
    // brushed gold: bright and dark bands running round the tube, like the painted highlights
    const c = document.createElement("canvas"); c.width = 256; c.height = 4; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 256, 0);
    [[0, "#6b4a1c"], [0.12, "#b88a3e"], [0.24, "#f4dc98"], [0.3, "#fff4cc"], [0.37, "#e2b866"], [0.5, "#9b7030"], [0.62, "#c79a4c"], [0.72, "#f0d48a"], [0.82, "#a87b36"], [1, "#6b4a1c"]].forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 4);
    const goldTex = new THREE.CanvasTexture(c); goldTex.colorSpace = THREE.SRGBColorSpace; goldTex.wrapS = THREE.RepeatWrapping;
    // the case: a ridged foot, then the tube with a rolled lip, open at the top so the bullet sits inside it
    // v406: only casts the shadow now, so it follows osamu's chrome case: body, stepped collars, slim top tube open at 142.6
    const P = (r, y) => new THREE.Vector2(r, y), prof = [P(0, 0), P(24.4, 0), P(25.25, 1.5), P(25.25, 86.5), P(22.8, 87), P(22.8, 90.7), P(20.9, 91), P(20.9, 94.9),
      P(20.3, 95.2), P(20.3, 99.1), P(19.7, 99.4), P(19.7, 105.5), P(16.6, 106), P(16.6, 142.6), P(15, 142.6), P(15, 110)];
    const caseGeo = new THREE.LatheGeometry(prof, 72);
    // the bullet: a round stick with a rounded tip, tilted so it's high at the back left like the painting. v308: it had a flat,
    // sharp-edged cut that looked like the bullet was sliced in half (osamu)
    const R = 14.5, bp = [new THREE.Vector2(0, -40), new THREE.Vector2(R, -40)]; // v310: fills the tube like the real lamp
    for (let i = 0; i <= 8; i++) bp.push(new THREE.Vector2(R, -40 + i * 7.5));
    for (let i = 1; i <= 16; i++) { const t = (i / 16) * Math.PI / 2; bp.push(new THREE.Vector2(Math.max(0.001, R * Math.cos(t)), 20 + 20 * Math.sin(t))); }
    const bulletGeo = new THREE.LatheGeometry(bp, 56), pos = bulletGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), u = Math.min(1, Math.max(0, (y + 6) / 46)), w = u * u * (3 - 2 * u);
      pos.setY(i, y - w * (((x + R) / (2 * R)) * 12 + ((z + R) / (2 * R)) * 2)); }
    bulletGeo.translate(0, 143.6, 0); bulletGeo.computeVertexNormals();
    // a soft room to reflect, so the gold shines like metal instead of going brown: bright ceiling, pink walls, a few light strips
    const ev = document.createElement("canvas"); ev.width = 256; ev.height = 128; const e = ev.getContext("2d"), eg = e.createLinearGradient(0, 0, 0, 128);
    [[0, "#fffdf6"], [0.35, "#fff3ec"], [0.55, "#e9c4cc"], [0.8, "#a07882"], [1, "#4e3a40"]].forEach(([o, col]) => eg.addColorStop(o, col));
    e.fillStyle = eg; e.fillRect(0, 0, 256, 128);
    e.fillStyle = "rgba(255,255,250,.95)"; [[30, 14], [96, 8], [150, 18], [214, 10], [118, 3], [180, 4]].forEach(([x, w]) => e.fillRect(x, 16, w, 58));
    e.fillStyle = "rgba(60,30,30,.55)"; [[60, 12], [130, 10], [235, 9]].forEach(([x, w]) => e.fillRect(x, 10, w, 80));
    const envTex = new THREE.CanvasTexture(ev); envTex.colorSpace = THREE.SRGBColorSpace; envTex.mapping = THREE.EquirectangularReflectionMapping;
    lipShared = { goldTex, caseGeo, bulletGeo, envTex };
    return lipShared;
  }
  function buildLipstick() {
    const S = lipParts(), group = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: "#fff6dc", map: S.goldTex, metalness: 0.9, roughness: 0.2, envMap: S.envTex, envMapIntensity: 1.6, side: THREE.DoubleSide });
    const cs = new THREE.Mesh(S.caseGeo, gold); cs.castShadow = true; cs.receiveShadow = true; group.add(cs);
    // v411 (osamu: two shadows, only the one falling behind is wanted): no round footprint shadow, just the real cast shadow
    // v309: the glitter is IN the bullet (osamu: "the small glitters in it to shine, not sparkles around it"). Each fleck is a
    // tiny tilted mirror fixed in the lipstick: some catch the light and glint as it turns and twinkles, most stay a soft shimmer
    const U = { uTime: { value: 0 }, uGlow: { value: 0 } };
    const redMat = new THREE.MeshStandardMaterial({ color: "#8e0f22", roughness: 0.26, metalness: 0.05, envMap: S.envTex, envMapIntensity: 0.55 });
    redMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGP = position;");
      // the lamp's own light shines out of the bullet, so it must not light the bullet's outside
      sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0"));
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vGP; uniform float uTime; uniform float uGlow;
vec3 gH(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
vec2 gLayer(vec3 p, float d, float sz) {
  vec3 q = p * d, c = floor(q), f = fract(q), h = gH(c);
  float m = smoothstep(sz, sz * .35, length(f - (.2 + .6 * h)));
  float tw = pow(max(0., sin(uTime * (1.2 + 2.6 * h.x) + h.y * 40.)), 14.);
  float st = step(.55, h.z);
  return vec2(m, m * tw * st);
}`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ vec2 a = gLayer(vGP, .42, .24), b = gLayer(vGP + 17.3, 1.0, .2);
  float mica = a.x * .7 + b.x * .35, glint = max(a.y, b.y * .6);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .42, .46), mica * .1);
  totalEmissiveRadiance += uGlow * (vec3(.17, .012, .03) + mica * vec3(.3, .07, .1) + glint * vec3(4.5, 3.6, 3.8));
  float inner = 1. - smoothstep(118., 192., vGP.y);
  totalEmissiveRadiance += uGlow * inner * vec3(.75, .07, .1);
  totalEmissiveRadiance += (1. - uGlow) * glint * vec3(.35, .25, .28); }`);
    };
    const bullet = new THREE.Group(), bm = new THREE.Mesh(S.bulletGeo, redMat); bm.castShadow = true; bullet.add(bm);
    group.add(bullet);
    // v311: real light from the bullet (osamu): a warm red lamp that lights the books and objects round it, and a soft pool of
    // its colour on the shelf floor under it
    const light = new THREE.PointLight("#ff5a64", 0, 0, 2); light.visible = false; bullet.add(light);
    light.position.set(0, 170, 30); // just in front of the bullet (which ignores it), so it falls on the books and the case
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#ff7684", map: poolTex(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    pool.rotation.x = -Math.PI / 2; pool.renderOrder = 2; pool.visible = false;
    const cable = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#62555c", roughness: 0.75, metalness: 0, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)] }));
    cable.castShadow = true; cable.receiveShadow = true;
    noCast(group);
    // v329: osamu chose the painted lamp again, made to work like this one: the model's case, bullet and footprint are hidden and
    // only its light, floor pool and cable are used, at the painted bullet's place
    // v334 (osamu: the shadow must match the lamp, like the 3D one): the model's own soft footprint shadow stays under the painted lamp
    // v335 (osamu's 3D screenshot): and its real cast shadow too, running back to the wall: the case and bullet stay in the scene
    // but draw nothing, so only their shadow shows under the painted lamp
    if (!LIP_3D) { const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); cs.material = ghost; cs.castShadow = true; cs.receiveShadow = false;
      if (!LIP_HYBRID) { bm.material = ghost; bm.castShadow = true; }
      if (LIP_HYBRID) { // only the case's top rim and the inside of the tube, which show through the painting's cut; the painted body covers the rest
        const P = (r, y) => new THREE.Vector2(r, y), rim = new THREE.Mesh(new THREE.LatheGeometry([P(27.4, 146), P(27.6, 150), P(28.2, 151.4), P(28, 153.4), P(26.6, 154.2), P(25.4, 152.6), P(25.4, 100)], 72), gold);
        rim.position.y = LIP_DY; rim.castShadow = false; rim.receiveShadow = true; group.add(rim); } }
    return { group, bullet, redMat, U, light, pool, cable, cableKey: "", rise: { v: 0, tr: null }, glow: { v: 0, tr: null }, on: undefined };
  }

  // ---------- v313: the closet's gift boxes in 3D (osamu chose them after the lipstick lamp) ----------
  // Built in the painting's own units (GIFT_VW wide, 200 tall), fronts at z = 0: a chocolate box with a pink box on top tied
  // with satin ribbon and a bow, its long tail running down to the shelf, and three round hatboxes printed with hydrangeas
  // and little pink bows, the top one trimmed with lace, like osamu's painted stack
  const GIFT_3D = false;
  const GIFT_VW = 304.9;
  let giftShared = null;
  function giftParts() {
    if (giftShared) return giftShared;
    const cv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    // cardboard: flat colour with a faint paper grain
    const board = (base) => cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? "255,255,255" : "0,0,0"},${.02 + rnd() * .04})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
      g.lineWidth = 0.8; for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 6.28, l = 4 + rnd() * 10; g.strokeStyle = `rgba(${rnd() < .5 ? "255,240,235" : "40,10,10"},${.05 + rnd() * .06})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 2, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
    giftShared = { brownTex: board("#5d3b36"), pinkTex: board("#b8676f") };
    return giftShared;
  }
  // a satin ribbon along a path; its width runs along "across" (or flat on the surface below it when across is null)
  function ribbonGeo(pts, width, across) {
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal"), N = Math.max(8, pts.length * 10), pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curve.getPoint(t), T = curve.getTangent(t);
      let S = across && across.flatOn ? new THREE.Vector3().crossVectors(T, across.flatOn) : across ? across.clone() : new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 1, 0));
      S.addScaledVector(T, -S.dot(T)); if (S.lengthSq() < 1e-6) S.set(1, 0, 0); S.normalize().multiplyScalar(width / 2);
      pos.push(p.x - S.x, p.y - S.y, p.z - S.z, p.x + S.x, p.y + S.y, p.z + S.z); uv.push(0, t, 1, t);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // crisp lace: an ivory beading strip with pink ribbon threaded through, an openwork body and a scalloped, picot edge
  let laceCache = null;
  function laceTex(scallops) {
    if (laceCache) return laceCache;
    const W = 4096, H = 160, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), sw = W / scallops;
    g.fillStyle = "#fffaf3"; g.fillRect(0, 0, W, 50);
    g.strokeStyle = "#e9dccb"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 3); g.lineTo(W, 3); g.moveTo(0, 47); g.lineTo(W, 47); g.stroke();
    for (let x = 0; x < W; x += sw / 2) { g.fillStyle = "#f2a9b8"; g.beginPath(); g.roundRect(x + sw * 0.08, 17, sw * 0.3, 14, 7); g.fill(); g.strokeStyle = "#d98c9c"; g.lineWidth = 1.5; g.stroke(); }
    for (let i = 0; i < scallops; i++) {
      const x = i * sw, cx = x + sw / 2;
      g.fillStyle = "#fffaf3"; g.beginPath(); g.moveTo(x, 48); g.lineTo(x + sw, 48); g.lineTo(x + sw, 104);
      g.bezierCurveTo(x + sw, 152, x, 152, x, 104); g.closePath(); g.fill();
      g.fillStyle = "#fffaf3"; for (let k = 0; k < 7; k++) { const a = Math.PI * (k / 6); g.beginPath(); g.arc(cx + Math.cos(a) * sw * 0.5, 104 + Math.sin(a) * 36, 4.5, 0, Math.PI * 2); g.fill(); }
      g.globalCompositeOperation = "destination-out";
      g.beginPath(); g.arc(cx, 90, sw * 0.13, 0, Math.PI * 2); g.fill();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(cx + Math.cos(a) * sw * 0.24, 90 + Math.sin(a) * sw * 0.24, sw * 0.07, sw * 0.04, a, 0, Math.PI * 2); g.fill(); }
      [[0.18, 62], [0.82, 62], [0.3, 122], [0.7, 122]].forEach(([f, yy]) => { g.beginPath(); g.arc(x + sw * f, yy, sw * 0.045, 0, Math.PI * 2); g.fill(); });
      g.globalCompositeOperation = "source-over";
      g.strokeStyle = "rgba(200,180,160,.55)"; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, 90, sw * 0.32, 0, Math.PI * 2); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; laceCache = t; return t;
  }
  function buildGiftBoxes(onReady) {
    const S = giftParts(), group = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };
    const card = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0 });
    const brown = card(S.brownTex), pink = card(S.pinkTex);
    [brown, pink].forEach((m) => { m.map = m.map.clone(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1 / 70, 1 / 70); m.map.needsUpdate = true; });
    const crease = new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.12, depthWrite: false });
    const satin = new THREE.MeshStandardMaterial({ color: "#f3b8c4", roughness: 0.28, metalness: 0.08, side: THREE.DoubleSide });
    // the satin bow, built round its own knot at the origin with "up" out of the surface it is tied on: two full loops that stand
    // up and lean back, a round knot, and two short tails
    const makeBow = () => {
      const b = new THREE.Group(), w = 8 * 1.15, m = (geo) => { const x = new THREE.Mesh(geo, satin); x.castShadow = true; b.add(x); return x; };
      [-1, 1].forEach((s) => {
        m(ribbonGeo([V(s * 1.5, 0.5, -0.5), V(s * 7, 7, -8), V(s * 17, 13, -11), V(s * 28, 13, -6), V(s * 32, 8, 2), V(s * 26, 4, 9), V(s * 14, 2.5, 9), V(s * 4, 1, 3), V(s * 1.5, 0.5, 0.5)], w, V(0.22 * s, 0.85, 0.35)));
        m(ribbonGeo([V(s * 1.5, 0.2, 2), V(s * 6, -0.8, 12), V(s * 10, -1.2, 22), V(s * 12, -1.4, 27)], 8 * 0.9, null));
      });
      m(new THREE.SphereGeometry(5.2, 20, 14)).scale.set(1.05, 0.8, 0.95); b.children[b.children.length - 1].position.set(0, 1.2, 1);
      return b;
    };
    // a box with a lid that overhangs it a little
    // v318 (osamu: "not detailed enough like boxes would be"): softly rounded card edges that catch the light, a lid that
    // overhangs with its own rim, a dark gap of shadow under the lid's edge, and paper grain at a real scale
    const rbox = (w, h, d, r) => {
      const sh = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, Hh = h - 2 * r;
      sh.moveTo(x, y); sh.lineTo(x + W, y); sh.lineTo(x + W, y + Hh); sh.lineTo(x, y + Hh); sh.lineTo(x, y);
      const g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 });
      g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
    };
    const gap = new THREE.MeshBasicMaterial({ color: "#1c0c0c", transparent: true, opacity: 0.55, depthWrite: false });
    const box = (mat, cx, y0, w, h, d, cz, lidH) => {
      add(rbox(w, h - lidH + 0.5, d, 0.9), mat, cx, y0 + (h - lidH + 0.5) / 2, cz);
      add(rbox(w + 2.8, lidH, d + 2.8, 1.3), mat, cx, y0 + h - lidH / 2, cz);
      // the shadowed gap just under the lid's rim
      const sg = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.6, d + 0.6), gap); sg.position.set(cx, y0 + h - lidH - 0.6, cz); group.add(sg);
      // a faint crease where each side of the box is folded up, a little in from the corners
      [-1, 1].forEach((sx) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.35, h - lidH - 1.5, 0.3), crease); c.position.set(cx + sx * (w / 2 - 2.2), y0 + (h - lidH) / 2, cz + d / 2 + 0.05); group.add(c); });
    };
    // chocolate box on the floor, pink box on it, set a little back and to the right
    const bw = 172, bh = 70, bd = 100, bcx = 88, bcz = -bd / 2 - 1.3;
    box(brown, bcx, 0, bw, bh, bd, bcz, 13);
    footShadow(group, bcx, bcz, bw, bd, false);
    const pw = 150, ph = 46, pd = 86, pcx = 98, pcz = -pd / 2 - 7, py = bh;
    box(pink, pcx, py, pw, ph, pd, pcz, 14);
    // the ribbon tied round the pink box both ways, crossing on top under the bow
    const t = 0.7, rw = 8, pTop = py + ph + 0.05, ex = pw / 2 + 1.35, ez = pd / 2 + 1.35, rx = pcx + 6, rz = pcz;
    add(new THREE.BoxGeometry(pw + 2.7 + t * 2, t, rw), satin, pcx, pTop + t / 2, rz);
    add(new THREE.BoxGeometry(rw, t, pd + 2.7 + t * 2), satin, rx, pTop + t / 2 + 0.05, pcz);
    [-1, 1].forEach((s) => { add(new THREE.BoxGeometry(t, ph, rw), satin, pcx + s * (ex + t / 2), py + ph / 2, rz); add(new THREE.BoxGeometry(rw, ph, t), satin, rx, py + ph / 2, pcz + s * (ez + t / 2)); });
    // the bow: two loops, a knot and two short tails, then one long tail that falls over the front and curls on the shelf
    const ky = pTop + t + 2.2, kz = rz, kx = rx;
    // v318: fuller, rounder loops that stand up and lean back a little, each a ribbon folded over on itself (osamu: the bow looked bad)
    const loop = (s) => ribbonGeo([V(kx + s * 1.5, ky + 0.5, kz - 0.5), V(kx + s * 7, ky + 7, kz - 8), V(kx + s * 17, ky + 13, kz - 11), V(kx + s * 28, ky + 13, kz - 6),
      V(kx + s * 32, ky + 8, kz + 2), V(kx + s * 26, ky + 4, kz + 9), V(kx + s * 14, ky + 2.5, kz + 9), V(kx + s * 4, ky + 1, kz + 3), V(kx + s * 1.5, ky + 0.5, kz + 0.5)], rw * 1.15, V(0.22 * s, 0.85, 0.35));
    add(loop(-1), satin, 0, 0, 0); add(loop(1), satin, 0, 0, 0);
    add(new THREE.SphereGeometry(5.2, 20, 14), satin, kx, ky + 1.2, kz + 1).scale.set(1.05, 0.8, 0.95);
    add(ribbonGeo([V(kx - 2, ky, kz + 2), V(kx - 9, pTop + t + 1.2, kz + 14), V(kx - 16, pTop + t + 0.8, kz + 27), V(kx - 18, pTop + t + 0.6, pcz + pd / 2 - 2)], rw * 0.9, null), satin, 0, 0, 0);
    const fz = pcz + ez + t + 0.6, bfz = bcz + bd / 2 + 1.3 + 0.7;
    add(ribbonGeo([V(kx + 2, ky, kz + 2), V(kx + 6, pTop + t + 1, kz + 18), V(kx + 8, pTop + t + 0.8, fz - 3), V(kx + 8.5, pTop - 2, fz + 0.4), V(kx + 7, py + ph * 0.5, fz + 0.2),
      V(kx + 4, py + 3, fz + 0.4), V(kx + 2, bh + 0.8, bfz - 2), V(kx + 1, bh - 2, bfz + 0.3), V(kx - 3, bh * 0.55, bfz + 0.4), V(kx - 5, 9, bfz + 0.6), V(kx - 3, 0.9, bfz + 6),
      V(kx + 6, 0.8, bfz + 13), V(kx + 16, 0.9, bfz + 9), V(kx + 12, 0.8, bfz + 4)], rw * 0.9, V(1, 0, 0.15)), satin, 0, 0, 0);
    // v314: three hatboxes wearing osamu's own Gemini print: each band, lid band and lid top is cut straight out of the
    // painting (obj/gift3d-hat*), unrolled from its curve so the bows, hydrangeas and the lace sit where she painted them
    // v317: osamu's own seamless Gemini swatch (obj/gift3d4-print), wrapped at one scale: 200 model units of print per tile,
    // a whole number of repeats round each box so it meets itself without a seam. The top lid keeps her lace and little bows
    const tl = new THREE.TextureLoader(), load = (n) => { const t = tl.load("obj/gift3d4-" + n + ".webp", () => onReady && onReady()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const printT = load("print"), TILE = 200;
    const pm = (rx, ry, ox, oy) => { const t = printT.clone(); t.repeat.set(rx, ry); t.offset.set(ox, oy); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82 }); };
    footShadow(group, 238.3, -67.5, 2 * 66, 2 * 66, true);
    let y = 0;
    [["hat1", 238.3, 63.4, 66, 76, 20], ["hat2", 234.1, 57.7, 59.9, 59, 18.6], ["hat3", 234.0, 48.3, 50.3, 47, 15]].forEach(([n, hx, Rb, Rl, h, lid], i) => {
      const hz = -67.5, reps = Math.max(1, Math.round((2 * Math.PI * Rb) / TILE)), unit = (2 * Math.PI * Rb) / reps, oy = i * 0.31;
      add(new THREE.CylinderGeometry(Rb, Rb, h - lid + 0.5, 72, 1, true), pm(reps, (h - lid) / unit, i * 0.17, oy), hx, y + (h - lid + 0.5) / 2, hz);
      const bandM = pm(reps, lid / unit, i * 0.23, oy + 0.5);
      add(new THREE.CylinderGeometry(Rl, Rl, lid, 72, 1, true), bandM, hx, y + h - lid / 2, hz);
      add(new THREE.CircleGeometry(Rl, 72), pm((2 * Rl) / TILE, (2 * Rl) / TILE, i * 0.37, i * 0.29), hx, y + h, hz).rotation.x = -Math.PI / 2;
      add(new THREE.TorusGeometry(Rl, 0.7, 8, 72), bandM, hx, y + h - 0.3, hz).rotation.x = Math.PI / 2;
      // the lid's rolled lower edge and the shadowed gap under it
      add(new THREE.TorusGeometry(Rl, 0.55, 8, 72), bandM, hx, y + h - lid + 0.2, hz).rotation.x = Math.PI / 2;
      const hg = new THREE.Mesh(new THREE.CylinderGeometry(Rb + 0.25, Rb + 0.25, 1.6, 72, 1, true), gap); hg.position.set(hx, y + h - lid - 0.6, hz); group.add(hg);
      if (n === "hat3") {
        // v318: the lace round the top lid, drawn crisp at full size (the painted lace was too small to blow up), hanging a little
        // below the lid, with a small 3D satin bow at the front
        const lh = lid * 1.15, lm = new THREE.MeshStandardMaterial({ map: laceTex(Math.round(2 * Math.PI * Rl / 6)), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.9, depthWrite: true });
        const lc = add(new THREE.CylinderGeometry(Rl + 0.7, Rl + 1.1, lh, 96, 1, true), lm, hx, y + h - 1.2 - lh / 2, hz); lc.castShadow = false;
        // v319: the lace bow is a small copy of the big ribbon bow (osamu: it wasn't as nice), turned to face out from the lid
        const lb = makeBow(); lb.scale.setScalar(0.4); lb.rotation.x = Math.PI / 2; lb.position.set(hx, y + h - 1.2 - lh * 0.42, hz + Rl + 1.6); group.add(lb);
      }
      y += h;
    });
    noCast(group);
    return { group, depth: 2 * 66 + 3 };
  }

  // a round pool of light, brightest in the middle, fading smoothly to nothing at the rim
  let poolT = null;
  function poolTex() {
    if (poolT) return poolT;
    const N = 128, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d");
    const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    [[0, 1], [0.2, 0.75], [0.45, 0.38], [0.7, 0.12], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(255,255,255,${a})`));
    g.fillStyle = gr; g.fillRect(0, 0, N, N);
    poolT = new THREE.CanvasTexture(c); return poolT;
  }
  let sharedR = null, bufW = 0, bufH = 0;
  // v299: three's PCF takes 17 on/off samples spread 4 texels apart, which drew the soft edge as visible steps (osamu: "a bit
  // pixelated"). This swaps it for a smooth 6x6-texel box: 49 neighbouring samples, the outer ring weighted by where the
  // point falls between texels, so the edge fades evenly however the shadow map's grid lines up with the screen.
  let pcfPatched = false;
  function smoothPCF() {
    if (pcfPatched) return; pcfPatched = true;
    const C = THREE.ShaderChunk, src = C.shadowmap_pars_fragment, a = src.indexOf("#if defined( SHADOWMAP_TYPE_PCF )"), b = src.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )");
    if (a < 0 || b < a) return;
    C.shadowmap_pars_fragment = src.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
			vec2 ts = max( shadowRadius, 1.0 ) / shadowMapSize, tc = shadowCoord.xy / ts + 0.5;
			vec2 f = fract( tc ), base = ( floor( tc ) - 0.5 ) * ts;
			float sum = 0.0;
			for ( int j = -3; j <= 3; j ++ ) {
				float wy = j == -3 ? 1.0 - f.y : ( j == 3 ? f.y : 1.0 );
				for ( int i = -3; i <= 3; i ++ ) {
					float wx = i == -3 ? 1.0 - f.x : ( i == 3 ? f.x : 1.0 );
					sum += wx * wy * texture2DCompare( shadowMap, base + vec2( float( i ), float( j ) ) * ts, shadowCoord.z );
				}
			}
			shadow = sum / 36.0;
		` + src.slice(b);
  }
  function shared() {
    if (sharedR && !sharedR.getContext().isContextLost()) return sharedR;
    // v424: a phone can drop the 3D context; a fresh renderer takes over and every shelf draws again with it
    if (sharedR) { try { sharedR.dispose(); } catch (e) { /* gone */ } sharedR = null; bufW = bufH = 0; setTimeout(() => live.forEach((s) => s.redraw()), 0); }
    smoothPCF();
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(3, window.devicePixelRatio || 1)); // v318: full phone sharpness (osamu: blurry)
    r.localClippingEnabled = true; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.setClearColor(0x000000, 0);
    sharedR = r; return r;
  }

  // v469: how the taken-out book is held: turned a little so its page edges show on the right (osamu's picture), tipped a touch
  const LIFT_YAW = 0.32, LIFT_ROLL = -0.035;
  // v542 (osamu: "spin the book when you pick it up"): how far you have turned each floating book by dragging it (app.js writes
  // it, by book id): yaw round its own upright middle, pitch tipping it towards / away from you
  const SPIN = new Map();

  // ---------- one shelf ----------
  function create(stage, opts = {}) {
    // every shelf draws through ONE shared WebGL renderer and copies the picture into its own plain canvas: phones only allow a
    // few WebGL canvases, and with one per shelf the extra shelves went blank
    shared();
    const cv = document.createElement("canvas"); cv.className = "b3d"; cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d");
    stage.prepend(cv);
    const pr = Math.min(3, window.devicePixelRatio || 1);
    let onScreen = true;
    const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; if (onScreen) { inst.render(); if ([...books.values()].some((r) => r.liftFrom && r.lift > 0.5)) liftTick(); } }, { rootMargin: "200px" });
    io.observe(cv);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const key = new THREE.DirectionalLight("#fff4e6", 1.8); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 2; // v305: finer map, same softness (osamu: stepped edges on the floor shadows) key.shadow.blurSamples = 24; key.shadow.bias = -0.0005;
    scene.add(key, key.target);
    const hemi = new THREE.HemisphereLight("#fffaf2", "#8f8577", 1.25); scene.add(hemi);
    const tint = opts.tint || "#000000";
    const floorMat = new THREE.ShadowMaterial({ color: tint, opacity: 0.55 });
    const wallMat = new THREE.ShadowMaterial({ color: tint, opacity: 0.6 }); // v294: as dark as the test shelf's
    // v297: floor and wall are one bent surface that shares its corner edge; as two separate planes their soft shadows met in a
    // dark line along the back of the shelf (osamu)
    const roomGeo = new THREE.BufferGeometry();
    roomGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Array(18).fill(0), 3));
    roomGeo.setAttribute("normal", new THREE.Float32BufferAttribute([0,1,0, 0,1,0, 0,1,0, 0,0,1, 0,0,1, 0,0,1], 3));
    roomGeo.setIndex([0, 1, 2, 0, 2, 3]); // v301: osamu: shadows on the shelf floor only, never on the backdrop (the wall part is left out)
    // v337 (osamu's phone: the soft floor shadows stopped part way back, a bare band before the wall): the floor caught real shadows
    // but also wrote depth, and the soft shadow planes lie just above it; far back, a phone's coarser depth buffer can't tell them
    // apart and the floor hid them. Nothing needs the floor's depth, so it writes none
    wallMat.depthWrite = false; floorMat.depthWrite = false;
    const room = new THREE.Mesh(roomGeo, wallMat); room.receiveShadow = true; scene.add(room);
    const floor = { scale: { set() {} }, position: { set() {} } }, wall = floor;
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const contactMat = new THREE.MeshBasicMaterial({ color: tint, map: softTex(0.3), transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
    const haloMat = new THREE.MeshBasicMaterial({ color: tint, map: softTex(0.2), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
    const books = new Map(); // id -> { node, sig }
    // v307: the lipstick lamp is a real 3D model (osamu chose it as the first object to make 3D). The bullet twists up out of the
    // case on the same timing as the painted one; once up it glows, with sparkles twinkling round its tip and no light thrown
    // round the shelf (osamu: light only on the bullet, magical and sparkly, not spread out)
    const bez = (x1, y1, x2, y2) => (t) => { const c = (u, a, b) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3; let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (c(m, x1, x2) < t) lo = m; else hi = m; } return c((lo + hi) / 2, y1, y2); };
    const EASE = bez(0.25, 0.1, 0.25, 1), STROKE = bez(0.42, 0, 0.4, 1);
    // three twists of the hand, each easing in and out with a short pause to re-grip between them
    const twists = (t) => { const i = Math.min(2, Math.floor(t * 3)), u = Math.min(1, (t * 3 - i) / 0.82); return (i + STROKE(u)) / 3; };
    const UP = twists, DOWN = twists;
    const tween = (o, now) => { if (!o.tr) return; const k = (now - o.tr.t0) / o.tr.dur; if (k >= 1) { o.v = o.tr.to; o.tr = null; } else if (k > 0) o.v = o.tr.from + (o.tr.to - o.tr.from) * o.tr.fn(k); };
    function applyLip(rec, now) {
      const L = rec.lip; tween(L.rise, now); tween(L.glow, now);
      // v310: it twists open like a real lipstick (osamu's videos): the bullet turns as it rides up, one full turn in all,
      // in three hand twists, and comes to rest facing the way the painting does
      L.bullet.position.y = (LIP_HYBRID && !LIP_3D ? LIP_DY : 0) - LIP_REST * (1 - L.rise.v); L.bullet.rotation.y = -Math.PI * 2 * (1 - L.rise.v);
      const g = L.glow.v;
      L.U.uTime.value = (now / 1000) % 1000; L.U.uGlow.value = L.glow.v;
      L.light.visible = g > 0.01; L.light.intensity = L.lightMax * g;
      L.pool.visible = g > 0.01; L.pool.material.opacity = 0.9 * g;
    }
    function applyLt(R, now) {
      tween(R.g, now);
      // a candle's light breathes and wavers a little, never pulses evenly
      const t = now / 1000 + R.seed, f = R.flick ? 0.9 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1 + 1.7) + 0.03 * Math.sin(t * 2.1) : 1;
      R.light.intensity = R.max * R.g.v * f; R.pool.material.opacity = R.poolMax * R.g.v * f;
    }
    let lampRaf = 0, lampLast = 0;
    function lampTick() {
      if (lampRaf || dead) return;
      lampRaf = requestAnimationFrame((ts) => {
        lampRaf = 0; let moving = false, twinkling = false; const now = performance.now();
        for (const rec of objs.values()) if (rec.lip) { applyLip(rec, now); if (rec.lip.rise.tr || rec.lip.glow.tr) moving = true; if (rec.lip.glow.v > 0.01) twinkling = true; }
        for (const rec of objs.values()) if (rec.lt) { applyLt(rec.lt, now); if (rec.lt.g.tr) moving = true; if (rec.lt.flick && rec.lt.g.v > 0.01) twinkling = true; }
        // the twinkle alone runs at about 30 frames a second and reuses the shadows already drawn
        if (moving || ts - lampLast > 32) { lampLast = ts; frameDirty = true; skipShadows = !moving; inst.render(); skipShadows = false; }
        if ((moving || twinkling) && onScreen) lampTick();
      });
    }
    // v469: the taken-out book. L runs 0 -> 1 over the lift (and back over the return): first it slides straight out of the row,
    // then it rises in a soft arc and turns its cover to you; once up it bobs very gently, as if held in the air
    const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _qT = new THREE.Quaternion(), _e = new THREE.Euler(), _sc = new THREE.Vector3(1, 1, 1);
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3), easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    function applyLift(rec, now) {
      const L = rec.lift, A = rec.liftFrom, T = rec.liftTo; if (!A) return;
      if (A.pile || A.bearer || A.held) return applyPileLift(rec, now);
      const zK = easeOut(clamp01((L - 0.06) / 0.5)), mK = easeIO(clamp01((L - 0.12) / 0.88)), hold = mK * mK, t = now / 1000;
      // v534 (osamu: the book's bottom got cut by the shelf front while it came out / went back): it rises as fast as it slides
      // forward (yK leads zK), so its foot never dips past the front edge of the shelf floor
      const yK = easeOut(clamp01(L / 0.42));
      const bob = Math.sin(t * 1.9) * T.H * 0.012 * hold, sway = Math.sin(t * 1.3 + 0.7) * 0.035 * hold;
      _p.set(A.p.x + (T.x - A.p.x) * mK, A.p.y + (T.y - A.p.y) * yK + Math.sin(Math.PI * mK) * T.H * 0.06 + bob, A.p.z + (T.z - A.p.z) * zK);
      _qT.setFromEuler(_e.set(-0.05, -Math.PI / 2 - LIFT_YAW + sway, LIFT_ROLL, "XYZ"));
      _q.copy(A.q).slerp(_qT, mK);
      _sc.setScalar(1 + (T.s - 1) * mK); spun(rec, hold); clearRow(rec, hold);
      rec.outer.matrix.compose(_p, _q, _sc); rec.outer.matrixWorldNeedsUpdate = true;
      rec.node.position.set(0, 0, 0); rec.node.rotation.set(0, 0, 0);
    }
    // v535 (osamu: a book taken out of a pile went through the books lying on top of it): first it lifts just a little (the books
    // above ride up with it, app.js), then it slides straight out from under them until it is clear of the pile, and only then
    // rises and turns its cover to you. Putting it back runs the same steps in reverse.
    function applyPileLift(rec, now) {
      const L = rec.lift, A = rec.liftFrom, T = rec.liftTo, t = now / 1000;
      // v602: a book another book leans on comes out the same way (no books above it, so no first small lift): straight out
      // first, rising only with the slide, so its top never cuts into the leaning book (app.js leanFoot: bearU, BEAR_TIP)
      const B = (A.bearer || A.held) && !A.pile; // v603: a book held to be moved is pulled out this way too (app.js PULL)
      const u1 = B ? 0 : easeIO(clamp01(L / 0.22)), u2 = B ? easeIO(clamp01(L / 0.4)) : easeIO(clamp01((L - 0.18) / 0.37)), mK = B ? easeIO(clamp01((L - 0.35) / 0.65)) : easeIO(clamp01((L - 0.55) / 0.45)), hold = mK * mK;
      // it rises as it comes forward (0.45 of the way out: eye height over camera distance on a phone), so its front never dips past the shelf's front edge;
      // the books above ride up by the same amount (app.js) so it never cuts into them
      const y0 = A.p.y + (A.ride ? A.ride * u1 : 0) + A.clear * 0.45 * u2, z0 = A.p.z + A.clear * u2; // 0.45 = PILE_TIP in app.js
      const bob = Math.sin(t * 1.9) * T.H * 0.012 * hold, sway = Math.sin(t * 1.3 + 0.7) * 0.035 * hold;
      _p.set(A.p.x + (T.x - A.p.x) * mK, y0 + (T.y - y0) * mK + Math.sin(Math.PI * mK) * T.H * 0.06 + bob, z0 + (T.z - z0) * mK);
      _qT.setFromEuler(_e.set(-0.05, -Math.PI / 2 - LIFT_YAW + sway, LIFT_ROLL, "XYZ"));
      _q.copy(A.q).slerp(_qT, mK);
      _sc.setScalar(1 + (T.s - 1) * mK); spun(rec, hold); clearRow(rec, hold);
      rec.outer.matrix.compose(_p, _q, _sc); rec.outer.matrixWorldNeedsUpdate = true;
      rec.node.position.set(0, 0, 0); rec.node.rotation.set(0, 0, 0);
    }
    // the dragged turn, about the book's own middle (so it spins in place instead of swinging round its foot); it fades out
    // with the lift, so a book put back unwinds on its way down
    const _qS = new THREE.Quaternion(), _c1 = new THREE.Vector3(), _c2 = new THREE.Vector3(), _bx = new THREE.Box3(), _bm = new THREE.Box3(), _m4 = new THREE.Matrix4(), _mi = new THREE.Matrix4();
    function spun(rec, k) {
      const sp = SPIN.get(rec.id); if (!sp || (!sp.yaw && !sp.pitch) || k <= 0) return;
      if (!rec.spinC) rec.spinC = localBox(rec).getCenter(new THREE.Vector3());
      const sc = _sc.x;
      _qS.setFromEuler(_e.set(sp.pitch * k, sp.yaw * k, 0, "XYZ"));
      _c1.copy(rec.spinC).applyQuaternion(_q); _q.premultiply(_qS); _c2.copy(rec.spinC).applyQuaternion(_q);
      _p.addScaledVector(_c1.sub(_c2), sc);
    }
    // the book's own box (node at rest), measured once
    function localBox(rec) {
      if (rec.lbox) return rec.lbox;
      rec.node.position.set(0, 0, 0); rec.node.rotation.set(0, 0, 0); rec.node.updateMatrixWorld(true);
      _mi.copy(rec.node.matrixWorld).invert(); _bx.makeEmpty();
      rec.node.traverse((m) => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        _bm.copy(m.geometry.boundingBox).applyMatrix4(_m4.multiplyMatrices(_mi, m.matrixWorld)); _bx.union(_bm); });
      rec.lbox = _bx.isEmpty() ? new THREE.Box3(new THREE.Vector3(), new THREE.Vector3()) : _bx.clone();
      return rec.lbox;
    }
    // v594 (osamu: turning the picked-up book swung its back half through the books on the shelf behind it): if any corner of the
    // floating book reaches back past the front of the row, the whole book is moved towards you along the lines of sight and
    // shrunk by the same amount. Seen from the camera that is exactly the same picture (same place, same size on screen), but
    // in depth it now sits clear in front of the row, so nothing on the shelf can cut through it. It fades in with the hold, so
    // the book still slides back into its place when put back.
    const _cr = new THREE.Vector3();
    function clearRow(rec, k) {
      if (k <= 0) return;
      const bx = localBox(rec), C = camera.position, zClear = 3 + (rec.liftTo ? rec.liftTo.H * 0.015 : 0);
      let zMin = Infinity;
      for (let i = 0; i < 8; i++) {
        _cr.set(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).multiplyScalar(_sc.x).applyQuaternion(_q).add(_p);
        if (_cr.z < zMin) zMin = _cr.z;
      }
      if (!(zMin < zClear) || C.z - zMin <= 0) return;
      const t = 1 + ((C.z - zClear) / (C.z - zMin) - 1) * k; // < 1: towards the camera
      _p.sub(C).multiplyScalar(t).add(C); _sc.multiplyScalar(t);
    }
    const spinning = () => { for (const v of SPIN.values()) if (v.live) return true; return false; };
    let liftRaf = 0, liftLast = 0;
    function liftTick() {
      if (liftRaf || dead) return;
      liftRaf = requestAnimationFrame((ts) => {
        liftRaf = 0; const now = performance.now(); let any = false;
        for (const rec of books.values()) if (rec.liftFrom && rec.lift > 0.5 && rec.outer.visible) { applyLift(rec, now); any = true; }
        if (!any) return;
        // about 30 frames a second, reusing the shadows already drawn (the bob is a couple of pixels)
        // while you turn it, its real shadow turns too
        // v599: while a page is open over the shelf the bob is not redrawn (it kept the phone busy redrawing the whole shelf
        // 30 times a second behind the page as it opened); it carries on when the page closes
        if (ts - liftLast > 32 && !document.body.classList.contains("sheetOpen")) { liftLast = ts; frameDirty = true; skipShadows = !spinning(); inst.render(); skipShadows = false; }
        if (onScreen) liftTick();
      });
    }
    let skipShadows = false;
    // v327: the gift boxes' and shopping bags' shadow lies on the 3D floor itself (osamu: the shadow must end exactly at the back
    // edge of the shelf). It is drawn from each strip's own footing: dark under and right round the bases, soft at the sides and
    // front, and running straight back to the wall line, where the floor ends, so it stops exactly at the back edge
    const SOFT_FOOT = new Set(["giftBoxes", "shoppingBags", "lipstickLamp"]), OWN_FOOT = new Set(["lipstickLamp"]);
    // v434 (osamu: "some shadows don't end at the back of the shelf"): the new objects' shadows lie on the floor the same way
    const softFoot = (k) => SOFT_FOOT.has(k) || (typeof k === "string" && k.startsWith("o2"));
    function floorShadow(rec, ob, zs, H, zw) {
      const front = -1 + H * 0.06, ext = H * 0.14, m = ob.w * 0.08, x0 = ob.x - m, x1 = ob.x + ob.w + m, back = zw;
      const key = [x0, x1, back, ...zs.map((z) => (z == null ? "n" : z.toFixed(1)))].join();
      if (rec.fsKey === key) return; rec.fsKey = key;
      if (!rec.fs) { rec.fs = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: tint === "#000000" ? "#000000" : "#1a0812", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); rec.fs.rotation.x = -Math.PI / 2; rec.fs.renderOrder = 1; scene.add(rec.fs); }
      if (zs.every((z) => z == null)) { rec.fs.visible = false; return; }
      // v328 (osamu: the shadow was cut in a line at the front, and patchy): drawn at a finer size as a smooth falloff in front of
      // each footing, then blurred in place, so it fades fully to nothing before the patch's front edge. Rows past the back are
      // taken as solid, so it stays dark right up to the wall line and ends there, at the shelf's back edge
      const CW = 192, CH = 96, A = new Float32Array(CW * CH), n = zs.length;
      const zy = (z) => ((z - back) / (front - back)) * CH; // canvas y: 0 at the wall line, CH at the front of the patch
      const R = 7, RY = 4, yMax = CH - RY * 2 - 2;
      for (let x = 0; x < CW; x++) {
        const u = (x / CW) * (x1 - x0) - m, k = Math.floor((u / ob.w) * n);
        if (u < 0 || k < 0 || k >= n || zs[k] == null) continue;
        const yf = Math.min(yMax - 4, zy(zs[k])), ye = Math.min(yMax, yf + Math.max(zy(back + ext) , (CH - yf) * 0.7));
        for (let y = 0; y < CH; y++) { let a = y <= yf ? 1 : y >= ye ? 0 : 1 - (y - yf) / (ye - yf); A[y * CW + x] = y <= yf ? 1 : a * a * 0.85; }
      }
      const B = new Float32Array(CW * CH);
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < CH; y++) { let acc = 0; for (let x = -R; x <= R; x++) acc += x >= 0 && x < CW ? A[y * CW + x] : 0;
          for (let x = 0; x < CW; x++) { B[y * CW + x] = acc / (2 * R + 1); const xo = x - R, xi = x + R + 1; acc += (xi < CW ? A[y * CW + xi] : 0) - (xo >= 0 ? A[y * CW + xo] : 0); } }
        for (let x = 0; x < CW; x++) { let acc = 0; for (let y = -RY; y <= RY; y++) acc += B[Math.max(0, y) * CW + x] * (y < CH ? 1 : 0);
          for (let y = 0; y < CH; y++) { A[y * CW + x] = acc / (2 * RY + 1); const yo = y - RY, yi = y + RY + 1; acc += (yi < CH ? B[yi * CW + x] : 0) - B[Math.max(0, yo) * CW + x]; } }
      }
      const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d"), img = g.createImageData(CW, CH);
      for (let q = 0; q < CW * CH; q++) { img.data[q * 4] = img.data[q * 4 + 1] = img.data[q * 4 + 2] = 255; img.data[q * 4 + 3] = Math.round(Math.min(1, A[q]) * 255); }
      g.putImageData(img, 0, 0);
      const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; if (rec.fs.material.map) rec.fs.material.map.dispose(); rec.fs.material.map = t; rec.fs.material.alphaMap = null; rec.fs.material.needsUpdate = true;
      rec.fs.scale.set(x1 - x0, front - back, 1); rec.fs.position.set((x0 + x1) / 2, 0.3, (front + back) / 2); rec.fs.visible = ob.visible !== false;
    }
    // a cover or painted spine that has loaded replaces its stand-in on the next frame
    function swapMaps() {
      for (const rec of books.values()) for (const m of [rec.node.userData.cover && rec.node.userData.cover.material, rec.node.userData.spine, rec.node.userData.back]) {
        if (!m || !m.userData) continue;
        const want = m.userData.ct && m.userData.ct.userData.ok ? m.userData.ct : m.userData.plain;
        if (want && m.map !== want) { m.map = want; m.needsUpdate = true; }
      }
    }
    const objs = new Map(); // object id -> { mesh, tex, depth, img }
    let dead = false, W = 0, Hc = 0, top = 0, bottom = 0, frameDirty = false;
    const inst = {
      spinKick() { liftTick(); },
      // items: [{ id, b, h, w, d, A: [a,b,c,d,e,f], ox, oy, base, open, rec, visible, spineUrl, coverUrl, ink, font, hard, glossy }]
      sync(items, geom) {
        if (dead) return;
        const { stageH, viewW, H, topD } = geom;
        // the canvas covers the row, a bit above the tallest book for the tops and wall shadows, and the floor in front
        // v293, as on osamu's test shelf: a near eye (about a 26 degree view across the screen), a little above the books
        // (about 1.85 times a book's height), the books' fronts a short way back from the shelf's front edge (F) and their backs
        // against the wall (zw). Where the floor's front edge and the wall line land on screen is handed back, so the painted
        // floor can be stretched to fit
        const Dc = viewW / 2 / Math.tan((13 * Math.PI) / 180);
        const eyeY = H + Dc * 0.2, F = H * 0.2;
        let wMax = 40; for (const it of items) wMax = Math.max(wMax, it.w);
        const zw = -(wMax + H * 0.22); // a gap behind the books, as on the test shelf, so their shadows show on the wall
        const sOf = (z) => (eyeY * -z) / (Dc - z);
        const below = -sOf(F), depth = sOf(zw) + below;
        top = Math.round(H * 0.6); bottom = Math.round(below + 4);
        const cw = viewW, ch = stageH + top + bottom;
        if (cw !== W || ch !== Hc) {
          W = cw; Hc = ch; cv.width = Math.round(cw * pr); cv.height = Math.round(ch * pr);
          cv.style.cssText = `position:absolute;left:0;top:${-top}px;width:${cw}px;height:${ch}px;pointer-events:none`;
        }
        // eye above the row, as far away as the flat books' perspective; world units are css px, y up from the shelf floor
        const cx = viewW / 2;
        camera.position.set(cx, eyeY, Dc); camera.up.set(0, 1, 0); camera.lookAt(cx, eyeY, 0);
        const n = 20, f = Dc + 3000, k = n / Dc;
        const yTop = stageH + top, yBot = -bottom; // world y of the canvas's top and bottom edges at z = 0
        camera.projectionMatrix.makePerspective((0 - cx) * k, (viewW - cx) * k, (yTop - eyeY) * k, (yBot - eyeY) * k, n, f);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        let maxW = 40, lampBack = null;
        const seen = new Set();
        for (const it of items) {
          seen.add(it.id);
          const sig = [it.h, it.w, it.d, it.hard, it.spineShape, it.glossy, it.color, it.spineUrl, it.coverUrl, it.coverSpine, it.wrapUrl, it.wrap ? it.wrap.join() : "", it.edges ? JSON.stringify(it.edges) : "", it.title, it.ink, it.design ? JSON.stringify(it.design) : ""].join("|");
          let rec = books.get(it.id);
          if (!rec || rec.sig !== sig) {
            // v603 (osamu: "that shadow when I pick a book up is still there"): a rebuilt book left its old contact shadow behind in
            // the scene, a soft dark footprint on the floor that nothing moved or hid again, so it showed in the empty place once the
            // book was taken out. The rebuilt book now keeps the same contact shadow
            const soft = rec ? rec.soft : null;
            if (rec) { scene.remove(rec.outer); disposeBook(rec.node); }
            const node = buildBook({ ...it, onTex: () => { frameDirty = true; inst.render(); } });
            const outer = new THREE.Group(); outer.matrixAutoUpdate = false; outer.add(node); scene.add(outer);
            rec = { node, outer, sig, id: it.id, soft }; books.set(it.id, rec);
          }
          maxW = Math.max(maxW, it.w);
          rec.outer.visible = it.visible;
          if (!it.visible) continue;
          const [a, b, c, d2, e, f2] = it.A, ox = it.ox, oy = it.oy, h = it.h;
          const X0 = -a * ox + c * (h - oy) + e + ox, Y0 = h - oy - (-b * ox + d2 * (h - oy) + f2);
          rec.outer.matrix.set(a, -c, 0, X0 + (it.dx || 0), -b, d2, 0, Y0 + (it.dy || 0), 0, 0, 1, 0, 0, 0, 0, 1); // v548: it.dx = a book being moved along the row, or one sliding aside; v597: it.dy = a lying book moved up or down a pile
          rec.outer.matrixWorldNeedsUpdate = true;
          const turn = 1 - it.open, q = (turn * Math.PI) / 2;
          rec.node.rotation.set(0, -it.open * Math.PI / 2, 0);
          rec.node.position.set(it.base / 2, 0, -(it.w / 2 * Math.sin(q) + it.d / 2 * Math.cos(q)) - (it.rec || 0) * H * 0.03 * turn);
          // where the book is, flat on the screen: the box its four corners make, for the contact shadow and the wall halo
          { const xs = [], ys = [];
            for (const [px, pu] of [[0, 0], [it.base, 0], [0, h], [it.base, h]]) { xs.push(a * px - c * pu + X0); ys.push(-b * px + d2 * pu + Y0); }
            const lean = Math.abs(b) > 0.02 && Math.abs(b) < 0.98;
            rec.box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lean, foot: xs[ys.indexOf(Math.min(...ys))],
              depth: it.w * Math.sin(q) + it.d * Math.cos(q), zc: rec.node.position.z, lying: Math.abs(b) >= 0.98 }; }
          // v469 (osamu): a tapped book is taken out of the row: it slides straight out towards you, then rises and turns its
          // cover to you, floating a little in front of the shelf in the middle of the screen, while the row closes up behind it
          rec.lift = it.lift || 0;
          // v595 (osamu's video: "a shadow left behind whenever a book is lifted"): the book held up in front of the shelf threw its
          // real shadow back onto the shelf floor, a dark slanted patch beside the row where no book stands. Like the contact
          // shadow, the cast shadow now goes as soon as the book leaves the floor and comes back when it lands again
          // v604 (osamu: shadows popping on and off looked choppy): both shadows now fade with the lift instead of switching. The
          // tight contact shadow at its foot goes over the first bit of the rise, the light's real shadow over the first 40%,
          // and they come back the same way as the book is set down
          const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
          shadowFade(rec.node, 1 - sm(0, 0.4, rec.lift));
          rec.ctFade = 1 - sm(0, 0.16, rec.lift);
          if (rec.lift > 0.001) {
            rec.node.updateMatrix();
            const rowW = new THREE.Matrix4().multiplyMatrices(rec.outer.matrix, rec.node.matrix), p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), s0 = new THREE.Vector3();
            rowW.decompose(p0, q0, s0); p0.x += it.gapDx || 0; // (it.dx is already in the row matrix)
            // where it floats: a short way out past the shelf's front edge, its foot held just above the floor line on screen
            const yaw = LIFT_YAW, zT = H * 0.2, zFoot = zT + (it.w / 2) * Math.sin(yaw) + (it.d / 2) * Math.cos(yaw), want = H * 0.08;
            const yT = eyeY - (eyeY - want) * (Dc - zFoot) / Dc;
            rec.liftFrom = { p: p0, q: q0, pile: !!it.pile, bearer: !!it.bearer, held: !!it.held, ride: it.ride || 0, clear: (rec.box ? rec.box.depth : it.w) + H * 0.05 };
            // held at exactly its size on the shelf (osamu): nearer to you, the perspective growth taken back out
            rec.liftTo = { x: viewW / 2, y: Math.max(H * 0.04, yT), z: zT, H, s: (Dc - zT) / Dc };
            applyLift(rec, performance.now());
            if (rec.ctFade <= 0.001) rec.box = null; // no contact shadow at its foot once it is off the floor
          } else { rec.liftFrom = null; rec.spinC = null; rec.lbox = null; }
          const cover = rec.node.userData.cover;
          // v426 (osamu: a leaning book showed a bare black side, "like there isn't a cover"): the front cover always shows, as on a real book
          if (cover) cover.visible = true;
        }
        let liftBox = null;
        { let best = null; for (const rec of books.values()) if (rec.outer.visible && rec.liftFrom && rec.lift > 0.55 && (!best || rec.lift > best.lift)) best = rec;
          if (best) {
            camera.updateMatrixWorld(); best.outer.updateMatrixWorld(true);
            const bb = new THREE.Box3().setFromObject(best.node), v = new THREE.Vector3();
            let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
            for (let k = 0; k < 8; k++) {
              v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).project(camera);
              const sx = ((v.x + 1) / 2) * W, sy = ((1 - v.y) / 2) * Hc - top;
              x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
            }
            liftBox = { id: [...books.entries()].find((e) => e[1] === best)[0], x0, x1, y0, y1 };
          }
        }
        if ([...books.values()].some((r) => r.liftFrom && r.lift > 0.5)) liftTick();
        // objects: an unseen cut-out of each one's silhouette, standing a little back from the front of the shelf. Only the light
        // sees it, so it throws the object's real shadow onto the floor and the wall alongside the books'
        { const live = new Set();
          for (const ob of geom.objs || []) {
            live.add(ob.id);
            let rec = objs.get(ob.id);
            if (!rec || rec.img !== ob.img) {
              if (rec) { scene.remove(rec.mesh); if (rec.fs) scene.remove(rec.fs); if (rec.lt) { scene.remove(rec.lt.light, rec.lt.pool); rec.lt.pool.material.dispose(); } if (rec.lip) { scene.remove(rec.lip.group, rec.lip.pool, rec.lip.cable); if (rec.lip.contact) scene.remove(...rec.lip.contact); } if (rec.gift) scene.remove(rec.gift.group); rec.tex.dispose(); rec.depth.dispose(); rec.mesh.geometry.dispose(); }
              const c2 = document.createElement("canvas"); c2.width = Math.max(2, Math.round(ob.w * 2)); c2.height = Math.max(2, Math.round(ob.h * 2)); c2.getContext("2d").drawImage(ob.img, 0, 0, c2.width, c2.height);
              const tex = new THREE.CanvasTexture(c2);
              // three's shadow pass takes the cut-out's picture and alpha test from the object's own material
              const depth = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
              // v306 (osamu: the bag at the back looked like it floats): a picture can hold several things one behind the other,
              // the ones further back standing higher up the picture. So the cut-out is split into thin upright strips, and each
              // strip stands on the shelf floor as far back as its own lowest solid point shows it standing
              const NC = Math.max(8, Math.min(64, Math.round(ob.w / 4))), a = c2.getContext("2d").getImageData(0, 0, c2.width, c2.height).data;
              const foot = []; // per strip: how far up from the picture's bottom its lowest solid point is (0..1)
              for (let k = 0; k < NC; k++) {
                const x0 = Math.floor((k / NC) * c2.width), x1 = Math.max(x0 + 1, Math.floor(((k + 1) / NC) * c2.width));
                let low = -1;
                for (let y = c2.height - 1; y >= 0 && low < 0; y--) for (let x = x0; x < x1; x++) if (a[(y * c2.width + x) * 4 + 3] > 128) { low = y; break; }
                foot.push(low < 0 ? null : (c2.height - 1 - low) / c2.height);
              }
              // empty strips take their neighbour's footing; a strip never stands further back than the lower of its neighbours
              // plus a little, so one stray pixel doesn't tear the shadow
              for (let k = 0; k < NC; k++) if (foot[k] == null) { let d = 1; while (d < NC && foot[k - d] == null && foot[k + d] == null) d++; foot[k] = foot[k - d] ?? foot[k + d] ?? 0; }
              const pos = new Float32Array(NC * 4 * 3), uv = new Float32Array(NC * 4 * 2), idx = [];
              for (let k = 0; k < NC; k++) {
                const u0 = Math.max(0, (k - 0.6) / NC), u1 = Math.min(1, (k + 1.6) / NC), v0 = foot[k]; // strips overlap so no light slips between them
                uv.set([u0, v0, u1, v0, u0, 1, u1, 1], k * 8);
                const q = k * 4; idx.push(q, q + 1, q + 3, q, q + 3, q + 2);
              }
              const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
              const mesh = new THREE.Mesh(geo, depth); mesh.castShadow = true; mesh.frustumCulled = false;
              scene.add(mesh); rec = { mesh, tex, depth, img: ob.img, foot, NC }; objs.set(ob.id, rec);
            }
            rec.mesh.visible = ob.visible !== false;
            // v322: the gift box picture keeps only its own soft footprint shadow (drawn with the picture); the light's long cast
            // shadow fell to the right as a hard block cut off at the wall (osamu: "the shadows are not right at all")
            rec.mesh.castShadow = !softFoot(ob.kind);
            { // place each strip: its foot on the floor where the floor shows at that height on screen, scaled for being further back
              const P = rec.mesh.geometry.attributes.position, onPile = ob.y > 1, zs = [];
              for (let k = 0; k < rec.NC; k++) {
                const sB = onPile ? 0 : rec.foot[k] * ob.h; // screen px above the floor's front line
                const z = onPile ? -1 : Math.max(zw + 2, Math.min(-1, (sB * Dc) / (sB - eyeY))), sc = (Dc - z) / Dc;
                const yb = onPile ? ob.y : 0, yt = yb + (ob.h - sB) * sc, xa = ob.x + Math.max(0, (k - 0.6) / rec.NC) * ob.w, xb = ob.x + Math.min(1, (k + 1.6) / rec.NC) * ob.w;
                const X = (x) => cx + (x - cx) * sc;
                P.array.set([X(xa), yb, z, X(xb), yb, z, X(xa), yt, z, X(xb), yt, z], k * 12); zs.push(onPile ? null : z);
              }
              P.needsUpdate = true; rec.mesh.geometry.computeBoundingSphere();
              if (softFoot(ob.kind) && !OWN_FOOT.has(ob.kind)) floorShadow(rec, ob, zs, H, zw);
            }
            // v434 (osamu: the lights didn't look natural): a lamp or candle lights the real 3D shelf. One warm point light where its
            // shade or flames are, just in front of the books so it falls on their spines and the wall, and a soft pool of its colour
            // on the floor under it; candles flicker. It replaces the flat screen glow (hidden in 3D)
            if (ob.light) {
              const LT = ob.light, now = performance.now();
              if (!rec.lt) {
                const light = new THREE.PointLight(LT.color, 0, 0, 2);
                const pool = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ color: LT.color, map: poolTex(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
                pool.rotation.x = -Math.PI / 2; pool.renderOrder = 2; scene.add(light, pool);
                rec.lt = { light, pool, g: { v: LT.on ? 1 : 0, tr: null }, on: LT.on, seed: Math.random() * 100 };
              }
              const R = rec.lt, pts = LT.pts, sc = (Dc - 2) / Dc;
              const ux = pts.reduce((a, p) => a + p[0], 0) / pts.length, uy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
              const x = ob.x + (ux / LT.vw) * ob.w, y = ob.y + ((200 - uy) / 200) * ob.h;
              R.light.position.set(cx + (x - cx) * sc, y * sc, 2);
              R.max = LT.power * (H / 100) ** 2; R.light.distance = H * (LT.reach || 1.7); R.flick = !!LT.flick; R.poolMax = LT.pool == null ? 0.5 : LT.pool;
              R.pool.scale.set(H * (LT.poolW || 1.6), (F - zw) * 1.2, 1); R.pool.position.set(cx + (x - cx) * sc, 0.4, (F + zw) / 2);
              R.light.visible = R.pool.visible = ob.visible !== false;
              const on = !!LT.on && ob.visible !== false;
              if (on !== R.on) { R.on = on; R.g.tr = { from: R.g.v, to: on ? 1 : 0, t0: now + (on && !R.flick ? 120 : 0), dur: on ? (R.flick ? 450 : 750) : 450, fn: EASE }; }
              applyLt(R, now); if (R.g.tr || (R.flick && R.g.v > 0.01)) lampTick();
            }
            // v322: osamu went back to a picture for the gift boxes (a Gemini render that looks 3D), so the hand-built model is off;
            // the picture casts its shadow through the hidden strips like the bags. buildGiftBoxes stays in case it comes back
            if (GIFT_3D && ob.kind === "giftBoxes") {
              if (!rec.gift) { rec.gift = buildGiftBoxes(() => { if (!dead) { frameDirty = true; inst.render(); } }); scene.add(rec.gift.group); }
              const G = rec.gift, k = ob.w / GIFT_VW, room = -zw - 2;
              rec.mesh.visible = false; // the model casts its own shadow
              G.group.visible = ob.visible !== false;
              // keep it inside the shelf: if the hatboxes are deeper than the space in front of the wall, press them flatter front to back
              G.group.scale.set(k, k, Math.min(k, room / G.depth)); G.group.position.set(ob.x, ob.y, -1);
            }
            if (ob.hasLamp) {
              if (!rec.lip) { rec.lip = buildLipstick(); scene.add(rec.lip.group); }
              // v429 (osamu: "move it a bit back"): the lamp stands further back than the books' fronts. The painting is drawn
              // smaller and higher as perspective would (app.js applies lampBack), and the hidden 3D lamp that casts its shadow and
              // carries its light stands at that same depth, under the painting
              const L = rec.lip, sA = ob.lampS || 1, k = ob.w / (LIP_VW * sA), on = !!ob.lamp && ob.visible !== false, now = performance.now();
              const z0 = -LIP_BASE_R * k - 1, z1 = z0 - LIP_BASE_R * k * LIP_BACK;
              lampBack = { s: (Dc - z0) / (Dc - z1), cx, eyeY };
              const zc = sA < 0.9999 ? z1 : z0, sxs = ob.x + LIP_CX * k * sA;
              const lxw = cx + (sxs - cx) / sA, lyw = eyeY + (ob.y - eyeY) / sA;
              if (LIP_3D) rec.mesh.visible = false; // the model casts its own shadow
              L.group.visible = ob.visible !== false;
              L.group.scale.setScalar(k); L.group.position.set(lxw, lyw, zc);
              // v429 (osamu: more realistic shadows): a soft dark contact right round the base, where it meets the shelf, as the
              // books have; the real cast shadow from the room light runs back from it
              if (!L.contact) {
                L.contact = [new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ color: tint, map: softTex(0.34), transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false })),
                  new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ color: tint, map: softTex(0.5), transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }))];
                L.contact.forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 1; scene.add(m); });
              }
              { const Rb = LIP_BASE_R * k, [c1, c2] = L.contact;
                c1.scale.set(Rb * 2.45, Rb * 2.3, 1); c1.position.set(lxw + Rb * 0.08, 0.32, zc + Rb * 0.12);
                c2.scale.set(Rb * 3.6, Rb * 3.1, 1); c2.position.set(lxw + Rb * 0.45, 0.31, zc - Rb * 0.25); // the soft spread leans away from the light
                c1.visible = c2.visible = L.group.visible; }
              if (LIP_HYBRID && !LIP_3D) {
                // the 3D rim and bullet must land exactly on the painted case: the painting is flat on the screen, the model stands a
                // little back, so place and size it so its rim's centre projects onto the painted rim's centre
                const zc = -LIP_BASE_R * k - 1, mg = Dc / (Dc - zc), sx = ob.x + LIP_CX * k, sy = ob.y + LIP_RIM_S * k, k2 = k / mg;
                L.group.scale.setScalar(k2); L.group.position.set(cx + (sx - cx) / mg, eyeY + (sy - eyeY) / mg - 154 * k2, zc);
              }
              if (!L.pool.parent) scene.add(L.pool, L.cable);
              const lx = lxw, lz = zc, Rb = LIP_BASE_R * k;
              L.lightMax = 26000 * (H / 100) ** 2; L.light.distance = H * 1.8;
              L.pool.scale.set(H * 2.2, (F - zw) * 1.3, 1); L.pool.position.set(lx, 0.4, (F + zw) / 2);
              // v311: the lamp's cable (osamu): out of the back of the base, along the shelf floor to the back, and down behind it
              const ck = [lx, lz, zw, k, ob.y].map((v) => v.toFixed(1)).join();
              if (L.cableKey !== ck) {
                L.cableKey = ck; const r = Math.max(1.1, 2.2 * k), y0 = ob.y + r, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
                const pts = [V3(lx + Rb * 0.35, y0 + 2 * k, lz - Rb * 0.7), V3(lx + Rb * 0.6, y0, lz - Rb * 1.15), V3(lx + Rb * 0.95, r, lz - Rb * 1.6),
                  V3(lx + Rb * 1.25, r, (lz - Rb * 1.6 + zw) / 2), V3(lx + Rb * 1.4, r, zw + r * 2.5), V3(lx + Rb * 1.45, r * 0.4, zw + r * 0.3),
                  V3(lx + Rb * 1.45, -r * 3, zw - r * 0.6), V3(lx + Rb * 1.45, -H * 0.6, zw - r * 0.9)];
                L.cable.geometry.dispose(); L.cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 90, r, 10, false);
              }
              L.cable.visible = L.group.visible;
              if (L.on === undefined) { L.on = on; L.rise.v = L.glow.v = on ? 1 : 0; }
              else if (on !== L.on) {
                L.on = on;
                L.rise.tr = { from: L.rise.v, to: on ? 1 : 0, t0: now, dur: on ? 2300 : 1500, fn: on ? UP : DOWN };
                L.glow.tr = { from: L.glow.v, to: on ? 1 : 0, t0: now + (on ? 1700 : 0), dur: on ? 1100 : 600, fn: EASE };
              }
              applyLip(rec, now); if (L.rise.tr || L.glow.tr || L.glow.v > 0.01) lampTick();
            }
          }
          for (const [id, rec] of objs) if (!live.has(id)) { scene.remove(rec.mesh); if (rec.fs) scene.remove(rec.fs); if (rec.lt) { scene.remove(rec.lt.light, rec.lt.pool); rec.lt.pool.material.dispose(); } if (rec.lip) { scene.remove(rec.lip.group, rec.lip.pool, rec.lip.cable); if (rec.lip.contact) scene.remove(...rec.lip.contact); } if (rec.gift) scene.remove(rec.gift.group); rec.tex.dispose(); rec.depth.dispose(); rec.mesh.geometry.dispose(); objs.delete(id); } }
        for (const [id, rec] of books) if (!seen.has(id)) { scene.remove(rec.outer); disposeBook(rec.node); if (rec.soft) { rec.soft.forEach((m) => scene.remove(m)); rec.soft[0].material.dispose(); } books.delete(id); }
        // shadow catchers: the shelf floor and the wall just behind the deepest book
        { const x0 = -400, x1 = viewW + 400, yt = stageH + top + 400, P = roomGeo.attributes.position;
          // 0,1: floor front edge; 3,2: the corner; 4,5: top of the wall
          [[x0, 0, F], [x1, 0, F], [x1, 0, zw], [x0, 0, zw], [x1, yt, zw], [x0, yt, zw]].forEach((v, k) => P.setXYZ(k, ...v));
          P.needsUpdate = true; roomGeo.computeBoundingSphere(); }
        wall.scale.set(viewW + 800, stageH + top + 400, 1); wall.position.set(viewW / 2, (stageH + top + 400) / 2, zw);
        // soft grounding the single light can't give: a dark contact shadow on the floor right round each book's foot, and a
        // soft halo on the wall close round its silhouette (osamu's white-shelf reference), a little to the right
        for (const rec of books.values()) {
          if (!rec.soft) { rec.soft = [new THREE.Mesh(unitPlane, contactMat.clone()), new THREE.Mesh(unitPlane, haloMat)]; rec.soft[0].renderOrder = 1; rec.soft[1].renderOrder = 1; scene.add(...rec.soft); }
          const [ct, hl] = rec.soft, bx = rec.box, vis = rec.outer.visible && bx;
          ct.visible = !!vis; hl.visible = false; // the real light now draws the wall shadow
          if (!vis) continue;
          const wx = bx.x1 - bx.x0, blur = H * 0.05;
          if (bx.y0 < 4) {
            const cw = bx.lean ? Math.max(8, wx * 0.35) : wx, cx = bx.lean ? bx.foot : (bx.x0 + bx.x1) / 2;
            const dz = bx.lying ? Math.max(8, bx.depth) : bx.depth;
            ct.visible = true; ct.rotation.set(-Math.PI / 2, 0, 0); ct.material.opacity = contactMat.opacity * (rec.ctFade == null ? 1 : rec.ctFade);
            ct.scale.set(cw + blur * 0.7, dz + blur * 0.7, 1); ct.position.set(cx, 0.3, bx.lying ? -dz / 2 : bx.zc); // a tight dark contact right round the foot
          } else ct.visible = false;
          hl.scale.set(wx + blur * 2.4, bx.y1 - bx.y0 + blur * 2.4, 1);
          hl.position.set((bx.x0 + bx.x1) / 2 + H * 0.025, (bx.y0 + bx.y1) / 2 - blur * 0.2, zw + 0.5);
        }
        // the light: from the front and upper left
        key.position.set(viewW / 2 - H * 1.6, H * 3.6, H * 4.1); key.target.position.set(viewW / 2, 0, zw / 2); key.target.updateMatrixWorld();
        const sc = key.shadow.camera, span = viewW / 2 + H * 1.2;
        sc.left = -span; sc.right = span; sc.top = H * 2.2; sc.bottom = -H * 2.2; sc.near = 10; sc.far = H * 12; sc.updateProjectionMatrix();
        frameDirty = true;
        inst.render();
        // where an object's shadow lands on the wall, flat on the screen: the same light, from the shelf front to the wall
        const L = new THREE.Vector3(-1.6, 3.6, 4.1), g = -zw, sc2 = Dc / (Dc + g);
        return { below, depth, shX: ((-L.x / L.z) * g) * sc2, shY: ((L.y / L.z) * g) * sc2, lampBack, liftBox };
      },
      render() {
        if (dead || !frameDirty || !W || !onScreen) return;
        const renderer = shared();
        if (renderer.getContext().isContextLost()) return;
        frameDirty = false;
        swapMaps();
        // v424: the shared drawing buffer used to be resized to each shelf in turn on every frame (a new GPU buffer each time,
        // stutters and dropped frames on phones). It now only grows, and each shelf draws into its lower left corner
        if (W > bufW || Hc > bufH) { bufW = Math.max(bufW, W); bufH = Math.max(bufH, Hc); renderer.setSize(bufW, bufH, false); }
        renderer.setViewport(0, 0, W, Hc);
        renderer.shadowMap.autoUpdate = !skipShadows; renderer.shadowMap.needsUpdate = !skipShadows;
        renderer.render(scene, camera);
        renderer.shadowMap.autoUpdate = true;
        const rp = renderer.getPixelRatio(), src = renderer.domElement;
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(src, 0, src.height - Math.round(Hc * rp), Math.round(W * rp), Math.round(Hc * rp), 0, 0, cv.width, cv.height);
      },
      // the page was rebuilt: the same shelf's scene moves into the new shelf, keeping its picture, textures and shadows
      adopt(stage2) { stage2.prepend(cv); onScreen = true; io.observe(cv); frameDirty = true; },
      redraw() { frameDirty = true; inst.render(); },
      key: opts.key, tint,
      dispose() {
        if (dead) return; dead = true; live.delete(inst);
        for (const rec of books.values()) disposeBook(rec.node);
        io.disconnect();
        scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); });
        cv.remove();
      },
      canvas: cv,
    };
    live.add(inst);
    return inst;
  }
  // fades a book's real shadow from the light: k = 1 full, 0 none. In between its parts cast through a depth material that
  // drops a share k of its points in a fine scattered pattern, which the soft shadow filter blends into an even lighter shadow
  function shadowFade(node, k) {
    const ud = node.userData;
    if (!ud.casters) { const list = []; node.traverse((m) => { if (m.isMesh && m.castShadow) list.push(m); }); ud.casters = list; }
    if (ud.fadeK === k) return; ud.fadeK = k;
    const on = k > 0.001, part = on && k < 0.999;
    if (part && !ud.fadeMat) {
      // an ordered 4x4 pattern in cells of 2x2 shadow-map texels: the soft filter (6x6 samples, 2 texels apart) then sees every
      // threshold of it and averages it to an even grey, where a random hash showed as grain on the floor
      const u = { value: 1 }, m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      m.onBeforeCompile = (sh) => { sh.uniforms.uFade = u;
        sh.fragmentShader = "uniform float uFade;\nfloat bayer4(vec2 p) { vec2 q = mod(floor(p), 4.0); float a = mod(q.x, 2.0), b = mod(q.y, 2.0), c = floor(q.x / 2.0), d = floor(q.y / 2.0);\n  float m2 = 2.0 * a + 3.0 * b - 4.0 * a * b; float m4 = 2.0 * c + 3.0 * d - 4.0 * c * d; return (4.0 * m2 + m4 + 0.5) / 16.0; }\n"
          + sh.fragmentShader.replace("#include <alphatest_fragment>", "if (bayer4(gl_FragCoord.xy * 0.5) > uFade) discard;\n#include <alphatest_fragment>"); };
      m.customProgramCacheKey = () => "bookFade";
      ud.fadeMat = m; ud.fadeU = u;
    }
    if (part) ud.fadeU.value = k;
    ud.casters.forEach((m) => { m.castShadow = on; m.customDepthMaterial = part ? ud.fadeMat : undefined; });
  }
  function disposeBook(node) {
    if (node.userData.fadeMat) node.userData.fadeMat.dispose();
    (node.userData.geos || []).forEach((g) => g.dispose());
    if (node.userData.geos_extra) node.userData.geos_extra.dispose();
    (node.userData.mats || []).forEach((m) => { if (m.userData && m.userData.plain) m.userData.plain.dispose(); });
    (node.userData.mats || []).forEach((m) => { if (m.map && !texCache.has(m.map.image && m.map.image.src) && m.map !== clothTex) m.map.dispose(); m.dispose(); });
  }


  // ---------- v427: the book on its own page (osamu: the info page still showed the old flat book) ----------
  // the same 3D book as on the shelf, front cover towards you, turned a little so the spine shows on the left
  function hero(box, o, turn0, spineView) {
    const renderer = shared();
    // spineView: only the spine faces you (the spine designer's narrow preview), so the picture is only as wide as the spine
    const pad = Math.round(o.h * 0.06), cssW = spineView ? Math.round(o.d * 1.35 + pad) : Math.round(o.w + o.d * 0.6 + pad * 2), cssH = Math.round(o.h + pad * 2);
    const pr = Math.min(3, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas"); cv.className = "b3dHero"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(cssW * pr); cv.height = Math.round(cssH * pr);
    cv.style.cssText = `display:block;width:${cssW}px;height:${cssH}px`;
    const ctx = cv.getContext("2d");
    box.append(cv);
    const scene = new THREE.Scene();
    const fov = 18, dist = cssH / 2 / Math.tan((fov * Math.PI) / 360);
    const camera = new THREE.PerspectiveCamera(fov, cssW / cssH, 10, dist * 3);
    camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0);
    const key = new THREE.DirectionalLight("#fff4e6", 1.8); key.position.set(-0.6, 0.8, 1).multiplyScalar(400); scene.add(key);
    scene.add(new THREE.HemisphereLight("#fffaf2", "#8f8577", 1.25));
    let dead = false, raf = 0;
    const draw = () => {
      raf = 0; if (dead) return;
      const r = shared(); if (r.getContext().isContextLost()) return;
      for (const m of [node.userData.cover && node.userData.cover.material, node.userData.spine, node.userData.back]) {
        if (!m || !m.userData) continue;
        const want = m.userData.ct && m.userData.ct.userData.ok ? m.userData.ct : m.userData.plain;
        if (want && m.map !== want) { m.map = want; m.needsUpdate = true; }
      }
      if (cssW > bufW || cssH > bufH) { bufW = Math.max(bufW, cssW); bufH = Math.max(bufH, cssH); r.setSize(bufW, bufH, false); }
      r.setViewport(0, 0, cssW, cssH);
      r.render(scene, camera);
      const rp = r.getPixelRatio(), src = r.domElement;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(src, 0, src.height - Math.round(cssH * rp), Math.round(cssW * rp), Math.round(cssH * rp), 0, 0, cv.width, cv.height);
    };
    const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
    const node = buildBook({ ...o, onTex: ask });
    node.userData.cover.visible = true;
    const pivot = new THREE.Group(); pivot.add(node); node.position.set(0, -o.h / 2, 0); scene.add(pivot);
    let turn = turn0 || 0;
    // v550 (osamu: show the sprayed edges straight on, a cover board on each side): spineView "edge" looks square at the
    // fore-edge, with the book centred on the camera so both boards show equally
    const place = () => {
      if (spineView === "edge") {
        pivot.rotation.y = Math.PI; pivot.position.set(0, 0, 0); pivot.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(node), c = bb.getCenter(new THREE.Vector3());
        pivot.position.x = -c.x; pivot.position.z = -c.z; return;
      }
      pivot.rotation.y = -(Math.PI / 2) * (1 - turn * 1.25); pivot.position.x = o.d * 0.25 * (1 - turn);
    };
    place(); draw(); // drawn at once, so the page never shows an empty frame
    const inst = {
      canvas: cv, get dead() { return dead; },
      setTurn(v) { turn = v; place(); ask(); },
      redraw: ask,
      dispose() { if (dead) return; dead = true; live.delete(inst); cancelAnimationFrame(raf); disposeBook(node); cv.remove(); },
    };
    live.add(inst); // so a lost 3D context redraws it, and it is cleared away once its page is closed
    return inst;
  }

  let sweepT = 0;
  window.Books3D = {
    spin: SPIN,
    ready: () => !!THREE,
    failed: false,
    whenReady(f) { if (THREE) f(); else waiting.push(f); },
    // v424: when the page is rebuilt, a shelf takes back its own 3D scene instead of building a new one (a new one showed the
    // flat books for a moment, reloaded every texture and redrew the shadows from nothing)
    create(stage, opts = {}) {
      if (opts.key) for (const s of live) if (s.key === opts.key && !s.canvas.isConnected && s.tint === (opts.tint || "#000000")) { s.adopt(stage); return s; }
      return create(stage, opts);
    },
    // shelves that were not taken back are dropped a little later, so phones don't run out of memory
    hero(box, o, turn, spineView) { return hero(box, o, turn, spineView); },
    sweep() { clearTimeout(sweepT); sweepT = setTimeout(() => { for (const s of [...live]) if (!s.canvas.isConnected) s.dispose(); }, 1200); },
  };
})();
