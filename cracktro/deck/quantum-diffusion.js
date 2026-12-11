// Badges sync without pairing: a firefly swarm of twelve simulated badge screens. Each screen's ring radius is its
// pulse phase. Steps: radio off (out of step), radio on (Bluetooth LE beacons nudge phases), one shared beat with a
// local shake. The rule is firefly.py's (2 s period, 200 ms beacons, a quarter of the mean gap capped at 100 ms,
// 250 ms refractory); the radio, reception odds and badge count are illustrative.
window.CracktroDeck.slide({
  id: "quantum-diffusion",
  css: `
    .qd { color: #e6edf3; }
    .qd-head { position: absolute; left: 110px; top: 72px; width: 1700px; display: grid; gap: 12px; }
    .qd-head .kicker { color: #56d4dd; font: 600 30px/1.2 var(--mono); }
    .qd-head h2 { margin: 0; font: 700 88px/1.05 var(--display); color: #f0f6fc; }
    .qd-lede { margin: 0; min-height: 42px; color: #c9d1d9; font: 500 34px/1.25 var(--sans); }
    .qd-field { position: absolute; left: 110px; top: 322px; width: 1010px; height: 600px; }
    .qd-field canvas { position: absolute; inset: 0; width: 1010px; height: 600px; }
    .qd-px { image-rendering: pixelated; border-radius: 10px; box-shadow: 0 30px 100px #000a; }
    .qd-web { pointer-events: none; }
    .qd-hit { position: absolute; padding: 0; border: 0; border-radius: 12px; background: transparent; cursor: pointer; }
    .qd-hit:focus-visible { outline: 4px solid #56d4dd; outline-offset: 2px; }
    .qd-dial { position: absolute; left: 1180px; top: 300px; width: 630px; height: 390px; }
    .qd-dial .qd-track { fill: none; stroke: #1d4a50; stroke-width: 4; }
    .qd-dial .qd-mark { fill: #c8f0f0; }
    .qd-dial .qd-lbl { fill: #c8f0f0; font: 600 30px var(--mono); text-anchor: middle; }
    .qd-dial .qd-mid { fill: #8b949e; font: 500 30px var(--sans); text-anchor: middle; }
    .qd-dial .qd-dot { fill: #56d4dd; stroke: #03161a; stroke-width: 3; }
    .qd-rules { position: absolute; left: 1180px; top: 712px; width: 630px; margin: 0; padding: 0; list-style: none;
      display: grid; gap: 14px; }
    .qd-rule { display: grid; grid-template-columns: 8px 1fr; gap: 20px; align-items: center; min-height: 56px;
      color: #e6edf3; font: 500 32px/1.2 var(--sans); transition: opacity .4s; }
    .qd-rule::before { content: ""; align-self: stretch; border-radius: 4px; background: #56d4dd; }
    .qd-rule b { color: #56d4dd; font-weight: 700; }
    .qd[data-step="0"] .qd-r1, .qd[data-step="0"] .qd-r2 { opacity: .3; }
    .qd-foot { position: absolute; left: 110px; top: 954px; width: 1700px; display: flex; align-items: center; gap: 28px;
      color: #8b949e; font: 500 30px/1.2 var(--sans); }
    .qd-foot .bg-tag { font-size: 30px; padding: 8px 16px; }
    .qd-scatter { margin-left: auto; padding: 8px 22px; border: 2px solid #1fa5b0; border-radius: 10px; background: #0b1d21;
      color: #c8f0f0; font: 600 30px/1.2 var(--mono); cursor: pointer; }
    .qd-scatter:hover, .qd-scatter:focus-visible { background: #0f2a2f; outline: none; border-color: #56d4dd; }
    @media (prefers-reduced-motion: reduce) { .qd-rule { transition: none; } }
  `,
  build: ({ h, s, illustrative, sound }) => {
    // The sync rule, from badge/apps/quantum_diffusion/firefly.py.
    const PERIOD = 2000, BEACON = 200, REFRACTORY = 250, CORRECTION = 100;
    // Illustrative simulation choices: twelve badges all in range, each beacon heard with 30% odds
    // (the scan listens 30 ms of every 100 ms), a 25 ms update, shown at half speed.
    const COLS = 4, ROWS = 3, N = COLS * ROWS, RX = 0.3, DT = 25, SPEED = 0.5, HOLD = 12000;
    const SW = 40, SH = 30, BZ = 3, CW = SW + 2 * BZ, CH = SH + 2 * BZ, GAP = 6, SCALE = 5;
    const LW = COLS * CW + (COLS - 1) * GAP, LH = ROWS * CH + (ROWS - 1) * GAP, RMAX = 26;
    const LEDE = [
      "Alone, each badge flashes every 2 seconds, starting from its own device-specific phase.",
      "Radio on: each one beacons its phase over Bluetooth LE and nudges toward what it hears.",
      "One shared beat, with no pairing and no Wi-Fi. A shake still sends its own local wave.",
    ];

    // Seeded random numbers so every visit, still frame and reduced-motion snapshot is repeatable.
    const mulberry = a => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ph = new Float64Array(N), since = new Float64Array(N), bt = new Float64Array(N);
    let pend = [], rnd = Math.random, simT = 0, seed = 7, lines = [], waves = [], flashed = 0;
    const init = sd => {
      rnd = mulberry(sd);
      for (let i = 0; i < N; i++) { ph[i] = Math.floor(rnd() * PERIOD); since[i] = PERIOD; bt[i] = Math.floor(rnd() * BEACON); }
      pend = Array.from({ length: N }, () => []); simT = 0; lines = []; waves = [];
    };
    const wrap = e => ((e + PERIOD / 2) % PERIOD + PERIOD) % PERIOD - PERIOD / 2;
    // One update of firefly.py's FireflySync for every badge.
    const step = (radio, wall) => {
      simT += DT; flashed = 0;
      for (let i = 0; i < N; i++) {
        bt[i] += DT;
        if (bt[i] < BEACON) continue;
        bt[i] -= BEACON;
        if (!radio) continue;
        for (let j = 0; j < N; j++) if (j !== i && rnd() < RX) {
          pend[j].push(ph[i]);
          if (wall != null && lines.length < 240) lines.push({ a: i, b: j, t: wall });
        }
      }
      for (let i = 0; i < N; i++) {
        const p = ph[i] + DT;
        let fired = p >= PERIOD;
        ph[i] = p % PERIOD;
        since[i] = fired ? ph[i] : Math.min(PERIOD, since[i] + DT);
        const heard = pend[i];
        if (heard.length && since[i] >= REFRACTORY) {
          let sum = 0;
          for (const q of heard) sum += wrap(q + DT - ph[i]);
          const c = Math.max(-CORRECTION, Math.min(CORRECTION, Math.floor(sum / (4 * heard.length))));
          ph[i] = Math.max(0, ph[i] + c);
          if (ph[i] >= PERIOD) { ph[i] -= PERIOD; since[i] = ph[i]; fired = true; }
        }
        pend[i] = [];
        if (fired) flashed++;
      }
    };
    const run = (ms, radio) => { for (let k = 0; k < ms / DT; k++) step(radio, null); };

    // The pixel field: twelve 40x30 badge screens in bezels, drawn into one small ImageData scaled by CSS.
    const px = h("canvas", { class: "qd-px", width: LW, height: LH, "aria-hidden": "true" });
    const web = h("canvas", { class: "qd-web", width: LW * SCALE, height: LH * SCALE, "aria-hidden": "true" });
    const pctx = px.getContext("2d"), wctx = web.getContext("2d");
    const img = pctx.createImageData(LW, LH), out = new Uint32Array(img.data.buffer);
    const rgb = hex => { const n = parseInt(hex.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
    const C = { board: rgb("#061114"), bezel: rgb("#123238"), edge: rgb("#1d4a50"), scr: rgb("#03161a"),
      l1: rgb("#0e6b73"), l2: rgb("#1fa5b0"), l3: rgb("#56d4dd"), flash: rgb("#c8f0f0"), shake: rgb("#f0f6fc") };
    const origin = i => [(i % COLS) * (CW + GAP), Math.floor(i / COLS) * (CH + GAP)];
    const base = new Uint32Array(LW * LH).fill(C.board);
    for (let i = 0; i < N; i++) {
      const [bx, by] = origin(i);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const edge = x === 0 || y === 0 || x === CW - 1 || y === CH - 1;
        const scr = x >= BZ && y >= BZ && x < BZ + SW && y < BZ + SH;
        base[(by + y) * LW + bx + x] = scr ? C.scr : edge ? C.edge : C.bezel;
      }
    }
    const DIST = new Float32Array(SW * SH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) DIST[y * SW + x] = Math.hypot(x - (SW - 1) / 2, y - (SH - 1) / 2);
    const WAVE_MS = 1000, WAVE_R = 34, WEB_MS = 350;

    // Phase dial: one dot per badge; the top is the flash.
    const DCX = 315, DCY = 212, DR = 150;
    const dots = Array.from({ length: N }, () => s("circle", { class: "qd-dot", r: 13, cx: DCX, cy: DCY - DR }));
    const dial = s("svg", { class: "qd-dial", viewBox: "0 0 630 390", role: "img",
      "aria-label": "Phase dial: one dot per badge; a dot at the top is flashing. Scattered dots mean out of step; one cluster means a shared beat." },
      s("text", { class: "qd-lbl", x: DCX, y: 34 }, "flash"),
      s("path", { class: "qd-mark", d: `M${DCX - 12} 44 L${DCX + 12} 44 L${DCX} 58 Z` }),
      s("circle", { class: "qd-track", cx: DCX, cy: DCY, r: DR }),
      s("text", { class: "qd-mid", x: DCX, y: DCY - 8 }, "12 badges,"),
      s("text", { class: "qd-mid", x: DCX, y: DCY + 32 }, "one dot each"),
      ...dots);

    let stepNow = 0;
    const centre = i => { const [bx, by] = origin(i); return [(bx + CW / 2) * SCALE, (by + CH / 2) * SCALE]; };
    // Beacons heard in the last moments, as thin lines from sender to listener; wall === null draws a static web.
    const drawWeb = wall => {
      wctx.clearRect(0, 0, web.width, web.height);
      wctx.lineWidth = 2; wctx.strokeStyle = "#56d4dd";
      if (wall == null) {
        if (stepNow < 1) return;
        wctx.globalAlpha = 0.3;
        wctx.beginPath();
        for (let i = 0; i < N; i++) for (const j of [i + 1, i + COLS]) {
          if (j >= N || (j === i + 1 && j % COLS === 0)) continue;
          const [ax, ay] = centre(i), [bx, by] = centre(j);
          wctx.moveTo(ax, ay); wctx.lineTo(bx, by);
        }
        wctx.stroke(); wctx.globalAlpha = 1;
        return;
      }
      lines = lines.filter(l => wall - l.t < WEB_MS);
      for (const l of lines) {
        const [ax, ay] = centre(l.a), [bx, by] = centre(l.b);
        wctx.globalAlpha = 0.5 * (1 - (wall - l.t) / WEB_MS);
        wctx.beginPath(); wctx.moveTo(ax, ay); wctx.lineTo(bx, by); wctx.stroke();
      }
      wctx.globalAlpha = 1;
    };
    const paint = wall => {
      out.set(base);
      for (let i = 0; i < N; i++) {
        const [bx, by] = origin(i);
        const f = 1 - ph[i] / PERIOD, r = (ph[i] / PERIOD) * RMAX;
        const ring = f > 0.6 ? C.l3 : f > 0.3 ? C.l2 : C.l1, trail = f > 0.3 ? C.l1 : 0;
        const flash = since[i] < 160 ? 3 + since[i] / 40 : -1;
        const wv = waves.filter(w => w.i === i && simT - w.t < WAVE_MS);
        const jig = wv.some(w => simT - w.t < 150) ? (Math.floor(simT / 50) % 2 ? 1 : -1) : 0;
        for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
          const d = DIST[y * SW + x], dd = Math.abs(d - r);
          let c = 0;
          if (d < flash) c = C.flash;
          else if (dd < 1) c = ring;
          else if (dd < 2 && trail && d < r) c = trail;
          // A shake's local wave: a dotted white ring from where the badge was touched.
          for (const w of wv) {
            const rw = ((simT - w.t) / WAVE_MS) * WAVE_R;
            if (((x + y) & 1) === 0 && Math.abs(Math.hypot(x - w.x, y - w.y) - rw) < 1) c = C.shake;
          }
          if (!c) continue;
          const X = Math.min(SW - 1, Math.max(0, x + jig));
          out[(by + BZ + y) * LW + bx + BZ + X] = c;
        }
      }
      pctx.putImageData(img, 0, 0);
      drawWeb(wall);
      dots.forEach((dot, i) => {
        const a = (ph[i] / PERIOD) * Math.PI * 2 - Math.PI / 2;
        dot.setAttribute("cx", (DCX + Math.cos(a) * DR).toFixed(1));
        dot.setAttribute("cy", (DCY + Math.sin(a) * DR).toFixed(1));
      });
    };

    const lede = h("p", { class: "qd-lede" }, LEDE[0]);
    const hits = Array.from({ length: N }, (_, i) => {
      const [bx, by] = origin(i);
      const b = h("button", { class: "qd-hit", type: "button", "aria-label": `Shake badge ${i + 1}`,
        style: { left: `${bx * SCALE}px`, top: `${by * SCALE}px`, width: `${CW * SCALE}px`, height: `${CH * SCALE}px` } });
      b.addEventListener("click", e => {
        const r = b.getBoundingClientRect(), kb = !e.detail || !r.width;
        const x = kb ? SW / 2 : ((e.clientX - r.left) / r.width) * CW - BZ;
        const y = kb ? SH / 2 : ((e.clientY - r.top) / r.height) * CH - BZ;
        shake(i, Math.max(0, Math.min(SW - 1, x)), Math.max(0, Math.min(SH - 1, y)));
      });
      return b;
    });
    const scatter = h("button", { class: "qd-scatter", type: "button", "aria-label": "Scatter phases and watch them converge again" }, "↺ Scatter");
    const el = h("section", { class: "slide qd" },
      h("header", { class: "qd-head" },
        h("div", { class: "kicker" }, "Quantum Diffusion · firefly sync"),
        h("h2", {}, "Badges sync without pairing"),
        lede),
      h("div", { class: "qd-field", role: "img",
        "aria-label": "Twelve simulated badge screens. Each shows an expanding ring whose size is its pulse phase; when the rings match, the badges share one beat. Thin lines flash when one badge hears another's Bluetooth beacon." },
        px, web, ...hits),
      dial,
      h("ol", { class: "qd-rules" },
        h("li", { class: "qd-rule qd-r0" }, h("span", {}, "Flash every ", h("b", {}, "2 s"))),
        h("li", { class: "qd-rule qd-r1" }, h("span", {}, "Beacon my phase every ", h("b", {}, "200 ms"))),
        h("li", { class: "qd-rule qd-r2" }, h("span", {}, "Nudge ", h("b", {}, "¼"), " of the gap, at most ", h("b", {}, "100 ms")))),
      h("div", { class: "qd-foot" },
        illustrative("ILLUSTRATIVE · firefly.py rule, ½ speed"),
        h("span", {}, "Click a badge to shake it"),
        scatter));

    // Presenter state and a bounded clock: the simulation runs for HOLD ms after the last action, then holds.
    const reduced = () => window.CracktroDeck.reducedMotion();
    const now = () => window.CracktroDeck.now();
    let last = 0, acc = 0, since0 = 0, held = false, auto = [], frozen = false;
    const wake = () => { since0 = last = now(); acc = 0; held = false; };
    const show = st => {
      stepNow = st; el.dataset.step = String(st); lede.textContent = LEDE[st];
      auto = st === 2 ? [{ at: 2500, i: 5, x: 9, y: 8 }, { at: 8000, i: 10, x: 30, y: 21 }] : [];
    };
    // Reduced motion and export: a deterministic finished frame for each step.
    const snapshot = st => {
      init(seed);
      if (st === 0) run(700, false);
      if (st === 1) run(500, true);
      if (st === 2) { run(6000, true); waves = [{ i: 5, x: 9, y: 8, t: simT - 450 }]; }
      lines = []; paint(null); frozen = true;
    };
    const shake = (i, x, y) => {
      if (reduced()) { waves = [{ i, x, y, t: simT - 450 }]; paint(null); return; }
      waves = waves.filter(w => simT - w.t < WAVE_MS).concat({ i, x, y, t: simT });
      sound.blip?.(); wake();
    };
    const go = (st, rescatter) => {
      show(st);
      if (reduced()) return snapshot(st);
      if (rescatter) init(seed);
      frozen = false; wake(); paint(now());
    };
    scatter.addEventListener("click", () => {
      seed = (seed * 31 + 17) % 100003;
      go(stepNow, true);
    });
    const still = () => { show(2); snapshot(2); };

    return {
      id: "quantum-diffusion",
      group: "product",
      notes:
        "What: Twelve simulated badges sit on a table; each ring's size is that badge's pulse phase, and the dial shows one dot per badge. Step one turns the radio on: thin lines are Bluetooth LE beacons being heard. Step two shows the shared beat and a shake's local wave. The simulation is illustrative, at half speed; the rule comes from firefly.py, covered by 17 host tests.\nWhy: No pairing, Wi-Fi or accounts: each badge only nudges toward what it hears, so any group can join or leave. Beacons are unauthenticated, and convergence time on real badges was not measured.\nWhen: Leave Quantum Diffusion open on a few physical badges; the browser simulator cannot run Bluetooth.",
      el,
      enter(dir) {
        seed = 7;
        const st = dir < 0 ? 2 : 0;
        show(st);
        if (reduced()) return snapshot(st);
        init(seed);
        if (st === 2) { run(6000, true); waves = []; }
        frozen = false; wake(); paint(now());
      },
      onNext() {
        if (stepNow >= 2) return false;
        go(stepNow + 1, false); sound.blip?.();
        return true;
      },
      onPrev() {
        if (stepNow <= 0) return false;
        go(stepNow - 1, true);
        return true;
      },
      steps: () => [stepNow, 2],
      tick(t) {
        if (reduced()) { if (!frozen) snapshot(stepNow); return; }
        if (frozen) { frozen = false; init(seed); if (stepNow === 2) run(6000, true); wake(); }
        if (held) return;
        const e = t - since0;
        if (e > HOLD) { held = true; lines = []; paint(t); return; }
        while (auto.length && e >= auto[0].at) { const a = auto.shift(); waves.push({ i: a.i, x: a.x, y: a.y, t: simT }); }
        acc += Math.min(200, Math.max(0, t - last)) * SPEED; last = t;
        let any = false;
        while (acc >= DT) {
          step(stepNow > 0, t); acc -= DT; any = true;
          if (stepNow === 2 && flashed >= N - 1) sound.pulse?.();
        }
        if (any || lines.length) paint(t);
      },
      still,
    };
  },
});
