/* Shelf: read your own EPUBs inside the app.
   Files are kept in this browser (IndexedDB), never uploaded anywhere. epub.js does the page layout. */
(() => {
  const { h, esc, toast, byId, save, render } = window.Shelf;

  // ------------------------------------------------------------------ storage
  const dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open("shelf-files", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("epubs"); r.result.createObjectStore("locs"); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  async function idb(store, mode, fn) {
    const d = await dbp;
    return new Promise((resolve, reject) => {
      const tx = d.transaction(store, mode); const req = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(req ? req.result : undefined);
      tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
    });
  }
  const getFile = (id) => idb("epubs", "readonly", (s) => s.get(id));
  async function storeFile(id, file) {
    const data = await file.arrayBuffer();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await idb("epubs", "readwrite", (s) => s.put({ data, name: file.name, size: file.size, added: Date.now() }, id));
    await idb("locs", "readwrite", (s) => s.delete(id));
    const b = byId(id);
    if (b) { b.hasEpub = true; b.epubName = file.name; b.readCfi = null; b.readPct = 0; save(); render(); }
  }
  async function removeFile(id) {
    await idb("epubs", "readwrite", (s) => s.delete(id));
    await idb("locs", "readwrite", (s) => s.delete(id));
    const b = byId(id);
    if (b) { b.hasEpub = false; b.epubName = null; save(); render(); }
  }

  // epub.js + JSZip live in /lib and load only when needed
  let libs = null;
  const loadScript = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the reader")); document.head.append(s); });
  const loadLibs = () => (libs = libs || loadScript("lib/jszip.min.js?v=1").then(() => loadScript("lib/epub.min.js?v=1")));

  /** Read title, author and cover from an EPUB so it can become a book on the shelf. */
  async function importEpub(file) {
    await loadLibs();
    const book = window.ePub(await file.arrayBuffer());
    await book.ready;
    const meta = await book.loaded.metadata;
    let cover = null;
    try {
      const url = await book.coverUrl();
      if (url) cover = await shrink(url);
    } catch (e) { /* no cover */ }
    book.destroy();
    return { title: (meta.title || file.name.replace(/\.epub$/i, "")).trim(), author: (meta.creator || "").trim(), coverUrl: cover };
  }
  function shrink(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 520 / img.naturalWidth);
        const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  // ------------------------------------------------------------------ the reading room
  const THEMES = {
    paper: { bg: "#f6f1e7", fg: "#2b2620", label: "Paper" },
    white: { bg: "#ffffff", fg: "#1d1d1f", label: "White" },
    sepia: { bg: "#efe0c2", fg: "#4a3a24", label: "Sepia" },
    dusk: { bg: "#23232a", fg: "#d8d4cb", label: "Dusk" },
    night: { bg: "#000000", fg: "#b9b5ad", label: "Night" },
  };
  const FAMILIES = {
    book: { label: "Book's own", css: null },
    // Play Books' own reading face, shipped with the app (fonts/), so it looks the same on every phone
    serif: { label: "Literata", css: "Literata, Georgia, serif" },
    sans: { label: "Sans", css: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  };
  const PREF = "shelf.reader.v1";
  let pref = { theme: "look", size: 105, family: "book", spacing: 1.5, hyph: true };
  try { pref = { ...pref, ...(JSON.parse(localStorage.getItem(PREF)) || {}) }; } catch (e) { /* defaults */ }
  const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) { /* ignore */ } };

  // ------------------------------------------------------------------ typesetting, the Play Books way
  // Literata (Play Books' reading font) is used whenever a book doesn't bring its own font; text is set with
  // proper kerning, ligatures and hyphenation so justified lines don't open up big gaps between words.
  const FONT_URL = (f) => new URL("fonts/literata-" + f + ".woff2", location.href).href;
  const LIT_LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
  const LIT_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
  const LITERATA = [["400", "normal"], ["400", "italic"], ["700", "normal"], ["700", "italic"]].map(([w, st]) => [["latin", LIT_LATIN], ["latin-ext", LIT_EXT]].map(([set, range]) =>
    `@font-face{font-family:Literata;font-style:${st};font-weight:${w};font-display:block;src:url("${FONT_URL(set + "-" + w + "-" + st)}") format("woff2");unicode-range:${range}}`).join("")).join("");
  const TYPE_CSS = `${LITERATA}
    html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
    body{text-rendering:optimizeLegibility;font-kerning:normal;font-variant-ligatures:common-ligatures;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
    html.shelf-nofont body, html.shelf-nofont body :not(code):not(pre):not(tt):not(kbd):not(samp){font-family:Literata,Georgia,serif}
    html.shelf-hyph p, html.shelf-hyph li, html.shelf-hyph blockquote, html.shelf-hyph dd{-webkit-hyphens:auto;hyphens:auto;hyphenate-limit-chars:6 3 3}
    p, li, blockquote, dd{orphans:2;widows:2}
    img, svg{max-height:96vh;object-fit:contain}`;
  /** Readies one chapter's page: our type sheet, a language for hyphenation, and Literata if the book has no font of its own. */
  function typeset(doc, lang) {
    const root = doc.documentElement;
    if (!root.getAttribute("lang") && !root.getAttribute("xml:lang")) root.setAttribute("lang", lang || "en");
    let own = false;
    for (const sh of doc.styleSheets) { try { if ([...sh.cssRules].some((r) => r.type === CSSRule.FONT_FACE_RULE)) own = true; } catch (e) { /* cross-origin */ } }
    root.classList.toggle("shelf-nofont", !own);
    root.classList.toggle("shelf-hyph", pref.hyph !== false);
    if (!doc.getElementById("shelf-type")) {
      const st = doc.createElement("style"); st.id = "shelf-type"; st.textContent = TYPE_CSS;
      (doc.head || root).prepend(st); // first, so the book's own rules still win where they say something
    }
  }

  const room = h(`<div class="reader" hidden role="dialog" aria-label="Reader">
    <header class="rdTop"><button class="rdBtn" data-a="close" aria-label="Close the book">✕</button><div class="rdTitle"></div>
      <button class="rdBtn rdMusicBtn" data-a="music" aria-label="Music"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></button><button class="rdBtn rdPenBtn" data-a="pen" aria-label="Highlighter"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="m14.5 4.5 5 5-8.5 8.5H6v-5z"/><path d="M6 13l5 5"/><path d="M3.5 21h7" class="rdPenInk"/></svg></button><button class="rdBtn rdMarkBtn" data-a="bookmark" aria-label="Bookmark this page"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg></button><button class="rdBtn" data-a="toc" aria-label="Chapters, bookmarks and highlights">☰</button><button class="rdBtn" data-a="aa" aria-label="Text settings">Aa</button></header>
    <div class="rdView"></div>
    <footer class="rdBottom"><input type="range" class="rdScrub" min="0" max="100" step="0.1" value="0" aria-label="Jump to a place in the book" disabled><div class="rdInfo"><span class="rdChapter"></span><span class="rdPct">…</span></div></footer>
    <div class="rdPens" hidden></div>
    <div class="rdRibbon" hidden></div>
    <div class="rdFolio" aria-hidden="true"><span class="rdFolioPage"></span><span class="rdFolioPct"></span></div>
    <div class="rdPanel" data-p="aa" hidden></div>
    <div class="rdPanel rdTocPanel" data-p="toc" hidden></div>
    <div class="rdPanel rdMusic" data-p="music" hidden></div>
    <div class="rdLoading">Opening…</div>
  </div>`);
  document.body.append(room);

  let cur = null; // { id, book, rendition }
  const view = room.querySelector(".rdView");
  // the bookmark lives on the page itself, so it shrinks, grows and turns with the page
  view.append(room.querySelector(".rdRibbon"));
  // the page number line sits on the page too (Play Books keeps it there while you read), so it turns with the page
  const folioEl = room.querySelector(".rdFolio"); view.append(folioEl);
  function folio(loc) {
    const book = cur && cur.book;
    if (!book || !loc || !loc.start) { folioEl.children[0].textContent = folioEl.children[1].textContent = ""; return; }
    const pl = book.pageList, n = book.locations && book.locations.length();
    let pg = "";
    if (pl && pl.pages && pl.pages.length && loc.start.page) pg = `Page ${loc.start.page} of ${pl.lastPage || pl.totalPages || pl.pages.length}`;
    else if (n && loc.start.location != null) pg = `Page ${Math.min(n, loc.start.location + 1)} of ${n}`;
    folioEl.children[0].textContent = pg;
    folioEl.children[1].textContent = n ? Math.round((book.locations.percentageFromCfi(loc.start.cfi) || 0) * 100) + "%" : "";
  }
  const panels = room.querySelectorAll(".rdPanel");
  const showPanel = (name) => panels.forEach((p) => (p.hidden = p.dataset.p !== name || !p.hidden));
  const hidePanels = () => panels.forEach((p) => (p.hidden = true));
  // reading is full screen; a tap in the middle shrinks the page into a card and brings the bars in
  const toggleChrome = () => room.classList.toggle("bare");
  /** Straight back to the full-screen page, without the shrink animation (for a page turn that starts from the card). */
  const snapFull = () => { room.classList.add("rdSnap", "bare"); void view.offsetWidth; requestAnimationFrame(() => room.classList.remove("rdSnap")); };

  // each look has its own page colours; they're used unless you picked others while on that look
  const currentLook = () => (window.Shelf.lookKey ? window.Shelf.lookKey() : "") || "minimal";
  const lookPage = () => { const P = (window.Decor && window.Decor.READER_PAGES) || {}; return P[currentLook()] || THEMES.paper; };
  const usingLook = () => !pref.theme || pref.theme === "look" || pref.chosenFor !== currentLook();
  const pageTheme = () => (usingLook() ? { ...lookPage(), label: "Match look" } : THEMES[pref.theme] || THEMES.paper);
  const isDark = (hex) => { const n = parseInt(String(hex).slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110; };
  function applyLook() {
    const t = pageTheme();
    room.style.setProperty("--rd-bg", t.bg); room.style.setProperty("--rd-fg", t.fg);
    room.dataset.dark = isDark(t.bg) ? "1" : "";
    if (!cur) return;
    const r = cur.rendition;
    const fam = FAMILIES[pref.family] && FAMILIES[pref.family].css;
    // text alignment (Play Books' Default / Left / Justify): "book" keeps whatever the EPUB asks for
    const al = pref.align === "left" || pref.align === "justify" ? pref.align : "";
    const alignCss = al ? { "text-align": al + " !important" } : {};
    r.themes.default({
      html: { background: t.bg + " !important" },
      body: { background: t.bg + " !important", color: t.fg + " !important", "line-height": pref.spacing + " !important", ...(fam ? { "font-family": fam + " !important" } : {}) },
      "p, li, blockquote, span, div": { color: "inherit !important", "line-height": "inherit !important", ...(fam ? { "font-family": "inherit !important" } : {}) },
      "p, li, blockquote, dd": { ...alignCss },
      a: { color: "inherit !important" },
      img: { "max-width": "100% !important" },
    });
    r.themes.fontSize(pref.size + "%");
    cssGen++; // the page pictures for turning need the new styles
    setTimeout(() => { paintAll(); schedulePrime(); }, 350);
  }

  // ------------------------------------------------------------------ music remote
  const musicPanel = room.querySelector('[data-p="music"]');
  const musicBtn = room.querySelector(".rdMusicBtn");
  const ICON = {
    prev: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/></svg>',
  };
  function drawMusic() {
    const M = window.ShelfMusic;
    if (!M || !M.connected()) {
      musicPanel.replaceChildren(h(`<p class="rdHint">Connect Spotify from the Music button on your shelf, then you can control it from here.</p>`));
      return;
    }
    const n = M.now;
    musicPanel.replaceChildren(h(`<div class="rdNow">
      <div class="rdArt">${n.cover ? `<img alt="" src="${esc(n.cover)}" onerror="this.remove()">` : ""}</div>
      <div class="rdSong"><b>${esc(n.title || "Nothing playing")}</b><span>${esc(n.artist || "Pick something from Music on your shelf")}</span></div>
      <div class="rdCtl">
        <button class="rdBtn" data-m="prev" aria-label="Previous song">${ICON.prev}</button>
        <button class="rdBtn rdPlay" data-m="toggle" aria-label="${n.playing ? "Pause" : "Play"}">${n.playing ? ICON.pause : ICON.play}</button>
        <button class="rdBtn" data-m="next" aria-label="Next song">${ICON.next}</button>
      </div></div>`));
  }
  musicPanel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]"); const M = window.ShelfMusic; if (!b || !M) return;
    M[b.dataset.m]();
    if (b.dataset.m === "toggle") { M.now.playing = !M.now.playing; drawMusic(); }
  });
  const syncMusic = () => {
    const M = window.ShelfMusic;
    musicBtn.classList.toggle("on", !!(M && M.now.playing));
    if (!musicPanel.hidden) drawMusic();
  };
  if (window.ShelfMusic) window.ShelfMusic.listen(syncMusic);
  else window.addEventListener("load", () => window.ShelfMusic && window.ShelfMusic.listen(syncMusic));

  function drawAa() {
    const p = room.querySelector('[data-p="aa"]');
    p.replaceChildren(h(`<div class="rdSet">
      <div class="rdRow"><span>Text size</span><button class="rdChip" data-s="-">A−</button><b>${pref.size}%</b><button class="rdChip" data-s="+">A+</button></div>
      <div class="rdRow"><span>Font</span>${Object.entries(FAMILIES).map(([k, f]) => `<button class="rdChip" data-f="${k}" aria-pressed="${pref.family === k}">${f.label}</button>`).join("")}</div>
      <div class="rdRow"><span>Spacing</span>${[1.3, 1.5, 1.8].map((v, i) => `<button class="rdChip" data-l="${v}" aria-pressed="${pref.spacing === v}">${["Tight", "Normal", "Airy"][i]}</button>`).join("")}</div>
      <div class="rdRow"><span>Align</span>${[["book", "Default"], ["left", "Left"], ["justify", "Justify"]].map(([k, l]) => `<button class="rdChip" data-al="${k}" aria-pressed="${(pref.align || "book") === k}">${l}</button>`).join("")}</div>
      <div class="rdRow"><span>Hyphens</span>${[[true, "On"], [false, "Off"]].map(([k, l]) => `<button class="rdChip" data-hy="${k}" aria-pressed="${(pref.hyph !== false) === k}">${l}</button>`).join("")}</div>
      <div class="rdRow rdThemes">${[["look", { ...lookPage(), label: "Match look" }], ...Object.entries(THEMES)].map(([k, t]) => `<button class="rdTheme" data-t="${k}" aria-pressed="${k === "look" ? usingLook() : !usingLook() && pref.theme === k}" style="background:${t.bg};color:${t.fg}">${t.label}</button>`).join("")}</div>
    </div>`));
    p.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { pref.size = Math.max(70, Math.min(200, pref.size + (b.dataset.s === "+" ? 10 : -10))); savePref(); applyLook(); drawAa(); }));
    p.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { pref.family = b.dataset.f; savePref(); applyLook(); drawAa(); }));
    p.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { pref.spacing = +b.dataset.l; savePref(); applyLook(); drawAa(); }));
    p.querySelectorAll("[data-al]").forEach((b) => (b.onclick = () => { pref.align = b.dataset.al; savePref(); applyLook(); drawAa(); }));
    p.querySelectorAll("[data-hy]").forEach((b) => (b.onclick = () => { pref.hyph = b.dataset.hy === "true"; savePref(); if (cur) cur.rendition.getContents().forEach((c) => c.document.documentElement.classList.toggle("shelf-hyph", pref.hyph)); applyLook(); drawAa(); }));
    p.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { pref.theme = b.dataset.t; pref.chosenFor = b.dataset.t === "look" ? "" : currentLook(); savePref(); applyLook(); drawAa(); }));
  }

  let tocTab = "chapters";
  function drawToc() {
    const p = room.querySelector('[data-p="toc"]');
    const b = book_() || {};
    const tabs = h(`<div class="rdTabs">${[["chapters", "Chapters"], ["bookmarks", "Bookmarks"], ["highlights", "Highlights"]].map(([k, l]) => `<button class="rdChip" data-tab="${k}" aria-pressed="${tocTab === k}">${l}</button>`).join("")}</div>`);
    tabs.querySelectorAll("[data-tab]").forEach((x) => (x.onclick = () => { tocTab = x.dataset.tab; drawToc(); }));
    const go = (cfi) => { hidePanels(); cur.rendition.display(cfi); };
    if (tocTab === "bookmarks") {
      const list = h(`<div class="rdToc"></div>`);
      const bm = [...(b.bookmarks || [])].sort((x, y) => (x.pct || 0) - (y.pct || 0));
      bm.forEach((m) => {
        const row = h(`<div class="rdMarkRow"><button class="rdTocItem"><b>${esc(m.chapter || "Page")}</b><span>${Math.round((m.pct || 0) * 100)}% · ${new Date(m.at).toLocaleDateString()}</span></button><button class="rdBtn" aria-label="Remove bookmark">✕</button></div>`);
        row.firstElementChild.onclick = () => go(m.cfi);
        row.lastElementChild.onclick = () => { b.bookmarks = b.bookmarks.filter((x) => x !== m); save(); syncBookmark(); drawToc(); };
        list.append(row);
      });
      if (!bm.length) list.append(h(`<p class="rdHint">No bookmarks yet. Tap the ribbon at the top to mark the page you're on.</p>`));
      return p.replaceChildren(tabs, list);
    }
    if (tocTab === "highlights") {
      const list = h(`<div class="rdToc"></div>`);
      const hs = [...(b.highlights || [])];
      try { const c = CFI(); hs.sort((x, y) => c.compare(x.cfi, y.cfi)); } catch (e) { /* keep order */ }
      hs.forEach((hl) => {
        const row = h(`<div class="rdMarkRow"><button class="rdTocItem rdQuote"><span class="rdSwatch" style="background:${penColour(hl.colour)}"></span><q>${esc(hl.text || "")}</q></button><button class="rdBtn" aria-label="Remove highlight">✕</button></div>`);
        row.firstElementChild.onclick = () => go(hl.cfi);
        row.lastElementChild.onclick = () => { b.highlights = b.highlights.filter((x) => x !== hl); save(); paintAll(); drawToc(); };
        list.append(row);
      });
      if (!hs.length) list.append(h(`<p class="rdHint">No highlights yet. Tap the highlighter at the top, pick a colour and run your finger over the words.</p>`));
      return p.replaceChildren(tabs, list);
    }
    const toc = (cur && cur.book.navigation && cur.book.navigation.toc) || [];
    const list = h(`<div class="rdToc"></div>`);
    const add = (items, depth) => items.forEach((it) => {
      const b = h(`<button class="rdTocItem" style="padding-left:${12 + depth * 14}px">${esc((it.label || "").trim() || "Untitled")}</button>`);
      b.onclick = () => { hidePanels(); cur.rendition.display(it.href); };
      list.append(b);
      if (it.subitems && it.subitems.length) add(it.subitems, depth + 1);
    });
    add(toc, 0);
    if (!toc.length) list.append(h(`<p class="rdHint">This book has no chapter list.</p>`));
    p.replaceChildren(tabs, list);
  }

  const chapterName = (href) => {
    if (!cur || !href) return "";
    const flat = []; const walk = (a) => a.forEach((i) => { flat.push(i); if (i.subitems) walk(i.subitems); });
    walk((cur.book.navigation && cur.book.navigation.toc) || []);
    const base = href.split("#")[0];
    const hit = flat.find((i) => (i.href || "").split("#")[0].endsWith(base) || base.endsWith((i.href || "").split("#")[0]));
    return hit ? hit.label.trim() : "";
  };

  // ------------------------------------------------------------------ page turning with a real paper curl
  // The page you are turning is a frozen copy of the current page. While you drag, the real reader has
  // already moved underneath, so the next page is revealed as the paper folds over along a line that
  // follows your finger. The back of the folded part shows the text faintly mirrored, like thin paper.
  const gesture = h(`<div class="rdGesture" aria-hidden="true"></div>`);
  room.append(gesture);
  let turn = null;

  const viewRect = () => view.getBoundingClientRect();
  function layoutGesture() { Object.assign(gesture.style, { left: view.offsetLeft + "px", top: view.offsetTop + "px", width: view.offsetWidth + "px", height: view.offsetHeight + "px" }); }
  addEventListener("resize", () => { if (!room.hidden) layoutGesture(); });

  function pageFrame() {
    const cont = view.querySelector(".epub-container") || view;
    const cr = cont.getBoundingClientRect();
    let best = null, bestArea = 0;
    cont.querySelectorAll("iframe").forEach((f) => {
      const r = f.getBoundingClientRect();
      const area = Math.max(0, Math.min(r.right, cr.right) - Math.max(r.left, cr.left)) * Math.max(0, Math.min(r.bottom, cr.bottom) - Math.max(r.top, cr.top));
      if (area > bestArea) { best = f; bestArea = area; }
    });
    return best;
  }
  /** A frozen copy of what is on screen right now, loaded straight into `parent`
   *  (an iframe reloads if it is moved, so it is never moved after this). */
  function snapshot(parent, at) {
    return new Promise((resolve) => {
      const vr = viewRect(), frame = pageFrame();
      const wrap = h(`<div class="rdLayer"></div>`);
      Object.assign(wrap.style, { left: (at ? at.left : 0) + "px", top: (at ? at.top : 0) + "px", width: vr.width + "px", height: vr.height + "px" }, at && at.z ? { zIndex: at.z } : {}, at && at.hidden ? { visibility: "hidden" } : {});
      parent.append(wrap);
      if (!frame || !frame.contentDocument) return resolve(wrap);
      const fr = frame.getBoundingClientRect();
      const copy = document.createElement("iframe");
      copy.setAttribute("sandbox", "allow-same-origin");
      copy.setAttribute("tabindex", "-1");
      Object.assign(copy.style, { position: "absolute", border: "0", left: fr.left - vr.left + "px", top: fr.top - vr.top + "px", width: fr.width + "px", height: fr.height + "px", pointerEvents: "none" });
      let done = false; const finish = () => { if (!done) { done = true; resolve(wrap); } };
      copy.onload = () => setTimeout(finish, 30);
      setTimeout(finish, 700);
      // styles the reader adds at run time (page colour, spacing) live only in the CSSOM, so carry them over by hand
      const doc = frame.contentDocument;
      let extra = "";
      for (const sh of doc.styleSheets) { try { extra += [...sh.cssRules].map((r) => r.cssText).join("\n") + "\n"; } catch (e) { /* cross-origin sheet */ } }
      const html = doc.documentElement.outerHTML.replace(/<\/head>/i, `<style>${extra.replace(/<\/style/gi, "<\\/style")}</style></head>`);
      copy.srcdoc = "<!DOCTYPE html>" + html;
      wrap.append(copy);
    });
  }

  // clip a convex polygon to the half-plane where keep(p) >= 0
  function clipPoly(poly, val) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], va = val(a), vb = val(b);
      if (va >= 0) out.push(a);
      if ((va >= 0) !== (vb >= 0)) { const t = va / (va - vb); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
    }
    return out;
  }
  const polyCss = (pts) => (pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(",")})`);

  // ------------------------------------------------------------------ the page turn
  // The turning page rolls like paper around a soft cylinder: the flat part stays put, the part over the roll
  // is drawn as a few bands, each squeezed the way a curve squeezes it, and the rest is rolled out of sight.
  // Its shadow (or, on a dark page, its sheen) falls on the page underneath, just past the roll.
  const ARCS = 4;
  function prepArc(el) {
    el.style.transformOrigin = "0 0"; el.style.willChange = "transform";
    const sh = h(`<div class="rdBand rdArcShade"></div>`); el.append(sh); el._shade = sh;
    return el;
  }
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  /** Draw the turn with the page's free edge at f (W = flat, -W = gone) and the finger at height fy. */
  function drawTurn(f, fy) {
    const t = turn, W = t.W, H = t.H, dark = room.dataset.dark === "1";
    if (t.gl) { const th = pageTheme(); Leaf.draw(Math.min(1, (W - f) / (1.25 * W)), fy, W, H, dark, th.bg, th.fg); return; } // the lifted edge stays near your finger
    const p = Math.max(0, Math.min(1, (W - f) / (2 * W)));
    const Rmax = Math.min(W * 0.2, 120), travel = W + Rmax * 0.8;
    const e = W - p * travel; // where the roll's outer edge is
    const R = Math.max(0.5, Math.min(Rmax, (W - e) * 0.6)); // the roll grows as the page lifts
    // the corner under your finger leads a little, so the roll leans
    const lean = Math.max(-1, Math.min(1, (fy - H / 2) / (H / 2)));
    const al = Math.atan(lean * 0.09 * Math.sin(Math.PI * Math.min(1, p * 1.3)));
    const n = { x: Math.cos(al), y: Math.sin(al) }, P = { x: e, y: fy }, nP = n.x * P.x + n.y * P.y;
    const rx = (q) => q.x * n.x + q.y * n.y - nP;
    const rect = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }];
    const band = (lo, hi) => clipPoly(clipPoly(rect, (q) => rx(q) - lo), (q) => hi - rx(q));
    const ang = (Math.atan2(n.y, n.x) * 180) / Math.PI, big = 1e5;
    const place = (el, lo, width) => {
      const o = { x: P.x + n.x * lo, y: P.y + n.y * lo }, tall = 3 * Math.max(W, H);
      Object.assign(el.style, { left: o.x + "px", top: o.y - tall / 2 + "px", width: Math.max(1, width) + "px", height: tall + "px", transform: `rotate(${ang}deg)` });
    };
    const arcs = t.arcs || [];
    t.front.style.clipPath = polyCss(band(-big, arcs.length ? -R + 0.5 : 0));
    // light on the roll: a soft sheen where it starts to lift, darker as it turns away
    const tone = (th) => {
      const x = th / (Math.PI / 2), lum = (dark ? 0.16 : 0.12) * Math.sin(Math.PI * Math.min(1, x * 1.6)) - (dark ? 0.25 : 0.42) * Math.pow(x, 2.2);
      return lum >= 0 ? `rgba(255,255,255,${lum.toFixed(3)})` : `rgba(0,0,0,${(-lum).toFixed(3)})`;
    };
    arcs.forEach((el, k) => {
      const th0 = (Math.PI / 2) * (k / arcs.length), th1 = (Math.PI / 2) * ((k + 1) / arcs.length), s0 = th0 * R, s1 = th1 * R;
      const c = (Math.sin(th1) - Math.sin(th0)) / (th1 - th0), q = -R + R * Math.sin(th0) + c * (R - s0), cm = c - 1;
      const tx = q - cm * nP;
      el.style.transform = `matrix(${1 + cm * n.x * n.x},${cm * n.x * n.y},${cm * n.x * n.y},${1 + cm * n.y * n.y},${(n.x * tx).toFixed(2)},${(n.y * tx).toFixed(2)})`;
      el.style.clipPath = polyCss(band(s0 - R - 0.7, s1 - R + 0.7));
      place(el._shade, s0 - R - 0.7, s1 - s0 + 1.4);
      el._shade.style.background = `linear-gradient(90deg, ${tone(th0)}, ${tone(th1)})`;
    });
    // on the page beneath: a shadow just past the roll (a faint sheen on dark pages)
    t.shade.style.display = "";
    t.shade.style.clipPath = polyCss(band(0, big));
    place(t.shadeBand, 0, 10 + R * 0.75);
    t.shade.style.opacity = (smooth(p / 0.05) * smooth((1 - p) / 0.12)).toFixed(3);
  }

  // ------------------------------------------------------------------ the page turn, Play Books style (WebGL)
  // The page you're turning is a picture of the page (drawn from the page itself, see pagePicture) laid on a strip
  // of paper in 3D. It lifts off towards you from the left edge, bending as it goes, seen in perspective, while
  // the next page waits underneath with a soft shadow along the lifted edge. If WebGL or the picture fails,
  // the older CSS roll above is used instead.
  const dataUrls = new Map();
  const toDataUrl = (url) => {
    if (!dataUrls.has(url)) dataUrls.set(url, fetch(url).then((r) => r.blob()).then((b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(""); fr.readAsDataURL(b); })).catch(() => ""));
    return dataUrls.get(url);
  };
  let cssGen = 0; const cssCache = new WeakMap();
  /** Every style rule the chapter uses, with fonts and pictures folded in, so the page can be redrawn as a picture. */
  function chapterCss(doc) {
    const hit = cssCache.get(doc);
    if (hit && hit.gen === cssGen) return hit.p;
    const p = (async () => {
      let out = "";
      for (const sh of doc.styleSheets) {
        let rules; try { rules = sh.cssRules; } catch (e) { continue; }
        for (const r of rules) {
          let t = r.cssText;
          for (const m of t.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
            if (/^data:/.test(m[2])) continue;
            let abs; try { abs = new URL(m[2], sh.href || doc.baseURI).href; } catch (e) { continue; }
            const d = await toDataUrl(abs);
            t = t.split(m[0]).join(d ? `url("${d}")` : "none");
          }
          out += t + "\n";
        }
      }
      return out;
    })();
    cssCache.set(doc, { gen: cssGen, p });
    return p;
  }
  /** A picture of the page as it is on screen right now (page colour, text, highlights, page number), at screen sharpness. */
  async function pagePicture() {
    const frame = pageFrame(); if (!frame || !frame.contentDocument) throw new Error("no page");
    const doc = frame.contentDocument, vr = viewRect(), fr = frame.getBoundingClientRect();
    const W = Math.round(view.offsetWidth), H = Math.round(view.offsetHeight), k = vr.width / W || 1; // the card view is scaled; draw it unscaled
    const css = await chapterCss(doc);
    const clone = doc.documentElement.cloneNode(true);
    clone.querySelectorAll("script, link, style").forEach((n) => n.remove());
    await Promise.all([...clone.querySelectorAll("img[src], image")].map(async (im) => {
      const attr = im.tagName.toLowerCase() === "img" ? "src" : (im.getAttribute("href") ? "href" : "xlink:href");
      const v = im.getAttribute(attr); if (!v || /^data:/.test(v)) return;
      let abs; try { abs = new URL(v, doc.baseURI).href; } catch (e) { return; }
      const d = await toDataUrl(abs); if (d) im.setAttribute(attr, d);
    }));
    const st = doc.createElementNS("http://www.w3.org/1999/xhtml", "style"); st.textContent = css;
    (clone.querySelector("head") || clone).append(st);
    const body = clone.querySelector("body"); if (body) body.style.overflow = "visible"; // in the copy, body is no longer the page, so it mustn't clip
    Object.assign(clone.style, { position: "absolute", left: (fr.left - vr.left) / k + "px", top: (fr.top - vr.top) / k + "px", width: fr.width / k + "px", height: fr.height / k + "px", margin: "0", overflow: "hidden" });
    const bg = getComputedStyle(view).backgroundColor;
    const xml = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${bg}">${xml}</div></foreignObject></svg>`;
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const c = document.createElement("canvas"); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    // the page number line under the text
    const fo = folioEl.getBoundingClientRect(), fs = getComputedStyle(folioEl);
    if (fo.width && (folioEl.children[0].textContent || folioEl.children[1].textContent)) {
      g.save(); g.scale(dpr, dpr); g.globalAlpha = +fs.opacity || 0.55; g.fillStyle = fs.color; g.font = `${fs.fontWeight} ${fs.fontSize} ${fs.fontFamily}`; g.textBaseline = "bottom";
      const y = (fo.bottom - vr.top) / k, x0 = (fo.left - vr.left) / k, x1 = (fo.right - vr.left) / k;
      g.textAlign = "left"; g.fillText(folioEl.children[0].textContent, x0, y);
      g.textAlign = "right"; g.fillText(folioEl.children[1].textContent, x1, y);
      g.restore();
    }
    return c;
  }

  const Leaf = (() => {
    let cv = null, gl = null, prog = null, buf = null, loc = {}, texLeaf = null, texUnder = null, failed = false;
    const VS = `attribute vec3 aP;attribute vec2 aT;attribute float aS;attribute float aA;
      uniform vec2 uPc;uniform vec2 uCc;uniform vec2 uHalf;uniform float uF;
      varying vec2 vT;varying float vS;varying float vA;
      void main(){float w=(uF-aP.z)/uF;vec2 q=(uPc-uCc)*w+(aP.xy-uPc);gl_Position=vec4(q.x/uHalf.x,-q.y/uHalf.y,0.0,w);vT=aT;vS=aS;vA=aA;}`;
    const FS = `precision mediump float;uniform sampler2D uTex;uniform int uMode;uniform vec4 uCol;uniform vec3 uBack;
      varying vec2 vT;varying float vS;varying float vA;
      void main(){
        if(uMode==1){gl_FragColor=uCol*vA;return;}
        vec3 c=texture2D(uTex,vT).rgb;
        if(vA<0.5){c=mix(uBack,c,0.14);} // the back of the paper: page colour with the words faintly showing through
        c=vS>=0.0?mix(c,vec3(1.0),vS):c*(1.0+vS);
        gl_FragColor=vec4(c,1.0);}`;
    function init() {
      if (gl || failed) return !!gl;
      try {
        cv = document.createElement("canvas"); cv.className = "rdLeaf";
        gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false });
        if (!gl) throw new Error("no webgl");
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
        gl.useProgram(prog);
        ["aP", "aT", "aS", "aA"].forEach((n) => (loc[n] = gl.getAttribLocation(prog, n)));
        ["uPc", "uCc", "uHalf", "uF", "uTex", "uMode", "uCol", "uBack"].forEach((n) => (loc[n] = gl.getUniformLocation(prog, n)));
        buf = gl.createBuffer();
        cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); failed = true; gl = null; });
        room.append(cv); cv.hidden = true;
        return true;
      } catch (e) { console.warn("page turn falls back to CSS:", e); failed = true; gl = null; return false; }
    }
    function upload(tex, src) {
      if (!tex) tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    }
    /** Ready for a turn: `leaf` is the picture on the turning page, `under` (only when turning back) the one it lands on. */
    function start(leaf, under) {
      if (!init()) return false;
      const r = room.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.cssText = `left:0;top:0;width:${r.width}px;height:${r.height}px`;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      texLeaf = upload(texLeaf, leaf);
      if (under) texUnder = upload(texUnder, under);
      Leaf.hasUnder = !!under; cv.hidden = false;
      return true;
    }
    function stop() { if (cv) { cv.hidden = true; if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } } }
    const N = 72;
    /** Draws the turn at progress p (0 = page flat, 1 = turned away), the finger at height fy (px from the page top). */
    function draw(p, fy, W, H, dark, backHex, fgHex) {
      if (!gl) return;
      const r = room.getBoundingClientRect(), vr = viewRect(), ox = vr.left - r.left, oy = vr.top - r.top;
      const sc = vr.width / W; // the page is never scaled during a turn, but just in case
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const F = Math.max(W, H) * 1.9; // camera distance: how strongly the near edge grows as it comes towards you
      gl.uniform2f(loc.uPc, ox + vr.width / 2, oy + vr.height / 2);
      gl.uniform2f(loc.uCc, r.width / 2, r.height / 2);
      gl.uniform2f(loc.uHalf, r.width / 2, r.height / 2);
      gl.uniform1f(loc.uF, F);
      const n = parseInt(String(backHex).slice(1), 16) || 0;
      gl.uniform3f(loc.uBack, (n >> 16) / 255 * 0.9, ((n >> 8) & 255) / 255 * 0.9, (n & 255) / 255 * 0.9);
      const verts = [];
      const push = (x, y, z, u, v, s, a) => verts.push(x, y, z, u, v, s, a);
      const P = Math.max(0, Math.min(1, p)), bump = Math.sin(Math.PI * P);
      // the sheet: by the spine the paper stands up steeply, further out it stays flatter and faces you,
      // so the outer half comes towards you (and grows a little) while the inner half folds up (Play Books' look)
      const TH = P * Math.PI * 0.53;
      const phi = (s) => Math.min(Math.max(TH, Math.PI * 0.485), TH * (1 + 0.95 * bump * (1 - s) * (1 - s)) * (1 - 0.38 * bump * s));
      // the page swings a little with your finger: lower finger, the page tips down (and the other way round)
      const lean = Math.max(-1, Math.min(1, (fy - H / 2) / (H / 2)));
      const beta = -lean * 0.055 * bump, cb = Math.cos(beta), sb = Math.sin(beta), py = fy;
      const tone = (ph) => { const x = ph / (Math.PI / 2); return (dark ? 0.035 : 0.08) * Math.sin(Math.PI * Math.min(1, x * 1.5)) - (dark ? 0.3 : 0.38) * Math.pow(Math.max(0, x), 2.4); };
      let x = 0, z = 0; const col = [];
      for (let i = 0; i <= N; i++) {
        const s = i / N, ph = phi(s);
        col.push({ x, z, ph, u: s });
        if (i < N) { const pm = phi((i + 0.5) / N); x += Math.cos(pm) * W / N; z += Math.sin(pm) * W / N; }
      }
      const place = (c, v) => { const yy = v * H - py; return [ox + (c.x * cb - yy * sb) * sc, oy + (py + c.x * sb + yy * cb) * sc]; };
      // shadow (or, on a dark page, a faint sheen) on the page underneath, just past the lifted edge
      const e = col[N], eTop = place(e, 0), eBot = place(e, 1);
      const proj = (q, zz) => { const cx = ox + vr.width / 2, w = (F - zz) / F; return cx + (q[0] - cx) / w; };
      const projY = (q, zz) => { const cy = oy + vr.height / 2, w = (F - zz) / F; return cy + (q[1] - cy) / w; };
      const ex0 = proj(eTop, e.z), ex1 = proj(eBot, e.z), ey0 = projY(eTop, e.z), ey1 = projY(eBot, e.z);
      const sw = (14 + 70 * bump) * sc, sa = Math.min(1, P * 14) * (1 - Math.pow(P, 6));
      const shadow = [];
      shadow.push(ex0, ey0, 0, 0, 0, 0, 1, ex0 + sw, ey0, 0, 0, 0, 0, 0, ex1, ey1, 0, 0, 0, 0, 1, ex1 + sw, ey1, 0, 0, 0, 0, 0);
      const drawStrip = (arr, mode, tex) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STREAM_DRAW);
        const st = 28;
        gl.enableVertexAttribArray(loc.aP); gl.vertexAttribPointer(loc.aP, 3, gl.FLOAT, false, st, 0);
        gl.enableVertexAttribArray(loc.aT); gl.vertexAttribPointer(loc.aT, 2, gl.FLOAT, false, st, 12);
        gl.enableVertexAttribArray(loc.aS); gl.vertexAttribPointer(loc.aS, 1, gl.FLOAT, false, st, 20);
        gl.enableVertexAttribArray(loc.aA); gl.vertexAttribPointer(loc.aA, 1, gl.FLOAT, false, st, 24);
        gl.uniform1i(loc.uMode, mode);
        if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc.uTex, 0); }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, arr.length / 7);
      };
      if (Leaf.hasUnder) drawStrip([ox, oy, 0, 0, 0, 0, 1, ox + vr.width, oy, 0, 1, 0, 0, 1, ox, oy + vr.height, 0, 0, 1, 0, 1, ox + vr.width, oy + vr.height, 0, 1, 1, 0, 1], 0, texUnder);
      if (sa > 0.001) {
        const a = (dark ? 0.16 : 0.32) * sa, m = parseInt(String(fgHex).slice(1), 16) || 0;
        // a shadow on light pages; on dark pages a faint glow in the text colour, as Play Books does
        if (dark) gl.uniform4f(loc.uCol, ((m >> 16) / 255) * a, (((m >> 8) & 255) / 255) * a, ((m & 255) / 255) * a, a);
        else gl.uniform4f(loc.uCol, 0, 0, 0, a);
        drawStrip(shadow, 1, null);
      }
      if (P < 0.999) {
        for (const c of col) {
          const t = place(c, 0), b = place(c, 1), front = c.ph <= Math.PI / 2 ? 1 : 0, s = front ? tone(c.ph) : -0.15;
          push(t[0], t[1], c.z * sc, c.u, 0, s, front); push(b[0], b[1], c.z * sc, c.u, 1, s, front);
        }
        drawStrip(verts, 0, texLeaf);
      }
    }
    return { start, stop, draw, ok: () => !failed, hasUnder: false };
  })();

  // The copies of the page a turn needs take a moment to build, so they are made ahead of time, right
  // after each page settles. A turn then starts the instant your finger moves.
  let primed = null, primeTimer = 0, primeGen = 0;
  function dropPrime() { primeGen++; if (primed) { if (primed.front) { primed.front.remove(); primed.arcs.forEach((a) => a.remove()); } primed = null; } }
  function schedulePrime() { clearTimeout(primeTimer); dropPrime(); primeTimer = setTimeout(prime, 260); }
  async function prime() {
    if (!cur || turn || room.hidden) return;
    const gen = ++primeGen;
    if (Leaf.ok()) {
      // a picture of the page for the 3D turn: much lighter than live copies of the page
      try { const pic = await pagePicture(); if (gen === primeGen && !turn && cur && !primed) primed = { pic, ready: true }; return; }
      catch (e) { console.warn("page picture failed, using the CSS turn", e); }
    }
    const vr = viewRect(), at = (z) => ({ left: vr.left, top: vr.top, z, hidden: true });
    const [front, ...arcs] = await Promise.all([snapshot(room, at(4)), ...Array.from({ length: ARCS }, () => snapshot(room, at(5)))]);
    arcs.forEach(prepArc);
    if (gen !== primeGen || turn || !cur || primed) { front.remove(); arcs.forEach((a) => a.remove()); return; }
    primed = { front, arcs, ready: true };
  }
  addEventListener("resize", () => { if (!room.hidden) schedulePrime(); });

  async function beginTurn(dir, y0) {
    if (turn || !cur) return null;
    const loc = cur.rendition.currentLocation && cur.rendition.currentLocation();
    if (loc && ((dir === "next" && loc.atEnd) || (dir === "prev" && loc.atStart))) return null;
    const vr = viewRect();
    const t = turn = { dir, W: vr.width, H: vr.height, y0, ready: false, f: dir === "next" ? vr.width : -vr.width, fy: y0, layers: [], arcs: [] };
    clearTimeout(primeTimer); primeGen++;
    const p = primed && primed.ready ? primed : null; primed = null;
    const at = (z, hidden) => ({ left: vr.left, top: vr.top, z, hidden });
    if (Leaf.ok()) {
      let pic = p && p.pic;
      if (!pic) { try { pic = await pagePicture(); } catch (e) { pic = null; } }
      if (pic && dir === "next" && Leaf.start(pic, null)) {
        t.gl = true;
        t.moving = cur.rendition.next();
        t.ready = true; drawTurn(t.f, t.fy);
        return t;
      }
      if (pic && dir === "prev" && Leaf.start(pic, pic)) {
        // the page you're on stays as a picture while the one before is laid out underneath, then that one turns in
        t.gl = true; drawTurn(t.f, t.fy);
        t.moving = cur.rendition.prev(); await t.moving;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        let leaf = null; try { leaf = await pagePicture(); } catch (e) { /* use the page we had */ }
        Leaf.start(leaf || pic, pic);
        t.ready = true; drawTurn(t.f, t.fy);
        return t;
      }
    }
    t.shade = h(`<div class="rdLayer rdShade"></div>`);
    Object.assign(t.shade.style, { left: vr.left + "px", top: vr.top + "px", width: vr.width + "px", height: vr.height + "px", zIndex: 3, display: "none" });
    t.shadeBand = h(`<div class="rdBand rdCurlShadow"></div>`); t.shade.append(t.shadeBand);
    room.append(t.shade); t.layers.push(t.shade);
    if (dir === "next") {
      // the page you're on lifts away; the real page underneath has already moved on
      if (p) { t.front = p.front; t.arcs = p.arcs; }
      else { const [front, ...arcs] = await Promise.all([snapshot(room, at(4, true)), ...Array.from({ length: ARCS }, () => snapshot(room, at(5, true)))]); t.front = front; t.arcs = arcs.map(prepArc); }
      t.layers.push(t.front, ...t.arcs);
      t.moving = cur.rendition.next();
      if (!p) await t.moving;
      t.ready = true; drawTurn(t.f, t.fy);
      [t.front, ...t.arcs].forEach((el) => (el.style.visibility = ""));
    } else {
      // the page before rolls back in over the one you're on
      if (p) p.arcs.forEach((a) => a.remove());
      const under = p ? p.front : await snapshot(room, at(1));
      under.style.zIndex = 1; under.style.visibility = ""; t.layers.push(under);
      view.style.zIndex = 4; t.front = view; view.style.clipPath = polyCss([]);
      t.moving = cur.rendition.prev();
      await t.moving;
      t.ready = true; drawTurn(t.f, t.fy);
      // copies of the page for its rolled edge, a moment later
      Promise.all(Array.from({ length: ARCS }, () => snapshot(room, at(5, true)))).then((arcs) => {
        if (turn !== t) { arcs.forEach((a) => a.remove()); return; }
        t.arcs = arcs.map(prepArc); t.layers.push(...arcs); drawTurn(t.f, t.fy);
        arcs.forEach((a) => (a.style.visibility = ""));
      });
    }
    return t;
  }

  function animateTurn(to, fyTo, ms, curve) {
    const t = turn, f0 = t.f, y0 = t.fy, start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const k = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - k, 3);
        t.f = f0 + (to - f0) * e; t.fy = y0 + (fyTo - y0) * e - (curve ? Math.sin(k * Math.PI) * curve : 0);
        drawTurn(t.f, t.fy);
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  async function endTurn(complete) {
    const t = turn; if (!t) return;
    const W = t.W;
    const target = complete ? (t.dir === "next" ? -W : W) : (t.dir === "next" ? W : -W);
    const dist = Math.abs(target - t.f) / (2 * W);
    if (complete && window.ShelfSfx) window.ShelfSfx.page();
    await animateTurn(target, t.y0, 160 + 340 * dist, 0);
    if (t.moving) await t.moving;
    if (!complete && cur) { if (t.dir === "next") await cur.rendition.prev(); else await cur.rendition.next(); }
    t.layers.forEach((l) => l.remove()); if (t.gl) Leaf.stop();
    view.style.clipPath = ""; view.style.zIndex = "";
    turn = null; schedulePrime();
  }

  /** A whole turn without a finger: for taps on the page edges and the arrow keys. */
  async function autoTurn(dir) {
    if (turn || !cur) return;
    hidePanels();
    const H = viewRect().height;
    const t = await beginTurn(dir, H * 0.88); if (!t) return;
    const W = t.W;
    if (window.ShelfSfx) window.ShelfSfx.page();
    await animateTurn(dir === "next" ? -W : W, H * 0.88, 480, H * 0.06);
    if (t.moving) await t.moving;
    t.layers.forEach((l) => l.remove()); if (t.gl) Leaf.stop();
    view.style.clipPath = ""; view.style.zIndex = "";
    turn = null; schedulePrime();
  }

  // ------------------------------------------------------------------ highlighter pens and bookmarks
  // Highlights are stored as CFI ranges on the book (b.highlights) and painted as marker strokes inside the
  // page itself, so they move with the text, show in the page-curl copy, and survive font changes.
  const PENS = [["yellow", "#ffe24a"], ["pink", "#ff86c3"], ["green", "#7ff07a"], ["blue", "#74ccff"], ["orange", "#ffad55"], ["purple", "#c49cff"]];
  const penColour = (k) => (PENS.find((p) => p[0] === k) || PENS[0])[1];
  const pen = { on: false, colour: (pref.pen || "yellow"), erase: false, stroke: null };
  const pensEl = room.querySelector(".rdPens"), ribbon = room.querySelector(".rdRibbon");
  const CFI = () => new window.ePub.CFI();
  const book_ = () => cur && byId(cur.id);

  function contentsFor(doc) { return cur && cur.rendition.getContents().find((c) => c.document === doc); }
  function caretAt(doc, x, y) {
    if (doc.caretRangeFromPoint) return doc.caretRangeFromPoint(x, y);
    const p = doc.caretPositionFromPoint && doc.caretPositionFromPoint(x, y);
    if (!p) return null; const r = doc.createRange(); r.setStart(p.offsetNode, p.offset); return r;
  }
  // grow a caret out to the edges of the word it sits in
  const isWord = (ch) => !!ch && /[\p{L}\p{N}'’\-]/u.test(ch);
  function wordEdge(node, off, dir) {
    if (!node || node.nodeType !== 3) return [node, off];
    const t = node.data;
    if (dir < 0) { while (off > 0 && isWord(t[off - 1])) off--; } else { while (off < t.length && isWord(t[off])) off++; }
    return [node, off];
  }
  function strokeRange(doc, a, b) {
    if (!a || !b) return null;
    const r = doc.createRange();
    let s = [a.startContainer, a.startOffset], e = [b.startContainer, b.startOffset];
    const before = a.compareBoundaryPoints(Range.START_TO_START, b) > 0;
    if (before) [s, e] = [e, s];
    s = wordEdge(s[0], s[1], -1); e = wordEdge(e[0], e[1], 1);
    try { r.setStart(s[0], s[1]); r.setEnd(e[0], e[1]); } catch (err) { return null; }
    return r.collapsed ? null : r;
  }
  // one marker stroke per line of text
  function lineRects(range) {
    const rs = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).sort((a, b) => a.top - b.top || a.left - b.left);
    const lines = [];
    rs.forEach((r) => {
      const l = lines.find((x) => Math.abs((x.top + x.bottom) / 2 - (r.top + r.bottom) / 2) < Math.min(x.bottom - x.top, r.height) * 0.5 && r.left < x.right + 40 && r.right > x.left - 40);
      if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.top = Math.min(l.top, r.top); l.bottom = Math.max(l.bottom, r.bottom); }
      else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    });
    return lines;
  }
  function overlay(doc) {
    let o = doc.getElementById("shelf-ink");
    if (!o) {
      o = doc.createElement("div"); o.id = "shelf-ink";
      o.setAttribute("style", "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:2147483000");
      doc.documentElement.append(o);
    }
    // the whole layer blends with the page so the ink darkens paper but never the words
    o.style.mixBlendMode = room.dataset.dark === "1" ? "screen" : "multiply";
    return o;
  }
  const seed = (str, i) => { let x = i * 9301 + 49297; for (let k = 0; k < str.length; k += 7) x = (x * 31 + str.charCodeAt(k)) % 233280; return x / 233280; };
  function strokeEls(doc, range, colour, key, live) {
    const dark = room.dataset.dark === "1";
    const hr = doc.documentElement.getBoundingClientRect();
    return lineRects(range).map((l, i) => {
      const d = doc.createElement("div");
      const hgt = l.bottom - l.top, rnd = seed(key, i);
      const top = l.top - hr.top + hgt * 0.1, height = hgt * 0.84;
      const tilt = (rnd - 0.5) * 0.9, lift = (rnd - 0.5) * hgt * 0.08;
      const ink = colour;
      d.setAttribute("style", [
        "position:absolute", `left:${(l.left - hr.left - 3).toFixed(1)}px`, `top:${(top + lift).toFixed(1)}px`,
        `width:${(l.right - l.left + 6).toFixed(1)}px`, `height:${height.toFixed(1)}px`,
        // ink pools where the pen lands and lifts, and the chisel tip leaves soft, uneven ends
        `background:linear-gradient(90deg, ${ink}f2 0, ${ink}c4 7px, ${ink}b0 45%, ${ink}bd 85%, ${ink}ee 100%)`,
        `border-radius:${2 + rnd * 3}px ${5 + rnd * 4}px ${3 + rnd * 2}px ${6 - rnd * 3}px / ${45 + rnd * 20}% ${30 + rnd * 25}% ${55 - rnd * 15}% ${40 + rnd * 20}%`,
        `transform:rotate(${tilt.toFixed(2)}deg) skewX(-8deg)`,
        `opacity:${dark ? 0.5 : live ? 0.8 : 0.9}`,
        "box-shadow:0 0 0.6px " + ink,
      ].join(";"));
      return d;
    });
  }
  function paintMarks(contents) {
    const b = book_(); if (!b || !contents || !contents.document) return;
    const doc = contents.document, o = overlay(doc);
    o.replaceChildren();
    (b.highlights || []).forEach((hl) => {
      let r = null; try { r = contents.range(hl.cfi); } catch (e) { r = null; }
      if (!r || r.collapsed) return;
      strokeEls(doc, r, penColour(hl.colour), hl.cfi, false).forEach((el) => { el.dataset.hl = hl.cfi; o.append(el); });
    });
  }
  const paintAll = () => { if (cur) cur.rendition.getContents().forEach(paintMarks); };

  // the pen tray: real highlighters lying side by side
  function drawPens() {
    pensEl.replaceChildren(h(`<div class="rdPenTray"><div class="rdPenTop"><span class="rdPenUndo"></span><span class="rdPenName">${pen.erase ? "Eraser: tap a highlight" : pen.colour[0].toUpperCase() + pen.colour.slice(1) + " highlighter"}</span><button class="rdPenDone">Done</button></div><div class="rdPenRow">
      ${PENS.map(([k, c]) => `<button class="rdPen" data-pen="${k}" aria-label="${k} highlighter" aria-pressed="${!pen.erase && pen.colour === k}" style="--ink:${c}">
        <svg viewBox="0 0 30 96" width="30" height="96"><path class="tip" d="M9 14 L15 2 L21 9 L21 18 L9 18Z"/><rect class="collar" x="7" y="17" width="16" height="9" rx="2"/><rect class="body" x="5" y="25" width="20" height="70" rx="5"/><rect class="shine" x="8" y="30" width="3.5" height="58" rx="1.75"/><rect class="clip" x="12" y="40" width="6" height="34" rx="3"/></svg></button>`).join("")}
      <button class="rdPen rdEraser" data-pen="erase" aria-label="Eraser" aria-pressed="${pen.erase}">
        <svg viewBox="0 0 30 96" width="30" height="96"><rect x="5" y="8" width="20" height="26" rx="4" fill="#f2b8b0"/><rect x="5" y="30" width="20" height="65" rx="4" fill="#3d6fd1"/><rect x="8" y="36" width="3.5" height="52" rx="1.75" fill="#fff" opacity=".35"/></svg></button>
      </div></div>`));
    pensEl.querySelector(".rdPenUndo").replaceWith(window.Shelf.undoPair("penUndo"));
    pensEl.querySelectorAll("[data-pen]").forEach((b) => (b.onclick = () => {
      if (b.dataset.pen === "erase") pen.erase = !pen.erase;
      else { pen.erase = false; pen.colour = b.dataset.pen; pref.pen = pen.colour; savePref(); }
      drawPens();
    }));
    pensEl.querySelector(".rdPenDone").onclick = () => setPen(false);
  }
  function setPen(on) {
    pen.on = on; hidePanels();
    room.classList.toggle("penOn", on);
    pensEl.hidden = !on; if (on) { snapFull(); drawPens(); }
    room.querySelector(".rdPenBtn").setAttribute("aria-pressed", on);
  }

  function penDown(e) {
    const frame = pageFrame(); if (!frame || !frame.contentDocument) return;
    const doc = frame.contentDocument, fr = frame.getBoundingClientRect();
    const x = e.clientX - fr.left, y = e.clientY - fr.top;
    if (pen.erase) return eraseAt(doc, x, y);
    pen.stroke = { doc, fr, a: caretAt(doc, x, y), els: [] };
    try { gesture.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }
  let penRaf = 0;
  function penMove(e) {
    const st = pen.stroke; if (!st) return;
    st.x = e.clientX; st.y = e.clientY;
    if (!penRaf) penRaf = requestAnimationFrame(() => { penRaf = 0; penDraw(); });
  }
  function penDraw() {
    const st = pen.stroke; if (!st || st.x == null) return;
    const e = { clientX: st.x, clientY: st.y };
    const r = strokeRange(st.doc, st.a, caretAt(st.doc, e.clientX - st.fr.left, e.clientY - st.fr.top));
    st.els.forEach((el) => el.remove()); st.els = []; st.range = r;
    if (!r) return;
    const o = overlay(st.doc);
    st.els = strokeEls(st.doc, r, penColour(pen.colour), "live", true); st.els.forEach((el) => o.append(el));
  }
  function penUp() {
    if (penRaf) { cancelAnimationFrame(penRaf); penRaf = 0; penDraw(); }
    const st = pen.stroke; pen.stroke = null; if (!st) return;
    st.els.forEach((el) => el.remove());
    const b = book_(), c = contentsFor(st.doc);
    if (!st.range || !b || !c) return;
    let cfi = null; try { cfi = c.cfiFromRange(st.range); } catch (err) { cfi = null; }
    if (!cfi) return;
    b.highlights = b.highlights || [];
    b.highlights.push({ cfi, colour: pen.colour, text: st.range.toString().replace(/\s+/g, " ").trim().slice(0, 400), at: Date.now() });
    save(); paintMarks(c); schedulePrime();
  }
  function eraseAt(doc, x, y) {
    const b = book_(); if (!b || !b.highlights) return;
    const hr = doc.documentElement.getBoundingClientRect();
    const hit = [...overlay(doc).children].find((el) => {
      const r = el.getBoundingClientRect();
      return x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4;
    });
    if (!hit) return toast("Tap right on a highlight to rub it out");
    b.highlights = b.highlights.filter((hl) => hl.cfi !== hit.dataset.hl);
    save(); paintMarks(contentsFor(doc)); schedulePrime();
  }

  // undo / redo from anywhere: redraw the ink and the ribbon
  window.addEventListener("shelf:restored", () => { if (cur) { paintAll(); syncBookmark(); schedulePrime(); } });

  // bookmarks: the ribbon button marks the page you are on
  function pageMarks() {
    const b = book_(), loc = cur && cur.loc; if (!b || !loc || !loc.start) return [];
    const c = CFI();
    return (b.bookmarks || []).filter((m) => { try { return c.compare(m.cfi, loc.start.cfi) >= 0 && c.compare(m.cfi, loc.end.cfi) <= 0; } catch (e) { return false; } });
  }
  let ribbonT = 0;
  /** Shows the bookmark if this page has one. `animate` (only when you add or remove one) slides it
   *  out from under the top edge of the page, or draws it back up behind it. */
  function syncBookmark(animate) {
    const on = pageMarks().length > 0;
    const raw = (window.Shelf.settings() || {}).bookmark || "ribbon", kind = window.Decor && window.Decor.bookmarkKind ? window.Decor.bookmarkKind(raw) : raw;
    if (ribbon.dataset.kind !== kind && window.Decor) { ribbon.dataset.kind = kind; ribbon.innerHTML = window.Decor.bookmarkSvg(kind, 28); }
    clearTimeout(ribbonT); ribbon.classList.remove("in", "out");
    if (animate && on) { ribbon.hidden = false; void ribbon.offsetWidth; ribbon.classList.add("in"); }
    else if (animate && !on && !ribbon.hidden) { ribbon.classList.add("out"); ribbonT = setTimeout(() => { ribbon.hidden = true; ribbon.classList.remove("out"); }, 380); }
    else ribbon.hidden = !on;
    room.querySelector(".rdMarkBtn").classList.toggle("on", on);
  }
  function toggleBookmark() {
    const b = book_(), loc = cur && cur.loc; if (!b || !loc || !loc.start) return;
    const here = pageMarks();
    if (here.length) { b.bookmarks = b.bookmarks.filter((m) => !here.includes(m)); toast("Bookmark removed"); }
    else {
      b.bookmarks = b.bookmarks || [];
      b.bookmarks.push({ cfi: loc.start.cfi, pct: b.readPct || 0, chapter: chapterName(loc.start.href), at: Date.now() });
      toast("Page bookmarked");
    }
    save(); syncBookmark(true);
  }

  // finger / mouse on the page
  let g = null;
  gesture.addEventListener("pointerdown", (e) => {
    if (turn || !cur) return;
    if (pen.on) return penDown(e);
    const r = gesture.getBoundingClientRect();
    g = { id: e.pointerId, x0: e.clientX - r.left, y0: e.clientY - r.top, cx: e.clientX, cy: e.clientY, t: performance.now(), v: 0, lastX: e.clientX, lastT: performance.now(), mode: null };
    try { gesture.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  gesture.addEventListener("pointermove", (e) => {
    if (pen.on) return penMove(e);
    if (!g || e.pointerId !== g.id) return;
    const r = gesture.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const now = performance.now(); g.v = (e.clientX - g.lastX) / Math.max(1, now - g.lastT); g.lastX = e.clientX; g.lastT = now;
    g.x = x; g.y = y;
    if (!g.mode) {
      const dx = x - g.x0, dy = y - g.y0;
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      g.mode = "turn"; g.dir = dx < 0 ? "next" : "prev";
      hidePanels(); if (!room.classList.contains("bare")) snapFull();
      beginTurn(g.dir, g.y0).then((t) => { if (!t) g && (g.mode = "none"); else if (g && g.x !== undefined) follow(); });
      return;
    }
    if (g.mode === "turn") follow();
  });
  let followRaf = 0;
  function follow() { if (!followRaf) followRaf = requestAnimationFrame(() => { followRaf = 0; followNow(); }); }
  function followNow() {
    if (!turn || !turn.ready || !g) return;
    const W = turn.W;
    turn.f = turn.dir === "next" ? Math.min(W, W + (g.x - g.x0)) : Math.max(-W, Math.min(W, -W + (g.x - g.x0)));
    turn.fy = g.y;
    drawTurn(turn.f, turn.fy);
  }
  const release = async (e) => {
    if (pen.on) return penUp();
    if (!g || e.pointerId !== g.id) return;
    const gg = g; g = null;
    if (performance.now() - gg.lastT > 90) gg.v = 0; // a finger that stopped before letting go isn't a flick
    if (gg.mode === "turn") {
      // wait until the turn is set up, then let go
      while (turn && !turn.ready) await new Promise((r) => setTimeout(r, 16));
      if (!turn) return;
      const W = turn.W;
      const complete = turn.dir === "next" ? (turn.f < W * 0.6 || gg.v < -0.35) : (turn.f > -W * 0.6 || gg.v > 0.35);
      return endTurn(complete && !(turn.dir === "next" && gg.v > 0.35) && !(turn.dir === "prev" && gg.v < -0.35));
    }
    if (gg.mode || e.type === "pointercancel") return;
    // a tap: on the small card it goes back to the full page; otherwise edges turn the page, links work, the middle shows the bars
    if (!room.classList.contains("bare")) { hidePanels(); room.classList.add("bare"); return; }
    const W = gesture.clientWidth;
    if (gg.x0 < W * 0.22) return autoTurn("prev");
    if (gg.x0 > W * 0.78) return autoTurn("next");
    const frame = pageFrame();
    if (frame && frame.contentDocument) {
      const fr = frame.getBoundingClientRect();
      const el = frame.contentDocument.elementFromPoint(gg.cx - fr.left, gg.cy - fr.top);
      const a = el && el.closest && el.closest("a[href]");
      if (a) { a.click(); return; }
    }
    if (![...panels].every((p) => p.hidden)) return hidePanels();
    toggleChrome();
  };
  gesture.addEventListener("pointerup", release);
  gesture.addEventListener("pointercancel", release);

  /** The book you picked lifts off the shelf towards you, its cover swings open, the room fades to black.
   *  Resolves (with the overlay) once the screen is black, so the reader can appear underneath. */
  /** The book on screen that stands for `b`: its big cover on the open book page, or its slot on the shelf. */
  function bookOnScreen(b) {
    const slots = [...document.querySelectorAll(".slot")].filter((s) => s.getAttribute("aria-label") === b.title);
    const slot = slots.find((s) => s.classList.contains("front")) || slots[0];
    return document.querySelector("#bookSheet:not([hidden]) .heroBook .book") || (slot && slot.querySelector(".book"));
  }
  // ------------------------------------------------------------------ the book lifting off the shelf and opening, as one continuous motion
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const easeSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const LEAVES = 4, OPEN_END = 2.3; // seconds on the timeline
  /** The overlay with a 3D copy of the book: cover on a hinge, a few loose leaves, the page block with its edge. */
  function bookFx(b) {
    const aspect = Math.max(0.5, Math.min(0.9, b.coverAspect || 2 / 3));
    const H = Math.min(innerHeight * 0.6, 520, (innerWidth * 0.4) / aspect), W = H * aspect;
    // laid out at the biggest size it reaches and scaled down from there, so it never gets blurry as it grows
    const SM = 1.65, W2 = W * SM, H2 = H * SM;
    const cx = innerWidth / 2 - W2 / 2, cy = innerHeight / 2 - H2 / 2, T = Math.max(8, W * 0.09) * SM;
    const cover = b.coverUrl ? `<img alt="" src="${esc(b.coverUrl)}" referrerpolicy="no-referrer">` : `<span class="ofPlain">${esc(b.title)}</span>`;
    const leaves = Array.from({ length: LEAVES }, (_, k) => `<div class="ofLeaf" style="--z:${((0.6 + k * 0.35) * SM).toFixed(2)}px"><i class="lf"></i><i class="lb"></i></div>`).join("");
    const fx = h(`<div class="openFx"><div class="ofDim"></div><div class="ofBook" style="left:${cx}px;top:${cy}px;width:${W2}px;height:${H2}px;--sm:${SM};--T:${T}px;--spine:${b.spineColor || "#334"}">
      <div class="ofEdge"></div><div class="ofPages"><i class="ofGutter"></i></div>${leaves}<div class="ofCover"><div class="ofFront">${cover}<i class="ofShade"></i></div><div class="ofInside"><i class="ofShade"></i></div></div></div><div class="ofBlack"></div></div>`);
    const book = fx.querySelector(".ofBook"), coverEl = fx.querySelector(".ofCover"), leafEls = [...fx.querySelectorAll(".ofLeaf")];
    const dim = fx.querySelector(".ofDim"), black = fx.querySelector(".ofBlack"), edge = fx.querySelector(".ofEdge"), gutter = fx.querySelector(".ofGutter");
    const fShade = fx.querySelector(".ofFront .ofShade"), iShade = fx.querySelector(".ofInside .ofShade");
    // handwriting on every page you see, front and back
    const ar = pageAR((H2 * 0.976) / W2), sd = 11;
    fx.querySelector(".ofPages").style.backgroundImage = pagePic(sd, ar);
    leafEls.forEach((l, k) => { l.querySelector(".lf").style.backgroundImage = pagePic(sd + 100 + k * 2, ar); l.querySelector(".lb").style.backgroundImage = pagePic(sd + 101 + k * 2, ar); });
    let start = { dx: 0, dy: 0, s: 0.25 };
    /** Where the book starts (or ends up): over the copy on the shelf or the book page. */
    const setHome = (src) => {
      const r = src ? src.getBoundingClientRect() : { left: innerWidth / 2 - 30, top: innerHeight / 2 - 45, width: 60, height: 90 };
      start = { dx: r.left + r.width / 2 - (cx + W / 2), dy: r.top + r.height / 2 - (cy + H / 2), s: r.height / H };
    };
    /** Everything at time `p` (seconds) of the opening; closing plays the same timeline backwards. */
    const pose = (p) => {
      // the book simply fades in, growing a little, in the middle of the screen; then it opens
      const lRaw = clamp01(p / 0.55), L = easeSine(lRaw), arc = 0;
      const oRaw = clamp01((p - 0.45) / 1.1), O = easeIO(oRaw);
      const Z = easeIO(clamp01((p - 1.4) / 0.85)), B = easeSine(clamp01((p - 1.85) / 0.45));
      const S = lerp(0.88, 1, L) * (1 + 0.1 * O) * (1 + 0.5 * Z);
      book.style.opacity = L.toFixed(3);
      // centred spread while open, then the camera moves onto the right-hand page
      const tx = (S * W / 2) * O * (1 - Z), ty = 0;
      const ry = 4 * Math.sin(Math.PI * oRaw) * (1 - Z), rx = 0;
      book.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${(S / SM).toFixed(5)}) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      book.style.setProperty("--lift", (0.35 + 0.65 * arc * (1 - O)).toFixed(3));
      const a = 179 * O;
      coverEl.style.transform = `rotateY(${(-a).toFixed(2)}deg) translateZ(${2 * SM}px)`;
      // a few leaves follow the cover over, each a moment later, and settle on top of each other
      leafEls.forEach((l, k) => {
        const d = 0.1 + k * 0.09, t = easeIO(clamp01((oRaw - d) / (1 - d)));
        const bend = Math.sin(Math.PI * t) * 10;
        l.style.transform = `translateZ(var(--z)) rotateY(${(-(178 - k * 0.6) * t).toFixed(2)}deg) skewY(${(bend * 0.08).toFixed(2)}deg)`;
        l.style.setProperty("--curl", (Math.sin(Math.PI * t) * 0.35).toFixed(3));
      });
      // light: the cover darkens as it turns away, its inside brightens as it lands, the spine shadow fades
      fShade.style.opacity = (0.6 * Math.sin((Math.min(a, 90) * Math.PI) / 180)).toFixed(3);
      iShade.style.opacity = (a > 90 ? 0.6 * Math.cos(((a - 90) * Math.PI) / 180) : 0.6).toFixed(3);
      gutter.style.opacity = (0.25 + 0.75 * O).toFixed(3);
      edge.style.opacity = (1 - O).toFixed(3);
      dim.style.opacity = (0.62 * L).toFixed(3);
      black.style.opacity = B.toFixed(3);
    };
    /** Plays the timeline from `p0` to `p1` seconds at real speed `rate`. */
    const play = (p0, p1, rate = 1, onFrame = null) => new Promise((done) => {
      const t0 = performance.now(), dur = (Math.abs(p1 - p0) * 1000) / rate;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        if (onFrame) onFrame();
        pose(p0 + (p1 - p0) * k);
        if (k < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    return { fx, pose, play, setHome };
  }
  async function openingAnim(b) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const A = bookFx(b);
    A.pose(0);
    // draw it once, invisibly, so the pages are ready before anything moves
    A.fx.style.opacity = "0.001";
    holdBackdrop(true);
    document.body.append(A.fx);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    A.fx.style.opacity = "";
    await A.play(0, OPEN_END);
    return A.fx;
  }
  /** Leaving the book: the page fades to black, the open book comes back into view, closes and fades away. */
  async function closingAnim(b, hideReader, after = () => {}) {
    if (!b || matchMedia("(prefers-reduced-motion: reduce)").matches) { hideReader(); after(); return; }
    const A = bookFx(b);
    A.pose(OPEN_END);
    const black = A.fx.querySelector(".ofBlack");
    black.style.transition = "opacity .45s ease"; black.style.opacity = "0";
    A.fx.classList.add("pre");
    holdBackdrop(true);
    document.body.append(A.fx);
    room.classList.add("leaving");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    black.style.opacity = "1";
    await new Promise((r) => setTimeout(r, 470));
    black.style.transition = "";
    hideReader(); room.classList.remove("leaving");
    A.pose(OPEN_END); A.fx.classList.remove("pre");
    await A.play(OPEN_END, 0, 1.05);
    A.fx.remove(); holdBackdrop(false);
    setTimeout(after, 30); // the heavy tidying up waits until the book has closed, so it can't stall the animation
  }
  // ------------------------------------------------------------------ handwriting for the pages: flowing pen strokes made of letter-like shapes that never spell anything
  const GLYPHS = [
    [[0, 0], [0.15, -0.85], [0.42, -1], [0.58, -0.45], [0.66, 0]], // n
    [[0, -1], [0.08, -0.25], [0.32, 0], [0.56, -0.45], [0.62, -1], [0.66, 0]], // u
    [[0, 0], [0.38, -0.45], [0.46, -0.92], [0.22, -0.9], [0.16, -0.3], [0.5, 0]], // e
    [[0, 0], [0.42, -1.5], [0.5, -2.25], [0.26, -2.2], [0.2, -1], [0.36, 0]], // l
    [[0, -0.55], [0.22, -1], [0.5, -0.88], [0.54, -0.3], [0.3, 0], [0.08, -0.4], [0.32, -0.95], [0.66, -0.9]], // o
    [[0, -0.6], [0.3, -1], [0.5, -0.72], [0.42, 0], [0.46, 0.9], [0.3, 1.3], [0.12, 1], [0.42, 0.3], [0.72, 0]], // g
    [[0, 0], [0.18, -0.9], [0.24, -0.2], [0.4, 0]], // i
    [[0, 0], [0.1, -0.9], [0.3, -0.84], [0.36, -1], [0.46, -0.5], [0.56, 0]], // r
    [[0, 0], [0.12, -0.85], [0.3, -1], [0.4, -0.5], [0.42, 0], [0.48, -0.85], [0.66, -1], [0.78, -0.5], [0.86, 0]], // m
    [[0, 0], [0.4, -1.4], [0.46, -2.1], [0.26, -2], [0.22, -0.9], [0.24, 0], [0.5, -0.8], [0.58, -0.1], [0.72, 0]], // h
    [[0, -0.5], [0.3, -1], [0.5, -0.6], [0.48, 0], [0.52, -1.3], [0.56, -2.1], [0.6, -0.4], [0.74, 0]], // d
  ];
  const pageArt = {};
  // the page pictures are the same for every book (stretched to fit), so they're made once, ahead of time
  const pageAR = (ar) => Math.round(ar * 10) / 10;
  // they're turned into plain pictures once, because drawing the handwriting from scratch is slow on a phone
  const pageRaster = {};
  async function rasterPage(seed, ar) {
    const key = seed + ":" + ar.toFixed(2);
    if (pageRaster[key]) return;
    pageRaster[key] = "pending";
    try {
      const src = scriptPage(seed, ar).slice(5, -2), im = new Image();
      im.src = src; await im.decode();
      const w = 760, hgt = Math.round(w * ar), c = document.createElement("canvas"); c.width = w; c.height = hgt;
      c.getContext("2d").drawImage(im, 0, 0, w, hgt);
      const blob = await new Promise((r) => c.toBlob(r, "image/png"));
      pageRaster[key] = blob ? `url("${URL.createObjectURL(blob)}")` : "";
    } catch (e) { pageRaster[key] = ""; }
  }
  const pagePic = (seed, ar) => { const r = pageRaster[seed + ":" + ar.toFixed(2)]; if (r && r !== "pending") return r; rasterPage(seed, ar); return scriptPage(seed, ar); };
  const warmPages = async (ar = pageAR(0.976 * 1.5)) => { const seeds = [11]; for (let k = 0; k < LEAVES; k++) seeds.push(111 + k * 2, 112 + k * 2); for (const sd of seeds) { await rasterPage(sd, ar); await new Promise((r) => setTimeout(r, 30)); } };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => warmPages(), { timeout: 4000 });
  /** One page of handwriting as an SVG picture (`seed` picks the words, `ar` is height / width). */
  function scriptPage(seed, ar) {
    const key = seed + ":" + ar.toFixed(2);
    if (pageArt[key]) return pageArt[key];
    const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const Wp = 200, Hp = Math.round(200 * ar), xh = 3.1, lead = 10.6, left = 20, right = Wp - 18, slant = 0.28;
    let d = "", dots = "";
    let base = 0;
    const pt = (x, yy) => `${(x - (yy - base) * slant).toFixed(2)} ${yy.toFixed(2)}`;
    const curve = (P) => {
      let s = `M${pt(P[0][0], P[0][1])}`;
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
        s += ` C${pt(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${pt(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${pt(p2[0], p2[1])}`;
      }
      return s;
    };
    let y = 30, x = left + 14; // first line indented
    const lines = Math.floor((Hp - 44) / lead);
    for (let ln = 0; ln < lines; ln++, y += lead) {
      base = y;
      const endPara = R() < 0.12 && ln > 2, stop = endPara ? left + 50 + R() * 80 : right;
      while (x < stop - 14) {
        const n = 2 + Math.floor(R() * 5), P = [[x - 1.2, y + 0.2]];
        let gx = x;
        for (let k = 0; k < n; k++) {
          const g = GLYPHS[Math.floor(R() * GLYPHS.length)], sc = xh * (0.92 + R() * 0.16);
          for (const [a, b] of g) P.push([gx + a * sc * 1.05 + (R() - 0.5) * 0.25, y + b * sc + (R() - 0.5) * 0.25]);
          if (g === GLYPHS[6] && R() < 0.8) dots += `<circle cx="${(gx + 0.3 * sc + sc * 1.5 * slant).toFixed(2)}" cy="${(y - sc * 1.5).toFixed(2)}" r=".38"/>`;
          gx += g[g.length - 1][0] * sc * 1.05 + 0.35;
        }
        P.push([gx + 1, y - 0.6]);
        if (gx > stop + 4 && x > left + 20) break; // the word would run off the line
        d += curve(P);
        x = gx + 2.6 + R() * 1.8;
        if (R() < 0.05) { dots += `<circle cx="${(x - 1.8).toFixed(2)}" cy="${y.toFixed(2)}" r=".45"/>`; x += 1.5; }
      }
      x = endPara ? left + 14 : left + (R() - 0.5) * 1.2;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wp} ${Hp}"><g fill="none" stroke="#3a281a" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round" opacity=".88"><path d="${d}"/></g><g fill="#3a281a" opacity=".88">${dots}</g></svg>`;
    pageArt[key] = `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")}")`;
    return pageArt[key];
  }
  /** Pauses the room's moving pieces while the book animates (they'd steal frames), without restyling the page. */
  let held = [];
  function holdBackdrop(on) {
    held.forEach((a) => { try { a.play(); } catch (e) { /* gone */ } }); held = [];
    if (!on) return;
    const bd = document.getElementById("backdrop");
    if (bd && bd.getAnimations) held = bd.getAnimations({ subtree: true }).filter((a) => a.playState === "running");
    held.forEach((a) => a.pause());
  }
  function endOpening(fx) {
    if (!fx || fx._ended) return; fx._ended = true;
    holdBackdrop(false);
    fx.classList.add("reveal"); setTimeout(() => fx.remove(), 650);
  }

  async function open(id) {
    const b = byId(id); if (!b) return;
    const file = await getFile(id).catch(() => null);
    if (!file) { toast("The EPUB for this book isn't on this device. Add it again from the book's page."); return; }
    dispatchEvent(new CustomEvent("shelf:reading", { detail: true })); // the room goes quiet while you read
    const fx = await openingAnim(b);
    if (fx) setTimeout(() => endOpening(fx), 3500); // never leave the screen black
    room.hidden = false; room.classList.add("bare"); hidePanels();
    room.querySelector(".rdTitle").textContent = b.title;
    room.querySelector(".rdLoading").hidden = false;
    room.querySelector(".rdPct").textContent = b.readPct ? Math.round(b.readPct * 100) + "%" : "…";
    document.body.style.overflow = "hidden";
    // starting a book moves it to Reading (only from To read / Did not finish, so Read and your own shelves stay put)
    if (b.status === "to_read" || b.status === "did_not_finish") {
      b.status = "reading";
      if (!b.startedOn) b.startedOn = new Date().toISOString().slice(0, 10);
      save(); render();
      toast("Moved to Reading");
    }
    layoutGesture();
    applyLook();
    try {
      await loadLibs();
      const book = window.ePub(file.data);
      // side margins like Play Books: about 7% of the page each side (epub.js splits the column gap between the two sides)
      const side = Math.round(Math.max(22, Math.min(56, view.clientWidth * 0.07)));
      view.style.setProperty("--rd-side", side + "px");
      const rendition = book.renderTo(view, { width: "100%", height: "100%", spread: "none", flow: "paginated", gap: side * 2, allowScriptedContent: false });
      cur = { id, book, rendition };
      applyLook();
      rendition.on("rendered", (section, v) => { if (v && v.contents) paintMarks(v.contents); });
      rendition.hooks.content.register((contents) => {
        const doc = contents.document;
        typeset(doc, (book.packaging && book.packaging.metadata && book.packaging.metadata.language) || "en");
        doc.addEventListener("keydown", keys);
      });
      rendition.on("relocated", (loc) => {
        const bk = byId(id); if (!bk || !loc || !loc.start) return;
        cur.loc = loc; syncBookmark(); paintAll(); if (!turn) schedulePrime();
        bk.readCfi = loc.start.cfi;
        if (book.locations && book.locations.length()) bk.readPct = book.locations.percentageFromCfi(loc.start.cfi) || 0;
        bk.readAt = Date.now();
        // reaching the last page moves it to Read
        if (bk.status === "reading" && (loc.atEnd || bk.readPct >= 0.995)) {
          bk.status = "read";
          if (!bk.finishedOn) bk.finishedOn = new Date().toISOString().slice(0, 10);
          render();
          toast("Finished! Moved to Read");
          save();
        } else save(true);
        room.querySelector(".rdPct").textContent = book.locations && book.locations.length() ? Math.round(bk.readPct * 100) + "%" : "";
        room.querySelector(".rdScrub").value = (bk.readPct || 0) * 100;
        room.querySelector(".rdChapter").textContent = chapterName(loc.start.href);
        folio(loc);
      });
      await book.ready;
      await rendition.display(b.readCfi || undefined);
      room.querySelector(".rdLoading").hidden = true;
      endOpening(fx);
      layoutGesture();
      // page positions for the percentage: cached per book because working them out takes a few seconds
      const cached = await idb("locs", "readonly", (s) => s.get(id)).catch(() => null);
      if (cached) book.locations.load(cached);
      else { await book.locations.generate(1200); idb("locs", "readwrite", (s) => s.put(book.locations.save(), id)).catch(() => {}); }
      if (!cur || cur.book !== book) return;
      const scrub = room.querySelector(".rdScrub"); scrub.disabled = false;
      const loc = rendition.currentLocation();
      if (loc && loc.start) { const pct = book.locations.percentageFromCfi(loc.start.cfi); scrub.value = pct * 100; room.querySelector(".rdPct").textContent = Math.round(pct * 100) + "%"; }
      folio(loc);
    } catch (e) {
      console.warn(e); endOpening(fx);
      room.querySelector(".rdLoading").textContent = "This file couldn't be opened. It may not be a valid EPUB, or it may be DRM-protected.";
    }
  }

  function close() {
    if (room.hidden || room.classList.contains("leaving")) return;
    const b = cur && byId(cur.id);
    dispatchEvent(new CustomEvent("shelf:reading", { detail: false }));
    const old = cur;
    closingAnim(b, () => {
      // just hide the reader here; anything slow happens after the animation
      if (turn) { turn.layers.forEach((l) => l.remove()); Leaf.stop(); view.style.clipPath = ""; view.style.zIndex = ""; turn = null; }
      setPen(false); ribbon.hidden = true; folioEl.children[0].textContent = folioEl.children[1].textContent = ""; clearTimeout(primeTimer); dropPrime();
      cur = null; room.hidden = true; document.body.style.overflow = "";
      room.querySelector(".rdLoading").textContent = "Opening…";
      room.querySelector(".rdScrub").disabled = true;
    }, () => {
      if (old) { try { old.book.destroy(); } catch (e) { /* ignore */ } }
      if (!cur) [...view.children].forEach((n) => { if (!n.classList.contains("rdRibbon")) n.remove(); });
      render();
    });
  }
  function keys(e) {
    if (room.hidden || !cur) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); autoTurn("next"); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); autoTurn("prev"); }
    else if (e.key === "Escape") { if (![...panels].every((p) => p.hidden)) hidePanels(); else close(); }
  }
  document.addEventListener("keydown", keys, true);
  room.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]") && e.target.closest("[data-a]").dataset.a; if (!a) return;
    if (a === "close") close();
    else if (a === "aa") { drawAa(); showPanel("aa"); }
    else if (a === "toc") { drawToc(); showPanel("toc"); }
    else if (a === "pen") setPen(!pen.on);
    else if (a === "bookmark") toggleBookmark();
    else if (a === "music") { drawMusic(); showPanel("music"); if (window.ShelfMusic) window.ShelfMusic.refresh(); }
  });
  room.querySelector(".rdScrub").onchange = (e) => {
    if (!cur || !cur.book.locations.length()) return;
    cur.rendition.display(cur.book.locations.cfiFromPercentage(+e.target.value / 100));
  };

  // ------------------------------------------------------------------ the "Read" box on a book's page
  /** Fills `box` with read / add-file controls. `stage` keeps the Play Books link in the book's draft. */
  function readBox(box, b, stage) {
    const pct = b.readPct ? Math.round(b.readPct * 100) : 0;
    const playLink = b.playBooksUrl || "";
    box.replaceChildren(h(`<div class="readBox">
      ${b.hasEpub ? `<button class="btn primary readGo">${pct ? `Continue reading · ${pct}%` : "Start reading"}</button>
        <div class="row"><label class="btn small" style="cursor:pointer">Replace EPUB<input type="file" accept=".epub,application/epub+zip" hidden></label><button class="btn small danger readDel">Remove EPUB</button></div>
        <p class="hint">${esc(b.epubName || "EPUB")} · kept on this device only</p>`
      : `<label class="btn primary" style="cursor:pointer;align-self:flex-start">Add the EPUB<input type="file" accept=".epub,application/epub+zip" hidden></label>
        <p class="hint">Pick the .epub file from your phone. It stays on this device and opens right here.</p>`}
      <details ${playLink ? "open" : ""}><summary class="hint" style="cursor:pointer">Or open it in Google Play Books</summary>
        <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input class="input" id="pbLink" placeholder="Paste the book's Play Books link" value="${esc(playLink)}" inputmode="url">${playLink ? `<a class="btn small" href="${esc(playLink)}" target="_blank" rel="noopener">Open</a>` : ""}</div>
        <p class="hint" style="margin-top:6px">In Play Books, open the book's page, tap Share and copy the link.</p></details>
    </div>`));
    const go = box.querySelector(".readGo"); if (go) go.onclick = () => open(b.id);
    const del = box.querySelector(".readDel");
    if (del) del.onclick = async () => {
      if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Tap again to remove"; return; }
      await removeFile(b.id); toast("EPUB removed from this device"); readBox(box, byId(b.id), stage);
    };
    const inp = box.querySelector('input[type="file"]');
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      if (!/\.epub$/i.test(f.name) && f.type !== "application/epub+zip") { toast("That isn't an .epub file."); return; }
      try { await storeFile(b.id, f); toast("EPUB added. Tap Start reading."); readBox(box, byId(b.id), stage); }
      catch (e) { toast("Couldn't keep that file. Your browser storage may be full."); }
    };
    const link = box.querySelector("#pbLink");
    link.oninput = () => stage({ playBooksUrl: link.value.trim() || null }, false);
  }

  window.ShelfReader = { open, readBox, importEpub, storeFile };
})();
