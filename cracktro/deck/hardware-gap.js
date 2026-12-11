// Hardware checks stay manual: dress rehearsal vs opening night. Left, what the host rehearses (176 tests, the
// simulator bundle); three hardware-only rows are struck out there and reappear on the badge side; last, the deploy
// skill's physical checklist (its cast list) names three of the four apps and leaves Tiny Inference out.
// Measured: refresh/hardware-gap.md.
window.CracktroDeck.slide({
  id: "hardware-gap",
  css: `
    .hg { color: #e6edf3; }
    .hg-head { position: absolute; left: 110px; top: 64px; width: 1700px; display: grid; gap: 10px; }
    .hg-head .kicker { color: #79c0ff; font-size: 30px; letter-spacing: .08em; }
    .hg-head h2 { margin: 0; font: 700 84px/1.05 var(--display); color: #f0f6fc; }
    .hg-lede { margin: 0; min-height: 44px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .hg-col { position: absolute; top: 286px; width: 800px; height: 470px; box-sizing: border-box; padding: 22px 28px;
      border-radius: 22px; background: #0b1426d9; box-shadow: inset 0 0 0 2px #1f3a66; }
    .hg-reh { left: 110px; }
    .hg-open { left: 1010px; box-shadow: inset 0 0 0 2px #6b3a14; background: #170f0ad9; }
    .hg-col-head { position: relative; height: 92px; display: grid; align-content: start; gap: 6px; }
    .hg-col-head b { display: flex; align-items: center; gap: 14px; color: #f0f6fc; font: 700 36px/1.1 var(--sans); white-space: nowrap; }
    .hg-col-head b svg { width: 40px; height: 40px; flex: none; }
    .hg-col-head > span { color: #8b949e; font: 500 30px/1.15 var(--sans); white-space: nowrap; }
    .hg-col-head .bg-lcd { position: absolute; right: 0; top: 0; }
    .hg-rows { display: grid; gap: 8px; margin-top: 14px; }
    .hg-row { box-sizing: border-box; height: 56px; padding: 0 16px; display: flex; align-items: center; gap: 14px;
      border-radius: 12px; background: #0d2a57; color: #f0f6fc; font: 500 30px/1 var(--sans); white-space: nowrap;
      transition: background .4s, color .4s, box-shadow .4s; }
    .hg-row svg { width: 34px; height: 34px; flex: none; }
    .hg-mk { display: flex; width: 34px; flex: none; justify-content: center; }
    .hg-row .hg-x, .hg-row .hg-q { display: none; }
    .hg-row.hw { background: #111a2b; color: #c9d1d9; }
    .hg-row.hw .hg-ok { display: none; }
    .hg-row.hw .hg-q { display: flex; }
    .hg-q { color: #8b949e; font: 700 30px/1 var(--mono); }
    .hg.hg-s1 .hg-reh .hg-row.hw { background: transparent; color: #8b949e; box-shadow: inset 0 0 0 2px #30363d; }
    .hg.hg-s1 .hg-reh .hg-row.hw .hg-q { display: none; }
    .hg.hg-s1 .hg-reh .hg-row.hw .hg-x { display: flex; }
    .hg.hg-s1 .hg-reh .hg-row.hw .hg-t { text-decoration: line-through; text-decoration-thickness: 3px; text-decoration-color: #f0883e; }
    .hg-open .hg-row { background: #3a200c; color: #ffe2c7; opacity: 0; transform: translateX(-140px);
      transition: opacity .5s, transform .6s cubic-bezier(.3,.1,.3,1), box-shadow .4s; transition-delay: calc(var(--i) * 140ms); }
    .hg.hg-s1 .hg-open .hg-row { opacity: 1; transform: none; }
    .hg.hg-s2 .hg-open .hg-row.ti { box-shadow: 0 0 0 4px #f0883e; transition-delay: 0s; }
    .hg-empty { position: absolute; left: 28px; right: 28px; top: 230px; color: #8b949e; font: 500 30px/1.3 var(--sans);
      text-align: center; transition: opacity .4s; }
    .hg.hg-s1 .hg-empty { opacity: 0; }
    .hg-gap { position: absolute; left: 910px; top: 286px; width: 100px; height: 470px; display: grid; place-items: center; }
    .hg-gap i { position: absolute; left: 49px; top: 20px; bottom: 20px; width: 2px;
      background: repeating-linear-gradient(#4b5d7a 0 12px, transparent 12px 24px); }
    .hg-gap b { position: relative; padding: 4px 0 10px; background: #091836; color: #f0883e; font: 700 64px/1 var(--sans);
      opacity: 0; transition: opacity .4s; }
    .hg.hg-s1 .hg-gap b { opacity: 1; }
    .hg-cast { position: absolute; left: 110px; top: 776px; width: 1700px; opacity: 0; transform: translateY(20px);
      transition: opacity .5s, transform .5s; }
    .hg.hg-s2 .hg-cast { opacity: 1; transform: none; }
    .hg-cast-head { display: flex; align-items: center; gap: 14px; color: #f0f6fc; font: 700 34px/1.1 var(--sans); white-space: nowrap; }
    .hg-cast-head svg { width: 38px; height: 38px; flex: none; }
    .hg-tally { margin-left: auto; color: #cae8ff; font: 600 34px/1 var(--mono); font-variant-numeric: tabular-nums; }
    .hg-slots { display: flex; gap: 20px; margin-top: 12px; }
    .hg-slot { box-sizing: border-box; height: 70px; padding: 0 18px; display: flex; align-items: center; gap: 12px;
      border-radius: 14px; background: #0d2a57; box-shadow: inset 0 0 0 2px #79c0ff; color: #f0f6fc;
      font: 600 30px/1 var(--sans); white-space: nowrap; }
    .hg-slot svg { width: 34px; height: 34px; flex: none; }
    .hg-slot.miss { background: #2a1a0e; box-shadow: none; border: 3px dashed #f0883e; color: #ffe2c7; }
    .hg-slot.miss em { margin-left: auto; padding: 4px 12px; border-radius: 8px; background: #f0883e; color: #1a0e05;
      font: 700 30px/1 var(--mono); font-style: normal; }
    .hg-foot { position: absolute; left: 110px; top: 910px; width: 1700px; display: flex; align-items: center; gap: 18px;
      color: #8b949e; font: 500 30px/1.2 var(--mono); white-space: nowrap; }
    .hg .bg-tag { font-size: 30px; padding: 4px 14px; color: #cae8ff; border-color: #79c0ff99; }
    .hg-foot .hg-ev { margin-left: auto; }
    body.light .hg { color: #1f2328; }
    body.light .hg-head h2, body.light .hg-col-head b, body.light .hg-cast-head { color: #1f2328; }
    body.light .hg-lede { color: #31373d; }
    body.light .hg-head .kicker, body.light .hg-tally { color: #0d419d; }
    body.light .hg-col { background: #f6f8faee; }
    body.light .hg-open { background: #fff8f2ee; box-shadow: inset 0 0 0 2px #bc4c00; }
    body.light .hg-row, body.light .hg-slot { background: #ddf4ff; color: #1f2328; }
    body.light .hg-slot { box-shadow: inset 0 0 0 2px #0d419d; }
    body.light .hg-row.hw { background: #eaeef2; color: #31373d; }
    body.light .hg.hg-s1 .hg-reh .hg-row.hw { background: transparent; color: #59636e; box-shadow: inset 0 0 0 2px #d0d7de; }
    body.light .hg-open .hg-row, body.light .hg-slot.miss { background: #fff1e5; color: #3d1d00; }
    body.light .hg-slot.miss { box-shadow: none; border-color: #bc4c00; }
    body.light .hg-gap b { background: transparent; color: #bc4c00; }
    body.light .hg-col-head > span, body.light .hg-empty, body.light .hg-foot, body.light .hg-q { color: #59636e; }
    body.light .hg .bg-tag { color: #0d419d; border-color: #0d419d99; }
    @media (prefers-reduced-motion: reduce) {
      .hg-row, .hg-open .hg-row, .hg-cast, .hg-gap b, .hg-empty { transition: none !important; }
    }
    html.motion-off .hg-row, html.motion-off .hg-open .hg-row, html.motion-off .hg-cast,
    html.motion-off .hg-gap b, html.motion-off .hg-empty { transition: none !important; }
  `,
  build: ({ h, lcd, sound }) => {
    const D = window.CracktroDeck, aw = D.aw;
    // Sources at 254a049 (snapshot 2026-12-10): tests/ (176 `def test_`, see refresh/tests-ci.md); tools/simulator_project.py:2;
    // badge/apps/quantum_diffusion/README.md:251-252; badge/apps/tiny_inference/README.md:35-38;
    // badge/apps/microcode/README.md:218-221; .github/skills/deploy-all-apps/SKILL.md:53-58.
    const HOST = [
      { t: "176 host tests · logic + deployer" },
      { t: "Simulator bundle · MicroCode UI" },
      { t: "Bluetooth sync · Quantum Diffusion", hw: "the simulator's radio is a stub" },
      { t: "asm_thumb kernels · Tiny Inference", hw: "the WebAssembly simulator cannot run them", ti: true },
      { t: "Real sensors · MicroCode", hw: "simulator stubs are not proof of hardware" },
    ];
    // SKILL.md step 7 names these three apps' README checklists; Tiny Inference is the fourth app in badge/apps.
    const CAST = [
      { name: "Factory Mindset", w: 380 },
      { name: "MicroCode", w: 330 },
      { name: "Quantum Diffusion", w: 420 },
      { name: "Tiny Inference", w: 510, miss: true },
    ];
    const LISTED = CAST.filter(c => !c.miss).length;
    const LEDE = [
      "The host rehearses a lot: every push runs the tests, and MicroCode ships a simulator bundle.",
      "Radio, native kernels and real sensors only show up on a real badge, in a real hand.",
      `The deploy skill's checklist names ${LISTED} of ${CAST.length} apps, and Tiny Inference is missing.`,
    ];
    const DESC = [
      "Two columns. Left, Rehearsal on the host: ticked rows for 176 host tests and the MicroCode simulator bundle, then three rows with question marks: Bluetooth sync, asm_thumb kernels, real sensors. Right, Opening night on a badge, still empty.",
      "The three question-mark rows are struck through on the rehearsal side, each with a cross, and reappear in the Opening night column: Bluetooth sync for Quantum Diffusion, asm_thumb kernels for Tiny Inference, real sensors for MicroCode.",
      `Below, the deploy skill's physical checklist as a cast list: Factory Mindset, MicroCode and Quantum Diffusion are listed; Tiny Inference is a dashed slot marked missing, ${LISTED} of ${CAST.length} apps. The asm_thumb row on the badge side is ringed: the app whose kernels only a badge can run is the one left off.`,
    ];
    const icon = (name, fill) => { const g = aw.iconSvg(name, fill); g.setAttribute("aria-hidden", "true"); return g; };

    const hostRows = HOST.map(r => h("div", { class: `hg-row${r.hw ? " hw" : ""}`, role: "listitem",
      "aria-label": r.hw ? `${r.t}: needs a badge, ${r.hw}` : `${r.t}: rehearsed on the host` },
      h("span", { class: "hg-mk hg-ok" }, icon("check", "#79c0ff")),
      h("span", { class: "hg-mk hg-q", "aria-hidden": "true" }, "?"),
      h("span", { class: "hg-mk hg-x" }, icon("xCircle", "#f0883e")),
      h("span", { class: "hg-t" }, r.t)));
    const hwRows = HOST.filter(r => r.hw).map((r, i) => h("div", { class: `hg-row${r.ti ? " ti" : ""}`, role: "listitem",
      "aria-label": `${r.t}: check on a real badge`, style: { "--i": i } },
      icon("tasklist", "#f0883e"), h("span", {}, r.t)));

    const scr = lcd({ w: 36, h: 20, scale: 3, label: "A real badge screen" });
    if (scr.ctx) { scr.cls("#04110a"); scr.rect(0, 0, 36, 1, "#1fa5b0"); scr.center("REAL", 4, "#56d4dd"); scr.center("BADGE", 11, "#56d4dd"); }

    const reh = h("div", { class: "hg-col hg-reh" },
      h("div", { class: "hg-col-head" },
        h("b", {}, icon("shieldCheck", "#79c0ff"), "Rehearsal · on the host"),
        h("span", {}, "CI runner and browser simulator")),
      h("div", { class: "hg-rows", role: "list", "aria-label": "Rehearsal on the host" }, ...hostRows));
    const open = h("div", { class: "hg-col hg-open" },
      h("div", { class: "hg-col-head" },
        h("b", {}, icon("star", "#f0883e"), "Opening night · on a badge"),
        h("span", {}, "a person, a device, both hands"),
        scr.el),
      h("div", { class: "hg-empty", "aria-hidden": "true" }, "What can only the badge confirm?"),
      h("div", { class: "hg-rows", role: "list", "aria-label": "Opening night on a badge" }, ...hwRows));
    const gap = h("div", { class: "hg-gap", "aria-hidden": "true" }, h("i"), h("b", {}, "→"));

    const tally = h("span", { class: "hg-tally" }, `${LISTED} of ${CAST.length} apps listed`);
    const cast = h("div", { class: "hg-cast" },
      h("div", { class: "hg-cast-head" }, icon("tasklist", "#79c0ff"), "Cast list · the deploy skill's physical checklist", tally),
      h("div", { class: "hg-slots", role: "list", "aria-label": `Physical checklist: ${LISTED} of ${CAST.length} apps listed` },
        ...CAST.map(c => h("div", { class: `hg-slot${c.miss ? " miss" : ""}`, role: "listitem", style: { width: `${c.w}px` },
          "aria-label": c.miss ? `${c.name}: missing from the checklist` : `${c.name}: listed` },
          c.miss ? icon("xCircle", "#f0883e") : icon("check", "#79c0ff"),
          h("span", {}, c.name),
          c.miss ? h("em", { "aria-hidden": "true" }, "missing") : null))));

    const ev = D.evidence({
      kind: "markdown",
      title: "The deploy skill's physical checklist",
      file: ".github/skills/deploy-all-apps/SKILL.md",
      first: 53,
      lines: [
        "7. Report copying separately from physical verification. Exercise each app's",
        "   README checklist: Factory Mindset playback/pause/navigation, MicroCode",
        "   editing/run-stop/save/reopen/sensors, and Quantum Diffusion gestures/light/",
        "   radio synchronization. Check both orientations, HOME/reopen, persistence,",
        "   and relevant failures for all apps. If those checks were not performed,",
        "   explicitly say physical verification is outstanding.",
      ],
      mark: [53, 54, 55, 56, 58],
      note: "Step 7 separates copying from physical verification and names three apps' checklists. Tiny Inference, the fourth app in badge/apps, is not named.",
      href: "https://github.com/pelikhan/badger/blob/8c7ef1cb160f19a8adc8fb558fbcfdf735a8968e/.github/skills/deploy-all-apps/SKILL.md?plain=1#L53-L58",
    });
    ev.classList?.add("hg-ev");

    const lede = h("p", { class: "hg-lede" }, LEDE[0]);
    const el = h("section", { class: "slide hg" },
      h("header", { class: "hg-head" },
        h("div", { class: "kicker" }, "Physical verification"),
        h("h2", {}, "Hardware checks stay manual"),
        lede),
      reh, gap, open, cast,
      h("div", { class: "hg-foot" },
        h("span", { class: "bg-tag" }, "MEASURED · HEAD 254a049"),
        h("span", {}, "SKILL.md step 7 · app READMEs · snapshot 2026-12-10"),
        ev));

    const LAST = 2;
    let step = 0;
    const show = st => {
      step = st;
      for (let k = 1; k <= LAST; k++) el.classList.toggle(`hg-s${k}`, st >= k);
      lede.textContent = LEDE[st];
    };
    show(0);
    return {
      id: "hardware-gap",
      group: "automation",
      notes:
        "What: Rehearsal on the host at left, opening night on a badge at right. Bluetooth sync, asm_thumb kernels and real sensors cross over. Below, the deploy skill's physical checklist names three of four apps.\nWhy: Tests and the simulator stub the firmware, so they cannot prove radio, native code or sensors. The skill reports copying apart from physical checks, yet omits Tiny Inference, though that README has its own checklist. A documentation gap, not an observed failure.\nWhen: Whenever hardware sits outside CI, keep a per-app checklist that covers every app you ship.",
      el,
      enter(dir) { show(dir < 0 ? LAST : 0); },
      onNext() {
        if (step >= LAST) return false;
        show(step + 1);
        if (step === LAST) sound.hold?.(); else sound.blip?.();
        return true;
      },
      onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      steps() { return [step, LAST]; },
      describe(st) { return `${LEDE[st]} ${DESC[st]}`; },
      still() { show(LAST); },
    };
  },
});
