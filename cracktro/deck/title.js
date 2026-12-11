// Title: a badge boots and its screen flicks through the four apps, then rests on the launcher.
window.CracktroDeck.slide({
  id: "title",
  css: `
    .bg-title { display: grid; grid-template-columns: minmax(0, 1fr) 720px; align-items: center; gap: 96px;
      padding: 0 140px 120px; overflow: hidden; }
    .bg-title-text { display: grid; gap: 34px; align-content: center; }
    .bg-title .kicker { color: #8cf2a6; text-transform: none; letter-spacing: .04em; font-size: 30px; }
    .bg-title h1 { margin: 0; font: 800 136px/1.02 var(--display); color: #f0f6fc; --lg: #5fed83; }
    .bg-title h1 .line { display: block; white-space: nowrap; }
    .active.bg-title h1 .ch { animation: settle .7s cubic-bezier(.2,.9,.2,1) both calc(var(--i) * 30ms + .2s); }
    .bg-title-sub { margin: 0; max-width: 820px; color: #c9d1d9; font: 500 38px/1.3 var(--sans); text-wrap: balance; }
    .bg-title-sub em { font-style: normal; color: #5fed83; }
    .bg-title-cue { margin: 0; color: #8b949e; font: 500 26px/1 var(--mono); }
    .active .bg-title-sub { animation: rise .9s cubic-bezier(.2,.9,.2,1) both 1.1s; }
    .active .bg-title-cue { animation: rise .9s cubic-bezier(.2,.9,.2,1) both 1.5s; }
    .bg-title-board { position: relative; justify-self: center; padding: 64px 40px 44px; border-radius: 40px;
      background: linear-gradient(160deg, #10241a, #08140e); box-shadow: 0 0 0 2px #1e4630, 0 40px 120px #000a; }
    .bg-title-slot { position: absolute; top: 22px; left: 50%; width: 120px; height: 18px; margin-left: -60px;
      border-radius: 9px; background: #04110a; box-shadow: inset 0 0 0 2px #1e4630; }
    .bg-title-keys { display: flex; justify-content: center; gap: 36px; margin-top: 30px; }
    .bg-title-keys i { width: 34px; height: 34px; border-radius: 50%; background: #1e4630; box-shadow: inset 0 -4px 0 #0b1f14; }
    .active .bg-title-board { animation: rise 1s cubic-bezier(.2,.9,.2,1) both .05s; }
    @media (prefers-reduced-motion: reduce) {
      .active.bg-title h1 .ch, .active .bg-title-sub, .active .bg-title-cue, .active .bg-title-board { animation: none; }
    }
  `,
  build: ({ h, letters, resetIndex, lcd, APPS, REPO, sound }) => {
    resetIndex();
    const BG = "#04110a", FG = "#5fed83", MID = "#0fbf3e", DIM = "#0a4a22";
    const scr = lcd({ label: "A badge screen boots, then shows Factory Mindset, MicroCode, Quantum Diffusion and Tiny Inference in turn, and rests on a launcher listing all four." });
    const { rect, text, center, cls, w: W, h: H } = scr;
    const BOOT = 1600, APP = 1000, MENU = 2400, CYCLE = APPS.length * APP + MENU, END = BOOT + 3 * CYCLE - 1;
    const words = APPS.map(a => a.name.toUpperCase().split(" "));
    const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

    const ring = (cx, cy, r, col) => {
      for (let a = 0; a < 64; a++) {
        const t = (a / 64) * Math.PI * 2;
        rect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), 1, 1, col);
      }
    };
    // Each app gets a tiny motif drawn from what it does (README.md ## Apps); shapes only, no invented content.
    const motif = [
      // Factory Mindset: a strip of scenes with a moving playhead.
      k => { for (let i = 0; i < 5; i++) rect(46 + i * 14, 84, 12, 10, i <= k * 5 ? MID : DIM); rect(46 + Math.min(4, Math.floor(k * 5)) * 14 + 5, 96, 2, 3, FG); },
      // MicroCode: a WHEN tile, an arrow, a DO tile.
      k => { rect(40, 82, 32, 14, k > .2 ? MID : DIM); text("WHEN", 48, 87, BG); text(">", 78, 87, FG); rect(88, 82, 32, 14, k > .5 ? MID : DIM); text("DO", 100, 87, BG); },
      // Quantum Diffusion: a shockwave expanding from a touch.
      k => { rect(79, 88, 2, 2, FG); ring(80, 89, 4 + k * 22, MID); ring(80, 89, Math.max(0, k * 22 - 8), DIM); },
      // Tiny Inference: word blocks appearing one by one, then a cursor.
      k => { const ws = [10, 6, 14, 8, 12]; let x = 36; ws.forEach((wd, i) => { if (i / ws.length < k) rect(x, 88, wd, 3, MID); x += wd + 3; }); rect(x - 1, 86, 2, 7, FG); },
    ];

    const boot = e => {
      cls(BG);
      const k = Math.min(1, e / 600);
      for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if ((hash(x, y) % 1000) / 1000 < k * .35) rect(x, y, 2, 2, DIM);
      if (e > 500) {
        center("BADGER", 40, FG, 3);
        const p = Math.min(1, (e - 500) / (BOOT - 700));
        rect(40, 72, 80, 6, DIM); rect(41, 73, Math.round(78 * p), 4, MID);
      }
    };
    const app = (i, k) => {
      cls(BG);
      text(`${i + 1}/${APPS.length}`, 4, 4, DIM);
      const ln = words[i];
      ln.forEach((wd, j) => center(wd, (ln.length > 1 ? 28 : 38) + j * 16, FG, 2));
      motif[i](k);
    };
    const menu = sel => {
      cls(BG);
      center("APPS", 8, MID, 2);
      APPS.forEach((a, i) => {
        const y = 34 + i * 20;
        if (i === sel) { rect(14, y - 4, 132, 13, DIM); text(">", 18, y, FG); }
        text(a.name, 28, y, i === sel ? FG : MID);
      });
    };
    const frame = e => {
      if (e < BOOT) return boot(e);
      const c = (e - BOOT) % CYCLE, last = e >= END;
      if (!last && c < APPS.length * APP) { const i = Math.floor(c / APP); return app(i, (c % APP) / APP); }
      menu(last ? 0 : Math.min(APPS.length - 1, Math.floor((c - APPS.length * APP) / (MENU / APPS.length))));
    };

    let start = 0, shown = -1;
    const finish = () => { frame(END); shown = END; };
    return {
      id: "title",
      group: "title",
      notes:
        "What: Badger is a collection of four offline MicroPython apps for the GitHub Universe 2026 badge, from one maintainer and a coding agent.\nWhy: The badge boots and flicks through the four apps so the audience sees the product before any explanation.\nWhen: Let the screen run one pass, then press → for the apps; G opens the map.",
      el: h("section", { class: "slide bg-title" },
        h("div", { class: "bg-title-text" },
          h("div", { class: "kicker" }, REPO),
          h("h1", { "aria-label": "Badger: four apps, one badge" },
            letters("Badger:", "l-grad"), letters("four apps,", "l-grad"), letters("one badge", "l-grad")),
          h("p", { class: "bg-title-sub" }, "A conference badge, ", h("em", {}, "four offline apps"), ", tested on every push and deployed with care."),
          h("p", { class: "bg-title-cue" }, "Press → to start")),
        h("div", { class: "bg-title-board" },
          h("i", { class: "bg-title-slot", "aria-hidden": "true" }),
          scr.el,
          h("div", { class: "bg-title-keys", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i"), h("i")))),
      enter() {
        start = window.CracktroDeck.now(); shown = -1;
        if (window.CracktroDeck.reducedMotion()) finish();
        else { frame(0); sound.boot?.(); }
      },
      tick(t) {
        if (window.CracktroDeck.reducedMotion()) { if (shown !== END) finish(); return; }
        const e = Math.min(t - start, END);
        if (e === shown) return;
        shown = e; frame(e);
      },
      still: finish,
    };
  },
});
