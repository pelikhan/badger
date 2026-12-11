// Badger: four apps, one badge. Shared deck CSS, the slide kit, band headers, tours, themes, skins and sound.
// Each slide lives in deck/<id>.js (CracktroDeck.slide) and is loaded by index.html before this file, in slide order.
// Edit a slide's file and its slides.md section together; keep stable ids.
(() => {
  const TITLE = "Badger: four apps, one badge";
  const REPO = "pelikhan/badger";
  const css = `
    .bg-stub { display: grid; align-content: center; gap: 36px; padding: 140px 160px 180px; color: #e6edf3;
      font: 400 40px/1.4 var(--sans); }
    .bg-stub .kicker { color: var(--bg-accent, #8b949e); font-size: 30px; }
    .bg-stub h2 { margin: 0; max-width: 1500px; font: 700 96px/1.08 var(--display); color: #f0f6fc; text-wrap: balance; }
    .bg-stub-body { display: flex; align-items: center; gap: 28px; max-width: 1400px; padding: 36px 44px;
      border: 2px dashed #30363d; border-radius: 20px; background: #0d1117b3; color: #8b949e; font: 500 32px/1.4 var(--mono); }
    .bg-stub-body i { flex: none; width: 24px; height: 24px; background: var(--bg-accent, #8b949e); opacity: .7; }
    .bg-lcd { position: relative; display: block; background: #04110a; border-radius: 6px; overflow: hidden;
      box-shadow: inset 0 0 0 2px #0a2414, 0 0 60px #0fbf3e22; }
    .bg-lcd canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
    .bg-lcd::after { content: ""; position: absolute; inset: 0; pointer-events: none;
      background-image: linear-gradient(90deg, #00000059 1px, transparent 1px), linear-gradient(#00000059 1px, transparent 1px);
      background-size: var(--px, 4px) var(--px, 4px); }
    .bg-tag { display: inline-block; padding: 6px 14px; border: 1px solid #8b949e66; border-radius: 6px; color: #8b949e;
      font: 600 30px/1 var(--mono); letter-spacing: .06em; white-space: nowrap; }
  `;
  // ---------- sound: Badger chiptune, 118 bpm C mixolydian (M to mute; starts muted) ----------
  // Band music is played on each slide change after the whoosh; tone, bell and pad follow the band's prog shift.
  // Leads are square-wave plucks (tone type "square"); a skin's sound.wave overrides them for a softer room.
  const BEAT = 60 / 118;
  const E8 = BEAT / 2;
  const S16 = BEAT / 4;
  const pluck = (note, every = S16, vol = 0.035, extra = {}) =>
    [{ voice: "tone", type: "square", note, every, dur: 0.11, vol, cutoff: 2600, detune: 4, ...extra }];
  const SOUNDS = {
    // One screen pixel lighting up: a short square blip.
    blip: { events: [{ voice: "osc", type: "square", note: 84, dur: 0.06, vol: 0.03 }], gap: 0.05 },
    // A firefly / shockwave pulse: a soft bell with a falling triangle sweep.
    pulse: { events: [{ voice: "bell", note: 81, dur: 0.8, vol: 0.04 }, { voice: "osc", type: "triangle", hz: 660, to: 330, dur: 0.35, vol: 0.025 }], gap: 0.12 },
    // A go / pass moment: a rising two-note square chirp.
    ok: [{ voice: "tone", type: "square", note: [72, 79], every: 0.08, dur: 0.12, vol: 0.04, cutoff: 3000 }],
    // A hold / check-by-hand moment: a low, neutral two-note figure (not an error buzz).
    hold: [{ voice: "tone", type: "triangle", note: [67, 62], every: 0.14, dur: 0.18, vol: 0.04, cutoff: 1400 }],
    // The badge booting: a quick mixolydian run ending on a bell.
    boot: [...pluck([60, 64, 67, 70, 72], 0.07, 0.03), { voice: "bell", note: 84, at: 0.4, vol: 0.05 }],
  };
  const sound = window.CracktroDeck.synth({
    muted: true,
    music: {
      // Bookend A: the badge boots (C7 arpeggio, bell on top).
      title: [
        ...pluck([60, 64, 67, 70, 72, 76], S16, 0.032),
        { voice: "bell", note: 84, at: 6 * S16, vol: 0.045 },
        { voice: "pad", note: [48, 55, 64, 70], dur: 2.6, vol: 0.025, cutoff: 1400 },
      ],
      // Playful: bouncing square plucks over a quiet C7 pad.
      product: [
        ...pluck([72, 70, 67, 64, 67, 70, 72, 74], S16, 0.03),
        { voice: "pad", note: [48, 55, 58, 64], dur: 2.2, vol: 0.02, cutoff: 1200 },
      ],
      // A breath: an open Fmaj9 pad and two sparse bells.
      inspiration: [
        { voice: "pad", note: [53, 60, 64, 67, 69], dur: 3.4, vol: 0.026, cutoff: 1100 },
        { voice: "bell", note: [76, 81], every: BEAT * 2, vol: 0.03 },
      ],
      // Steadier: a low square eighth-note pulse with a bell motif on the beat.
      automation: [
        ...pluck([48, 48, 55, 48, 58, 48, 55, 60], E8, 0.028, { cutoff: 900, dur: 0.14 }),
        { voice: "bell", note: [67, 70, 72], every: BEAT, at: E8, vol: 0.03 },
      ],
      // Bookend B: the boot run returns, a full octave higher at the top, resolving on a wide pad.
      finale: [
        ...pluck([60, 64, 67, 70, 72, 76, 79, 84], S16, 0.032),
        { voice: "bell", note: [84, 88], every: 0.12, at: 8 * S16, vol: 0.045 },
        { voice: "pad", note: [48, 55, 64, 70, 72], dur: 3.2, vol: 0.028, cutoff: 1500 },
      ],
    },
    sounds: SOUNDS,
  });

  // ---------- band themes ----------
  // One accent hue per band: green for the brand bookends, teal (Badger's LCD accent) for the apps, blue for the
  // shipping machinery. Small square grids echo the badge's 160x120 pixels; the breath slide uses calm, wide dots.
  // Keep body text #e6edf3 at 7:1 and muted #8b949e at 4:1 against base plus every pal colour.
  const GREEN = ["#5fed83", "#0fbf3e", "#bfffd1", "#08872b"];
  const TEAL = ["#56d4dd", "#1fa5b0", "#c8f0f0", "#0e6b73"];
  const BLUE = ["#79c0ff", "#4493f8", "#cae8ff", "#0d419d"];
  const THEME = {
    title: {
      base: [9, 14, 12],
      pal: ["#072d17", "#072213", "#042613", "#082b1b"],
      grid: [140, 242, 166, 0.03, 0.075],
      pattern: "grid", ang: 0, cell: 24,
      accent: GREEN,
      music: "title",
      prog: [0],
    },
    product: {
      base: [8, 14, 16],
      pal: ["#072b30", "#082227", "#05262a", "#092b2f"],
      grid: [170, 221, 221, 0.03, 0.075],
      pattern: "grid", ang: 0, cell: 24,
      accent: TEAL,
      music: "product",
      prog: [0, 5, 2, 7, 10, 12],
    },
    inspiration: {
      base: [9, 14, 12],
      pal: ["#092d1c", "#072416", "#09291a", "#09281d"],
      grid: [140, 242, 166, 0.025, 0.05],
      pattern: "dots", ang: 0, cell: 44, drift: 0.5,
      accent: GREEN,
      music: "inspiration",
      prog: [0],
    },
    automation: {
      base: [9, 13, 24],
      pal: ["#092353", "#081b3e", "#0c2148", "#091836"],
      grid: [121, 192, 255, 0.03, 0.08],
      pattern: "grid", ang: 0, cell: 32,
      accent: BLUE,
      music: "automation",
      prog: [0, 0, 5, 5, 7, 0],
    },
    finale: {
      base: [9, 14, 12],
      pal: ["#072d17", "#072213", "#042613", "#082b1b"],
      grid: [140, 242, 166, 0.03, 0.075],
      pattern: "grid", ang: 0, cell: 24,
      accent: GREEN,
      music: "finale",
      prog: [0],
    },
  };

  // ---------- skins ----------
  // Data-only looks: T / Shift+T cycle them, ?skin=<name> picks one (theme.md). universe is the default.
  // universe follows the GitHub Universe 2026 site: a flat pale grey-green canvas with hairline panel rules, Universe
  // green (#08872b, darkened to #077726 for 4.5:1 text), and expanded Mona Sans for display type (brand.md reserves
  // other widths for events such as Universe). Forced light, so slide colours are mirrored by the runtime.
  const SKINS = {
    universe: {
      title: "Universe",
      summary: "GitHub Universe 2026: pale canvas, hairline grid, Universe green and expanded Mona Sans",
      scheme: "light",
      light: {
        base: [232, 236, 234], pattern: "grid", ang: 0, cell: 96, grid: [31, 35, 40, 0.05, 0.1],
        glow: 0, drift: 0,
      },
      tokens: { "--ui-accent": "#077726", "--ui-bg": "#f2f5f3e6", "--ui-line": "#c3cbc6" },
      loader: { "--ld-bg": "#e8ecea", "--ld-fg": "#1f2328", "--ld-muted": "#59636e", "--ld-accent": "#077726", "--ld-track": "#1f232826" },
      type: {
        display: '"Mona Sans Expanded", "Mona Sans", -apple-system, "Segoe UI", sans-serif',
        faces: [{ family: "Mona Sans Expanded", src: 'url("fonts/MonaSansVF.woff2") format("woff2")', weight: "200 900", stretch: "125%", display: "block" }],
      },
      sound: { echo: 0.5, volume: 0.7 },
    },
    badger: {
      title: "Badger",
      summary: "badge-pixel grids, teal LCD glow and a quiet chiptune",
      dark: { glow: 0.85, drift: 0.6 },
      tokens: { "--ui-accent": "#aadddd" },
      lightTokens: { "--ui-accent": "#0e6b73" },
      sound: { echo: 0.7, volume: 0.7 },
    },
    studio: {
      title: "Studio",
      summary: "plain charcoal with no pattern, glow or background music",
      dark: {
        base: [13, 17, 23], pattern: "none", glow: 0, drift: 0,
        accent: ["#79c0ff", "#4493f8", "#cae8ff", "#0d419d"],
      },
      tokens: { "--ui-accent": "#79c0ff" },
      sound: { music: false, echo: 0, volume: 0.7 },
    },
  };


  // ---------- band headers ----------
  // group -> [visible header title, subtitle, pinned header id]. title, inspiration and finale are header-less solo rows.
  const BANDS = {
    product: ["Four tiny apps", "What can a 160x120 badge do with no network?", "four-tiny-apps"],
    automation: ["Ship it safely", "How one maintainer and an agent keep four apps safe to ship", "ship-it-safely"],
  };
  const SOLO = { title: "Title", inspiration: "Inspiration", finale: "Finale" };

  // ---------- tours ----------
  // short lists content slide ids only (no band headers); full covers everything, solo rows included explicitly.
  const TOURS = {
    short: {
      title: "Short tour",
      summary: "The badge, one app in action, the breath, and how every push and deploy stays safe",
      slides: ["title", "four-offline-apps", "microcode", "inspiration", "tests-ci", "safe-deploy", "finale"],
    },
    full: {
      title: "Full tour",
      summary: "Every slide: four tiny apps, then how they ship safely",
      bands: ["title", "product", "inspiration", "automation", "finale"],
    },
  };

  // ---------- slide kit ----------
  // Merged into the services every deck/<id>.js build() receives. Keep it to small shared parts, never whole slides.
  // The four apps, as named in README.md ## Apps and badge/apps/<dir>/.
  const APPS = [
    { id: "factory-mindset", dir: "factory_mindset", name: "Factory Mindset" },
    { id: "microcode", dir: "microcode", name: "MicroCode" },
    { id: "quantum-diffusion", dir: "quantum_diffusion", name: "Quantum Diffusion" },
    { id: "tiny-inference", dir: "tiny_inference", name: "Tiny Inference" },
  ];
  // A 3x5 pixel font for badge-screen text (uppercase, digits and a little punctuation): five 3-pixel rows per glyph.
  const GLYPHS = {
    A: ".#. #.# ### #.# #.#", B: "##. #.# ##. #.# ##.", C: ".## #.. #.. #.. .##", D: "##. #.# #.# #.# ##.",
    E: "### #.. ##. #.. ###", F: "### #.. ##. #.. #..", G: ".## #.. #.# #.# .##", H: "#.# #.# ### #.# #.#",
    I: "### .#. .#. .#. ###", J: "..# ..# ..# #.# .#.", K: "#.# #.# ##. #.# #.#", L: "#.. #.. #.. #.. ###",
    M: "#.# ### ### #.# #.#", N: "##. #.# #.# #.# #.#", O: ".#. #.# #.# #.# .#.", P: "##. #.# ##. #.. #..",
    Q: ".#. #.# #.# ##. .##", R: "##. #.# ##. #.# #.#", S: ".## #.. .#. ..# ##.", T: "### .#. .#. .#. .#.",
    U: "#.# #.# #.# #.# ###", V: "#.# #.# #.# #.# .#.", W: "#.# #.# ### ### #.#", X: "#.# #.# .#. #.# #.#",
    Y: "#.# #.# .#. .#. .#.", Z: "### ..# .#. #.. ###", "0": "### #.# #.# #.# ###", "1": ".#. ##. .#. .#. ###",
    "2": "##. ..# .#. #.. ###", "3": "##. ..# .#. ..# ##.", "4": "#.# #.# ### ..# ..#", "5": "### #.. ##. ..# ##.",
    "6": ".## #.. ### #.# ###", "7": "### ..# .#. .#. .#.", "8": "### #.# ### #.# ###", "9": "### #.# ### ..# ##.",
    ".": "... ... ... ... .#.", ":": "... .#. ... .#. ...", "-": "... ... ### ... ...", ">": "#.. .#. ..# .#. #..",
    "/": "..# ..# .#. #.. #..", "!": ".#. .#. .#. ... .#.", ",": "... ... ... .#. #..",
  };
  const glyph = c => (GLYPHS[c] || "").replace(/ /g, "");
  const kit = ({ h }) => {
    // A badge screen: a w x h canvas (default 160x120) scaled by `scale` with a pixel grid; draw on it from tick.
    const lcd = ({ w = 160, h: ht = 120, scale = 4, label = "Badge screen" } = {}) => {
      const canvas = h("canvas", { width: w, height: ht, "aria-hidden": "true" });
      const el = h("div", { class: "bg-lcd", role: "img", "aria-label": label,
        style: { width: `${w * scale}px`, height: `${ht * scale}px`, "--px": `${scale}px` } }, canvas);
      const ctx = canvas.getContext("2d");
      const rect = (x, y, rw, rh, col) => { ctx.fillStyle = col; ctx.fillRect(x | 0, y | 0, rw | 0, rh | 0); };
      const measure = (str, size = 1) => Math.max(0, String(str).length * 4 * size - size);
      const text = (str, x, y, col, size = 1) => {
        ctx.fillStyle = col;
        [...String(str).toUpperCase()].forEach((c, i) => {
          const g = glyph(c);
          for (let p = 0; p < 15; p++) if (g[p] === "#") ctx.fillRect((x + i * 4 * size + (p % 3) * size) | 0, (y + ((p / 3) | 0) * size) | 0, size, size);
        });
      };
      const center = (str, y, col, size = 1) => text(str, ((w - measure(str, size)) / 2) | 0, y, col, size);
      const cls = col => rect(0, 0, w, ht, col);
      return { el, canvas, ctx, w, h: ht, rect, text, center, measure, cls };
    };
    // Labels synthetic parts of a slide.
    const illustrative = (text = "ILLUSTRATIVE") => h("span", { class: "bg-tag" }, text);
    // Placeholder body for a slide its producer has not built yet; the deck still walks end to end.
    const stub = ({ id, group, heading, kicker, notes }) => ({
      id, group,
      notes: notes || `What: ${heading}.\nWhy: Placeholder until this slide is produced.\nWhen: Skip past it in rehearsal.`,
      el: h("section", { class: "slide bg-stub" },
        h("div", { class: "kicker" }, kicker || REPO),
        h("h2", {}, heading),
        h("div", { class: "bg-stub-body" }, h("i", { "aria-hidden": "true" }), "Coming soon: this slide is being built.")),
    });
    return { TITLE, REPO, APPS, THEME, GREEN, TEAL, BLUE, BANDS, TOURS, SOUNDS, lcd, illustrative, stub };
  };
  window.CracktroDeck.create({
    scheme: "auto",
    width: 1920,
    height: 1080,
    css,
    kit,
    themes: THEME,
    sound,
    skins: SKINS,
    skin: "universe",
    bands: BANDS,
    solo: SOLO,
    tours: TOURS,
    last: "finale",
    type: {
      sans: '"Mona Sans", -apple-system, "Segoe UI", sans-serif',
      mono: '"Monaspace Neon", ui-monospace, Menlo, monospace',
      faces: [
        { family: "Mona Sans", src: 'url("fonts/MonaSansVF.woff2") format("woff2")', weight: "200 900", stretch: "100% 125%", display: "block" },
        { family: "Monaspace Neon", src: 'url("fonts/MonaspaceNeonVF.woff") format("woff")', weight: "200 800", display: "block" },
      ],
    },
    captions: window.CracktroCaptions,
    voice: window.CracktroVoice,
  });
})();
