// Minimal authoring skeleton: edit this file and the matching sections of the canonical slide list together.
// Rerunning scaffold.mjs updates engine files but preserves this talk, even without --minimal.
(() => {
  const TITLE = "badger";
  const css = `
    .minimal { display: grid; align-content: center; gap: 36px; padding: 140px; color: #f0f6fc;
      font: 400 40px/1.4 var(--sans); }
    .minimal h1, .minimal h2 { margin: 0; font: 700 100px/1.1 var(--display); }
    .minimal p { margin: 0; max-width: 1400px; color: #c9d1d9; }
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
  // Data-only looks: T / Shift+T cycle them, ?skin=<name> picks one (theme.md). badger is the default.
  const SKINS = {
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

  window.CracktroDeck.create({
  scheme: "auto",
    width: 1920,
    height: 1080,
    css,
    // intro and story alias the placeholder slides' groups until the story's bands land.
    themes: { ...THEME, intro: THEME.title, story: THEME.product },
    sound,
    skins: SKINS,
    skin: "badger",
    // The runtime inserts this header before the first slide in the story band.
    bands: { story: ["Your story", "Replace this band with your first chapter", "your-story"] },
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
    slides: ({ h }) => [
      {
        id: "title",
        group: "intro",
        notes: "What: The title of this talk.\nWhy: Give the audience a clear starting point.\nWhen: Open your presentation here.",
        el: h("section", { class: "slide minimal" }, h("h1", {}, TITLE), h("p", {}, "Your audience. Your story.")),
      },
      {
        id: "first-idea",
        group: "story",
        notes: "What: Your first idea.\nWhy: Every slide should make one useful point.\nWhen: Replace this placeholder with your own content.",
        el: h("section", { class: "slide minimal" }, h("h2", {}, "One clear idea"), h("p", {}, "Replace this with the first point you want your audience to remember.")),
      },
      {
        id: "next-step",
        group: "finale",
        notes: "What: The audience's next step.\nWhy: End with a concrete action.\nWhen: Close the talk with your invitation.",
        el: h("section", { class: "slide minimal" }, h("h2", {}, "What happens next?"), h("p", {}, "Give your audience one action to take.")),
      },
    ],
  });
})();
