// Small screen, whole worlds: a thumbnail-sized badge screen grows to reveal four tiny worlds, then sends them to the badge.
window.CracktroDeck.slide({
  id: "inspiration",
  css: `
    .bg-insp { position: relative; overflow: hidden; color: #e6edf3; }
    .bg-insp-copy { position: absolute; left: 110px; top: 170px; width: 800px; display: grid; gap: 28px; }
    .bg-insp .kicker { color: #8cf2a6; text-transform: none; letter-spacing: .04em; font: 500 30px/1 var(--mono); }
    .bg-insp h2 { margin: 0 0 16px; font: 800 112px/1.04 var(--display); color: #f0f6fc; letter-spacing: -.02em; }
    .bg-insp h2 span { display: block; white-space: nowrap; }
    .bg-insp h2 .bg-insp-go { color: #5fed83; }
    .bg-insp-line { margin: 0; font: 500 40px/1.3 var(--sans); color: #c9d1d9; text-wrap: balance;
      opacity: .14; transform: translateX(-16px); transition: opacity .6s ease, transform .6s cubic-bezier(.2,.9,.25,1); }
    .bg-insp-line em { font-style: normal; color: #5fed83; }
    .bg-insp[data-s="0"] .bg-insp-line[data-at="0"], .bg-insp[data-s="1"] .bg-insp-line[data-at="0"],
    .bg-insp[data-s="1"] .bg-insp-line[data-at="1"], .bg-insp[data-s="2"] .bg-insp-line { opacity: 1; transform: none; }
    .bg-insp-board { position: absolute; left: 960px; top: 190px; padding: 28px; border-radius: 36px;
      background: linear-gradient(160deg, #10241a, #08140e); box-shadow: 0 0 0 2px #1e4630, 0 40px 120px #000a;
      transform-origin: 50% 50%; transition: transform 1.1s cubic-bezier(.2,.9,.25,1), border-radius 1.1s ease; }
    .bg-insp[data-s="0"] .bg-insp-board { transform: scale(.2); }
    .bg-insp-tag { position: absolute; right: 104px; top: 884px; }
    .bg-insp-tag .bg-tag { font-size: 30px; padding: 8px 16px; }
    @media (prefers-reduced-motion: reduce) { .bg-insp-line, .bg-insp-board { transition: none; } }
  `,
  build: ({ h, lcd, REPO, illustrative, sound }) => {
    const BG = "#04110a", FG = "#5fed83", MID = "#0fbf3e", DIM = "#0a4a22";
    const LABELS = [
      "A tiny badge screen, the size of a thumbnail image, glows with tiny moving pictures.",
      "The badge screen fills the view: four worlds share it, a story strip, a WHEN and DO rule, blinking fireflies and a poem being typed.",
      "Four small tiles travel one by one along a path, through a checkpoint, into a badge, which lights up OK.",
    ];
    const scr = lcd({ scale: 5, label: LABELS[0] });
    const { rect, text, cls, w: W, h: H } = scr;
    const TRIP = 900, STEP2 = 4 * TRIP + 600;
    const ring = (cx, cy, r, col) => {
      for (let a = 0; a < 48; a++) {
        const t = (a / 48) * Math.PI * 2;
        rect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), 1, 1, col);
      }
    };
    const SMILE = ["01010", "01010", "00000", "10001", "01110"];
    const FLIES = [[14, 82], [30, 74], [52, 80], [22, 100], [44, 104], [64, 96]];
    // Four worlds, one per quadrant; shapes only, echoing each app's README (no screenshots).
    const worlds = e => {
      cls(BG);
      rect(80, 0, 1, H, DIM); rect(0, 60, W, 1, DIM);
      text("STORY", 4, 4, MID); text("CODE", 84, 4, MID); text("FIREFLIES", 4, 64, MID); text("POEM", 84, 64, MID);
      // Story: a strip of scenes lights up under a moving playhead.
      const k = (e % 3000) / 3000, lit = Math.floor(k * 5);
      for (let i = 0; i < 5; i++) rect(6 + i * 14, 24, 12, 16, i <= lit ? MID : DIM);
      rect(6 + lit * 14 + 5, 44, 2, 3, FG);
      // Code: a WHEN tile, an arrow, a DO tile and the smiley it shows.
      const c = (e % 2400) / 2400;
      rect(86, 20, 30, 12, c > .15 ? MID : DIM); text("WHEN", 93, 24, BG); text(">", 120, 24, FG);
      rect(128, 20, 26, 12, c > .4 ? MID : DIM); text("DO", 137, 24, BG);
      if (c > .55) SMILE.forEach((row, y) => [...row].forEach((v, x) => v === "1" && rect(108 + x * 3, 38 + y * 3, 2, 2, FG)));
      // Fireflies: blinks drift into step, then a pulse ring.
      const f = (e % 4000) / 4000;
      FLIES.forEach(([x, y], i) => {
        const phase = (f + (1 - Math.min(1, f * 1.6)) * i * .17) % 1;
        rect(x, y, 2, 2, phase < .2 ? FG : DIM);
      });
      if (f > .7) ring(40, 90, (f - .7) * 70, MID);
      // Poem: word blocks typed line by line, then a blinking cursor.
      const p = (e % 3600) / 3600, ws = [[10, 6, 14, 8], [12, 9, 7], [6, 13, 10, 5]];
      let n = 0, total = 11, shown = Math.floor(p * 1.3 * total), cx = 86, cy = 78;
      ws.forEach((line, j) => {
        let x = 86;
        line.forEach(wd => { if (n < shown) { rect(x, 78 + j * 10, wd, 3, MID); cx = x + wd + 2; cy = 76 + j * 10; } x += wd + 3; n++; });
      });
      if ((e >> 8) & 1) rect(cx, cy, 2, 7, FG);
    };
    // Travel: four world tiles leave one by one, pass a checkpoint and land in a badge.
    const TILES = ["S", "C", "F", "P"];
    const travel = e => {
      cls(BG);
      const done = Math.min(4, Math.floor(e / TRIP)), k = (e % TRIP) / TRIP;
      for (let i = done + 1; i < 4; i++) { rect(8, 22 + i * 20, 12, 12, MID); text(TILES[i], 12, 26 + i * 20, BG); }
      for (let x = 24; x < 116; x += 4) rect(x, 60, 2, 1, DIM);
      const moving = done < 4 && e > 0;
      const tx = moving ? 8 + (116 - 8) * k : 0, gateOn = moving && tx > 60 && tx < 82;
      text("CHECK", 62, 34, gateOn ? FG : MID);
      rect(70, 42, 2, 12, gateOn ? FG : DIM); rect(70, 66, 2, 12, gateOn ? FG : DIM);
      rect(118, 32, 38, 58, DIM); rect(120, 34, 34, 54, BG);
      rect(124, 38, 26, 30, "#062a14");
      for (let i = 0; i < 3; i++) rect(127 + i * 9, 76, 4, 4, DIM);
      for (let i = 0; i < done; i++) rect(127, 42 + i * 6, 20, 3, MID);
      if (moving) {
        const y = 22 + done * 20 + (60 - 6 - (22 + done * 20)) * Math.min(1, k * 3);
        rect(tx, y, 12, 12, FG); text(TILES[done], tx + 4, y + 4, BG);
      }
      if (done >= 1 && done <= 4 && e < 4 * TRIP + 400) { const r = ((e - done * TRIP) % TRIP) / 40; if (r > 0 && r < 16) ring(137, 61, r, MID); }
      if (done >= 4) text("OK", 133, 72, FG);
    };

    let step = 0, start = 0, last = -1, arrived = 0;
    const el = h("section", { class: "slide bg-insp", "data-s": "0" },
      h("div", { class: "bg-insp-copy" },
        h("div", { class: "kicker" }, REPO),
        h("h2", { "aria-label": "Small screen, whole worlds" },
          h("span", {}, "Small screen,"), h("span", { class: "bg-insp-go" }, "whole worlds")),
        h("p", { class: "bg-insp-line", "data-at": "0" }, "A screen the size of a ", h("em", {}, "thumbnail"), "."),
        h("p", { class: "bg-insp-line", "data-at": "1" }, "Inside: a story, a code editor, fireflies and a poet."),
        h("p", { class: "bg-insp-line", "data-at": "2" }, "Each world must still reach the badge ", h("em", {}, "safely"), ".")),
      h("div", { class: "bg-insp-board" }, scr.el),
      h("div", { class: "bg-insp-tag" }, illustrative("ILLUSTRATIVE · pixel sketches")));

    const reduced = () => window.CracktroDeck.reducedMotion();
    const draw = e => (step < 2 ? worlds(e) : travel(e));
    const finalFrame = () => draw(step < 2 ? 2500 : STEP2);
    const show = s => {
      step = s; el.dataset.s = String(s);
      scr.el.setAttribute("aria-label", LABELS[s]);
      start = window.CracktroDeck.now(); last = -1; arrived = 0;
      if (reduced()) finalFrame(); else draw(0);
    };
    return {
      id: "inspiration",
      group: "inspiration",
      notes:
        "What: A badge screen starts as a thumbnail-sized square, grows to show four tiny worlds (a story, a WHEN/DO code editor, syncing fireflies, a typed poem), then sends each world through a checkpoint into a badge.\nWhy: A breath between the apps and how they ship; the pixel sketches are illustrative, not app screenshots.\nWhen: Pause on the grown screen, then press → once more to hand over to how the apps ship safely.",
      el,
      enter(dir) { show(dir < 0 ? 2 : 0); },
      onNext() { if (step >= 2) return false; show(step + 1); sound.blip?.(); return true; },
      onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      steps: () => [step, 2],
      describe: s => LABELS[s],
      tick(t) {
        if (reduced()) { if (last !== -2) { finalFrame(); last = -2; } return; }
        const e = step < 2 ? t - start : Math.min(t - start, STEP2);
        if (e - last < 40 && !(step === 2 && e === STEP2 && last !== STEP2)) return;
        if (step === 2 && last === STEP2) return;
        last = e; draw(e);
        if (step === 2) {
          const n = Math.min(4, Math.floor(e / TRIP));
          if (n > arrived) { arrived = n; if (n === 4) sound.ok?.(); }
        }
      },
      still() { show(2); travel(STEP2); last = STEP2; },
    };
  },
});
