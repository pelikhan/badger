// A 12,932-parameter poet: a typewriter-style poem stream on a recreated 320x240 badge screen beside a three-page
// dashboard (MODEL, MEMORY, CHECKS), mirroring the app's MENU dashboard. Steps: how a word is made; the model's size on
// a log scale against the badge's memory and the smallest SmolLM2; the training gates and honest limits.
// Poems are real samples of the shipped weights, run by the host integer reference in tests/test_tiny_inference.py
// (random.Random(349)); the screen layout and word pacing are illustrative. Sizes come from the app README and poet.json.
window.CracktroDeck.slide({
  id: "tiny-inference",
  css: `
    .ti { color: #e6edf3; }
    .ti-head { position: absolute; left: 110px; top: 72px; width: 1700px; display: grid; gap: 12px; }
    .ti-head .kicker { color: #56d4dd; font: 600 30px/1.2 var(--mono); }
    .ti-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .ti-lede { margin: 0; min-height: 42px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .ti-screen { position: absolute; left: 110px; top: 320px; box-shadow: 0 30px 100px #000a; border-radius: 10px; }
    .ti-dash { position: absolute; left: 970px; top: 320px; width: 840px; height: 600px; }
    .ti-big { display: flex; align-items: baseline; gap: 26px; }
    .ti-big b { color: #56d4dd; font: 700 120px/1 var(--display); letter-spacing: -.02em; }
    .ti-big span { color: #e6edf3; font: 600 36px/1.2 var(--sans); }
    .ti-chips { display: flex; gap: 14px; margin-top: 14px; }
    .ti-chips span { padding: 4px 14px; border: 2px solid #1d4a50; border-radius: 8px; background: #0b1d21;
      color: #c8f0f0; font: 600 30px/1.2 var(--mono); }
    .ti-tabs { display: flex; gap: 10px; margin-top: 26px; }
    .ti-tab { padding: 4px 18px; border: 2px solid #1d4a50; border-radius: 8px 8px 0 0; background: transparent;
      color: #8b949e; font: 600 30px/1.2 var(--mono); cursor: pointer; }
    .ti-tab[aria-pressed="true"] { border-color: #56d4dd; background: #0f2a2f; color: #f0f6fc; }
    .ti-tab:hover, .ti-tab:focus-visible { outline: none; border-color: #56d4dd; color: #f0f6fc; }
    .ti-page { position: absolute; left: 0; top: 268px; width: 840px; height: 332px; border-top: 2px solid #1d4a50;
      padding-top: 18px; opacity: 0; visibility: hidden; transition: opacity .4s, visibility 0s .4s; }
    .ti[data-step="0"] .ti-p0, .ti[data-step="1"] .ti-p1, .ti[data-step="2"] .ti-p2 {
      opacity: 1; visibility: visible; transition: opacity .4s; }
    .ti-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 12px; }
    .ti-list li { display: grid; grid-template-columns: 44px 1fr; gap: 16px; align-items: center; min-height: 48px;
      font: 500 32px/1.2 var(--sans); }
    .ti-list i { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 8px; font: 700 28px/1 var(--mono);
      font-style: normal; background: #0f2a2f; color: #56d4dd; border: 2px solid #1fa5b0; }
    .ti-list i.ti-warn { background: #2a2108; color: #f0b72f; border-color: #9e7a1f; }
    .ti-list b { color: #56d4dd; font-weight: 700; }
    .ti-list em { color: #f0b72f; font-style: normal; font-weight: 700; }
    .ti-p1 svg { display: block; width: 840px; height: 310px; overflow: visible; }
    .ti-lbl { fill: #e6edf3; font: 500 30px var(--sans); }
    .ti-lbl tspan.v { fill: #56d4dd; font-weight: 700; }
    .ti-lbl.ti-no tspan.v { fill: #f0b72f; }
    .ti-track { stroke: #1d4a50; stroke-width: 3; }
    .ti-dot { fill: #56d4dd; stroke: #03161a; stroke-width: 3; }
    .ti-ring { fill: #03161a; stroke: #f0b72f; stroke-width: 5; stroke-dasharray: 6 5; }
    .ti-tick { fill: #8b949e; font: 500 30px var(--mono); }
    .ti-row { opacity: 0; transition: opacity .35s; }
    .ti[data-step="1"] .ti-row { opacity: 1; }
    .ti-foot { position: absolute; left: 110px; top: 954px; width: 1700px; display: flex; align-items: center; gap: 28px;
      color: #8b949e; font: 500 30px/1.2 var(--sans); }
    .ti-foot .bg-tag { font-size: 30px; padding: 8px 16px; }
    .ti-new { margin-left: auto; padding: 8px 22px; border: 2px solid #1fa5b0; border-radius: 10px; background: #0b1d21;
      color: #c8f0f0; font: 600 30px/1.2 var(--mono); cursor: pointer; }
    .ti-new:hover, .ti-new:focus-visible { background: #0f2a2f; outline: none; border-color: #56d4dd; }
    @media (prefers-reduced-motion: reduce) { .ti-page, .ti-row { transition: none !important; } }
  `,
  build: ({ h, s, lcd, illustrative, sound }) => {
    // Samples of the shipped poet.bin via the host integer reference, random.Random(349), poems 1-12.
    const POEMS = [
      ["Patient seeds breathe beside golden ferns.", "Mossy pines breathe beside green ferns."],
      ["Patient ferns bloom under mossy seeds.", "Patient roots breathe beyond golden pines."],
      ["Hidden lights dream among gentle signals.", "Tiny pixels pulse above hidden codes."],
      ["Drifting tides drift under blue harbors.", "Amber tides sleep under salt waves."],
      ["Tiny lights pulse among hidden signals.", "Bright pixels sing beneath hidden circuits."],
      ["Gentle circuits gather beyond blue codes.", "Amber codes drift under tiny tides."],
      ["Gentle circuits dream beside gentle lights.", "Tiny pixels pulse among amber codes."],
      ["Distant ferns breathe within mossy pines.", "Green petals bloom beneath golden ferns."],
      ["Distant clouds gather among quiet sparks.", "Distant comets glimmer within silver comets."],
      ["Distant stars glimmer across quiet comets.", "Distant moons linger among distant skies."],
      ["Amber shells sleep beneath amber reefs.", "Salt shells drift above blue sails."],
      ["Drifting waves sleep under distant shells.", "Mossy tides drift beyond amber sails."],
    ];
    const START = [2, null, 8]; // fresh sheet per step (null keeps typing); step 2 opens on a poem that repeats words
    const LEDE = [
      "A trained int8 word model on the badge's own Cortex-M33 writes poems one word at a time.",
      "The model file is 13,336 bytes; the smallest SmolLM2 needs about 64 MiB, even at 4-bit.",
      "Exported integers must match training bit-exactly before shipping. Words can still repeat.",
    ];
    // Illustrative pacing; the 6 s reading hold before a fresh poem is the app's (README).
    const WORD_MS = 430, READ_MS = 6000, BLINK = 500, MAX_POEMS = 4;
    const W = 320, H = 240, SZ = 3, ADV = 4 * SZ, COLS = 25, X0 = 10, Y0 = 42, ROW = 22, GAP = 10;
    const C = { bg: "#03161a", bar: "#0e6b73", head: "#c8f0f0", ink: "#56d4dd", rep: "#f0b72f", dim: "#1d4a50" };

    // Lay a poem out like a typewriter: words wrap at COLS characters; each line starts a new row.
    const layout = poem => {
      const seen = new Set(), toks = [];
      let row = 0;
      poem.forEach((line, li) => {
        let col = 0;
        line.split(" ").forEach(word => {
          if (col && col + 1 + word.length > COLS) { row++; col = 0; }
          if (col) col++;
          const key = word.replace(/\.$/, "").toLowerCase();
          toks.push({ word, row, col, li, eol: false, rep: seen.has(key) });
          seen.add(key); col += word.length;
        });
        toks[toks.length - 1].eol = true;
        row++;
      });
      return toks;
    };
    const LAID = POEMS.map(layout);

    const scr = lcd({ w: W, h: H, scale: 2.5,
      label: "Recreated 320 by 240 badge screen typing a two-line poem word by word; on the checks page, repeated words are underlined." });
    scr.el.classList.add("ti-screen");
    let stepNow = 0, pi = 2, shown = 0, cursor = true, holdFrac = 0;
    const paint = () => {
      const toks = LAID[pi];
      scr.cls(C.bg);
      scr.rect(0, 0, W, 27, C.bar);
      scr.text("TINY INFERENCE", 6, 6, C.head, SZ);
      const tag = `POEM ${pi + 1}`;
      scr.text(tag, W - 6 - scr.measure(tag, SZ), 6, C.head, SZ);
      let end = null;
      for (let i = 0; i < shown && i < toks.length; i++) {
        const t = toks[i], x = X0 + t.col * ADV, y = Y0 + t.row * ROW + t.li * GAP;
        const mark = stepNow === 2 && t.rep;
        scr.text(t.word, x, y, mark ? C.rep : C.ink, SZ);
        if (mark) scr.rect(x, y + 17, scr.measure(t.word.replace(/\.$/, ""), SZ), 2, C.rep);
        end = { x: x + t.word.length * ADV, y, eol: t.eol, li: t.li, row: t.row };
      }
      // Block cursor: after the last word, or at the next line's start after a carriage return.
      if (shown < toks.length && cursor) {
        const nx = toks[shown];
        const cx = end && !end.eol && nx.row === end.row ? end.x + ADV - SZ * 2 : X0 + nx.col * ADV;
        const cy = Y0 + nx.row * ROW + nx.li * GAP;
        scr.rect(cx, cy, ADV - SZ, 5 * SZ, C.ink);
      }
      // Reading hold: a bar fills before the recurrent state resets and a fresh sheet starts.
      if (shown >= toks.length) {
        scr.rect(X0, H - 14, W - 2 * X0, 4, C.dim);
        scr.rect(X0, H - 14, (W - 2 * X0) * holdFrac, 4, C.ink);
      }
    };

    // Log-scale dot plot, 10 kB to 100 MB: 200 px per decade.
    const X = v => 20 + (Math.log10(v) - 4) * 200;
    const SIZES = [
      ["Model file, poet.bin", "13,336 B", 13336],
      ["Pre-allocation guard", "64 KiB", 65536],
      ["RP2350B SRAM", "520 KiB", 520 * 1024],
      ["PSRAM", "8 MiB", 8 * 1024 * 1024],
      ["SmolLM2-135M weights, 4-bit", "≈64 MiB", 64 * 1024 * 1024, true],
    ];
    const rows = SIZES.map(([name, val, v, no], i) => {
      const y = 30 + i * 52;
      return s("g", { class: "ti-row", style: { transitionDelay: `${i * 0.25}s` } },
        s("line", { class: "ti-track", x1: 20, x2: 820, y1: y + 14, y2: y + 14 }),
        s("text", { class: `ti-lbl${no ? " ti-no" : ""}`, x: 20, y: y - 2 },
          `${name} `, s("tspan", { class: "v" }, no ? `${val}: won't fit` : val)),
        no ? s("circle", { class: "ti-ring", cx: X(v), cy: y + 14, r: 12 }) : s("circle", { class: "ti-dot", cx: X(v), cy: y + 14, r: 12 }));
    });
    const ticks = [["10 kB", 1e4, "start"], ["100 kB", 1e5, "middle"], ["1 MB", 1e6, "middle"], ["10 MB", 1e7, "middle"], ["100 MB", 1e8, "end"]]
      .map(([t, v, a]) => s("text", { class: "ti-tick", x: X(v), y: 304, "text-anchor": a }, t));
    const ladder = s("svg", { viewBox: "0 0 840 310", role: "img",
      "aria-label": "Log-scale dot plot of sizes: model file 13,336 bytes, pre-allocation guard 64 KiB, SRAM 520 KiB, PSRAM 8 MiB, and the smallest SmolLM2 at about 64 MiB of 4-bit weights, which would not fit." },
      ...rows, ...ticks);

    const li = (icon, warn, ...kids) => h("li", {}, h("i", { class: warn ? "ti-warn" : "", "aria-hidden": "true" }, icon), h("span", {}, ...kids));
    const tabs = ["MODEL", "MEMORY", "CHECKS"].map((t, i) => {
      const b = h("button", { class: "ti-tab", type: "button", "aria-pressed": "false", "aria-label": `Show the ${t.toLowerCase()} page` }, t);
      b.addEventListener("click", () => go(i, true));
      return b;
    });
    const lede = h("p", { class: "ti-lede" }, LEDE[0]);
    const fresh = h("button", { class: "ti-new", type: "button", "aria-label": "Discard this poem and start a fresh one, like BACK" }, "↻ New poem");
    const el = h("section", { class: "slide ti" },
      h("header", { class: "ti-head" },
        h("div", { class: "kicker" }, "Tiny Inference · a language model that fits"),
        h("h2", {}, "A 12,932-parameter poet"),
        lede),
      scr.el,
      h("div", { class: "ti-dash" },
        h("div", { class: "ti-big" }, h("b", {}, "12,932"), h("span", {}, "learned parameters")),
        h("div", { class: "ti-chips" }, h("span", {}, "68 tokens"), h("span", {}, "64 hidden"), h("span", {}, "int8"), h("span", {}, "offline")),
        h("div", { class: "ti-tabs", role: "group", "aria-label": "Dashboard pages" }, ...tabs),
        h("div", { class: "ti-page ti-p0" },
          h("ul", { class: "ti-list" },
            li("1", false, "Recurrent layer: ", h("b", {}, "64 × 136"), " int8 weights"),
            li("2", false, "Readout: ", h("b", {}, "68 × 68"), " int8 weights → word scores"),
            li("3", false, "Sample 1 of ", h("b", {}, "64 words"), ", 3–8 words a line"),
            li("4", false, h("b", {}, "asm_thumb"), " kernels: 4 products a loop"))),
        h("div", { class: "ti-page ti-p1" }, ladder),
        h("div", { class: "ti-page ti-p2" },
          h("ul", { class: "ti-list" },
            li("✓", false, "Exported integers match training ", h("b", {}, "bit-exactly")),
            li("✓", false, "Held-out loss ", h("b", {}, "1.80"), ", gate ≤ 2.5"),
            li("✓", false, "Word-category accuracy ", h("b", {}, "99.96%"), ", gate ≥ 98%"),
            li("↻", true, h("em", {}, "Words repeat"), ": only 64 to choose from"),
            li("!", true, "Kernels can't run in the ", h("em", {}, "simulator"))))),
      h("div", { class: "ti-foot" },
        illustrative("ILLUSTRATIVE · recreated screen"),
        h("span", {}, "Poems: shipped weights, host integer reference"),
        fresh));

    const reduced = () => window.CracktroDeck.reducedMotion();
    const now = () => window.CracktroDeck.now();
    let t0 = 0, typed = 0, poemsLeft = MAX_POEMS, held = false;
    const sheet = (idx, t) => { pi = ((idx % POEMS.length) + POEMS.length) % POEMS.length; shown = 0; typed = 0; holdFrac = 0; t0 = t; };
    // Reduced motion and export: the finished poem, cursor hidden, hold bar empty.
    const snapshot = () => { shown = LAID[pi].length; holdFrac = 0; cursor = false; paint(); };
    const show = st => {
      stepNow = st; el.dataset.step = String(st); lede.textContent = LEDE[st];
      tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === st)));
    };
    const go = (st, click) => {
      const changed = st !== stepNow;
      show(st);
      if ((changed || !click) && START[st] != null) sheet(START[st], now());
      poemsLeft = MAX_POEMS; held = false;
      if (reduced()) return snapshot();
      cursor = true; paint();
    };
    fresh.addEventListener("click", () => {
      sheet(pi + 1, now()); poemsLeft = MAX_POEMS; held = false;
      if (reduced()) return snapshot();
      sound.blip?.(); paint();
    });
    const still = () => { show(2); sheet(START[2], 0); snapshot(); };

    return {
      id: "tiny-inference",
      group: "product",
      notes:
        "What: The left screen is a recreated badge typing poems that the shipped 12,932-parameter model really wrote, sampled on a laptop with the app's integer reference; the screen layout and pacing are illustrative. The dashboard pages step from how one word is made, to size on a log scale, to the training gates.\nWhy: Language models are assumed to need a server. This one is a toy: 64 words, two-line poems that can repeat, and kernels the simulator cannot run.\nWhen: Use it to show what fits offline, then point people at a real badge.",
      el,
      enter(dir) {
        const st = dir < 0 ? 2 : 0;
        show(st); sheet(START[st] ?? 2, now()); poemsLeft = MAX_POEMS; held = false;
        if (reduced()) return snapshot();
        cursor = true; paint();
      },
      onNext() {
        if (stepNow >= 2) return false;
        go(stepNow + 1, false); sound.blip?.();
        return true;
      },
      onPrev() {
        if (stepNow <= 0) return false;
        go(stepNow - 1, false);
        return true;
      },
      steps: () => [stepNow, 2],
      tick(t) {
        if (reduced()) { if (cursor || shown < LAID[pi].length) snapshot(); return; }
        if (held) return;
        const toks = LAID[pi], e = t - t0;
        const want = Math.min(toks.length, Math.floor(e / WORD_MS) + 1);
        const blink = Math.floor(e / BLINK) % 2 === 0;
        let dirty = blink !== cursor;
        cursor = blink;
        if (want > typed) {
          if (toks[want - 1].eol) sound.blip?.();
          typed = shown = want; dirty = true;
        }
        if (shown >= toks.length) {
          const f = Math.min(1, (e - toks.length * WORD_MS) / READ_MS);
          if (Math.abs(f - holdFrac) > 0.004) { holdFrac = Math.max(0, f); dirty = true; }
          if (f >= 1) {
            if (--poemsLeft <= 0) { held = true; holdFrac = 0; cursor = false; paint(); return; }
            sheet(pi + 1, t); dirty = true;
          }
        }
        if (dirty) paint();
      },
      still,
    };
  },
});
