/* Room sound: quiet background sound for each look (fire in the cabin, rain in the study, crickets in the forest…).
   Everything is generated in the browser with Web Audio, so there are no sound files to download.
   Browsers only allow sound after a tap, so it starts on the first tap and fades between rooms. */
(() => {
  "use strict";
  const KEY = "shelf.ambience.v1";
  let pref = { on: true, vol: 0.5, sfx: 1, sfxMute: false, mix: {} };
  try { pref = { ...pref, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch (e) { /* first visit */ }
  const savePref = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) { /* private mode */ } };

  let ctx = null, master = null, room = null, roomKey = "", ducked = false, reading = false;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------------ building blocks
  const bufs = {};
  // recorded sound files, decoded once and kept
  const files = {};
  function loadFile(url) {
    if (!files[url]) files[url] = fetch(url).then((r) => r.arrayBuffer()).then((a) => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).catch(() => { delete files[url]; return null; });
    return files[url];
  }
  /** A few seconds of noise that loops without a seam. white = hiss, pink = softer, brown = deep rumble. */
  function noise(kind) {
    if (bufs[kind]) return bufs[kind];
    const n = ctx.sampleRate * 6, buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === "white") d[i] = w * 0.5;
        else if (kind === "pink") {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      }
      // cross-fade the ends so the loop is seamless
      const f = Math.floor(ctx.sampleRate * 0.05);
      for (let i = 0; i < f; i++) { const k = i / f; d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * k; }
    }
    return (bufs[kind] = buf);
  }
  /** A room: everything it makes goes into `out`; `later` schedules repeating events; stop() tears it all down. */
  function makeRoom(dest = master, shared = { nodes: [], timers: [], cleanups: [] }) {
    const out = ctx.createGain(); out.gain.value = dest === master ? 0 : 1; out.connect(dest);
    const { nodes, timers, cleanups } = shared;
    const R = {
      out, shared,
      /** A part of the room heard from further away: muffled (lowpass) and quieter, e.g. through a wall or window. */
      far(cutoff, level) { const lp = R.filter("lowpass", cutoff, 0.5), g = ctx.createGain(); g.gain.value = level; lp.connect(g).connect(out); return makeRoom(lp, shared); },
      onStop(fn) { cleanups.push(fn); },
      loop(kind, chain, level) {
        const s = ctx.createBufferSource(); s.buffer = noise(kind); s.loop = true; s.loopStart = 0.05; s.loopEnd = 5.9;
        const g = ctx.createGain(); g.gain.value = level;
        let n = s; for (const f of chain) { n.connect(f); n = f; }
        n.connect(g); g.connect(out); s.start(ctx.currentTime, Math.random() * 5);
        nodes.push(s); return g;
      },
      filter(type, freq, q = 0.7) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; },
      lfo(param, rate, depth) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(); nodes.push(o); },
      pan(v) { if (!ctx.createStereoPanner) return null; const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(out); return p; },
      /** Run fn every few moments (min..max ms), only while the sound is actually playing. */
      every(min, max, fn) {
        const tick = () => { if (ctx.state === "running" && !document.hidden) { try { fn(ctx.currentTime + 0.02); } catch (e) { /* skip one */ } } timers.push(setTimeout(tick, rnd(min, max))); };
        timers.push(setTimeout(tick, rnd(0, max)));
      },
      /** A short burst of filtered noise (crackles, clicks, drops). */
      burst(at, len, type, freq, q, peak, dest = out) {
        const s = ctx.createBufferSource(); s.buffer = noise("white");
        const f = R.filter(type, freq, q), g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + Math.min(0.004, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        s.connect(f).connect(g).connect(dest); s.start(at, Math.random() * 5); s.stop(at + len + 0.02);
      },
      /** A pure tone that glides from f0 to f1 (birds, drips, bubbles, chimes). */
      tone(at, f0, f1, len, peak, type = "sine", dest = out, attack = 0.005) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
        o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + len);
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g).connect(dest); o.start(at); o.stop(at + len + 0.02);
      },
      stop() { cleanups.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); timers.forEach(clearTimeout); nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } }); setTimeout(() => out.disconnect(), 100); },
    };
    return R;
  }

  // ------------------------------------------------------------------ the sounds
  const S = {
    fire(R, size = 1) {
      const roar = R.loop("brown", [R.filter("lowpass", 380)], 0.32 * size);
      R.lfo(roar.gain, 0.23, 0.08 * size);
      R.loop("pink", [R.filter("bandpass", 2600, 0.5)], 0.025 * size);
      // crackles and pops: mostly tiny, now and then a loud one
      R.every(25, 170, (t) => { const loud = Math.random() < 0.06; R.burst(t, loud ? rnd(0.02, 0.05) : rnd(0.003, 0.012), "bandpass", rnd(1200, 6000), rnd(0.8, 2), (loud ? rnd(0.25, 0.5) : rnd(0.03, 0.14)) * size); });
      R.every(1500, 5000, (t) => { for (let k = 0; k < 6; k++) R.burst(t + k * rnd(0.02, 0.06), rnd(0.004, 0.01), "highpass", 2500, 0.7, rnd(0.05, 0.12) * size); });
    },
    rain(R, level = 1) {
      R.loop("pink", [R.filter("highpass", 500), R.filter("lowpass", 7000)], 0.22 * level);
      R.loop("brown", [R.filter("lowpass", 700)], 0.12 * level);
      // drops tapping the glass
      R.every(12, 60, (t) => R.tone(t, rnd(2500, 5500), rnd(1800, 3000), rnd(0.006, 0.015), rnd(0.01, 0.045) * level));
      // the odd heavier drip from the gutter
      R.every(900, 2600, (t) => R.tone(t, rnd(700, 1100), rnd(400, 600), 0.05, 0.05 * level));
    },
    thunder(R) {
      R.every(18000, 42000, (t) => {
        const s = ctx.createBufferSource(); s.buffer = noise("brown");
        const f = R.filter("lowpass", 160), g = ctx.createGain(), len = rnd(3.5, 6);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(rnd(0.4, 0.8), t + rnd(0.3, 0.9)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(90, t + len);
        s.connect(f).connect(g).connect(R.out); s.start(t, Math.random() * 2); s.stop(t + len);
      });
    },
    wind(R, howl = 0, level = 1) {
      const bp = R.filter("bandpass", howl ? 520 : 700, howl ? 5 : 0.6);
      const g = R.loop("pink", [bp], (howl ? 0.18 : 0.12) * level);
      R.lfo(bp.frequency, howl ? 0.09 : 0.05, howl ? 260 : 300);
      R.lfo(g.gain, 0.07, (howl ? 0.1 : 0.06) * level);
    },
    crickets(R, level = 1) {
      [[4300, -0.6], [4650, 0.5], [3900, 0.1]].forEach(([f, p]) => {
        const dest = R.pan(p) || R.out;
        R.every(500, 1300, (t) => { for (let k = 0; k < 3 + Math.floor(Math.random() * 2); k++) R.tone(t + k * 0.045, f, f * 0.98, 0.022, 0.018 * level, "sine", dest, 0.003); });
      });
    },
    birds(R, level = 1) {
      R.every(1800, 6500, (t) => {
        const dest = R.pan(rnd(-0.8, 0.8)) || R.out, kind = Math.random(), base = rnd(2200, 3600);
        if (kind < 0.45) for (let k = 0; k < 2 + Math.floor(Math.random() * 4); k++) R.tone(t + k * rnd(0.09, 0.14), base * rnd(1.1, 1.3), base * rnd(0.8, 0.95), rnd(0.06, 0.1), 0.035 * level, "sine", dest, 0.01);
        else if (kind < 0.8) { R.tone(t, base, base * 1.6, 0.12, 0.04 * level, "sine", dest, 0.02); R.tone(t + 0.16, base * 1.5, base * 0.9, 0.18, 0.035 * level, "sine", dest, 0.02); }
        else for (let k = 0; k < 10; k++) R.tone(t + k * 0.035, base * 1.4, base * 1.2, 0.03, 0.02 * level, "sine", dest, 0.004);
      });
    },
    clock(R, deep = false, level = 1) {
      let tock = false;
      R.every(1000, 1000, (t) => {
        tock = !tock;
        R.burst(t, 0.025, "bandpass", deep ? (tock ? 1400 : 1700) : (tock ? 2600 : 3200), 6, (deep ? 0.12 : 0.06) * level);
        if (deep) R.tone(t, tock ? 520 : 600, tock ? 480 : 560, 0.12, 0.03 * level);
        else R.tone(t, tock ? 1900 : 2300, tock ? 1800 : 2200, 0.035, 0.018 * level);
      });
    },
    sirens(R) {
      // far-off emergency vehicles and car horns, heard over the rooftops: quiet, muffled,
      // and mostly heard as echoes bouncing between buildings
      const echo = ctx.createGain(); echo.gain.value = 1;
      [[0.17, 0.5, 620], [0.29, 0.4, 520], [0.47, 0.3, 450]].forEach(([dt, fbv, cut]) => {
        const d = ctx.createDelay(1), fb = ctx.createGain(), lp = R.filter("lowpass", cut), w = ctx.createGain();
        d.delayTime.value = dt; fb.gain.value = fbv; w.gain.value = 0.5;
        echo.connect(d); d.connect(lp); lp.connect(fb).connect(d); lp.connect(w).connect(R.out);
        R.onStop(() => setTimeout(() => [d, lp, fb, w].forEach((n) => n.disconnect()), 3000));
      });
      const voice = (src, panTo) => { const dry = ctx.createGain(); dry.gain.value = 0.45; src.connect(dry).connect(R.pan(panTo) || R.out); src.connect(echo); };
      const siren = (t) => {
        const police = Math.random() < 0.5, len = rnd(9, 14), o = ctx.createOscillator();
        const g = ctx.createGain(), lp = R.filter("lowpass", 950);
        o.type = "triangle";
        const lo = police ? 700 : 600, hi = police ? 1500 : 1350, per = police ? rnd(0.28, 0.36) : rnd(3, 4.2);
        const shift = rnd(0.93, 0.97); // pitch drops a little as it drives away
        let x = t, up = true;
        o.frequency.setValueAtTime(lo, t);
        while (x < t + len) {
          const k = 1 - (1 - shift) * ((x - t) / len);
          if (police) { o.frequency.linearRampToValueAtTime(hi * k, x + per * 0.7); o.frequency.linearRampToValueAtTime(lo * k, x + per); x += per; }
          else { o.frequency.linearRampToValueAtTime((up ? hi : lo) * k, x + per); x += per; up = !up; }
        }
        o.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05, t + len * 0.35);
        g.gain.linearRampToValueAtTime(0.045, t + len * 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        g.connect(lp); voice(lp, rnd(-0.8, 0.8)); o.start(t); o.stop(t + len + 0.1);
      };
      const horn = (t) => {
        const f = rnd(340, 470), n = Math.random() < 0.35 ? 2 : 1, lp = R.filter("lowpass", 800);
        voice(lp, rnd(-0.8, 0.8));
        for (let i = 0; i < n; i++) {
          const at = t + i * rnd(0.22, 0.3), len = n > 1 ? rnd(0.14, 0.2) : rnd(0.3, 0.6);
          R.tone(at, f, f * 0.995, len, 0.022, "square", lp, 0.03);
          R.tone(at, f * 1.25, f * 1.245, len, 0.016, "square", lp, 0.03);
        }
      };
      R.every(6000, 14000, horn);
      R.every(30000, 60000, siren);
      let first = true; // a siren and a horn right away, so the street is obvious from the start
      R.every(1000, 1000, (t) => { if (first) { first = false; siren(t + 0.5); horn(t + 3); } });
    },
    hum(R, level = 1) { R.loop("brown", [R.filter("lowpass", 140)], 0.12 * level); },
    city(R) {
      // the city behind the glass: a low rumble, cars passing now and then, a far-off horn
      R.loop("brown", [R.filter("lowpass", 160)], 0.14);
      R.loop("pink", [R.filter("bandpass", 600, 0.4), R.filter("lowpass", 900)], 0.012);
      R.every(6000, 14000, (t) => {
        const s = ctx.createBufferSource(); s.buffer = noise("pink");
        const f = R.filter("bandpass", 400, 0.8), g = ctx.createGain(), len = rnd(2.5, 4.5), dest = R.pan(rnd(-0.7, 0.7)) || R.out;
        f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(rnd(700, 1100), t + len * 0.5); f.frequency.linearRampToValueAtTime(260, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(rnd(0.03, 0.06), t + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 4); s.stop(t + len);
      });
      R.every(20000, 50000, (t) => { const lp = R.filter("lowpass", 900); lp.connect(R.out); const f = rnd(330, 420); R.tone(t, f, f, 0.35, 0.012, "sawtooth", lp, 0.03); R.tone(t, f * 1.26, f * 1.26, 0.35, 0.01, "sawtooth", lp, 0.03); });
    },
    water(R) {
      R.loop("pink", [R.filter("bandpass", 1600, 0.9)], 0.05);
      R.every(25, 110, (t) => R.tone(t, rnd(500, 900), rnd(1200, 2200), rnd(0.015, 0.035), rnd(0.008, 0.03)));
      // the bamboo knocker tipping over
      R.every(14000, 24000, (t) => { R.tone(t, 340, 260, 0.16, 0.12); R.burst(t, 0.05, "bandpass", 900, 2, 0.12); });
    },
    chimes(R, level = 1) {
      const notes = [1046.5, 1174.7, 1396.9, 1568, 1760, 2093];
      R.every(1800, 6000, (t) => {
        for (let k = 0; k < 1 + Math.floor(Math.random() * 3); k++) {
          const f = notes[Math.floor(Math.random() * notes.length)], at = t + k * rnd(0.12, 0.35), dest = R.pan(rnd(-0.5, 0.5)) || R.out;
          R.tone(at, f, f * 0.999, rnd(2, 3), 0.025 * level, "sine", dest, 0.003);
          R.tone(at, f * 2.76, f * 2.75, 1.2, 0.006 * level, "sine", dest, 0.003);
        }
      });
    },
    sparkle(R) { R.every(4000, 11000, (t) => { for (let k = 0; k < 4; k++) R.tone(t + k * 0.09, rnd(3200, 5200), rnd(3000, 5000), 0.9, 0.007, "sine", R.out, 0.004); }); },
    owl(R) {
      R.every(16000, 34000, (t) => {
        const lp = R.filter("lowpass", 700); const dest = R.pan(rnd(-0.6, 0.6)) || R.out; lp.connect(dest);
        [[0, 0.32], [0.55, 0.18], [0.8, 0.42]].forEach(([d, len]) => R.tone(t + d, 410, 360, len, 0.045, "sine", lp, 0.07));
      });
    },
    /** Bats: quick soft wing flutters passing by now and then, and very rarely a faint high squeak. */
    bats(R) {
      R.every(4000, 10000, (t) => {
        const dest = R.pan(rnd(-0.7, 0.7)) || R.out, beats = 6 + Math.floor(Math.random() * 9), gap = rnd(0.05, 0.07), f = rnd(500, 900), pk = rnd(0.45, 0.65);
        for (let k = 0; k < beats; k++) { const swell = Math.sin(Math.PI * (k + 0.5) / beats); R.burst(t + k * gap + rnd(0, 0.008), rnd(0.03, 0.045), "bandpass", f * rnd(0.9, 1.1), 1.4, pk * (0.35 + 0.65 * swell), dest); }
        if (Math.random() < 0.25) { const s = t + rnd(0.1, beats * gap); R.tone(s, rnd(5200, 6400), rnd(4200, 5000), 0.025, 0.008, "sine", dest, 0.002); R.tone(s + 0.06, rnd(5200, 6400), rnd(4200, 5000), 0.02, 0.006, "sine", dest, 0.002); }
      });
    },
    /** A recorded background (osamu's own sound files) looping without a seam. */
    bed(R, url, level) {
      let dead = false; R.onStop(() => (dead = true));
      loadFile(url).then((buf) => {
        if (dead || !buf) return;
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf; s.loop = true;
        g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(level, ctx.currentTime + 1);
        s.connect(g).connect(R.out); s.start(ctx.currentTime, Math.random() * buf.duration);
        R.shared.nodes.push(s);
      });
    },
    /** Recorded lines spoken now and then, one at a time, with long quiet stretches between them; never the same twice running. */
    voices(R, urls, level, minGap, maxGap, spread = 0.35) {
      let dead = false, last = -1; R.onStop(() => (dead = true));
      urls.forEach(loadFile); // fetch them ahead so each line starts on time
      const next = (ms) => R.shared.timers.push(setTimeout(say, ms));
      const say = () => {
        if (dead) return;
        if (ctx.state !== "running" || document.hidden) { next(4000); return; }
        let i = Math.floor(Math.random() * urls.length); if (urls.length > 1 && i === last) i = (i + 1) % urls.length; last = i;
        loadFile(urls[i]).then((buf) => {
          if (dead) return;
          if (!buf) { next(minGap); return; }
          const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = level;
          const p = R.pan(rnd(-spread, spread)); // from somewhere in the dark, a little to one side
          s.connect(g).connect(p || R.out);
          s.start(ctx.currentTime + 0.05); R.shared.nodes.push(s);
          next(buf.duration * 1000 + rnd(minGap, maxGap));
        });
      };
      next(rnd(2500, 5000));
    },
    /** One whole recording once, then the shorter takes in turn (never the same twice running), always well apart. */
    ritual(R, firstUrl, againUrls, level, firstAt, minGap, maxGap) {
      let dead = false, done = false, last = -1; R.onStop(() => (dead = true));
      [firstUrl, ...againUrls].forEach(loadFile);
      const next = (ms) => R.shared.timers.push(setTimeout(play, ms));
      const play = () => {
        if (dead) return;
        if (ctx.state !== "running" || document.hidden) { next(4000); return; }
        let url = firstUrl;
        if (done) { let i = Math.floor(Math.random() * againUrls.length); if (againUrls.length > 1 && i === last) i = (i + 1) % againUrls.length; last = i; url = againUrls[i]; }
        done = true;
        loadFile(url).then((buf) => {
          if (dead) return;
          if (!buf) { next(minGap); return; }
          const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = level;
          const p = R.pan(rnd(-0.2, 0.2));
          s.connect(g).connect(p || R.out);
          s.start(ctx.currentTime + 0.05); R.shared.nodes.push(s);
          next(buf.duration * 1000 + rnd(minGap, maxGap));
        });
      };
      next(firstAt);
    },
    drone(R) {
      const lp = R.filter("lowpass", 220); lp.connect(R.out);
      const oscs = [55, 55.4, 82.4].map((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = f; g.gain.value = 0.02; o.connect(g).connect(lp); o.start(); return o; });
      R.lfo(lp.frequency, 0.05, 80);
      R.onStop(() => oscs.forEach((o) => { try { o.stop(); } catch (e) { /* stopped */ } }));
    },
    drips(R) {
      const d = ctx.createDelay(1), fb = ctx.createGain(); d.delayTime.value = 0.28; fb.gain.value = 0.35; d.connect(fb).connect(d); d.connect(R.out);
      R.every(900, 3200, (t) => { const f = rnd(1000, 1600), f2 = f * rnd(0.6, 0.72), pk = rnd(0.06, 0.11); R.tone(t, f, f2, 0.045, pk); R.tone(t, f, f2, 0.045, pk * 0.5, "sine", d); });
    },
    /** Fireworks heard as they are seen: each burst a boom, a close one loud, deep and almost at once, a far one soft,
     *  muffled, a moment late and rolling back off the hills. Glitter and willows crackle as they twinkle; close shells thump as they go up. */
    fireworks(R) {
      const echo = ctx.createDelay(1.5), fb = ctx.createGain(), elp = R.filter("lowpass", 500);
      echo.delayTime.value = 0.42; fb.gain.value = 0.32; echo.connect(elp).connect(fb).connect(echo); elp.connect(R.out);
      const on = (e) => {
        if (!ctx || ctx.state !== "running" || document.hidden) return;
        const d = e.detail || {}, z = d.z == null ? 0.5 : d.z, near = 1 - z;
        const t = ctx.currentTime + 0.03 + z * 0.15, dest = R.pan(((d.x || 0.5) - 0.5) * 0.9) || R.out;
        // the boom: low noise, brighter and harder when close
        const s = ctx.createBufferSource(); s.buffer = noise("brown");
        const f = R.filter("lowpass", 95 + near * near * 620), g = ctx.createGain(), peak = 0.08 + near * near * 0.92, len = 1.3 + z * 1.6;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.008 + z * 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        s.connect(f).connect(g); g.connect(dest); if (z > 0.3) { const eg = ctx.createGain(); eg.gain.value = 0.5 * z; g.connect(eg).connect(echo); }
        s.start(t, Math.random() * 4); s.stop(t + len + 0.1);
        R.tone(t, 64 - z * 20, 30, 0.6 + z * 0.4, 0.06 + near * near * 0.22, "sine", dest, 0.006 + z * 0.04);
        // the crack of the shell breaking, only heard up close
        if (near > 0.45) R.burst(t, 0.02, "bandpass", 1600, 0.8, 0.1 * (near - 0.45) * 2, dest);
        // crackle as the stars twinkle
        if (d.crackle) {
          const n = Math.round(10 + 26 * d.crackle * (0.4 + near)), at = t + (d.crackleAt || 1), dur = d.crackleDur || 1;
          for (let k = 0; k < n; k++) R.burst(at + Math.random() * dur, 0.004 + Math.random() * 0.006, "highpass", 2400 + near * 1800, 0.7, rnd(0.008, 0.03) * (0.25 + near), dest);
        }
      };
      // a close shell leaving its mortar: a dull thump
      const up = (e) => {
        if (!ctx || ctx.state !== "running" || document.hidden) return;
        const d = e.detail || {}, near = 1 - (d.z || 0), t = ctx.currentTime + 0.02, dest = R.pan(((d.x || 0.5) - 0.5) * 0.9) || R.out;
        R.tone(t, 90, 45, 0.25, 0.08 * near, "sine", dest, 0.004);
        R.burst(t, 0.06, "lowpass", 300, 0.7, 0.12 * near, dest);
      };
      addEventListener("shelf:firework", on); addEventListener("shelf:firework-launch", up);
      R.onStop(() => { removeEventListener("shelf:firework", on); removeEventListener("shelf:firework-launch", up); });
    },
    /** Light, far-off birdsong: a few short tweets now and then. */
    birdsFar(R) {
      const F = R.far(4200, 0.55);
      F.every(2500, 8000, (t) => {
        const dest = F.pan(rnd(-0.8, 0.8)) || F.out, base = rnd(2600, 3800), n = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k++) F.tone(t + k * rnd(0.11, 0.18), base * rnd(1.05, 1.25), base * rnd(0.85, 0.95), rnd(0.05, 0.08), rnd(0.015, 0.028), "sine", dest, 0.01);
      });
    },
    /** A pen or quill writing on paper: little scratchy strokes in words and lines, a page settling now and then. */
    /** A quill on paper: fine scratchy strokes from the split nib (brighter and grainier than a pen), short pauses between
        words, and now and then the nib goes back to the ink bottle: a tiny tap on the glass rim, then writing again. */
    quill(R) {
      R.every(3000, 7000, (t) => {
        let at = t;
        const words = 3 + Math.floor(Math.random() * 5);
        for (let w = 0; w < words; w++) {
          for (let k = 0; k < 2 + Math.floor(Math.random() * 4); k++) {
            const len = rnd(0.05, 0.16), s = ctx.createBufferSource(); s.buffer = noise("white");
            const f = R.filter("bandpass", rnd(4200, 6800), 2.2), hp = R.filter("highpass", 2500, 0.7), g = ctx.createGain(), pk = rnd(0.012, 0.026);
            // the nib catches on the paper fibres: a rough, fluttering level instead of a smooth one
            g.gain.setValueAtTime(0.0001, at);
            for (let q = 0; q < len; q += 0.012) g.gain.linearRampToValueAtTime(pk * rnd(0.35, 1), at + q);
            g.gain.linearRampToValueAtTime(0.0001, at + len + 0.01);
            s.connect(f).connect(hp).connect(g).connect(R.out); s.start(at, Math.random() * 5); s.stop(at + len + 0.03);
            at += len + rnd(0.015, 0.06);
          }
          at += rnd(0.18, 0.4);
        }
        if (Math.random() < 0.35) { const d = at + rnd(0.3, 0.6); R.tone(d, 3100, 3050, 0.05, 0.006, "sine", R.out, 0.002); R.tone(d + 0.18, 3100, 3050, 0.04, 0.004, "sine", R.out, 0.002); }
      });
    },
    writing(R) {
      R.every(2500, 6500, (t) => {
        let at = t;
        for (let w = 0; w < 3 + Math.floor(Math.random() * 6); w++) {
          for (let k = 0; k < 3 + Math.floor(Math.random() * 5); k++) {
            const len = rnd(0.04, 0.13), s = ctx.createBufferSource(); s.buffer = noise("white");
            const f = R.filter("bandpass", rnd(2800, 4600), 1.4), g = ctx.createGain(), pk = rnd(0.012, 0.03);
            g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(pk, at + len * 0.3); g.gain.linearRampToValueAtTime(pk * 0.6, at + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, at + len);
            s.connect(f).connect(g).connect(R.out); s.start(at, Math.random() * 5); s.stop(at + len + 0.02);
            at += len + rnd(0.02, 0.07);
          }
          at += rnd(0.14, 0.32);
        }
        if (Math.random() < 0.25) R.burst(at + 0.4, 0.3, "lowpass", 1800, 0.5, 0.025);
      });
    },
    /** A witch's pot: a thick simmer, small bubbles and the occasional deep glug. */
    cauldron(R) {
      // a heavy pot over the heat: the low simmer of the pot itself, thick liquid glugging and popping,
      // and now and then the iron settling with a soft knock
      const body = R.filter("lowpass", 900, 0.7); body.connect(R.out);
      const sim = R.loop("brown", [R.filter("lowpass", 240)], 0.12);
      R.lfo(sim.gain, 0.4, 0.04);
      R.loop("pink", [R.filter("bandpass", 380, 2.5)], 0.008); // the hollow ring of the pot
      const bubble = (at, f, len, peak) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
        o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * rnd(1.6, 2.4), at + len); // pitch rises as it pops
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g).connect(body); o.start(at); o.stop(at + len + 0.02);
      };
      // small bubbles all the time
      R.every(60, 260, (t) => bubble(t, rnd(260, 520), rnd(0.03, 0.06), rnd(0.012, 0.03)));
      // the thick glug-glug: a few big bubbles breaking one after another
      R.every(900, 2600, (t) => {
        const n = 2 + Math.floor(Math.random() * 4);
        for (let k = 0; k < n; k++) { const at = t + k * rnd(0.09, 0.2); bubble(at, rnd(95, 170), rnd(0.12, 0.2), rnd(0.07, 0.12)); R.burst(at + 0.03, 0.05, "lowpass", 600, 0.7, rnd(0.02, 0.04), body); }
      });
      // the iron pot shifting on its hook
      R.every(9000, 22000, (t) => { const f = rnd(170, 210); R.tone(t, f, f * 0.99, 1.4, 0.018, "sine", R.out, 0.004); R.tone(t, f * 2.71, f * 2.7, 0.7, 0.008, "sine", R.out, 0.004); R.burst(t, 0.02, "bandpass", 900, 1.5, 0.03); });
    },

    bubbles(R) {
      R.loop("brown", [R.filter("lowpass", 300)], 0.08);
      R.every(60, 260, (t) => { const f = rnd(160, 320); R.tone(t, f, f * rnd(1.6, 2.4), rnd(0.03, 0.07), rnd(0.03, 0.08), "sine", R.out, 0.006); });
    },
  };
  // each room is a list of layers: [id, name shown in the sound panel, how to make it]
  const ROOMS = {
    // wind is only outdoors (forest, starry night); in the castle and the witch's tower it is faint and far off
    cabin: [["fire", "Fireplace", (R) => S.bed(R, "sounds/cabin/fire.mp3", 0.65)], ["bed", "Outside", (R) => S.bed(R, "sounds/cabin/outside.mp3?w=2", 0.55)],
      ["voice", "Company", (R) => S.voices(R, ["sounds/cabin/group.mp3"], 0.55, 8000, 20000, 0.5)],
      // v422 (osamu): the family's Christmas get-together going on in the next room, muffled and quiet
      ["family", "Family", (R) => S.bed(R, "sounds/cabin/family.mp3", 0.45)]],
    // two street recordings of different lengths play together, so the mix never repeats the same way
    loft: [["bed", "Background", (R) => { S.bed(R, "sounds/loft/bgA.mp3", 0.6); S.bed(R, "sounds/loft/bgB.mp3", 0.45); }],
      ["voice", "Voices", (R) => S.voices(R, Array.from({ length: 8 }, (_, i) => `sounds/loft/v${i + 1}.mp3`), 0.7, 18000, 45000, 0.65)],
      ["jazz", "Jazz", (R) => S.bed(R, "sounds/loft/jazz.mp3", 0.3)]],
    // v443: osamu's dark academia recordings: heavy rain on the window (the steady part, looped) with its rolling thunder
    // now and then, a faint warm lamp hum, and a slow melancholic solo played through to its end, a pause, then again
    academia: [["rain", "Rain", (R) => S.bed(R, "sounds/academia/rain.mp3", 0.65)],
      ["thunder", "Thunder", (R) => S.voices(R, ["sounds/academia/thunder.mp3"], 0.55, 90000, 200000, 0.3)],
      ["hum", "Lamp hum", (R) => S.bed(R, "sounds/academia/hum.mp3", 0.5)],
      ["music", "Music", (R) => S.voices(R, ["sounds/academia/music.mp3"], 0.42, 4000, 9000, 0)]],
    // v442: osamu's old library: a deep, quiet antique reading room, baroque music further off in the stacks,
    // and now and then someone typing at a desk across the room (three takes, long quiet stretches between)
    library: [["bed", "Room", (R) => S.bed(R, "sounds/library/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/library/music.mp3", 0.4)],
      ["type", "Typewriter", (R) => S.voices(R, [1, 2, 3].map((i) => `sounds/library/type${i}.mp3`), 0.35, 40000, 100000, 0.5)]],
    starry: [["bed", "Night", (R) => S.bed(R, "sounds/starry/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/starry/music.mp3", 0.42)]],
    cottage: [["bed", "Room", (R) => S.bed(R, "sounds/cottage/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/cottage/music.mp3", 0.42)]],
    vampire: [["bed", "Background", (R) => S.bed(R, "sounds/vampire/bg.mp3", 0.5)],
      ["voice", "Voice", (R) => S.voices(R, Array.from({ length: 12 }, (_, i) => `sounds/vampire/v${i + 1}.mp3?e=2`), 0.85, 22000, 50000)]],
    // v444: osamu's Victorian parlour: a heavy, muffled room and a slow melancholic piece a little way off
    victorian: [["bed", "Room", (R) => S.bed(R, "sounds/victorian/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/victorian/music.mp3", 0.42)]],
    castle: [["wind", "Wind", (R) => S.bed(R, "sounds/castle/wind.mp3", 0.6)], ["crackle", "Crackling", (R) => S.bed(R, "sounds/castle/crackle.mp3", 0.55)], ["music", "Music", (R) => S.bed(R, "sounds/castle/music.mp3", 0.36)]],
    bordello: [["bed", "Room", (R) => S.bed(R, "sounds/bordello/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/bordello/music.mp3", 0.38)]],
    forest: [["bed", "Night", (R) => S.bed(R, "sounds/forest/night.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/forest/music.mp3", 0.35)], ["sparkle", "Magic", (R) => S.bed(R, "sounds/forest/magic.mp3", 0.7)]],
    // osamu's tea, a little way off: the whole cup once, then blow-and-sip or drink-and-set-down in turn, far apart
    teahouse: [["bed", "Night", (R) => S.bed(R, "sounds/teahouse/night.mp3", 0.75)], ["music", "Music", (R) => S.bed(R, "sounds/teahouse/music.mp3", 0.45)],
      ["tea", "Tea", (R) => S.ritual(R, "sounds/teahouse/tea_full.mp3?f=2", ["sounds/teahouse/tea_bs.mp3?f=2", "sounds/teahouse/tea_dc.mp3"], 0.6, rnd(6000, 12000), 80000, 160000)],
      ["fireworks", "Fireworks", (R) => S.fireworks(R)]],
    // a quiet room, and music playing somewhere further off: muffled, with the room's echo on it
    candle: [["bed", "Room", (R) => S.bed(R, "sounds/candle/room.mp3", 0.7)], ["music", "Music", (R) => S.bed(R, "sounds/candle/music.mp3", 0.42)]],
    // v420: osamu's princess closet: a very distant, muffled room and their waltz, a little way off
    closet: [["bed", "Room", (R) => S.bed(R, "sounds/closet/room.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/closet/music.mp3", 0.42)]],
    // v479: the six Winx rooms share osamu's ElevenLabs fairy-magic background (sparkles, chimes, wings)
    ...Object.fromEntries(["Bloom", "Stella", "Flora", "Musa", "Tecna", "Aisha"].map((n) => ["winx" + n, [["bed", "Magic", (R) => S.bed(R, "sounds/winx/magic.mp3", 0.6)]]])),
    witch: [["pot", "Bubbling pot", (R) => S.bed(R, "sounds/witch/pot.mp3", 0.6)], ["music", "Music", (R) => S.bed(R, "sounds/witch/music.mp3", 0.3)],
      ["voice", "Chant", (R) => S.voices(R, ["sounds/witch/chant.mp3"], 0.6, 25000, 60000, 0.4)]],
  };
  /** A layer's own level: 0 when muted, otherwise its slider (1 = as designed, up to 1.5). */
  const mixOf = (key, id) => ((pref.mix[key] || {})[id]) || { v: 1, m: false };
  const layerLevel = (key, id) => { const x = mixOf(key, id); return x.m ? 0 : x.v; };
  function setLayer(key, id, patch) {
    pref.mix[key] = pref.mix[key] || {};
    pref.mix[key][id] = { ...mixOf(key, id), ...patch }; savePref();
    if (room && roomKey === key && room.layers[id]) { const g = room.layers[id].gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(layerLevel(key, id) * (id === MINE ? MINE_GAIN : 1), t + 0.25); }
  }

  // ------------------------------------------------------------------ your own music (v480)
  // A song you pick from your phone plays in the room as its own layer. The file stays in this browser
  // (IndexedDB) and is never uploaded anywhere. The six Winx rooms share one song.
  const MINE = "mine", MINE_GAIN = 0.15; // shop-bought songs are mastered far louder than the room recordings
  const groupOf = (key) => (/^winx[A-Z]/.test(key) ? "winx" : key);
  let mineDb = null; const mineMeta = {}; // group -> { name } once known, null when there is none
  const openDb = () => mineDb || (mineDb = new Promise((ok, no) => {
    try { const r = indexedDB.open("shelf.mymusic", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); }
  }));
  const dbDo = (mode, fn) => openDb().then((db) => new Promise((ok, no) => { const tx = db.transaction("files", mode), q = fn(tx.objectStore("files")); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); }));
  const getMine = (group) => dbDo("readonly", (st) => st.get(group)).catch(() => null);
  const setMine = (group, file) => dbDo("readwrite", (st) => st.put({ blob: file, name: file.name }, group));
  const delMine = (group) => dbDo("readwrite", (st) => st.delete(group));
  const knowMine = (group) => (group in mineMeta ? Promise.resolve(mineMeta[group]) : getMine(group).then((x) => (mineMeta[group] = x ? { name: x.name } : null)));
  let minePending = null; // a song the browser would not start without a tap: started on the next tap
  function playMine(R, group, gain) {
    let dead = false, url = "", el = null;
    R.onStop(() => { dead = true; if (el) { el.pause(); el.removeAttribute("src"); el.load(); } if (url) URL.revokeObjectURL(url); if (minePending === go) minePending = null; });
    const go = () => { if (!dead && el) el.play().then(() => { if (minePending === go) minePending = null; }, () => { minePending = go; }); };
    getMine(group).then((x) => {
      if (dead || !x || !x.blob) return;
      url = URL.createObjectURL(x.blob); el = new Audio(); el.src = url; el.loop = true; el.preload = "auto";
      try { ctx.createMediaElementSource(el).connect(gain); } catch (e) { return; }
      go();
    });
  }
  // evens out how loud the rooms are against each other
  const ROOM_GAIN = { nook: 3, cottage: 1, starry: 1, forest: 1, castle: 1, library: 1, candle: 1, vampire: 1, victorian: 1, bordello: 1, academia: 1, loft: 1, teahouse: 0.8, closet: 1 };
  // ------------------------------------------------------------------ playing the right room
  const look = () => { try { return (window.Shelf && window.Shelf.lookKey && window.Shelf.lookKey()) || ""; } catch (e) { return ""; } };
  const level = () => (pref.on && !reading ? pref.vol * (ducked ? 0.3 : 1) : 0);
  function setLevel(sec = 1.2) { if (!master) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(level(), t + sec); }
  function update() {
    paintBtn();
    if (!ctx) return;
    const key = pref.on && ROOMS[look()] ? look() : "";
    if (key === roomKey) return;
    const t = ctx.currentTime;
    if (room) { const old = room; old.out.gain.cancelScheduledValues(t); old.out.gain.setValueAtTime(old.out.gain.value, t); old.out.gain.linearRampToValueAtTime(0, t + 1.5); setTimeout(() => old.stop(), 1700); room = null; }
    roomKey = key;
    if (!key) return;
    room = makeRoom();
    room.layers = {};
    for (const [id, , make] of ROOMS[key]) {
      const g = ctx.createGain(); g.gain.value = layerLevel(key, id); g.connect(room.out);
      make(makeRoom(g, room.shared)); room.layers[id] = g;
    }
    { const g = ctx.createGain(); g.gain.value = layerLevel(key, MINE) * MINE_GAIN; g.connect(room.out); room.layers[MINE] = g; playMine(makeRoom(g, room.shared), groupOf(key), g); }
    room.out.gain.setValueAtTime(0, t); room.out.gain.linearRampToValueAtTime(ROOM_GAIN[key] || 1, t + 1);
  }
  /** Start the room again from scratch (after you add or remove your own song). */
  const restart = () => { roomKey = "\u0000"; update(); };
  function start() {
    if (!pref.on) return;
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    setLevel(0.8); update();
  }
  // sound may only start from a tap or key press
  const kick = () => { if (pref.on && (!ctx || ctx.state !== "running")) start(); if (minePending) minePending(); };
  // on a phone a touch only counts once the finger lifts, so listen to every kind of first touch
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => addEventListener(ev, kick, true));
  // and try straight away: browsers allow it for an app added to the home screen, or a site you play sound on often
  const early = () => { if (pref.on) start(); };
  if (document.readyState === "complete") setTimeout(early, 0); else addEventListener("load", () => setTimeout(early, 0));
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (pref.on) ctx.resume(); });
  // softer while your music plays
  const watchMusic = () => { if (!window.ShelfMusic) return; window.ShelfMusic.listen((now) => { const d = !!(now && now.playing); if (d !== ducked) { ducked = d; setLevel(1.5); } }); };
  if (window.ShelfMusic) watchMusic(); else addEventListener("load", watchMusic);
  // the room dies down while a book is open, and comes back when you close it
  addEventListener("shelf:reading", (e) => { reading = !!e.detail; setLevel(reading ? 2.5 : 2); });

  function setOn(on) { pref.on = !!on; savePref(); if (on) start(); else { setLevel(0.6); setTimeout(() => { if (!pref.on) update(); }, 700); } paintBtn(); }
  const btn = document.getElementById("soundBtn");
  function paintBtn() {
    if (!btn) return;
    btn.hidden = false; // book and page sounds play in every look, so the panel is always there
    const has = !!ROOMS[look()];
    btn.classList.toggle("off", has ? !pref.on : !!pref.sfxMute);
    btn.setAttribute("aria-label", "Sound settings");
    btn.setAttribute("aria-expanded", !!panel);
    if (panel) renderPanel();
  }

  // ------------------------------------------------------------------ book and page sounds (played by app.js)
  const sfxLevel = () => (pref.sfxMute ? 0 : pref.sfx);
  const pushSfx = () => { if (window.ShelfSfx && window.ShelfSfx.setVolume) window.ShelfSfx.setVolume(sfxLevel()); };
  window.ShelfSfxLevel = sfxLevel;
  addEventListener("load", pushSfx);

  // ------------------------------------------------------------------ the sound panel under the speaker button
  let panel = null;
  const ICON_ON = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/></svg>`;
  const ICON_OFF = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const row = (id, name, muted, value, max, extra = "") =>
    `<div class="spRow${muted ? " muted" : ""}${extra}"><button type="button" class="spMute" data-mute="${id}" aria-pressed="${muted}" aria-label="${muted ? "Unmute" : "Mute"} ${esc(name)}">${muted ? ICON_OFF : ICON_ON}</button>`
    + `<label for="sp-${id}">${esc(name)}</label><input type="range" id="sp-${id}" data-vol="${id}" min="0" max="${max}" step="0.05" value="${value}" aria-label="${esc(name)} volume"></div>`;
  function renderPanel() {
    const key = look(), layers = ROOMS[key] || [];
    let h = "";
    if (layers.length) {
      h += `<div class="spHead"><span>Room sound</span><button type="button" class="spSwitch" id="sp-on" role="switch" aria-checked="${pref.on}"><i></i><span class="sr">Room sound</span></button></div>`;
      h += `<div class="spGroup${pref.on ? "" : " off"}">` + row("all", "All room sounds", false, pref.vol, 1, " master").replace(/<button[^>]*data-mute="all"[^]*?<\/button>/, `<span class="spIcon">${ICON_ON}</span>`);
      for (const [id, name] of layers) { const x = mixOf(key, id); h += row("l-" + id, name, x.m, x.v, 1.5); }
      const group = groupOf(key);
      if (!(group in mineMeta)) knowMine(group).then(() => panel && renderPanel());
      const mine = mineMeta[group];
      if (mine) {
        const x = mixOf(key, MINE);
        h += row("l-" + MINE, "Your music", x.m, x.v, 1.5);
        h += `<div class="spMine"><span title="${esc(mine.name)}">♪ ${esc(mine.name)}</span><button type="button" class="spLink" data-mine="pick">Change</button><button type="button" class="spLink" data-mine="remove">Remove</button></div>`;
      } else if (group in mineMeta) {
        h += `<div class="spMine"><button type="button" class="spLink spAdd" data-mine="pick">＋ Add your own music</button></div>`;
      }
      h += `<p class="spNote">${group === "winx" ? "One song for all the Winx rooms. " : ""}Your song stays on this device only.</p>`;
      h += `</div><hr>`;
    }
    h += row("sfx", "Books and pages", !!pref.sfxMute, pref.sfx, 2);
    panel.innerHTML = h;
  }
  function onPanel(e) {
    const t = e.target, key = look();
    const sw = t.closest("#sp-on");
    if (sw && e.type === "click") { setOn(!pref.on); return; }
    const mb = t.closest("[data-mine]");
    if (mb && e.type === "click") {
      const group = groupOf(key);
      if (mb.dataset.mine === "remove") { delMine(group).then(() => { mineMeta[group] = null; restart(); renderPanel(); }); return; }
      const inp = document.createElement("input"); inp.type = "file"; inp.accept = "audio/*,.mp3,.m4a,.wav,.ogg,.aac";
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        setMine(group, f).then(() => { mineMeta[group] = { name: f.name }; setLayer(key, MINE, { m: false }); if (pref.on) { start(); restart(); } renderPanel(); },
          () => { mb.textContent = "Could not save that file"; });
      };
      inp.click(); return;
    }
    const m = t.closest("[data-mute]");
    if (m && e.type === "click") {
      const id = m.dataset.mute;
      if (id === "sfx") { pref.sfxMute = !pref.sfxMute; savePref(); pushSfx(); if (!pref.sfxMute && window.ShelfSfx) window.ShelfSfx.slide(); }
      else if (id.startsWith("l-")) setLayer(key, id.slice(2), { m: !mixOf(key, id.slice(2)).m });
      renderPanel(); paintBtn(); return;
    }
    const v = t.dataset && t.dataset.vol;
    if (v && e.type === "input") {
      const val = +t.value;
      if (v === "all") { pref.vol = val; savePref(); if (pref.on) start(); setLevel(0.2); }
      else if (v === "sfx") { pref.sfx = val; if (pref.sfxMute) { pref.sfxMute = false; t.closest(".spRow").classList.remove("muted"); } savePref(); pushSfx(); }
      else if (v.startsWith("l-")) { const id = v.slice(2); setLayer(key, id, { v: val, m: false }); t.closest(".spRow").classList.remove("muted"); }
    }
    if (v === "sfx" && e.type === "change" && window.ShelfSfx) window.ShelfSfx.slide(); // let you hear the new level
  }
  function place() {
    if (!panel || !btn) return;
    const r = btn.getBoundingClientRect();
    panel.style.top = `${Math.round(r.bottom + 8)}px`;
    const w = panel.offsetWidth;
    panel.style.left = `${Math.max(12, Math.min(Math.round(r.right + 6 - w), innerWidth - w - 12))}px`;
  }
  const outside = (e) => { if (panel && !panel.contains(e.target) && !btn.contains(e.target)) closePanel(); };
  const onKey = (e) => { if (e.key === "Escape") { closePanel(); btn.focus(); } };
  function openPanel() {
    panel = document.createElement("div");
    panel.className = "soundPanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Sound");
    for (const ev of ["click", "input", "change"]) panel.addEventListener(ev, onPanel);
    renderPanel(); document.body.append(panel); place();
    requestAnimationFrame(() => panel && panel.classList.add("open"));
    addEventListener("pointerdown", outside, true); addEventListener("keydown", onKey); addEventListener("resize", place);
    paintBtn();
  }
  function closePanel() {
    if (!panel) return;
    const p = panel; panel = null; p.classList.remove("open"); setTimeout(() => p.remove(), 180);
    removeEventListener("pointerdown", outside, true); removeEventListener("keydown", onKey); removeEventListener("resize", place);
    paintBtn();
  }
  if (btn) btn.onclick = () => (panel ? closePanel() : openPanel());
  addEventListener("shelf:look", () => panel && renderPanel());

  /** The "Room sound" box in Customize. */
  function controls() {
    const el = document.createElement("div");
    el.className = "group";
    el.innerHTML = `<h3 class="label">Room sound</h3><p class="hint">Each look has its own quiet background sound: the fire in the cabin, rain in the study, crickets in the forest. It gets softer while your music plays.</p>
      <label class="check"><input type="checkbox" id="amb-on" ${pref.on ? "checked" : ""}> Play room sound</label>
      <label class="field"><span class="hint">Volume</span><input type="range" id="amb-vol" min="0" max="1" step="0.05" value="${pref.vol}"></label>`;
    el.querySelector("#amb-on").onchange = (e) => setOn(e.target.checked);
    el.querySelector("#amb-vol").oninput = (e) => { pref.vol = +e.target.value; savePref(); if (pref.on) start(); setLevel(0.3); };
    return el;
  }

  window.ShelfAmbience = { update, controls, rooms: Object.keys(ROOMS), get state() { return { room: roomKey, running: !!ctx && ctx.state === "running", ctx, master }; } };
  update();
})();
