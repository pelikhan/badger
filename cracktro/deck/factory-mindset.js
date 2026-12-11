// A PR story told in 15 scenes: a flip-book strip of the app's fifteen scenes with a playhead over an enlarged
// 320x240 badge screen. Scenes, colours, reveal delays and timings are recreated from
// badge/apps/factory_mindset/factory_slides.py and factory_player.py; the badge buttons on the slide drive the same
// player logic (LEFT/RIGHT wrap, SELECT pauses).
window.CracktroDeck.slide({
  id: "factory-mindset",
  css: `
    .fmx-head { position: absolute; left: 110px; top: 80px; width: 840px; display: grid; gap: 22px; }
    .fmx-head .kicker { color: #8fe3ea; font-size: 30px; }
    .fmx-head h2 { margin: 0; font: 760 76px/1.04 var(--display); color: #f0f6fc; text-wrap: balance; }
    .fmx-lede { position: absolute; left: 110px; top: 330px; width: 820px; min-height: 150px; margin: 0;
      color: #c9d1d9; font: 500 36px/1.32 var(--sans); text-wrap: pretty; }
    .fmx-lede em { font-style: normal; color: #56d4dd; }
    .fmx-pad { position: absolute; left: 110px; top: 520px; display: flex; gap: 22px; align-items: flex-end; }
    .fmx-key { pointer-events: auto; display: grid; justify-items: center; gap: 10px; min-width: 170px; padding: 18px 22px 16px;
      border: 2px solid #2a4d52; border-radius: 22px; background: #0b1c1f; color: #c9d1d9; cursor: pointer;
      font: 600 30px/1 var(--mono); letter-spacing: .06em; box-shadow: inset 0 -6px 0 #06120f;
      transition: background .18s, border-color .18s, transform .18s, color .18s; }
    .fmx-key svg { width: 34px; height: 34px; fill: currentColor; }
    .fmx-key:hover, .fmx-key:focus-visible { border-color: #56d4dd; color: #f0f6fc; outline: none; }
    .fmx-key.fmx-hit { background: #0e6b73; border-color: #56d4dd; color: #f0f6fc; transform: translateY(4px); box-shadow: none; }
    .fmx-key[aria-pressed="true"] { border-color: #56d4dd; color: #56d4dd; border-style: dashed; }
    .fmx-hint { position: absolute; left: 110px; top: 640px; margin: 0; color: #8b949e; font: 500 30px/1.2 var(--mono); }
    .fmx-screen { position: absolute; left: 1010px; top: 80px; padding: 0; border-radius: 10px;
      box-shadow: 0 0 0 2px #1b3d42, 0 30px 90px #000a; }
    .fmx-flag { position: absolute; left: 1030px; top: 618px; width: 760px; box-sizing: border-box; padding: 8px 14px;
      border: 2px dashed #8b949e; border-radius: 8px; background: #0d1117e6; color: #c9d1d9;
      font: 500 30px/1.25 var(--mono); opacity: 0; transition: opacity .25s; }
    .fmx-flag.fmx-on { opacity: 1; }
    .fmx-mode { position: absolute; right: 126px; top: 96px; padding: 6px 12px; border-radius: 6px; background: #0d1117d9;
      color: #56d4dd; font: 600 30px/1 var(--mono); letter-spacing: .08em; opacity: 0; transition: opacity .2s; }
    .fmx-mode.fmx-on { opacity: 1; }
    .fmx-strip { position: absolute; left: 110px; top: 742px; width: 1700px; display: flex; gap: 10px; }
    .fmx-thumb { pointer-events: auto; position: relative; flex: none; width: 104px; padding: 0; border: 0; background: none;
      cursor: pointer; display: grid; gap: 6px; justify-items: center; color: #8b949e; font: 600 30px/1 var(--mono);
      opacity: .55; transition: opacity .2s, transform .2s, color .2s; }
    .fmx-thumb canvas { display: block; width: 104px; height: 78px; border-radius: 6px; box-shadow: 0 0 0 2px #1b3d42; }
    .fmx-thumb.fmx-seen { opacity: .9; }
    .fmx-thumb.fmx-now { opacity: 1; color: #56d4dd; transform: translateY(-6px); }
    .fmx-thumb.fmx-now canvas { box-shadow: 0 0 0 3px #56d4dd; }
    .fmx-thumb.fmx-quote canvas { outline: 2px dashed #8b949e; outline-offset: 3px; }
    .fmx-thumb:focus-visible { outline: none; opacity: 1; }
    .fmx-thumb:focus-visible canvas { box-shadow: 0 0 0 3px #f0f6fc; }
    .fmx-brace { position: absolute; top: 708px; height: 24px; box-sizing: border-box; border: 2px solid #56d4dd; border-bottom: 0;
      border-radius: 8px 8px 0 0; opacity: 0; transition: opacity .3s; }
    .fmx-brace span { position: absolute; left: 50%; top: -34px; transform: translateX(-50%); white-space: nowrap;
      color: #56d4dd; font: 600 30px/1 var(--mono); letter-spacing: .04em; }
    .fmx-brace.fmx-on { opacity: 1; }
    .fmx-time { position: absolute; left: 110px; top: 880px; width: 1700px; height: 18px; display: flex; gap: 2px; }
    .fmx-seg { position: relative; height: 100%; border-radius: 3px; background: #16343a; overflow: hidden; }
    .fmx-seg i { position: absolute; inset: 0 auto 0 0; width: 0; background: #1fa5b0; }
    .fmx-head-line { position: absolute; top: 868px; width: 4px; height: 42px; margin-left: -2px; border-radius: 2px;
      background: #f0f6fc; box-shadow: 0 0 12px #56d4dd; }
    .fmx-axis { position: absolute; left: 110px; top: 916px; width: 1700px; display: flex; justify-content: space-between;
      color: #8b949e; font: 500 30px/1.2 var(--mono); }
    .fmx-axis b { color: #c9d1d9; font-weight: 600; }
    .fmx-src { position: absolute; left: 110px; top: 984px; display: flex; gap: 18px; align-items: center;
      color: #8b949e; font: 500 30px/1.2 var(--mono); }
    @media (prefers-reduced-motion: reduce) {
      .fmx-key, .fmx-thumb, .fmx-flag, .fmx-mode, .fmx-brace { transition: none; }
    }
  `,
  build: ({ h, s, lcd, illustrative, font, sound }) => {
    const reduced = () => window.CracktroDeck.reducedMotion();
    // ---- recreated from factory_slides.py (positions in 320x240 screen pixels) ----
    const BG = [13, 20, 16], INK = [238, 245, 239], GREEN = [102, 224, 137], PURPLE = [181, 152, 255];
    const BLUE = [110, 182, 255], PINK = [255, 128, 181], MUTED = [158, 175, 165];
    const SCENES = [
      { name: "My laptop died", lines: [["The Factory Mindset", 18, 16, 14, MUTED, 0], ["My laptop died.", 18, 66, 40, INK, 150],
        ["Programming", 18, 127, 39, GREEN, 1050], ["changed.", 18, 174, 39, GREEN, 1250]] },
      { name: "Summer 2025, traveling", lines: [["SUMMER 2025.", 18, 43, 32, INK, 100], ["TRAVELING.", 18, 94, 32, INK, 750],
        ["NO DEVELOPMENT", 33, 166, 20, GREEN, 1500], ["MACHINE.", 33, 190, 20, GREEN, 1500]],
        boxes: [[18, 155, 284, 65, GREEN, 1500]] },
      { name: "A phone", lines: [["A phone", 38, 148, 42, INK, 350]], boxes: [[18, 25, 284, 190, GREEN, 100]], symbol: "phone" },
      { name: "A cloud agent session", lines: [["A cloud", 38, 123, 35, INK, 350], ["agent session", 38, 166, 35, INK, 850]],
        boxes: [[18, 25, 284, 190, PURPLE, 100]], symbol: "agent" },
      { name: "A pull request", lines: [["A pull", 38, 123, 35, INK, 350], ["request", 38, 166, 35, INK, 850]],
        boxes: [[18, 25, 284, 190, BLUE, 100]], symbol: "pull" },
      { name: "How far can you go with this?", lines: [["HOW FAR", 18, 37, 43, GREEN, 100], ["CAN YOU GO", 18, 96, 42, INK, 650],
        ["WITH THIS?", 18, 155, 42, INK, 1200]] },
      { name: "Fast forward 1.5 years", lines: [["Fast forward", 18, 36, 39, INK, 100], ["1.5 years.", 18, 93, 44, GREEN, 650],
        ["The AW factory.", 18, 164, 32, INK, 1200]] },
      { name: "gh-aw pull requests and issues", quote: true, lines: [["~23k+", 32, 35, 44, MUTED, 100], ["PULL REQUESTS", 170, 45, 14, MUTED, 450],
        ["github/gh-aw", 170, 67, 14, MUTED, 450], ["700+", 32, 139, 49, GREEN, 1050], ["CUSTOMER", 174, 144, 15, GREEN, 1400],
        ["ISSUES MERGED", 174, 167, 15, GREEN, 1400]], boxes: [[18, 25, 284, 85, MUTED, 100], [18, 130, 284, 85, GREEN, 1050]] },
      { name: "gh-aw merge time and PR size", quote: true, lines: [["6h", 32, 35, 49, PURPLE, 100], ["TIME TO", 174, 45, 16, PURPLE, 450],
        ["MERGE", 174, 68, 16, PURPLE, 450], ["100", 32, 140, 49, PINK, 1050], ["LoC", 174, 143, 24, PINK, 1400],
        ["SMALL", 174, 176, 14, PINK, 1400]], boxes: [[18, 25, 284, 85, PURPLE, 100], [18, 130, 284, 85, PINK, 1050]] },
      { name: "gh-aw human and AW split", quote: true, lines: [["50% started", 18, 36, 39, BLUE, 100], ["by humans.", 18, 87, 32, INK, 450],
        ["50% AW.", 18, 155, 47, PURPLE, 1050]] },
      { name: "Stop translating intent", lines: [["Stop manually", 18, 32, 39, INK, 100], ["translating intent", 18, 94, 35, INK, 650],
        ["into code.", 18, 156, 41, INK, 1200]] },
      { name: "Engineer trusted processes", lines: [["Engineer processes", 18, 33, 34, GREEN, 100], ["that create", 18, 94, 39, GREEN, 650],
        ["trusted features.", 18, 156, 35, GREEN, 1200]] },
      { name: "Markdown, Actions, sandboxed agents", lines: [["Markdown", 31, 24, 27, INK, 100], ["INTENT + GUARDRAILS", 31, 57, 12, BLUE, 100],
        ["GitHub Actions", 31, 97, 27, INK, 900], ["RUN THE WORKFLOW", 31, 130, 12, PURPLE, 900],
        ["Agents in a sandbox", 31, 170, 25, INK, 1700], ["CONTROLLED ENVIRONMENT", 31, 203, 12, GREEN, 1700]],
        boxes: [[18, 17, 284, 58, BLUE, 100], [18, 90, 284, 58, PURPLE, 900], [18, 163, 284, 58, GREEN, 1700]], symbol: "workflow" },
      { name: "Build a human-agent process", lines: [["The Factory", 18, 24, 40, INK, 100], ["Mindset.", 18, 74, 43, GREEN, 550],
        ["Build a human-agent", 18, 141, 25, INK, 1000], ["process that works", 18, 171, 25, INK, 1200], ["for you.", 18, 201, 25, INK, 1400]] },
      { name: "Talk advertisement", lines: [["The Factory", 18, 18, 39, INK, 100], ["Mindset", 18, 63, 39, GREEN, 350],
        ["WED OCT 28, 2026", 18, 120, 18, MUTED, 700], ["12:50-1:20 PM PDT", 18, 151, 30, GREEN, 1200],
        ["MAIN STAGE", 18, 194, 14, BLUE, 1700], ["FESTIVAL PAVILION", 18, 214, 14, BLUE, 1700]] },
    ];
    // ---- recreated from factory_player.py ----
    const DUR = [5400, 5400, 4600, 5200, 4600, 6000, 4800, 6500, 6000, 5200, 5600, 6000, 7200, 6000, 8000];
    const TRANS = 420, REVEAL = 480, N = SCENES.length;
    const SEG = DUR.map(d => d + TRANS);
    const START = SEG.map((_, i) => SEG.slice(0, i).reduce((a, b) => a + b, 0));
    const LOOP = START[N - 1] + SEG[N - 1];
    const sceneAt = u => { let i = N - 1; while (i > 0 && START[i] > u) i--; return i; };
    const words = sc => sc.lines.map(l => l[0]).join(" ");

    // ---- scene renderer: the app's draw_slide/draw_symbol on a 2D canvas in 320x240 units ----
    const SANS = font("sans");
    const mix = (rgb, a) => `rgb(${rgb.map((c, k) => Math.round(BG[k] + (c - BG[k]) * a)).join(",")})`;
    const rev = (e, d) => Math.min(1, Math.max(0, (e - d) / REVEAL));
    const fitCache = new Map();
    const fit = (ctx, text, x, size) => {
      const key = `${text}|${size}`;
      if (!fitCache.has(key)) {
        ctx.font = `500 ${size}px ${SANS}`;
        const w = ctx.measureText(text).width, avail = 302 - x;
        fitCache.set(key, Math.min(size, size * avail / Math.max(1, w)));
      }
      return fitCache.get(key);
    };
    const drawScene = (ctx, i, e, off) => {
      const sc = SCENES[i];
      const box = (x, y, w, hh, rgb, a, r = 12) => {
        ctx.strokeStyle = mix(rgb, a); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(x + off, y, w, hh, r); ctx.stroke();
      };
      const ln = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1 + off, y1); ctx.lineTo(x2 + off, y2); ctx.stroke(); };
      const ring = (x, y) => { ctx.beginPath(); ctx.arc(x + off, y, 4, 0, Math.PI * 2); ctx.stroke(); };
      ctx.lineCap = "round";
      (sc.boxes || []).forEach(([x, y, w, hh, rgb, d]) => { const a = rev(e, d); if (a > 0) box(x, y, w, hh, rgb, a); });
      const a = rev(e, 100);
      if (sc.symbol && a > 0) {
        ctx.lineWidth = 2;
        if (sc.symbol === "phone") { box(40, 50, 29, 49, GREEN, a, 4); ln(51, 57, 58, 57); ring(54, 91); }
        else if (sc.symbol === "agent") { box(39, 61, 43, 33, PURPLE, a, 5); ln(60, 51, 60, 61); ln(53, 51, 60, 51); ln(51, 71, 51, 82); ln(69, 71, 69, 82); }
        else if (sc.symbol === "pull") {
          ctx.strokeStyle = mix(BLUE, a);
          ln(48, 57, 48, 95); ln(78, 95, 78, 67); ln(78, 67, 64, 57); ln(64, 57, 72, 57); ln(64, 57, 66, 65);
          [[48, 53], [48, 99], [78, 99]].forEach(([x, y]) => ring(x, y));
        } else if (sc.symbol === "workflow") {
          [[79, 900, PURPLE], [152, 1700, GREEN]].forEach(([y, d, rgb]) => {
            ctx.strokeStyle = mix(rgb, rev(e, d)); ln(160, y, 160, y + 7); ln(156, y + 3, 160, y + 7); ln(164, y + 3, 160, y + 7);
          });
        }
      }
      ctx.textBaseline = "top";
      sc.lines.forEach(([text, x, y, size, rgb, d]) => {
        const k = rev(e, d);
        if (k <= 0) return;
        ctx.fillStyle = mix(rgb, k);
        ctx.font = `500 ${fit(ctx, text, x, size)}px ${SANS}`;
        ctx.fillText(text, x + off, y + 10 * (1 - k) ** 3);
      });
    };
    const paint = (ctx, sw, draw) => {
      ctx.setTransform(sw / 320, 0, 0, sw / 320, 0, 0);
      ctx.fillStyle = mix(BG, 1); ctx.fillRect(0, 0, 320, 240);
      draw();
    };

    // ---- the app's Player state machine (factory_player.py), driven by slide steps and the on-slide buttons ----
    const P = { scene: 0, previous: 0, elapsed: 0, transition: TRANS, direction: 1, paused: false, revealAll: false, hold: false };
    const goTo = (i, dir, slide = true) => {
      P.previous = P.scene; P.scene = (i + N) % N; P.direction = dir; P.elapsed = 0;
      P.revealAll = P.paused || reduced();
      P.transition = P.paused || !slide || reduced() ? TRANS : 0;
    };
    const advance = dt => {
      if (P.paused) return;
      dt = Math.min(100, Math.max(0, dt));
      if (P.transition < TRANS) { const st = Math.min(dt, TRANS - P.transition); P.transition += st; dt -= st; }
      P.elapsed += dt;
      if (P.elapsed >= DUR[P.scene]) {
        if (P.hold) { P.elapsed = DUR[P.scene]; return; }
        const rest = P.elapsed - DUR[P.scene];
        goTo(P.scene + 1, 1); P.transition = Math.min(TRANS, rest);
      }
    };
    const offset = () => Math.round(320 * (1 - P.transition / TRANS) ** 3) * P.direction;
    const playhead = () => START[P.scene] + (P.revealAll ? SEG[P.scene] - 1 : Math.min(SEG[P.scene], P.transition + P.elapsed));

    // ---- DOM ----
    const scr = lcd({ w: 320, h: 240, scale: 2.5, label: "Badge screen" });
    scr.el.classList.add("fmx-screen");
    const sctx = scr.ctx;
    const flag = h("div", { class: "fmx-flag", "aria-hidden": "true" },
      "App content: gh-aw figures quoted from a talk slide, not Badger data");
    const modeTag = h("div", { class: "fmx-mode", "aria-hidden": "true" }, "");
    const glyph = d => s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d }));
    const mkKey = (label, d, extra = {}) => h("button", { class: "fmx-key", type: "button", ...extra }, glyph(d), label);
    const kLeft = mkKey("LEFT", "M15.5 4 7 12l8.5 8z", { "aria-label": "LEFT: previous scene" });
    const kSel = mkKey("SELECT", "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z", { "aria-label": "SELECT: pause or resume", "aria-pressed": "false" });
    const kRight = mkKey("RIGHT", "M8.5 4 17 12l-8.5 8z", { "aria-label": "RIGHT: next scene" });
    const thumbs = SCENES.map((sc, i) => {
      const cv = h("canvas", { width: 208, height: 156, "aria-hidden": "true" });
      const b = h("button", { class: `fmx-thumb${sc.quote ? " fmx-quote" : ""}`, type: "button",
        "aria-label": `Scene ${i + 1}: ${sc.name}${sc.quote ? " (quoted gh-aw figures)" : ""}` }, cv, String(i + 1));
      b.addEventListener("click", () => userJump(i));
      return { b, cv };
    });
    const braceAt = (a, b, label) => h("div", { class: "fmx-brace", "aria-hidden": "true",
      style: { left: `${110 + a * 114}px`, width: `${(b - a + 1) * 114 - 10}px` } }, h("span", {}, label));
    const brace = braceAt(2, 4, "phone → agent → PR");
    const fills = SEG.map(() => h("i"));
    const bar = h("div", { class: "fmx-time", "aria-hidden": "true" },
      SEG.map((d, i) => h("div", { class: "fmx-seg", style: { flex: `${d} 0 0` } }, fills[i])));
    const head = h("div", { class: "fmx-head-line", "aria-hidden": "true" });
    const lede = h("p", { class: "fmx-lede" });
    const LEDES = [
      ["It opens on a broken laptop: ", h("em", {}, "“My laptop died. Programming changed.”")],
      ["Then the new dev setup, one scene each: ", h("em", {}, "a phone, a cloud agent session, a pull request"), "."],
      [h("em", {}, "Fifteen scenes"), " drawn by code, no image files. One loop takes ", h("em", {}, "≈ 93 s"), "; each bar is one scene’s time."],
      [h("em", {}, "LEFT / RIGHT"), " flip scenes and wrap around; ", h("em", {}, "SELECT"), " pauses. Your turn: press a button or a scene."],
    ];
    const el = h("section", { class: "slide fmx" },
      h("header", { class: "fmx-head" }, h("div", { class: "kicker" }, "Factory Mindset"), h("h2", {}, "A PR story told in 15 scenes")),
      lede,
      h("div", { class: "fmx-pad" }, kLeft, kSel, kRight),
      h("p", { class: "fmx-hint" }, "The badge’s own buttons · HOME stays with the launcher"),
      scr.el, modeTag, flag,
      brace,
      h("div", { class: "fmx-strip" }, thumbs.map(t => t.b)),
      bar, head,
      h("div", { class: "fmx-axis", "aria-hidden": "true" }, h("span", {}, "0 s"),
        h("span", {}, h("b", {}, "15 scenes"), " · bar width = scene time + 0.42 s slide"), h("span", {}, h("b", {}, "≈ 93 s"), " → loops")),
      h("div", { class: "fmx-src" }, illustrative("RECREATED"),
        h("span", {}, "Redrawn in the browser from factory_slides.py and factory_player.py at 254a049; not a badge capture.")));

    // ---- rendering ----
    let lastScene = -1, lastHead = -1;
    const render = () => {
      paint(sctx, 320, () => {
        const off = offset();
        if (off) drawScene(sctx, P.previous, DUR[P.previous], off - 320 * P.direction);
        drawScene(sctx, P.scene, P.revealAll ? DUR[P.scene] : P.elapsed, off);
      });
      const u = playhead();
      if (u !== lastHead) {
        lastHead = u;
        head.style.left = `${110 + (u / LOOP) * 1700}px`;
        fills.forEach((f, i) => { f.style.width = `${Math.max(0, Math.min(1, (u - START[i]) / SEG[i])) * 100}%`; });
      }
      if (P.scene !== lastScene) {
        lastScene = P.scene;
        thumbs.forEach((t, i) => { t.b.classList.toggle("fmx-now", i === P.scene); t.b.classList.toggle("fmx-seen", i < P.scene); });
        flag.classList.toggle("fmx-on", !!SCENES[P.scene].quote);
        scr.el.setAttribute("aria-label", `Recreated badge screen, scene ${P.scene + 1} of ${N}: ${words(SCENES[P.scene])}`);
      }
    };
    const drawThumbs = () => { fitCache.clear(); thumbs.forEach((t, i) => paint(t.cv.getContext("2d"), 208, () => drawScene(t.cv.getContext("2d"), i, DUR[i], 0))); render(); };
    document.fonts?.ready?.then(drawThumbs);

    // ---- presenter steps ----
    let step = 0, t0 = 0, last = 0, queue = [], flip = null, live = false;
    const flash = k => { k.classList.add("fmx-hit"); setTimeout(() => k.classList.remove("fmx-hit"), 220); };
    const setPaused = p => { P.paused = p; kSel.setAttribute("aria-pressed", String(p)); modeTag.textContent = p ? "❚❚ PAUSED" : ""; modeTag.classList.toggle("fmx-on", p); };
    const press = (k, fn) => { flash(k); fn(); sound.blip?.(); };
    const doLeft = () => goTo(P.scene - 1, -1);
    const doRight = () => goTo(P.scene + 1, 1);
    const doSel = () => setPaused(!P.paused);
    const takeOver = () => { queue = []; flip = null; P.hold = false; live = true; modeTag.classList.toggle("fmx-on", P.paused); };
    const userJump = i => { takeOver(); goTo(i, i >= P.scene ? 1 : -1); sound.blip?.(); render(); };
    kLeft.addEventListener("click", () => { takeOver(); press(kLeft, doLeft); render(); });
    kRight.addEventListener("click", () => { takeOver(); press(kRight, doRight); render(); });
    kSel.addEventListener("click", () => { takeOver(); press(kSel, doSel); render(); });

    const show = n => {
      step = n; t0 = window.CracktroDeck.now(); queue = []; flip = null; live = false;
      lede.replaceChildren(...LEDES[n]);
      brace.classList.toggle("fmx-on", n === 1);
      setPaused(false); P.hold = true;
      const rm = reduced();
      if (n === 0) { P.scene = 0; P.previous = 0; P.elapsed = 0; P.transition = TRANS; P.revealAll = rm; }
      else if (n === 1) {
        if (rm) { goTo(4, 1, false); }
        else {
          goTo(2, 1);
          queue = [[2600, () => goTo(3, 1)], [5600, () => goTo(4, 1)]];
        }
      } else if (n === 2) {
        modeTag.textContent = "▶▶ FLIP-BOOK ×12"; modeTag.classList.add("fmx-on");
        if (rm) { goTo(N - 1, 1, false); P.revealAll = true; }
        else flip = { from: 0, dur: LOOP / 12 };
      } else {
        P.scene = N - 1; P.elapsed = DUR[N - 1]; P.transition = TRANS; P.revealAll = true;
        if (rm) { setPaused(true); P.hold = false; live = true; }
        else queue = [
          [700, () => press(kRight, doRight)],
          [2200, () => press(kLeft, doLeft)],
          [3700, () => press(kSel, doSel)],
          [5200, () => press(kRight, doRight)],
          [6700, () => { press(kSel, doSel); P.hold = false; live = true; }],
        ];
      }
      lastScene = -1; lastHead = -1; last = t0; render();
    };
    const DESC = [
      "Scene 1 plays on the enlarged screen: My laptop died. Programming changed.",
      "The playhead walks scenes 3 to 5: a phone, a cloud agent session, a pull request.",
      "The playhead sweeps all fifteen scenes at twelve times speed; the time bar fills to about 93 seconds.",
      "RIGHT wraps from scene 15 to scene 1, LEFT goes back, SELECT pauses and resumes; the buttons and scene thumbnails are live.",
    ];

    return {
      id: "factory-mindset",
      group: "product",
      notes:
        "What: The big screen redraws Factory Mindset’s scenes from the app’s own source; the strip below is all fifteen, and the bar under it is the loop, each segment one scene’s time.\n" +
        "Why: It shows a full talk can travel in a lanyard: fifteen code-drawn scenes, no image files, about 93 seconds per loop. Scenes 8 to 10 quote gh-aw figures from a supplied talk slide; they are not Badger data, and this is a browser recreation, not a capture.\n" +
        "When: Step to the last beat, then let someone press RIGHT, LEFT and SELECT on the slide.",
      el,
      enter(dir) { drawThumbs(); show(dir < 0 ? 3 : 0); },
      onNext() { if (step >= 3) return false; show(step + 1); return true; },
      onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      steps: () => [step, 3],
      describe: s2 => DESC[s2],
      tick(t) {
        const dt = t - last; last = t;
        const e = t - t0;
        while (queue.length && e >= queue[0][0]) queue.shift()[1]();
        if (flip) {
          const u = Math.min(LOOP - 1, ((e - flip.from) / flip.dur) * LOOP);
          const i = sceneAt(u);
          if (i !== P.scene) { P.previous = P.scene; P.scene = i; }
          P.revealAll = true; P.transition = TRANS; P.elapsed = DUR[i];
          if (u >= LOOP - 1) flip = null;
          lastHead = -1;
        } else if (!reduced()) advance(dt);
        else if (!live) P.revealAll = true;
        render();
      },
      remaining() {
        const e = window.CracktroDeck.now() - t0;
        if (flip) return Math.max(0, flip.dur - e);
        const q = queue.length ? Math.max(0, queue[queue.length - 1][0] - e) : 0;
        const r = P.hold && !P.revealAll ? Math.max(0, 1800 - P.elapsed - (TRANS - P.transition)) : 0;
        return q + (queue.length ? 1800 : r);
      },
      still() { show(3); queue = []; setPaused(false); goTo(0, 1, false); P.revealAll = true; render(); },
    };
  },
});
