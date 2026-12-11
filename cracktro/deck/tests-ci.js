// 176 tests run on every push: a quality-control conveyor. A push token rides the Tests job's stations (trigger,
// checkout, Python 3.12, unittest, result); the unittest station fills a stacked bar of test cases per app; the last
// step shows the five recorded runs and a dashed badge station that sits off the line. Measured: refresh/tests-ci.md.
window.CracktroDeck.slide({
  id: "tests-ci",
  css: `
    .tc { color: #e6edf3; }
    .tc-head { position: absolute; left: 110px; top: 64px; width: 1700px; display: grid; gap: 10px; }
    .tc-head .kicker { color: #79c0ff; font-size: 30px; letter-spacing: .08em; }
    .tc-head h2 { margin: 0; font: 700 84px/1.05 var(--display); color: #f0f6fc; }
    .tc-lede { margin: 0; min-height: 44px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .tc-line { position: absolute; left: 110px; top: 292px; width: 1700px; height: 236px; }
    .tc-st { position: absolute; top: 0; width: 300px; height: 170px; box-sizing: border-box; padding: 18px 20px;
      display: grid; align-content: start; gap: 8px; border-radius: 18px; background: #0b1426d9;
      box-shadow: inset 0 0 0 2px #1f3a66; transition: box-shadow .35s, background .35s; }
    .tc-st b { display: flex; align-items: center; gap: 12px; color: #f0f6fc; font: 700 34px/1.1 var(--sans); white-space: nowrap; }
    .tc-st b svg { width: 36px; height: 36px; flex: none; }
    .tc-st span { color: #8b949e; font: 500 30px/1.2 var(--mono); }
    .tc-st.on { background: #0d2a57; box-shadow: inset 0 0 0 3px #79c0ff; }
    .tc-st.on span { color: #cae8ff; }
    .tc-belt { position: absolute; left: 0; right: 0; top: 196px; height: 12px; border-radius: 6px;
      background: repeating-linear-gradient(90deg, #1f3a66 0 24px, #0d419d 24px 48px); }
    .active .tc-belt { animation: tc-belt 1.2s linear infinite; background-size: 48px 12px; }
    @keyframes tc-belt { to { background-position: 48px 0; } }
    .tc-tok { position: absolute; top: 174px; width: 170px; height: 56px; box-sizing: border-box; display: flex;
      align-items: center; justify-content: center; gap: 10px; border-radius: 12px; background: #4493f8;
      color: #ffffff; font: 700 30px/1 var(--mono); box-shadow: 0 6px 24px #0008;
      transition: left 1.6s cubic-bezier(.45,.05,.3,1); }
    .tc-tok svg { width: 30px; height: 30px; }
    .tc-bar { position: absolute; left: 110px; top: 556px; width: 1700px; opacity: .35; transition: opacity .5s; }
    .tc.tc-s2 .tc-bar { opacity: 1; }
    .tc-bar-head { display: flex; align-items: center; gap: 16px; color: #f0f6fc; font: 700 34px/1.1 var(--sans); }
    .tc-bar-head svg { width: 36px; height: 36px; flex: none; }
    .tc-tally { margin-left: auto; color: #cae8ff; font: 600 34px/1 var(--mono); font-variant-numeric: tabular-nums; }
    .tc-track { position: relative; margin-top: 14px; height: 84px; border-radius: 12px; background: #0b1426;
      box-shadow: inset 0 0 0 2px #1f3a66; }
    .tc-seg { position: absolute; top: 0; bottom: 0; box-sizing: border-box; display: grid; place-items: center;
      border-right: 4px solid #091836; color: #091836; font: 800 40px/1 var(--mono); font-variant-numeric: tabular-nums;
      transform: scaleX(0); transform-origin: left; transition: transform .5s ease-out; outline: none; }
    .tc-seg:first-child { border-radius: 12px 0 0 12px; }
    .tc-seg:last-child { border-radius: 0 12px 12px 0; border-right: 0; }
    .tc.tc-s2 .tc-seg { transform: none; transition-delay: calc(var(--i) * 160ms); }
    .tc-seg:focus-visible { box-shadow: 0 0 0 4px #f0f6fc; z-index: 2; }
    .tc-tip { position: absolute; z-index: 3; bottom: calc(100% + 14px); left: 50%; transform: translateX(-50%);
      padding: 10px 16px; border-radius: 10px; background: #161b22; box-shadow: 0 0 0 2px #4493f8, 0 12px 40px #000c;
      color: #f0f6fc; font: 500 30px/1.2 var(--sans); white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .2s; }
    .tc-seg:first-child .tc-tip { left: 0; transform: none; }
    .tc-seg:nth-last-child(-n+2) .tc-tip { left: auto; right: 0; transform: none; }
    .tc.tc-s2 .tc-seg:hover .tc-tip, .tc.tc-s2 .tc-seg:focus-visible .tc-tip { opacity: 1; }
    .tc-lab { position: absolute; color: #c9d1d9; font: 500 30px/1.2 var(--sans); white-space: nowrap; transform: translateX(-50%); }
    .tc-lab.end { transform: translateX(-100%); }
    .tc-lab::before { content: ""; position: absolute; left: 50%; top: -12px; width: 2px; height: 10px; background: #4b5d7a; }
    .tc-lab.end::before { left: auto; right: 20px; }
    .tc-lab.b::before { top: -54px; height: 52px; }
    .tc-runs { position: absolute; left: 110px; top: 806px; width: 1700px; height: 96px; display: flex; align-items: center;
      gap: 16px; opacity: 0; transform: translateY(20px); transition: opacity .5s, transform .5s; }
    .tc.tc-s3 .tc-runs { opacity: 1; transform: none; }
    .tc-runs > b { color: #f0f6fc; font: 700 34px/1.1 var(--sans); white-space: nowrap; margin-right: 6px; }
    .tc-run { box-sizing: border-box; height: 64px; padding: 0 16px; display: flex; align-items: center; gap: 8px;
      border-radius: 12px; background: #0d2a57; box-shadow: inset 0 0 0 2px #79c0ff; color: #f0f6fc;
      font: 600 30px/1 var(--mono); white-space: nowrap; }
    .tc-run svg { width: 30px; height: 30px; }
    .tc-off { margin-left: auto; box-sizing: border-box; height: 96px; display: flex; align-items: center; gap: 18px;
      padding: 0 22px 0 14px; border: 3px dashed #79c0ff; border-radius: 18px; background: #0b142699; }
    .tc-off .bg-lcd { flex: none; }
    .tc-off b { display: block; color: #f0f6fc; font: 700 30px/1.15 var(--sans); white-space: nowrap; }
    .tc-off span { display: block; color: #8b949e; font: 500 30px/1.15 var(--sans); white-space: nowrap; }
    .tc-foot { position: absolute; left: 110px; top: 914px; width: 1700px; display: flex; align-items: center; gap: 18px;
      color: #8b949e; font: 500 30px/1.2 var(--mono); white-space: nowrap; }
    .tc .bg-tag { font-size: 30px; padding: 4px 14px; color: #cae8ff; border-color: #79c0ff99; }
    .tc-foot .tc-ev { margin-left: auto; }
    body.light .tc { color: #1f2328; }
    body.light .tc-head h2, body.light .tc-st b, body.light .tc-bar-head, body.light .tc-runs > b,
    body.light .tc-off b, body.light .tc-run { color: #1f2328; }
    body.light .tc-lede, body.light .tc-lab { color: #31373d; }
    body.light .tc-head .kicker, body.light .tc-tally, body.light .tc-st.on span { color: #0d419d; }
    body.light .tc-st, body.light .tc-track, body.light .tc-off { background: #f6f8faee; }
    body.light .tc-st.on, body.light .tc-run { background: #ddf4ff; }
    body.light .tc-st span, body.light .tc-off span, body.light .tc-foot { color: #59636e; }
    body.light .tc .bg-tag { color: #0d419d; border-color: #0d419d99; }
    body.light .tc-off { border-color: #0d419d; }
    @media (prefers-reduced-motion: reduce) {
      .active .tc-belt { animation: none; }
      .tc-st, .tc-tok, .tc-bar, .tc-seg, .tc-runs { transition: none !important; }
    }
    html.motion-off .active .tc-belt { animation: none; }
    html.motion-off .tc-st, html.motion-off .tc-tok, html.motion-off .tc-bar,
    html.motion-off .tc-seg, html.motion-off .tc-runs { transition: none !important; }
  `,
  build: ({ h, lcd, sound }) => {
    const D = window.CracktroDeck, aw = D.aw;
    // .github/workflows/tests.yml at 8698d54; test counts = `def test_` per tests/test_*.py at 254a049 (snapshot 2026-12-10).
    const STATIONS = [
      { icon: "branch", name: "Trigger", sub: "push · PR\nread-only" },
      { icon: "lock", name: "Checkout", sub: "pinned SHA\nno saved token" },
      { icon: "package", name: "Python", sub: "setup-python\nversion 3.12" },
      { icon: "tasklist", name: "unittest", sub: "discover tests\n10-min cap" },
      { icon: "shieldCheck", name: "Result", sub: "host suite\npass or fail" },
    ];
    const APPS_TESTS = [
      { name: "Quantum Diffusion", n: 64, files: "test_quantum_diffusion.py 47 + test_quantum_firefly.py 17", row: "a" },
      { name: "MicroCode", n: 52, files: "test_microcode.py 52", row: "b" },
      { name: "Tiny Inference", n: 32, files: "test_tiny_inference.py 32", row: "a" },
      { name: "Factory Mindset", n: 16, files: "test_factory_mindset.py 16", row: "b" },
      { name: "deploy_all.py", n: 12, files: "test_deploy_all.py 12", row: "a", end: true },
    ];
    const TOTAL = APPS_TESTS.reduce((a, x) => a + x.n, 0);
    // raw/tests-runs.json: every recorded Tests run, oldest first, all on 2026-10-28.
    const RUNS = ["push", "PR", "push", "PR", "push"];
    const W = 1700, STW = 300, GAP = (W - STATIONS.length * STW) / (STATIONS.length - 1), TOK = 170;
    const TOK_AT = [0, 3, 3, 4];
    const LIT = [[0], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4]];
    const LEDE = [
      "A push or pull request starts one job with read-only permissions.",
      "It checks out, installs Python 3.12 and runs everything in tests/.",
      `${TOTAL} test cases replay four apps and the deployer on a stock runner.`,
      "All five recorded runs passed, yet none of them touched a badge.",
    ];
    const TALLY = ["", "", `${TOTAL} tests · 6 files`, `${TOTAL} tests · 6 files`];
    const DESC = [
      "A conveyor of five stations left to right: Trigger, Checkout, Python 3.12, unittest, Result. A push token sits at Trigger, which is lit: push, pull request or manual dispatch, contents read-only.",
      "The token rides the belt through Checkout (pinned action, no saved token) and Python 3.12 to the unittest station.",
      `A stacked bar fills with ${TOTAL} test cases by app: Quantum Diffusion 64, MicroCode 52, Tiny Inference 32, Factory Mindset 16, deploy_all.py 12.`,
      "The token reaches Result. Five run chips, push, PR, push, PR, push, each marked passed. Off the line, a dashed badge station reads: not in CI.",
    ];
    const icon = (name, fill) => { const g = aw.iconSvg(name, fill); g.setAttribute("aria-hidden", "true"); return g; };
    const x = i => i * (STW + GAP);

    const stations = STATIONS.map((s, i) => h("div", { class: "tc-st", style: { left: `${x(i)}px` } },
      h("b", {}, icon(s.icon, "#79c0ff"), s.name),
      ...s.sub.split("\n").map(t => h("span", {}, t))));
    const tok = h("div", { class: "tc-tok", "aria-hidden": "true" }, icon("branch", "#ffffff"), "push");
    const line = h("div", { class: "tc-line", role: "img", "aria-label": DESC[0] },
      ...stations, h("div", { class: "tc-belt", "aria-hidden": "true" }), tok);

    let acc = 0;
    const segs = [], labs = [];
    APPS_TESTS.forEach((a, i) => {
      const left = acc / TOTAL * W, wid = a.n / TOTAL * W;
      acc += a.n;
      const tint = ["#cae8ff", "#79c0ff", "#4493f8", "#a5d6ff", "#58a6ff"][i];
      segs.push(h("div", { class: "tc-seg", tabindex: "0", role: "listitem", "aria-label": `${a.name}: ${a.n} tests (${a.files})`,
        style: { left: `${left}px`, width: `${wid}px`, background: tint, "--i": i } },
        h("span", { "aria-hidden": "true" }, String(a.n)),
        h("span", { class: "tc-tip", "aria-hidden": "true" }, a.files)));
      labs.push(h("span", { class: `tc-lab ${a.row}${a.end ? " end" : ""}`, "aria-hidden": "true",
        style: { left: `${a.end ? W : left + wid / 2}px`, top: `${a.row === "a" ? 150 : 192}px` } }, a.name));
    });
    const tally = h("span", { class: "tc-tally" }, "");
    const bar = h("div", { class: "tc-bar" },
      h("div", { class: "tc-bar-head" }, icon("tasklist", "#79c0ff"), "Test cases by app", tally),
      h("div", { class: "tc-track", role: "list", "aria-label": `${TOTAL} test cases by app` }, ...segs),
      ...labs);

    const scr = lcd({ w: 40, h: 22, scale: 4, label: "Badge screen, not exercised in CI" });
    if (scr.ctx) { scr.cls("#04110a"); scr.rect(0, 0, 40, 1, "#1fa5b0"); scr.center("NOT", 4, "#56d4dd"); scr.center("IN CI", 12, "#56d4dd"); }
    const runs = h("div", { class: "tc-runs" },
      h("b", {}, "5 of 5 runs passed"),
      ...RUNS.map((r, i) => h("span", { class: "tc-run", "aria-label": `Run ${i + 1}: ${r}, passed` }, icon("check", "#79c0ff"), r)),
      h("div", { class: "tc-off" }, scr.el,
        h("div", {}, h("b", {}, "Badge: not in CI"), h("span", {}, "screen, buttons, radio"))));

    const ev = D.evidence({
      kind: "yaml",
      title: "The Tests workflow",
      file: ".github/workflows/tests.yml",
      first: 3,
      lines: [
        "on:",
        "  push:",
        "  pull_request:",
        "  workflow_dispatch:",
        "",
        "permissions:",
        "  contents: read",
        "",
        "jobs:",
        "  tests:",
        "    name: Host regression tests",
        "    runs-on: ubuntu-latest",
        "    timeout-minutes: 10",
        "    steps:",
        "      - name: Check out repository",
        "        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1",
        "        with:",
        "          persist-credentials: false",
        "      - name: Set up Python",
        "        uses: actions/setup-python@6d4fd22b20465ccc0f7354476588e8df7c9ca0e0 # v7.1.0",
        "        with:",
        "          python-version: \"3.12\"",
        "      - name: Run host regression suite",
        "        run: python3 -m unittest discover -s tests -v",
      ],
      mark: [4, 5, 9, 20, 24, 26],
      note: "Every push and pull request runs one job: read-only token, pinned actions, Python 3.12, then unittest over tests/. Nothing in it talks to a badge.",
      href: "https://github.com/pelikhan/badger/blob/8698d541df2dc4bc6a7f713af7be975dd2336506/.github/workflows/tests.yml?plain=1#L3-L26",
    });
    ev.classList?.add("tc-ev");

    const lede = h("p", { class: "tc-lede" }, LEDE[0]);
    const el = h("section", { class: "slide tc" },
      h("header", { class: "tc-head" },
        h("div", { class: "kicker" }, "Tests workflow · tests.yml"),
        h("h2", {}, "176 tests run on every push"),
        lede),
      line, bar, runs,
      h("div", { class: "tc-foot" },
        h("span", { class: "bg-tag" }, "MEASURED · 5 runs"),
        h("span", {}, "all on 2026-10-28 · tests at 254a049 · snapshot 2026-12-10"),
        ev));

    const LAST = 3;
    let step = 0;
    const show = st => {
      step = st;
      for (let k = 1; k <= LAST; k++) el.classList.toggle(`tc-s${k}`, st >= k);
      stations.forEach((s, i) => s.classList.toggle("on", LIT[st].includes(i)));
      tok.style.left = `${x(TOK_AT[st]) + (STW - TOK) / 2}px`;
      lede.textContent = LEDE[st];
      tally.textContent = TALLY[st];
      line.setAttribute("aria-label", DESC.slice(0, Math.min(st, 1) + 1).concat(st >= 3 ? [DESC[3]] : []).join(" "));
    };
    show(0);
    return {
      id: "tests-ci",
      group: "automation",
      notes:
        "What: A push rides a conveyor through the Tests job: trigger, checkout, Python 3.12, unittest, result. The bar splits 176 host test cases by app; the chips are all five recorded runs.\nWhy: A CI runner has no badge, so the tests stub the firmware and check app logic and the deployer. Five passes on one day is a small sample, and no test drives the real screen, buttons or radio.\nWhen: Use this when your hardware is not in CI: test the logic on every push, then check the device by hand.",
      el,
      enter(dir) { show(dir < 0 ? LAST : 0); },
      onNext() {
        if (step >= LAST) return false;
        show(step + 1);
        if (step === LAST) sound.ok?.(); else sound.blip?.();
        return true;
      },
      onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      steps() { return [step, LAST]; },
      describe(st) { return `${LEDE[st]} ${DESC[st]}`; },
      still() { show(LAST); },
    };
  },
});
