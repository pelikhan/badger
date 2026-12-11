// Every app deploys on its own: a customs dock. Each app folder is a sealed crate on the host side; deploy_all.py's
// discovery checks are the customs line; the BADGER volume is the far dock. Step 1 turns back illustrative bad
// crates (reserved name, icon.png, symlink, no __init__.py); step 2 sends the four clean crates across one at a time.
window.CracktroDeck.slide({
  id: "app-contract",
  css: `
    .apc { color: #e6edf3; }
    .apc-head { position: absolute; left: 110px; top: 64px; width: 1700px; display: grid; gap: 10px; }
    .apc-head .kicker { color: #79c0ff; font-size: 30px; }
    .apc-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .apc-lede { margin: 0; min-height: 40px; color: #c9d1d9; font: 500 32px/1.25 var(--sans); }
    .apc-map { position: absolute; left: 110px; top: 300px; width: 1700px; height: 548px; overflow: visible; }
    .apc-map text { font-family: var(--mono); font-size: 30px; fill: #c9d1d9; }
    .apc-zone { fill: #0d1a33b3; stroke: #30476e; stroke-width: 2; }
    .apc-ztitle { fill: #8b949e !important; font-weight: 600; letter-spacing: .02em; }
    .apc-ztitle tspan.b { fill: #79c0ff; }
    .apc-line { stroke: #79c0ff; stroke-width: 4; stroke-dasharray: 14 10; }
    .apc-post { fill: #0d419d; stroke: #79c0ff; stroke-width: 2; transition: fill .2s; }
    .apc-post.on { fill: #79c0ff; }
    .apc-slot rect { fill: none; stroke: #30476e; stroke-width: 2; stroke-dasharray: 10 8; }
    .apc-slot text { fill: #8b949e !important; }
    .apc-crate rect.box { fill: #10284f; stroke: #4493f8; stroke-width: 3; }
    .apc-crate .rib { stroke: #4493f855; stroke-width: 2; }
    .apc-crate text.nm { fill: #f0f6fc; font-weight: 700; font-size: 32px; }
    .apc-crate text.mf { fill: #cae8ff; text-anchor: end; }
    .apc-crate.home rect.box { fill: #163a6e; stroke: #cae8ff; }
    .apc-bad rect.box { fill: #2a1a0e; stroke: #f0883e; stroke-width: 3; stroke-dasharray: 12 8; }
    .apc-bad text.nm { fill: #f0f6fc; font-weight: 700; font-size: 32px; }
    .apc-bad text.mf { fill: #ffb77c; text-anchor: end; font-weight: 600; }
    .apc-stamp rect { fill: #f0883e; }
    .apc-stamp text { fill: #1a0f05 !important; font-weight: 800; text-anchor: middle; letter-spacing: .06em; }
    .apc-tests rect { fill: #0d419d; stroke: #79c0ff; stroke-width: 3; }
    .apc-tests text { fill: #f0f6fc !important; font-weight: 700; }
    .apc-tests text tspan.n { fill: #79c0ff; }
    .apc-map .fade { transition: opacity .4s; }
    .apc-rules { position: absolute; left: 110px; top: 872px; width: 1700px; display: flex; align-items: center; gap: 16px;
      flex-wrap: nowrap; white-space: nowrap; }
    .apc-rules > b { margin-right: 6px; color: #8b949e; font: 600 30px/1 var(--mono); }
    .apc-rule { padding: 10px 14px; border-radius: 10px; border: 2px solid #30476e; color: #8b949e;
      font: 600 30px/1 var(--mono); transition: color .25s, border-color .25s, background .25s; }
    .apc-rule.on { color: #ffd2ab; border-color: #f0883e; background: #3a200c; }
    .apc-rule.armed { color: #cae8ff; border-color: #4493f8; }
    .apc-foot { position: absolute; left: 110px; top: 966px; width: 1700px; display: flex; align-items: center; gap: 20px;
      color: #8b949e; font: 500 30px/1.2 var(--sans); white-space: nowrap; }
    .apc-foot .bg-tag { font-size: 30px; padding: 6px 12px; }
    @media (prefers-reduced-motion: reduce) { .apc-map .fade, .apc-rule, .apc-post { transition: none; } }
  `,
  build: ({ h, s, illustrative, APPS, sound }) => {
    const D = window.CracktroDeck;
    // Geometry of the 1700x548 map, drawn 1:1 on the stage.
    const ROW = i => 66 + i * 94, CH = 80, CW = 600, X0 = 20, LINE = 850, CROSS = 1060, TO_LINE = LINE - 10 - (X0 + CW);
    // deploy_all.py discover_apps() refusals (tools/deploy_all.py:53-80), in the order the strip lists them.
    const RULES = ["✕ symlink", "✕ reserved/unsafe name", "✕ no __init__.py", "✕ icon.png"];
    // Illustrative bad folders, one per rule; none is a real folder or a recorded rejection.
    const BAD = [
      { nm: "menu", mf: "reserved name", rule: 1 },
      { nm: "my_app", mf: "+ icon.png", rule: 3 },
      { nm: "my_app", mf: "symlink →", rule: 0 },
      { nm: "my_app", mf: "no __init__.py", rule: 2 },
    ];
    const LEDE = [
      "One sealed folder per app: badge/apps/<name> on the host lands in /system/apps/<name>.",
      "Before any copy, deploy_all.py turns back a folder that breaks the contract.",
      "Clean folders cross one by one, with no shared library; 12 host tests pin the rules.",
    ];
    const LABEL = [
      "Four app folders on the host side, each with its own __init__.py, face empty /system/apps slots on the BADGER volume across the deploy_all.py line.",
      "An illustrative bad folder (reserved name, icon.png, symlink or missing __init__.py) reaches the deploy_all.py line and is refused.",
      "The four clean app folders cross the line one at a time into /system/apps; a stamp reads 12 host tests pin the rules.",
    ];

    const crate = (cls, nm, mf) => {
      const name = s("text", { class: "nm", x: X0 + 24, y: 52 }, nm);
      const man = s("text", { class: "mf", x: X0 + CW - 22, y: 51 }, mf);
      const g = s("g", { class: cls },
        s("rect", { class: "box", x: X0, y: 0, width: CW, height: CH, rx: 10 }),
        ...[0, 1, 2].map(k => s("line", { class: "rib", x1: X0 + 8 + k * 6, y1: 10, x2: X0 + 8 + k * 6, y2: CH - 10 })),
        name, man);
      return { g, name, man };
    };
    const crates = APPS.map((a, i) => {
      const c = crate("apc-crate", a.dir, "__init__.py");
      c.y = ROW(i);
      c.g.setAttribute("transform", `translate(0 ${c.y})`);
      return c;
    });
    const bad = crate("apc-bad fade", BAD[0].nm, BAD[0].mf);
    const BY = ROW(4);
    const slots = APPS.map((a, i) => s("g", { class: "apc-slot", transform: `translate(${CROSS} ${ROW(i)})` },
      s("rect", { x: X0, y: 0, width: CW, height: CH, rx: 10 }),
      s("text", { x: X0 + 22, y: 51 }, `/system/apps/${a.dir}`)));
    const posts = [0, 1, 2, 3, 4].map(i => s("rect", { class: "apc-post", x: LINE - 9, y: ROW(i) + 22, width: 18, height: 36, rx: 4 }));
    const stamp = s("g", { class: "apc-stamp fade", transform: `translate(${LINE + 135} ${BY + 12})`, opacity: 0 },
      s("rect", { x: -120, y: 0, width: 240, height: 56, rx: 8 }),
      s("text", { x: 0, y: 39 }, "✕ REFUSED"));
    const tests = s("g", { class: "apc-tests fade", transform: `translate(${CROSS} ${BY})`, opacity: 0 },
      s("rect", { x: X0, y: 0, width: CW, height: CH, rx: 10 }),
      s("text", { x: X0 + 24, y: 51 }, s("tspan", { class: "n" }, "12"), " host tests pin the rules"));

    const map = s("svg", { class: "apc-map", viewBox: "0 0 1700 548", role: "img", "aria-label": LABEL[0] },
      s("rect", { class: "apc-zone", x: 0, y: 50, width: 640, height: 490, rx: 18 }),
      s("rect", { class: "apc-zone", x: CROSS, y: 50, width: 640, height: 490, rx: 18 }),
      s("text", { class: "apc-ztitle", x: 20, y: 34 }, "HOST · ", s("tspan", { class: "b" }, "badge/apps/")),
      s("text", { class: "apc-ztitle", x: LINE, y: 34, "text-anchor": "middle" }, s("tspan", { class: "b" }, "deploy_all.py")),
      s("text", { class: "apc-ztitle", x: CROSS + 20, y: 34 }, "BADGER · ", s("tspan", { class: "b" }, "/system/apps/")),
      s("line", { class: "apc-line", x1: LINE, y1: 50, x2: LINE, y2: 540 }),
      ...posts, ...slots, tests, bad.g, ...crates.map(c => c.g), stamp);

    const rules = RULES.map(r => h("span", { class: "apc-rule" }, r));
    const lede = h("p", { class: "apc-lede" }, LEDE[0]);
    const ev = D.evidence({
      kind: "markdown",
      title: "The app contract",
      file: "AGENTS.md",
      first: 44,
      lines: [
        "- Use lowercase path-safe app names, preferably `snake_case`. Do not use the",
        "  reserved names `menu` or `startup`.",
        "- Each app needs its own entry point, documentation, and assets. Avoid",
        "  dependencies on sibling apps or new shared runtime libraries.",
        "- Never create, include, load, or deploy `icon.png` in apps. Remove any",
        "  scaffold-generated `icon.png`; custom app icons are not required.",
      ],
      mark: [45, 46, 47, 48],
      note: "The contract the crates obey: reserved names, no shared runtime and no icon.png; tools/deploy_all.py enforces it before copying.",
      href: "https://github.com/pelikhan/badger/blob/8c7ef1cb160f19a8adc8fb558fbcfdf735a8968e/AGENTS.md?plain=1#L44-L49",
    });
    const el = h("section", { class: "slide apc" },
      h("header", { class: "apc-head" },
        h("div", { class: "kicker" }, "App contract · AGENTS.md + deploy_all.py"),
        h("h2", {}, "Every app deploys on its own"),
        lede),
      map,
      h("div", { class: "apc-rules" }, h("b", {}, "deploy_all.py refuses"), ...rules),
      h("div", { class: "apc-foot" },
        illustrative("ILLUSTRATIVE · bad folders"),
        h("span", {}, "Sources: AGENTS.md, tools/deploy_all.py, 12 tests at 254a049"),
        ev));

    // Step clock: BAD_T per refused folder (step 1 loop), MOVE per crossing crate, GAP between crossings (step 2).
    const BAD_T = 2600, MOVE = 700, GAP = 820, CROSS_END = (APPS.length - 1) * GAP + MOVE;
    const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
    let step = 0, t0 = 0, lastBad = -1;
    const setBad = i => {
      if (i === lastBad) return;
      lastBad = i;
      bad.name.textContent = BAD[i].nm;
      bad.man.textContent = BAD[i].mf;
      rules.forEach((r, j) => r.classList.toggle("on", j === BAD[i].rule));
    };
    const place = (g, x, y) => g.setAttribute("transform", `translate(${x.toFixed(1)} ${y})`);
    const lit = (i, on) => posts[i].classList.toggle("on", on);
    const frame = e => {
      const still = D.reducedMotion();
      if (step === 0) {
        crates.forEach((c, i) => { place(c.g, 0, c.y); c.g.classList.remove("home"); lit(i, false); });
        bad.g.setAttribute("opacity", 0); stamp.setAttribute("opacity", 0); tests.setAttribute("opacity", 0);
        rules.forEach(r => r.classList.remove("on", "armed"));
        lit(4, false);
        return;
      }
      if (step === 1) {
        crates.forEach((c, i) => { place(c.g, 0, c.y); c.g.classList.remove("home"); lit(i, false); });
        tests.setAttribute("opacity", 0);
        rules.forEach(r => r.classList.remove("armed"));
        bad.g.setAttribute("opacity", 1);
        if (still) {
          setBad(0); place(bad.g, TO_LINE, BY); stamp.setAttribute("opacity", 1); lit(4, true);
          return;
        }
        const k = (e % BAD_T) / BAD_T;
        setBad(Math.floor(e / BAD_T) % BAD.length);
        // 0-.3 roll to the line, .3-.65 stamped, .65-.9 pushed back, then wait.
        const x = k < .3 ? ease(k / .3) : k < .65 ? 1 : k < .9 ? 1 - ease((k - .65) / .25) : 0;
        place(bad.g, x * TO_LINE, BY);
        const held = k >= .3 && k < .65;
        stamp.setAttribute("opacity", held ? 1 : 0);
        lit(4, held);
        return;
      }
      bad.g.setAttribute("opacity", 0); stamp.setAttribute("opacity", 0); lit(4, false);
      rules.forEach(r => { r.classList.remove("on"); r.classList.add("armed"); });
      const t = still ? CROSS_END : e;
      crates.forEach((c, i) => {
        const k = ease((t - i * GAP) / MOVE);
        place(c.g, k * CROSS, c.y);
        c.g.classList.toggle("home", k >= 1);
        lit(i, k > .1 && k < .9);
      });
      tests.setAttribute("opacity", t >= CROSS_END ? 1 : 0);
    };
    const go = st => {
      step = st; t0 = D.now(); lastBad = -1;
      lede.textContent = LEDE[st];
      map.setAttribute("aria-label", LABEL[st]);
      frame(0);
    };
    return {
      id: "app-contract",
      group: "automation",
      notes:
        "What: Each app folder is a sealed crate; tools/deploy_all.py is the customs line between the host's badge/apps and the badge's /system/apps. The refused folders are illustrative, not recorded rejections.\nWhy: An app with a reserved name, a symlink, a missing __init__.py or an icon.png could clobber the launcher or another app, so the deployer stops before copying anything.\nWhen: Point here when someone asks to share code between apps: the contract says each app carries its own.",
      el,
      enter(dir) { go(dir < 0 ? 2 : 0); },
      onNext() { if (step >= 2) return false; go(step + 1); sound.blip?.(); return true; },
      onPrev() { if (step <= 0) return false; go(step - 1); return true; },
      steps() { return [step, 2]; },
      remaining() { return step === 2 && !D.reducedMotion() ? Math.max(0, CROSS_END - (D.now() - t0)) : 0; },
      tick(t) { frame(Math.max(0, t - t0)); },
      still() { go(2); step = 2; crates.forEach((c, i) => { place(c.g, CROSS, c.y); c.g.classList.add("home"); lit(i, false); }); tests.setAttribute("opacity", 1); },
    };
  },
});
