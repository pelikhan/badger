// Four apps run fully on-badge: the launcher on an enlarged badge screen is the hub; its cursor lights a wire
// to one of four app-folder cartridges. Steps add each app's native resolution, then what it needs from the network.
window.CracktroDeck.slide({
  id: "four-offline-apps",
  css: `
    .fo { color: #e6edf3; }
    .fo-head { position: absolute; left: 110px; top: 72px; width: 1700px; display: grid; gap: 12px; }
    .fo-head .kicker { color: #56d4dd; }
    .fo-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .fo-lede { margin: 0; min-height: 40px; color: #c9d1d9; font: 500 32px/1.25 var(--sans); }
    .fo-board { position: absolute; left: 110px; top: 368px; padding: 52px 28px 30px; border-radius: 36px;
      background: linear-gradient(160deg, #0f262a, #071417); box-shadow: 0 0 0 2px #1d4a50, 0 40px 120px #000a; }
    .fo-board .bg-lcd { background: #03161a; box-shadow: inset 0 0 0 2px #0e3f45, 0 0 60px #1fa5b022; }
    .fo-slot { position: absolute; top: 20px; left: 50%; width: 120px; height: 16px; margin-left: -60px;
      border-radius: 8px; background: #03161a; box-shadow: inset 0 0 0 2px #1d4a50; }
    .fo-keys { display: flex; justify-content: center; gap: 36px; margin-top: 26px; }
    .fo-keys i { width: 30px; height: 30px; border-radius: 50%; background: #1d4a50; box-shadow: inset 0 -4px 0 #0a2226; }
    .fo-path { position: absolute; left: 110px; top: 898px; width: 540px; margin: 0; text-align: center;
      color: #8b949e; font: 500 22px/1.35 var(--mono); }
    .fo-path b { color: #56d4dd; font-weight: 600; }
    .fo-wires { position: absolute; inset: 0; width: 1920px; height: 1080px; pointer-events: none; }
    .fo-wire { fill: none; stroke: #1fa5b055; stroke-width: 3; transition: stroke .3s; }
    .fo-wire.on { stroke: #56d4dd; stroke-width: 4; stroke-dasharray: 12 10; animation: fo-flow .9s linear infinite; }
    .fo-port { fill: #56d4dd; }
    @keyframes fo-flow { to { stroke-dashoffset: -22; } }
    .fo-tile { position: absolute; left: 780px; width: 1030px; height: 144px; box-sizing: border-box;
      display: grid; grid-template-columns: 22px 140px minmax(0, 1fr) 230px; gap: 18px; align-items: center;
      padding: 0 22px 0 0; border-radius: 16px; overflow: hidden; background: #0b1d21e6;
      box-shadow: inset 0 0 0 2px #1d4a50; transition: box-shadow .3s, background .3s; }
    .fo-tile.on { background: #0f2a2fe6; box-shadow: inset 0 0 0 3px #56d4dd; }
    .fo-edge { align-self: stretch; background: repeating-linear-gradient(#1d4a50 0 6px, #0a2226 6px 12px); }
    .fo-tile.on .fo-edge { background: repeating-linear-gradient(#1fa5b0 0 6px, #0a2226 6px 12px); }
    .fo-res { display: grid; justify-items: center; align-content: center; gap: 6px; height: 116px; }
    .fo-scr { box-sizing: border-box; border: 2px solid #56d4dd; border-radius: 3px; background-color: #03161a;
      background-image: linear-gradient(90deg, #56d4dd22 1px, transparent 1px), linear-gradient(#56d4dd22 1px, transparent 1px);
      background-size: 7px 7px; }
    .fo-res span { color: #c8f0f0; font: 600 22px/1 var(--mono); }
    .fo-txt { display: grid; gap: 6px; min-width: 0; }
    .fo-name { display: flex; align-items: baseline; gap: 14px; white-space: nowrap; }
    .fo-name b { font: 700 32px/1.1 var(--sans); color: #f0f6fc; }
    .fo-name code { color: #8b949e; font: 500 20px/1 var(--mono); }
    .fo-desc { margin: 0; color: #c9d1d9; font: 400 26px/1.25 var(--sans); }
    .fo-net { display: grid; grid-template-columns: 40px 1fr; gap: 4px 12px; align-items: center;
      color: #c8f0f0; font: 600 22px/1.2 var(--mono); }
    .fo-net svg { grid-row: span 2; width: 40px; height: 40px; }
    .fo-net .dim { color: #8b949e; font-weight: 500; }
    .fo-glyph { fill: none; stroke: #56d4dd; stroke-width: 2.4; stroke-linecap: round; }
    .fo-slash { stroke: #e6edf3; stroke-width: 3; }
    .fo .cr-reveal-item.cr-reveal-future { opacity: 0; }
    .fo .cr-reveal-item { transition: opacity .5s, transform .5s; }
    .fo .cr-reveal-item.cr-reveal-current { outline: none; transform: none; }
    .fo-foot { position: absolute; left: 780px; top: 958px; width: 1030px; display: flex; align-items: center; gap: 20px;
      color: #8b949e; font: 500 22px/1.3 var(--mono); }
    @media (prefers-reduced-motion: reduce) { .fo-wire.on { animation: none; stroke-dasharray: none; } }
  `,
  build: ({ h, s, reveal, lcd, APPS, illustrative, sound }) => {
    const svg = s;
    // Per-app facts: README first paragraphs (shortened), badge.mode(HIRES | VSYNC) in __init__.py (Tiny Inference
    // keeps the default mode) and each README's network/credentials statement.
    const INFO = {
      factory_mindset: { desc: "A 15-scene animated story about programming with a phone and a cloud agent.", res: [320, 240], net: "no downloads" },
      microcode: { desc: "An icon-based WHEN/DO programming editor with saved programs and sensors.", res: [320, 240], net: "no downloads" },
      quantum_diffusion: { desc: "Motion and touch make shockwaves; nearby badges fall into one rhythm.", res: [320, 240], net: "BLE nearby", ble: true },
      tiny_inference: { desc: "Endless poems from a tiny trained integer model, written on the badge.", res: [160, 120], net: "no downloads" },
    };
    const LEDE = [
      "Four folders under badge/apps become four entries in the stock launcher.",
      "Each draws for the badge's own screen: three at 320×240 HIRES, one at the default 160×120.",
      "None needs Wi-Fi, credentials or a download; one whispers to nearby badges over Bluetooth LE.",
    ];
    const TOP = 312, GAP = 158, TH = 144, X0 = 646, X1 = 780, HUB_Y = 600;

    const wifiOff = () => svg("svg", { viewBox: "0 0 44 44", "aria-hidden": "true" },
      svg("path", { class: "fo-glyph", d: "M6 18a23 23 0 0 1 32 0M11 24a16 16 0 0 1 22 0M16 30a9 9 0 0 1 12 0" }),
      svg("circle", { cx: 22, cy: 35, r: 2.6, fill: "#56d4dd" }),
      svg("path", { class: "fo-glyph fo-slash", d: "M8 8l28 28" }));
    const ripple = () => svg("svg", { viewBox: "0 0 44 44", "aria-hidden": "true" },
      svg("circle", { cx: 22, cy: 22, r: 3, fill: "#56d4dd" }),
      svg("circle", { class: "fo-glyph", cx: 22, cy: 22, r: 10, opacity: 0.85 }),
      svg("circle", { class: "fo-glyph", cx: 22, cy: 22, r: 17, opacity: 0.5 }));

    const tiles = APPS.map((a, i) => {
      const f = INFO[a.dir];
      const [rw, rh] = f.res, k = 0.35;
      return h("div", { class: "fo-tile", style: { top: `${TOP + i * GAP}px` } },
        h("i", { class: "fo-edge", "aria-hidden": "true" }),
        h("div", { class: "fo-res", "data-step": 1 },
          h("div", { class: "fo-scr", "aria-hidden": "true", style: { width: `${rw * k}px`, height: `${rh * k}px` } }),
          h("span", {}, `${rw}×${rh}`)),
        h("div", { class: "fo-txt" },
          h("div", { class: "fo-name" }, h("b", {}, a.name), h("code", {}, a.dir)),
          h("p", { class: "fo-desc" }, f.desc)),
        h("div", { class: "fo-net", "data-step": 2 },
          f.ble ? ripple() : wifiOff(),
          h("span", {}, "No Wi-Fi"),
          h("span", { class: "dim" }, f.net)));
    });
    const wires = APPS.map((_, i) => {
      const y = TOP + i * GAP + TH / 2;
      return svg("path", { class: "fo-wire", d: `M${X0} ${HUB_Y} C${X0 + 80} ${HUB_Y} ${X1 - 80} ${y} ${X1} ${y}` });
    });

    // The hub: an illustrative launcher, four identical generic icons (the stock launcher has no custom app icons).
    const BG = "#03161a", FG = "#56d4dd", MID = "#1fa5b0", DIM = "#0e3f45";
    const scr = lcd({ scale: 3, label: "Illustrative launcher on a 160 by 120 badge screen: four identical app icons labelled Factory Mindset, MicroCode, Quantum Diffusion and Tiny Inference; a cursor moves between them." });
    const { rect, text, center, cls, measure } = scr;
    const outline = (x, y, w, ht, col) => { rect(x, y, w, 1, col); rect(x, y + ht - 1, w, 1, col); rect(x, y, 1, ht, col); rect(x + w - 1, y, 1, ht, col); };
    const draw = sel => {
      cls(BG);
      center("APPS", 5, MID, 1);
      rect(4, 13, 152, 1, DIM);
      APPS.forEach((a, i) => {
        const cx = (i % 2) * 80, cy = 18 + Math.floor(i / 2) * 50, on = i === sel;
        if (on) rect(cx + 3, cy + 1, 74, 47, DIM);
        outline(cx + 28, cy + 6, 24, 20, on ? FG : MID);
        rect(cx + 34, cy + 11, 12, 10, on ? FG : MID);
        const nm = a.name.toUpperCase();
        text(nm, cx + ((80 - measure(nm)) >> 1), cy + 34, on ? FG : MID);
      });
    };

    const lede = h("p", { class: "fo-lede", "aria-live": "off" }, LEDE[0]);
    const el = h("section", { class: "slide fo" },
      h("header", { class: "fo-head" },
        h("div", { class: "kicker" }, "Badger collection · badge/apps"),
        h("h2", {}, "Four apps run fully on-badge"),
        lede),
      svg("svg", { class: "fo-wires", viewBox: "0 0 1920 1080", "aria-hidden": "true" },
        ...wires,
        svg("circle", { class: "fo-port", cx: X0, cy: HUB_Y, r: 7 })),
      h("div", { class: "fo-board" },
        h("i", { class: "fo-slot", "aria-hidden": "true" }),
        scr.el,
        h("div", { class: "fo-keys", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i"), h("i"))),
      h("p", { class: "fo-path" }, "repo ", h("b", {}, "badge/apps/<name>"), h("br"), "→ badge ", h("b", {}, "/system/apps/<name>")),
      ...tiles,
      h("div", { class: "fo-foot" }, illustrative("ILLUSTRATIVE · launcher"),
        h("span", {}, "Facts: app README.md + __init__.py")));

    const rv = reveal(el, 2, { onStep: st => { lede.textContent = LEDE[st]; } });
    const CYCLE = 1600;
    let start = 0, shown = -1;
    const select = i => {
      if (i === shown) return;
      shown = i; draw(i);
      tiles.forEach((t, j) => t.classList.toggle("on", j === i));
      wires.forEach((w, j) => w.classList.toggle("on", j === i));
    };
    const still = () => select(0);
    select(0);
    return {
      id: "four-offline-apps",
      group: "product",
      notes:
        "What: The badge's launcher sits at the hub; each wire leads to one app folder under badge/apps. Steps add each app's native resolution, then what it needs from the network. The launcher drawing is illustrative; app facts come from each README and __init__.py.\nWhy: Each app is self-contained, so you can copy one folder and run it without the others, Wi-Fi or credentials.\nWhen: Use this map to pick which app to demo next; Quantum Diffusion is the one that talks to other badges, over Bluetooth LE.",
      el,
      ...rv,
      enter(dir) { rv.enter(dir); start = window.CracktroDeck.now(); shown = -1; select(0); },
      onNext() { const r = rv.onNext(); if (r) sound.blip?.(); return r; },
      onPrev() { return rv.onPrev(); },
      tick(t) {
        if (window.CracktroDeck.reducedMotion()) return select(0);
        select(Math.floor((t - start) / CYCLE) % APPS.length);
      },
      still,
    };
  },
});
