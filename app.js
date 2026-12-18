/* Shelf: a personal virtual bookshelf. Everything is stored in this browser (localStorage). */
(() => {
  "use strict";

  // ---------------------------------------------------------------- appearance
  const ROOM_UI = new Set(["libraryStacks", "study", "teaNight", "castleIvy", "witchTower", "night", "loftDusk", "cabinNight", "cottageRoses", "galleryWall", "damask", "greenDamask", "enchanted", "closet", "bratz", "mhFrankie", "mhDraculaura", "mhClawdeen", "mhCleo", "mhLagoona", "mhGhoulia", "mhAbbey"]);
  const THEMES = {
    graphite: { label: "Graphite", t: ["#131318", "#eeedf3", "#1c1c23", "#1f1f27", "#24242c", "#8e8c9c", "#2d2d37", "#2c2c36", "#3a3a46", "dark"] },
    midnight: { label: "Midnight", t: ["#0e1424", "#e8edf8", "#161e33", "#18213a", "#1c2640", "#8592b0", "#26314f", "#253153", "#33405f", "dark"] },
    plum: { label: "Plum", t: ["#1a1220", "#f2e9f4", "#241a2c", "#281d31", "#2c2134", "#a08fa8", "#3a2c44", "#372a42", "#4a3a55", "dark"] },
    forest: { label: "Forest", t: ["#0f1714", "#e7f0ea", "#16211c", "#19251f", "#1d2a24", "#869a8e", "#26362e", "#24352c", "#33463c", "dark"] },
    paper: { label: "Paper", t: ["#f4f0e8", "#22201c", "#ebe5d9", "#faf7f1", "#e6dfd1", "#77705f", "#ddd4c3", "#e1d8c7", "#d3c9b5", "light"] },
    blush: { label: "Blush", t: ["#f7eeee", "#2a1e20", "#efe2e3", "#fcf6f6", "#ead9db", "#85696d", "#e2cfd1", "#e7d4d6", "#d9c2c5", "light"] },
  };
  const D = window.Decor;
  // v575 (osamu): each ready-made look's own lettering, [title font, text font] (the same fonts its header and pills use),
  // for its menus and for its name on its tile in the Looks list
  const LOOK_FONTS = {
    cabin: ["'Christmas Mallow', 'Fredoka', system-ui, sans-serif", "'Christmas Mallow', 'Fredoka', system-ui, sans-serif"],
    library: ["'Concave Tuscan Fill', 'Cinzel', Georgia, serif", "'Concave Tuscan Fill', 'Cinzel', Georgia, serif"],
    loft: ["'Brick Edgie', 'Oswald', 'Inter Tight', sans-serif", "'Brick Edgie', 'Oswald', 'Inter Tight', sans-serif"],
    starry: ["'Alegro Star', 'DM Serif Display', Georgia, serif", "'Alegro Star', 'DM Serif Display', Georgia, serif"],
    cottage: ["'Nuances Affection', 'IM Fell English', Georgia, serif", "'Nuances Affection', 'IM Fell English', Georgia, serif"],
    candle: ["'Abril Fatface', Georgia, serif", "'Cormorant Garamond', Georgia, serif"],
    vampire: ["'Pirata One', Georgia, serif", "'Cormorant Garamond', Georgia, serif"],
    victorian: ["'Gingerbread Victorian', 'IM Fell English', Georgia, serif", "'Gingerbread Victorian', 'IM Fell English', Georgia, serif"],
    castle: ["'Blackwood Castle', 'Cinzel', Georgia, serif", "'Blackwood Castle', 'Cinzel', Georgia, serif"],
    bordello: ["'English Gothic', 'IM Fell English', Georgia, serif", "'English Gothic', 'IM Fell English', Georgia, serif"],
    forest: ["'Holwyn Dream', 'Cormorant Garamond', Georgia, serif", "'Holwyn Dream', 'Cormorant Garamond', Georgia, serif"],
    academia: ["'Moms Typewriter', 'Courier Prime', 'Courier New', monospace", "'Moms Typewriter', 'Courier Prime', 'Courier New', monospace"],
    teahouse: ["'Manglo', 'DM Serif Display', Georgia, serif", "'Manglo', 'DM Serif Display', Georgia, serif"],
    witch: ["'IM Fell English SC', 'IM Fell English', Georgia, serif", "'IM Fell English', Georgia, serif"],
    closet: ["'Princess Frog', 'Cinzel', Georgia, serif", "'Princess Frog', 'Cinzel', Georgia, serif"],
    bratz: ["'Kenan Kel', 'Fredoka', system-ui, sans-serif", "'Kenan Kel', 'Fredoka', system-ui, sans-serif"],
    winxBloom: ["'Wildyrus', 'Fredoka', system-ui, sans-serif", "'Wildyrus', 'Fredoka', system-ui, sans-serif"],
    winxStella: ["'StarshineMF', 'Fredoka', system-ui, sans-serif", "'StarshineMF', 'Fredoka', system-ui, sans-serif"],
    winxFlora: ["'Hojas de Plata', 'Fredoka', system-ui, sans-serif", "'Hojas de Plata', 'Fredoka', system-ui, sans-serif"],
    winxMusa: ["'Rock Electric', 'Fredoka', system-ui, sans-serif", "'Rock Electric', 'Fredoka', system-ui, sans-serif"],
    winxTecna: ["'Recombo Square', 'Fredoka', system-ui, sans-serif", "'Recombo Square', 'Fredoka', system-ui, sans-serif"],
    winxAisha: ["'Viney Times', 'Fredoka', system-ui, sans-serif", "'Viney Times', 'Fredoka', system-ui, sans-serif"],
    mhFrankie: ["'MH Frankie', 'Fredoka', system-ui, sans-serif", "'Fredoka', system-ui, sans-serif"],
    mhDraculaura: ["'MH Draculaura', 'Fredoka', system-ui, sans-serif", "'MH Draculaura', 'Fredoka', system-ui, sans-serif"],
    mhClawdeen: ["'MH Clawdeen', 'Fredoka', system-ui, sans-serif", "'MH Clawdeen', 'Fredoka', system-ui, sans-serif"],
    mhCleo: ["'MH Cleo', 'Fredoka', system-ui, sans-serif", "'MH Cleo', 'Fredoka', system-ui, sans-serif"],
    mhLagoona: ["'MH Lagoona', 'Fredoka', system-ui, sans-serif", "'MH Lagoona Plain', 'Fredoka', system-ui, sans-serif"],
    mhGhoulia: ["'MH Ghoulia', 'Fredoka', system-ui, sans-serif", "'MH Ghoulia', 'Fredoka', system-ui, sans-serif"],
    mhAbbey: ["'MH Abbey', 'Fredoka', system-ui, sans-serif", "'Fredoka', system-ui, sans-serif"]
  };
  const NO_OBJECTS = true; // v435 (osamu, 2026-11-19): no shelf objects at all, only books (lights and shelf trims stay)
  Object.assign(THEMES, D.PALETTES);
  const ACCENTS = ["#f2c76b", "#ef7b6c", "#e889b5", "#a98bf0", "#6fb6f2", "#6fd3b0", "#c7e05d", "#f4f1ea"];
  const SHELVES = [
    ["Slate", "#34343f"], ["Oak", "#b48452"], ["Walnut", "#5b3a24"], ["Birch", "#e4d6bd"],
    ["White", "#eeece8"], ["Black", "#0b0b0d"], ["Sage", "#7d9580"], ["Rose", "#c99aa0"],
  ];
  const FONTS = {
    classic: { cw: 0.5, label: "Classic serif", family: "'Playfair Display', Georgia, serif", weight: 600, upper: false },
    garamond: { cw: 0.45, label: "Garamond", family: "'Cormorant Garamond', Georgia, serif", weight: 600, upper: false },
    baskerville: { cw: 0.56, label: "Baskerville", family: "'Libre Baskerville', Georgia, serif", weight: 400, upper: false },
    display: { cw: 0.5, label: "Display serif", family: "'DM Serif Display', Georgia, serif", weight: 400, upper: false },
    fat: { cw: 0.56, label: "Fat serif", family: "'Abril Fatface', Georgia, serif", weight: 400, upper: false },
    roman: { cw: 0.66, label: "Roman capitals", family: "'Cinzel', Georgia, serif", weight: 600, upper: false },
    modern: { cw: 0.52, label: "Modern sans", family: "'Bricolage Grotesque', 'Inter Tight', sans-serif", weight: 600, upper: false },
    sans: { cw: 0.52, label: "Clean sans", family: "'Inter Tight', system-ui, sans-serif", weight: 500, upper: false },
    geometric: { cw: 0.56, label: "Geometric", family: "'Space Grotesk', system-ui, sans-serif", weight: 500, upper: false },
    condensed: { cw: 0.42, label: "Condensed", family: "'Oswald', 'Inter Tight', sans-serif", weight: 500, upper: false },
    bold: { cw: 0.42, label: "Tall capitals", family: "'Bebas Neue', 'Inter Tight', sans-serif", weight: 400, upper: true },
    script: { cw: 0.4, label: "Handwritten", family: "'Caveat', cursive", weight: 600, upper: false },
    typewriter: { cw: 0.6, label: "Typewriter", family: "'Courier Prime', 'Courier New', monospace", weight: 700, upper: false },
    fell: { cw: 0.5, label: "Old print", family: "'IM Fell English', Georgia, serif", weight: 400, upper: false },
    gothic: { cw: 0.46, label: "Gothic", family: "'Pirata One', 'Cinzel', serif", weight: 400, upper: false },
  };
  /* v465 (osamu: "as soon as I add a book the spine is done and matches it, the font as well"): the lettering is chosen from
     what the book is. Open Library's subjects for the work are matched against these, first match wins; then the year. */
  const GENRE_FONTS = [
    [/horror|ghost|vampire|gothic|haunted|supernatural|occult|zombie|demon/i, "gothic", "none"],
    [/fantasy|dragon|magic|wizard|fairy tale|fairies|mytholog|elves|sword/i, "roman", "upper"],
    [/science fiction|sci-fi|space|dystopia|robot|cyberpunk|time travel|aliens/i, "geometric", "upper"],
    [/thriller|suspense|crime|detective|mystery|murder|spy|espionage|serial killer|psycholog.*fiction/i, "bold", "upper"],
    [/romance|love stor|romantic|love$/i, "display", "none"],
    [/poetry|poems/i, "garamond", "none"],
    [/humou?r|comic|funny|satire/i, "fat", "none"],
    [/young adult|juvenile|teen|coming of age|high school/i, "modern", "none"],
    [/biograph|memoir|history|self-help|business|psychology|philosophy|science|essays|nonfiction|non-fiction/i, "condensed", "upper"],
    [/classic|literature|literary|victorian|19th century|18th century/i, "baskerville", "none"],
  ];
  function genreFont(subjects, year) {
    const all = (subjects || []).join(" | ");
    for (const [re, f, c] of GENRE_FONTS) if (re.test(all)) return { font: f, tcase: c };
    if (year && year < 1940) return { font: "fell", tcase: "none" };
    return { font: "classic", tcase: "none" };
  }
  const SIZES = { small: ["Small", 0.86], regular: ["Regular", 1], large: ["Large", 1.1] };
  const BUILTIN_SHELVES = [["reading", "Reading"], ["to_read", "To read"], ["read", "Read"], ["did_not_finish", "Did not finish"]];
  /** Built-in shelves (they drive started/finished dates) plus the ones you make. Any shelf can be renamed. */
  const shelves = () => [
    ...BUILTIN_SHELVES.map(([k, l]) => [k, (state.settings.shelfNames || {})[k] || l]),
    ...(state.settings.customShelves || []),
  ];
  const shelfLabel = (k) => (shelves().find((x) => x[0] === k) || [k, "Shelf"])[1];
  /* v592 (osamu: "Have separate shelfs for different genres... the main page will be the one with the different genre
     shelves"): every book sits on one genre shelf on the main page. Its reading status (Reading / To read / Read / Did not
     finish, plus any shelves made before v592) is only seen through the status buttons. The genre comes from Open Library's
     subjects for the work (first match in this order wins) unless it was picked by hand on the book page (b.genre). */
  const BUILTIN_GENRES = [
    ["horror", "Horror", /horror|ghost stor|vampire|haunted|supernatural|occult|zombie|demonolog|gothic fiction/i],
    ["scifi", "Science fiction", /science fiction|sci-fi|dystopia|robots|cyberpunk|time travel|space opera|extraterrestrial/i],
    ["fantasy", "Fantasy", /fantasy|dragons|magic|wizards|fairy tales|fairies|mytholog|elves|witches/i],
    ["mystery", "Mystery & thriller", /thriller|suspense|crime|detective|mystery|murder|spy stor|espionage/i],
    ["romance", "Romance", /romance|love stor|romantic/i],
    ["historical", "Historical fiction", /historical fiction|fiction, historical/i],
    ["ya", "Young adult", /young adult|juvenile fiction|teen fiction|coming of age/i],
    ["poetry", "Poetry", /poetry|poems/i],
    ["classics", "Classics", /classic literature|classics|19th century|18th century|victorian/i],
    ["nonfiction", "Non-fiction", /biograph|memoir|self-help|business|philosophy|essays|nonfiction|non-fiction|^history|\| history|popular works/i],
    ["fiction", "Fiction", /fiction|novel|literature/i],
    ["other", "Other", null],
  ];
  const genres = () => [
    ...BUILTIN_GENRES.map(([k, l]) => [k, (state.settings.genreNames || {})[k] || l]),
    ...(state.settings.customGenres || []),
  ];
  const genreOf = (b) => (b.genre && genres().some(([k]) => k === b.genre) ? b.genre : b.autoGenre || "other");
  function genreFromSubjects(subjects) {
    const all = (subjects || []).join(" | ");
    if (!all) return "other";
    for (const [k, , re] of BUILTIN_GENRES) if (re && re.test(all)) return k;
    return "other";
  }

  const hexRe = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
  const lum = (hex) => {
    const m = hexRe.exec(hex); if (!m) return 0.3;
    const [r, g, b] = [m[1], m[2], m[3]].map((h) => { const c = parseInt(h, 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const mix = (hex, to, a) => {
    const m = hexRe.exec(hex), n = hexRe.exec(to); if (!m || !n) return hex;
    return "#" + [1, 2, 3].map((i) => Math.round(parseInt(m[i], 16) * (1 - a) + parseInt(n[i], 16) * a).toString(16).padStart(2, "0")).join("");
  };
  const inkOn = (hex) => (lum(hex) > 0.4 ? "#1b1508" : "#ffffff");
  // Pick whichever ink reads better on this spine (WCAG contrast), not a fixed brightness cut-off.
  // v465: the lettering colour the cover itself uses (measured with the spine colour), if it still reads on the spine
  const contrast = (a, b) => { const x = lum(a) + 0.05, y = lum(b) + 0.05; return x > y ? x / y : y / x; };
  // v469 (osamu: "the spines are hideous"): the v465-467 automatic layouts, genre fonts and cover lettering colours are off
  // again until osamu shows the look they want; books get the plain spine of before (cover colour, title, surname)
  const FANCY_SPINES = false;
  const coverInk = (b) => (FANCY_SPINES && b && !b.spineManual && b.titleInk && contrast(b.titleInk, b.spineColor) >= 4 ? b.titleInk : spineInk(b && b.spineColor));
  const spineInk = (hex) => { const L = lum(hex), dark = (L + 0.05) / (lum("#2a1d14") + 0.05), light = (lum("#f5ead8") + 0.05) / (L + 0.05); return dark >= light ? "#2a1d14" : "#f5ead8"; };

  /** A whole colour scheme worked out from one background colour (for "Your colour"). */
  function derivePalette(bg) {
    const dark = lum(bg) < 0.3, fg = dark ? "#f3ede4" : "#221c16";
    const lift = (a) => mix(bg, dark ? "#ffffff" : "#000000", a);
    return [bg, fg, lift(0.05), dark ? lift(0.07) : mix(bg, "#ffffff", 0.55), lift(0.09), mix(fg, bg, 0.45), lift(0.15), lift(0.13), lift(0.24), dark ? "dark" : "light"];
  }
  const paletteOf = (s) => (s.theme === "custom" && s.customBg ? derivePalette(s.customBg) : (THEMES[s.theme] || THEMES.graphite).t);

  function applyAppearance() {
    const s = state.settings;
    const [bg, fg, surface, popup, muted, mutedFg, border, hover, starEmpty, scheme] = paletteOf(s);
    const r = document.documentElement.style;
    const set = (k, v) => r.setProperty(k, v);
    set("--background", bg); set("--foreground", fg); set("--surface", surface); set("--popup", popup);
    set("--muted", muted); set("--muted-fg", mutedFg); set("--border", border); set("--hover", hover); set("--star-empty", starEmpty);
    set("--primary", s.accent); set("--primary-fg", inkOn(s.accent));
    set("--shelf-color", s.shelf); set("--shelf-top", mix(s.shelf, "#ffffff", 0.14)); set("--shelf-edge", mix(s.shelf, "#000000", 0.3));
    // shelf material: a lit top edge, a darker underside, then the grain over the base colour
    const mat = D.MATERIALS[s.shelfMat] || D.MATERIALS.paint;
    set("--plank-bg", mat.base
      // the board's profile: its top face catching the light, a rounded front edge with a crisp highlight, the front face
      // turning away from the light, and a dark lower arris
      ? ["linear-gradient(180deg, rgba(255,255,255,.2) 0, rgba(255,255,255,.12) 2.5px, rgba(0,0,0,.14) 3px, rgba(255,255,255,.34) 3.6px, rgba(255,255,255,.12) 4.6px, rgba(255,255,255,0) 7px, rgba(0,0,0,0) 45%, rgba(0,0,0,.3) 88%, rgba(0,0,0,.55) 100%)", ...(mat.sheen ? ["linear-gradient(90deg, rgba(255,255,255,0) 8%, rgba(255,245,230,.08) 30%, rgba(255,255,255,0) 46%, rgba(255,245,230,.05) 72%, rgba(255,255,255,0) 90%)"] : []), ...mat.tex(), mat.base].join(",")
      : "linear-gradient(180deg, var(--shelf-top) 0, var(--shelf-top) 3px, var(--shelf-color) 3px, var(--shelf-color) 11px, var(--shelf-edge) 100%)");
    // the shelf's top surface, seen a little from above: things stand on it, a bit back from the front edge
    set("--plank-top", mat.base ? [...mat.tex(), mat.base].join(",") : "var(--shelf-color)");
    document.documentElement.dataset.mat = s.shelfMat || "paint";
    // backdrop: if it fights the colour scheme (a dark wall behind light text…), veil it so words stay readable
    const bd = D.BACKDROPS[s.backdrop] || D.BACKDROPS.none;
    const veil = bd.tone && bd.tone !== scheme ? [`linear-gradient(${bg}cc, ${bg}cc)`] : [];
    const vignette = bd.tone ? ["radial-gradient(ellipse 120% 90% at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.28))"] : [];
    set("--backdrop", [...veil, ...vignette, bd.css()].join(","));
    document.documentElement.dataset.bd = bd.tone ? "1" : "";
    document.documentElement.dataset.bdk = s.backdrop || "";
    // v463: rooms whose buttons, pills, search bar and titles are made of the room's own materials (style.css, html[data-ui])
    { const r = document.documentElement; if (ROOM_UI.has(s.backdrop || "")) r.dataset.ui = "1"; else delete r.dataset.ui; }
    // v575 (osamu): the menus' big headings (Customize, the book page...) are in the room's own title font. Minimal keeps its own.
    { const r = document.documentElement, f = LOOK_FONTS[s.lookKey || (Object.entries(D.LOOKS).find(([, L]) => L.set.backdrop === s.backdrop && L.set.theme === s.theme) || ["minimal"])[0]];
      if (f) { r.dataset.mfont = "1"; r.style.setProperty("--mT", f[0]); r.style.setProperty("--mB", f[1]); }
      else { delete r.dataset.mfont; r.style.removeProperty("--mT"); r.style.removeProperty("--mB"); } }
    // v459 (osamu): the header shows the look's name ("Shelf" on Minimal)
    const lk = s.lookKey || (Object.entries(D.LOOKS).find(([, L]) => L.set.backdrop === s.backdrop && L.set.theme === s.theme) || ["minimal"])[0];
    const ttl = document.querySelector(".header .title, h1.title"), name = lk !== "minimal" && D.LOOKS[lk] ? D.LOOKS[lk].label : "Shelf";
    if (ttl && ttl.textContent !== name) { ttl.textContent = name; ttl.dataset.text = name; ttl.classList.toggle("long", name.length > 11); }
    // moving pieces of the backdrop (falling stars, floating lights); only rebuilt when they change, so they never restart
    const bdEl = document.getElementById("backdrop"), fx = bd.fx || "";
    if (bdEl && bdEl.dataset.fx !== fx) { bdEl.dataset.fx = fx; bdEl.innerHTML = fx ? D.backdropFx(fx) : ""; }
    set("--font-display", (D.HEAD_FONTS[s.headFont] || D.HEAD_FONTS.bricolage)[1]);
    r.setProperty("color-scheme", scheme);
    document.querySelector('meta[name="theme-color"]').setAttribute("content", bg);
  }

  // ---------------------------------------------------------------- storage
  const KEY = "shelf.v1";
  const DEFAULT_SETTINGS = { theme: "graphite", accent: "#f2c76b", shelf: "#34343f", finish: "matte", spineFont: "classic", shelfMat: "paint", backdrop: "none", lights: { style: "none", colour: "warm", on: false }, headFont: "bricolage", looks: [] };
  const SEED = [
    { title: "Dracula", author: "Bram Stoker", coverUrl: "https://covers.openlibrary.org/b/id/12216503-L.jpg", olKey: "/works/OL85892W", pageCount: 384, status: "to_read", coverAspect: 0.636 },
    { title: "L'Amant", author: "Marguerite Duras", coverUrl: "https://covers.openlibrary.org/b/id/5401955-L.jpg", olKey: null, pageCount: 128, status: "to_read", coverAspect: 0.637 },
  ];

  function newBook(p) {
    return {
      id: p.id || Date.now() + Math.floor(Math.random() * 1000),
      title: p.title, author: p.author || "", coverUrl: p.coverUrl || null, olKey: p.olKey || null,
      pageCount: p.pageCount || null, year: p.year || null, status: p.status || "to_read",
      rating: null, review: "", summary: p.summary || "", spineColor: p.spineColor || pickColor(p.title),
      coverAspect: p.coverAspect || null, finish: p.finish || state.settings.finish,
      spineText: "", spineFont: null, spineSize: null, size: "regular",
      startedOn: p.status === "reading" ? today() : null, finishedOn: p.status === "read" ? today() : null,
      addedAt: new Date().toISOString(),
    };
  }
  const today = () => new Date().toISOString().slice(0, 10);
  const pickColor = (s) => {
    const palette = ["#7a1d1d", "#2d4a3e", "#2f5d8a", "#5b3a6e", "#b5482a", "#3b4a5c", "#8a6d2f", "#4f2a3a"];
    let h = 0; for (const c of s || "") h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  };

  const state = { books: [], settings: { ...DEFAULT_SETTINGS }, shelf: "all", filter: "" };
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        state.books = Array.isArray(d.books) ? d.books : [];
        state.settings = { ...DEFAULT_SETTINGS, ...(d.settings || {}) };
        // v379: the cottage look no longer hangs flower lamps by default; take them off shelves once (still addable from ✦)
        if (!state.settings.cotLampsOff) {
          const sd = state.settings.shelfDecor || {};
          Object.values(sd).forEach((z) => { const c = z && z.lightsBy && z.lightsBy.cottage; if (c && Array.isArray(c.styles)) c.styles = c.styles.filter((k) => k !== "cottageLotus"); if (c && c.style === "cottageLotus") c.style = c.styles && c.styles[0] || "none"; });
          state.settings.cotLampsOff = true;
        }
        // v430: the pencil cup was removed; a saved closet that named it as its room object uses the lamp (which carries the set)
        { const fix = (st) => { if (st && st.ornament && st.ornament.kind === "pencilCup") st.ornament = { ...st.ornament, kind: "lipstickLamp" }; };
          fix(state.settings); (state.settings.looks || []).forEach((L) => fix(L && L.set)); }
        // v427 (osamu): the app always opens on the Minimal look; any other look is picked from Customize each time
        const st_ = state.settings, onOther = st_.lookKey ? st_.lookKey !== "minimal" : !!(st_.backdrop && st_.backdrop !== "none");
        if (onOther && D && D.LOOKS && D.LOOKS.minimal) {
          const sd = Object.fromEntries(Object.entries(st_.shelfDecor || {}).map(([k, v]) => { const { lightsOn, ...rest } = v || {}; return [k, rest]; }));
          state.settings = { ...st_, ...JSON.parse(JSON.stringify(D.LOOKS.minimal.set)), shelfDecor: sd, lookKey: "minimal", lastLook: st_.lookKey || st_.lastLook || null, lookRecent: st_.lookKey && st_.lookKey !== "minimal" ? [st_.lookKey, ...(st_.lookRecent || []).filter((x) => x !== st_.lookKey)] : st_.lookRecent };
        }
        return;
      }
    } catch (e) { console.warn("Could not read saved shelf", e); }
    state.books = SEED.map((b, i) => newBook({ ...b, id: i + 1 }));
    save();
  }


  // v428: every picture a look needs (its wall, and the painted shelf, trims and lights its stylesheet rules name), fetched ahead
  // of time at low priority, so picking it later only waits for what is already in the browser's cache
  const warmed = new Set(); let warmQueue = [], warmBusy = false;
  function lookUrls(k) {
    const L = D.LOOKS[k] || (k.startsWith("mine:") && ((state.settings.looks || []).find((x) => "mine:" + x.id === k) || {})); if (!L || !L.set) return [];
    const bdk = L.set.backdrop || "", urls = new Set(), re = /url\(["']?([^"')]+)["']?\)/g;
    const B = D.BACKDROPS && D.BACKDROPS[bdk];
    if (B && typeof B.css === "function") { try { for (const m of B.css().matchAll(re)) urls.add(new URL(m[1], location.href).href); } catch (e) { /* no picture */ } }
    if (bdk) {
      const tag = `data-bdk="${bdk}"`;
      const walk = (rules, base) => { for (const r of rules) { if (r.cssRules && !r.selectorText) { walk(r.cssRules, base); continue; } if (r.selectorText && r.selectorText.includes(tag)) for (const m of r.cssText.matchAll(re)) if (!m[1].startsWith("data:")) urls.add(new URL(m[1], base).href); } };
      for (const sh of document.styleSheets) { try { walk(sh.cssRules, sh.href || location.href); } catch (e) { /* another site's sheet */ } }
    }
    return [...urls].filter((u) => !/\.(mp4|webm)(\?|$)/.test(u));
  }
  function warmLook(k, first) {
    if (!k || warmed.has(k)) return; warmed.add(k);
    const list = lookUrls(k); if (first) warmQueue.unshift(...list); else warmQueue.push(...list);
    pumpWarm();
  }
  function pumpWarm() {
    if (warmBusy || !warmQueue.length) return;
    warmBusy = true; const u = warmQueue.shift(), im = new Image();
    try { im.fetchPriority = "low"; } catch (e) { /* older browsers */ }
    im.onload = im.onerror = () => { warmBusy = false; setTimeout(pumpWarm, 30); };
    im.src = u;
  }
  function warmLooks(current, last) {
    const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return; // spare a slow or capped connection
    if (last && last !== current) warmLook(last, true);
    for (const k of Object.keys(D.LOOKS)) if (k !== current) warmLook(k);
  }
  // v427 (osamu: picking a theme must open smoothly, no glitches): the page dips softly to dark, the new look is built behind
  // the veil, and the veil lifts only once its pictures are loaded and the shelves have drawn, so nothing pops in piece by piece
  // v577: change look from outside the Customize sheet (the Monster High girl pills), the same way the Looks list does
  function switchLook(key) {
    const s = state.settings, L = D.LOOKS[key]; if (!L || lookId() === key) return;
    const shelfDecor = Object.fromEntries(Object.entries(s.shelfDecor || {}).map(([k, v]) => { const { lightsOn, ...rest } = v; return [k, rest]; }));
    const patch = { ...JSON.parse(JSON.stringify(L.set)), shelfDecor, lookKey: key, lastLook: key, lookRecent: [key, ...(s.lookRecent || []).filter((x) => x !== key)].slice(0, 40) };
    lookVeil(() => { Object.assign(state.settings, patch); save(); render(); });
  }
  function lookVeil(apply, after) {
    const v = document.createElement("div"); v.className = "lookVeil"; document.body.append(v);
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add("on")));
    setTimeout(async () => {
      try { apply(); } catch (e) { console.warn("look change failed", e); }
      try { await lookPictures(1600); } catch {}
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))));
      v.classList.remove("on"); v.classList.add("off"); setTimeout(() => v.remove(), 520);
      if (after) after();
    }, 220);
  }
  // every picture the page now uses: <img>s and CSS backgrounds (walls, painted shelves and trims, lights), loaded and decoded
  function lookPictures(cap) {
    const urls = new Set(), imgs = [];
    const grab = (bg) => { if (bg && bg !== "none") for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!m[1].startsWith("data:")) urls.add(m[1]); };
    for (const el of [document.documentElement, document.body, ...document.querySelectorAll("#backdrop, #backdrop *, .shelf, .shelf *")]) {
      if (el.tagName === "IMG") { if (!el.complete) imgs.push(el); continue; }
      if (el.closest && el.closest(".slot")) continue; // the flat books are only the touch layer now
      grab(getComputedStyle(el).backgroundImage); grab(getComputedStyle(el, "::before").backgroundImage); grab(getComputedStyle(el, "::after").backgroundImage);
    }
    const jobs = [...urls].map((u) => { const im = new Image(); im.src = u; return im.decode().catch(() => {}); });
    imgs.forEach((im) => jobs.push(new Promise((r) => { im.addEventListener("load", r, { once: true }); im.addEventListener("error", r, { once: true }); })));
    return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, cap))]);
  }
  // ---------------------------------------------------------------- undo / redo
  // Every save remembers how things were just before, so any change (a rating, a spine colour, a deleted
  // book, a highlight) can be stepped back. Saves made by the app itself (reading position, cover
  // measuring) pass quiet=true and don't count as steps. Reading position is never rolled back.
  const undoStack = [], redoStack = [];
  let lastSnap = null;
  const snapOf = () => JSON.stringify({ books: state.books, settings: state.settings });
  const KEEP = ["readCfi", "readPct", "readAt"];
  let localUndo = null; // an open book page offers its own unsaved-edit history first
  let redrawOpen = null; // redraws the open sheet after an undo
  function restore(snap) {
    const d = JSON.parse(snap), now = new Map(state.books.map((b) => [b.id, b]));
    d.books.forEach((b) => { const c = now.get(b.id); if (c) KEEP.forEach((k) => { if (k in c) b[k] = c[k]; }); });
    state.books = d.books;
    state.settings = { ...d.settings, recentColors: state.settings.recentColors, lookRecent: state.settings.lookRecent, lastLook: state.settings.lastLook };
    lastSnap = snapOf();
    write(); render();
    if (redrawOpen) redrawOpen();
    window.dispatchEvent(new Event("shelf:restored"));
  }
  function undo() {
    if (localUndo && localUndo.canUndo()) { localUndo.undo(); return refreshUndo(); }
    if (!undoStack.length) return toast("Nothing to undo");
    redoStack.push(snapOf()); restore(undoStack.pop()); toast("Undone"); refreshUndo();
  }
  function redo() {
    if (localUndo && localUndo.canRedo()) { localUndo.redo(); return refreshUndo(); }
    if (!redoStack.length) return toast("Nothing to redo");
    undoStack.push(snapOf()); restore(redoStack.pop()); toast("Redone"); refreshUndo();
  }
  const canUndo = () => !!((localUndo && localUndo.canUndo()) || undoStack.length);
  const canRedo = () => !!((localUndo && localUndo.canRedo()) || redoStack.length);
  const undoPairs = new Set();
  function refreshUndo() {
    undoPairs.forEach((p) => {
      if (!p.isConnected) return undoPairs.delete(p);
      p.querySelector("[data-u=undo]").disabled = !canUndo();
      p.querySelector("[data-u=redo]").disabled = !canRedo();
    });
  }
  const UNDO_SVG = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`;
  /** A pair of undo / redo buttons that stay in step with the history. */
  function undoPair(cls = "") {
    const p = h(`<div class="undoPair ${cls}"><button class="iconBtn" data-u="undo" aria-label="Undo">${UNDO_SVG}</button><button class="iconBtn" data-u="redo" aria-label="Redo" style="transform:scaleX(-1)">${UNDO_SVG}</button></div>`);
    p.querySelector("[data-u=undo]").onclick = undo;
    p.querySelector("[data-u=redo]").onclick = redo;
    undoPairs.add(p); setTimeout(refreshUndo, 0);
    return p;
  }
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" && e.key.toLowerCase() !== "y") return;
    const t = e.target; if (t && (t.tagName === "INPUT" && t.type !== "range" && t.type !== "color" || t.tagName === "TEXTAREA")) return;
    e.preventDefault();
    if (e.key.toLowerCase() === "y" || e.shiftKey) redo(); else undo();
  });

  function write() {
    try { localStorage.setItem(KEY, JSON.stringify({ version: 1, books: state.books, settings: state.settings })); }
    catch (e) { toast("Couldn't save. Your browser storage may be full or blocked."); }
  }
  function save(quiet) {
    const snap = snapOf();
    if (quiet !== true && lastSnap && snap !== lastSnap) {
      undoStack.push(lastSnap); if (undoStack.length > 60) undoStack.shift();
      redoStack.length = 0;
    }
    lastSnap = snap;
    write(); refreshUndo();
  }

  // ---------------------------------------------------------------- recent colours
  function rememberColor(c) {
    if (!/^#[0-9a-f]{6}$/i.test(c || "")) return;
    c = c.toLowerCase();
    const list = (state.settings.recentColors || []).filter((x) => x !== c);
    state.settings.recentColors = [c, ...list].slice(0, 10);
    save(true);
  }
  // ---------------------------------------------------------------- picking a colour off the screen
  const hex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  function cssHex(c) {
    const k = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(c || "");
    if (k) return k[4] != null && +k[4] < 0.5 ? null : hex(k[1] * 255, k[2] * 255, k[3] * 255);
    const m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/.exec(c || "");
    if (!m) return null;
    const a = m[4] == null ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4];
    return a < 0.5 ? null : hex(+m[1], +m[2], +m[3]);
  }
  const imgCache = new Map();
  /** A readable copy of a picture (null when the picture's site doesn't allow reading it). */
  function readable(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((res) => {
      const im = new Image(); im.crossOrigin = "anonymous"; im.referrerPolicy = "no-referrer";
      im.onload = () => {
        try {
          const c = document.createElement("canvas"); c.width = Math.min(600, im.naturalWidth); c.height = Math.round(c.width * im.naturalHeight / im.naturalWidth);
          const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); x.getImageData(0, 0, 1, 1);
          res(x);
        } catch (e) { res(null); }
      };
      im.onerror = () => res(null); im.src = src;
    });
    imgCache.set(src, p); return p;
  }
  /** The colour of a picture shown in `el` at screen point (x, y), or null if the picture can't be read. */
  async function pictureAt(el, src, fit, x, y) {
    const ctx = await readable(src); if (!ctx) return null;
    const r = el.getBoundingClientRect(), W = ctx.canvas.width, H = ctx.canvas.height;
    let u = (x - r.left) / r.width, v = (y - r.top) / r.height;
    if (fit === "cover") { // the picture is cropped to fill its box
      const s = Math.max(r.width / W, r.height / H), dw = W * s, dh = H * s;
      u = (x - r.left + (dw - r.width) / 2) / dw; v = (y - r.top + (dh - r.height) / 2) / dh;
    }
    const px = Math.min(W - 2, Math.max(1, u * W)), py = Math.min(H - 2, Math.max(1, v * H));
    const d = ctx.getImageData(px - 1, py - 1, 3, 3).data; let R = 0, G = 0, B = 0;
    for (let i = 0; i < 36; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
    return hex(R / 9, G / 9, B / 9);
  }
  /** The colour of whatever is on screen at (x, y): picture pixels where it can, otherwise the colour of the shape or surface. */
  async function colourAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest(".dropper")) continue;
      const cs = getComputedStyle(el);
      // pictures that ignore touches (like covers) don't show up in the hit list, so look inside what was hit
      const inner = [...el.querySelectorAll("img")].reverse().find((im) => { const r = im.getBoundingClientRect(); return im.complete && im.naturalWidth && getComputedStyle(im).visibility !== "hidden" && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
      if (inner) return (await pictureAt(inner, inner.currentSrc || inner.src, getComputedStyle(inner).objectFit, x, y)) || "blocked";
      const bgUrl = /url\("?([^")]+)"?\)/.exec(cs.backgroundImage || "");
      const picSrc = el.tagName === "IMG" && el.complete && el.naturalWidth ? el.currentSrc || el.src : bgUrl ? bgUrl[1] : null;
      if (picSrc) { const c = await pictureAt(el, picSrc, el.tagName === "IMG" ? cs.objectFit : cs.backgroundSize, x, y); if (c) return c; if (el.tagName === "IMG") return "blocked"; }
      if (el instanceof SVGElement && !(el instanceof SVGSVGElement) && el.tagName !== "g") { const f = cssHex(cs.fill); if (f && +cs.opacity > 0.3 && +cs.fillOpacity > 0.3) return f; }
      const bg = cssHex(cs.backgroundColor); if (bg) return bg;
      if (el.matches("p, span, h1, h2, h3, a, label, b, i, em, strong") && el.textContent.trim()) { const c = cssHex(cs.color); if (c) return c; }
    }
    return cssHex(getComputedStyle(document.body).backgroundColor);
  }
  /** Lets you pick a colour from anything you can see. Uses the browser's own eyedropper where there is one. */
  async function pickFromScreen(onPick) {
    if (window.EyeDropper) {
      try { const r = await new EyeDropper().open(); if (r && r.sRGBHex) { const c = cssHex(r.sRGBHex) || r.sRGBHex; rememberColor(c); onPick(c); } } catch (e) { /* cancelled */ }
      return;
    }
    const ov = h(`<div class="dropper"><div class="dropTip">Touch anything to take its colour, slide to fine-tune, let go to use it. <button type="button" class="btn small">Cancel</button></div><div class="loupe" hidden><i></i><b></b></div></div>`);
    document.body.append(ov);
    const loupe = ov.querySelector(".loupe"), sw = loupe.querySelector("i"), label = loupe.querySelector("b");
    let cur = null, seq = 0, down = false;
    const close = () => ov.remove();
    ov.querySelector(".dropTip button").onclick = (e) => { e.stopPropagation(); close(); };
    const at = async (e) => {
      const n = ++seq, x = e.clientX, y = e.clientY;
      loupe.hidden = false; loupe.style.transform = `translate(${x}px, ${y}px)`;
      ov.style.pointerEvents = "none"; const c = await colourAt(x, y); ov.style.pointerEvents = "";
      if (n !== seq || !c) return;
      // some sites don't let pages read their pictures' colours
      if (c === "blocked") { cur = null; sw.style.background = "repeating-linear-gradient(45deg,#444 0 6px,#666 6px 12px)"; label.textContent = "can't read"; return; }
      cur = c; sw.style.background = c; label.textContent = c;
    };
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest(".dropTip")) return; down = true; ov.setPointerCapture(e.pointerId); at(e); });
    ov.addEventListener("pointermove", (e) => { if (down) at(e); });
    ov.addEventListener("pointerup", async (e) => {
      if (!down) return; down = false; await at(e);
      if (cur) { rememberColor(cur); onPick(cur); }
      close();
    });
  }
  /** A row of the colours picked most recently; tapping one uses it again. The dropper picks one from the screen. */
  function recentRow(onPick, current) {
    const list = state.settings.recentColors || [];
    const row = h(`<div class="recentColors"><button type="button" class="dropBtn" aria-label="Pick a colour from the screen" title="Pick a colour from the screen"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5M17 2l5 5-3 3-5-5zM14 7l-9.3 9.3a2 2 0 0 0-.5.9L3 21l3.8-1.2a2 2 0 0 0 .9-.5L17 10"/></svg><span>Pick</span></button>${list.length ? `<span class="hint">Recent</span>` : ""}</div>`);
    row.querySelector(".dropBtn").onclick = () => pickFromScreen(onPick);
    list.forEach((c) => {
      const b = h(`<button type="button" class="recentDot" aria-label="Use ${c}" aria-pressed="${(current || "").toLowerCase() === c}" style="background:${c}"></button>`);
      b.onclick = () => { rememberColor(c); onPick(c); };
      row.append(b);
    });
    return row;
  }
  const byId = (id) => state.books.find((b) => b.id === id);
  function updateBook(id, patch) {
    const b = byId(id); if (!b) return;
    Object.assign(b, patch); save(); render();
  }

  // ---------------------------------------------------------------- online lookups
  const OL = "https://openlibrary.org";
  async function searchBooks(q, signal) {
    const url = `${OL}/search.json?q=${encodeURIComponent(q)}&limit=15&fields=key,title,author_name,cover_i,number_of_pages_median,first_publish_year`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error("Search is unavailable right now");
    const j = await res.json();
    return (j.docs || []).map((d) => ({
      olKey: d.key, title: d.title, author: (d.author_name || []).slice(0, 2).join(", "),
      coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : null,
      thumb: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
      pageCount: d.number_of_pages_median || null, year: d.first_publish_year || null,
    }));
  }
  /** v465: what the book is (Open Library subjects of the work), for its spine lettering. */
  async function findSubjects(book) {
    try {
      let key = book.olKey;
      if (!key) { const r = await searchBooks(`${book.title} ${book.author}`); key = r[0] && r[0].olKey; }
      if (!key) return [];
      const j = await (await fetch(`${OL}${key}.json`)).json();
      return (j.subjects || []).map(String).slice(0, 40);
    } catch (e) { return null; }
  }
  const cleanText = (t) => t.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").split(/\n-{3,}/)[0]
    .replace(/\(\[source\]\[\d+\]\)/gi, "").replace(/\r\n?/g, "\n").replace(/([^\n])\n(?!\n)/g, "$1 ")
    .replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 4000);
  async function findSummary(book) {
    try {
      let key = book.olKey;
      if (!key) {
        const r = await searchBooks(`${book.title} ${book.author}`);
        key = r[0] && r[0].olKey;
      }
      if (key) {
        const j = await (await fetch(`${OL}${key}.json`)).json();
        const d = typeof j.description === "string" ? j.description : j.description && j.description.value;
        if (d && d.length >= 40) return cleanText(d);
      }
    } catch (e) { console.warn(e); }
    try {
      const q = `intitle:${book.title}` + (book.author ? `+inauthor:${book.author.split(",")[0]}` : "");
      const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5&printType=books`);
      if (res.ok) {
        const j = await res.json();
        const best = (j.items || []).map((i) => (i.volumeInfo && i.volumeInfo.description) || "").sort((a, b) => b.length - a.length)[0];
        if (best) return cleanText(best);
      }
    } catch (e) { console.warn(e); }
    return "";
  }
  /** Cover shape (width ÷ height) and the spine colour: the main colour of the cover's left edge,
   *  so the spine reads as the same printed wrap as the cover. */
  function sampleEdge(img) {
    const W = 50, H = 75;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
    // Skip plain white/black scan borders: walk in from the left until a column has real cover in it.
    let x0 = 1;
    for (let x = 0; x < 8; x++) {
      const col = g.getImageData(x, 3, 1, H - 6).data;
      let sum = 0, sq = 0, n = 0;
      for (let i = 0; i < col.length; i += 4) { const l = (col[i] + col[i + 1] + col[i + 2]) / 765; sum += l; sq += l * l; n++; }
      const mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean));
      const border = sd < 0.04 && (mean > 0.9 || mean < 0.07);
      if (!border) { x0 = Math.max(1, x + 1); break; }
      if (x === 7) x0 = 1; // the whole edge is plain: it's a plain cover, not a border
    }
    const px = g.getImageData(x0, 2, 4, H - 4).data;
    const buckets = new Map();
    for (let i = 0; i < px.length; i += 4) {
      const k = (px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4);
      const e = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += px[i]; e.g += px[i + 1]; e.b += px[i + 2]; buckets.set(k, e);
    }
    let best = null;
    for (const e of buckets.values()) if (!best || e.n > best.n) best = e;
    const hx = (e) => "#" + [e.r, e.g, e.b].map((v) => Math.round(v / e.n).toString(16).padStart(2, "0")).join("");
    const color = hx(best);
    // v465: the cover's lettering colour. Over the whole cover, colours that cover a fair patch (lettering, not noise) and
    // stand out from the spine colour; vivid and high-contrast ones win (titles are printed to be seen).
    const all = g.getImageData(0, 0, W, H).data, cb = new Map();
    for (let i = 0; i < all.length; i += 4) {
      const k = (all[i] >> 5) * 64 + (all[i + 1] >> 5) * 8 + (all[i + 2] >> 5);
      const e = cb.get(k) || { n: 0, r: 0, g: 0, b: 0 }; e.n++; e.r += all[i]; e.g += all[i + 1]; e.b += all[i + 2]; cb.set(k, e);
    }
    let ink = null, top = 0; const total = W * H;
    for (const e of cb.values()) {
      if (e.n < total * 0.006 || e.n > total * 0.35) continue;
      const c = hx(e), cr = contrast(c, color); if (cr < 4) continue;
      const r = e.r / e.n, gg = e.g / e.n, bb = e.b / e.n, sat = (Math.max(r, gg, bb) - Math.min(r, gg, bb)) / 255;
      const sc = Math.min(cr, 8) * Math.sqrt(e.n / total) * (1 + sat * 0.8);
      if (sc > top) { top = sc; ink = c; }
    }
    return { color, inset: x0 / W, ink };
  }
  function loadImg(url, cors) {
    return new Promise((resolve) => {
      const img = new Image();
      if (cors) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img.naturalWidth >= 10 ? img : null);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }
  async function measureCover(url) {
    let img = await loadImg(url, true);
    let color = null, inset = null, ink = null;
    if (img) { try { ({ color, inset, ink } = sampleEdge(img)); } catch (e) { /* host refused colour reading */ } }
    else img = await loadImg(url, false); // host has no CORS: we still get the shape, not the colour
    if (!img) return { aspect: null, color: null };
    return { aspect: Math.round((img.naturalWidth / img.naturalHeight) * 1000) / 1000, color, inset, ink };
  }

  // ---------------------------------------------------------------- helpers
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const hash = (n) => { let x = (n * 2654435761) >>> 0; x ^= x >>> 13; return x >>> 0; };
  let toastTimer = 0;
  function toast(msg) {
    const t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2600);
  }

  // ---------------------------------------------------------------- painted spines (v273, osamu's Gemini pictures)
  // Each picture lives in its own IndexedDB store, not in the books list: pictures are far too big for localStorage.
  // A book only keeps b.spineArt = { key, ar } (the picture's id and its width / height).
  const spineUrls = new Map();
  const spineDb = new Promise((res) => {
    try { const r = indexedDB.open("shelf-spines", 1); r.onupgradeneeded = () => r.result.createObjectStore("img"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }
    catch (e) { res(null); }
  });
  async function spineTx(mode, fn) {
    const d = await spineDb; if (!d) throw new Error("no storage");
    return new Promise((resolve, reject) => {
      const tx = d.transaction("img", mode), req = fn(tx.objectStore("img"));
      tx.oncomplete = () => resolve(req ? req.result : undefined); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
    });
  }
  async function spinePut(key, blob) {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await spineTx("readwrite", (s) => s.put(blob, key));
    spineUrls.set(key, URL.createObjectURL(blob));
  }
  // v541 (osamu): the full cover is the way now; once a book has one, its own spine wins over an older spine picture
  const spineUrl = (b) => (b && b.spineArt && !(b.wrapArt && spineUrls.get(b.wrapArt.key)) && spineUrls.get(b.spineArt.key)) || null;
  // v536: a book's full cover wrap (back + spine + front, one picture) lives in the same store; b.wrapArt = { key, ar, s0, s1, sar }
  const wrapUrl = (b) => (b && b.wrapArt && spineUrls.get(b.wrapArt.key)) || null;
  // v580: the kind of edges the Gemini prompt asks for, remembered between books
  // v593 (osamu): the design on the fore-edge only, or on all three sides
  const edgeScope = () => { try { return localStorage.getItem("shelf.edgeScope") === "front" ? "front" : "all"; } catch (e) { return "all"; } };
  const edgeKind = () => { try { const k = localStorage.getItem("shelf.edgeKind"); return ["solid", "gradient", "foil", "illustration", "pattern", "lineart", "plain"].includes(k) ? k : "solid"; } catch (e) { return "solid"; } };
  const artKeys = (b) => [b.spineArt && b.spineArt.key, b.wrapArt && b.wrapArt.key, b.edgeArt && b.edgeArt.key].filter(Boolean);
  // v537 (osamu: each book's edges designed by Gemini too): b.edgeArt = { key, color } = the fore-edge picture, upright
  const edgeUrl = (b) => (b && b.edgeArt && spineUrls.get(b.edgeArt.key)) || null;
  const wrapOf = (b) => (wrapUrl(b) ? [b.wrapArt.s0, b.wrapArt.s1] : null);
  // v536 (osamu: sprayed edges): b.edges = { style: none | solid | ombre | speckle, c1, c2 }
  const edgesOf = (b) => (edgeUrl(b) ? { style: "art", url: edgeUrl(b), c1: b.edgeArt.color || "#d8cfc0", ...(b.edgeArt.s0 != null ? { panels: [b.edgeArt.s0, b.edgeArt.s1] } : {}), ...(b.edgeArt.shiny ? { shiny: true } : {}) } : b && b.edges && b.edges.style && b.edges.style !== "none" ? b.edges : null);
  /** Load every stored picture once at start; pictures no book (or the kept pre-restore shelf) points at are thrown away. */
  async function spineLoadAll() {
    try {
      const keys = await spineTx("readonly", (s) => s.getAllKeys()), vals = await spineTx("readonly", (s) => s.getAll());
      const used = new Set(state.books.flatMap(artKeys));
      try { (JSON.parse(localStorage.getItem("shelf.v1.beforeRestore") || "null") || { books: [] }).books.forEach((b) => artKeys(b).forEach((k) => used.add(k))); } catch (e) { /* none kept */ }
      let n = 0;
      keys.forEach((k, i) => { if (used.has(k)) { spineUrls.set(k, URL.createObjectURL(vals[i])); n++; } else spineTx("readwrite", (s) => s.delete(k)).catch(() => {}); });
      return n;
    } catch (e) { return 0; }
  }
  const blobToDataUrl = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(blob); });
  function dataUrlToBlob(u) {
    const [head, b64] = u.split(","), type = (head.match(/data:([^;]+)/) || [, "image/png"])[1], bin = atob(b64), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type });
  }
  /** The painted spines the given books use, as data URLs, for backup files. */
  async function spinesFor(books) {
    const out = {};
    for (const b of books) for (const k of artKeys(b)) {
      if (out[k]) continue;
      try { const blob = await spineTx("readonly", (s) => s.get(k)); if (blob) out[k] = await blobToDataUrl(blob); } catch (e) { /* skip */ }
    }
    return out;
  }
  async function spinesRestore(map) {
    for (const [k, u] of Object.entries(map || {})) { try { await spinePut(k, dataUrlToBlob(u)); } catch (e) { /* skip */ } }
  }
  // v576 (osamu: a green cover's edges were cut full of holes by the green screen): every book gets a backdrop colour its own
  // cover doesn't use (green, else magenta, else blue), and an upload keys out whichever of them is round the picture's border
  const SCREENS = {
    green: { name: "green", hex: "#00FF00", lead: (r, g, b) => g - Math.max(r, b), hi: (r, g, b) => g, ch: [1] },
    magenta: { name: "magenta", hex: "#FF00FF", lead: (r, g, b) => Math.min(r, b) - g, hi: (r, g, b) => Math.min(r, b), ch: [0, 2] },
    blue: { name: "blue", hex: "#0000FF", lead: (r, g, b) => b - Math.max(r, g), hi: (r, g, b) => b, ch: [2] },
  };
  const screenCache = new Map();
  // how much of the cover sits near each screen colour; green stays the screen unless the cover really uses it
  function pickScreen(frac) {
    if (frac.green < 0.004) return "green";
    return ["green", "magenta", "blue"].reduce((a, k) => (frac[k] < frac[a] - 0.002 ? k : a), "green");
  }
  function screenFor(b) {
    const hit = b && b.coverUrl && screenCache.get(b.coverUrl); if (hit) return SCREENS[hit];
    // cover not read (yet): go by the colours we already know for the book
    const frac = { green: 0, magenta: 0, blue: 0 };
    for (const hx of [b && b.spineColor, b && b.titleInk]) {
      const m = /^#?([0-9a-f]{6})$/i.exec(hx || ""); if (!m) continue;
      const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, bl = v & 255;
      for (const k in SCREENS) if (SCREENS[k].lead(r, g, bl) > 35) frac[k] += 0.5;
    }
    return SCREENS[pickScreen(frac)];
  }
  async function screenMeasure(b) {
    const u = b && b.coverUrl; if (!u || screenCache.has(u)) return;
    const img = await loadImg(u, true); if (!img) return;
    try {
      const W = 64, H = Math.max(8, Math.round((64 * img.naturalHeight) / img.naturalWidth));
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
      const px = g.getImageData(0, 0, W, H).data, frac = { green: 0, magenta: 0, blue: 0 }, n = W * H;
      for (let i = 0; i < px.length; i += 4) for (const k in SCREENS) if (SCREENS[k].lead(px[i], px[i + 1], px[i + 2]) > 35) frac[k] += 1 / n;
      screenCache.set(u, pickScreen(frac));
    } catch (e) { /* host refused colour reading: keep the guess from the book's colours */ }
  }
  // which screen colour a painted picture actually has: the one most of its border pixels are
  function screenOf(px, W, H) {
    const n = { green: 0, magenta: 0, blue: 0 };
    const at = (x, y) => { const i = (y * W + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2]; for (const k in SCREENS) { const S = SCREENS[k]; if (S.hi(r, g, b) > 150 && S.lead(r, g, b) > 120) n[k]++; } };
    for (let x = 0; x < W; x += 2) { at(x, 0); at(x, H - 1); }
    for (let y = 0; y < H; y += 2) { at(0, y); at(W - 1, y); }
    return SCREENS[["magenta", "blue"].reduce((a, k) => (n[k] > n[a] ? k : a), "green")];
  }
  // soft key of one pixel against screen S: clear past a big lead, half see-through in between, colour spill taken off the fringe
  function keyPx(px, i, S) {
    const ld = S.lead(px[i], px[i + 1], px[i + 2]), a = ld <= 28 ? 1 : ld >= 62 ? 0 : 1 - (ld - 28) / 34;
    if (a < 1) { const ex = ld - 10; for (const c of S.ch) px[i + c] -= ex; px[i + 3] = Math.round(a * 255); }
  }
  /** Cut the spine out of Gemini's picture: key out the green, trim to the spine, stand it upright. */
  function spineFromPhoto(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.onload = () => {
        URL.revokeObjectURL(url);
        const sc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
        const c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
        const id = g.getImageData(0, 0, W, H), px = id.data;
        // green screen: how far green stands above red and blue. A sage or olive spine stays (small lead);
        // Gemini's bright or shaded green backdrop goes (big lead). Edges are softened and de-greened.
        const S = screenOf(px, W, H); // v576: green, magenta or blue, whichever the picture was painted on
        for (let i = 0; i < px.length; i += 4) keyPx(px, i, S);
        // the spine is the solid upright block: columns mostly opaque, then rows mostly opaque within them
        const colOk = (x) => { let n = 0; for (let y = 0; y < H; y++) if (px[(y * W + x) * 4 + 3] > 200) n++; return n > H * 0.25; };
        const rowOk = (y, x0, x1) => { let n = 0; for (let x = x0; x <= x1; x++) if (px[(y * W + x) * 4 + 3] > 200) n++; return n > (x1 - x0 + 1) * 0.5; };
        let x0 = 0, x1 = W - 1; while (x0 < W && !colOk(x0)) x0++; while (x1 > x0 && !colOk(x1)) x1--;
        let wide = false;
        if (x1 - x0 < 4) {   // nothing upright: maybe the spine was painted lying down
          const rowFull = (y) => { let n = 0; for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 200) n++; return n > W * 0.25; };
          let y0 = 0, y1 = H - 1; while (y0 < H && !rowFull(y0)) y0++; while (y1 > y0 && !rowFull(y1)) y1--;
          if (y1 - y0 < 4) return resolve(null);
          x0 = 0; x1 = W - 1;
          const colIn = (x) => { let n = 0; for (let y = y0; y <= y1; y++) if (px[(y * W + x) * 4 + 3] > 200) n++; return n > (y1 - y0 + 1) * 0.5; };
          while (x0 < W && !colIn(x0)) x0++; while (x1 > x0 && !colIn(x1)) x1--;
          wide = { y0, y1 };
        }
        let y0 = 0, y1 = H - 1;
        if (wide) { y0 = wide.y0; y1 = wide.y1; } else { while (y0 < H && !rowOk(y0, x0, x1)) y0++; while (y1 > y0 && !rowOk(y1, x0, x1)) y1--; }
        g.putImageData(id, 0, 0);
        const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
        if (cw < 4 || ch < 4) return resolve(null);
        // stand it up (a lying spine reads left to right, so it turns clockwise), at most 900px tall
        const upW = wide ? ch : cw, upH = wide ? cw : ch, k = Math.min(1, 900 / upH);
        const o = document.createElement("canvas"); o.width = Math.max(2, Math.round(upW * k)); o.height = Math.max(2, Math.round(upH * k));
        const og = o.getContext("2d");
        if (wide) { og.translate(o.width, 0); og.rotate(Math.PI / 2); og.drawImage(c, x0, y0, cw, ch, 0, 0, o.height, o.width); }
        else og.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height);
        // its main colour, for the top and back of the book
        const mid = og.getImageData(Math.floor(o.width * 0.3), Math.floor(o.height * 0.1), Math.max(1, Math.floor(o.width * 0.4)), Math.floor(o.height * 0.8)).data;
        let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < mid.length; i += 16) if (mid[i + 3] > 200) { R += mid[i]; G += mid[i + 1]; B += mid[i + 2]; n++; }
        const hex = n ? "#" + [R, G, B].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("") : null;
        const done = (blob) => resolve(blob ? { blob, ar: o.width / o.height, color: hex, preview: o.toDataURL("image/png") } : null);
        o.toBlob((bw) => (bw && bw.type === "image/webp" ? done(bw) : o.toBlob(done, "image/png")), "image/webp", 0.9);
      };
      img.src = url;
    });
  }
  /** A fresh Gemini prompt for this one book's spine. */
  function spinePrompt(b) {
    const S = screenFor(b);
    const { h: hh, d } = dims({ ...b, spineArt: null }, 230);
    const ratio = Math.max(3, Math.round(hh / d));
    const pages = b.pageCount ? `about ${b.pageCount} pages` : "a normal novel";
    return `Paint the SPINE of the book "${b.title}"${b.author ? ` by ${b.author}` : ""}, seen perfectly straight on and flat, like a photograph taken head-on of a book standing on a shelf. Use the attached front cover as the reference: same colours, same typefaces, same edition, same era. ${b.binding === "paper" ? "This is a PAPERBACK: a flat, square spine printed on card, with a faint soft fold running down each long edge where it bends onto the covers, and no raised bands." : b.spineShape === "square" ? "This is a HARDCOVER with a SQUARE back: a cloth or leather case with a flat spine and crisp square corners, lit evenly across, and the boards stand a hair proud of the head and tail." : "This is a HARDCOVER: a cloth or leather case with a slightly rounded back, so the spine turns gently away from the light at both long edges, and the boards stand a hair proud of the head and tail."}

Make it look like a real, gently read copy: realistic photo, soft rubbed edges, a few small creases and scuffs, slightly faded at the top. Not an illustration.

Text on the spine, spelled exactly: the title "${b.title}"${b.author ? ` and the author "${b.author.split(",")[0].trim()}"` : ""}, running from top to bottom the way English spines are printed, plus a small publisher logo near the bottom if the edition has one.

Shape: the spine stands upright in the centre of the image and fills about 90% of the image height. Its width is about 1/${ratio} of its height (${pages}). Show only the spine: no front cover, no back cover, no pages, no shelf, no other books, no hands.

Background: flat pure ${S.name} ${S.hex} everywhere around the spine, evenly lit, no shadow, no gradient, no ${S.name} reflections on the book, and no ${S.name} anywhere on the spine itself. Portrait image, 9:16.`;
  }

  /** v540 (osamu: most covers have no frames, so none are added; the front stays as the attached cover). v538: a Gemini prompt for the book's whole cover laid out flat,
   *  back | spine | front, each panel with its own ornamental border, the back carrying a short passage, the spine boxed. */
  // the back's passage: the book's own summary (from Open Library or written by you on the book page), cut to about 45 words
  function backPassage(b) {
    const t = String(b.summary || "").replace(/\s+/g, " ").trim(); if (!t) return "";
    const sents = t.match(/[^.!?]+[.!?]+["”’)]?/g) || [t]; let out = "";
    for (const x of sents) { if ((out + x).split(" ").length > 48 && out) break; out += x; }
    out = out.trim(); const words = out.split(" "); return words.length > 55 ? words.slice(0, 50).join(" ") + "…" : out;
  }
  function wrapPrompt(b) {
    const { h: hh, w, d } = dims({ ...b, spineArt: null, wrapArt: null }, 230);
    const S = screenFor(b), tot = 2 * w + d, pct = Math.max(6, Math.round((d / tot) * 100)), au = b.author ? b.author.split(",")[0].trim() : "", passage = backPassage(b);
    return `Create the complete printed cover of the book "${b.title}"${au ? ` by ${au}` : ""} as ONE flat piece of artwork, like a printer's full-cover file: BACK cover on the left, SPINE in the middle, FRONT cover on the right, side by side, edge to edge, all exactly the same height.

This is a flat digital design, NOT a photograph: no perspective, no shadows, no folds, no hinges, no creases, no wear, no table, no book thickness. Straight-on and perfectly rectangular.

FRONT (right panel): the attached cover, reproduced exactly as it is: same artwork, same colours, same lettering and layout. Do not add anything to it: no frames, no borders, no ornaments, no corner flourishes that the original cover doesn't have.

SPINE (middle, about ${pct}% of the total width): continue the front cover's own background and colours onto the spine. The spine has NO background of its own: the artwork and its lighting run straight across it from the back into the front with no change at all, no lighter or darker band, no tint, no overlay, no panel, no box and no visible edge where the spine starts or ends. Only the spine text sits on top of the continuous artwork. ${au ? `The author "${au}" small near the top, then ` : ""}the title "${b.title}" running from top to bottom in the same lettering and colours as the front, large and filling the spine. Keep it in the cover's own style: only use lines or ornaments if the front cover itself has them.

BACK (left panel): continue the front cover's own artwork and background so the back, spine and front read as one wraparound design, in the same style and colours, with no frames or borders the front doesn't have. ${passage ? `On it, in a clean serif that suits the cover, this passage, spelled exactly: "${passage}" Under it, centred and small: "— ${au || "the author"} —" and the title "${b.title}" in italics.` : `On it, the title "${b.title}" in italics${au ? ` and "— ${au} —" under it` : ""}, small and elegant.`} No barcode, no price, no other text.

Spell every word exactly as written here. Back and front are the same width. The spine is exactly in the centre.
Around the whole cover: a thin margin of flat pure ${S.name} ${S.hex}. Do not use that ${S.name} anywhere in the cover itself. Landscape image, 3:2.`;
  }
  /** v543: books that already have a full cover, other volumes of the same series first (same author, then most title words shared) */
  function matchCandidates(b) {
    const words = (t) => new Set(String(t || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ").filter((w) => w.length > 2));
    const mine = words(b.title), au = String(b.author || "").split(",")[0].trim().toLowerCase();
    return state.books.filter((o) => o.id !== b.id && o.wrapArt && wrapUrl(o)).map((o) => {
      let sc = 0; for (const w of words(o.title)) if (mine.has(w)) sc++;
      if (au && String(o.author || "").toLowerCase().includes(au)) sc += 5;
      return { o, sc };
    }).sort((p, q) => q.sc - p.sc || String(p.o.title).localeCompare(String(q.o.title))).map((x) => x.o);
  }
  /** v543: the same layout as another volume's finished full cover (picture 1), with this book's front (picture 2) */
  function matchPrompt(b, o) {
    const { w, d } = dims({ ...b, spineArt: null, wrapArt: null }, 230), pct = Math.max(6, Math.round((d / (2 * w + d)) * 100));
    const au = b.author ? b.author.split(",")[0].trim() : "", passage = backPassage(b), S = screenFor(b);
    return `I am attaching two pictures.
Picture 1: the finished full cover (back, spine and front laid out flat) of another volume in the same series, "${o.title}".
Picture 2: the front cover of "${b.title}"${au ? ` by ${au}` : ""}.

Make the full cover of "${b.title}" as ONE flat piece of artwork in EXACTLY the same layout as picture 1: BACK on the left, SPINE in the middle, FRONT on the right, the same proportions, landscape 3:2.

Keep exactly the same from picture 1: where every piece of text sits on the spine and the back, the order of the text, the fonts, the letter sizes, the letter spacing, the alignment, the direction the spine text runs, any lines, rules or ornaments, and the width of the spine (about ${pct}% of the total width). Do not add, remove or move anything.

Change only:
- FRONT: picture 2, reproduced exactly as it is.
- The background, artwork and colours of the spine and back: continue picture 2's own artwork and colours around the book, the way picture 1 continues its own front. The spine has NO background of its own: the artwork and its lighting run straight across it from the back into the front with no change at all, no lighter or darker band, no tint, no overlay, no panel, no box and no visible edge where the spine starts or ends. Only the spine text sits on top of the continuous artwork. Even if picture 1's spine looks different from its back or front, do NOT copy that: copy only picture 1's spine TEXT. Text colours follow picture 2's colours where picture 1's text colours follow its front.
- The words: the spine says "${b.title}"${au ? ` and "${au}"` : ""}, split into lines the same way picture 1 splits its title and series/volume words.${passage ? ` The passage on the back, spelled exactly: "${passage}"` : ""} The back's title line says "${b.title}".

This is a flat digital design, NOT a photograph: no perspective, no shadows, no folds, no book thickness. Spell every word exactly as written here. No barcode, no price, no other text.
Around the whole cover: a thin margin of flat pure ${S.name} ${S.hex}. Do not use that ${S.name} anywhere in the cover itself.`;
  }
  /** v537 (osamu): a Gemini prompt for this book's own sprayed / decorated page edges, painted as the fore-edge seen head-on. */
  // v580 (osamu): pick what kind of edges the prompt asks for: solid colour, illustration, pattern or plain paper
  // v589 (osamu): every kind is a Gemini prompt, and it paints ALL sides of the page block: top, fore-edge and bottom
  const EDGE_KINDS = {
    solid: "Sprayed edges in ONE solid colour taken from the cover (a very soft fade into a second cover colour at most). No pattern, no picture, no speckle. All three strips the same colour.",
    illustration: "Sprayed edges with a painted ILLUSTRATION: a scene or motif from this book's world, inspired by the cover, in the cover's colours, like the illustrated edges of a collector's edition. The fore-edge strip carries the main picture; the top and bottom strips carry a smaller matching motif or a colour from it. No text, no letters, no logos.",
    // v591 (osamu): a fade of the cover's colours, and shiny metallic foil
    gradient: "Sprayed edges in a smooth GRADIENT that blends three or four colours taken from the cover into each other (for example deep at one end, glowing in the middle, another cover colour at the other end), soft airbrushed transitions with no hard lines, no pattern and no picture. On the fore-edge the colours flow from the top of the book to the bottom; the top and bottom strips each carry the colour found at that end.",
    foil: "SHINY METALLIC FOIL edges, like gilded or foil-stamped special editions: a mirror-like metal finish in a colour that suits the cover (gold, rose gold, silver, copper, or a metallic version of the cover's main colour; holographic only if the cover feels magical or modern). Photograph it EVENLY LIT with soft, flat, shadowless light: the same brightness from top to bottom of every strip, NO big reflections, NO bright hot spots, NO dark patches or blotches (the app adds the moving shine itself). Show only the fine metallic grain and the thin page lines running along the strips. No pattern, no picture.",
    // v593 (osamu): a pattern drawn on the plain pages, with no colour sprayed on the paper
    lineart: "PLAIN, UNSPRAYED off-white / cream paper page edges (no colour wash, no spray, no tint on the paper) with a fine decorative PATTERN DRAWN ON TOP in thin lines, like pen-and-ink or stamped line-work printed onto the page edges: motifs that suit this book (for example vines, stars, florals, filigree, moons, geometric lines), in one or two of the cover's colours. The cream paper must stay clearly visible between the lines; only the drawn lines carry colour. No text, no letters, no logos.",
    pattern: "Sprayed edges with a repeating decorative PATTERN that suits this book (for example florals, damask, stars, vines, geometric or art-deco shapes), in two or three of the cover's colours, the same pattern on all three strips. No text, no letters, no logos.",
    plain: "PLAIN, UNSPRAYED page edges, like an ordinary new book: natural off-white / cream paper, no ink, no colour, no pattern. Make it look like a close-up photograph of real paper: hundreds of very thin stacked pages, the finest page lines only just visible, slightly uneven where a few pages stand a hair proud, the faintest warm shading, soft and matte. It must NOT look like wood, stripes or planks.",
  };
  function edgePrompt(b, kind) {
    const S = screenFor(b), k = EDGE_KINDS[kind] ? kind : "solid", plain = k === "plain";
    return `${plain ? "Paint the PAGE EDGES" : "Design the SPRAYED PAGE EDGES"} for ${plain ? "" : "a special edition of "}the book "${b.title}"${b.author ? ` by ${b.author}` : ""}: all three sides of the page block you can see when the book is closed, each seen perfectly straight on and flat.

${plain ? "Use the attached cover only to judge how old and creamy the paper should look." : "Use the attached cover for its colours and mood (do not copy its picture or words)."} ${EDGE_KINDS[k]}${!plain && edgeScope() === "front" ? "\n\nIMPORTANT: only the MIDDLE strip (the fore-edge) gets this design. The LEFT and RIGHT strips (the top and bottom of the pages) stay PLAIN, unsprayed off-white paper with only the fine page lines, the same paper colour as under the design." : ""}

${plain ? "" : k === "lineart" ? "Make it look real: fine lines printed onto the edges of many thin stacked pages, so the page lines show through the drawing.\n\n" : "Make it look real: ink sprayed onto the edges of many thin stacked pages, so the fine page lines show through the colour, with a slight sheen.\n\n"}Layout: THREE tall upright strips side by side in the centre of the image, all exactly the same width and the same height, touching each other with a straight, clean vertical join between them and no gap:
- LEFT strip: the TOP of the pages (the head), seen from above.
- MIDDLE strip: the FORE-EDGE, the side opposite the spine.
- RIGHT strip: the BOTTOM of the pages (the tail), seen from below.
In every strip the page lines run straight up and down (along the strip). Each strip is about 1/7 as wide as it is tall, and together they fill about 90% of the image height. Show only the page edges: no covers, no boards, no spine, no shelf, no hands, no shadows between the strips.

Background: flat pure ${S.name} ${S.hex} everywhere around the strips, evenly lit, no shadow, no gradient. Do not use that ${S.name} anywhere in the edges themselves. Portrait image, 9:16.`;
  }
  /** v536: cut the full cover wrap out of Gemini's picture (green keyed out) and find the spine's two edges in it.
   *  v539 (osamu: "upload the cover manually so everything looks good"): the cuts are only a first guess; wrapEditor lets you
   *  drag the outside edges and the two spine lines yourself before anything is saved. */
  function wrapLoad(file, b, tall) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.onload = () => {
        URL.revokeObjectURL(url);
        const sc = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
        const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
        const c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
        const id = g.getImageData(0, 0, W, H), px = id.data;
        // v545 (osamu: a green aurora on the cover was cut out as holes): only the green margin that is joined to the picture's
        // edges is keyed out; green inside the artwork stays exactly as painted
        const N = W * H, out = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
        const S = screenOf(px, W, H); // v576: green, magenta or blue, whichever the picture was painted on
        const seed = (k) => { const i = k * 4; if (!out[k] && S.hi(px[i], px[i + 1], px[i + 2]) > 150 && S.lead(px[i], px[i + 1], px[i + 2]) > 120) { out[k] = 1; q[qt++] = k; } }; // near-pure screen colour only, so the fill can't leak into the art
        for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x); }
        for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
        while (qh < qt) { const k = q[qh++], x = k % W; if (x > 0) seed(k - 1); if (x < W - 1) seed(k + 1); if (k >= W) seed(k - W); if (k < N - W) seed(k + W); }
        for (let k = 0; k < N; k++) {
          // the margin itself, and a soft 1px fringe next to it
          const edge = out[k] || (k % W > 0 && out[k - 1]) || (k % W < W - 1 && out[k + 1]) || (k >= W && out[k - W]) || (k < N - W && out[k + W]);
          if (!edge) continue;
          keyPx(px, k * 4, S);
        }
        g.putImageData(id, 0, 0);
        const op = (x, y) => px[(y * W + x) * 4 + 3] > 200;
        const colOk = (x) => { let n = 0; for (let y = 0; y < H; y += 2) if (op(x, y)) n++; return n > H * 0.2; };
        let x0 = 0, x1 = W - 1; while (x0 < W && !colOk(x0)) x0++; while (x1 > x0 && !colOk(x1)) x1--;
        const rowOk = (y) => { let n = 0; for (let x = x0; x <= x1; x += 2) if (op(x, y)) n++; return n > (x1 - x0) * 0.25; };
        let y0 = 0, y1 = H - 1; while (y0 < H && !rowOk(y0)) y0++; while (y1 > y0 && !rowOk(y1)) y1--;
        let cw = x1 - x0 + 1, ch = y1 - y0 + 1;
        if (cw < 20 || ch < 40 || (!tall && cw / ch < 1.1)) { x0 = 0; y0 = 0; cw = W; ch = H; } // no clean green margin: start from the whole picture
        if (tall) return resolve({ c, guess: { l: x0, r: x0 + cw, t: y0, b: y0 + ch } }); // v549: page edges have no spine to find
        // where the spine should be: the covers keep the book's shape, the spine takes the rest, in the middle
        const { h: bh, w: bw, d: bd } = dims({ ...b, spineArt: null, wrapArt: null }, 230), OW = cw, OH = ch;
        const dat = g.getImageData(x0, y0, OW, OH).data, diff = new Float32Array(OW);
        for (let x = 0; x < OW - 1; x++) { let t = 0, n = 0; for (let y = Math.floor(OH * 0.08); y < OH * 0.92; y += 3) { const i = (y * OW + x) * 4; t += Math.abs(dat[i] - dat[i + 4]) + Math.abs(dat[i + 1] - dat[i + 5]) + Math.abs(dat[i + 2] - dat[i + 6]); n++; } diff[x] = t / n; }
        // the spine's two edges are found together: the strongest pair of straight up-and-down lines the same distance
        // either side of the middle, preferring a width near the expected one
        const D = (x) => Math.max(diff[x - 1] || 0, diff[x] || 0, diff[x + 1] || 0), hwE = (OW * bd) / (2 * bw + bd) / 2;
        let best = null, all = [], s0 = OW / 2 - hwE, s1 = OW / 2 + hwE;
        for (let cx = Math.round(OW * 0.48); cx <= Math.round(OW * 0.52); cx += 2) for (let hw = Math.round(OW * 0.008); hw <= Math.round(OW * 0.2); hw++) {
          const v = Math.min(D(cx - hw), D(cx + hw)) * Math.max(0.5, 1 - (0.35 * Math.abs(hw - hwE)) / hwE); all.push(v);
          if (!best || v > best.v) best = { v, cx, hw };
        }
        all.sort((p, q) => p - q);
        if (best && best.v > all[all.length >> 1] * 2.5) { s0 = best.cx - best.hw + 1; s1 = best.cx + best.hw + 1; }
        resolve({ c, guess: { l: x0, r: x0 + cw, t: y0, b: y0 + ch, s0: x0 + s0, s1: x0 + s1 } });
      };
      img.src = url;
    });
  }
  /** cut the picture to the box you set, and turn the spine lines into fractions of the cut */
  function wrapCut(c, k) {
    return new Promise((resolve) => {
      const cw = Math.max(2, Math.round(k.r - k.l)), ch = Math.max(2, Math.round(k.b - k.t)), z = Math.min(1, 2400 / cw);
      const o = document.createElement("canvas"); o.width = Math.round(cw * z); o.height = Math.round(ch * z);
      const og = o.getContext("2d", { willReadFrequently: true }); og.drawImage(c, k.l, k.t, cw, ch, 0, 0, o.width, o.height);
      const OW = o.width, OH = o.height, s0 = (k.s0 - k.l) * z, s1 = (k.s1 - k.l) * z;
      const mid = og.getImageData(Math.floor(s0), Math.floor(OH * 0.1), Math.max(1, Math.floor(s1 - s0)), Math.floor(OH * 0.8)).data;
      let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < mid.length; i += 16) { if (mid[i + 3] < 200) continue; R += mid[i]; G += mid[i + 1]; B += mid[i + 2]; n++; }
      const hex = n ? "#" + [R, G, B].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("") : null;
      const done = (blob) => resolve(blob ? { blob, ar: OW / OH, s0: +(s0 / OW).toFixed(4), s1: +(s1 / OW).toFixed(4), sar: +((s1 - s0) / OH).toFixed(4), color: hex } : null);
      o.toBlob((bw2) => (bw2 && bw2.type === "image/webp" ? done(bw2) : o.toBlob(done, "image/jpeg", 0.9)), "image/webp", 0.9);
    });
  }
  /** v549: cut the page-edge picture to the box you set (upright strip, at most 900px tall, like a spine) */
  // v592 (osamu: foil edges from Gemini looked bad on the book): Gemini paints big fixed reflections into foil, which sit on
  // the book like stains. Each strip's broad light and dark patches are evened out (divided by a heavily blurred copy of
  // itself), keeping the fine page lines and grain; the 3D book then adds its own moving shine
  function flattenLight(o, xs) {
    const g = o.getContext("2d", { willReadFrequently: true }), W = o.width, H = o.height, img = g.getImageData(0, 0, W, H), p = img.data;
    for (let i = 0; i + 1 < xs.length; i++) {
      const x0 = Math.round(xs[i] * W), x1 = Math.round(xs[i + 1] * W), sw = x1 - x0; if (sw < 4) continue;
      // a blurred copy of this strip: shrunk a lot, then stretched back with smoothing
      const sm = document.createElement("canvas"); sm.width = Math.max(2, Math.round(sw / 10)); sm.height = Math.max(4, Math.round(H / 14));
      const sg = sm.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(o, x0, 0, sw, H, 0, 0, sm.width, sm.height);
      const bl = document.createElement("canvas"); bl.width = sw; bl.height = H; const bg = bl.getContext("2d", { willReadFrequently: true }); bg.imageSmoothingQuality = "high";
      bg.drawImage(sm, 0, 0, sw, H); const b = bg.getImageData(0, 0, sw, H).data;
      let mean = 0, n = 0; for (let j = 0; j < b.length; j += 4) { mean += b[j] * 0.3 + b[j + 1] * 0.59 + b[j + 2] * 0.11; n++; } mean /= n || 1;
      for (let y = 0; y < H; y++) for (let x = 0; x < sw; x++) {
        const q = (y * W + x0 + x) * 4, r = (y * sw + x) * 4, lb = Math.max(18, b[r] * 0.3 + b[r + 1] * 0.59 + b[r + 2] * 0.11), f = Math.min(2.2, mean / lb);
        p[q] = Math.min(255, p[q] * f); p[q + 1] = Math.min(255, p[q + 1] * f); p[q + 2] = Math.min(255, p[q + 2] * f);
      }
    }
    g.putImageData(img, 0, 0);
  }
  function edgeCut(c, k, flat) {
    return new Promise((resolve) => {
      const cw = Math.max(2, Math.round(k.r - k.l)), ch = Math.max(2, Math.round(k.b - k.t)), z = Math.min(1, 900 / ch);
      const o = document.createElement("canvas"); o.width = Math.max(2, Math.round(cw * z)); o.height = Math.max(2, Math.round(ch * z));
      const og = o.getContext("2d", { willReadFrequently: true }); og.drawImage(c, k.l, k.t, cw, ch, 0, 0, o.width, o.height);
      if (flat) flattenLight(o, k.s0 != null ? [0, (k.s0 - k.l) / cw, (k.s1 - k.l) / cw, 1] : [0, 1]);
      const mid = og.getImageData(0, Math.floor(o.height * 0.1), o.width, Math.floor(o.height * 0.8)).data;
      let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < mid.length; i += 16) { if (mid[i + 3] < 200) continue; R += mid[i]; G += mid[i + 1]; B += mid[i + 2]; n++; }
      const hex = n ? "#" + [R, G, B].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("") : null;
      const pan = k.s0 != null ? { s0: (k.s0 - k.l) / cw, s1: (k.s1 - k.l) / cw } : {};
      const done = (blob) => resolve(blob ? { blob, color: hex, ...pan } : null);
      o.toBlob((bw) => (bw && bw.type === "image/webp" ? done(bw) : o.toBlob(done, "image/png")), "image/webp", 0.9);
    });
  }
  /** full-screen cutter: drag the four outside edges and the two spine lines; ‹ › move the chosen line one pixel */
  function wrapEditor(c, guess, opt = {}) {
    return new Promise((resolve) => {
      const W = c.width, H = c.height, k = { ...guess };
      const ov = document.createElement("div"); ov.className = "wrapEd";
      ov.innerHTML = `<div class="weHead"><button type="button" class="btn small" data-a="cancel">Cancel</button><b>Place the cuts</b><button type="button" class="btn small primary" data-a="ok">Done</button></div>
        <div class="weBox"><div class="weArt"></div></div>
        <p class="weHint">${opt.panels ? "Drag the pink lines onto the outside of the three strips and the gold lines onto the two joins between them. Tap a line, then use ‹ › to move it a tiny bit." : opt.edges ? "Drag the pink lines onto the four sides of the page edges. Tap a line, then use ‹ › to move it a tiny bit." : "Drag the pink lines onto the edges of the cover and the gold lines onto the spine's two folds. Tap a line, then use ‹ › to move it a tiny bit."}</p>
        <div class="weNudge"><button type="button" class="btn" data-a="m">‹</button><span class="weSel">${opt.edges ? "Left edge" : opt.panels ? "Left join" : "Spine left"}</span><button type="button" class="btn" data-a="p">›</button></div>`;
      const art = ov.querySelector(".weArt"); c.classList.add("weCv"); art.appendChild(c);
      const shade = ["l", "r", "t", "b"].map((s) => { const d = document.createElement("div"); d.className = "weShade"; art.appendChild(d); return d; });
      const labels = (opt.edges ? [] : opt.panels ? ["Top", "Fore-edge", "Bottom"] : ["Back", "Spine", "Front"]).map((t) => { const d = document.createElement("span"); d.className = "weLab" + (opt.panels ? " up" : ""); d.textContent = t; art.appendChild(d); return d; });
      const NAMES = opt.edges ? { l: "Left edge", r: "Right edge", t: "Top edge", b: "Bottom edge" } : { l: "Left edge", r: "Right edge", t: "Top edge", b: "Bottom edge", s0: opt.panels ? "Left join" : "Spine left", s1: opt.panels ? "Right join" : "Spine right" };
      const lines = {}; let sel = opt.edges ? "l" : "s0";
      for (const n of Object.keys(NAMES)) { const d = document.createElement("div"); d.className = `weLine ${n === "t" || n === "b" ? "h" : "v"} ${n[0] === "s" ? "sp" : ""}`; d.dataset.n = n; art.appendChild(d); lines[n] = d; }
      const fit = () => {
        const box = ov.querySelector(".weBox"), bw = box.clientWidth, bh = box.clientHeight, s = Math.min(bw / W, bh / H);
        art.style.width = W * s + "px"; art.style.height = H * s + "px"; return s;
      };
      const pct = (v, T) => (100 * v) / T + "%";
      const draw = () => {
        lines.l.style.left = pct(k.l, W); lines.r.style.left = pct(k.r, W); if (!opt.edges) { lines.s0.style.left = pct(k.s0, W); lines.s1.style.left = pct(k.s1, W); }
        lines.t.style.top = pct(k.t, H); lines.b.style.top = pct(k.b, H);
        Object.assign(shade[0].style, { left: 0, top: 0, bottom: 0, width: pct(k.l, W) });
        Object.assign(shade[1].style, { right: 0, top: 0, bottom: 0, width: pct(W - k.r, W) });
        Object.assign(shade[2].style, { left: pct(k.l, W), width: pct(k.r - k.l, W), top: 0, height: pct(k.t, H) });
        Object.assign(shade[3].style, { left: pct(k.l, W), width: pct(k.r - k.l, W), bottom: 0, height: pct(H - k.b, H) });
        if (!opt.edges) [[k.l, k.s0], [k.s0, k.s1], [k.s1, k.r]].forEach(([a, z], i) => { labels[i].style.left = pct((a + z) / 2, W); labels[i].style.top = pct(k.t, H); });
        for (const n in lines) lines[n].classList.toggle("on", n === sel);
        ov.querySelector(".weSel").textContent = NAMES[sel];
      };
      const gap = () => Math.max(4, W * 0.004);
      const setV = (n, v) => {
        const g2 = gap(), lim = opt.edges ? { l: [0, k.r - 8], r: [k.l + 8, W], t: [0, k.b - 20], b: [k.t + 20, H] }[n] : { l: [0, k.s0 - g2], s0: [k.l + g2, k.s1 - g2], s1: [k.s0 + g2, k.r - g2], r: [k.s1 + g2, W], t: [0, k.b - 20], b: [k.t + 20, H] }[n];
        k[n] = Math.max(lim[0], Math.min(lim[1], v));
      };
      // a touch picks the nearest line (within ~22px on screen), so thin lines are still easy to grab
      let drag = null;
      art.addEventListener("pointerdown", (e) => {
        const r = art.getBoundingClientRect(), s = r.width / W, x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
        let bestN = null, bd = 22 / s;
        for (const n of opt.edges ? ["l", "r"] : ["s0", "s1", "l", "r"]) { const dd = Math.abs(k[n] - x); if (dd < bd) { bd = dd; bestN = n; } }
        for (const n of ["t", "b"]) { const dd = Math.abs(k[n] - y); if (dd < bd) { bd = dd; bestN = n; } }
        if (!bestN) return;
        sel = bestN; drag = { n: bestN, s }; art.setPointerCapture(e.pointerId); e.preventDefault(); draw();
      });
      art.addEventListener("pointermove", (e) => {
        if (!drag) return; const r = art.getBoundingClientRect();
        setV(drag.n, drag.n === "t" || drag.n === "b" ? (e.clientY - r.top) / drag.s : (e.clientX - r.left) / drag.s); draw();
      });
      const up = () => { drag = null; }; art.addEventListener("pointerup", up); art.addEventListener("pointercancel", up);
      const finish = (v) => { window.removeEventListener("resize", onRs); c.classList.remove("weCv"); ov.remove(); resolve(v); };
      const onRs = () => fit(); window.addEventListener("resize", onRs);
      ov.addEventListener("click", (e) => {
        const a = e.target.closest("[data-a]"); if (!a) return; const s = art.getBoundingClientRect().width / W, step = Math.max(1, 1 / s);
        if (a.dataset.a === "cancel") finish(null);
        else if (a.dataset.a === "ok") finish({ ...k });
        else { setV(sel, k[sel] + (a.dataset.a === "p" ? step : -step)); draw(); }
      });
      document.body.appendChild(ov); fit(); draw();
    });
  }
  /** an already saved cover goes back into the cutter as it is (edges at the picture's own edges) */
  function wrapReload(url, w0) {
    return new Promise((resolve) => {
      const img = new Image(); img.onerror = () => resolve(null);
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0);
        resolve({ c, guess: { l: 0, r: c.width, t: 0, b: c.height, s0: w0.s0 * c.width, s1: w0.s1 * c.width } });
      };
      img.src = url;
    });
  }
  // v470 (osamu): spines come only from Gemini by hand (Prompt for Gemini + Upload spine); the in-app key painter is gone
  try { localStorage.removeItem("shelf.gemini.v1"); } catch (e) { /* private mode */ }

  function dims(b, base) {
    const scale = (SIZES[b.size] || SIZES.regular)[1];
    const hh = Math.round(base * scale * (b.height ? b.height / 100 : 0.94 + (hash(b.id) % 4) * 0.02));
    const aspect = Math.max(0.5, Math.min(0.9, b.coverAspect || 2 / 3));
    const w = Math.round(hh * aspect);
    const pages = b.pageCount || 280;
    let d = Math.max(8, Math.round(Math.max(24, Math.min(62, 14 + pages / 14)) * (hh / 230) * (b.thickness || 100) / 100));
    // a painted spine sets the thickness from its own shape
    if (b.spineArt && b.spineArt.ar && !(b.wrapArt && b.wrapArt.sar)) d = Math.max(6, Math.round(hh * Math.min(0.45, b.spineArt.ar) * (b.thickness || 100) / 100));
    else if (b.wrapArt && b.wrapArt.sar) d = Math.max(6, Math.round(hh * Math.min(0.45, b.wrapArt.sar) * (b.thickness || 100) / 100));
    return { h: hh, w, d };
  }

  /** The automatic spine layout, written as a design so the designer starts from exactly what you see.
   *  Sizes are in "units": pixels on a book 230px tall; they scale with the book. */
  /* v466 (osamu: "be creative, they shouldn't all have the same spine; thicker books bigger letters"): each book without a
     painted spine or its own design gets one of several simple printed-spine layouts, picked from its id so neighbours
     differ, and leaning to ones that suit its kind of book. Sizes are units on a book 230 tall; deco positions are
     fractions (y along the spine from the top, x across). Colours are words: ink (the cover's lettering colour),
     soft (ink faded towards the spine), spine, deep (spine darker), gold. */
  const SPINE_LAYOUTS = ["rules", "authorFirst", "inline", "panel", "bands", "columns", "acrossTop", "modern", "frame"];
  function spineLayout(b, d, hh, fontKey, upper) {
    const f = FONTS[fontKey], k = 230 / hh;
    const title = (b.title || "").replace(/\s+/g, " ").trim(), full = (b.author || "").split(",")[0].trim(), surname = full.split(" ").pop() || "";
    const cw = f.cw * (upper ? 1.16 : 1), maxT = Math.min(24, 8.5 + d * 0.24);           // thicker spine, bigger letters
    const fit = (text, len, wid, mx, c = cw) => Math.max(6, Math.min(mx, wid, (len * hh) / (Math.max(text.length, 1) * c)));
    const aFont = ["bold", "condensed", "geometric", "modern", "sans"].includes(fontKey) ? "garamond" : (fontKey === "gothic" || fontKey === "fell") ? "fell" : "condensed";
    const aUp = aFont === "condensed", acw = FONTS[aFont].cw * (aUp ? 1.25 : 1);
    const P = (text, o) => ({ show: !!text, text, font: fontKey, size: 10, pos: 50, shift: 0, spacing: upper ? 8 : 1, tcase: upper ? "upper" : "none", bold: false, color: null, ...o });
    const A = (text, o) => P(text, { font: aFont, spacing: aUp ? 14 : 2, tcase: aUp ? "upper" : "none", soft: true, ...o });
    const S = (x) => +(x * k).toFixed(1);
    const thin = d < 17, thick = d >= 27;
    const g = hash(b.id + 7);
    // which layouts suit this kind of book
    const prefer = { gothic: ["rules", "panel", "frame", "bands", "acrossTop"], roman: ["rules", "frame", "panel", "acrossTop", "bands"], fell: ["rules", "frame", "acrossTop", "panel"],
      baskerville: ["rules", "panel", "frame", "authorFirst", "acrossTop"], garamond: ["rules", "inline", "frame", "acrossTop"], display: ["inline", "panel", "rules", "authorFirst", "frame"],
      classic: ["rules", "panel", "inline", "authorFirst", "acrossTop", "frame"], bold: ["modern", "bands", "authorFirst", "columns"], geometric: ["modern", "bands", "inline", "columns"],
      condensed: ["authorFirst", "bands", "modern", "columns"], modern: ["authorFirst", "inline", "modern", "bands"], fat: ["inline", "bands", "modern", "panel"] }[fontKey] || SPINE_LAYOUTS;
    const nWords = title.split(" ").length;
    let pool = prefer.filter((l) => !(thin && (l === "columns" || l === "stack" || l === "acrossTop")) && !(l === "columns" && !thick));
    if (!pool.length) pool = ["rules", "inline"];
    const name = b.spineLayout && SPINE_LAYOUTS.includes(b.spineLayout) ? b.spineLayout : pool[g % pool.length];
    const deco = [];
    let t, a, chain = null;
    // every text has a slot (from, to along the spine) and a share of the width; books3d measures it with the real font,
    // shrinks it to fit and centres it there. Ornaments sit only in the gaps between slots, so nothing can touch.
    const T = (slot, o = {}) => P(title, { size: S(fit(title, slot[1] - slot[0], d * (o.maxW || 0.62), maxT)), slot, maxW: 0.62, ...o });
    const Au = (text, slot, o = {}) => A(text, { size: S(Math.min(10, d * 0.3)), slot, maxW: 0.32, ...o });
    switch (name) {
      case "rules": // double rules near head and tail, title in the middle, author between the tail rules
        t = T([0.11, 0.74]); a = Au(surname, [0.8, 0.9]);
        deco.push({ t: "rule", y: 0.055, w: 1.2, c: "soft", dbl: 2.6 }, { t: "rule", y: 0.945, w: 1.2, c: "soft", dbl: -2.6 }, { t: "rule", y: 0.77, w: 0.8, c: "soft", inset: 0.25 });
        break;
      case "authorFirst": // AUTHOR at the head, a small ornament, then the title
        a = Au(full.length < 22 ? full : surname, [0.05, 0.29], { maxW: 0.42, soft: false, color: "soft" }); t = T([0.38, 0.95]);
        deco.push({ t: "diamond", y: 0.335, r: Math.min(3, d * 0.09), c: "soft" });
        break;
      case "inline": // "Title · Author" as one line down the spine
        t = T([0.06, 0.86], { maxW: 0.58 }); a = Au(surname, [0.06, 0.86], { size: t.size * 0.62, maxW: 0.36 });
        delete t.slot; delete a.slot; chain = { y0: 0.06, y1: 0.86, gap: 0.05, parts: [0, 1], dot: "soft" };
        deco.push({ t: "emblem", y: 0.93, r: Math.min(4.5, d * 0.16), c: "soft" });
        break;
      case "panel": // a label panel in the lettering colour, the title printed in the spine colour on it
        t = T([0.21, 0.73], { maxW: 0.5, color: "spine" }); a = Au(surname, [0.81, 0.94]);
        deco.push({ t: "panel", y0: 0.17, y1: 0.77, inset: 0.13, c: "ink", r: 0.06 }, { t: "panel", y0: 0.185, y1: 0.755, inset: 0.19, c: "spine", line: 0.6 }, { t: "rule", y: 0.07, w: 1, c: "soft", inset: 0.2 });
        break;
      case "bands": // solid bands at head and tail; the author reversed out of the tail band
        t = T([0.13, 0.8]); a = Au(surname, [0.87, 0.98], { color: "spine", soft: false });
        deco.push({ t: "band", y0: 0, y1: 0.07, c: "ink" }, { t: "band", y0: 0.85, y1: 1, c: "ink" }, { t: "rule", y: 0.09, w: 0.7, c: "ink" }, { t: "rule", y: 0.83, w: 0.7, c: "ink" });
        break;
      case "columns": // thick books: big title and the author's full name side by side
        t = T([0.1, 0.9], { maxW: 0.4, shift: -13 }); a = Au(full, [0.2, 0.8], { maxW: 0.17, shift: 27 });
        deco.push({ t: "rule", y: 0.055, w: 1, c: "soft", inset: 0.15 }, { t: "rule", y: 0.945, w: 1, c: "soft", inset: 0.15 });
        break;
      case "acrossTop": // the author's name printed across the head, the title running down
        a = Au(surname, [0.03, 0.11], { dir: "across", maxW: 0.8 }); t = T([0.17, 0.86]);
        deco.push({ t: "rule", y: 0.135, w: 0.9, c: "soft", inset: 0.18 }, { t: "star", y: 0.925, r: Math.min(4, d * 0.14), c: "soft" });
        break;
      case "modern": // big bold title, small author at the head, a dot at the tail
        a = Au(surname, [0.04, 0.16]); t = T([0.21, 0.88], { maxW: 0.7, bold: fontKey !== "bold" && fontKey !== "fat" });
        deco.push({ t: "circle", y: 0.94, r: Math.min(3.2, d * 0.12), c: "ink" });
        break;
      default: // "frame": a thin frame round the whole spine, ornaments at both ends
        t = T([0.14, 0.76], { maxW: 0.56 }); a = Au(surname, [0.8, 0.875], { maxW: 0.28 });
        deco.push({ t: "frame", inset: 0.12, y0: 0.03, y1: 0.97, w: 0.8, c: "soft" }, { t: "diamond", y: 0.09, r: Math.min(2.6, d * 0.08), c: "soft" }, { t: "diamond", y: 0.915, r: Math.min(2.6, d * 0.08), c: "soft" });
    }
    if (!surname || d < 14) a.show = false;
    const x = { show: false, text: "", font: "sans", size: 7, pos: 8, shift: 0, spacing: 20, tcase: "upper", bold: false, color: null, soft: true };
    if (!a.show && chain) { chain = null; t.slot = [0.08, 0.86]; }
    return { dir: "down", layout: name, title: t, author: a, extra: x, deco, chain };
  }
  function autoDesign(b) {
    const { h: hh, d } = dims(b, 230);
    const k = 230 / hh;
    const auto = FANCY_SPINES && b.autoFont && FONTS[b.autoFont.font] ? b.autoFont : null;
    const fontKey = FONTS[b.spineFont] ? b.spineFont : auto ? auto.font : FONTS[state.settings.spineFont] ? state.settings.spineFont : "classic";
    const font = FONTS[fontKey], upper = font.upper || (!b.spineFont && auto && auto.tcase === "upper");
    const custom = (b.spineText || "").trim();
    if (FANCY_SPINES && !custom && !b.spineSize) return spineLayout(b, d, hh, fontKey, upper);
    const words = custom || b.title;
    const surname = (b.author.split(",")[0].trim().split(" ").pop()) || "";
    const longest = Math.max(...words.split("\n").map((l) => l.trim().length), 1);
    const lines = custom ? words.split("\n").length : 1;
    const withAuthor = !!surname && d >= 18 && !custom;
    const fit = Math.min((d * 0.5) / lines, (hh * (withAuthor ? 0.6 : 0.78)) / (longest * font.cw * (upper ? 1.18 : 1)));
    const size = b.spineSize || Math.round(Math.max(7.5, Math.min(14, fit)) * 2) / 2;
    const aSize = Math.max(6, Math.min(9, size * 0.62, d * 0.3, (hh * 0.17) / (Math.max(surname.length, 1) * 0.95)));
    return {
      dir: "down",
      title: { show: true, text: words, font: fontKey, size: +(size * k).toFixed(1), pos: withAuthor ? 44 : 50, shift: 0, spacing: upper ? 8 : 1, tcase: upper ? "upper" : "none", bold: false, color: null },
      author: { show: withAuthor, text: surname, font: "sans", size: +(aSize * k).toFixed(1), pos: 88, shift: 0, spacing: 16, tcase: "upper", bold: false, color: null, soft: true },
      extra: { show: false, text: "", font: "sans", size: 7, pos: 8, shift: 0, spacing: 20, tcase: "upper", bold: false, color: null, soft: true },
    };
  }

  // v428: the same spine layout for the 3D books: every shown line with its final font, size (at this book's height), place and colour
  function design3d(b, hh) {
    if (spineUrl(b)) return null; // a painted spine is a picture, not a layout
    const dsn = b.spineDesign || autoDesign(b), ink = coverInk(b), scale = hh / 230, parts = [];
    const sp = b.spineColor, dark = lum(sp) < 0.2;
    const word = { ink, soft: mix(ink, sp, 0.3), spine: sp, deep: mix(sp, "#000000", 0.3), gold: dark ? "#c9a55a" : mix(ink, sp, 0.1) };
    const col = (c) => (c && word[c]) || c;
    for (const key of ["title", "author", "extra"]) {
      const part = dsn[key];
      if (!part || !part.show || !part.text || !part.text.trim()) continue;
      const f = FONTS[part.font] || FONTS.classic;
      parts.push({ text: part.tcase === "upper" ? part.text.toUpperCase() : part.tcase === "lower" ? part.text.toLowerCase() : part.text,
        family: f.family, weight: part.bold ? 800 : f.weight, size: +(part.size * scale).toFixed(2), spacing: (part.spacing || 0) / 100,
        pos: part.pos, shift: part.shift || 0, dir: part.dir || null, slot: part.slot || null, maxW: part.maxW || null, key,
        color: col(part.color) || mix(ink, b.spineColor, part.soft ? 0.22 : 0.04) });
    }
    const keyIdx = (k) => parts.findIndex((p) => p.key === k);
    const chain = dsn.chain ? { ...dsn.chain, dot: col(dsn.chain.dot), parts: ["title", "author"].map(keyIdx).filter((i) => i >= 0) } : null;
    return { dir: dsn.dir, parts, chain, deco: (dsn.deco || []).map((x) => ({ ...x, c: col(x.c), w: (x.w || 1) * scale, dbl: x.dbl ? x.dbl * scale : 0, r: x.r ? x.r * scale : 0, line: x.line ? x.line * scale : 0 })) };
  }

  // one book's 3D description at a given size, for the book page and the spine preview
  function book3dOpts(b, base) {
    const D_ = dims(b, base), fk = FONTS[b.spineFont] ? b.spineFont : FONTS[state.settings.spineFont] ? state.settings.spineFont : "classic";
    return { h: D_.h, w: D_.w, d: D_.d, color: b.spineColor, spineUrl: spineUrl(b), coverUrl: b.coverUrl || null, ink: spineInk(b.spineColor), wrapUrl: wrapUrl(b), wrap: wrapOf(b), edges: edgesOf(b),
      font: FONTS[fk], title: b.title, author: b.author, hard: b.binding !== "paper", spineShape: b.binding !== "paper" && b.spineShape === "square" ? "square" : "round", glossy: b.finish === "glossy", design: design3d(b, D_.h) };
  }
  const can3d = () => !!(window.Books3D && window.Books3D.ready() && !window.Books3D.failed);

  function spineTextEl(part, dir, scale) {
    const f = FONTS[part.font] || FONTS.classic;
    const el = document.createElement("span");
    el.className = "sTxt" + (dir === "across" ? " across" : "") + (part.soft ? " soft" : "");
    el.textContent = part.tcase === "upper" ? part.text.toUpperCase() : part.tcase === "lower" ? part.text.toLowerCase() : part.text;
    const rot = dir === "up" ? " rotate(180deg)" : "";
    Object.assign(el.style, {
      fontFamily: f.family, fontWeight: part.bold ? 800 : f.weight, fontSize: (part.size * scale).toFixed(2) + "px",
      letterSpacing: (part.spacing / 100) + "em", top: part.pos + "%", left: `calc(50% + ${part.shift}%)`,
      transform: `translate(-50%, -50%)${rot}`,
    });
    if (part.color) el.style.color = part.color;
    return el;
  }

  function bookEl(b, base, turn) {
    const { h: hh, w, d } = dims(b, base);
    const design = b.spineDesign || autoDesign(b);
    const el = h(`<div class="book ${b.finish === "glossy" ? "glossy" : "matte"}${b.binding === "paper" ? " paper" : " hard"}">
      <div class="body">
        <div class="face front">
          ${b.coverUrl ? `<img class="art" alt="" draggable="false" loading="lazy" referrerpolicy="no-referrer" src="${esc(b.coverUrl)}">` : ""}
          <div class="plain" ${b.coverUrl ? "hidden" : ""}><span class="plainRule"></span><span class="plainTitle">${esc(b.title)}</span><span class="plainAuthor">${esc(b.author)}</span></div>
          <span class="grain"></span><span class="wear"></span><span class="rub"></span><span class="hinge"></span><span class="sheen"></span><span class="fShade"></span>
        </div>
        <div class="face spine"><span class="sForm"></span><span class="grain"></span><span class="wear"></span><span class="rub"></span><span class="sShade"></span></div>
        <div class="face head"></div><div class="face pages"></div><div class="face back"></div><div class="face top"></div><div class="face lid"></div>
      </div><span class="tShade" aria-hidden="true"></span></div>`);
    el.style.cssText = `--w:${w}px;--h:${hh}px;--d:${d}px;--tP:${(w * hh * 1.67 / 5000).toFixed(1)}px;--spine:${b.spineColor};--ink:${spineInk(b.spineColor)}` + (turn !== undefined ? `;--turn:${turn}` : "")
      // every book is worn in its own way: stains, rubbed corners and scratches sit in different places
      + (() => { const r = hash((+b.id || 7) * 31 + 11); return `;--wx:${r % 173}px;--wy:${(r >> 3) % 211}px;--sx:${(r >> 6) % 97}px;--age:${(0.75 + ((r >> 9) % 6) * 0.07).toFixed(2)}`; })();
    const spine = el.querySelector(".spine"), form = spine.querySelector(".sForm");
    const art = spineUrl(b);
    if (art) {
      el.classList.add("painted");
      const im = document.createElement("img"); im.className = "sArt"; im.alt = ""; im.draggable = false; im.src = art;
      spine.prepend(im);
    }
    if (!art) for (const key of ["title", "author", "extra"]) {
      const part = design[key];
      if (part && part.show && part.text && part.text.trim()) form.after(spineTextEl(part, design.dir, hh / 230));
    }
    const img = el.querySelector(".art");
    if (img) img.onerror = () => { img.remove(); el.querySelector(".plain").hidden = false; };
    return el;
  }

  function starsEl(value, onChange, size = 24) {
    const wrap = h(`<div class="stars" role="${onChange ? "radiogroup" : "img"}" aria-label="${value ? value + " out of 5 stars" : "Not rated"}"></div>`);
    const path = "M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.2 1.4-6.4L2.7 9.3l6.5-.7z";
    const draw = (v) => {
      wrap.querySelectorAll(".star").forEach((s, i) => {
        const f = v >= i + 1 ? 1 : v >= i + 0.5 ? 0.5 : 0;
        const full = s.querySelector("path.f");
        full.style.display = f ? "" : "none";
        full.style.clipPath = f === 0.5 ? "inset(0 50% 0 0)" : "";
      });
    };
    for (let i = 1; i <= 5; i++) {
      const s = h(`<span class="star" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 24 24"><path class="e" d="${path}"/><path class="f" d="${path}"/></svg></span>`);
      if (onChange) {
        for (const [cls, v] of [["l", i - 0.5], ["r", i]]) {
          const btn = h(`<button type="button" class="hit ${cls}" aria-label="${v} stars"></button>`);
          btn.onmouseenter = () => draw(v);
          btn.onclick = () => onChange(value === v ? null : v);
          s.append(btn);
        }
      }
      wrap.append(s);
    }
    if (onChange) wrap.onmouseleave = () => draw(value || 0);
    draw(value || 0);
    return wrap;
  }

  // ---------------------------------------------------------------- per-shelf decor switches
  const shelfDecor = (key) => (state.settings.shelfDecor || {})[key] || {};
  function setShelfDecor(key, patch) {
    const all = { ...(state.settings.shelfDecor || {}) };
    all[key] = { ...(all[key] || {}), ...patch };
    state.settings.shelfDecor = all; save();
  }
  // the decorations standing on a shelf. "auto" is the room's own object. Until a shelf is
  // arranged by hand it shows the room's object where the old single-ornament setting put it.
  // each look keeps its own arrangement: objects placed in one room stay in that room
  const lookId = () => state.settings.lookKey || (Object.entries(D.LOOKS).find(([, L]) => L.set.backdrop === state.settings.backdrop && L.set.theme === state.settings.theme) || ["minimal"])[0];
  function decorItems(key) {
    const dz = shelfDecor(key), mine = (dz.byLook || {})[lookId()];
    if (Array.isArray(mine)) return mine;
    // arranged before looks kept their own (v56–57): those belong to the look in use then
    if (Array.isArray(dz.items) && !dz.byLook) {
      const all = { ...(state.settings.shelfDecor || {}) }, { items, ...rest } = dz;
      all[key] = { ...rest, byLook: { [lookId()]: items } };
      state.settings.shelfDecor = all; save(true);
      return items;
    }
    const oc = state.settings.ornament || {};
    if (!oc.kind || oc.kind === "none" || dz.noCandle) return [];
    const pos = oc.pos || "end";
    const first = { id: "d0", kind: "auto", after: pos === "start" ? null : pos === "middle" ? "mid" : "end", on: !dz.out };
    return D.ORNAMENTS[oc.kind] && D.ORNAMENTS[oc.kind].cycle ? [first, { id: "d1", kind: "auto2", after: "mid", on: true }] : [first];
  }
  // a picture of a decoration sized to fill a menu tile
  // Menu pictures are plain images: each drawing is laid out once off screen, the styles the page sheet gives its parts
  // are written onto them, and the result becomes an <img>. A phone draws dozens of images in a scrolling menu easily;
  // dozens of live drawings it could not (the menu broke up into patches on Android Chrome).
  const thumbs = new Map();
  const STYLE_PROPS = ["display", "visibility", "opacity", "fill", "stroke", "fill-opacity", "stroke-opacity", "stroke-width"];
  function thumbUrl(k, H) {
    const id = k + ":" + H; if (thumbs.has(id)) return thumbs.get(id);
    const url = svgUrlOf(D.ornamentEl(k, H, true, true));
    thumbs.set(id, url); return url;
  }
  // v300: an object's silhouette for the 3D light to cast a real shadow from: the object unlit (no flame or glow), its
  // painted pictures copied in, since a picture drawn from an SVG file may not fetch anything else
  const masks = new Map(), pics = new Map();
  const picData = (u) => { if (!pics.has(u)) pics.set(u, fetch(u).then((r) => r.blob()).then((bl) => new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(u); fr.readAsDataURL(bl); })).catch(() => u)); return pics.get(u); };
  function maskFor(k, H, done) {
    const id = k + ":" + H, m = masks.get(id);
    if (m) return m.img;
    masks.set(id, { img: null });
    const el = D.ornamentEl(k, H, false);
    if (!el) return null;
    el.querySelectorAll(".ornGlow, .ornPool, .ornFlame, .litOnly, .ember, .smoke, .bakedSh, .o2Foot").forEach((n) => n.remove());
    let url = svgUrlOf(el); if (!url) return null;
    let txt = decodeURIComponent(url.slice(url.indexOf(",") + 1));
    const refs = [...new Set([...txt.matchAll(/href="([^"#][^"]*)"/g)].map((x) => x[1]).filter((u) => !u.startsWith("data:")))];
    Promise.all(refs.map((u) => picData(new URL(u, location.href).href).then((d) => [u, d]))).then((pairs) => {
      for (const [u, d] of pairs) txt = txt.split(`"${u}"`).join(`"${d}"`);
      const img = new Image(); img.onload = () => { masks.get(id).img = img; done(); }; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(txt);
    });
    return null;
  }
  function svgUrlOf(el) {
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;pointer-events:none";
    host.append(el); document.body.append(host);
    const svg = el.querySelector("svg"); let url = "";
    try {
      const fix = (v) => v.replace(/url\("?[^#")]*#([^")]+)"?\)/g, "url(#$1)");
      svg.querySelectorAll("*").forEach((n) => {
        if (n.closest("defs")) return;
        const cs = getComputedStyle(n), st = [];
        STYLE_PROPS.forEach((p) => { const v = cs.getPropertyValue(p); if (v) st.push(p + ":" + fix(v)); });
        if (!n.hasAttribute("transform") && cs.transform && cs.transform !== "none") st.push("transform:" + cs.transform, "transform-origin:" + cs.transformOrigin, "transform-box:" + cs.transformBox);
        n.setAttribute("style", st.join(";"));
      });
      const shared = document.getElementById("ornShared");
      if (shared) { const d = document.createElementNS("http://www.w3.org/2000/svg", "defs"); d.innerHTML = shared.querySelector("defs").innerHTML; svg.prepend(d); }
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    } catch (e) { url = ""; }
    host.remove();
    return url;
  }
  function ornArt(k, box) {
    const o = D.ORNAMENTS[k], hgt = Math.min(box, (box * 1.15 * 200) / (o.vw || 100)), H = Math.round(hgt / (o.scale || 0.7));
    const url = o.img || thumbUrl(k, H);
    if (!url) return D.ornamentEl(k, H, true, true);
    const w = Math.round(H * (o.scale || 0.7) * o.vw / 200), hh = Math.round(H * (o.scale || 0.7));
    const img = new Image(w, hh); img.className = "ornThumb"; img.alt = ""; img.decoding = "async"; img.draggable = false; img.src = url;
    return img;
  }
  function setDecorItems(key, items) {
    const dz = shelfDecor(key), byLook = { ...(dz.byLook || {}) };
    byLook[lookId()] = items.map(({ id, kind, after, on, top }) => (top === undefined ? { id, kind, after, on } : { id, kind, after, on, top }));
    setShelfDecor(key, { byLook, items: undefined });
  }
  function resolveKind(kind, idx) {
    if (kind !== "auto" && kind !== "auto2") return D.ORNAMENTS[kind] ? kind : null;
    const k = (state.settings.ornament || {}).kind;
    const od = D.ORNAMENTS[k];
    if (!od) return null;
    // a room with a set of objects (the closet) puts two of them on each shelf, taking turns down the room
    if (od.cycle) return od.cycle[(idx * 2 + (kind === "auto2" ? 1 : 0)) % od.cycle.length] || null;
    if (kind === "auto2") return null;
    return od.alt && idx % 2 ? od.alt : k;
  }
  // the bin that shows while a decoration is lifted
  const bin = document.createElement("div");
  bin.className = "decorBin"; bin.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg><span>Tap to remove</span>`;
  document.body.append(bin);
  function showBin(on) { bin.classList.toggle("show", on); document.body.classList.toggle("arrangingDecor", on); if (!on) bin.classList.remove("over"); }
  // after a hold the bin stays, so an object can be removed with a tap; a tap anywhere else puts it away
  const binLabel = bin.querySelector("span");
  let binPending = null;
  function askBin(removeFn) {
    binPending = removeFn; binLabel.textContent = "Tap to remove"; bin.classList.add("ask"); showBin(true);
  }
  function clearBin() {
    if (!binPending) return;
    binPending = null; bin.classList.remove("ask"); showBin(false);
    
  }
  bin.addEventListener("click", (e) => { e.stopPropagation(); const f = binPending; clearBin(); if (f) f(); });
  document.addEventListener("pointerdown", (e) => { if (binPending && !bin.contains(e.target)) clearBin(); }, true);
  function binHit(x, y) { if (!bin.classList.contains("show")) return false; const r = bin.getBoundingClientRect(); return x > r.left - 16 && x < r.right + 16 && y > r.top - 24 && y < r.bottom + 16; }

  // ---------------------------------------------------------------- candle sounds (made on the fly, no files)
  let actx = null;
  function noiseBurst(dur) {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const buf = actx.createBuffer(1, Math.ceil(actx.sampleRate * dur), actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = actx.createBufferSource(); src.buffer = buf; return src;
  }
  // candle sounds are small, close-up sounds: kept well under the room sound
  let candleBus = null;
  const candleOut = () => { if (!candleBus || candleBus.context !== actx) { candleBus = actx.createGain(); candleBus.gain.value = 0.08; const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 450; candleBus.connect(hp).connect(actx.destination); } return candleBus; }; // soft and light: no low thump
  function env(g, t0, peak, attack, decay) { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay); }
  /** Someone blowing a candle out: a long soft "fffooh" of breath, the flame fluttering in it, then quiet. */
  function soundBlow() {
    try {
      const src = noiseBurst(0.95), t = actx.currentTime;
      const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 220;
      const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.4;
      lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(650, t + 0.7);
      const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.07); g.gain.linearRampToValueAtTime(0.38, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      src.connect(hp).connect(lp).connect(g).connect(candleOut()); src.start(t); src.stop(t + 0.95);
      // the flame flapping in the breath before it goes
      const f = noiseBurst(0.4), bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 150; bp.Q.value = 0.8;
      const fg = actx.createGain(); fg.gain.value = 0;
      const lfo = actx.createOscillator(), lg = actx.createGain(); lfo.frequency.value = 17; lg.gain.value = 0.35;
      lfo.connect(lg).connect(fg.gain);
      const fe = actx.createGain(); fe.gain.setValueAtTime(0.0001, t); fe.gain.linearRampToValueAtTime(1, t + 0.05); fe.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      f.connect(bp).connect(fg).connect(fe).connect(candleOut()); f.start(t); f.stop(t + 0.4); lfo.start(t); lfo.stop(t + 0.4);
    } catch (e) { /* no sound available */ }
  }
  /** A pull-chain light switch: the beads rattle, the switch clicks at the bottom, then a softer click as it lets go. */
  function soundPullSwitch(on) {
    try {
      noiseBurst(0.01); // wakes the audio context
      const t = actx.currentTime;
      const click = (at, freq, peak, len) => {
        const s = noiseBurst(len + 0.02), bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 2.5;
        const g = actx.createGain(); env(g, at, peak, 0.002, len);
        s.connect(bp).connect(g).connect(actx.destination); s.start(at); s.stop(at + len + 0.02);
      };
      // ball chain sliding through the switch housing
      for (let k = 0; k < 7; k++) click(t + k * 0.017 + Math.random() * 0.006, 5200 + Math.random() * 1800, 0.07, 0.012);
      // the mechanism: a sharp tick with a little body to it
      const at = t + 0.15;
      click(at, 3000, 0.55, 0.035);
      const o = actx.createOscillator(), og = actx.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(on ? 210 : 170, at); o.frequency.exponentialRampToValueAtTime(90, at + 0.06);
      env(og, at, 0.28, 0.003, 0.07); o.connect(og).connect(actx.destination); o.start(at); o.stop(at + 0.1);
      // the chain springing back up
      click(at + 0.13, 2400, 0.16, 0.025);
      for (let k = 0; k < 4; k++) click(at + 0.16 + k * 0.03, 6000, 0.035, 0.01);
    } catch (e) { /* no sound available */ }
  }
  // small handling sounds (books, pages): quiet, close, no boom
  let sfxBus = null;
  const sfxVol = () => { try { return window.ShelfSfxLevel ? window.ShelfSfxLevel() : 1; } catch (e) { return 1; } };
  const sfxOut = () => { if (!sfxBus || sfxBus.context !== actx) { sfxBus = actx.createGain(); sfxBus.gain.value = 0.16 * sfxVol(); const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 140; sfxBus.connect(hp).connect(actx.destination); } return sfxBus; };
  let lastSlide = 0;
  /** A book dragged a little along a wooden shelf: a dry, grainy scrape with no knock or click. */
  function soundBookSlide() {
    try {
      const now = performance.now(), gap = now - lastSlide; lastSlide = now;
      if (gap < 70) return;
      const quick = gap < 260 ? 0.6 : 1; // a fast swipe gets lighter, shorter drags
      noiseBurst(0.01);
      const t = actx.currentTime, sr = actx.sampleRate, len = (0.26 + Math.random() * 0.08) * (quick < 1 ? 0.75 : 1);
      // friction noise: hiss broken into tiny stick-slip grains, like cloth board on wood
      const buf = actx.createBuffer(1, Math.ceil(sr * len), sr), d = buf.getChannelData(0);
      let grain = 0, next = 0, lp = 0;
      for (let i = 0; i < d.length; i++) {
        if (i >= next) { grain = 0.35 + Math.random() * 0.65; next = i + Math.floor(sr * (0.006 + Math.random() * 0.014)); }
        grain *= 0.9993;
        lp += ((Math.random() * 2 - 1) - lp) * 0.35; // takes the fizz off the top
        d[i] = lp * grain;
      }
      const src = actx.createBufferSource(); src.buffer = buf;
      const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 180;
      const body = actx.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 420; body.Q.value = 0.8; body.gain.value = 5;
      const top = actx.createBiquadFilter(); top.type = "lowpass"; top.frequency.setValueAtTime(2200, t); top.frequency.linearRampToValueAtTime(1300, t + len);
      // eases in, carries, eases out: a push, never a hit
      const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.75 * quick, t + len * 0.3); g.gain.linearRampToValueAtTime(0.55 * quick, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len);
      src.connect(hp).connect(body).connect(top).connect(g).connect(sfxOut()); src.start(t); src.stop(t + len);
    } catch (e) { /* no sound available */ }
  }
  /** A paper page turning over: a crinkly swish that rises and falls, then the page settling. */
  function soundPageTurn() {
    try {
      noiseBurst(0.01); const t = actx.currentTime, len = 0.42 + Math.random() * 0.08, sr = actx.sampleRate;
      // paper noise: hiss with little crinkles in it
      const buf = actx.createBuffer(1, Math.ceil(sr * len), sr), d = buf.getChannelData(0);
      let crink = 0;
      for (let i = 0; i < d.length; i++) {
        if (Math.random() < 0.0016) crink = 0.6 + Math.random() * 0.8;
        crink *= 0.9975;
        d[i] = (Math.random() * 2 - 1) * (0.45 + crink);
      }
      const src = actx.createBufferSource(); src.buffer = buf;
      const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700;
      const bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.55;
      bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(3800, t + len * 0.45); bp.frequency.exponentialRampToValueAtTime(1800, t + len);
      const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + len * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(hp).connect(bp).connect(g).connect(sfxOut()); src.start(t); src.stop(t + len);
      // the page landing: a soft papery flap
      const at = t + len * 0.78, n = noiseBurst(0.12), lp = actx.createBiquadFilter(); lp.type = "bandpass"; lp.frequency.value = 900; lp.Q.value = 0.7;
      const fg = actx.createGain(); env(fg, at, 0.4, 0.006, 0.09);
      n.connect(lp).connect(fg).connect(sfxOut()); n.start(at); n.stop(at + 0.12);
    } catch (e) { /* no sound available */ }
  }
  /** Two little glass prisms touching: a bright, short, slightly out-of-tune ring (small glass rings at
   *  inharmonic partials), the higher ones dying first, with a tiny tick of contact. Very soft. */
  let clinks = [];
  function soundClink(freq, hit, pan) {
    try {
      const now = performance.now(); clinks = clinks.filter((t) => now - t < 1000);
      if (clinks.length > 18 || !actx || actx.state !== "running") return; // never a rattle; and only once audio is already up
      clinks.push(now);
      const t = actx.currentTime + Math.random() * 0.004, v = Math.max(0.05, Math.min(1, hit));
      const out = actx.createGain(); out.gain.value = 0.55 * v * v;
      let dest = out; if (actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = Math.max(-0.6, Math.min(0.6, pan || 0)); out.connect(p); p.connect(sfxOut()); } else out.connect(sfxOut());
      [[1, 0.5, 0.55], [2.32, 0.3, 0.32], [4.25, 0.16, 0.18], [6.63, 0.08, 0.1]].forEach(([r, a, d]) => {
        const f = freq * r * (1 + (Math.random() - 0.5) * 0.004); if (f > 16000) return;
        const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f;
        const len = d * (0.6 + v * 0.6); env(g, t, a, 0.0015, len);
        o.connect(g).connect(dest); o.start(t); o.stop(t + len + 0.05);
      });
      const n = noiseBurst(0.012), hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 6000;
      const ng = actx.createGain(); env(ng, t, 0.12, 0.0008, 0.006); n.connect(hp).connect(ng).connect(dest); n.start(t); n.stop(t + 0.012);
    } catch (e) { /* no sound available */ }
  }
  window.ShelfSfx = { page: soundPageTurn, slide: soundBookSlide, pull: soundPullSwitch, clink: soundClink, setVolume(v) { if (sfxBus) sfxBus.gain.setTargetAtTime(0.16 * v, sfxBus.context.currentTime, 0.05); } };
  /** Turning an hourglass: the sand shifting inside as it tips, a soft wooden knock as it is set down, then the faint
   *  dry trickle of the stream starting again and fading under the room. Kept quiet. */
  function soundHourglass() {
    try {
      noiseBurst(0.01); const t = actx.currentTime;
      const grain = (at, len, freq, peak) => {
        const n = noiseBurst(len + 0.02), f = actx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 1.4;
        const g = actx.createGain(); env(g, at, peak, 0.002, len); n.connect(f).connect(g).connect(sfxOut()); n.start(at); n.stop(at + len + 0.02);
      };
      // the sand sliding over as it tips past level: a soft rush made of many grains
      for (let k = 0; k < 46; k++) { const u = k / 46; grain(t + 0.35 + u * 0.4 + Math.random() * 0.03, 0.02 + Math.random() * 0.03, 2500 + Math.random() * 3500, 0.05 + 0.1 * Math.sin(u * Math.PI)); }
      // set down: a dull wooden knock, low and short
      const at = t + 1.05, n = noiseBurst(0.08), bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 1.2;
      const kg = actx.createGain(); env(kg, at, 0.5, 0.002, 0.07); n.connect(bp).connect(kg).connect(sfxOut()); n.start(at); n.stop(at + 0.08);
      const o = actx.createOscillator(), og = actx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(190, at); o.frequency.exponentialRampToValueAtTime(140, at + 0.09);
      env(og, at, 0.28, 0.002, 0.1); o.connect(og).connect(sfxOut()); o.start(at); o.stop(at + 0.12);
      // the stream starting: a fine, dry trickle that fades away over a few seconds
      for (let k = 0; k < 70; k++) { const u = k / 70; grain(at + 0.15 + u * 3.2 + Math.random() * 0.05, 0.008 + Math.random() * 0.01, 5000 + Math.random() * 4000, 0.045 * (1 - u)); }
    } catch (e) { /* no sound available */ }
  }
  /** A soft glassy shimmer, for things that glow rather than burn. */
  function soundChime(up) {
    try {
      noiseBurst(0.01); const t = actx.currentTime;
      (up ? [1318, 1568, 1976, 2637] : [2637, 1976, 1568, 1318]).forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f;
        env(g, t + i * 0.07, 0.07, 0.01, 0.9); o.connect(g).connect(actx.destination); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 1);
      });
    } catch (e) { /* no sound available */ }
  }
  /** Striking a match: the rough scratch along the box, the head flaring with a whoosh, a few crackles as it burns. */
  function soundLight() {
    try {
      noiseBurst(0.01); const t = actx.currentTime;
      const burst = (at, len, type, freq, q, peak) => {
        const sN = noiseBurst(len + 0.03), f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
        const g = actx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + Math.min(0.006, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        sN.connect(f).connect(g).connect(candleOut()); sN.start(at); sN.stop(at + len + 0.03);
      };
      // the scratch: a quick run of rough grains
      for (let k = 0; k < 7; k++) burst(t + k * 0.021 + Math.random() * 0.006, 0.018 + Math.random() * 0.012, "bandpass", 1800 + Math.random() * 1800, 1.1, 0.12 + k * 0.045);
      // the head catching: a bright hiss that opens up and settles into a soft roar
      const at = t + 0.17, n = noiseBurst(0.9), bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.6;
      bp.frequency.setValueAtTime(700, at); bp.frequency.exponentialRampToValueAtTime(2600, at + 0.05); bp.frequency.exponentialRampToValueAtTime(800, at + 0.6);
      const g = actx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.55, at + 0.035); g.gain.exponentialRampToValueAtTime(0.12, at + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.85);
      n.connect(bp).connect(g).connect(candleOut()); n.start(at); n.stop(at + 0.9);
      const o = actx.createOscillator(), og = actx.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(120, at); o.frequency.exponentialRampToValueAtTime(55, at + 0.12);
      og.gain.setValueAtTime(0.0001, at); og.gain.exponentialRampToValueAtTime(0.22, at + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
      o.connect(og).connect(candleOut()); o.start(at); o.stop(at + 0.16);
      for (let k = 0; k < 4; k++) burst(at + 0.18 + Math.random() * 0.45, 0.006, "highpass", 3500, 0.7, 0.08 + Math.random() * 0.06);
    } catch (e) { /* no sound available */ }
  }

  /** Blow out or light the candle(s) of one ornament, with smoke rising from the wick. */
  function toggleFlame(el, out) {
    const svg = el.querySelector("svg");
    const od = D.ORNAMENTS[el.dataset.kind];
    if (od && od.toggle) { od.toggle(el, out); return; }
    if (el.classList.contains("soft")) { soundChime(!out); el.classList.toggle("lit", !out); return; }
    if (out) {
      soundBlow();
      el.classList.add("snuffing");
      el.querySelectorAll(".ornFlame").forEach((f, i) => {
        const x = +f.dataset.x, y = +f.dataset.y - 2;
        for (let k = 0; k < 2; k++) {
          const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
          const sw = k ? -1 : 1;
          p.setAttribute("d", `M${x} ${y} c${-5 * sw} -9 ${5 * sw} -16 0 -26 c${-5 * sw} -9 ${6 * sw} -17 ${1 * sw} -28 c${-4 * sw} -8 ${4 * sw} -15 ${-1 * sw} -24`);
          p.setAttribute("pathLength", "1"); p.setAttribute("class", "smoke");
          p.style.animationDelay = (0.18 + k * 0.25 + i * 0.05) + "s";
          svg.append(p); setTimeout(() => p.remove(), 3600);
        }
      });
      setTimeout(() => { el.classList.remove("lit", "snuffing"); el.classList.add("embers"); }, 420);
      setTimeout(() => el.classList.remove("embers"), 2200);
    } else {
      soundLight();
      el.classList.remove("embers", "snuffing");
      // the flame appears when the match flares, just after the scratch
      setTimeout(() => { el.classList.add("lit", "lighting"); setTimeout(() => el.classList.remove("lighting"), 700); }, 170);
    }
  }

  // ---------------------------------------------------------------- lights under each shelf
  const plankWidth = () => Math.min(innerWidth, 1200);
  // which lights hang under a shelf: each shelf picks its own in the ✦ menu (kept per look); until then it shows the look's.
  // several can be on at once, e.g. wisteria with fireflies drifting around it
  const NO_SWITCH = ["fireflies", "closetRod", "witchWeb", "forestDust", "mhNeon"]; // v398 osamu: witch's tower webs always lit, no switch // always alive, no cord needed
  const TALLEST = ["closetRod", "vampDrapes", "cottageLotus", "forestCatchers", "forestDust", "starCurtain", "loftCages", "loftSpider", "cabinSwags", "teaBeads", "witchWeb", "winxPend", "mhNeon", "wisteria", "chinese", "candles", "lanterns", "globe", "stars", "fairy", "fireflies"];
  // the look's own lights; a save made before a look got its lights (cottage, vampire) still says "none"
  function lookLights() {
    const s = state.settings.lights || {}, L = D.LOOKS[lookId()], def = L && L.set && L.set.lights;
    return (!s.style || s.style === "none") && !Array.isArray(s.styles) && def && def.style && def.style !== "none" ? def : s;
  }
  function shelfLights(key) {
    const sd = shelfDecor(key), mine = (sd.lightsBy || {})[lookId()], base = lookLights();
    const pick = mine || base;
    let styles = Array.isArray(pick.styles) ? pick.styles : pick.style && pick.style !== "none" ? [pick.style] : [];
    if (!mine && sd.noLights) styles = [];
    // a look whose lights were redrawn swaps the old style for the new one, in old saves too
    const swap = (D.LIGHT_SWAP || {})[lookId()];
    if (swap) styles = [...new Set(styles.map((k) => swap[k] || k))];
    styles = styles.filter((k) => D.LIGHT_STYLES[k] && k !== "none");
    return { styles, colour: pick.colour || base.colour || "warm" };
  }
  function setShelfLights(key, patch) {
    const sd = shelfDecor(key), cur = shelfLights(key);
    setShelfDecor(key, { lightsBy: { ...(sd.lightsBy || {}), [lookId()]: { ...cur, ...patch } } });
  }
  function addLights(root) {
    const key = root.dataset.key, sd = shelfDecor(key);
    const base = lookLights(), L = shelfLights(key);
    // each shelf has its own switch; until it is pulled it follows the look's "on"
    const on = sd.lightsOn !== undefined ? sd.lightsOn : base.on !== false;
    root.querySelectorAll(".lights, .pullCord").forEach((e) => e.remove());
    const plank = root.querySelector(".plank");
    const els = L.styles.map((st) => D.lightsEl(plankWidth(), { style: st, colour: L.colour, on: NO_SWITCH.includes(st) ? true : on, room: lookId(), seed: key })).filter(Boolean);
    els.forEach((el) => plank.append(el));
    // how far the tallest hanging thing reaches (the closet's clothes), so the shelf's caption sits below it
    root.style.setProperty("--lights-h", Math.max(0, ...els.map((e) => parseFloat(e.style.height) || 0)) + "px");
    root.classList.toggle("hasLights", els.length > 0);
    root.dataset.lights = TALLEST.find((k) => L.styles.includes(k)) || "";
    if (!L.styles.some((k) => !NO_SWITCH.includes(k))) return;
    const cfg = { on };
    const cord = h(`<button class="pullCord" aria-label="Turn this shelf's lights ${cfg.on ? "off" : "on"}" aria-pressed="${!!cfg.on}"><i></i><b></b></button>`);
    cord.onclick = () => {
      if (cord.classList.contains("yank")) return;
      const on = cord.getAttribute("aria-pressed") !== "true";
      cord.classList.add("yank"); setTimeout(() => cord.classList.remove("yank"), 1000);
      soundPullSwitch(on);
      setShelfDecor(key, { lightsOn: on });
      // the switch catches at the bottom of the pull; only this shelf's string follows
      setTimeout(() => {
        root.querySelectorAll(".lights").forEach((l) => {
          if (l.classList.contains("fireflies") || l.classList.contains("closetRod")) return;
          l.classList.remove("switchOn", "switchOff"); void l.offsetWidth;
          l.classList.toggle("on", on); l.classList.add(on ? "switchOn" : "switchOff");
          clearTimeout(l._sw); l._sw = setTimeout(() => l.classList.remove("switchOn", "switchOff"), 1600);
        });
        cord.setAttribute("aria-pressed", on); cord.setAttribute("aria-label", `Turn this shelf's lights ${on ? "off" : "on"}`);
      }, 150);
    };
    plank.append(cord);
  }
  let lightsT = 0, lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(lightsT); lightsT = setTimeout(() => document.querySelectorAll(".shelf").forEach(addLights), 200); });

  // ---------------------------------------------------------------- the turning shelf
  const scrollMemory = new Map(); // section key -> front index
  // v546 (osamu: after editing a book, putting it back sent it flying off to the left): a save rebuilds the shelf, and the
  // rebuilt row started scrolled to the very left, so the book's place had moved off screen. Each 3D row now keeps where it was
  const scroll3Memory = new Map(); // section key -> scrollLeft
  const liftMemory = new Map(); // v469: section key -> id of the book taken out of that shelf
  const geom3 = new Map(); // section key -> the 3D floor's depth last time, so a rebuilt shelf starts at the right size
  function shelfEl(key, books, opts = {}) {
    const root = h(`<div class="shelf">
      <div class="scroller" tabindex="0" role="group" aria-roledescription="shelf"><div class="track"><div class="stage"></div></div></div>
      <div class="plank"><i class="skEye"></i><i class="skEye r"></i></div>
      <div class="caption"></div></div>`);
    if ((opts.idx || 0) % 2) root.classList.add("shAlt"); // every other shelf (v418: castle skull / plain slab alternate)
    const scroller = root.querySelector(".scroller"), track = root.querySelector(".track"), stage = root.querySelector(".stage"), caption = root.querySelector(".caption");
    // things that hang from the shelf's front edge live outside the scroller, so they are not cut off
    const hangLayer = h(`<div class="hangLayer"></div>`); root.append(hangLayer);
    // cobwebs tucked under the shelf sit behind the caption, so its words stay readable and tappable over them
    const webLayer = h(`<div class="hangLayer webLayer"></div>`); root.append(webLayer);
    // v276: one light from the front and upper left, so every book and object throws a soft shadow up and to the right onto
    // the wall behind it. The layer is cut off at the line where the shelf floor meets the wall, so no shadow lies on the floor.
    const wallSh = h(`<div class="wallSh" aria-hidden="true"><div class="wsIn"></div></div>`), wsIn = wallSh.firstChild;
    root.querySelector(".stage").prepend(wallSh);
    const bookSh = [];
    // v288: real 3D books (Customize > Books > 3D); the flat books stay, invisible, as the thing you touch
    let b3d = null, topD = 0, b3dErr = false, b3dWait = false, b3dTries = 0;
    // v293 (osamu chose the 3D test shelf's feel): in 3D a tap turns a book to you in place and the others slide aside; a swipe
    // just slides the row along. Each book eases on its own, as on the test shelf.
    // v424 (osamu): 3D books only. The flat books stay in the page, never seen, as the thing you touch; they only show if this
    // device can't run 3D at all
    const is3dMode = !!(window.Books3D && !window.Books3D.failed);
    let pick = -1, anim3 = 0, follow3 = false;
    const op3 = [], tw3 = [];
    if (is3dMode) root.classList.add("pick3d");
    // v469 (osamu): a tap takes the book out of the row instead of turning it in place. op3[i] is how far along that is (0 in the
    // row, 1 floating in front of the shelf), run on a clock so it takes the same time on every phone; books3d.js and layout()
    // shape it into the slide out, the rise and turn, and the row closing up behind it
    // v604 (osamu: picking up and putting down looked choppy, not natural): a little slower, and eased at both ends, so the book
    // leaves the shelf gently and settles back softly instead of dropping in at full speed and stopping dead
    const LIFT_MS = 720, DROP_MS = 640, easeLift = (k) => 0.5 - 0.5 * Math.cos(Math.PI * k);
    const PULL = 0.35, PULL_PILE = 0.55, heldIds = new Set(); // v603: books pulled out to be moved (until they are back in)
    const isHeld = (i) => !!(books[i] && heldIds.has(books[i].id));
    function step3(now) {
      let moving = false;
      // v551 (osamu: switching books, the two passed through each other in front of the shelf): the new book waits until the
      // one going back is mostly home, so they never share the space in front of the row
      let away = 0;
      for (let j = 0; j < count; j++) if (j !== pick && (op3[j] || 0) > away) away = op3[j];
      for (let i = 0; i < count; i++) {
        // v603 (osamu: a book being moved went through the others "like they're not real"): the held book is pulled straight out
        // in front of the row (to the point where a lift would start to turn: PULL_PILE for a pile book, which first lifts the
        // books above it, else PULL), carried along in front of the others, and pushed back in where you let go
        const target = i === pick ? 1 : moveDrag && i === moveDrag.i ? (lyingAt(i) ? PULL_PILE : PULL) : 0, v = op3[i] || 0;
        if (v === 0 && !tw3[i] && target === 0 && books[i]) heldIds.delete(books[i].id);
        if (v === target && !tw3[i]) continue;
        if (i === pick && v < 0.05 && away > 0.3) { tw3[i] = null; moving = true; continue; }
        let t = tw3[i];
        if (!t || t.to !== target) t = tw3[i] = { from: v, to: target, t0: now, dur: (target ? LIFT_MS : DROP_MS) * Math.abs(target - v) };
        const k = t.dur > 0 ? Math.min(1, (now - t.t0) / t.dur) : 1;
        op3[i] = t.from + (t.to - t.from) * easeLift(k);
        if (k >= 1) { op3[i] = target; tw3[i] = null; if (!target && books[i]) heldIds.delete(books[i].id); } else moving = true;
      }
      layout();
      anim3 = moving ? requestAnimationFrame(step3) : 0;
      if (!moving) follow3 = false;
    }
    function pick3(i) {
      if (i >= count || (i >= 0 && !books[i])) return; // v473 (osamu): books lying in a pile lift out too
      pick = i; userMoved = true; follow3 = false;
      if (i >= 0) liftMemory.set(key, books[i].id); else liftMemory.delete(key);
      syncBack();
      if (i >= 0 && window.Books3D && window.Books3D.spin) window.Books3D.spin.set(books[i].id, { yaw: 0, pitch: 0, live: false }); // a new lift starts facing you
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { for (let j = 0; j < count; j++) { op3[j] = j === pick ? 1 : 0; tw3[j] = null; } layout(); return; }
      if (!anim3) anim3 = requestAnimationFrame(step3);
    }
    const putBack = () => { if (pick >= 0) pick3(-1); };
    // v602 (osamu): finding a book with the search slides this row until the book is in the middle, then takes it out on its
    // own; the phone's back button puts a floating book back (see backStep)
    root._lifted = () => pick >= 0;
    root._putBack = putBack;
    root._showBook = (id) => {
      const i = books.findIndex((b) => b.id === id);
      if (i < 0) return;
      if (!is3dMode) { goTo(i); return; }
      if (pick >= 0 && pick !== i) putBack();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const p = bookPos[i];
      if (p) scroller.scrollTo({ left: Math.max(0, scroller.scrollLeft + p.c - viewW / 2), behavior: reduce ? "auto" : "smooth" });
      setTimeout(() => { if (root.isConnected) { pick3(i); syncBack(); } }, p && !reduce ? 450 : 0);
    };
    // the floating book: tap it for its page, drag it to turn it (v542), flick it down (or tap the shelf beside it) to put it back. Its box comes back from the 3D frame, so the touch area matches the book wherever it is drawn
    const liftHit = h(`<button type="button" class="liftHit" hidden aria-label="Open book"></button>`);
    if (is3dMode) {
      stage.append(liftHit);
      // v542 (osamu: "spin the book when you pick it up"): drag the floating book to turn it any way you like (sideways turns it
      // right round, up and down tips it); let go mid-swipe and it keeps turning and slows down. A quick flick down still puts
      // it back, a tap still opens its page. (The old sideways swipe to the next book is now the spin.)
      let st = null, coast = 0;
      const SPIN_K = 0.0125, PITCH_MAX = 0.75;
      const spinOf = () => { const S = window.Books3D && window.Books3D.spin, b = books[pick]; if (!S || !b) return null; let v = S.get(b.id); if (!v) S.set(b.id, (v = { yaw: 0, pitch: 0, live: false })); return v; };
      const kick = () => { if (b3d && b3d.spinKick) b3d.spinKick(); };
      const wrapYaw = (v) => { v.yaw = Math.atan2(Math.sin(v.yaw), Math.cos(v.yaw)); };
      liftHit.addEventListener("pointerdown", (e) => {
        tapOk = false; cancelAnimationFrame(coast); coast = 0;
        st = { x: e.clientX, y: e.clientY, id: e.pointerId, lx: e.clientX, ly: e.clientY, lt: performance.now(), t0: performance.now(), vx: 0, vy: 0, moved: false };
        try { liftHit.setPointerCapture(e.pointerId); } catch (_) {}
      });
      liftHit.addEventListener("pointermove", (e) => {
        if (!st || e.pointerId !== st.id) return;
        if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8) return;
        const sp = spinOf(); if (!sp) return;
        const now = performance.now(), dt = Math.max(1, now - st.lt), mx = e.clientX - st.lx, my = e.clientY - st.ly;
        st.moved = true; sp.live = true;
        sp.yaw += mx * SPIN_K; sp.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, sp.pitch + my * SPIN_K * 0.6));
        st.vx = st.vx * 0.6 + (mx / dt) * 0.4; st.vy = st.vy * 0.6 + (my / dt) * 0.4; st.lx = e.clientX; st.ly = e.clientY; st.lt = now;
        kick();
      });
      const endSpin = (sp) => { sp.live = false; wrapYaw(sp); kick(); };
      liftHit.addEventListener("pointercancel", () => { const sp = st && st.moved ? spinOf() : null; st = null; if (sp) endSpin(sp); });
      liftHit.addEventListener("pointerup", (e) => {
        if (!st || e.pointerId !== st.id) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y, s0 = st; st = null;
        if (!s0.moved) { if (Math.abs(dx) < 12 && Math.abs(dy) < 12) tapOk = true; return; }
        const sp = spinOf(); if (!sp) return;
        // a quick flick straight down: back on the shelf (it unwinds as it goes)
        if (dy > 60 && s0.vy > 0.9 && dy > Math.abs(dx) * 1.5 && performance.now() - s0.t0 < 400) { endSpin(sp); putBack(); return; }
        // otherwise it coasts on, slowing down; the tip eases back a little so it settles upright-ish
        let v = s0.vx * SPIN_K, last = performance.now();
        const run = () => {
          const now = performance.now(), dt = Math.min(48, now - last); last = now;
          sp.yaw += v * dt; v *= Math.exp(-dt / 420); sp.pitch *= Math.exp(-dt / 900);
          if (Math.abs(v) > 0.00004 || Math.abs(sp.pitch) > 0.01) { kick(); coast = requestAnimationFrame(run); } else { coast = 0; endSpin(sp); }
        };
        coast = requestAnimationFrame(run);
      });
      // v474 (osamu: a tap only flashed the page open and shut; only a long press kept it): the page was opened on the finger's
      // lift, then the browser's own click landed on the page's dark backdrop, which closes it. The page now opens on that click
      let tapOk = false;
      liftHit.addEventListener("click", (e) => { const ok = tapOk || e.detail === 0; tapOk = false; if (ok && books[pick]) openBook(books[pick].id); });
      // a tap on the shelf away from any book or object puts the floating one back
      scroller.addEventListener("click", (e) => { if (pick >= 0 && !e.target.closest(".slot, .liftHit, .ornament, button")) putBack(); });
      // the page was rebuilt (a save, a new look): the book that was out stays out, with no second lift
      const was = liftMemory.get(key), wi = was ? books.findIndex((b) => b.id === was) : -1;
      if (wi >= 0) { pick = wi; op3[wi] = 1; }
    }
    if (is3dMode) {
      // v424: the shelf is in 3D from its first frame (it used to show the flat books until the 3D ones were built, and its floor
      // jumped when the 3D floor's depth arrived); the depth it had last time is put back straight away
      root.classList.add("is3d");
      const g3 = geom3.get(key); if (g3) { root.style.setProperty("--top-d", g3.depth); root.style.setProperty("--b3off", g3.below); }
      window.Books3D.whenReady(() => {
        try {
          b3d = window.Books3D.create(stage, { key, tint: document.documentElement.dataset.bdk === "closet" ? "#1c0010" : "#000000" });
          window.Books3D.sweep();
        } catch (e) { console.warn("3D books could not start", e); b3d = null; window.Books3D.failed = true; root.classList.remove("is3d"); }
        requestAnimationFrame(() => layout());
      });
    }
    let sh3 = null; // v294: in 3D, objects' wall shadows follow the 3D light
    const shOff = () => (sh3 ? { x: sh3.x, y: sh3.y } : { x: H * 0.025, y: 0 }); // v280: osamu's picture: wide, soft, to the right, starting at the book's foot
    root.dataset.key = key;
    addLights(root);
    const count = books.length; // v446 (osamu): no "+" add slot at the end of a shelf; books are added with the + button
    let H = 246, STEP = 103, viewW = 0, PAD = 16, front = -1, raf = 0;
    // one step of empty scroll before the first book and after the last: swiping past either end turns that book back, spine out
    // panX: how far two fingers have slid the row by hand, without turning any book
    let panX = 0, curOffset = 0, twoF = null, panEase = 0;
    const lyingAt = (i) => !!(books[i] && books[i].pose === "lie");
    // the nearest upright book from i, looking in direction dir first (lying books are skipped)
    function uprightNear(i, dir = 1) {
      for (let k = 0; k < count; k++) for (const j of [i + dir * k, i - dir * k]) if (j >= 0 && j < count && !lyingAt(j)) return j;
      return -1;
    }
    const slots = [], bookNodes = [];
    let noTap = false, moveDrag = null; // v547: a long press on a book lets you move it along the row
    // decorations stand in the row between books and get pushed along when a book turns.
    // hold one to lift it and move it anywhere on the shelf, or onto the bin to take it away.
    const shelfIdx = opts.idx || 0;
    let items = decorItems(key).map((it) => ({ ...it }));
    let orns = []; // { it, el, w, idx, x, t }
    let bookPos = []; // left edge of each slot as last laid out
    let drag = null;
    let pileSpans = [], pileTops = []; // where each pile of lying books is, as last laid out
    let userMoved = false; // books only make a sound when you move them, not when the page lays out
    books.forEach((b0, i0) => {
      const slot = h(`<button type="button" class="slot" tabindex="-1"></button>`);
      // a lying book is never picked by swiping; a tap just opens it
      // (v547: books can be moved along the row, so a slot always looks up the book that stands in it now)
      slot.onclick = () => { if (noTap) return; const i = slots.indexOf(slot), b = books[i]; if (!b) return; (i === front || (b.pose === "lie" && !is3dMode) ? openBook(b.id) : is3dMode ? pick3(i) : goTo(i)); };
      // v469: in 3D the book's own place in the row is closed up while it floats; a tap on what is left of it opens its page
      stage.append(slot); slots.push(slot);
    });

    function build() {
      viewW = scroller.clientWidth;
      PAD = Math.max(8, root.getBoundingClientRect().left - scroller.getBoundingClientRect().left);
      H = viewW < 560 ? 196 : 246;
      STEP = Math.round(H * 0.42);
      root.style.setProperty("--shelf-h", H + "px");
      track.style.width = (count + 1) * STEP + viewW + "px";
      stage.style.width = viewW + "px";
      track.querySelectorAll(".snap").forEach((n) => n.remove());
      for (let i = 0; i <= count + 1 && !is3dMode; i++) { if (lyingAt(i - 1)) continue; const s = h(`<span class="snap"></span>`); s.style.left = i * STEP + "px"; track.prepend(s); }
      books.forEach((b, i) => {
        const node = bookEl(b, H); bookNodes[i] = node;
        slots[i].replaceChildren(node, h(`<span class="nbSh" aria-hidden="true"></span>`), h(`<span class="depSh" aria-hidden="true"></span>`), h(`<span class="ftSh" aria-hidden="true"></span>`));
        slots[i].style.height = dims(b, H).h + "px";
        slots[i].setAttribute("aria-label", b.title);
      });
      wsIn.querySelectorAll(".wsB").forEach((n) => n.remove()); bookSh.length = 0;
      books.forEach((b, i) => { const s = h(`<span class="wsB"></span>`); wsIn.append(s); bookSh[i] = s; });
      const plank = root.querySelector(".plank");
      hangLayer.style.left = scroller.offsetLeft + "px"; hangLayer.style.top = plank.offsetTop + "px"; hangLayer.style.width = viewW + "px";
      webLayer.style.cssText = hangLayer.style.cssText;
      buildOrns();
      buildWebs();
    }

    // the witch's tower gathers cobwebs where nothing is ever moved: tucked up under the shelf in its corners, never on
    // a book or an object. Each one is spun from its own seed, so no two match. A tap brushes one away.
    let webs = [];
    function buildWebs() {
      webs.forEach((w) => w.el.remove()); webs = [];
      // v392: osamu replaced the thread webs with stained-glass corner webs (the witchWeb light style), so none are spun now
      if (true || lookId() !== "witch" || !window.ShelfWebs) return;
      const W = window.ShelfWebs, pl = root.querySelector(".plank");
      let top = Math.max(0, (pl || {}).offsetHeight - 1 || 0);
      // v391: a painted shelf front (the plank's ::after) can hang lower than the plank itself; tuck the webs under it, not across it
      const af = pl && getComputedStyle(pl, "::after");
      if (af && af.display !== "none" && af.position === "absolute") { const b = (parseFloat(af.top) || 0) + (parseFloat(af.height) || 0) - 3; if (b > top) top = Math.round(b); }
      const hk = hash([...key].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0);
      // every shelf has at least one corner web; most have both
      const left = hk % 5 !== 3, right = !left || hk % 7 !== 2;
      const put = (el, x) => { if (!el) return; if (x === "right") { el.style.left = "auto"; el.style.right = "0"; } else el.style.left = typeof x === "number" ? Math.round(x) + "px" : x; el.style.top = top + "px"; webLayer.append(el); webs.push({ el, hang: true }); };
      if (left) { const w = 46 + (hk % 23), hh = 38 + ((hk >> 3) % 22); put(W.make(`${key}:cl`, "ceiling", w, hh, false), 0); }
      if (right) { const w = 44 + ((hk >> 5) % 25), hh = 36 + ((hk >> 7) % 24); put(W.make(`${key}:cr`, "ceiling", w, hh, true), "right"); }
    }

    function idxOf(it) {
      if (it.after == null) return 0;
      if (it.after === "end") return books.length;
      if (it.after === "mid") return Math.ceil(books.length / 2);
      const i = books.findIndex((b) => b.id === it.after);
      return i < 0 ? books.length : i + 1;
    }
    function buildOrns() {
      orns.forEach((o) => { o.el.remove(); if (o.sh) o.sh.remove(); if (o.wg) o.wg.remove(); });
      orns = [];
      if (!books.length || NO_OBJECTS) return; // v435: objects are gone from the app (saved ones stay in the backup, unshown)
      items.forEach((it) => { const o = makeOrn(it); if (o) orns.push(o); });
      sortOrns();
    }
    function makeOrn(it) {
        const kind = resolveKind(it.kind, shelfIdx);
        const el = kind && D.ornamentEl(kind, H, (D.ORNAMENTS[kind] || {}).startOff ? it.lit === true : it.on !== false);
        if (!el) return null;
        const hang = !!D.ORNAMENTS[kind].hang, vis = parseFloat(el.style.width);
        // a hanging thing takes no room in the row: it hangs at the gap between two books
        const o = { it, el, hang, vis, w: hang ? 0 : vis + 10, idx: idxOf(it), x: null, t: 0 };
        el.onclick = (e) => {
          if (el._noClick) { el._noClick = false; return; }
          e.stopPropagation();
          const od = D.ORNAMENTS[kind];
          if (od && od.hourglass) { if (D.hourglassFlip(el)) soundHourglass(); return; }
          // an object that does nothing stays still when tapped; only hanging clothes swing
          if (od && od.still) { if (hang) { el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); } return; }
          if (el.classList.contains("snuffing")) return;
          it.on = !el.classList.contains("lit"); if (D.ORNAMENTS[kind].startOff) it.lit = it.on;
          toggleFlame(el, !it.on);
          saveItems();
          if (b3d) requestAnimationFrame(() => b3d && layout()); // the 3D lamp light follows the switch (it fades itself)
          if (b3d) setTimeout(() => b3d && layout(), 260); // v434: a switch that lags its tap (the pink lamp's pull chain) is caught too
        };
        armDrag(o);
        (hang ? hangLayer : stage).append(el);
        // its wall shadow: the same object, unlit, turned into a soft dark silhouette behind it
        if (!hang) { const sh = D.ornamentEl(kind, H, false); if (sh) { sh.classList.add("wsO"); sh.removeAttribute("id"); wsIn.append(sh); o.sh = sh; } }
        // v434: a lamp or candle lights the wall behind it too (a soft wash in its colour, behind the books), following its switch
        if (!hang && D.ORNAMENTS[kind].light) {
          const L = D.ORNAMENTS[kind].light, od = D.ORNAMENTS[kind], ux = L.pts.reduce((a, p) => a + p[0], 0) / L.pts.length, uy = L.pts.reduce((a, p) => a + p[1], 0) / L.pts.length;
          const wg = h(`<div class="o2Wg${L.flick ? " flick" : ""}" style="width:${el.style.width};height:${el.style.height};--c:${L.color};--lx:${(ux / od.vw * 100).toFixed(1)}%;--ly:${(uy / 2).toFixed(1)}%;--r:${Math.round(parseFloat(el.style.height) * (L.wash || 1.5))}px"></div>`);
          wsIn.append(wg); o.wg = wg;
          const sync = () => wg.classList.toggle("on", el.classList.contains("lit"));
          sync(); new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["class"] });
        }
        return o;
    }
    // keep the stored order the same as the order on the shelf
    const sortOrns = () => { orns = orns.map((o, k) => [o, k]).sort((a, b) => a[0].idx - b[0].idx || a[1] - b[1]).map((p) => p[0]); root.classList.toggle("hasHang", orns.some((o) => o.hang)); };
    function saveItems() {
      items = orns.map((o) => o.it);
      setDecorItems(key, items);
    }

    // ---- hold to lift, then drag
    function armDrag(o) {
      const el = o.el;
      el.addEventListener("contextmenu", (e) => e.preventDefault());
      el.addEventListener("touchmove", (e) => { if (drag && drag.o === o) e.preventDefault(); }, { passive: false });
      el.addEventListener("pointerdown", (e) => {
        if (drag || (e.pointerType === "mouse" && e.button !== 0)) return;
        const sx = e.clientX, sy = e.clientY, id = e.pointerId;
        let timer = setTimeout(() => start(e), 380);
        const cancel = () => { clearTimeout(timer); timer = 0; off(); };
        const pre = (ev) => { if (ev.pointerId === id && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) cancel(); };
        const off = () => { el.removeEventListener("pointermove", pre); el.removeEventListener("pointerup", cancel); el.removeEventListener("pointercancel", cancel); };
        el.addEventListener("pointermove", pre); el.addEventListener("pointerup", cancel); el.addEventListener("pointercancel", cancel);
        function start(ev) {
          off(); if (!el.isConnected) return;
          try { el.setPointerCapture(id); } catch {}
          const r = el.getBoundingClientRect();
          // a copy follows the finger above everything; the real one keeps its gap in the row
          const ghost = el.cloneNode(true);
          ghost.classList.add("ornGhost"); ghost.onclick = null; ghost.style.scale = ghost.style.translate = ""; // the copy follows the finger at full size
          ghost.style.transform = `translate3d(${r.left}px,${r.top}px,0)`;
          document.body.append(ghost);
          try {
            const oa = el.getAnimations({ subtree: true }), ga = ghost.getAnimations({ subtree: true });
            if (oa.length === ga.length) ga.forEach((a, k) => { if (oa[k].currentTime != null) a.currentTime = oa[k].currentTime; });
          } catch {}
          requestAnimationFrame(() => ghost.classList.add("up"));
          drag = { o, id, ghost, gx: sx - r.left, gy: sy - r.top, cx: sx, cy: sy, raf: 0, over: false };
          root.classList.add("arranging"); el.classList.add("placeholder");
          if (navigator.vibrate) navigator.vibrate(12);
          document.body.classList.add("arrangingDecor");   // no drop-to-remove: the bin only offers "Tap to remove" after letting go
          const move = (m) => { if (m.pointerId !== id) return; drag.cx = m.clientX; drag.cy = m.clientY; dragFrame(); };
          const end = (m) => {
            if (m.pointerId !== id) return;
            el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
            el._noClick = true; setTimeout(() => (el._noClick = false), 400);
            drop(m.type === "pointercancel");
          };
          el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
          const tick = () => { if (!drag) return; autoScroll(); drag.raf = requestAnimationFrame(tick); };
          drag.raf = requestAnimationFrame(tick);
          dragFrame();
        }
      });
    }
    function autoScroll() {
      const r = scroller.getBoundingClientRect(), edge = 46;
      let v = 0;
      if (drag.cx < r.left + edge) v = -(r.left + edge - drag.cx) / edge;
      else if (drag.cx > r.right - edge) v = (drag.cx - (r.right - edge)) / edge;
      if (v) { scroller.scrollLeft += Math.max(-1, Math.min(1, v)) * 9; dragFrame(); }
    }
    function dragFrame() {
      const o = drag.o, sr = stage.getBoundingClientRect();
      const left = drag.cx - sr.left - drag.gx, mid = left + o.vis / 2;
      // the gap goes before the first book whose middle is still to the right of the object
      let idx = 0, top = false;
      // held over a pile it goes on top; beside a pile it stands on the shelf
      const pile = o.hang ? null : pileSpans.find((p) => p.L != null && mid > p.L + 3 && mid < p.R - 3);
      if (pile) { idx = pile.e + 1; top = true; }
      else {
        for (let i = 0; i < books.length; i++) if (bookPos[i] != null && bookPos[i].c < mid) idx = i + 1;
        const p = pileSpans.find((p) => idx > p.s && idx <= p.e);
        if (p) idx = mid < (p.L + p.R) / 2 ? p.s : p.e + 1;
      }
      if (idx !== o.idx || top !== o.it.top) { o.idx = idx; o.it.top = top; sortOrns(); }
      layout();
      // it slides along the shelf and never leaves it: only the finger's x moves it, and it stands where it would land
      const y = o.el.getBoundingClientRect().top;
      drag.ghost.style.transform = `translate3d(${drag.cx - drag.gx}px,${y}px,0)`;
    }
    function drop(cancelled) {
      const o = drag.o, ghost = drag.ghost; cancelAnimationFrame(drag.raf);
      const remove = drag.over && !cancelled;
      drag = null; showBin(false);
      ghost.classList.remove("up", "binning");
      if (remove) {
        ghost.classList.add("vanish");
        orns = orns.filter((x) => x !== o); o.el.remove(); if (o.sh) o.sh.remove(); if (o.wg) o.wg.remove(); sortOrns();
        setTimeout(() => ghost.remove(), 320);
        if (navigator.vibrate) navigator.vibrate(8);
      } else {
        o.it.after = o.idx === 0 ? null : o.idx >= books.length ? "end" : books[o.idx - 1].id;
        if (!cancelled) askBin(() => {
          if (!orns.includes(o)) return;
          o.el.style.pointerEvents = "none";
          const an = o.el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6 }], { duration: 260, easing: "ease-in" });
          an.onfinish = () => { orns = orns.filter((x) => x !== o); o.el.remove(); if (o.sh) o.sh.remove(); if (o.wg) o.wg.remove(); sortOrns(); saveItems(); layout(); };
          if (navigator.vibrate) navigator.vibrate(8);
        });
      }
      saveItems();
      layout();
      if (!remove) {
        // the copy glides down into its gap, then the real one takes over
        const sr = stage.getBoundingClientRect(), h = parseFloat(o.el.style.height);
        const top = o.el.getBoundingClientRect().top;
        ghost.classList.add("settle");
        ghost.style.transform = `translate3d(${sr.left + o.x}px,${top}px,0)`;
        setTimeout(() => { o.el.classList.remove("placeholder"); ghost.remove(); o.box = null; layout(); /* v427: the 3D shadow comes back once it lands (it stayed hidden until a reload) */ o.el.classList.add("landed"); setTimeout(() => o.el.classList.remove("landed"), 360); }, 300);
      }
      setTimeout(() => root.classList.remove("arranging"), 320);
    }

    function layout() {
      if (!viewW) return;
      const g = is3dMode ? pick : Math.max(-1, Math.min(count, scroller.scrollLeft / STEP - 1)); // -1 and count: every book spine out
      const f = Math.max(0, Math.min(count - 1, g));
      // each book: how open it is (0 spine out, 1 turned to show its cover), its width as seen, and its pose
      const opens = [], base = [], poses = [], dm = [];
      for (let i = 0; i < count; i++) {
        const b = books[i];
        const o = Math.max(0, Math.min(1, 1 - Math.abs(i - g)));
        // a book lying in a pile stays lying when it is picked; only upright books turn to show their cover
        const open = b && b.pose === "lie" ? 0 : is3dMode ? 0 /* v469: books no longer turn in the row; a picked one is lifted out */ : o * o * (3 - 2 * o);
        opens.push(open);
        if (!b) { base.push(30); poses.push("stand"); dm.push(null); continue; }
        const D_ = dims(b, H), a = ((1 - open) * Math.PI) / 2;
        dm.push(D_);
        base.push(D_.w * Math.cos(a) + D_.d * Math.sin(a));
        poses.push(b.pose === "lean" || b.pose === "lie" ? b.pose : "stand");
      }
      // an object right after a lying book sits on top of that pile instead of taking room in the row
      // lying books next to each other make one pile; objects never split it
      const groups = []; // {start, end} of piles
      for (let i = 0; i < books.length; i++) {
        if (poses[i] !== "lie") continue;
        const g = groups[groups.length - 1];
        if (g && g.end === i - 1) g.end = i; else groups.push({ start: i, end: i });
      }
      const groupOf = new Map(); groups.forEach((g) => { for (let i = g.start; i <= g.end; i++) groupOf.set(i, g); });
      // an object sits on top of a pile when it was put there (it.top); one placed after a lying book before
      // this choice existed stays on top too. Anything else stands on the shelf beside the pile.
      const onPile = new Set(), pileOrns = new Map(); // group -> objects on it
      for (const o of orns) {
        if (o.hang || o.idx < 1) continue;
        const g = groupOf.get(o.idx - 1);
        if (!g) continue;
        const inside = o.idx - 1 < g.end; // between two books of the pile: it can only be on top
        if (inside || o.it.top === true || (o.it.top === undefined && o.idx - 1 === g.end)) {
          onPile.add(o); if (!pileOrns.has(g)) pileOrns.set(g, []); pileOrns.get(g).push(o);
        }
      }
      const LEAN = (16 * Math.PI) / 180;
      // each leaning book settles at its own angle, between about 11 and 19 degrees
      const leanA0 = (i) => LEAN * (0.7 + (hash((+books[i].id || i) * 13 + 5) % 6) * 0.1);
      const leanAng = []; // v597: the angle each leaning book really settles at (see leanOnLean below)
      const leanA = (i) => leanAng[i] != null ? leanAng[i] : leanA0(i);
      // how much room each book takes in the row
      const widths = [];
      for (const g of groups) {
        g.S = 0; g.extra = 0;
        for (let i = g.start; i <= g.end; i++) { g.S = Math.max(g.S, dm[i].h * (1 - opens[i])); g.extra += opens[i] * (base[i] + 8); }
        g.n = g.end - g.start + 1;
      }
      // a leaning book rests where it really touches its neighbour: against its side if the neighbour is tall enough,
      // otherwise on the neighbour's top corner, so it never hangs in the air or sinks into the next book
      const PILE_GAP = 1 + H * 0.008; // v280: books touch, as in osamu's reference
      // a standing book's spine is nearer to you than its box, so it reaches a little lower on the shelf; lying books
      // are set down by the same amount so the pile stands on the same floor line instead of floating above it
      const SINK = 0; // v280: with the far eye (v279) a standing spine no longer reaches lower than its box, so piles sit on the same line // a lying book looks a little longer than its box (its near face is closer to you)
      // v274 (osamu's mockups): a book leans onto a STANDING neighbour, as on a real shelf: the one on its left if that
      // stands, else the one on its right; only when neither stands does it rest on a pile or another leaning book
      const stands = (j) => j >= 0 && j < count && dm[j] && poses[j] === "stand";
      const leanLeft = [];
      // v597 (osamu: "when books are leaning they can't lean together"): a book next to one that already leans its way leans onto
      // it, like dominoes, resting on that book's slanted side (not on air beside its foot) and leaning at least as far
      const isLean = (j) => j >= 0 && j < count && dm[j] && poses[j] === "lean" && !groupOf.has(j);
      for (let i = 0; i < count; i++) leanLeft[i] = stands(i - 1) || (isLean(i - 1) && leanLeft[i - 1]) ? true : stands(i + 1) ? false : i > 0;
      const leanOnLean = (i) => isLean(i) && (leanLeft[i] ? isLean(i - 1) && leanLeft[i - 1] : isLean(i + 1) && !leanLeft[i + 1]);
      const DOMINO = (1.5 * Math.PI) / 180;
      for (let i = 0; i < count; i++) if (leanOnLean(i) && leanLeft[i]) leanAng[i] = Math.max(leanA0(i), leanA(i - 1) + DOMINO);
      for (let i = count - 1; i >= 0; i--) if (leanOnLean(i) && !leanLeft[i]) leanAng[i] = Math.max(leanA0(i), leanA(i + 1) + DOMINO);
      // where a leaning book's foot sits (how far from its place in the row) when it rests on book j at angle p
      const footOn = (i, j, p) => {
        const h_ = dm[i].h, ok = j >= 0 && j < count && dm[j];
        if (ok && isLean(j) && leanLeft[j] === leanLeft[i]) {
          // the neighbour's side facing this book starts at its raised bottom corner (yb above the shelf) and runs up at its own
          // angle; this book's side runs up from its foot at its angle. The gap between them changes evenly with height, so they
          // touch at one end of the stretch both sides share: at the neighbour's corner, or at the top of the shorter book
          const pj = leanA(j) * (1 - opens[j]), yb = base[j] * Math.sin(pj), yt = Math.max(yb, Math.min(yb + dm[j].h * Math.cos(pj), h_ * Math.cos(p)));
          const F = Math.max(...[yb, yt].map((y) => y * Math.tan(p) - (y - yb) * Math.tan(pj)));
          return Math.max(0, F - 1);
        }
        let hn = h_;
        if (ok) hn = groupOf.has(j) ? groupHeight(groupOf.get(j)) : poses[j] === "lean" ? dm[j].h * Math.cos(leanA(j) * (1 - opens[j])) : dm[j].h;
        return Math.min(h_ * Math.sin(p), Math.max(0, hn - 2) * Math.tan(p));
      };
      // v602 (osamu's video: a book went straight through another): when the book a leaning book rests on is taken out, it first
      // slides straight out towards you, rising only as much as keeps its foot above the shelf's front edge (books3d bearer).
      // While it does, the leaning book is pushed a little more upright by it, just enough that the rising book's top never cuts
      // into it; once the taken book is clear and the row closes up, the leaning book tips over onto the next book along
      const BEAR_TIP = 0.45, bearU = (L) => { const t = Math.max(0, Math.min(1, L / 0.4)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      const bearClear = (j) => dm[j].w + H * 0.05;
      const leanFoot = (i) => {
        const p = leanA(i) * (1 - opens[i]), j = leanLeft[i] ? i - 1 : i + 1;
        const f0 = footOn(i, j, p);
        const L = is3dMode && j >= 0 && j < count && dm[j] && !groupOf.has(j) ? op3[j] || 0 : 0;
        if (L <= 0) return f0;
        const dy = BEAR_TIP * bearClear(j) * bearU(L) + 3, h_ = dm[i].h;
        const pj = isLean(j) ? leanA(j) * (1 - opens[j]) : 0, topJ = isLean(j) ? base[j] * Math.sin(pj) + dm[j].h * Math.cos(pj) : dm[j].h;
        const yc = Math.min(topJ, h_ * Math.cos(p));
        const tq = topJ <= h_ * Math.cos(p) ? (yc * Math.tan(p)) / (yc + dy) : Math.tan(p) - (dy * Math.tan(pj)) / Math.max(1, yc);
        const q1 = Math.atan(Math.max(0, tq));
        const j2 = leanLeft[i] ? j - 1 : j + 1;
        const pF = isLean(j2) && leanLeft[j2] === leanLeft[i] ? Math.max(leanA0(i), leanA(j2) + DOMINO) : leanA0(i);
        const fF = footOn(i, j2, pF);
        const t = isHeld(j) ? 0 : Math.max(0, Math.min(1, (L - 0.2) / 0.8)), g = t * t * (3 - 2 * t); // = gapK below: the taken book's place closes up
        leanAng[i] = q1 + (pF - q1) * g;
        return f0 + (fF - f0) * g;
      };
      function groupHeight(g) { let y = 0; for (let k = g.start; k <= g.end; k++) y += dm[k].d * (1 - opens[k]); return y; }
      const feet = [];
      for (let i = 0; i < count; i++) {
        if (groupOf.has(i)) { const g = groupOf.get(i); widths.push((g.S + PILE_GAP * 2) / g.n + opens[i] * (base[i] + 8)); continue; }
        if (poses[i] === "lean") { feet[i] = leanFoot(i); const p = leanA(i) * (1 - opens[i]); widths.push(base[i] * Math.cos(p) + feet[i] + 1); continue; }
        widths.push(base[i]);
      }
      // v469: the row closes up where a book has been taken out, starting just after it has slid clear of its neighbours
      const gapK = (L) => { const t = Math.max(0, Math.min(1, (L - 0.2) / 0.8)); return t * t * (3 - 2 * t); };
      const pileSettle = (L) => { const t = Math.max(0, Math.min(1, (L - 0.55) / 0.45)); return t * t * (3 - 2 * t); };
      const easeIO3 = (t) => t * t * (3 - 2 * t), pileRide = (d) => d * 0.12 + H * 0.012, PILE_TIP = 0.45; // PILE_TIP: same as books3d (rise per unit slid out = eye height / camera distance on a phone)
      const fullW = widths.slice();
      if (is3dMode) for (let i = 0; i < count; i++) if (op3[i] > 0 && !groupOf.has(i) && !isHeld(i)) widths[i] *= 1 - gapK(op3[i]); // a book held to be moved keeps its place open
      const ornW = (o) => (onPile.has(o) ? 0 : o.w);
      // the row stays put; it only slides when it is wider than the screen
      const fl = Math.floor(f);
      let openAt = 0; for (let i = 0; i < fl; i++) openAt += widths[i];
      openAt += (f - fl) * (widths[fl] || 0);
      // the open point passes over each decoration gradually, so the row never jumps
      let ornTotal = 0;
      for (const o of orns) { openAt += ornW(o) * Math.max(0, Math.min(1, f - (o.idx - 1))); ornTotal += ornW(o); }
      const total = widths.reduce((s, v) => s + v, 0) + ornTotal;
      const maxOff = Math.max(0, total - (viewW - PAD * 2));
      // over the last step of the scroll the row slides on until the last object is in view, so objects standing after
      // the last book can always be reached without the row scrolling past the end of the shelf
      const endT = Math.max(0, Math.min(1, g - (count - 1)));
      let off0 = Math.max(0, Math.min(maxOff, openAt - viewW * 0.3)); off0 += (maxOff - off0) * endT;
      let offset;
      if (is3dMode) {
        // the row is as wide to scroll as it is long, so a swipe moves it under your finger
        const tw = Math.round(viewW + maxOff); if (Math.abs(parseFloat(track.style.width) - tw) > 1) track.style.width = tw + "px";
        offset = Math.max(0, Math.min(maxOff, scroller.scrollLeft));
      } else offset = Math.max(0, Math.min(maxOff, off0 + panX));
      panX = is3dMode ? 0 : offset - off0; curOffset = offset;
      let x = 0, k = 0;
      const placeOrn = (o, lift = 0, cx = null) => {
        const left = cx != null ? cx - o.vis / 2 : o.hang ? PAD + x - offset - o.vis / 2 : PAD + x - offset + 5;
        if (cx == null) x += o.w;
        o.el.style.transform = `translate3d(${left.toFixed(1)}px,${(-lift).toFixed(1)}px,0)`; o.lift = lift; o.left = left;
        if (o.sh) { const so = shOff(); o.sh.style.transform = `translate3d(${(left + so.x).toFixed(1)}px,${(so.y - lift).toFixed(1)}px,0)`; }
        if (o.wg) o.wg.style.transform = `translate3d(${left.toFixed(1)}px,${(-lift).toFixed(1)}px,0)`;
        o.el.classList.toggle("onPile", cx != null);
        // a flame leans away from the way it is being pushed, then settles
        if (o.x !== null && Math.abs(left - o.x) > 0.3 && !root.classList.contains("arranging")) {
          const lean = Math.max(-30, Math.min(30, -(left - o.x) * 6));
          o.el.style.setProperty("--lean", lean.toFixed(1) + "deg");
          clearTimeout(o.t); o.t = setTimeout(() => o.el.style.setProperty("--lean", "0deg"), 140);
        }
        o.x = left;
      };
      const pileAt = new Map(); // group -> { L, top }
      for (let i = 0; i < count; i++) {
        while (k < orns.length && orns[k].idx <= i) { const o = orns[k++]; if (!onPile.has(o)) placeOrn(o); }
        const left = PAD + x - offset; x += widths[i];
        bookPos[i] = { l: left, c: left + widths[i] / 2 };
        const slot = slots[i];
        const vis = left + widths[i] > -120 && left < viewW + 120;
        slot.style.visibility = vis ? "visible" : "hidden";
        const sh = bookSh[i];
        if (sh) sh.style.visibility = slot.style.visibility;
        if (!vis && !groupOf.has(i)) continue;
        slot.style.width = base[i] + "px";
        slot.classList.toggle("lifted", is3dMode && op3[i] > 0.3 && !isHeld(i)); // v469: its empty place in the row takes no taps
        const pose = poses[i], open = opens[i];
        if (groupOf.has(i)) {
          // in a pile: lying on the books below it; while it is chosen it stands up beside the pile and turns its cover to you
          const g = groupOf.get(i);
          if (i === g.start) { g.L = left; g.y = -SINK; g.ex = 0; g.ride = 0; }
          const h_ = dm[i].h, d_ = dm[i].d, jit = ((hash(books[i].id) % 7) - 3) * H * 0.01;
          // lying books keep a small gap from the books either side and never stick out past the pile
          const lyX = Math.max(g.L + PILE_GAP, Math.min(g.L + PILE_GAP + g.S - h_, g.L + PILE_GAP + (g.S - h_) / 2 + jit)), lyY = g.y + g.ride;
          const stX = g.L + g.S + PILE_GAP * 2 + g.ex + 4;
          // v535 (osamu: a book taken from a pile passed through the books on top of it): the books above ride up on it a little,
          // it slides straight out from under them, and only once it is clear do they settle down onto the pile (pileSettle)
          const L3 = is3dMode ? op3[i] || 0 : 0;
          if (L3 > 0 && i < g.end) g.ride += (pileRide(d_) * easeIO3(Math.min(1, L3 / 0.22)) + (dm[i].w + H * 0.05) * PILE_TIP * easeIO3(Math.max(0, Math.min(1, (L3 - 0.18) / 0.37)))) * (1 - pileSettle(L3));
          g.y += d_ * (1 - open) * (is3dMode ? 1 - pileSettle(L3) : 1); g.ex += open * (base[i] + 8);
          // centre of the book lying down and standing up, then the slot is moved and turned about its centre
          const W = base[i], cxL = lyX + h_ / 2, cyL = lyY + W / 2, cxS = stX + W / 2, cyS = h_ / 2;
          const cx = cxL + (cxS - cxL) * open, cy = cyL + (cyS - cyL) * open;
          slot.style.transformOrigin = "50% 50%";
          slot.style.transform = `translate3d(${(cx - W / 2).toFixed(1)}px,${(h_ / 2 - cy).toFixed(1)}px,0) rotate(${(-90 * (1 - open)).toFixed(2)}deg)`;
          slot.classList.add("lying");
          bookPos[i].cy = cy; bookPos[i].lx = cx; bookPos[i].half = W / 2; // v597: where it lies, measured up from the shelf (moving a book up or down a pile)
          if (i === g.end) pileAt.set(g, { cx: lyX + h_ / 2, top: g.y, x: lyX, w: h_, c: books[i].spineColor });
        } else if (pose === "lean") {
          // resting on its bottom corner with its top against the neighbour; it straightens up as it turns to you
          // the spine's near face looks a little taller than the box, so a tilted book is lifted by that much: its
          // corner then sits on the shelf instead of sinking into it and being cut off flat
          const p = leanA(i) * (1 - open), W = base[i], toLeft = leanLeft[i], foot = feet[i] || 0, up = 0;
          if (toLeft) { slot.style.transformOrigin = "0 100%"; slot.style.transform = `translate3d(${(left + 1 + foot).toFixed(1)}px,${up}px,0) rotate(${(-p * 180 / Math.PI).toFixed(2)}deg)`; }
          else { slot.style.transformOrigin = "100% 100%"; slot.style.transform = `translate3d(${(left + W * Math.cos(p) - W).toFixed(1)}px,${up}px,0) rotate(${(p * 180 / Math.PI).toFixed(2)}deg)`; }
          slot.classList.remove("lying");
        } else {
          // v280 (osamu's reference): not every book is pushed in to the same depth. A book set further back stands a little higher
          // on the floor (seen from above) and sits in the shade of its neighbours
          const rec = [0, 0, 1, 0, 2, 0, 1][hash((+(books[i] && books[i].id) || i) * 7 + 3) % 7] * (1 - open);
          slot.style.setProperty("--rec", (rec / 2).toFixed(2));
          slot.style.transformOrigin = "";
          slot.style.transform = `translate3d(${left}px,0,0)`; // v282: every foot on the same line, as in osamu's picture
          slot.classList.remove("lying");
        }
        // v597 (osamu: lying books were hard to move): the top book of a pile also takes the touch on its cover, seen from above
        // over the pile, not only on the thin strip of its spine
        slot.classList.toggle("lieTop", groupOf.has(i) && i === groupOf.get(i).end);
        if (groupOf.has(i)) slot.style.setProperty("--lieHit", Math.round(dm[i].w * 0.36) + "px");
        // v284: a crevice is only drawn where a book really touches a standing neighbour; at the row's ends, beside a pile or an
        // object it showed as a loose grey strip next to the book
        {
          const lean = poses[i] === "lean" && !groupOf.has(i);
          slot.classList.toggle("lean", lean);
          // a leaning book meets its neighbour only at the top, so neither gets a crevice down that side
          const touch = j => !lean && j >= 0 && j < count && !groupOf.has(j) && poses[j] !== "lean" && !orns.some(o => !o.hang && o.idx === Math.max(i, j));
          slot.style.setProperty("--cl", touch(i - 1) ? 1 : 0); slot.style.setProperty("--cr", touch(i + 1) ? 1 : 0);
          if (bookNodes[i]) slot.style.setProperty("--tP", bookNodes[i].style.getPropertyValue("--tP") || "3px");
          if (dm[i]) slot.style.setProperty("--fsag", (dm[i].d * (books[i].binding === "paper" ? .05 : .13)).toFixed(1) + "px");
        }
        if (bookNodes[i]) bookNodes[i].style.setProperty("--turn", 1 - open);
        // v277: the book on the left throws its shadow onto this one too, on its left side and only below that book's height
        // (a little lower, as the light comes from above); in a pile each book shades the one under it along the seam
        const nb = slot.querySelector(".nbSh");
        if (nb && dm[i]) {
          let a = 0, top = 0, ts = 0;
          if (groupOf.has(i)) { const g = groupOf.get(i); a = i < g.end ? (1 - open) * (1 - opens[i + 1]) : 0; }
          else if (i > 0 && dm[i - 1]) {
            const j = i - 1, hL = groupOf.has(j) ? groupHeight(groupOf.get(j)) : poses[j] === "lean" ? dm[j].h * Math.cos(leanA(j) * (1 - opens[j])) : dm[j].h;
            top = Math.max(0, dm[i].h - (hL - shOff().y));
            a = top < dm[i].h - 4 ? (1 - open) * (1 - opens[j]) : 0;
            // v283: a taller book on the left also shades the near side of this one's top
            ts = hL > dm[i].h + 2 ? Math.min(1, (hL - dm[i].h) / (H * 0.08)) * (1 - open) * (1 - opens[j]) : 0;
          }
          if (bookNodes[i]) bookNodes[i].style.setProperty("--tsh", ts.toFixed(2));
          // v287: shading from the very top reaches up over the visible page top too, so it has no straight edge across the head
          nb.style.top = top < 0.5 && !groupOf.has(i) ? "calc(3px - var(--tP, 3px))" : top.toFixed(1) + "px"; nb.style.opacity = a.toFixed(2);
        }
        if (sh && dm[i]) {
          const so = shOff();
          sh.style.width = base[i] + "px"; sh.style.height = (slot.classList.contains("lying") ? dm[i].h : dm[i].h - H * 0.05) + "px";
          sh.style.transformOrigin = slot.style.transformOrigin;
          sh.style.transform = `translate(${so.x.toFixed(1)}px,${so.y.toFixed(1)}px) ` + slot.style.transform;
          sh.classList.toggle("lying", slot.classList.contains("lying"));
        }
      }
      while (k < orns.length) { const o = orns[k++]; if (!onPile.has(o)) placeOrn(o); }
      // the top cover of each pile, seen a little from above, so things have a surface to stand on
      const TOPF = Math.max(6, Math.round(H * 0.036));
      groups.forEach((g, n) => {
        const p = pileAt.get(g);
        let el = pileTops[n];
        if (!el) { el = h(`<span class="pileTop"></span>`); stage.append(el); pileTops[n] = el; }
        if (!p) { el.hidden = true; return; }
        el.hidden = false;
        el.style.cssText = `width:${p.w.toFixed(1)}px;height:${TOPF}px;--c:${p.c};transform:translate3d(${p.x.toFixed(1)}px,${(-p.top).toFixed(1)}px,0)`;
      });
      pileTops.splice(groups.length).forEach((el) => el.remove());
      // objects on a pile stand on its top cover, side by side if there are several, and never past its edges
      for (const g of groups) {
        const p = pileAt.get(g), list = pileOrns.get(g) || [];
        if (!p) continue;
        const tw = list.reduce((s, o) => s + o.vis + 4, -4);
        let cx = Math.max(p.x, Math.min(p.x + p.w - tw, p.cx - tw / 2));
        for (const o of list) { placeOrn(o, p.top, cx + o.vis / 2); cx += o.vis + 4; }
      }
      pileSpans = groups.map((g) => ({ s: g.start, e: g.end, L: g.L, R: g.L + g.S + PILE_GAP * 2 }));
      // while a book turns, the row slides just enough to keep it in view
      if (is3dMode && follow3 && pick >= 0 && bookPos[pick]) {
        const l = bookPos[pick].l, r = l + widths[pick];
        let dx = 0; if (r > viewW - PAD) dx = r - (viewW - PAD); if (l - dx < PAD) dx = l - PAD;
        if (Math.abs(dx) > 0.5) scroller.scrollLeft = Math.max(0, Math.min(maxOff, offset + dx));
      }
      // v426: a shelf being rebuilt can have no height for a moment; a 3D frame drawn then squashed the books up into the heading
      // and stayed that way until something else redrew the shelf. Skip that frame and try again once the shelf has its height
      if (b3d && (!stage.isConnected || stage.clientHeight < 20)) { if (stage.isConnected && !b3dWait && b3dTries < 40) { b3dWait = true; b3dTries++; setTimeout(() => { b3dWait = false; layout(); }, 50); } }
      else if (b3d) {
        b3dTries = 0;
        if (!topD) topD = parseFloat(getComputedStyle(root).getPropertyValue("--top-d")) || 30;
        const items = [];
        for (let i = 0; i < books.length; i++) {
          const b = books[i], slot = slots[i], D_ = dm[i];
          if (!b || !D_) continue;
          const m = new DOMMatrix(slot.style.transform || "none");
          const to = (slot.style.transformOrigin || "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
          const fk = FONTS[b.spineFont] ? b.spineFont : FONTS[state.settings.spineFont] ? state.settings.spineFont : "classic";
          items.push({ id: b.id, h: D_.h, w: D_.w, d: D_.d, base: base[i], open: opens[i], A: [m.a, m.b, m.c, m.d, m.e, m.f],
            ox: base[i] * (isNaN(to[0]) ? 0.5 : to[0]), oy: D_.h * (isNaN(to[1]) ? 0.5 : to[1]),
            rec: parseFloat(slot.style.getPropertyValue("--rec") || 0) * 2, visible: slot.style.visibility !== "hidden" || op3[i] > 0,
            lift: is3dMode ? op3[i] || 0 : 0, dx: moveDx(b.id, i), dy: moveDy(b.id, i), gapDx: (widths[i] - fullW[i]) / 2, pile: groupOf.has(i), held: isHeld(i), bearer: !groupOf.has(i) && (isLean(i + 1) && leanLeft[i + 1] || isLean(i - 1) && !leanLeft[i - 1]), ride: groupOf.has(i) && i < groupOf.get(i).end ? pileRide(D_.d) : 0,
            color: b.spineColor, spineUrl: spineUrl(b), coverUrl: b.coverUrl || null, ink: spineInk(b.spineColor), font: FONTS[fk], wrapUrl: wrapUrl(b), wrap: wrapOf(b), edges: edgesOf(b),
            title: b.title, author: b.author, hard: b.binding !== "paper", spineShape: b.binding !== "paper" && b.spineShape === "square" ? "square" : "round", glossy: b.finish === "glossy", design: design3d(b, D_.h) });
        }
        try {
          // the objects standing on the shelf cast real shadows too: each one's silhouette, where it stands
          const objs = [];
          for (const o of orns) {
            if (o.hang || o.left == null || !o.el.isConnected) continue;
            const kind = o.el.dataset.kind, img = maskFor(kind, H, () => requestAnimationFrame(() => layout()));
            if (!img) continue;
            if (!o.box || o.box.H !== H) {
              const svg = o.el.querySelector("svg"); if (!svg) continue;
              const r = svg.getBoundingClientRect(), sr = stage.getBoundingClientRect();
              if (!r.width) continue;
              o.box = { H, dx: r.left - sr.left - o.left, db: sr.bottom - r.bottom - (o.lift || 0), w: r.width, h: r.height };
            }
            objs.push({ id: o.it.id, img, x: o.left + o.box.dx, y: o.box.db + (o.lift || 0), w: o.box.w, h: o.box.h, visible: !o.el.classList.contains("placeholder"),
              kind, hasLamp: kind === "lipstickLamp", lamp: kind === "lipstickLamp" && o.el.classList.contains("lit"), lampS: o.lampS || 1,
              light: D.ORNAMENTS[kind] && D.ORNAMENTS[kind].light ? { ...D.ORNAMENTS[kind].light, vw: D.ORNAMENTS[kind].vw, on: o.el.classList.contains("lit") } : null });
          }
          const fl = b3d.sync(items, { stageH: stage.clientHeight, viewW, H, topD, objs });
          // v469: the floating book's touch area follows where it is drawn
          const lb = fl && fl.liftBox;
          if (lb && pick >= 0 && books[pick] && lb.id === books[pick].id) {
            liftHit.hidden = false; liftHit.setAttribute("aria-label", "Open " + books[pick].title);
            liftHit.style.cssText = `left:${lb.x0.toFixed(1)}px;top:${lb.y0.toFixed(1)}px;width:${(lb.x1 - lb.x0).toFixed(1)}px;height:${(lb.y1 - lb.y0).toFixed(1)}px`;
          } else liftHit.hidden = true;
          // the painted shelf floor is stretched to the 3D floor's depth, so the real shadows land on it in the right place
          // v429 (osamu): the lipstick lamp stands a little further back: drawn smaller and higher, as perspective from the eye would
          if (fl && fl.lampBack) {
            const { s: ls, cx: lcx, eyeY: ley } = fl.lampBack;
            for (const o of orns) {
              if (o.hang || o.el.dataset.kind !== "lipstickLamp" || Math.abs((o.lampS || 1) - ls) < 0.0005) continue;
              const ox = o.el.offsetLeft;
              o.el.style.transformOrigin = "0 100%"; o.el.style.scale = ls.toFixed(4);
              o.el.style.translate = `${((lcx - ox) * (1 - ls)).toFixed(2)}px ${(-ley * (1 - ls)).toFixed(2)}px`;
              o.lampS = ls; o.box = null; requestAnimationFrame(() => layout()); // measure it again where it now stands
            }
          }
          if (fl) {
            const cur = root.style.getPropertyValue("--top-d"), want = fl.depth.toFixed(1) + "px";
            if (cur !== want) { root.style.setProperty("--top-d", want); root.style.setProperty("--b3off", fl.below.toFixed(1) + "px"); topD = fl.depth; }
            geom3.set(key, { depth: want, below: fl.below.toFixed(1) + "px" });
            const nsh = { x: fl.shX, y: fl.shY };
            if (!sh3 || Math.abs(sh3.x - nsh.x) > 0.5 || Math.abs(sh3.y - nsh.y) > 0.5) { sh3 = nsh; requestAnimationFrame(() => layout()); }
          }
        }
        // v424: one bad frame used to throw the whole shelf back to the flat books until the page was rebuilt (books flashing between
        // flat and 3D). Now the 3D shelf stays and simply tries again on the next frame
        catch (e) { console.warn("3D frame skipped", e); if (!b3dErr) { b3dErr = true; setTimeout(() => { b3dErr = false; layout(); }, 300); } }
      }
      let n = Math.round(g); if (n < 0 || n > count - 1) n = -1; n = Math.min(n, books.length - 1);
      if (n >= 0 && lyingAt(n) && !is3dMode) n = front; // passing over a lying book picks nothing and makes no sound
      if (n !== front) { if (front >= 0 && !drag && userMoved) soundBookSlide(); front = n; if (n >= 0) scrollMemory.set(key, n); slots.forEach((s, i) => s.classList.toggle("front", i === n)); drawCaption(); }
    }

    function drawCaption() {
      const b = books[front];
      caption.replaceChildren();
      if (!b && books.length) { caption.append(h(`<span class="hint">${is3dMode ? "Tap a book to take it out" : "Swipe to pick a book"}</span>`)); return; }
      if (!b) { caption.append(h(`<span class="hint">${esc(opts.empty || "Add a book to start this shelf.")}</span>`)); return; }
      const main = h(`<button type="button" class="capMain"><span class="capTitle">${esc(b.title)}</span><span class="capMeta"><span>${esc(b.author)}</span></span></button>`);
      if (b.rating) main.querySelector(".capMeta").append(starsEl(b.rating, null, 12));
      main.onclick = () => openBook(b.id);
      caption.append(main);
      if (books.length > 1) {
        const nav = h(`<div class="nav"><span class="counter">${front + 1} / ${books.length}</span>
          <button class="navBtn" aria-label="Previous book" ${front === 0 ? "disabled" : ""}>‹</button>
          <button class="navBtn" aria-label="Next book" ${front >= count - 1 ? "disabled" : ""}>›</button></div>`);
        const [prev, next] = nav.querySelectorAll(".navBtn");
        prev.onclick = () => goTo(front - 1, false, -1); next.onclick = () => goTo(front + 1, false, 1);
        caption.append(nav);
      }
    }

    function goTo(i, instant, dir = 1) {
      if (is3dMode) {
        if (i >= 0 && i < books.length) pick3(i);
        return;
      }
      if (i >= 0 && i < count && lyingAt(i)) { let j = i; while (j >= 0 && j < count && lyingAt(j)) j += dir; i = j >= 0 && j < count ? j : uprightNear(i, -dir); }
      if (i < 0 || (i >= count && !count)) { scroller.scrollTo({ left: 0, behavior: instant ? "auto" : "smooth" }); return; }
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!instant) { userMoved = true; easePanHome(); }
      scroller.scrollTo({ left: (Math.max(0, Math.min(count - 1, i)) + 1) * STEP, behavior: instant || reduce ? "auto" : "smooth" });
    }

    // v547 (osamu: "tap and hold on a book to move its order in the shelf"): hold a book still for a moment and it rises a little
    // out of the row; slide your finger and it moves along, the others making room as it passes them; near either end the row
    // scrolls; let go and the new order is kept (for this shelf, and in your library's order everywhere else)
    const HOLD_MS = 420;
    let holdT = 0, holdAt = null;
    // v548 (osamu: the moving looked bad: books jumped from place to place): the held book follows your finger exactly, and the
    // books it passes glide aside (each starts from where it was drawn and eases into its new place) instead of jumping
    const SLIDE_MS = 200, slideOff = new Map(); // book id -> { v: px still to cover, t0 }
    // v597 (osamu: piles "can't follow my directions"): the book keeps the spot you grabbed it by under your finger (gx, gy) instead
    // of jumping to centre itself on it, and a lying book follows your finger up and down too, never below the shelf
    const restCx = (i) => (bookPos[i] ? (lyingAt(i) && bookPos[i].lx != null ? bookPos[i].lx : bookPos[i].c) : 0);
    const restCy = (i) => (bookPos[i] && bookPos[i].cy != null && lyingAt(i) ? bookPos[i].cy : null);
    const glide = (v, k) => v * Math.pow(1 - k, 3);
    const slideK = (id) => { const o = slideOff.get(id); if (!o) return null; const k = Math.min(1, (performance.now() - o.t0) / SLIDE_MS); if (k >= 1) { slideOff.delete(id); return null; } return k; };
    const moveDx = (id, i) => {
      const d = moveDrag;
      if (d && i === d.i && bookPos[i]) return Math.max(-viewW, Math.min(viewW, d.x - d.gx - restCx(i)));
      const k = slideK(id); return k == null ? 0 : glide(slideOff.get(id).v || 0, k);
    };
    const moveDy = (id, i) => {
      const d = moveDrag;
      if (d && i === d.i) { const cy = restCy(i); if (cy == null) return 0; const W = cy - (bookPos[i].half || 0); return Math.max(-W, Math.min(H * 0.8, d.yUp - d.gy - cy)); }
      const k = slideK(id); return k == null ? 0 : glide(slideOff.get(id).vy || 0, k);
    };
    const moveTo = (j) => {
      const d = moveDrag; if (!d || j === d.i || j < 0 || j >= count) return;
      const was = new Map(), wasY = new Map(); books.forEach((b, k) => { if (!bookPos[k]) return; was.set(b.id, restCx(k) + moveDx(b.id, k)); if (restCy(k) != null) wasY.set(b.id, restCy(k) + moveDy(b.id, k)); });
      const permute = (arr, fill) => { while (arr.length < count) arr.push(fill); const [x] = arr.splice(d.i, 1); arr.splice(j, 0, x); }; // (op3 / tw3 only grow as books move, so fill them out first)
      permute(books); permute(op3, 0); permute(tw3, null);
      if (pick >= 0) pick = -1;
      d.i = j; build(); layout();
      const now = performance.now();
      books.forEach((b, k) => { if (k === j || !bookPos[k] || !was.has(b.id)) return; const v = was.get(b.id) - restCx(k), w0 = wasY.get(b.id), vy = w0 != null && restCy(k) != null ? w0 - restCy(k) : 0; if (Math.abs(v) > 0.5 || Math.abs(vy) > 0.5) slideOff.set(b.id, { v, vy, t0: now }); });
      layout(); soundBookSlide();
    };
    const dragAt = () => {
      const d = moveDrag; if (!d || !bookPos.length) return;
      const x = d.x - d.gx, lying = lyingAt(d.i);
      const spanOf = (k) => pileSpans.find((p) => k >= p.s && k <= p.e);
      // v597: over a pile, a lying book finds its place in the pile by height: it goes to the level nearest your finger
      const over = lying ? pileSpans.find((p) => x >= p.L && x <= p.R && (p.e > p.s || p.s !== d.i)) : null;
      if (over) {
        const y = d.yUp - d.gy;
        let best = d.i, bd = Infinity;
        for (let k = over.s; k <= over.e; k++) { const cy = restCy(k); if (cy == null) continue; const dd = Math.abs(cy - y); if (dd < bd) { bd = dd; best = k; } }
        if (best !== d.i) moveTo(best);
        return;
      }
      // along the row the book goes to the place whose middle is nearest the finger. A pile counts as one place (a book never
      // lands inside someone else's pile from the side), and a lying book dragged off its own pile leaves it
      const own = lying ? spanOf(d.i) : null;
      let best = d.i, bd = Infinity;
      const tryAt = (k, c) => { const dd = Math.abs(c - x); if (dd < bd) { bd = dd; best = k; } };
      for (let k = 0; k < count; k++) {
        const bp = bookPos[k]; if (!bp) continue;
        const p = spanOf(k);
        if (!p) { tryAt(k, bp.c); continue; }
        if (k !== p.s) continue;
        if (p === own) { tryAt(d.i, (p.L + p.R) / 2); continue; }
        // the whole pile: the book goes past it, to its far side
        tryAt(d.i < p.s ? p.e : p.s, (p.L + p.R) / 2);
      }
      if (best !== d.i) moveTo(best);
    };
    const edgeScroll = () => {
      const d = moveDrag; if (!d) return;
      const v = d.x < 44 ? -(44 - d.x) * 0.35 : d.x > viewW - 44 ? (d.x - (viewW - 44)) * 0.35 : 0;
      if (v) { scroller.scrollLeft += v; dragAt(); }
      layout();
      d.raf = requestAnimationFrame(edgeScroll);
    };
    const endMove = () => {
      const d = moveDrag; if (!d) return;
      cancelAnimationFrame(d.raf);
      const off = books[d.i] ? moveDx(books[d.i].id, d.i) : 0, offY = books[d.i] ? moveDy(books[d.i].id, d.i) : 0;
      moveDrag = null; root.classList.remove("moving");
      if ((Math.abs(off) > 0.5 || Math.abs(offY) > 0.5) && books[d.i]) { slideOff.set(books[d.i].id, { v: off, vy: offY, t0: performance.now() }); const t1 = performance.now(); const go = () => { layout(); if (performance.now() - t1 < SLIDE_MS + 40) requestAnimationFrame(go); }; requestAnimationFrame(go); }
      if (!anim3) anim3 = requestAnimationFrame(step3);
      // the library keeps the new order: this shelf's books are written back into the places they held in it
      const mine = new Set(books.map((b) => b.id)), at = [];
      state.books.forEach((b, k) => { if (mine.has(b.id)) at.push(k); });
      if (at.length === books.length) { at.forEach((k, n) => (state.books[k] = byId(books[n].id) || books[n])); save(); }
      setTimeout(() => (noTap = false), 0);
    };
    if (is3dMode) {
      stage.addEventListener("pointerdown", (e) => {
        const slot = e.target.closest(".slot"); if (!slot || moveDrag) return;
        const i = slots.indexOf(slot); if (i < 0 || i === pick) return;
        holdAt = { x: e.clientX, y: e.clientY, id: e.pointerId, i };
        clearTimeout(holdT);
        holdT = setTimeout(() => {
          if (!holdAt) return;
          if (pick >= 0) pick3(-1);
          const r = stage.getBoundingClientRect();
          const i0 = holdAt.i, x0 = holdAt.x - r.left, yUp0 = r.bottom - holdAt.y, cy0 = restCy(i0);
          if (books[i0]) heldIds.add(books[i0].id);
          moveDrag = { i: i0, id: holdAt.id, x: x0, yUp: yUp0, gx: bookPos[i0] ? x0 - restCx(i0) : 0, gy: cy0 == null ? 0 : yUp0 - cy0, raf: 0 }; noTap = true; root.classList.add("moving");
          try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
          try { slot.setPointerCapture(holdAt.id); } catch (_) {}
          if (!anim3) anim3 = requestAnimationFrame(step3);
          moveDrag.raf = requestAnimationFrame(edgeScroll);
        }, HOLD_MS);
      });
      stage.addEventListener("pointermove", (e) => {
        if (holdAt && !moveDrag && Math.hypot(e.clientX - holdAt.x, e.clientY - holdAt.y) > 9) { clearTimeout(holdT); holdAt = null; return; }
        if (!moveDrag || e.pointerId !== moveDrag.id) return;
        const r = stage.getBoundingClientRect(); moveDrag.x = e.clientX - r.left; moveDrag.yUp = r.bottom - e.clientY; dragAt();
      });
      const up = (e) => { clearTimeout(holdT); holdAt = null; if (moveDrag && e.pointerId === moveDrag.id) endMove(); };
      stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
      // while a book is being moved the page and the row must not scroll under the finger (and no long-press menu)
      stage.addEventListener("touchmove", (e) => { if (moveDrag) e.preventDefault(); }, { passive: false });
      stage.addEventListener("contextmenu", (e) => { if (holdAt || moveDrag) e.preventDefault(); });
    }
    ["pointerdown", "wheel", "keydown"].forEach((ev) => scroller.addEventListener(ev, () => (userMoved = true), { passive: true }));
    // freeze the closet glints while a finger is on the shelf so swipes stay smooth
    let swipeT = 0;
    const swipeOn = () => { clearTimeout(swipeT); document.documentElement.classList.add("swiping"); };
    const swipeOff = () => { clearTimeout(swipeT); swipeT = setTimeout(() => document.documentElement.classList.remove("swiping"), 350); };
    scroller.addEventListener("pointerdown", swipeOn, { passive: true });
    ["pointerup", "pointercancel"].forEach((ev) => scroller.addEventListener(ev, swipeOff, { passive: true }));
    let scroll3Back = is3dMode && scroll3Memory.has(key) ? scroll3Memory.get(key) : null;
    scroller.addEventListener("scroll", () => { if (is3dMode && scroll3Back === null) scroll3Memory.set(key, scroller.scrollLeft); cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }, { passive: true });
    function easePanHome() {
      if (!panX || panEase) return;
      const from = panX, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - k, 3);
        panX = from * (1 - e); layout();
        panEase = k < 1 ? requestAnimationFrame(step) : 0;
      };
      panEase = requestAnimationFrame(step);
    }
    scroller.addEventListener("wheel", () => { if (panX) easePanHome(); }, { passive: true });
    scroller.addEventListener("keydown", (e) => {
      const at = front >= 0 ? front : scroller.scrollLeft < STEP / 2 ? -1 : count;
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(at + 1, false, 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(at - 1, false, -1); }
      else if (e.key === "Enter" && books[front]) openBook(books[front].id);
      else if (e.key === "Escape" && pick >= 0) { e.preventDefault(); putBack(); }
    });
    const ro = new ResizeObserver(() => { if (is3dMode) { build(); if (scroll3Back !== null) { const v = scroll3Back; scroll3Back = null; scroller.scrollLeft = v; } layout(); return; } const keep = front < 0 ? scrollMemory.get(key) || 0 : front; build(); front = -1; goTo(keep, true); layout(); });
    ro.observe(scroller);
    root._dispose = () => ro.disconnect();
    // the ✦ menu adds a decoration next to the book in front
    root._addDecor = (kind) => {
      if (NO_OBJECTS) return;
      const fb = books[front >= 0 ? front : scrollMemory.get(key) || 0];
      items.push({ id: "d" + Date.now().toString(36), kind, after: fb ? fb.id : "end", on: true });
      setDecorItems(key, items);
      // books ease aside to make room while it drops straight into its place
      const o = books.length ? makeOrn(items[items.length - 1]) : null;
      // v432 (osamu: new objects floated): the 3D footing was measured mid-drop and kept; measure it again once it has landed
      if (o) { orns.push(o); sortOrns(); o.el.classList.add("appear"); setTimeout(() => { o.el.classList.remove("appear"); o.box = null; layout(); }, 600); }
      root.classList.add("arranging");
      layout();
      setTimeout(() => { if (!drag) root.classList.remove("arranging"); }, 340);
    };
    if (!books.length) drawCaption();
    return root;
  }

  // ---------------------------------------------------------------- page
  // no page zoom (Safari ignores user-scalable=no, so its pinch gesture is stopped here too)
  ["gesturestart", "gesturechange"].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  const main = document.getElementById("main");
  let reopenDecor = null;
  const keepOpen = () => { const m = document.querySelector(".decorMenu"); const sec = m && m.closest("section"); const sh = sec && sec.querySelector(".shelf"); reopenDecor = sh ? sh.dataset.key : null; };
  function render() {
    applyAppearance();
    if (window.ShelfAmbience) window.ShelfAmbience.update();
    const books = [...state.books];
    const year = String(new Date().getFullYear());
    const readThisYear = books.filter((b) => b.status === "read" && (b.finishedOn || "").startsWith(year)).length;
    document.getElementById("stats").textContent = `${books.length} ${books.length === 1 ? "book" : "books"} · ${readThisYear} read in ${year}`;

    const tabs = document.getElementById("tabs");
    // v577 (osamu): the reading-status pills (All / Reading / To read / Read) are gone from every look, so the shelves always
    // show everything, grouped by status. In the Monster High rooms the pill row instead names the girls: tap one to move
    // into her room (the current girl is the lit pill), each name in her own lettering.
    if (state.shelf !== "all" && !shelves().some((x) => x[0] === state.shelf)) state.shelf = "all";
    const here = lookId(), mhKeys = Object.keys(D.LOOKS).filter((k) => /^mh[A-Z]/.test(k));
    const inMH = mhKeys.includes(here);
    tabs.hidden = !inMH;
    tabs.classList.toggle("mhGirls", inMH);
    if (inMH) {
      const same = tabs.children.length === mhKeys.length && mhKeys.every((k, i) => tabs.children[i].dataset.look === k);
      if (same) mhKeys.forEach((k, i) => { const t = tabs.children[i], on = String(k === here); if (t.getAttribute("aria-pressed") !== on) t.setAttribute("aria-pressed", on); });
      else tabs.replaceChildren(...mhKeys.map((k) => {
        const t = h(`<button type="button" class="tab mhGirl" aria-pressed="${k === here}">${esc(D.LOOKS[k].label)}</button>`);
        t.dataset.look = k;
        t.style.fontFamily = LOOK_FONTS[k] ? LOOK_FONTS[k][0] : "";
        t.addEventListener("pointerdown", () => warmLook(k, true), { passive: true });
        t.onclick = () => {
          if (lookId() === k) return;
          [...tabs.children].forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
          switchLook(k);
        };
        return t;
      }));
      // the current girl's pill is brought into view when her room opens (Abbey sits off the right edge on a phone)
      if (tabs.dataset.cur !== here) { tabs.dataset.cur = here; requestAnimationFrame(() => { const t = tabs.querySelector('[aria-pressed="true"]'); if (!t) return;
        const a = tabs.getBoundingClientRect(), b = t.getBoundingClientRect(); tabs.scrollLeft += (b.left + b.width / 2) - (a.left + a.width / 2); }); }
    } else { if (tabs.children.length) tabs.replaceChildren(); delete tabs.dataset.cur; }

    // v592 (osamu): the reading-status shelves are reached only through these buttons, one per status, named exactly like
    // the shelf. Tapping one shows that shelf alone; tapping it again (or "Back to genres") goes back to the genre shelves.
    // In the Monster High rooms they sit on their own row under the girls' names. Same pill look as each room's old pills.
    const sTabs = document.getElementById("statusTabs");
    sTabs.hidden = !books.length;
    // v602 (osamu: "no way to go back to all the shelves"): an "All shelves" pill leads the row whenever a status shelf is showing
    const sList = [["all", "All shelves"], ...shelves()], sSig = sList.map(([k, l]) => k + "=" + l).join("|");
    if (sTabs.dataset.sig !== sSig) {
      sTabs.dataset.sig = sSig;
      sTabs.replaceChildren(...sList.map(([k, l]) => {
        if (k === "all") {
          const t = h(`<button type="button" class="tab statusTab allTab" aria-pressed="false">← ${esc(l)}</button>`);
          t.dataset.shelf = k;
          t.onclick = () => goHome();
          return t;
        }
        const t = h(`<button type="button" class="tab statusTab" aria-pressed="false">${esc(l)}<span class="count"></span></button>`);
        t.dataset.shelf = k;
        t.onclick = () => { state.shelf = state.shelf === k ? "all" : k; render(); window.scrollTo({ top: 0, behavior: "smooth" }); };
        return t;
      }));
    }
    [...sTabs.children].forEach((t) => {
      const k = t.dataset.shelf, n = books.filter((b) => b.status === k).length, on = String(state.shelf === k);
      if (k === "all") { t.hidden = state.shelf === "all"; return; }
      if (t.getAttribute("aria-pressed") !== on) t.setAttribute("aria-pressed", on);
      const c = t.querySelector(".count"); if (c.textContent !== String(n)) c.textContent = String(n);
    });

    main.querySelectorAll(".shelf").forEach((s) => s._dispose && s._dispose());
    main.replaceChildren();
    let shelfN = 0;
    const SHELF_TOOLS = false;
    const section = (key, title, list, opts = {}) => {
      const sec = h(`<section><div class="sectionHead"><h2 class="sectionTitle" data-text="${esc(title)}">${esc(title)}<span class="count" data-text="${list.length}">${list.length}</span></h2></div></section>`);
      // v573 (osamu: "i dont care about the only this shelf button or the little diamond button, just remove them"): neither is
      // shown any more, in any look (SHELF_TOOLS). Lights already hung on a shelf stay as they were.
      // v602: the "Back to genres" link gave way to the "← All shelves" pill at the front of the status buttons
      if (SHELF_TOOLS && opts.more) { const m = h(`<button class="linkBtn">Only this shelf</button>`); m.onclick = opts.more; sec.firstElementChild.append(m); }
      const sIdx = shelfN;
      if (SHELF_TOOLS) {
        const btn = h(`<button class="decorBtn" aria-label="Lights on this shelf" aria-expanded="false">✦</button>`);
        btn.onclick = (e) => {
          e.stopPropagation();
          // a second tap on the same ✦ closes its menu (check before removing it, or it no longer has a neighbour)
          const was = document.querySelector(".decorMenu"), mine = !!was && was.previousElementSibling === btn;
          document.querySelectorAll(".decorMenu").forEach((m) => m.remove());
          if (mine) { btn.setAttribute("aria-expanded", "false"); return; }
          const menu = h(`<div class="decorMenu" role="dialog" aria-label="Lights on this shelf"></div>`);
          const draw = () => {
            const dz = shelfDecor(key), its = decorItems(key);
            menu.replaceChildren();
            // lights: tap one to hang it, tap it again to take it down; several can hang together
            const L = shelfLights(key);
            menu.append(h(`<span class="subLabel">Lights</span>`));
            const lc = h(`<div class="chips small">${Object.entries(D.LIGHT_STYLES).filter(([k]) => k !== "none").map(([k, l]) => `<button data-v="${k}" aria-pressed="${L.styles.includes(k)}">${esc(l)}</button>`).join("")}</div>`);
            lc.querySelectorAll("button").forEach((b) => (b.onclick = () => {
              const v = b.dataset.v, styles = L.styles.includes(v) ? L.styles.filter((x) => x !== v) : [...L.styles, v];
              setShelfLights(key, { styles }); keepOpen(); render();
            }));
            menu.append(lc);
            if (L.styles.some((k) => !["wisteria", "chinese", "closetRod", "vampDrapes", "cottageLotus", "forestCatchers", "starCurtain", "loftCages", "loftSpider", "cabinSwags", "teaBeads", "witchWeb", "forestDust", "winxPend", "mhNeon"].includes(k))) {
              const cc = h(`<div class="colors small">${Object.entries(D.LIGHT_COLOURS).map(([k, [l, c]]) => `<button class="colorItem" data-v="${k}" aria-pressed="${L.colour === k}"><span class="dot ${L.colour === k ? "on" : ""}" style="background:${c || "conic-gradient(#ff6b6b,#ffd166,#5be3a5,#5cc8f5,#c792ff,#ff6b6b)"};box-shadow:0 0 10px ${c || "#ffd166"}88"></span>${esc(l)}</button>`).join("")}</div>`);
              cc.querySelectorAll("button").forEach((b) => (b.onclick = () => { setShelfLights(key, { colour: b.dataset.v }); keepOpen(); render(); }));
              menu.append(cc);
            }
            // v435 (osamu, 2026-11-19: "books are enough"): no objects on shelves any more, so the menu holds only the lights
          };
          draw();
          menu.onclick = (ev) => ev.stopPropagation();
          btn.after(menu); btn.setAttribute("aria-expanded", "true");
          const close = () => { menu.remove(); btn.setAttribute("aria-expanded", "false"); };
          setTimeout(() => document.addEventListener("click", close, { once: true }), 0);
        };
        sec.firstElementChild.append(btn);
      }
      sec.append(shelfEl(key, list, { ...opts, idx: shelfN++ }));
      main.append(sec);
      if (reopenDecor === key) { reopenDecor = null; const b = sec.querySelector(".decorBtn"); setTimeout(() => b && b.isConnected && b.click(), 0); }
    };

    if (!books.length) {
      const e = h(`<div class="empty"><h2>Your shelf is empty</h2><p>Search for the book you're reading now. The cover and summary come with it.</p><button class="btn primary">+ Add your first book</button></div>`);
      e.querySelector("button").onclick = () => openAdd("");
      main.append(e); return;
    }
    // v602 (osamu): typing in the search no longer swaps the shelves for a "Matches" shelf; the matches drop down under the
    // search box (renderFind) and picking one shows the book on its own genre shelf and takes it out (showOnShelf)
    renderFind();
    syncBack();
    if (state.shelf === "all") {
      // the main page: one shelf per genre that has books (genre shelves you made show even while empty)
      const custom = new Set((state.settings.customGenres || []).map(([k]) => k));
      for (const [k, l] of genres()) {
        const list = books.filter((b) => genreOf(b) === k);
        if (list.length || custom.has(k)) section("genre:" + k, l, list, { empty: "Nothing here yet. Pick this genre on a book's page to put it here." });
      }
    } else {
      section(state.shelf, shelfLabel(state.shelf), books.filter((b) => b.status === state.shelf), { empty: "Nothing here yet.", back: true });
    }
  }

  // ---------------------------------------------------------------- sheets
  const scrim = document.getElementById("scrim");
  let openSheet = null;
  function showSheet(el) {
    if (openSheet && openSheet !== el) { openSheet.hidden = true; sheetGuard = null; }
    if (el.id !== "bookSheet") localUndo = null;
    if (el.id !== "bookSheet" && el.id !== "customizeSheet") redrawOpen = null;
    el.classList.remove("closing"); scrim.classList.remove("closing");
    openSheet = el; el.hidden = false; scrim.hidden = false; el.scrollTop = 0;
    document.body.style.overflow = "hidden"; document.body.classList.add("sheetOpen");
    syncBack();
  }
  let sheetGuard = null; // the book page uses this to stop closing with unsaved changes
  // ---------------------------------------------------------------- finding a book, going back
  // v602 (osamu: "when i search a book i want it to show the shelf the book is in and then pull the book out on its own"):
  // the matches drop down under the search box; picking one clears the search, scrolls to the book's genre shelf, slides that
  // row until the book is in the middle and takes it out, as if you had tapped it
  const findList = h(`<div class="findList" role="listbox" aria-label="Books on your shelves" hidden></div>`);
  document.querySelector(".searchBox").append(findList);
  function findMatches() {
    const q = state.filter.trim().toLowerCase();
    if (!q) return [];
    const starts = (b) => (b.title.toLowerCase().startsWith(q) ? 0 : 1);
    return state.books.filter((b) => b.title.toLowerCase().includes(q) || (b.author || "").toLowerCase().includes(q)).sort((a, b) => starts(a) - starts(b));
  }
  function renderFind() {
    const q = state.filter.trim();
    if (!q) { findList.hidden = true; findList.replaceChildren(); return; }
    const gl = new Map(genres()), m = findMatches();
    findList.replaceChildren();
    for (const b of m.slice(0, 8)) {
      const r = h(`<button type="button" class="findRow" role="option"><span class="fT">${esc(b.title)}</span><span class="fA">${esc([b.author, gl.get(genreOf(b))].filter(Boolean).join(" · "))}</span></button>`);
      r.onclick = () => showOnShelf(b.id);
      findList.append(r);
    }
    if (!m.length) {
      const e = h(`<div class="findNone"><p>Nothing on your shelves matches “${esc(q)}”.</p><button type="button" class="btn">Search all books to add it</button></div>`);
      e.querySelector("button").onclick = () => { const t = q; clearFind(); openAdd(t); };
      findList.append(e);
    }
    findList.hidden = false;
  }
  function clearFind() { clearTimeout(ft); state.filter = ""; filter.value = ""; renderFind(); syncBack(); }
  const shelfRootOf = (key) => [...main.querySelectorAll(".shelf")].find((s) => s.dataset.key === key);
  function showOnShelf(id) {
    const b = state.books.find((x) => x.id === id); if (!b) return;
    clearFind(); filter.blur();
    if (state.shelf !== "all") { state.shelf = "all"; render(); }
    // put back any book that is already out on another shelf
    main.querySelectorAll(".shelf").forEach((s) => { if (s.dataset.key !== "genre:" + genreOf(b) && s._lifted && s._lifted()) s._putBack(); });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // wait for the keyboard to close (the screen changes size), scroll the shelf into the middle, then take the book out
    setTimeout(() => {
      const root = shelfRootOf("genre:" + genreOf(b)); if (!root) return;
      (root.closest("section") || root).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      let last = -1, still = 0, n = 0;
      const wait = () => {
        const y = scrollY;
        still = Math.abs(y - last) < 1 ? still + 1 : 0; last = y; n++;
        if (still >= 6 || n > 90) { const r = shelfRootOf("genre:" + genreOf(b)); if (r && r._showBook) r._showBook(id); return; }
        requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
    }, document.activeElement === filter || matchMedia("(pointer: coarse)").matches ? 300 : 0);
  }
  function goHome() {
    const was = state.shelf;
    state.shelf = "all"; clearFind();
    if (was !== "all") { render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  // v602 (osamu: "if i use my phones navigation buttons to go back the app closes"): while you are anywhere but the plain genre
  // shelves (a page or menu open, a book out, a search typed, a status shelf), the app keeps one step of browser history in
  // hand; the phone's back button then takes one step back inside the app instead of leaving it. Back home, that step is given
  // back so the next back press leaves the app as usual.
  let backArmed = false, backIgnore = false, backT = 0;
  if (history.state && history.state.shelfBack) history.replaceState(null, ""); // reloaded while a step was held
  const liftedShelves = () => [...main.querySelectorAll(".shelf")].filter((s) => s._lifted && s._lifted());
  const atHome = () => !openSheet && !state.filter.trim() && state.shelf === "all" && !liftedShelves().length;
  function syncBack() {
    clearTimeout(backT);
    backT = setTimeout(() => {
      if (backIgnore) return; // a step being given back; popstate syncs again
      const home = atHome();
      if (!home && !backArmed) { history.pushState({ shelfBack: 1 }, ""); backArmed = true; }
      else if (home && backArmed) { backArmed = false; backIgnore = true; history.back(); }
    }, 80);
  }
  function backStep() {
    if (openSheet) { closeSheet(); return; }
    const up = liftedShelves(); if (up.length) { up.forEach((s) => s._putBack()); return; }
    if (state.filter.trim()) { clearFind(); return; }
    if (state.shelf !== "all") goHome();
  }
  addEventListener("popstate", () => {
    if (backIgnore) { backIgnore = false; syncBack(); return; }
    backArmed = false;
    backStep();
    syncBack();
  });

  function closeSheet(force) {
    if (!openSheet) return;
    if (force !== true && sheetGuard && !sheetGuard()) return;
    sheetGuard = null; localUndo = null; redrawOpen = null; setTimeout(refreshUndo, 0);
    // slide the sheet away and fade the dimming, then tidy up
    const el = openSheet; openSheet = null;
    syncBack();
    el.classList.add("closing"); scrim.classList.add("closing");
    setTimeout(() => {
      el.classList.remove("closing"); scrim.classList.remove("closing");
      if (openSheet === el) return; // opened again meanwhile
      el.hidden = true; el.replaceChildren();
      if (!openSheet) { scrim.hidden = true; document.body.classList.remove("sheetOpen"); }
    }, 270);
    document.body.style.overflow = "";
  }
  scrim.onclick = closeSheet;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  const closeBtn = () => { const b = h(`<button class="sheetClose" aria-label="Close">✕</button>`); b.onclick = closeSheet; return b; };

  /** Turn what people paste into a direct image link: unwrap Google Images / redirect links. */
  function cleanImageLink(v) {
    try {
      const u = new URL(v);
      for (const k of ["imgurl", "mediaurl", "url", "u"]) { const inner = u.searchParams.get(k); if (inner && /^https?:\/\//.test(inner)) return inner; }
    } catch (e) { /* not a URL */ }
    return v;
  }
  /** Shrink a photo from the phone to a small JPEG so it fits in browser storage. */
  function photoToDataUrl(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 520 / img.naturalWidth);
        const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  function openBook(id) {
    const sheet = document.getElementById("bookSheet");
    let draft = {};
    let promptOpen = false, wrapOpen = false, wrapMatch = "";
    const dirty = () => Object.keys(draft).length > 0;
    const view = () => { const b = byId(id); return b ? { ...b, ...draft } : null; };
    let bar = null;
    const showBar = (asking) => {
      if (!bar) return;
      bar.hidden = !dirty();
      bar.classList.toggle("asking", !!asking);
      bar.querySelector(".saveMsg").textContent = asking ? "Save your changes before closing?" : "You have unsaved changes";
    };
    /** Keep a change in the draft; redraw unless the person is typing. */
    const past = [], future = []; let lastPush = 0, lastKeys = "";
    const stage = (patch, redraw = true) => {
      // typing and slider drags are grouped so one undo steps back a whole edit, not one letter
      const keys = Object.keys(patch).sort().join(), t = Date.now();
      if (redraw || keys !== lastKeys || t - lastPush > 900) { past.push(JSON.stringify(draft)); if (past.length > 80) past.shift(); }
      lastPush = t; lastKeys = keys; future.length = 0;
      Object.assign(draft, patch); if (redraw) draw(); else showBar();
      refreshUndo();
    };
    localUndo = {
      canUndo: () => past.length > 0, canRedo: () => future.length > 0,
      undo: () => { future.push(JSON.stringify(draft)); draft = JSON.parse(past.pop()); lastKeys = ""; draw(); },
      redo: () => { past.push(JSON.stringify(draft)); draft = JSON.parse(future.pop()); lastKeys = ""; draw(); },
    };

    const saveDraft = () => {
      if (!dirty()) return;
      const p = draft; draft = {}; past.length = 0; future.length = 0;
      if (p.status === "reading" && !p.startedOn && !byId(id).startedOn) p.startedOn = today();
      if (p.status === "read" && !p.finishedOn && !byId(id).finishedOn) p.finishedOn = today();
      updateBook(id, p); toast("Saved"); draw();
    };
    sheetGuard = () => { if (!dirty()) return true; showBar(true); bar.scrollIntoView({ block: "nearest" }); return false; };

    let heroB3 = null, heroSig = "", pvKeep = {};
    const draw = () => {
      const b = view(); if (!b) return closeSheet(true);
      const scroll = sheet.scrollTop;
      sheet.replaceChildren(closeBtn(), undoPair("sheetUndo"));
      const body = h(`<div class="sheetBody"></div>`);
      const hero = h(`<header class="hero" style="--spine:${b.spineColor}">${b.coverUrl ? `<img class="backdrop" alt="" referrerpolicy="no-referrer" src="${esc(b.coverUrl)}">` : ""}<div class="heroBook"></div><div class="heading">
        <h2 class="bookTitle">${esc(b.title)}</h2><p class="bookAuthor">${esc(b.author)}</p>
        <p class="facts">${[b.year, b.pageCount ? b.pageCount + " pages" : ""].filter(Boolean).join(" · ")}</p><div class="rate"></div></div></header>`);
      // v427 (osamu): the book here is the same 3D book as on the shelf; the old flat book shows only if 3D can't run at all
      const heroBox = hero.querySelector(".heroBook"), heroBase = innerWidth < 560 ? 180 : 220;
      let turnTo = null;
      if (window.Books3D && window.Books3D.ready() && !window.Books3D.failed) {
        try {
          const o = book3dOpts(b, heroBase);
          const sig = JSON.stringify(o);
          heroBox.classList.add("is3d");
          if (heroB3 && !heroB3.dead && heroSig === sig) {
            heroBox.append(heroB3.canvas); // the page was redrawn (a rating, a note): the same book stays, no flicker
            const hb = heroB3; turnTo = (v) => hb.setTurn(v);
          } else {
            // v599/v601 (osamu: "look how slow the response to my tap", opening the page and then each option on it): building the 3D book (its paint, its shaders, reading the
            // picture back) held the page for a long beat on a phone. The page now shows at once (sliding up, or the button you
            // tapped lit), and the 3D book is built just after that first frame. Until then the place is kept: by the book as
            // it was (a change of finish, binding, spine…) or, on opening, by an empty box of the book's size
            const old = heroB3 && !heroB3.dead ? heroB3 : null;
            let hold = null;
            if (old) heroBox.append(old.canvas);
            else {
              const pad = Math.round(o.h * 0.06);
              hold = document.createElement("div"); hold.style.cssText = `width:${Math.round(o.w + o.d * 0.6 + pad * 2)}px;height:${Math.round(o.h + pad * 2)}px`;
              heroBox.append(hold);
            }
            let want = 0.16;
            turnTo = (v) => { want = v; if (heroB3 && !heroB3.dead) heroB3.setTurn(v); };
            afterPaint(() => {
              if (!heroBox.isConnected || openSheet !== sheet) return; // redrawn again meanwhile: that drawing builds it
              try {
                const next = window.Books3D.hero(heroBox, o, want);
                if (hold) hold.remove();
                if (old) old.dispose();
                heroB3 = next; heroSig = sig; window.Books3D.sweep(); // books from pages already closed are let go
              } catch (e) { console.warn("3D book page failed", e); if (hold) hold.remove(); heroBox.classList.remove("is3d"); heroBox.append(bookEl(view() || b, heroBase, 0.16)); }
            });
          }
        } catch (e) { console.warn("3D book page failed", e); turnTo = null; }
      }
      if (!turnTo) {
        const heroBook = bookEl(b, heroBase, 0.16);
        heroBox.append(heroBook);
        turnTo = (v) => heroBook.style.setProperty("--turn", v);
      }
      heroBox.onpointermove = (e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        turnTo(Math.max(0, Math.min(0.4, ((e.clientX - r.left) / r.width) * 0.4)));
      };
      hero.querySelector(".rate").append(starsEl(b.rating, (rating) => stage({ rating }), 28));
      body.append(hero);

      // shelf + finish
      const quick = h(`<div class="grid2">
        <label class="field"><span class="label">Genre shelf</span><select class="input" id="f-genre">${genres().map(([k, l]) => `<option value="${k}" ${genreOf(b) === k ? "selected" : ""}>${esc(l)}</option>`).join("")}<option value="__new">+ New genre…</option></select>
          <span class="row newGenre" hidden style="flex-wrap:nowrap;margin-top:6px"><input class="input" placeholder="Type a genre" maxlength="40" aria-label="New genre"><button type="button" class="btn small primary">Add</button></span></label>
        <label class="field"><span class="label">Status</span><select class="input" id="f-status">${shelves().map(([k, l]) => `<option value="${k}" ${b.status === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
        <div class="field"><span class="label">Cover</span><div class="seg"><button data-v="matte" aria-pressed="${b.finish !== "glossy"}">Matte</button><button data-v="glossy" aria-pressed="${b.finish === "glossy"}">Glossy</button></div></div>
        <div class="field"><span class="label">Binding</span><div class="seg bind"><button data-b="hard" aria-pressed="${b.binding !== "paper"}">Hardcover</button><button data-b="paper" aria-pressed="${b.binding === "paper"}">Paperback</button></div></div>
        ${b.binding !== "paper" ? `<div class="field"><span class="label">Spine shape</span><div class="seg"><button data-sp="round" aria-pressed="${b.spineShape !== "square"}">Rounded</button><button data-sp="square" aria-pressed="${b.spineShape === "square"}">Square</button></div></div>` : ""}</div>`);
      quick.querySelector("#f-status").onchange = (e) => stage({ status: e.target.value });
      // v593 (osamu: "I wanna be able to write a genre that's not in"): the last choice in the list makes a new genre shelf
      const gSel = quick.querySelector("#f-genre"), gNew = quick.querySelector(".newGenre"), gIn = gNew.querySelector("input");
      gSel.onchange = (e) => {
        if (e.target.value !== "__new") { gNew.hidden = true; return stage({ genre: e.target.value }); }
        gSel.value = genreOf(view()); gNew.hidden = false; gIn.focus();
      };
      const addGenre = () => {
        const name = gIn.value.trim(); if (!name) return gIn.focus();
        const have = genres().find(([, l]) => l.toLowerCase() === name.toLowerCase());
        let id = have && have[0];
        if (!id) { id = "genre_" + Date.now().toString(36); state.settings.customGenres = [...(state.settings.customGenres || []), [id, name]]; save(); }
        stage({ genre: id });
      };
      gNew.querySelector("button").onclick = addGenre;
      gIn.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); addGenre(); } };
      quick.querySelectorAll(".seg button[data-v]").forEach((btn) => (btn.onclick = () => stage({ finish: btn.dataset.v })));
      quick.querySelectorAll(".seg button[data-b]").forEach((btn) => (btn.onclick = () => stage({ binding: btn.dataset.b })));
      // v600 (osamu): a hardcover's back is rounded or square; old books stay rounded, as they always looked
      quick.querySelectorAll(".seg button[data-sp]").forEach((btn) => (btn.onclick = () => stage({ spineShape: btn.dataset.sp })));
      body.append(quick);

      // summary
      const sum = h(`<div class="group"><h3 class="label">Summary</h3></div>`);
      if (b.summary) {
        const p = h(`<p class="summary ${b.summary.length > 420 ? "clamp" : ""}"></p>`); p.textContent = b.summary; sum.append(p);
        if (b.summary.length > 420) { const more = h(`<button class="linkBtn" style="color:var(--primary);align-self:flex-start">Read more</button>`); more.onclick = () => { p.classList.toggle("clamp"); more.textContent = p.classList.contains("clamp") ? "Read more" : "Show less"; }; sum.append(more); }
      } else {
        const row = h(`<div class="row"><p class="hint" style="flex:1">No summary yet.</p><button class="btn small">Find one online</button></div>`);
        const btn = row.querySelector("button");
        btn.onclick = async () => {
          btn.disabled = true; btn.textContent = "Looking…";
          const s = await findSummary(b);
          if (s) stage({ summary: s }); else { btn.disabled = false; btn.textContent = "Find one online"; toast("No summary found online. You can write your own below."); }
        };
        sum.append(row);
      }
      const ownSum = h(`<details><summary class="hint" style="cursor:pointer">Edit the summary</summary><textarea class="input" rows="5" style="margin-top:8px"></textarea></details>`);
      ownSum.querySelector("textarea").value = b.summary;
      ownSum.querySelector("textarea").oninput = (e) => stage({ summary: e.target.value.trim() }, false);
      sum.append(ownSum);
      body.append(sum);

      // review
      const rev = h(`<div class="group"><h3 class="label">Review</h3><textarea class="input review" rows="6" placeholder="What stayed with you?"></textarea></div>`);
      const ta = rev.querySelector("textarea"); ta.value = b.review || "";
      ta.oninput = () => stage({ review: ta.value }, false);
      body.append(rev);

      // look: the spine picture (painted in Gemini) and how the book sits
      // v625 (osamu: the book page was too packed): every look setting sits behind ONE show/hide button, closed by default;
      // open or closed is remembered (shelf.lookOpen) so it stays as left when the page redraws or is opened again
      const lookOpen = (() => { try { return localStorage.getItem("shelf.lookOpen") === "1"; } catch (e) { return false; } })();
      const look = h(`<div class="group lookGroup"><div class="row"><button type="button" class="lookToggle" id="look-tog" aria-expanded="${lookOpen}" aria-controls="look-body"><span class="label">How it looks on the shelf</span><span class="lookTogHint">${lookOpen ? "Hide" : "Show"}</span><svg class="lookChev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${b.spineDesign ? `<button class="linkBtn" id="d-reset" ${lookOpen ? "" : "hidden"}>Reset to automatic</button>` : ""}</div>
        <div id="look-body" class="lookBody" ${lookOpen ? "" : "hidden"}><div class="grid2 lookQuick"></div>
        <div class="lookRow"><div class="lookPreview"></div><div class="lookControls">
          <div class="field paintSpine" hidden><span class="hint">Spine picture</span>
            <div class="row"><button type="button" class="btn small primary" id="s-gen" aria-expanded="${promptOpen}">Prompt for Gemini</button><label class="btn small" for="s-up">${spineUrl(b) ? "Upload a new spine" : "Upload spine"}<input type="file" id="s-up" accept="image/*" hidden></label>${b.spineArt ? `<button type="button" class="linkBtn" id="s-del">Remove</button>` : ""}</div>
            <div id="s-prompt" ${promptOpen ? "" : "hidden"}>
              <p class="hint">In Gemini: attach this book's cover, paste the prompt, then upload the picture Gemini paints here. The background is cut away for you.</p>
              <textarea class="input" id="s-text" rows="7" readonly spellcheck="false"></textarea>
              <div class="row" style="margin-top:6px"><button type="button" class="btn small primary" id="s-copy">Copy prompt</button>${b.coverUrl ? `<a class="btn small" id="s-cover" href="${esc(b.coverUrl)}" target="_blank" rel="noopener" download="${esc((b.title || "cover").replace(/[^\w\- ]+/g, ""))}-cover.jpg">Open the cover to save it</a>` : ""}</div>
            </div>
            <p class="hint" id="s-msg"></p>
          </div>
          <div class="field paintSpine"><span class="hint">Full cover (back, spine and front)</span>
            <div class="row"><button type="button" class="btn small primary" id="w-gen" aria-expanded="${wrapOpen}">Prompt for Gemini</button><label class="btn small" for="w-up">${wrapUrl(b) ? "Upload a new cover" : "Upload cover"}<input type="file" id="w-up" accept="image/*" hidden></label>${b.wrapArt ? `<button type="button" class="linkBtn" id="w-del">Remove</button>` : ""}</div>
            ${b.wrapArt ? `<div class="row" style="margin-top:6px"><span class="hint" style="flex:1">Edges and spine on the picture</span><button type="button" class="btn small" id="w-adj">Adjust the cuts</button></div>` : ""}
            <div id="w-prompt" ${wrapOpen ? "" : "hidden"}>
              ${(() => { const others = matchCandidates(b); return others.length ? `<label class="hint" for="w-match" style="display:block;margin-bottom:4px">Same layout as another volume</label>
              <div class="row" style="margin-bottom:6px"><select class="input" id="w-match" style="flex:1;min-width:0"><option value="">No, a new layout</option>${others.map((o) => `<option value="${o.id}" ${String(o.id) === String(wrapMatch) ? "selected" : ""}>${esc(o.title)}</option>`).join("")}</select>
              <button type="button" class="btn small" id="w-dl" ${wrapMatch ? "" : "hidden"}>Save its cover</button></div>` : ""; })()}
              <p class="hint" id="w-how">${wrapMatch ? "In Gemini: attach the other volume's full cover FIRST (tap Save its cover to get it), then this book's cover, paste the prompt, and upload the picture here." : "In Gemini: attach this book's cover, paste the prompt, then upload the picture here. It goes round the whole book: back, spine and front."}</p>
              <textarea class="input" id="w-text" rows="7" readonly spellcheck="false"></textarea>
              <div class="row" style="margin-top:6px"><button type="button" class="btn small primary" id="w-copy">Copy prompt</button></div>
            </div>
            <p class="hint" id="w-msg"></p>
          </div>
          <div class="field"><span class="hint">Sprayed edges</span><div class="seg" id="f-edge" hidden>${[["none", "None"], ["solid", "Solid"], ["ombre", "Ombré"], ["speckle", "Speckled"]].map(([k, l]) => `<button data-v="${k}" aria-pressed="${!b.edgeArt && ((b.edges && b.edges.style) || "none") === k}">${l}</button>`).join("")}</div>
            <div class="row"><button type="button" class="btn small primary" id="e-gen">Design with Gemini</button><label class="btn small" for="e-up">${edgeUrl(b) ? "Upload new edges" : "Upload edges"}<input type="file" id="e-up" accept="image/*" hidden></label>${b.edgeArt || b.edges ? `<button type="button" class="linkBtn" id="e-del">Remove</button>` : ""}</div>
            ${b.edgeArt ? `<div class="row" style="margin-top:6px"><span class="hint" style="flex:1">Sides of the edges on the picture</span><button type="button" class="btn small" id="e-adj">Adjust the cuts</button></div>` : ""}
            <div id="e-prompt" hidden><div class="seg" id="e-kind" style="margin:6px 0">${[["solid", "Solid colour"], ["gradient", "Gradient"], ["foil", "Shiny foil"], ["illustration", "Illustration"], ["pattern", "Pattern"], ["lineart", "Drawn on plain pages"], ["plain", "Plain paper"]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${edgeKind() === k}">${l}</button>`).join("")}</div>
              <div class="seg" id="e-scope" style="margin:0 0 6px">${[["front", "Front edge only"], ["all", "All sides"]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${edgeScope() === k}">${l}</button>`).join("")}</div>
              <div id="e-gemini"><p class="hint">In Gemini: attach this book's cover, paste the prompt, then upload the picture here.</p>
              <textarea class="input" id="e-text" rows="7" readonly spellcheck="false"></textarea>
              <div class="row" style="margin-top:6px"><button type="button" class="btn small primary" id="e-copy">Copy prompt</button></div></div></div>
            <p class="hint" id="e-msg"></p>
            <div class="row" id="f-edgeCols" hidden style="margin-top:6px;gap:10px"><label class="hint">Colour <input type="color" id="f-ec1" value="${esc((b.edges && b.edges.c1) || b.spineColor || "#7a1020")}"></label><label class="hint" id="f-ec2w" ${b.edges && b.edges.style !== "solid" ? "" : "hidden"}>${b.edges && b.edges.style === "speckle" ? "Flecks" : "Fades to"} <input type="color" id="f-ec2" value="${esc((b.edges && b.edges.c2) || "#111111")}"></label></div></div>
          <div class="field"><span class="hint">Thickness: <b id="thickVal">${b.thickness ? b.thickness + "%" : "Auto (from page count)"}</b></span><div class="row" style="flex-wrap:nowrap"><input type="range" id="f-thick" min="40" max="180" step="5" value="${b.thickness || 100}"><button class="btn small" id="f-thickAuto">Auto</button></div></div>
          <div class="field"><span class="hint">How it sits on the shelf</span><div class="seg" id="f-pose">${[["stand", "Standing"], ["lean", "Leaning"], ["lie", "Lying flat"]].map(([k, l]) => `<button data-v="${k}" aria-pressed="${(b.pose || "stand") === k}">${l}</button>`).join("")}</div></div>
          <div class="field"><span class="hint">Height: <b id="tallVal">${b.height ? b.height + "%" : "Auto"}</b></span><div class="row" style="flex-wrap:nowrap"><input type="range" id="f-tall" min="70" max="120" step="2" value="${b.height || 96}"><button class="btn small" id="f-tallAuto">Auto</button></div></div>
          <div class="field"><span class="hint">Book size</span><div class="seg" id="f-bsize">${Object.entries(SIZES).map(([k, [l]]) => `<button data-v="${k}" aria-pressed="${(b.size || "regular") === k}">${l}</button>`).join("")}</div></div>
        </div></div></div></div>`);
      // Matte/Glossy, binding and spine shape move in from the top of the page (their buttons keep their handlers)
      const lookQuick = look.querySelector(".lookQuick");
      quick.querySelectorAll(":scope > .field").forEach((f) => { if (f.querySelector(".seg button[data-v], .seg button[data-b], .seg button[data-sp]")) lookQuick.append(f); });
      // painted spine: a prompt for Gemini, and the picture it paints
      const sMsg = look.querySelector("#s-msg"), sText = look.querySelector("#s-text");
      sText.value = spinePrompt(view());
      look.querySelector("#s-gen").onclick = () => { promptOpen = !promptOpen; look.querySelector("#s-prompt").hidden = !promptOpen; look.querySelector("#s-gen").setAttribute("aria-expanded", promptOpen); if (promptOpen) sText.value = spinePrompt(view()); };
      look.querySelector("#s-copy").onclick = async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(sText.value); ok = true; } catch (e) { sText.focus(); sText.select(); try { ok = document.execCommand("copy"); } catch (e2) { /* manual */ } }
        toast(ok ? "Prompt copied. Paste it into Gemini with the cover." : "Select the prompt and copy it");
      };
      look.querySelector("#s-up").onchange = (e) => { const f = e.target.files && e.target.files[0]; if (f) useSpine(f); };
      const useSpine = async (f) => {
        sMsg.textContent = "Cutting out the spine…";
        const got = await spineFromPhoto(f);
        if (!got) { sMsg.textContent = "Couldn't find the spine in that picture. It needs to stand on a plain background."; return; }
        if (got.ar > 0.5) { sMsg.textContent = "That came out wider than a spine. Check the background is plain, or try another picture."; return; }
        const key = `sp-${id}-${Date.now().toString(36)}`;
        try { await spinePut(key, got.blob); } catch (err) { sMsg.textContent = "This browser wouldn't store the picture."; return; }
        const patch = { spineArt: { key, ar: +got.ar.toFixed(4) } };
        if (got.color && !view().spineManual) patch.spineColor = got.color;
        promptOpen = false; stage(patch); toast("Spine added. Tap Save to keep it.");
      };
      const sDel = look.querySelector("#s-del");
      if (sDel) sDel.onclick = () => stage({ spineArt: null });
      // v536: the full cover wrap (back + spine + front)
      const wMsg = look.querySelector("#w-msg"), wText = look.querySelector("#w-text");
      wText.value = wrapPrompt(view());
      look.querySelector("#w-gen").onclick = () => { wrapOpen = !wrapOpen; look.querySelector("#w-prompt").hidden = !wrapOpen; look.querySelector("#w-gen").setAttribute("aria-expanded", wrapOpen); if (wrapOpen) wText.value = wrapText(); };
      // v543 (osamu: volumes of a series must share one layout): pick a book that already has its full cover, and the prompt asks
      // Gemini to copy that cover's spine and back layout exactly, with only this book's art, colours and words
      const wrapText = () => { const o = wrapMatch && state.books.find((x) => String(x.id) === String(wrapMatch)); return o && o.wrapArt ? matchPrompt(view(), o) : wrapPrompt(view()); };
      const wSel = look.querySelector("#w-match"), wDl = look.querySelector("#w-dl"), wHow = look.querySelector("#w-how");
      if (wSel) wSel.onchange = () => {
        wrapMatch = wSel.value; wText.value = wrapText(); if (wDl) wDl.hidden = !wrapMatch;
        if (wHow) wHow.textContent = wrapMatch ? "In Gemini: attach the other volume's full cover FIRST (tap Save its cover to get it), then this book's cover, paste the prompt, and upload the picture here." : "In Gemini: attach this book's cover, paste the prompt, then upload the picture here. It goes round the whole book: back, spine and front.";
      };
      if (wDl) wDl.onclick = async () => {
        const o = state.books.find((x) => String(x.id) === String(wrapMatch)), u = o && wrapUrl(o); if (!u) return;
        try {
          const blob = await (await fetch(u)).blob(), name = `${(o.title || "cover").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "cover"}-full-cover.${blob.type === "image/webp" ? "webp" : "jpg"}`;
          const file = new File([blob], name, { type: blob.type });
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
          const a = document.createElement("a"), href = URL.createObjectURL(blob); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 4000);
          toast("Saved. Attach it in Gemini first.");
        } catch (e) { if (e && e.name !== "AbortError") toast("Couldn't save the picture"); }
      };
      look.querySelector("#w-copy").onclick = async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(wText.value); ok = true; } catch (e) { wText.focus(); wText.select(); try { ok = document.execCommand("copy"); } catch (e2) { /* manual */ } }
        toast(ok ? "Prompt copied. Paste it into Gemini with the cover." : "Select the prompt and copy it");
      };
      // v539: every upload opens the cutter, so you place the edges and the spine yourself before it is kept
      const wrapSave = async (src) => {
        const k = await wrapEditor(src.c, src.guess);
        if (!k) { wMsg.textContent = ""; return; }
        wMsg.textContent = "Saving the cover…";
        const got = await wrapCut(src.c, k);
        if (!got) { wMsg.textContent = "Couldn't cut that picture."; return; }
        const key = `wr-${id}-${Date.now().toString(36)}`;
        try { await spinePut(key, got.blob); } catch (err) { wMsg.textContent = "This browser wouldn't store the picture."; return; }
        const patch = { wrapArt: { key, ar: +got.ar.toFixed(4), s0: got.s0, s1: got.s1, sar: got.sar } };
        if (got.color && !view().spineManual && !view().spineArt) patch.spineColor = got.color;
        wrapOpen = false; stage(patch); toast("Cover added. Tap Save to keep it.");
      };
      look.querySelector("#w-up").onchange = async (e) => {
        const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
        wMsg.textContent = "Opening the picture…";
        const src = await wrapLoad(f, view());
        if (!src) { wMsg.textContent = "Couldn't open that picture."; return; }
        await wrapSave(src);
      };
      const wDel = look.querySelector("#w-del");
      if (wDel) wDel.onclick = () => stage({ wrapArt: null });
      const wAdj = look.querySelector("#w-adj");
      if (wAdj) wAdj.onclick = async () => { const w0 = view().wrapArt, u = wrapUrl(view()); if (!w0 || !u) return; const src = await wrapReload(u, w0); if (src) await wrapSave(src); };
      // v536: sprayed edges
      const edgeNow = () => view().edges || { style: "none", c1: view().spineColor || "#7a1020", c2: "#111111" };
      look.querySelectorAll("#f-edge button").forEach((btn) => (btn.onclick = () => { const e0 = edgeNow(); stage({ edgeArt: null, edges: btn.dataset.v === "none" ? null : { style: btn.dataset.v, c1: e0.c1 || view().spineColor || "#7a1020", c2: e0.c2 || "#111111" } }); }));
      // v537: the book's own edge design, painted in Gemini (cut out like a spine: an upright strip on green)
      const eMsg = look.querySelector("#e-msg"), eText = look.querySelector("#e-text");
      // v576: read the cover once to pick its backdrop colour, then refresh the prompts
      screenMeasure(view()).then(() => { if (!look.isConnected) return; sText.value = spinePrompt(view()); wText.value = wrapText(); eText.value = edgePrompt(view(), edgeKind()); });
      look.querySelector("#e-gen").onclick = () => { const pp = look.querySelector("#e-prompt"); pp.hidden = !pp.hidden; if (!pp.hidden) eText.value = edgePrompt(view(), edgeKind()); };
      // v580: Solid colour / Illustration / Pattern change the prompt; Plain paper takes the edges off (normal pages, no picture)
      const kindShow = () => { const k = edgeKind(), sc = edgeScope(); look.querySelectorAll("#e-kind button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === k)));
        look.querySelectorAll("#e-scope button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === sc))); look.querySelector("#e-scope").hidden = k === "plain"; eText.value = edgePrompt(view(), k); };
      look.querySelectorAll("#e-scope button").forEach((btn) => (btn.onclick = () => { try { localStorage.setItem("shelf.edgeScope", btn.dataset.v); } catch (e) { /* private mode */ } kindShow(); }));
      look.querySelectorAll("#e-kind button").forEach((btn) => (btn.onclick = () => {
        try { localStorage.setItem("shelf.edgeKind", btn.dataset.v); } catch (e) { /* private mode */ }
        kindShow();
      }));
      kindShow();
      look.querySelector("#e-copy").onclick = async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(eText.value); ok = true; } catch (e) { eText.focus(); eText.select(); try { ok = document.execCommand("copy"); } catch (e2) { /* manual */ } }
        toast(ok ? "Prompt copied. Paste it into Gemini with the cover." : "Select the prompt and copy it");
      };
      look.querySelector("#e-up").onchange = async (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        e.target.value = "";
        eMsg.textContent = "Opening the picture…";
        const src = await wrapLoad(f, view(), true);
        if (!src) { eMsg.textContent = "Couldn't open that picture."; return; }
        // v589: the picture is three strips side by side (top, fore-edge, bottom): the joins start at thirds
        const g0 = src.guess, cw0 = g0.r - g0.l; src.guess = { ...g0, s0: g0.l + cw0 / 3, s1: g0.l + (cw0 * 2) / 3 };
        await edgeSave(src);
      };
      // v549 (osamu: "edit it on my own just how we did with the cover"): every edge upload opens the cutter (four sides)
      const edgeSave = async (src) => {
        const three = src.guess.s0 != null, k = await wrapEditor(src.c, src.guess, three ? { panels: true } : { edges: true });
        if (!k) { eMsg.textContent = ""; return; }
        eMsg.textContent = "Saving the edges…";
        const shiny = src.shiny != null ? src.shiny : edgeKind() === "foil", got = await edgeCut(src.c, k, shiny);
        if (!got) { eMsg.textContent = "Couldn't cut that picture."; return; }
        const key = `ed-${id}-${Date.now().toString(36)}`;
        try { await spinePut(key, got.blob); } catch (err) { eMsg.textContent = "This browser wouldn't store the picture."; return; }
        stage({ edgeArt: { key, color: got.color || null, ...(got.s0 != null ? { s0: got.s0, s1: got.s1 } : {}), ...(shiny ? { shiny: true } : {}) } }); toast("Edges added. Tap Save to keep them.");
      };
      const eAdj = look.querySelector("#e-adj");
      if (eAdj) eAdj.onclick = async () => { const ea = view().edgeArt, u = edgeUrl(view()); if (!u || !ea) return; const src = await wrapReload(u, { s0: ea.s0 != null ? ea.s0 : 0.4, s1: ea.s1 != null ? ea.s1 : 0.6 }); if (!src) return; if (ea.s0 == null) { delete src.guess.s0; delete src.guess.s1; } src.shiny = !!ea.shiny; await edgeSave(src); };
      const eDel = look.querySelector("#e-del");
      if (eDel) eDel.onclick = () => stage({ edgeArt: null, edges: null });
      const ec1 = look.querySelector("#f-ec1"), ec2 = look.querySelector("#f-ec2");
      ec1.onchange = () => { const e0 = edgeNow(); if (e0.style !== "none") stage({ edges: { ...e0, c1: ec1.value } }); };
      ec2.onchange = () => { const e0 = edgeNow(); if (e0.style !== "none") stage({ edges: { ...e0, c2: ec2.value } }); };
      const preview = look.querySelector(".lookPreview");
      // v428 (osamu): the spine preview is the 3D book too, turned so its spine faces you, drawn with the design being made
      // the 3D previews are kept between redraws of the page: unchanged, they are simply moved into the new page
      let { pv3, pv3e, sig: pvSig } = pvKeep;
      const keepPv = () => { pvKeep = { pv3, pv3e, sig: pvSig }; };
      const drawPreview = (force) => {
        const narrow = innerWidth < 560, twoV = !!edgesOf(view());
        // v588 (osamu: with edges the two previews took half the page and squeezed the controls): on a phone the spine and
        // edges previews sit side by side ABOVE the controls, smaller, and the controls get the full width
        const base = narrow ? (twoV ? 220 : 330) : 380;
        if (can3d()) {
          try {
            // v549 (osamu: see the sprayed edges next to the spine): a second view turned round to the fore-edge
            const o3 = book3dOpts(view(), base), sig3 = JSON.stringify([o3, narrow]);
            if (force !== true && pv3 && !pv3.dead && (!pv3e || !pv3e.dead) && sig3 === pvSig) {
              preview.replaceChildren(pv3.canvas, ...(pv3e ? [pv3e.canvas] : [])); preview.classList.add("is3d"); preview.classList.toggle("two", !!pv3e); return;
            }
            const next = window.Books3D.hero(preview, o3, 0.78, true);
            const nextE = o3.edges ? window.Books3D.hero(preview, o3, 0, "edge") : null;
            [...preview.children].forEach((n) => { if (n !== next.canvas && (!nextE || n !== nextE.canvas)) n.remove(); });
            if (pv3) pv3.dispose(); if (pv3e) pv3e.dispose(); pv3 = next; pv3e = nextE; pvSig = sig3; keepPv(); preview.classList.add("is3d"); preview.classList.toggle("two", !!nextE); window.Books3D.sweep(); return;
          } catch (e) { console.warn("3D spine preview failed", e); }
        }
        preview.replaceChildren(bookEl(view(), base, 1));
      };
      // v599: on opening the spine preview is drawn once the page has finished sliding up. v601 (osamu: Matte/Glossy, binding,
      // spine shape still answered slowly): on a redraw the old preview stays in place and is rebuilt a moment after the tap,
      // only if the book's look changed
      if (pv3 && !pv3.dead) { preview.replaceChildren(pv3.canvas, ...(pv3e && !pv3e.dead ? [pv3e.canvas] : [])); preview.classList.add("is3d"); preview.classList.toggle("two", !!pv3e); }
      // while the settings are hidden the 3D preview isn't built; it is drawn when they are shown
      if (lookOpen) afterPaint(() => { if (preview.isConnected && openSheet === sheet) drawPreview(); }, opening ? 380 : 60);
      const lookTog = look.querySelector("#look-tog");
      lookTog.onclick = () => {
        const open = lookTog.getAttribute("aria-expanded") !== "true";
        try { localStorage.setItem("shelf.lookOpen", open ? "1" : "0"); } catch (e) { /* private mode */ }
        lookTog.setAttribute("aria-expanded", open); lookTog.querySelector(".lookTogHint").textContent = open ? "Hide" : "Show";
        look.querySelector("#look-body").hidden = !open;
        const rb = look.querySelector("#d-reset"); if (rb) rb.hidden = !open;
        if (open) afterPaint(() => { if (preview.isConnected && openSheet === sheet) drawPreview(); }, 30);
      };
      const resetBtn = look.querySelector("#d-reset");
      if (resetBtn) resetBtn.onclick = () => stage({ spineDesign: null, spineText: "", spineFont: null, spineSize: null });
      const thick = look.querySelector("#f-thick");
      thick.oninput = () => { look.querySelector("#thickVal").textContent = thick.value + "%"; stage({ thickness: +thick.value }, false); drawPreview(); };
      look.querySelector("#f-thickAuto").onclick = () => stage({ thickness: null });
      look.querySelectorAll("#f-pose button").forEach((btn) => (btn.onclick = () => stage({ pose: btn.dataset.v === "stand" ? null : btn.dataset.v })));
      const tall = look.querySelector("#f-tall");
      tall.oninput = () => { look.querySelector("#tallVal").textContent = tall.value + "%"; stage({ height: +tall.value }, false); drawPreview(); };
      look.querySelector("#f-tallAuto").onclick = () => stage({ height: null });
      look.querySelectorAll("#f-bsize button").forEach((btn) => (btn.onclick = () => stage({ size: btn.dataset.v })));
      body.append(look);

      // details
      const det = h(`<div class="group"><h3 class="label">Details</h3><div class="grid2">
        <label class="field"><span class="hint">Started</span><input class="input" type="date" id="f-start" value="${b.startedOn || ""}"></label>
        <label class="field"><span class="hint">Finished</span><input class="input" type="date" id="f-end" value="${b.finishedOn || ""}"></label>
        <label class="field"><span class="hint">Pages</span><input class="input" type="number" min="1" id="f-pages" value="${b.pageCount || ""}"></label>
        <label class="field"><span class="hint">Spine colour</span><input class="input" type="color" id="f-color" value="${b.spineColor}" style="padding:4px"></label>
      </div>
      <div class="field"><span class="hint">Cover image</span>
        <div class="row" style="flex-wrap:nowrap"><input class="input" id="f-cover" inputmode="url" autocomplete="off" placeholder="Paste an image link" value="${esc(b.coverUrl && !b.coverUrl.startsWith("data:") ? b.coverUrl : "")}"><button class="btn small" id="f-coverUse">Use link</button></div>
        <div class="row"><label class="btn small" style="cursor:pointer">Choose a photo<input type="file" accept="image/*" id="f-photo" hidden></label><span class="hint" id="coverMsg">${b.coverUrl && b.coverUrl.startsWith("data:") ? "Using your own photo." : "Tip: long-press an image online → Copy image address."}</span></div>
      </div></div>`);
      det.querySelector("#f-start").onchange = (e) => stage({ startedOn: e.target.value || null }, false);
      det.querySelector("#f-end").onchange = (e) => stage({ finishedOn: e.target.value || null }, false);
      det.querySelector("#f-pages").oninput = (e) => stage({ pageCount: parseInt(e.target.value, 10) || null }, false);
      det.querySelector("#f-color").oninput = (e) => stage({ spineColor: e.target.value, spineManual: true }, false);
      det.querySelector("#f-color").onchange = (e) => { rememberColor(e.target.value); draw(); };
      det.querySelector("#f-color").closest(".field").after(Object.assign(recentRow((c) => stage({ spineColor: c, spineManual: true }), b.spineColor), { style: "grid-column:1/-1" }));
      const coverMsg = det.querySelector("#coverMsg");
      const useCover = async (src, fromPhoto) => {
        coverMsg.textContent = "Loading the cover…";
        const m = await measureCover(src);
        if (!m.aspect) {
          coverMsg.textContent = fromPhoto ? "That photo couldn't be read." : "That link isn't a picture, or the site blocks it. Copy the image's own address (it usually ends in .jpg or .png).";
          return;
        }
        const patch = { coverUrl: src, coverAspect: m.aspect };
        if (m.color && !byId(id).spineManual) Object.assign(patch, { spineColor: m.color, edgeInset: m.inset, edgeV: 2 });
        stage(patch);
      };
      const coverIn = det.querySelector("#f-cover");
      const fromLink = () => {
        const v = cleanImageLink(coverIn.value.trim());
        if (!v) return;
        if (!/^https?:\/\//.test(v)) { coverMsg.textContent = "Paste a link that starts with https://"; return; }
        useCover(v, false);
      };
      det.querySelector("#f-coverUse").onclick = fromLink;
      coverIn.onkeydown = (e) => { if (e.key === "Enter") fromLink(); };
      coverIn.onpaste = () => setTimeout(fromLink, 0);
      det.querySelector("#f-photo").onchange = async (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        coverMsg.textContent = "Loading the photo…";
        const data = await photoToDataUrl(f);
        if (data) useCover(data, true); else coverMsg.textContent = "That photo couldn't be read.";
      };
      // v626 (osamu: "are these even needed anymore"): the cover link/photo and spine colour are rarely needed now that the
      // cover and spine colour come in by themselves, so they move behind the same Show/Hide button; Details keeps dates + pages
      {
        const lb = look.querySelector("#look-body"), colF = det.querySelector("#f-color").closest(".field"), rec = colF.nextElementSibling, covF = det.querySelector("#f-cover").closest(".field");
        const more = h(`<div class="lookMore"></div>`);
        more.append(covF, colF); if (rec && rec.classList.contains("recentColors")) more.append(rec);
        lb.append(more);
      }
      body.append(det);

      const del = h(`<div class="group"><button class="btn small danger" style="align-self:flex-start">Remove from my shelf</button></div>`);
      const delBtn = del.querySelector("button");
      delBtn.onclick = () => {
        if (delBtn.dataset.armed) { state.books = state.books.filter((x) => x.id !== id); save(); closeSheet(true); render(); toast(`Removed “${b.title}”`); return; }
        delBtn.dataset.armed = "1"; delBtn.textContent = "Tap again to remove";
      };
      body.append(del);

      bar = h(`<div class="saveBar" hidden><span class="saveMsg"></span><button class="btn small" id="discard">Discard</button><button class="btn small primary" id="saveBtn">Save</button></div>`);
      bar.querySelector("#saveBtn").onclick = () => { const wasAsking = bar.classList.contains("asking"); saveDraft(); if (wasAsking) closeSheet(true); };
      bar.querySelector("#discard").onclick = () => { const wasAsking = bar.classList.contains("asking"); draft = {}; past.length = 0; future.length = 0; if (wasAsking) closeSheet(true); else draw(); };
      sheet.append(body, bar);
      showBar();
      sheet.scrollTop = scroll;
    };
    redrawOpen = draw;
    let opening = true;
    draw();
    showSheet(sheet);
    opening = false;
  }
  /** Run f once the browser has shown the next frame (plus an optional wait), so a page can appear before heavy work. */
  function afterPaint(f, wait = 0) { requestAnimationFrame(() => setTimeout(f, wait)); }

  function openAdd(initial) {
    const sheet = document.getElementById("addSheet");
    sheet.replaceChildren(closeBtn());
    const defStatus = shelves().some(([k]) => k === state.shelf) ? state.shelf : "to_read";
    const body = h(`<div class="sheetBody padded">
      <div><h2 class="sheetTitle">Add a book</h2><p class="hint">Search by title or author. The cover and summary come with it.</p></div>
      <div class="row" style="flex-wrap:nowrap"><input class="input pill" id="q" type="search" placeholder="e.g. The Bell Jar" autocomplete="off"><span class="spinner" hidden></span></div>
      <label class="field"><span class="label">Status</span><select class="input" id="addStatus">${shelves().map(([k, l]) => `<option value="${k}" ${k === defStatus ? "selected" : ""}>${esc(l)}</option>`).join("")}</select><span class="hint">It goes on its genre shelf by itself. You can change the genre on the book's page.</span></label>
      <div class="results"></div>
      <details><summary class="hint" style="cursor:pointer">Can't find it? Add it by hand</summary>
        <div class="field" style="margin-top:10px"><input class="input" id="mTitle" placeholder="Title"><input class="input" id="mAuthor" placeholder="Author"><button class="btn primary" id="mAdd" style="align-self:flex-end">Add to shelf</button></div>
      </details></div>`);
    sheet.append(body);
    const input = body.querySelector("#q"), results = body.querySelector(".results"), spin = body.querySelector(".spinner");
    let timer = 0, ctrl = null;
    const run = () => {
      const q = input.value.trim();
      if (ctrl) ctrl.abort();
      if (q.length < 2) { results.replaceChildren(); spin.hidden = true; return; }
      ctrl = new AbortController(); spin.hidden = false;
      searchBooks(q, ctrl.signal).then((list) => {
        spin.hidden = true;
        if (!list.length) { results.replaceChildren(h(`<p class="hint">Nothing found for “${esc(q)}”.</p>`)); return; }
        results.replaceChildren(...list.map((r) => {
          const row = h(`<button type="button" class="result">${r.thumb ? `<img class="thumb" alt="" loading="lazy" src="${esc(r.thumb)}">` : `<span class="thumb"></span>`}
            <span class="rMeta"><span class="rTitle">${esc(r.title)}</span><span class="rSub">${esc([r.author, r.year, r.pageCount ? r.pageCount + " pages" : ""].filter(Boolean).join(" · "))}</span></span><span class="rAdd">+</span></button>`);
          row.onclick = () => addBook(r, row);
          return row;
        }));
      }).catch((e) => { if (e.name !== "AbortError") { spin.hidden = true; results.replaceChildren(h(`<p class="hint">Search isn't reachable right now. Check your connection, or add the book by hand below.</p>`)); } });
    };
    input.oninput = () => { clearTimeout(timer); timer = setTimeout(run, 350); };
    input.value = initial || ""; if (initial) run();
    body.querySelector("#mAdd").onclick = () => {
      const title = body.querySelector("#mTitle").value.trim(); if (!title) return;
      addBook({ title, author: body.querySelector("#mAuthor").value.trim() });
    };
    async function addBook(r, row) {
      if (row) { row.disabled = true; row.querySelector(".rAdd").replaceChildren(h(`<span class="spinner"></span>`)); }
      const status = body.querySelector("#addStatus").value;
      const [cover, summary, subjects] = await Promise.all([
        r.coverUrl ? measureCover(r.coverUrl) : Promise.resolve({}),
        r.olKey ? findSummary(r) : Promise.resolve(""),
        findSubjects(r),
      ]);
      const b = newBook({ ...r, status, summary, coverAspect: cover.aspect, spineColor: cover.color || undefined });
      if (cover.color) { b.edgeV = 3; b.edgeInset = cover.inset; b.titleInk = cover.ink || null; }
      if (subjects) { b.autoFont = genreFont(subjects, r.year); b.autoGenre = genreFromSubjects(subjects); }
      state.books.push(b); save();
      state.filter = ""; document.getElementById("filter").value = "";
      if (state.shelf !== "all" && state.shelf !== status) state.shelf = status;
      render();
      toast(`“${b.title}” is on your shelf`);
      openBook(b.id);
    }
    showSheet(sheet);
    setTimeout(() => input.focus(), 50);
  }

  function openShelves() {
    const sheet = document.getElementById("customizeSheet");
    const draw = () => {
      sheet.replaceChildren(closeBtn());
      // v592: genre shelves (the main page) and status shelves (the buttons) are managed apart. New shelves are genre shelves.
      const body = h(`<div class="sheetBody padded"><div><h2 class="sheetTitle">Shelves</h2><p class="hint">The main page has one shelf per genre. Reading, To read, Read and Did not finish open from their buttons.</p></div>
        <div class="group"><h3 class="label">New genre shelf</h3><div class="row" style="flex-wrap:nowrap"><input class="input" id="sh-new" placeholder="e.g. Favourites, Dark academia, Book club" maxlength="40"><button class="btn primary" id="sh-add">Add</button></div></div>
        <div class="group"><h3 class="label">Genre shelves</h3><div class="shelfList" id="sh-genres"></div></div>
        <div class="group"><h3 class="label">Status buttons</h3><div class="shelfList" id="sh-status"></div></div></div>`);
      const row = (l, n, removable, onName, onRemove, sure) => {
        const r = h(`<div class="shelfRow"><input class="input" value="${esc(l)}" maxlength="40" aria-label="Shelf name"><span class="hint">${n} ${n === 1 ? "book" : "books"}</span>${removable ? `<button class="btn small danger">Remove</button>` : `<span class="hint" title="Built-in shelf">●</span>`}</div>`);
        r.querySelector("input").onchange = (e) => { const name = e.target.value.trim(); if (!name) { e.target.value = l; return; } onName(name); save(); render(); toast("Renamed"); };
        const del = r.querySelector(".danger");
        if (del) del.onclick = () => {
          if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = n ? sure : "Tap again"; return; }
          onRemove(); save(); render(); draw();
        };
        return r;
      };
      const gl = body.querySelector("#sh-genres");
      for (const [k, l] of genres()) {
        const custom = !BUILTIN_GENRES.some(([g]) => g === k), n = state.books.filter((b) => genreOf(b) === k).length;
        if (!custom && !n) continue; // empty built-in genres stay out of the way
        gl.append(row(l, n, custom,
          (name) => { if (custom) state.settings.customGenres = state.settings.customGenres.map(([id, nm]) => [id, id === k ? name : nm]); else state.settings.genreNames = { ...(state.settings.genreNames || {}), [k]: name }; },
          () => { state.books.forEach((b) => { if (b.genre === k) delete b.genre; }); state.settings.customGenres = state.settings.customGenres.filter(([id]) => id !== k); },
          `Put ${n} back on their own genre & remove`));
      }
      const sl = body.querySelector("#sh-status");
      for (const [k, l] of shelves()) {
        const custom = !BUILTIN_SHELVES.some(([b]) => b === k), n = state.books.filter((b) => b.status === k).length;
        sl.append(row(l, n, custom,
          (name) => { if (custom) state.settings.customShelves = state.settings.customShelves.map(([id, nm]) => [id, id === k ? name : nm]); else state.settings.shelfNames = { ...(state.settings.shelfNames || {}), [k]: name }; },
          () => { state.books.forEach((b) => { if (b.status === k) b.status = "to_read"; }); state.settings.customShelves = state.settings.customShelves.filter(([id]) => id !== k); if (state.shelf === k) state.shelf = "all"; },
          `Move ${n} to To read & remove`));
      }
      const add = () => {
        const name = body.querySelector("#sh-new").value.trim(); if (!name) return;
        const id = "genre_" + Date.now().toString(36);
        state.settings.customGenres = [...(state.settings.customGenres || []), [id, name]];
        state.shelf = "all";
        save(); render(); draw(); toast(`Added “${name}”. Pick it on a book's page to put the book there.`);
      };
      body.querySelector("#sh-add").onclick = add;
      body.querySelector("#sh-new").onkeydown = (e) => { if (e.key === "Enter") add(); };
      sheet.append(body);
    };
    draw();
    showSheet(sheet);
  }

  function openCustomize() {
    const sheet = document.getElementById("customizeSheet");
    const draw = () => {
      const s = state.settings;
      const scroll = sheet.scrollTop;
      sheet.replaceChildren(closeBtn(), undoPair("sheetUndo"));
      const body = h(`<div class="sheetBody padded"><div><h2 class="sheetTitle">Customize</h2><p class="hint">Changes show on your shelf straight away.</p></div></div>`);
      const set = (patch) => { Object.assign(state.settings, patch); save(); render(); draw(); };

      // drop each shelf's own light switch, so the shelves follow the main setting again
      const clearShelfSwitches = () => Object.fromEntries(Object.entries(s.shelfDecor || {}).map(([k, v]) => { const { lightsOn, ...rest } = v; return [k, rest]; }));
      const lights = { style: "none", colour: "warm", on: false, ...(s.lights || {}) };
      // v502: covers are square crops of the tall room picture; how far down each one centres so its best part shows
      const COVER_Y = { cabin: 100, candle: 22, vampire: 30, teahouse: 12, witch: 25, bratz: 35, forest: 45, academia: 30, closet: 20 };
      const lookTile = (label, set_, key) => {
        // v501 (osamu): each ready-made look shows its own room wall (no shelves) as its cover, from obj/covers/<key>.webp
        if (key && key !== "minimal" && D.LOOKS[key]) return h(`<span class="lookArt lookCover"><img alt="" loading="lazy" decoding="async" src="obj/covers/${key}.webp" style="object-position:50% ${COVER_Y[key] ?? 50}%"><b style="font-family:${LOOK_FONTS[key] ? LOOK_FONTS[key][0] : (D.HEAD_FONTS[set_.headFont] || D.HEAD_FONTS.bricolage)[1]}${key === "bratz" ? ";text-transform:uppercase" : ""}">${esc(label)}</b></span>`);
        const t = THEMES[set_.theme] ? THEMES[set_.theme].t : set_.customBg ? derivePalette(set_.customBg) : THEMES.graphite.t;
        const bd = D.BACKDROPS[set_.backdrop] || D.BACKDROPS.none, mat = D.MATERIALS[set_.shelfMat] || D.MATERIALS.paint;
        const plank = mat.base ? [...mat.tex(), mat.base].join(",") : (set_.shelf || "#34343f");
        const lit = set_.lights && set_.lights.style !== "none" && set_.lights.style !== "closetRod" && set_.lights.on;
        return h(`<span class="lookArt" style="background:${bd.tone ? bd.css() : t[0]}"><i class="lookPlank" style="background:${plank}"></i>${lit ? `<i class="lookLights" style="--c:${(D.LIGHT_COLOURS[set_.lights.colour] || D.LIGHT_COLOURS.warm)[1] || "#ffd166"}"></i>` : ""}<b style="color:${set_.tileInk || (bd.tone === "dark" || (!bd.tone && t[9] === "dark") ? "#f3ede4" : "#221c16")};${set_.tileInk ? "text-shadow:0 1px 3px rgba(0,0,0,.55),0 0 10px rgba(0,0,0,.35);" : ""}font-family:${(D.HEAD_FONTS[set_.headFont] || D.HEAD_FONTS.bricolage)[1]};background:${set_.accent || "#f2c76b"}33">${esc(label)}</b></span>`);
      };

      // ready-made looks and your own
      const looks = h(`<div class="group"><h3 class="label">Looks</h3><p class="hint">Each look is a whole room: walls, shelf, colours and lettering. Pick lights for each shelf with the ✦ button next to its name.</p><div class="looks"></div></div>`);
      const lookWrap = looks.querySelector(".looks");
      // which look is on (older saves didn't record it, so match by room and colours)
      const current = s.lookKey || (Object.entries(D.LOOKS).find(([, L]) => L.set.backdrop === s.backdrop && L.set.theme === s.theme) || [""])[0];
      const mark = (btn, on, k) => {
        btn.setAttribute("aria-pressed", on);
        if (on) btn.append(h(`<span class="lookNow">✓ Current</span>`));
        // v428 (osamu): the app opens on Minimal, so the look used last time is marked to find it again at a glance
        else if (k && k === s.lastLook) btn.append(h(`<span class="lookNow lookLast">↺ Last used</span>`));
      };
      const applyLook = (key, set_) => {
        // v500 (osamu): every look picked moves to the top of the list, newest first, and stays in that order after reopening
        const recent = key !== "minimal" ? { lastLook: key, lookRecent: [key, ...(s.lookRecent || []).filter((x) => x !== key)].slice(0, 40) } : {};
        const patch = { ...JSON.parse(JSON.stringify(set_)), shelfDecor: clearShelfSwitches(), lookKey: key, ...recent };
        if (key === current) { const m = key === "minimal" && sheet.querySelector("#minimalOpts"); if (m) m.scrollIntoView({ behavior: "smooth", block: "start" }); else closeSheet(); return; }
        if (key === "minimal") { lookVeil(() => set(patch), () => { const m = sheet.querySelector("#minimalOpts"); if (m) m.scrollIntoView({ behavior: "smooth", block: "start" }); }); return; }
        closeSheet(); lookVeil(() => set(patch));
      };
      const tiles = [];
      for (const [k, L] of Object.entries(D.LOOKS)) {
        const btn = h(`<button class="lookBtn"></button>`); btn.append(lookTile(L.label, { ...DEFAULT_SETTINGS, ...L.set }, k));
        mark(btn, current === k, k);
        btn.onclick = () => applyLook(k, L.set);
        btn.addEventListener("pointerdown", () => warmLook(k, true), { passive: true });
        tiles.push([k, btn]);
      }
      (s.looks || []).forEach((L) => {
        const btn = h(`<div class="lookBtn mine"><button class="lookApply"></button><button class="lookDel" aria-label="Delete ${esc(L.name)}">✕</button></div>`);
        btn.firstElementChild.append(lookTile(L.name, { ...DEFAULT_SETTINGS, ...L.set }));
        mark(btn, current === "mine:" + L.id, "mine:" + L.id);
        btn.firstElementChild.onclick = () => applyLook("mine:" + L.id, L.set);
        btn.lastElementChild.onclick = () => set({ looks: s.looks.filter((x) => x !== L), lookRecent: (s.lookRecent || []).filter((x) => x !== "mine:" + L.id) });
        tiles.push(["mine:" + L.id, btn]);
      });
      // Minimal stays first; then the looks used most recently, newest first; then the rest in their usual order
      const used = s.lookRecent && s.lookRecent.length ? s.lookRecent : s.lastLook ? [s.lastLook] : [];
      const rank = (k) => k === "minimal" ? -1 : used.includes(k) ? used.indexOf(k) : used.length;
      tiles.map((t, i) => [t, i]).sort(([a, i], [b, j]) => rank(a[0]) - rank(b[0]) || i - j).forEach(([[, btn]]) => lookWrap.append(btn));
      body.append(looks);
      warmLooks(current, s.lastLook); // the other looks' pictures load quietly while you browse, so a switch is quick

      // v424 (osamu): books are always 3D now; the Flat / 3D switch is gone

      // Minimal can be tuned, quietly: a few colours, an accent, the shelf colour and the lettering
      if (current === "minimal") {
        const pal = ["graphite", "midnight", "plum", "forest", "paper", "blush"].filter((k) => THEMES[k]);
        const fonts = ["bricolage", "playfair", "cormorant", "dmserif"].filter((k) => D.HEAD_FONTS[k]);
        const mo = h(`<div class="group minimalOpts" id="minimalOpts"><h3 class="label">Minimal options</h3><p class="hint">Keep it simple: pick a background, an accent colour, the shelf colour and the lettering.</p>
          <div class="field"><span class="subLabel">Background</span><div class="swatchRow" id="m-bg">${pal.map((k) => `<button data-v="${k}" aria-pressed="${s.theme === k}" aria-label="${THEMES[k].label}" title="${THEMES[k].label}"><span style="background:${THEMES[k].t[0]};border-color:${THEMES[k].t[6]}"><i style="background:${THEMES[k].t[1]}"></i></span>${THEMES[k].label}</button>`).join("")}</div></div>
          <div class="field"><span class="subLabel">Accent</span><div class="swatchRow dots" id="m-acc">${ACCENTS.map((c) => `<button data-v="${c}" aria-pressed="${(s.accent || "").toLowerCase() === c}" aria-label="Accent ${c}"><span style="background:${c}"></span></button>`).join("")}</div></div>
          <div class="field"><span class="subLabel">Shelf</span><div class="swatchRow dots" id="m-shelf">${SHELVES.map(([l, c]) => `<button data-v="${c}" aria-pressed="${(s.shelf || "").toLowerCase() === c.toLowerCase()}" aria-label="${l}" title="${l}"><span style="background:${c}"></span></button>`).join("")}</div></div>
          <div class="field"><span class="subLabel">Lettering</span><div class="chips" id="m-font">${fonts.map((k) => `<button data-v="${k}" aria-pressed="${(s.headFont || "bricolage") === k}" style="font-family:${D.HEAD_FONTS[k][1]};font-size:1rem">${D.HEAD_FONTS[k][0]}</button>`).join("")}</div></div></div>`);
        // a pick shows as chosen for a moment, then the menu closes so you see it on the shelves
        const pick = (b, patch) => { b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); Object.assign(state.settings, patch); save(); render(); setTimeout(closeSheet, 260); };
        mo.querySelectorAll("#m-bg button").forEach((b) => (b.onclick = () => pick(b, { theme: b.dataset.v })));
        mo.querySelectorAll("#m-acc button").forEach((b) => (b.onclick = () => pick(b, { accent: b.dataset.v })));
        mo.querySelectorAll("#m-shelf button").forEach((b) => (b.onclick = () => pick(b, { shelf: b.dataset.v, shelfMat: "paint" })));
        mo.querySelectorAll("#m-font button").forEach((b) => (b.onclick = () => pick(b, { headFont: b.dataset.v })));
        body.append(mo);
      }

      if (window.ShelfAmbience) body.append(window.ShelfAmbience.controls());


      const shelfG = h(`<div class="group"><h3 class="label">Shelves</h3><p class="hint">Add your own shelves, rename them or remove them.</p><button class="btn small" style="align-self:flex-start">Edit shelves</button></div>`);
      shelfG.querySelector("button").onclick = () => openShelves();
      body.append(shelfG);

      // v468 (osamu): put every book back on the automatic matching spine in one go. Painted pictures are only cleared by
      // the second button; both need a second tap, and Undo brings everything back.
      const spG = h(`<div class="group"><h3 class="label">Spines</h3>
        <p class="hint">Put every book back on the automatic spine: the cover's colour with its title.</p>
        <div class="row"><button class="btn small" id="spReset">Reset all spines</button></div>
        <div class="row"><button class="btn small" id="spResetAll">Reset all spines, painted ones too</button></div>
        <p class="hint">The first keeps the spines you painted with Gemini. The second removes those pictures as well: Undo brings them back only until you close the app, so save a backup first if you might want them.</p></div>`);
      const resetSpines = (btn, painted) => {
        if (!btn.dataset.sure) { btn.dataset.sure = "1"; const was = btn.textContent; btn.textContent = "Tap again to reset"; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.sure; btn.textContent = was; } }, 3500); return; }
        let n = 0;
        for (const b of state.books) {
          const had = b.spineDesign || b.spineFont || b.spineSize || b.spineText || b.spineManual || b.spineLayout || (painted && b.spineArt);
          Object.assign(b, { spineDesign: null, spineFont: null, spineSize: null, spineText: "", spineManual: false, spineLayout: null, edgeV: 0 });
          if (painted) b.spineArt = null;
          if (had) n++;
        }
        save(); render(); closeSheet();
        toast(`Spines reset${n ? ` (${n} book${n === 1 ? "" : "s"} changed)` : ""}. Undo brings them back.`);
        // colours are measured again from the covers
        (async () => { let any = false; for (const b of state.books.filter((x) => x.coverUrl)) { const m = await measureCover(b.coverUrl); if (!m.aspect) continue; b.edgeV = 3; if (m.color) { b.spineColor = m.color; b.titleInk = m.ink || null; } any = true; } if (any) { render(); save(true); } })();
      };
      spG.querySelector("#spReset").onclick = (e) => resetSpines(e.currentTarget, false);
      spG.querySelector("#spResetAll").onclick = (e) => resetSpines(e.currentTarget, true);
      body.append(spG);

      const backup = h(`<div class="group"><h3 class="label">Backup</h3>
        <p class="hint">Your books live only in this browser. Save a backup now and then, and before clearing browser data or switching phones.</p><p class="hint versionTag">Version ${esc((document.querySelector('script[src*="app.js"]')?.getAttribute("src").match(/v=(\d+)/) || [, "?"])[1])}</p>
        <div class="row"><button class="btn small" id="exp">Save a backup file</button><label class="btn small" for="imp">Restore from a backup<input type="file" id="imp" accept="application/json,.json" hidden></label></div>
        <div class="row"><label class="btn small" for="impBooks">Restore only the books<input type="file" id="impBooks" accept="application/json,.json" hidden></label></div>
        <p class="hint">"Restore only the books" takes the books from a backup and keeps this copy's looks, lights, objects and other settings.</p>
        ${(() => { try { const pv = JSON.parse(localStorage.getItem("shelf.v1.beforeRestore") || "null"); return pv && Array.isArray(pv.books) ? `<div class="row"><button class="btn small" id="unRestore">Undo the last restore (${pv.books.length} books from ${esc(new Date(pv.at).toLocaleDateString())})</button></div>` : ""; } catch (e) { return ""; } })()}
        <p class="hint">If saving a file doesn't work here, copy the backup as text instead, and paste it into the other copy of the app.</p>
        <div class="row"><button class="btn small" id="expTxt">Copy backup as text</button><button class="btn small" id="impTxt">Paste a backup</button></div>
        <div id="txtBox" hidden><textarea class="input" id="bkTxt" rows="6" spellcheck="false" autocomplete="off" style="width:100%;font:12px/1.35 ui-monospace,monospace;margin-top:8px"></textarea>
        <div class="row" style="margin-top:6px"><button class="btn small primary" id="bkGo" hidden>Restore this backup</button></div></div></div>`);
      backup.querySelector("#exp").onclick = async () => {
        const text = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), books: state.books, settings: state.settings, spines: await spinesFor(state.books) }, null, 2);
        const filename = `shelf-backup-${today()}.json`;
        // on claude.ai the page can't download by itself: it asks the viewer to save the file instead
        if (window.claude && window.claude.use) {
          const dl = await Promise.race([window.claude.use("downloads").catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
          if (dl) {
            try { await dl.save({ filename, data: text }); toast("Backup saved"); }
            catch (e) { if (e && e.code !== "declined") toast("The backup couldn't be saved here. Use Copy backup as text."); }
            return;
          }
        }
        const blob = new Blob([text], { type: "application/json" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      };
      const restore = (text, booksOnly) => {
        const d = JSON.parse(text);
        if (!Array.isArray(d.books)) throw new Error("not a shelf backup");
        // keep what was here before, so a restore can be taken back even after the page reloads
        try { localStorage.setItem("shelf.v1.beforeRestore", JSON.stringify({ at: new Date().toISOString(), books: state.books, settings: state.settings })); } catch (e) { /* storage full */ }
        state.books = d.books;
        if (d.spines) spinesRestore(d.spines).then(() => render());
        if (booksOnly) {
          // the books come with the shelves they sit on: add the backup's own shelves and names this copy doesn't have
          const ds = d.settings || {}, cur = state.settings.customShelves || [], have = new Set(cur.map(([id]) => id));
          state.settings.customShelves = [...cur, ...(ds.customShelves || []).filter(([id]) => !have.has(id))];
          state.settings.shelfNames = { ...(ds.shelfNames || {}), ...(state.settings.shelfNames || {}) };
          const cg = state.settings.customGenres || [], haveG = new Set(cg.map(([id]) => id));
          state.settings.customGenres = [...cg, ...(ds.customGenres || []).filter(([id]) => !haveG.has(id))];
          state.settings.genreNames = { ...(ds.genreNames || {}), ...(state.settings.genreNames || {}) };
        } else state.settings = { ...DEFAULT_SETTINGS, ...(d.settings || {}) };
        save(); render(); draw(); toast(`Restored ${d.books.length} books`);
      };
      const un = backup.querySelector("#unRestore");
      if (un) un.onclick = () => {
        try {
          const pv = JSON.parse(localStorage.getItem("shelf.v1.beforeRestore"));
          const cur = { at: new Date().toISOString(), books: state.books, settings: state.settings };
          state.books = pv.books; state.settings = { ...DEFAULT_SETTINGS, ...(pv.settings || {}) };
          localStorage.setItem("shelf.v1.beforeRestore", JSON.stringify(cur));
          save(); render(); draw(); toast(`Brought back ${pv.books.length} books`);
        } catch (e) { toast("Couldn't undo the restore."); }
      };
      backup.querySelector("#impBooks").onchange = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        try { restore(await file.text(), true); } catch (err) { toast("That file isn't a Shelf backup."); }
      };
      backup.querySelector("#imp").onchange = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        try { restore(await file.text()); } catch (err) { toast("That file isn't a Shelf backup."); }
      };
      // copy-and-paste backup, for places where downloads are blocked (like the copy hosted on claude.ai)
      const box = backup.querySelector("#txtBox"), ta = backup.querySelector("#bkTxt"), go = backup.querySelector("#bkGo");
      backup.querySelector("#expTxt").onclick = async () => {
        box.hidden = false; go.hidden = true;
        ta.value = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), books: state.books, settings: state.settings, spines: await spinesFor(state.books) });
        ta.readOnly = true; ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
        let ok = false;
        try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (e) { try { ok = document.execCommand("copy"); } catch (e2) { /* manual copy */ } }
        toast(ok ? `Copied a backup of ${state.books.length} books` : "Select all the text in the box and copy it");
      };
      backup.querySelector("#impTxt").onclick = () => {
        box.hidden = false; go.hidden = false; ta.readOnly = false; ta.value = ""; ta.placeholder = "Paste the backup text here"; ta.focus();
      };
      go.onclick = () => { try { restore(ta.value.trim()); } catch (err) { toast("That text isn't a Shelf backup."); } };
      body.append(backup);

      sheet.append(body);
      sheet.scrollTop = scroll;
    };
    redrawOpen = draw;
    draw();
    showSheet(sheet);
  }

  // ---------------------------------------------------------------- wire up
  document.getElementById("fab").onclick = () => openAdd("");
  document.getElementById("addTopBtn").onclick = () => openAdd("");
  document.getElementById("fabShelf").onclick = () => openShelves();
  document.getElementById("addShelfTopBtn").onclick = () => openShelves();
  document.getElementById("customizeBtn").onclick = openCustomize;
  const filter = document.getElementById("filter");
  let ft = 0;
  filter.oninput = () => { clearTimeout(ft); ft = setTimeout(() => { state.filter = filter.value; renderFind(); syncBack(); }, 120); };
  filter.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(ft); state.filter = filter.value; const m = findMatches(); if (m.length) showOnShelf(m[0].id); }
    else if (e.key === "Escape") { clearFind(); }
  });
  // a tap anywhere outside the search box closes the list of matches (the words you typed stay, tap the box to see it again)
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".searchBox")) findList.hidden = true; }, { passive: true });
  filter.addEventListener("focus", () => { if (state.filter.trim()) renderFind(); });

  load();
  lastSnap = snapOf();
  render();

  // v437 (osamu: opening or refreshing looked glitchy while things drew in): the page starts under a black cover and fades in
  // once it is ready: the 3D books on screen drawn, the walls, trims and lights' pictures and the fonts loaded. Never longer than 6 s
  (async () => {
    const veil = document.getElementById("bootVeil"); if (!veil) return;
    const t0 = performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), frames = (n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
    try {
      const shown = () => [...document.querySelectorAll(".shelf")].filter((s) => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      // the 3D books: each shelf on screen has its 3D view (or 3D gave up and the flat books show)
      while (performance.now() - t0 < 4500) {
        const sh = shown();
        if (!sh.length || sh.every((s) => s.classList.contains("is3d") || (window.Books3D && window.Books3D.failed))) break;
        await wait(80);
      }
      await Promise.race([Promise.all([lookPictures(2500), document.fonts ? document.fonts.ready : null]), wait(Math.max(300, 5200 - (performance.now() - t0)))]);
      await frames(3); await wait(250); // the 3D shelves draw their first frames, shadows and painted spines
    } catch (e) { /* show the page anyway */ }
    veil.style.opacity = "0"; setTimeout(() => veil.remove(), 1000);
  })();

  // v592: books added before genre shelves get their genre from Open Library once (one book at a time, one redraw at the end).
  // Only autoGenre is added to each book; nothing else in it changes. A book that can't be looked up stays under "Other"
  // and is tried again next visit.
  (async () => {
    const todo = state.books.filter((b) => !b.autoGenre && !b.genre);
    if (!todo.length) return;
    await new Promise((r) => setTimeout(r, 2500)); // after the page has faded in
    if (todo.length > 2) toast("Sorting your books onto genre shelves…");
    let changed = 0;
    for (const b of todo) {
      const subs = await findSubjects(b);
      if (subs === null) continue; // offline: try next visit
      const live = byId(b.id); if (!live || live.autoGenre) continue;
      live.autoGenre = genreFromSubjects(subs); changed++;
    }
    if (changed) { save(true); if (!openSheet || openSheet.id !== "bookSheet") render(); }
  })();

  // Fill in summaries for seeded/older books that don't have one yet,
  // and give older books a spine colour taken from their cover's edge.
  (async () => {
    let measured = false;
    for (const b of state.books.filter((x) => x.coverUrl && (x.edgeV || 0) < 3)) {
      const m = await measureCover(b.coverUrl);
      if (!m.aspect) continue; // cover didn't load (offline?): try again next visit
      b.edgeV = 3;
      if (m.inset != null) b.edgeInset = m.inset;
      if (m.color && !b.spineManual) b.spineColor = m.color;
      if (m.color) b.titleInk = m.ink || null;
      measured = true;
    }
    // v465: older books learn what they are, for their spine lettering
    for (const b of state.books.filter((x) => !x.autoFont && x.title)) {
      const sub = await findSubjects(b);
      if (sub === null) continue; // offline: next visit
      b.autoFont = genreFont(sub, b.year); measured = true;
    }
    // v424: one rebuild after all covers are measured (it rebuilt every shelf once per book)
    if (measured) { render(); save(true); }
    for (const b of state.books.filter((x) => !x.summary && !x.summaryTried)) {
      const s = await findSummary(b);
      b.summaryTried = true;
      if (s) b.summary = s;
      save(true);
    }
  })();

  // Shared helpers for music.js
  window.Shelf = { settings: () => state.settings, books: () => state.books, switchLook, lookKey: () => state.settings.lookKey || (Object.entries(D.LOOKS).find(([, L]) => L.set.backdrop === state.settings.backdrop && L.set.theme === state.settings.theme) || [""])[0], h, esc, toast, showSheet, closeSheet, closeBtn, spineInk, byId, save, render, undo, redo, undoPair, recentRow, rememberColor };
  document.querySelector(".headerActions").prepend(undoPair("headerUndo"));
  spineLoadAll().then((n) => { if (n) render(); });
})();

// on-screen keyboard: lift the open sheet so the field being typed in stays above the keyboard (v207).
// Some in-app viewers lay the keyboard over the page without telling it, so on touch screens we assume it
// covers the lower 45% when neither the window nor the visual viewport shrank.
(function () {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const vv = window.visualViewport;
  let baseH = innerHeight, sheet = null, t = 0, vvSeen = false, rsSeen = false;   // has this viewer ever told us about the keyboard?
  const isField = (el) => el && el.matches && el.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]), textarea, [contenteditable=true]");
  function apply() {
    if (!sheet) return;
    let kb = 0;
    const vk = vv ? innerHeight - (vv.height + vv.offsetTop) : 0;
    if (baseH - innerHeight > 80) { kb = 0; rsSeen = true; }     // the window itself shrank: the sheet already sits above the keyboard
    else if (vk > 80) { kb = vk; vvSeen = true; }
    else if (coarse && !vvSeen && !rsSeen) kb = Math.round(innerHeight * 0.42);   // only guess when the viewer never reports the keyboard

    document.documentElement.style.setProperty("--kb", kb + "px");
    const was = sheet.classList.contains("kb"), top0 = sheet.getBoundingClientRect().top;
    sheet.classList.toggle("kb", kb > 0);
    if (!was && kb > 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dy = top0 - sheet.getBoundingClientRect().top;
      if (dy > 4) sheet.animate([{ transform: `translate3d(0,${dy}px,0)`, borderRadius: "18px 18px 0 0" }, { transform: "none", borderRadius: "0" }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    const f = document.activeElement;
    if (isField(f) && sheet.contains(f)) requestAnimationFrame(() => { const r = (f.closest(".field") || f).getBoundingClientRect(), room = innerHeight - kb; if (r.bottom > room - 12) sheet.scrollTop += r.bottom - (room - 12) + 8; });
  }
  function drop() { if (sheet) sheet.classList.remove("kb"); sheet = null; document.documentElement.style.removeProperty("--kb"); }
  document.addEventListener("focusin", (e) => {
    const s = e.target.closest && e.target.closest(".sheet");
    if (!s || !isField(e.target) || innerWidth >= 768) return;
    clearTimeout(t); if (sheet && sheet !== s) drop(); sheet = s; apply(); setTimeout(apply, 350);
  });
  document.addEventListener("focusout", () => {
    clearTimeout(t);
    t = setTimeout(() => { const f = document.activeElement; if (!(isField(f) && sheet && sheet.contains(f))) drop(); }, 80);
  });
  addEventListener("resize", () => { if (!sheet) baseH = innerHeight; else apply(); });
  if (vv) vv.addEventListener("resize", apply);
})();
