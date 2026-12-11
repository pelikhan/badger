// 11 of 12 PRs merged: a 12-unit pull-request chart. Units drop in, fill by merge state, gain an author glyph,
// then two empty lanes show that no issues were filed and no agentic workflows exist. Measured: refresh/one-plus-agent.md.
window.CracktroDeck.slide({
  id: "one-plus-agent",
  css: `
    .pa { color: #e6edf3; }
    .pa-head { position: absolute; left: 110px; top: 64px; width: 1700px; display: grid; gap: 10px; }
    .pa-head .kicker { color: #79c0ff; font-size: 30px; letter-spacing: .08em; }
    .pa-head h2 { margin: 0; font: 700 84px/1.05 var(--display); color: #f0f6fc; }
    .pa-lede { margin: 0; min-height: 44px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .pa-lane { position: absolute; left: 110px; width: 1700px; box-sizing: border-box; border-radius: 22px;
      background: #0b1426d9; box-shadow: inset 0 0 0 2px #1f3a66; }
    .pa-prs { top: 286px; height: 444px; }
    .pa-lane-head { position: absolute; left: 40px; right: 40px; top: 22px; display: flex; align-items: center; gap: 16px;
      font: 700 34px/1.1 var(--sans); color: #f0f6fc; white-space: nowrap; }
    .pa-lane-head svg { width: 40px; height: 40px; flex: none; }
    .pa-tally { margin-left: auto; color: #cae8ff; font: 600 34px/1 var(--mono); font-variant-numeric: tabular-nums; }
    .pa-row { position: absolute; left: 40px; top: 136px; display: flex; gap: 16px; }
    .pa-u { position: relative; width: 120px; display: grid; justify-items: center; gap: 10px; outline: none; }
    .pa-flag { position: absolute; top: -50px; left: 50%; transform: translateX(-50%); padding: 2px 12px;
      border: 2px dashed #79c0ff; border-radius: 8px; color: #cae8ff; font: 600 30px/1.1 var(--mono);
      opacity: 0; transition: opacity .4s; white-space: nowrap; }
    .pa-box { box-sizing: border-box; width: 120px; height: 120px; border-radius: 16px; display: grid; place-items: center;
      background: #0d1117; border: 3px solid #3d4b63; transition: background .45s, border-color .45s; }
    .pa-box svg { width: 56px; height: 56px; }
    .pa-box .pa-ic-merge { display: none; }
    .pa-num { color: #8b949e; font: 600 30px/1 var(--mono); font-variant-numeric: tabular-nums; }
    .pa-who { height: 48px; opacity: 0; transition: opacity .45s; }
    .pa-who svg { width: 48px; height: 48px; }
    .pa-agentnote { position: absolute; right: 40px; top: 384px; color: #cae8ff; font: 500 30px/1.1 var(--sans);
      opacity: 0; transition: opacity .45s; white-space: nowrap; }
    .pa-tip { position: absolute; z-index: 3; bottom: calc(100% + 64px); left: 50%; transform: translateX(-50%);
      padding: 10px 16px; border-radius: 10px; background: #161b22; box-shadow: 0 0 0 2px #4493f8, 0 12px 40px #000c;
      color: #f0f6fc; font: 500 30px/1.2 var(--sans); white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .2s; }
    .pa-u:first-child .pa-tip { left: 0; transform: none; }
    .pa-u:last-child .pa-tip, .pa-u:nth-last-child(2) .pa-tip { left: auto; right: 0; transform: none; }
    .pa-u:hover .pa-tip, .pa-u:focus-visible .pa-tip { opacity: 1; }
    .pa-u:focus-visible .pa-box { box-shadow: 0 0 0 4px #f0f6fc; }
    .active .pa-u { animation: pa-drop .55s cubic-bezier(.3,1.3,.4,1) both calc(.35s + var(--i) * 70ms); }
    @keyframes pa-drop { from { opacity: 0; transform: translateY(-90px); } to { opacity: 1; transform: none; } }
    .pa.pa-s1 .pa-u.merged .pa-box { background: #4493f8; border-color: #79c0ff; }
    .pa.pa-s1 .pa-u.merged .pa-ic-pr { display: none; }
    .pa.pa-s1 .pa-u.merged .pa-ic-merge { display: block; }
    .pa.pa-s1 .pa-u.open .pa-box { background: transparent; border: 4px dashed #79c0ff; }
    .pa.pa-s1 .pa-u.open .pa-flag { opacity: 1; }
    .pa.pa-s2 .pa-who, .pa.pa-s2 .pa-agentnote { opacity: 1; }
    .pa.pa-s2 .pa-u.agent .pa-num { color: #f0f6fc; }
    .pa-empties { position: absolute; left: 110px; top: 758px; width: 1700px; display: grid;
      grid-template-columns: 1fr 1fr; gap: 30px; opacity: 0; transform: translateY(24px); transition: opacity .5s, transform .5s; }
    .pa.pa-s3 .pa-empties { opacity: 1; transform: none; }
    .pa-empty { box-sizing: border-box; height: 128px; display: grid; grid-template-columns: 56px minmax(0, 1fr) auto;
      align-items: center; gap: 22px; padding: 0 36px; border: 3px dashed #3d4b63; border-radius: 22px; background: #0b142699; }
    .pa-empty svg { width: 52px; height: 52px; }
    .pa-empty b { display: block; color: #f0f6fc; font: 700 34px/1.15 var(--sans); }
    .pa-empty span { display: block; color: #8b949e; font: 500 30px/1.2 var(--sans); white-space: nowrap; }
    .pa-zero { color: #cae8ff; font: 800 84px/1 var(--display); font-variant-numeric: tabular-nums; }
    .pa-foot { position: absolute; left: 110px; top: 916px; width: 1700px; display: grid; gap: 8px;
      color: #8b949e; font: 500 30px/1.25 var(--mono); }
    .pa-foot > div { display: flex; align-items: center; gap: 18px; white-space: nowrap; }
    .pa .bg-tag { font-size: 30px; padding: 4px 14px; color: #cae8ff; border-color: #79c0ff99; }
    body.light .pa { color: #1f2328; }
    body.light .pa-head h2, body.light .pa-lane-head, body.light .pa-empty b { color: #1f2328; }
    body.light .pa-lede { color: #31373d; }
    body.light .pa-head .kicker, body.light .pa-tally, body.light .pa-agentnote, body.light .pa-zero { color: #0d419d; }
    body.light .pa-lane, body.light .pa-empty { background: #f6f8faee; }
    body.light .pa-box { background: #ffffff; border-color: #8c959f; }
    body.light .pa-num, body.light .pa-empty span, body.light .pa-foot { color: #59636e; }
    body.light .pa .bg-tag { color: #0d419d; border-color: #0d419d99; }
    body.light .pa-flag { color: #0d419d; border-color: #0d419d; }
    body.light .pa.pa-s1 .pa-u.open .pa-box { border-color: #0d419d; }
    body.light .pa.pa-s2 .pa-u.agent .pa-num { color: #1f2328; }
    @media (prefers-reduced-motion: reduce) {
      .active .pa-u { animation: none; }
      .pa-box, .pa-who, .pa-flag, .pa-agentnote, .pa-empties { transition: none; }
    }
    html.motion-off .pa-box, html.motion-off .pa-who, html.motion-off .pa-flag,
    html.motion-off .pa-agentnote, html.motion-off .pa-empties { transition: none; }
  `,
  build: ({ h, sound }) => {
    const aw = window.CracktroDeck.aw;
    // gh pr list -R "$REPO" --state all (snapshot 2026-12-10): PR #8 is open; PR #12 is the Copilot coding agent's.
    const N = 12, OPEN = new Set([8]), AGENT = new Set([12]);
    const LEDE = [
      "Twelve pull requests carried the whole collection in.",
      "Eleven merged; one is still open.",
      "One came from the Copilot coding agent; eleven from the maintainer.",
      "Nobody filed an issue, and no agentic workflow runs here yet.",
    ];
    const TALLY = ["12 opened", "11 merged · 1 open", "11 maintainer · 1 agent", "11 maintainer · 1 agent"];
    const DESC = [
      "Unit chart: twelve pull request squares, numbered 1 to 12, all opened.",
      "Eleven squares fill solid blue with a merge icon; square 8 stays a dashed outline marked open.",
      "Under each square an author glyph: a person for squares 1 to 11, the Copilot mark under square 12. The Copilot cloud agent ran twice and both runs succeeded.",
      "Below the chart, two empty dashed lanes: issues filed, 0; agentic workflows, 0.",
    ];
    const icon = (name, fill, cls) => { const g = aw.iconSvg(name, fill); g.setAttribute("aria-hidden", "true"); if (cls) g.classList.add(cls); return g; };

    const units = Array.from({ length: N }, (_, i) => {
      const n = i + 1, open = OPEN.has(n), agent = AGENT.has(n);
      const tip = h("span", { class: "pa-tip", "aria-hidden": "true" });
      const u = h("div", { class: `pa-u ${open ? "open" : "merged"}${agent ? " agent" : ""}`, role: "listitem", tabindex: "0", style: { "--i": i } },
        open ? h("span", { class: "pa-flag", "aria-hidden": "true" }, "open") : null,
        h("div", { class: "pa-box", "aria-hidden": "true" }, icon("pr", "#8b949e", "pa-ic-pr"), icon("merge", "#ffffff", "pa-ic-merge")),
        h("span", { class: "pa-num", "aria-hidden": "true" }, `#${n}`),
        h("div", { class: "pa-who", "aria-hidden": "true" }, agent ? icon("copilot", "#79c0ff") : icon("person", "#8b949e")),
        tip);
      return { u, tip, n, open, agent };
    });
    const label = step => units.forEach(({ u, tip, n, open, agent }) => {
      const parts = [`PR #${n}`];
      if (step >= 1) parts.push(open ? "open" : "merged");
      if (step >= 2) parts.push(agent ? "by the coding agent" : "by the maintainer");
      const s = parts.join(" · ");
      tip.textContent = s;
      u.setAttribute("aria-label", s);
    });

    const lede = h("p", { class: "pa-lede" }, LEDE[0]);
    const tally = h("span", { class: "pa-tally" }, TALLY[0]);
    const chart = h("div", { class: "pa-lane pa-prs", role: "group", "aria-label": DESC[0] },
      h("div", { class: "pa-lane-head" }, icon("pr", "#79c0ff"), "Pull requests", tally),
      h("div", { class: "pa-row", role: "list", "aria-label": "12 pull requests" }, ...units.map(x => x.u)),
      h("div", { class: "pa-agentnote" }, "Copilot cloud agent: 2 runs, both succeeded"));
    const empty = (name, title, sub) => h("div", { class: "pa-empty" },
      icon(name, "#8b949e"),
      h("div", {}, h("b", {}, title), h("span", {}, sub)),
      h("span", { class: "pa-zero" }, "0"));
    const empties = h("div", { class: "pa-empties" },
      empty("issue", "Issues filed", "the tracker lane stays empty"),
      empty("tasklist", "Agentic workflows", "Actions run tests and Pages only"));
    const el = h("section", { class: "slide pa" },
      h("header", { class: "pa-head" },
        h("div", { class: "kicker" }, "Repository activity · pull requests"),
        h("h2", {}, "11 of 12 PRs merged"),
        lede),
      chart,
      empties,
      h("div", { class: "pa-foot" },
        h("div", {}, h("span", { class: "bg-tag" }, "MEASURED · n = 12 PRs"), "window 2026-09-28 to 2026-10-28 · snapshot 2026-12-10"),
        h("div", {}, "Sources: gh pr list, gh issue list, Actions runs · counts, not effort")));

    const LAST = 3;
    let step = 0;
    const show = st => {
      step = st;
      for (let k = 1; k <= LAST; k++) el.classList.toggle(`pa-s${k}`, st >= k);
      lede.textContent = LEDE[st];
      tally.textContent = TALLY[st];
      chart.setAttribute("aria-label", DESC.slice(0, Math.min(st, 2) + 1).join(" "));
      label(st);
    };
    show(0);
    return {
      id: "one-plus-agent",
      group: "automation",
      notes:
        "What: Each square is one pull request, numbered in order. Steps fill the merged ones, mark who wrote each, then show the empty issue and agentic-workflow lanes. All counts are measured from GitHub for the window on screen.\nWhy: The whole collection arrived as twelve small, reviewable PRs; one came from the Copilot coding agent. Counts say nothing about effort or quality, and one agent PR is not the agent's share of the work.\nWhen: Use this as the baseline before asking which checks keep these PRs safe to merge.",
      el,
      enter(dir) { show(dir < 0 ? LAST : 0); },
      onNext() {
        if (step >= LAST) return false;
        show(step + 1);
        if (step === 1) sound.ok?.(); else sound.blip?.();
        return true;
      },
      onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      steps() { return [step, LAST]; },
      describe(st) { return `${LEDE[st]} ${DESC[st]}`; },
      still() { show(LAST); },
    };
  },
});
