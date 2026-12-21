// Where agents fit next: an unfinished coda. Four gaps from the deck become MicroCode-style WHEN/DO rule rows that
// propose agentic workflows; the badge from the title boots once more, to a hardware checklist still ticked by hand.
window.CracktroDeck.slide({
  id: "finale",
  css: `
    .fn { color: #e6edf3; }
    .fn-head { position: absolute; left: 100px; top: 64px; width: 1720px; display: grid; gap: 12px; }
    .fn-head .kicker { color: #5fed83; font-size: 30px; text-transform: none; letter-spacing: .04em; }
    .fn-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .fn-lede { margin: 0; min-height: 84px; max-width: 1720px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .fn-page { position: absolute; left: 100px; top: 318px; width: 1168px; display: grid; gap: 14px; }
    .fn-cols, .fn-row { display: grid; grid-template-columns: 330px 280px 40px 470px; gap: 16px; align-items: stretch; }
    .fn-cols { padding-bottom: 8px; border-bottom: 2px solid #1e4630; color: #5fed83; font: 700 30px/1 var(--mono); letter-spacing: .06em; }
    .fn-cols span:first-child { color: #8b949e; }
    .fn-row { height: 136px; }
    .fn-gap, .fn-when, .fn-do { display: flex; align-items: center; gap: 14px; box-sizing: border-box; min-width: 0;
      border-radius: 16px; font: 600 30px/1.15 var(--sans); }
    .fn-gap { padding: 0 22px; border: 2px dashed #8b949e88; color: #c9d1d9; font-weight: 500; transition: border-color .3s, background .3s; }
    .fn-row.on .fn-gap { border-color: #e6edf3; background: #0d1117b3; }
    .fn-when { padding: 0 24px; background: #0b1f14e6; box-shadow: inset 0 0 0 3px #5fed83; color: #f0f6fc; }
    .fn-arrow { display: grid; place-items: center; }
    .fn-arrow svg { width: 40px; height: 40px; }
    .fn-arrow path { fill: none; stroke: #5fed83; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
    .fn-do { position: relative; padding: 0 24px; background: #0f3320; box-shadow: inset 0 0 0 2px #0fbf3e; color: #f0f6fc; }
    .fn-ico { flex: none; width: 44px; height: 44px; overflow: visible; }
    .fn-ico .g { fill: none; stroke: #5fed83; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
    .fn-ico .f { fill: #5fed83; }
    .fn-do-body { display: flex; align-items: center; gap: 14px; min-width: 0; transition: opacity .45s; }
    .fn-do-ph { position: absolute; inset: 0; display: grid; place-items: center; border: 2px dashed #8b949e88; border-radius: 16px;
      color: #8b949e; font: 700 30px/1 var(--mono); opacity: 0; transition: opacity .3s; }
    .fn .fn-do.cr-reveal-item { opacity: 1; transform: none; outline: none; transition: background .3s, box-shadow .3s; }
    .fn .fn-do.cr-reveal-future { background: transparent; box-shadow: none; }
    .fn .fn-do.cr-reveal-future .fn-do-body { opacity: 0; }
    .fn .fn-do.cr-reveal-future .fn-do-ph { opacity: 1; }
    .fn .fn-do.cr-reveal-current { animation: fn-snap .45s cubic-bezier(.2,.9,.2,1.3) both; }
    @keyframes fn-snap { from { transform: translateY(-32px); } }
    .fn-board { position: absolute; left: 1336px; top: 318px; padding: 50px 30px 26px; border-radius: 36px;
      background: linear-gradient(160deg, #10241a, #08140e); box-shadow: 0 0 0 2px #1e4630, 0 40px 120px #000a; }
    .fn-slot { position: absolute; top: 20px; left: 50%; width: 120px; height: 16px; margin-left: -60px;
      border-radius: 8px; background: #04110a; box-shadow: inset 0 0 0 2px #1e4630; }
    .fn-keys { display: flex; justify-content: center; gap: 34px; margin-top: 22px; }
    .fn-keys i { width: 30px; height: 30px; border-radius: 50%; background: #1e4630; box-shadow: inset 0 -4px 0 #0b1f14; }
    .fn-cap { position: absolute; left: 1336px; top: 818px; width: 500px; margin: 0; color: #c9d1d9; font: 500 30px/1.25 var(--sans); }
    .fn-foot { position: absolute; left: 100px; top: 980px; width: 1720px; display: flex; align-items: center; gap: 20px;
      color: #8b949e; font: 500 30px/1.2 var(--mono); white-space: nowrap; }
    .fn .bg-tag { font-size: 30px; }
    @media (prefers-reduced-motion: reduce) {
      .fn-gap, .fn-do-body, .fn-do-ph, .fn .fn-do.cr-reveal-item { transition: none; }
      .fn .fn-do.cr-reveal-current { animation: none; }
    }
  `,
  build: ({ h, s, reveal, lcd, illustrative, APPS, sound }) => {
    const icon = (...kids) => s("svg", { class: "fn-ico", viewBox: "0 0 44 44", "aria-hidden": "true" }, ...kids);
    const ICON = {
      clock: () => icon(s("circle", { class: "g", cx: 22, cy: 22, r: 16 }),
        s("line", { class: "g", x1: 22, y1: 22, x2: 22, y2: 12 }), s("line", { class: "g", x1: 22, y1: 22, x2: 29, y2: 27 })),
      pr: () => icon(s("circle", { class: "g", cx: 12, cy: 10, r: 4 }), s("circle", { class: "g", cx: 12, cy: 34, r: 4 }),
        s("circle", { class: "g", cx: 32, cy: 34, r: 4 }), s("path", { class: "g", d: "M12 14v16M32 30V16q0-4-4-4h-8M23 8l-4 4 4 4" })),
      folder: () => icon(s("path", { class: "g", d: "M6 12h12l4 5h16v19H6z" }), s("path", { class: "g", d: "M22 22v10M17 27h10" })),
      issue: () => icon(s("circle", { class: "g", cx: 22, cy: 22, r: 16 }), s("circle", { class: "f", cx: 22, cy: 22, r: 4 })),
      play: () => icon(s("rect", { class: "g", x: 8, y: 8, width: 28, height: 28 }),
        s("polyline", { class: "g", points: "15,23 20,28 30,16" })),
      list: () => icon(s("path", { class: "g", d: "M8 10h28v26H8zM15 18h14M15 25h14M15 32h8" })),
      plus: () => icon(s("path", { class: "g", d: "M10 6h18l8 8v24H10zM23 18v12M17 24h12" })),
      tag: () => icon(s("path", { class: "g", d: "M6 6h16l16 16-16 16L6 22z" }), s("circle", { class: "f", cx: 14, cy: 14, r: 3 })),
    };
    // Gaps from inventory.json and context.md (snapshot 2026-12-10); WHEN/DO halves are proposals only.
    const RULES = [
      { gap: "Tests ran 5 times, all on 2026-10-28", when: "Every week", wi: "clock", do: "Rerun the 176 tests; open an issue if one fails", di: "play" },
      { gap: "Simulator can't run BLE or asm kernels", when: "PR edits an app", wi: "pr", do: "Comment that app's on-badge checklist", di: "list" },
      { gap: "Deploy checklist names 3 of 4 apps", when: "New app folder", wi: "folder", do: "Open a PR adding it to the checklist", di: "plus" },
      { gap: "0 issues so far, and no triage", when: "Issue opened", wi: "issue", do: "Label it by app; ask for the firmware", di: "tag" },
    ];
    const LEDE = [
      "Four gaps are still walked by hand. Each could become a WHEN/DO rule.",
      "Tests only run when someone pushes. A weekly rule keeps them running between pushes.",
      "The simulator can't run BLE or the asm kernels. An agent can still hand the checklist to whoever holds a badge.",
      "The deploy checklist forgot Tiny Inference. A rule can notice the new app folder.",
      "Issues have not arrived yet. When they do, a rule can sort them by app first.",
      "These are proposals, not workflows. The last metre stays human: the badge boots to its checklist.",
    ];

    const rows = RULES.map((r, i) => h("div", { class: "fn-row", role: "listitem" },
      h("div", { class: "fn-gap" }, r.gap),
      h("div", { class: "fn-when" }, ICON[r.wi](), h("span", {}, r.when)),
      h("div", { class: "fn-arrow", "aria-hidden": "true" }, s("svg", { viewBox: "0 0 40 40" }, s("path", { d: "M6 20h26M22 10l10 10-10 10" }))),
      h("div", { class: "fn-do", "data-step": i + 1 },
        h("div", { class: "fn-do-body" }, ICON[r.di](), h("span", {}, r.do)),
        h("div", { class: "fn-do-ph", "aria-hidden": "true" }, "DO ?"))));

    const BG = "#04110a", FG = "#5fed83", MID = "#0fbf3e", DIM = "#0a4a22";
    const scr = lcd({ scale: 2.75, label: "Badge screen" });
    const { rect, text, center, cls, w: W, h: H } = scr;
    const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
    const NAMES = APPS.map(a => a.name);

    // Steps 0-4: the rule page fills one DO block per proposal.
    const rulesScreen = n => {
      cls(BG);
      center("RULES", 6, MID, 2);
      for (let i = 0; i < 4; i++) {
        const y = 28 + i * 18;
        rect(10, y, 54, 13, MID); text("WHEN", 21, y + 4, BG);
        text(">", 70, y + 4, FG);
        if (i < n) { rect(80, y, 70, 13, FG); text("DO", 111, y + 4, BG); }
        else { rect(80, y, 70, 1, DIM); rect(80, y + 12, 70, 1, DIM); rect(80, y, 1, 13, DIM); rect(149, y, 1, 13, DIM); text("?", 113, y + 4, DIM); }
      }
      center(`PROPOSED ${n}/4`, 106, n ? FG : DIM);
    };
    // Step 5: the title's boot, then the hardware checklist for all four apps, boxes left for a human.
    const BOOT = 1600, ROW = 260, END = BOOT + 4 * ROW + 400;
    const bootScreen = e => {
      cls(BG);
      const k = Math.min(1, e / 600);
      for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if ((hash(x, y) % 1000) / 1000 < k * .35) rect(x, y, 2, 2, DIM);
      if (e > 500) {
        center("BADGER", 40, FG, 3);
        const p = Math.min(1, (e - 500) / (BOOT - 700));
        rect(40, 72, 80, 6, DIM); rect(41, 73, Math.round(78 * p), 4, MID);
      }
    };
    const checkScreen = e => {
      cls(BG);
      center("CHECKLIST", 6, MID, 2);
      const shown = Math.min(4, Math.floor((e - BOOT) / ROW) + 1);
      for (let i = 0; i < shown; i++) {
        const y = 28 + i * 18;
        rect(4, y, 10, 10, FG); rect(5, y + 1, 8, 8, BG);
        text(NAMES[i], 18, y, i === 3 ? FG : MID, 2);
      }
      if (e >= END - 400) center("BY HAND ON A BADGE", 106, FG);
    };
    const frame = e => (e < BOOT ? bootScreen(e) : checkScreen(e));

    const cap = h("p", { class: "fn-cap" });
    const CAP = ["The rule page: one DO block per proposal.", "Boots to a checklist for all four apps, boxes still empty."];
    const LCD_LABEL = [
      n => `Badge screen showing a rule page: four WHEN blocks, ${n} of 4 DO blocks proposed.`,
      () => "Badge screen boots, then lists a hardware checklist for Factory Mindset, MicroCode, Quantum Diffusion and Tiny Inference with empty boxes, checked by hand on a badge.",
    ];
    const lede = h("p", { class: "fn-lede" }, LEDE[0]);
    const el = h("section", { class: "slide fn" },
      h("header", { class: "fn-head" },
        h("div", { class: "kicker" }, "Finale · proposals for agentic workflows"),
        h("h2", {}, "Where agents fit next"),
        lede),
      h("div", { class: "fn-page" },
        h("div", { class: "fn-cols", "aria-hidden": "true" }, h("span", {}, "TODAY"), h("span", {}, "WHEN"), h("span", {}), h("span", {}, "DO (proposed)")),
        h("div", { role: "list", style: { display: "grid", gap: "14px" } }, ...rows)),
      h("div", { class: "fn-board" },
        h("i", { class: "fn-slot", "aria-hidden": "true" }), scr.el,
        h("div", { class: "fn-keys", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i"), h("i"))),
      cap,
      h("div", { class: "fn-foot" }, illustrative("ILLUSTRATIVE · PROPOSALS"),
        h("span", {}, "Gaps: Actions runs, deploy-all-apps SKILL.md, issues · 2026-12-10")));

    let step = 0, start = 0, shown = -1;
    const finish = () => { frame(END); shown = END; };
    const show = st => {
      step = st;
      lede.textContent = LEDE[st];
      rows.forEach((r, i) => r.classList.toggle("on", st === i + 1));
      cap.textContent = CAP[st === 5 ? 1 : 0];
      scr.el.setAttribute("aria-label", LCD_LABEL[st === 5 ? 1 : 0](Math.min(st, 4)));
      shown = -1;
      if (st < 5) rulesScreen(st);
      else if (window.CracktroDeck.reducedMotion()) finish();
      else { start = window.CracktroDeck.now(); frame(0); }
    };
    const rv = reveal(el, 5, { onStep: show });
    return {
      id: "finale",
      group: "finale",
      notes:
        "What: Left, four gaps the deck uncovered, each paired with a MicroCode-style WHEN/DO rule that proposes an agentic workflow: a weekly test run, a per-app hardware checklist on PRs, a checklist sync for new app folders, and issue triage. Right, the title's badge boots to a hardware checklist with empty boxes. The rules are illustrative proposals; none exists in the repository.\nWhy: Tests ran only on push and PR, all five runs on one day; the deploy checklist omits Tiny Inference; the simulator cannot run BLE or the asm kernels, so a person still checks each app on a real badge.\nWhen: Close by asking which rule the audience would write first, then point at the boxes no agent can tick.",
      el,
      ...rv,
      describe: st => LEDE[st],
      onNext() {
        const ok = rv.onNext();
        if (ok) (step === 5 ? sound.boot : sound.blip)?.();
        return ok;
      },
      tick(t) {
        if (step < 5) return;
        if (window.CracktroDeck.reducedMotion()) { if (shown !== END) finish(); return; }
        const e = Math.min(t - start, END);
        if (e === shown) return;
        shown = e; frame(e);
      },
      still() { if (step === 5) finish(); else rulesScreen(step); },
    };
  },
});
