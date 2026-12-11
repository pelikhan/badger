// WHEN/DO tiles program the badge: a MicroCode rule row (left) and the badge it drives (right). Steps fill in WHEN,
// then DO, then the room the editor offers; buttons swap in rules from the app's own defaults and Examples menu.
window.CracktroDeck.slide({
  id: "microcode",
  css: `
    .mc { color: #e6edf3; }
    .mc-head { position: absolute; left: 110px; top: 72px; width: 1700px; display: grid; gap: 12px; }
    .mc-head .kicker { color: #56d4dd; font-size: 30px; }
    .mc-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .mc-lede { margin: 0; min-height: 44px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .mc-ed { position: absolute; left: 110px; top: 330px; width: 1040px; display: grid; gap: 18px; }
    .mc-bar { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 10px;
      border-bottom: 2px solid #1d4a50; color: #8b949e; font: 600 30px/1 var(--mono); }
    .mc-bar b { color: #f0f6fc; font-weight: 700; }
    .mc-cols { display: grid; grid-template-columns: 2fr 4fr; gap: 12px; color: #56d4dd; font: 700 30px/1 var(--mono); letter-spacing: .06em; }
    .mc-row { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }
    .mc-tile { display: grid; justify-items: center; align-content: center; gap: 12px; height: 176px; box-sizing: border-box;
      border-radius: 16px; background: #0b1d21e6; box-shadow: inset 0 0 0 3px #56d4dd; color: #f0f6fc; font: 600 30px/1 var(--sans); }
    .mc-tile.do { background: #0f3338; box-shadow: inset 0 0 0 2px #1fa5b0; }
    .mc-tile svg { width: 72px; height: 72px; overflow: visible; }
    .mc-tile .g { fill: none; stroke: #56d4dd; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
    .mc-tile .f { fill: #56d4dd; } .mc-tile .o { fill: #0e3f45; }
    .mc-tile.do.cr-reveal-future { opacity: .2; }
    .mc .cr-reveal-item { transition: opacity .5s, transform .5s; }
    .mc .cr-reveal-item.cr-reveal-current { outline: none; transform: none; }
    .mc .mc-try.cr-reveal-future, .mc .mc-room.cr-reveal-future { opacity: 0; }
    .mc-tile.do.cr-reveal-current { animation: mc-snap .45s cubic-bezier(.2,.9,.2,1.3) both calc(var(--i) * 90ms); }
    @keyframes mc-snap { from { transform: translateY(-36px); opacity: .2; } }
    .mc-try { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 8px; color: #8b949e; font: 500 30px/1.2 var(--sans); }
    .mc-try button { padding: 10px 22px; border: 0; border-radius: 12px; background: #0b1d21; color: #c8f0f0;
      box-shadow: inset 0 0 0 2px #1d4a50; font: 600 30px/1 var(--sans); cursor: pointer; }
    .mc-try button[aria-pressed="true"] { background: #0f3338; color: #f0f6fc; box-shadow: inset 0 0 0 3px #56d4dd; }
    .mc-try button:focus-visible { outline: 3px solid #c8f0f0; outline-offset: 3px; }
    .mc-src { width: 100%; margin: 0; color: #8b949e; font: 500 30px/1.2 var(--mono); }
    .mc-room { display: flex; justify-content: space-between; gap: 24px; white-space: nowrap; align-items: center; margin-top: 18px; padding-top: 22px; border-top: 2px solid #1d4a50;
      font: 600 30px/1.2 var(--sans); color: #e6edf3; }
    .mc-room > div { display: flex; align-items: center; gap: 16px; }
    .mc-grid { display: grid; grid-template-columns: repeat(5, 10px); grid-auto-flow: column; grid-template-rows: repeat(8, 10px); gap: 4px 6px; }
    .mc-grid i { background: #0e3f45; border-radius: 2px; } .mc-grid i.on { background: #56d4dd; }
    .mc-slots { display: flex; gap: 6px; }
    .mc-slots i { display: grid; place-items: center; min-width: 40px; height: 44px; padding: 0 6px; box-sizing: border-box; border-radius: 8px;
      box-shadow: inset 0 0 0 2px #1fa5b0; color: #c8f0f0; font: 700 30px/1 var(--mono); font-style: normal; }
    .mc-slots i.draft { background: #0f3338; box-shadow: inset 0 0 0 2px #56d4dd; }
    .mc-tests b { color: #56d4dd; font: 800 44px/1 var(--display); }
    .mc-board { position: absolute; left: 1196px; top: 330px; padding: 50px 30px 28px; border-radius: 36px;
      background: linear-gradient(160deg, #0f262a, #071417); box-shadow: 0 0 0 2px #1d4a50, 0 40px 120px #000a;
      transform-origin: 50% 50%; transition: transform .35s cubic-bezier(.3,.8,.3,1); }
    .mc-board .bg-lcd { background: #03161a; box-shadow: inset 0 0 0 2px #0e3f45, 0 0 60px #1fa5b022; }
    .mc-board.tilt { transform: rotate(-6deg); }
    .mc-board.shake { animation: mc-shake .16s linear 5; }
    @keyframes mc-shake { 25% { transform: translateX(-14px) rotate(-1.5deg); } 75% { transform: translateX(14px) rotate(1.5deg); } }
    .mc-slot { position: absolute; top: 20px; left: 50%; width: 120px; height: 16px; margin-left: -60px;
      border-radius: 8px; background: #03161a; box-shadow: inset 0 0 0 2px #1d4a50; }
    .mc-keys { display: flex; justify-content: center; gap: 36px; margin-top: 24px; }
    .mc-keys i { width: 30px; height: 30px; border-radius: 50%; background: #1d4a50; box-shadow: inset 0 -4px 0 #0a2226; }
    .mc-ev { position: absolute; left: 1196px; top: 900px; width: 620px; display: flex; justify-content: center; gap: 18px;
      color: #8b949e; font: 600 30px/1.2 var(--mono); }
    .mc-ev span { padding: 6px 16px; border-radius: 10px; box-shadow: inset 0 0 0 2px #1d4a50; transition: color .2s, box-shadow .2s, background .2s; }
    .mc-ev span.on { color: #f0f6fc; background: #0f3338; box-shadow: inset 0 0 0 3px #56d4dd; }
    .mc-foot { position: absolute; left: 110px; top: 972px; width: 1714px; display: flex; align-items: center; gap: 20px;
      color: #8b949e; font: 500 30px/1.2 var(--mono); }
    .mc .bg-tag { font-size: 30px; }
    @media (prefers-reduced-motion: reduce) {
      .mc-board, .mc .cr-reveal-item { transition: none; }
      .mc-board.shake, .mc-tile.do.cr-reveal-current { animation: none; }
    }
  `,
  build: ({ h, s, reveal, lcd, illustrative, sound }) => {
    // 5x5 pictures copied from HAPPY and SAD in badge/apps/microcode/model.py (row-major, 1 = lit).
    const PIC = {
      Happy: ["00000", "01010", "00000", "10001", "01110"],
      Sad: ["00000", "01010", "00000", "01110", "10001"],
    };
    // Rules the app itself ships: new_rule("move") defaults (Move · shake · Show images · Happy · x1), and the
    // Examples "Tilt faces" (left → Sad) and "Smiley buttons" (right press → Sad) in model.py.
    const RULES = [
      { key: "shake", btn: "Shake", ev: "Move", cond: "shake", pic: "Happy", motion: "shake", src: "Default tiles for a Move rule" },
      { key: "tilt", btn: "Tilt left", ev: "Move", cond: "left", pic: "Sad", motion: "tilt", src: "Examples › Tilt faces" },
      { key: "press", btn: "Press RIGHT", ev: "Press", cond: "right", pic: "Sad", motion: "", src: "Examples › Smiley buttons" },
    ];
    const LEDE = [
      "A rule starts with WHEN: an event tile and its condition.",
      "DO tiles say what happens; run the page and the badge answers.",
      "Five pages of up to eight rules, autosaved, with three slots: no laptop.",
    ];

    const glyph = {
      Move: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("rect", { class: "g", x: 24, y: 14, width: 24, height: 44, rx: 5 }),
        s("path", { class: "g", d: "M14 24q-6 12 0 24M58 24q6 12 0 24" })),
      Press: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("circle", { class: "g", cx: 36, cy: 40, r: 18 }), s("circle", { class: "f", cx: 36, cy: 40, r: 9 }),
        s("path", { class: "g", d: "M36 6v10M28 10l8 8 8-8" })),
      shake: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("path", { class: "g", d: "M8 36h10l6-14 10 28 10-28 10 28 6-14h4" })),
      left: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("rect", { class: "g", x: 22, y: 16, width: 28, height: 40, rx: 5, transform: "rotate(-24 36 36)" }),
        s("path", { class: "g", d: "M10 60q-6-14 2-26" })),
      right: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("path", { class: "g", d: "M14 36h40M40 22l14 14-14 14" })),
      Show: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("rect", { class: "g", x: 8, y: 14, width: 56, height: 44, rx: 6 }),
        s("path", { class: "g", d: "M18 48l12-14 9 9 7-6 10 11" })),
      x1: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("path", { class: "g", d: "M56 36a20 20 0 1 1-6-14M50 10v12h-12" })),
      Rule: () => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
        s("circle", { class: "f", cx: 16, cy: 36, r: 6 }), s("circle", { class: "f", cx: 36, cy: 36, r: 6 }), s("circle", { class: "f", cx: 56, cy: 36, r: 6 })),
    };
    const mini = rows => s("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" },
      ...rows.flatMap((r, y) => [...r].map((b, x) => s("rect", { class: b === "1" ? "f" : "o", x: 4 + x * 13.6, y: 4 + y * 13.6, width: 11, height: 11, rx: 2 }))));

    const tile = (cls, i) => {
      const art = h("span", { "aria-hidden": "true" }), label = h("span", {});
      const node = h("div", { class: `mc-tile ${cls}`, ...(cls === "do" ? { "data-step": 1, style: { "--i": i } } : {}) }, art, label);
      return { node, set: (text, svg) => { label.textContent = text; art.replaceChildren(svg); } };
    };
    const tiles = [tile("when", 0), tile("when", 1), tile("do", 0), tile("do", 1), tile("do", 2), tile("do", 3)];
    const row = h("div", { class: "mc-row", role: "img" }, ...tiles.map(x => x.node));
    const src = h("p", { class: "mc-src" });
    const buttons = RULES.map((r, i) => h("button", { type: "button", "aria-pressed": "false", onclick: () => choose(i) }, r.btn));
    const evChip = h("span", {}, "WHEN");
    const reactChip = h("span", {}, "DO");

    const BG = "#03161a", FG = "#56d4dd", DIM = "#0e3f45";
    const scr = lcd({ w: 320, h: 240, scale: 1.75, label: "Simulated 320 by 240 badge screen running the rule: a 5 by 5 picture lights up when the event happens." });
    const { rect, cls } = scr;
    const matrix = rows => {
      cls(BG);
      // Same geometry as the running view in view.py: 26-pixel cells, centred, from y = 44.
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++)
        rect(95 + x * 26, 44 + y * 26, 22, 22, rows && rows[y][x] === "1" ? FG : DIM);
    };
    const board = h("div", { class: "mc-board" },
      h("i", { class: "mc-slot", "aria-hidden": "true" }), scr.el,
      h("div", { class: "mc-keys", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i"), h("i")));

    const grid = h("div", { class: "mc-grid", "aria-hidden": "true" },
      ...Array.from({ length: 40 }, (_, k) => h("i", { class: k === 0 ? "on" : "" })));
    const lede = h("p", { class: "mc-lede" }, LEDE[0]);
    const el = h("section", { class: "slide mc" },
      h("header", { class: "mc-head" },
        h("div", { class: "kicker" }, "MicroCode · badge/apps/microcode"),
        h("h2", {}, "WHEN/DO tiles program the badge"),
        lede),
      h("div", { class: "mc-ed" },
        h("div", { class: "mc-bar" }, h("b", {}, "WHEN / DO"), h("span", {}, "rule 1 · PAGE 1/5")),
        h("div", { class: "mc-cols", "aria-hidden": "true" }, h("span", {}, "WHEN"), h("span", {}, "DO")),
        row,
        h("div", { class: "mc-try", "data-step": 1 }, h("span", {}, "Try a WHEN:"), ...buttons, src),
        h("div", { class: "mc-room", "data-step": 2 },
          h("div", {}, grid, h("span", {}, "5 pages × 8 rules")),
          h("div", {}, h("span", { class: "mc-slots", "aria-hidden": "true" }, h("i", { class: "draft" }, "draft"), h("i", {}, "1"), h("i", {}, "2"), h("i", {}, "3")),
            h("span", {}, "saved")),
          h("div", { class: "mc-tests" }, h("b", {}, "52"), h("span", {}, "host tests")))),
      board,
      h("div", { class: "mc-ev", "aria-hidden": "true" }, evChip, h("span", { style: { boxShadow: "none" } }, "→"), reactChip),
      h("div", { class: "mc-foot" }, illustrative("ILLUSTRATIVE · simulated badge"),
        h("span", {}, "Tiles: model.py · tests: tests/test_microcode.py at 254a049")));

    let step = 0, pick = 0, start = 0, phase = -1;
    const render = () => {
      const r = RULES[pick];
      [[r.ev, glyph[r.ev]()], [r.cond, glyph[r.cond]()], ["Show", glyph.Show()], [r.pic, mini(PIC[r.pic])], ["x1", glyph.x1()], ["Rule", glyph.Rule()]]
        .forEach(([text, art], i) => tiles[i].set(text, art));
      row.setAttribute("aria-label", step ? `Rule: WHEN ${r.ev} ${r.cond}, DO show image ${r.pic}, repeat once.` : `Rule so far: WHEN ${r.ev} ${r.cond}; DO tiles still empty.`);
      src.textContent = r.src;
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === pick)));
      evChip.textContent = `${r.ev} ${r.cond}`;
      reactChip.textContent = step ? r.pic : "DO ?";
    };

    // One replay of the rule: idle, the event (board motion + chip), then the picture once DO tiles exist.
    const PERIOD = 3600, EV = 500, SHOW = 1500, OFF = 3000;
    const setPhase = p => {
      if (p === phase) return;
      phase = p;
      const r = RULES[pick];
      board.classList.toggle("shake", p === 1 && r.motion === "shake");
      board.classList.toggle("tilt", (p === 1 || p === 2) && r.motion === "tilt");
      evChip.classList.toggle("on", p >= 1 && p < 3);
      reactChip.classList.toggle("on", p === 2 && step >= 1);
      matrix(p === 2 && step >= 1 ? PIC[r.pic] : null);
    };
    const finished = () => { board.classList.remove("shake", "tilt"); phase = 2; evChip.classList.add("on"); reactChip.classList.toggle("on", step >= 1); matrix(step >= 1 ? PIC[RULES[pick].pic] : null); };
    const restart = () => { start = window.CracktroDeck.now(); phase = -1; if (window.CracktroDeck.reducedMotion()) finished(); else setPhase(0); };

    const rv = reveal(el, 2, { onStep: st => { step = st; lede.textContent = LEDE[st]; render(); restart(); } });
    function choose(i) { pick = i; render(); restart(); sound.blip?.(); }
    render(); matrix(null);
    return {
      id: "microcode",
      group: "product",
      notes:
        "What: Left is one MicroCode rule row: WHEN tiles (event, condition) and DO tiles (command, picture, repeat, rule menu); right is a simulated badge running it. Steps add the WHEN half, then DO, then the room on the device: five pages of up to eight rules, an autosaved draft and three slots, 52 host tests. The badge animation is illustrative; the tiles are the app's own defaults and Examples.\nWhy: Writing a badge program normally means a laptop and a text editor; MicroCode puts a clean-room icon editor on the badge itself, offline, with no PNGs or network.\nWhen: Hand a badge to someone who has never coded: load Examples › Tilt faces, then change one tile. Use the Try buttons to swap the trigger live.",
      el,
      ...rv,
      describe: st => LEDE[st],
      enter(dir) { pick = 0; rv.enter(dir); },
      onNext() { const ok = rv.onNext(); if (ok) sound.blip?.(); return ok; },
      tick(t) {
        if (window.CracktroDeck.reducedMotion()) { if (phase !== 2) finished(); return; }
        const e = (t - start) % PERIOD;
        setPhase(e < EV ? 0 : e < SHOW ? 1 : e < OFF ? 2 : 3);
      },
      still() { finished(); },
    };
  },
});
