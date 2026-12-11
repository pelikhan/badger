// Nothing copies until all pass: a launch countdown drawn as a swimlane hand-off loop. Lanes are Human,
// deploy_all.py, the BADGER volume and the Badge; a token relays the work down and back up. Steps: T-3 Disk Mode,
// T-2 pad check (BADGER, never RP2350), T-1 go/no-go preflight of all four apps, an illustrative HOLD, T-0 ignition
// (--write copies one app at a time with backups), an illustrative ABORT with no rollback, then eject and checks.
window.CracktroDeck.slide({
  id: "safe-deploy",
  css: `
    .sd { color: #e6edf3; }
    .sd-head { position: absolute; left: 110px; top: 56px; width: 1700px; display: grid; gap: 10px; }
    .sd-head .kicker { color: #79c0ff; font-size: 30px; }
    .sd-head h2 { margin: 0; max-width: 1320px; font: 700 80px/1.05 var(--display); color: #f0f6fc; white-space: nowrap; }
    .sd-lede { margin: 0; min-height: 40px; color: #c9d1d9; font: 500 32px/1.25 var(--sans); white-space: nowrap; }
    .sd-clock { position: absolute; right: 110px; top: 48px; display: flex; align-items: baseline; gap: 16px; white-space: nowrap; }
    .sd-clock b { font: 700 48px/1 var(--mono); color: #79c0ff; }
    .sd-clock span { font: 600 30px/1.1 var(--mono); color: #c9d1d9; }
    .sd-clock.warn b { color: #f0883e; }
    .sd-map { position: absolute; left: 110px; top: 280px; width: 1700px; height: 610px; overflow: visible; }
    .sd-map text { font-family: var(--mono); font-size: 30px; fill: #c9d1d9; }
    .sd-lane { fill: #0d1a33; fill-opacity: .55; stroke: #22365a; stroke-width: 2; transition: fill-opacity .3s, stroke .3s; }
    .sd-lane.on { fill-opacity: .9; stroke: #4493f8; }
    .sd-lname { fill: #8b949e !important; font-weight: 600; transition: fill .3s; }
    .sd-lane.on + .sd-lname { fill: #cae8ff !important; }
    .sd-sep { stroke: #22365a; stroke-width: 2; }
    .sd-wire { fill: none; stroke: #30476e; stroke-width: 4; stroke-dasharray: 12 10; stroke-linejoin: round; transition: stroke .3s; }
    .sd-wire.hot { stroke: #79c0ff; }
    .sd-node rect { fill: #0b1730; stroke: #30476e; stroke-width: 3; transition: fill .25s, stroke .25s; }
    .sd-node text { fill: #8b949e !important; font-weight: 700; text-anchor: middle; transition: fill .25s; }
    .sd-node.on rect { fill: #163a6e; stroke: #79c0ff; }
    .sd-node.on text { fill: #f0f6fc !important; }
    .sd-pad text { text-anchor: start; }
    .sd-pad .ok { fill: #8b949e !important; }
    .sd-pad .no { fill: #8b949e !important; }
    .sd-pad.on .ok { fill: #cae8ff !important; }
    .sd-pad.on .no { fill: #ffb77c !important; }
    .sd-strike { stroke: #f0883e; stroke-width: 4; opacity: 0; transition: opacity .25s; }
    .sd-pad.cut .sd-strike { opacity: 1; }
    .sd-lt rect { fill: none; stroke: #30476e; stroke-width: 3; transition: fill .25s, stroke .25s; }
    .sd-lt text.ab { fill: #8b949e !important; font-weight: 700; text-anchor: middle; }
    .sd-lt text.nm { fill: #8b949e !important; }
    .sd-lt text.st { fill: #8b949e !important; font-weight: 700; }
    .sd-lt.go rect { fill: #4493f8; stroke: #cae8ff; }
    .sd-lt.go text.ab { fill: #04122b !important; }
    .sd-lt.go text.nm { fill: #e6edf3 !important; }
    .sd-lt.go text.st { fill: #79c0ff !important; }
    .sd-lt.no rect { fill: #f0883e; stroke: #ffd2ab; stroke-dasharray: 8 6; }
    .sd-lt.no text.ab { fill: #1a0f05 !important; }
    .sd-lt.no text.nm { fill: #ffd2ab !important; }
    .sd-lt.no text.st { fill: #f0883e !important; }
    .sd-chip rect { fill: #0b1730; stroke: #30476e; stroke-width: 3; stroke-dasharray: 10 8; }
    .sd-chip text { fill: #8b949e !important; font-weight: 700; text-anchor: middle; }
    .sd-chip.on rect { fill: #4493f8; stroke: #cae8ff; stroke-dasharray: none; }
    .sd-chip.on text { fill: #04122b !important; }
    .sd-chip.hold rect { fill: #3a200c; stroke: #f0883e; }
    .sd-chip.hold text { fill: #ffb77c !important; }
    .sd-count { fill: #c9d1d9 !important; text-anchor: middle; font-weight: 600; }
    .sd-slot rect.box { fill: none; stroke: #30476e; stroke-width: 3; stroke-dasharray: 8 6; transition: fill .25s, stroke .25s; }
    .sd-slot rect.bak { fill: none; stroke: #8b949e; stroke-width: 2; stroke-dasharray: 6 6; opacity: 0; transition: opacity .3s; }
    .sd-slot text { fill: #8b949e !important; font-weight: 700; text-anchor: middle; }
    .sd-slot.in rect.box { fill: #4493f8; stroke: #cae8ff; stroke-dasharray: none; }
    .sd-slot.in rect.bak { opacity: 1; }
    .sd-slot.in text { fill: #04122b !important; }
    .sd-slot.no rect.box { fill: #f0883e; stroke: #ffd2ab; stroke-dasharray: 8 6; }
    .sd-slot.no text { fill: #1a0f05 !important; }
    .sd-note { text-anchor: end; font-weight: 600; opacity: 0; transition: opacity .3s; }
    .sd-note.on { opacity: 1; }
    .sd-note.bk { fill: #c9d1d9 !important; }
    .sd-note.ab { fill: #ffb77c !important; }
    .sd-wait { fill: #8b949e !important; font-family: var(--sans) !important; }
    .sd-tok { fill: #cae8ff; stroke: #04122b; stroke-width: 3; }
    .sd-ring { fill: none; stroke: #79c0ff; stroke-width: 3; opacity: 0; transform-box: fill-box; transform-origin: center; }
    .sd-ring.pulse { animation: sd-ring .7s ease-out 1; }
    @keyframes sd-ring { from { opacity: .9; transform: scale(1); } to { opacity: 0; transform: scale(2.4); } }
    .sd-foot { position: absolute; left: 110px; top: 908px; width: 1700px; display: flex; align-items: center; gap: 20px;
      color: #8b949e; font: 500 30px/1.2 var(--sans); white-space: nowrap; }
    .sd-foot .bg-tag { font-size: 30px; padding: 6px 12px; }
    @media (prefers-reduced-motion: reduce) {
      .sd-lane, .sd-lname, .sd-wire, .sd-node rect, .sd-node text, .sd-strike, .sd-lt rect, .sd-slot rect, .sd-note { transition: none; }
      .sd-ring { display: none; }
    }
  `,
  build: ({ h, s, illustrative, APPS, sound }) => {
    const D = window.CracktroDeck;
    const aw = D.aw;
    // Two-letter tags for the four apps, in APPS order (factory_mindset, microcode, quantum_diffusion, tiny_inference).
    const ABBR = ["FM", "MC", "QD", "TI"];
    // Lanes of the 1700x610 map, drawn 1:1 on the stage: [y0, y1, title, icon].
    const LANES = [
      [0, 120, "Human", "person"],
      [130, 350, "deploy_all.py", "file"],
      [360, 490, "BADGER volume", "package"],
      [500, 610, "Badge", "tasklist"],
    ];
    // Hand-off wires as orthogonal polylines so the token is interpolated without DOM measurement.
    const W = {
      disk: [[415, 90], [415, 385]],
      pad: [[510, 415], [640, 415], [640, 310]],
      fire: [[1164, 242], [1320, 242], [1320, 385]],
      eject: [[1460, 410], [1540, 410], [1540, 90]],
      check: [[1640, 90], [1640, 525]],
    };
    const poly = pts => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
    const along = (pts, k) => {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      let d = Math.max(0, Math.min(1, k)) * seg.reduce((a, b) => a + b, 0);
      for (let i = 0; i < seg.length; i++) {
        if (d <= seg[i] || i === seg.length - 1) {
          const u = seg[i] ? Math.min(1, d / seg[i]) : 1, a = pts[i], b = pts[i + 1];
          return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        }
        d -= seg[i];
      }
      return pts[pts.length - 1];
    };
    // One row per presenter state: countdown mark, phase, lede, lit lanes and the figure's description.
    const PH = [
      { t: "T−3", p: "Disk Mode", lanes: [0, 2],
        lede: "A person puts the badge in USB Disk Mode; it mounts as a drive called BADGER.",
        label: "Human lane: a person enters USB Disk Mode; the token drops to the BADGER volume lane, which lights up. The badge lane waits in Disk Mode." },
      { t: "T−2", p: "Pad check", lanes: [1, 2],
        lede: "deploy_all.py refuses the RP2350 bootloader drive and any leftover staging.",
        label: "The token moves from the BADGER volume to deploy_all.py's pad check: BADGER is accepted, RP2350 is struck out as the firmware bootloader." },
      { t: "T−1", p: "Go/no-go poll", lanes: [1],
        lede: "Every app is preflighted with no writes: all four must report go.",
        label: "deploy_all.py polls four apps, factory_mindset, microcode, quantum_diffusion and tiny_inference; each light turns blue with a tick for go. Copied: 0 of 4." },
      { t: "HOLD", p: "one no-go", lanes: [1], warn: true,
        lede: "One no-go holds the whole launch: zero files are written.",
        label: "Illustrative: quantum_diffusion turns orange with a cross for no-go; the ignition chip reads HOLD and nothing is copied, 0 of 4." },
      { t: "T−0", p: "Ignition", lanes: [1, 2],
        lede: "Only --write copies, one app at a time; --replace keeps a timestamped backup of each.",
        label: "The --write chip lights; the token drops to the BADGER volume and four app slots fill one by one, each with a dashed backup behind it. Copied: 4 of 4." },
      { t: "ABORT", p: "mid-copy", lanes: [1, 2], warn: true,
        lede: "A failed copy stops the batch but does not roll back the apps already replaced.",
        label: "Illustrative: the first two slots are replaced, the third turns orange with a cross and the fourth stays empty: stopped, no rollback. Copied: 2 of 4." },
      { t: "T+", p: "Eject & check", lanes: [0, 3],
        lede: "The script never ejects: a person runs badge_serial.py eject, then checks every app on the badge.",
        label: "All four apps copied; the token climbs to the Human lane's eject, then drops to the Badge lane's checklist, which a person works through by hand." },
    ];
    const LAST = PH.length - 1;

    const node = (cls, x, y, w, ht, ...kids) => s("g", { class: `sd-node ${cls}` },
      s("rect", { x, y, width: w, height: ht, rx: 12 }), ...kids);
    const lanes = LANES.map(([y0, y1, title, icon]) => {
      const rect = s("rect", { class: "sd-lane", x: 0, y: y0, width: 1700, height: y1 - y0, rx: 14 });
      const name = s("text", { class: "sd-lname", x: 70, y: (y0 + y1) / 2 + 11 }, title);
      const ico = aw.icon(icon, 40, (y0 + y1) / 2, 30, "#8b949e");
      return { g: s("g", {}, rect, name, ico), rect };
    });
    const wires = Object.fromEntries(Object.entries(W).map(([k, pts]) => [k, s("path", { class: "sd-wire", d: poly(pts) })]));
    const disk = node("sd-disk", 320, 30, 190, 60, s("text", { x: 415, y: 71 }, "Disk Mode"));
    const drive = node("sd-drive", 320, 385, 190, 60, s("text", { x: 415, y: 426 }, "BADGER"));
    const pad = node("sd-pad", 540, 170, 200, 140,
      s("text", { class: "ok", x: 562, y: 226 }, "BADGER ✓"),
      s("text", { class: "no", x: 562, y: 282 }, "RP2350 ✕"),
      s("line", { class: "sd-strike", x1: 556, y1: 272, x2: 724, y2: 272 }));
    const lights = APPS.map((a, i) => {
      const cy = 180 + i * 46;
      const st = s("text", { class: "st", x: 1178, y: cy + 10 }, "·");
      const ring = s("circle", { class: "sd-ring", cx: 802, cy, r: 30 });
      const g = s("g", { class: "sd-lt" },
        s("rect", { x: 770, y: cy - 19, width: 64, height: 38, rx: 8 }),
        s("text", { class: "ab", x: 802, y: cy + 10 }, ABBR[i]),
        s("text", { class: "nm", x: 844, y: cy + 10 }, a.dir), st, ring);
      return { g, st, ring };
    });
    const chipText = s("text", { x: 1320, y: 253 }, "--write");
    const chip = s("g", { class: "sd-chip" }, s("rect", { x: 1245, y: 220, width: 150, height: 44, rx: 10 }), chipText);
    const count = s("text", { class: "sd-count", x: 1320, y: 178 }, "copied 0/4");
    const slots = APPS.map((a, i) => {
      const x = 1180 + i * 72;
      const ring = s("circle", { class: "sd-ring", cx: x + 32, cy: 410, r: 30 });
      const g = s("g", { class: "sd-slot" },
        s("rect", { class: "bak", x: x + 7, y: 378, width: 64, height: 50, rx: 8 }),
        s("rect", { class: "box", x, y: 385, width: 64, height: 50, rx: 8 }),
        s("text", { x: x + 32, y: 421 }, ABBR[i]), ring);
      return { g, ring };
    });
    const noteBk = s("text", { class: "sd-note bk", x: 1160, y: 421 }, "+ timestamped backups");
    const noteAb = s("text", { class: "sd-note ab", x: 1160, y: 421 }, "✕ stopped · no rollback");
    const eject = node("sd-eject", 1490, 30, 200, 60, s("text", { x: 1590, y: 71 }, "eject"));
    const check = node("sd-check", 1490, 525, 200, 60, s("text", { x: 1590, y: 566 }, "checklist"));
    const ringEject = s("circle", { class: "sd-ring", cx: 1590, cy: 60, r: 34 });
    const ringCheck = s("circle", { class: "sd-ring", cx: 1590, cy: 555, r: 34 });
    const ringDrive = s("circle", { class: "sd-ring", cx: 415, cy: 415, r: 34 });
    const tok = s("circle", { class: "sd-tok", r: 12, cx: 415, cy: 90, opacity: 0 });

    const map = s("svg", { class: "sd-map", viewBox: "0 0 1700 610", role: "img", "aria-label": PH[0].label },
      ...lanes.map(l => l.g),
      s("line", { class: "sd-sep", x1: 300, y1: 10, x2: 300, y2: 600 }),
      s("path", { class: "sd-wire", d: "M740 240 H770" }),
      ...Object.values(wires),
      s("text", { class: "sd-wait", x: 320, y: 566 }, "waits in USB Disk Mode until eject"),
      disk, drive, pad, ...lights.map(l => l.g), count, chip, noteBk, noteAb, ...slots.map(l => l.g),
      eject, check, ringEject, ringCheck, ringDrive, tok);

    const clockT = h("b", {}, PH[0].t), clockP = h("span", {}, PH[0].p);
    const clock = h("div", { class: "sd-clock", "aria-hidden": "true" }, clockT, clockP);
    const lede = h("p", { class: "sd-lede" }, PH[0].lede);
    const ev = D.evidence({
      kind: "markdown",
      title: "Preflight everything, then copy",
      file: "README.md",
      first: 84,
      lines: [
        "The script discovers app directories under `badge/apps/`, validates and",
        "preflights the entire batch before any writes, then delegates sequential",
        "copies to the skill's `deploy_app.py`. Both `BADGER/apps` and",
        "`BADGER/system/apps` are supported. The skill is discovered under",
        "`.github/skills/hyb26-skill/scripts` or `~/.copilot/skills/hyb26-skill/scripts`.",
        "",
        "Unrelated installed apps and saved state are left untouched. Icons and",
        "app-local `secrets.py` are rejected; hidden files, caches, and bytecode are",
        "excluded by the skill. No menu patches or firmware changes are performed.",
        "A write failure stops the batch but does not roll back earlier apps; inspect",
        "the reported failure before retrying. Backups remain in `.badge-app-backups`",
        "on BADGER, consume device space, and are never automatically pruned.",
        "",
        "**Eject and check the apps.** The script never switches device modes or ejects",
        "automatically. Set `scripts` to the installed skill's scripts directory as",
      ],
      mark: [85, 93, 94, 95, 97],
      note: "The go/no-go rule and its price: every app is preflighted before any write, a failed copy stops without rolling back, and eject stays manual; tools/deploy_all.py lines 110-138 implement it.",
      href: "https://github.com/pelikhan/badger/blob/8c7ef1cb160f19a8adc8fb558fbcfdf735a8968e/README.md?plain=1#L84-L98",
    });
    const el = h("section", { class: "slide sd" },
      h("header", { class: "sd-head" },
        h("div", { class: "kicker" }, "Safe deploy · tools/deploy_all.py"),
        h("h2", {}, "Nothing copies until all pass"),
        lede),
      clock,
      map,
      h("div", { class: "sd-foot" },
        illustrative("ILLUSTRATIVE · hold, abort"),
        h("span", {}, "12 host tests pin this flow · deploy_all.py at 254a049"),
        ev));

    // Step clocks (ms from the step's start): token flights, light and slot cadence.
    const FLY = 900, LIGHT0 = 400, LIGHT = 450, FIRE = 700, SLOT = 600, CUT = 1300, NO = 300, FAIL = 700;
    const END = [FLY, CUT, LIGHT0 + 3 * LIGHT, NO, FIRE + 3 * SLOT, FAIL, 2 * FLY - 200];
    let step = 0, t0 = 0, fired = new Set();
    const pulse = (key, ring) => {
      if (fired.has(key)) return;
      fired.add(key);
      if (D.reducedMotion()) return;
      ring.classList.remove("pulse");
      void ring.getBoundingClientRect?.();
      ring.classList.add("pulse");
    };
    const on = (g, cls, v) => g.classList.toggle(cls, !!v);
    const setLight = (i, st) => {
      on(lights[i].g, "go", st === "go");
      on(lights[i].g, "no", st === "no");
      lights[i].st.textContent = st === "go" ? "✓" : st === "no" ? "✕" : "·";
    };
    const setSlot = (i, st) => { on(slots[i].g, "in", st === "in"); on(slots[i].g, "no", st === "no"); };
    const fly = (path, k) => {
      if (k <= 0 || k >= 1) { tok.setAttribute("opacity", 0); return; }
      const [x, y] = along(path, k);
      tok.setAttribute("cx", x.toFixed(1)); tok.setAttribute("cy", y.toFixed(1)); tok.setAttribute("opacity", 1);
    };
    const frame = e => {
      const t = D.reducedMotion() ? Infinity : e;
      const ph = PH[step];
      lanes.forEach((l, i) => on(l.rect, "on", ph.lanes.includes(i)));
      Object.values(wires).forEach(w => w.classList.remove("hot"));
      tok.setAttribute("opacity", 0);
      on(disk, "on", step === 0);
      on(drive, "on", step === 0 ? t >= FLY : step <= 1);
      on(pad, "on", step === 1 ? t >= FLY : step > 1);
      on(pad, "cut", step === 1 ? t >= CUT : step > 1);
      on(eject, "on", false); on(check, "on", false);
      on(noteBk, "on", false); on(noteAb, "on", false);
      chip.classList.remove("on", "hold");
      chipText.textContent = "--write";
      let copied = 0;
      if (step === 0) { wires.disk.classList.add("hot"); fly(W.disk, t / FLY); if (t >= FLY) pulse("drive", ringDrive); }
      if (step === 1) { wires.pad.classList.add("hot"); fly(W.pad, t / FLY); }
      APPS.forEach((a, i) => {
        let lt = "wait";
        if (step === 2) { lt = t >= LIGHT0 + i * LIGHT ? "go" : "wait"; if (lt === "go") pulse(`l${i}`, lights[i].ring); }
        else if (step === 3) lt = i === 2 && t >= NO ? "no" : "go";
        else if (step > 3) lt = "go";
        setLight(i, lt);
        let sl = "empty";
        if (step === 4 && t >= FIRE + i * SLOT) { sl = "in"; pulse(`s${i}`, slots[i].ring); }
        if (step === 5) sl = i < 2 ? "in" : i === 2 && t >= FAIL ? "no" : "empty";
        if (step === 6) sl = "in";
        setSlot(i, sl);
        if (sl === "in") copied++;
      });
      if (step === 3) { chip.classList.add("hold"); chipText.textContent = "✕ HOLD"; }
      if (step >= 4) chip.classList.add("on");
      if (step === 4) { wires.fire.classList.add("hot"); fly(W.fire, t / FIRE); on(noteBk, "on", t >= END[4]); }
      if (step === 5) { wires.fire.classList.add("hot"); on(noteAb, "on", t >= FAIL); }
      if (step === 6) {
        wires.fire.classList.add("hot"); wires.eject.classList.add("hot"); on(noteBk, "on", true);
        if (t < FLY) fly(W.eject, t / FLY);
        else { wires.check.classList.add("hot"); fly(W.check, (t - FLY) / (END[6] - FLY)); }
        on(eject, "on", t >= FLY); if (t >= FLY) pulse("eject", ringEject);
        on(check, "on", t >= END[6]); if (t >= END[6]) pulse("check", ringCheck);
      }
      count.textContent = `copied ${copied}/4`;
    };
    const go = st => {
      step = st; t0 = D.now(); fired = new Set();
      const ph = PH[st];
      lede.textContent = ph.lede;
      clockT.textContent = ph.t; clockP.textContent = ph.p;
      clock.classList.toggle("warn", !!ph.warn);
      map.setAttribute("aria-label", ph.label);
      frame(0);
    };
    return {
      id: "safe-deploy",
      group: "automation",
      notes:
        "What: Four swimlanes read like a launch countdown: a person, tools/deploy_all.py, the BADGER USB drive and the badge. The token is the hand-off; the HOLD and ABORT runs are illustrative, not recorded failures.\nWhy: /system is read-only over serial and the RP2350 bootloader drive is the wrong target, so the script checks the drive and preflights all four apps before writing anything. The price: once copying starts, a failure stops but does not roll back, and backups are never pruned.\nWhen: Run the dry run first, every time; reach for --write only when all four report go.",
      el,
      enter(dir) { go(dir < 0 ? LAST : 0); },
      onNext() { if (step >= LAST) return false; go(step + 1); sound.blip?.(); return true; },
      onPrev() { if (step <= 0) return false; go(step - 1); return true; },
      steps() { return [step, LAST]; },
      describe(st) { return PH[Math.max(0, Math.min(LAST, st))].label; },
      remaining() { return D.reducedMotion() ? 0 : Math.max(0, END[step] - (D.now() - t0)); },
      tick(t) { frame(Math.max(0, t - t0)); },
      still() { go(LAST); frame(Infinity); },
    };
  },
});
