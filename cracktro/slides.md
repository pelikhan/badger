# Cracktro slide list

Ordered slides of this deck, linked by stable Id (`#<id>`), never by position. Format: one `###` section
`<Heading> {#<id>}` per slide, then `####` fields Notes (optional: `illustrative`), Summary, Keywords, Captions,
Visualization (optional, agent-only). Band headers are generated from `BANDS` in deck.js (they have no deck/ file);
they are listed here with a Summary starting `Band header (<band>):`. Each slide's code is `deck/<id>.js`.

### Badger: four apps, one badge {#title}

#### Summary

A badge boots and flicks through four offline MicroPython apps built for the GitHub Universe 2026 badge: a story, a code editor, a physics toy and a poet.

#### Keywords

title, pelikhan/badger, GitHub Universe 2026 badge, MicroPython, offline apps, Factory Mindset, MicroCode, Quantum Diffusion, Tiny Inference

#### Captions

- So what is this little screen doing?
- Booting a conference badge, then flicking through four apps that run on it with no network at all.

### Four tiny apps {#four-tiny-apps}

#### Summary

Band header (product): what a 160x120 conference badge can do with no network, one app per slide.

#### Keywords

product, apps, features, badge, offline, MicroPython

#### Captions

- First, the product. What can a badge this small actually do?
- More than you'd think. Four apps, each one living in its own folder.

### Four apps run fully on-badge {#four-offline-apps}

#### Notes

illustrative

#### Summary

Four independent apps each live in one folder, draw for the badge's own 160x120 or 320x240 screen, and run without Wi-Fi, credentials or downloads; Quantum Diffusion only talks to nearby badges over Bluetooth LE.

#### Keywords

Badger collection, badge/apps, offline apps, launcher, MicroPython, HIRES, 160x120, 320x240, Bluetooth LE, Factory Mindset, MicroCode, Quantum Diffusion, Tiny Inference

#### Captions

- Four apps on a conference badge. Do I have to find Wi-Fi at the venue to use them?
- Nope. Each app is one folder you copy over, and the launcher picks it up like a cartridge.
- And they all get the big screen?
- Three switch to the 320 by 240 HIRES mode; the poet stays on the default 160 by 120.
- So what do they need from the outside world?
- Nothing to download and no credentials. Only Quantum Diffusion reaches out, and just to badges sitting next to it.

#### Visualization

slide-type: diagram
techniques: flow-diagram, small-multiples
composition: single
animation: progressive-reveal, custom:flowing-wire
devices: direct-labels, annotation

### A PR story told in 15 scenes {#factory-mindset}

#### Summary

Factory Mindset carries a whole talk on the badge: fifteen code-drawn scenes, from a broken laptop to a phone, a cloud agent and a pull request, loop in about 93 seconds under LEFT, RIGHT and SELECT.

#### Keywords

Factory Mindset, story, scenes, flip-book, vector graphics, 320x240, HIRES, autoplay, LEFT, RIGHT, SELECT, pause, phone, cloud agent, pull request

#### Captions

- Host: So the first cartridge is a story. What's on the screen?
- Builder: It opens on a broken laptop. "My laptop died. Programming changed."
- Host: And then?
- Builder: The new setup, one scene each: a phone, a cloud agent session, a pull request.
- Host: How long is the whole thing?
- Builder: Fifteen scenes, all drawn by code, no image files. One loop takes about ninety-three seconds.
- Host: Can I drive it?
- Builder: Right and left flip scenes and wrap around, select pauses. Go ahead, press one.

#### Visualization

slide-type: diagram
techniques: illustration, stacked-bar
composition: nested
animation: playhead, progressive-reveal
devices: annotation, direct-labels, highlight

### WHEN/DO tiles program the badge {#microcode}

#### Notes

illustrative

#### Summary

MicroCode puts an offline WHEN/DO icon editor on the badge itself: an event tile and a command tile make a rule, and five pages of up to eight rules live on the device with an autosaved draft and three save slots.

#### Keywords

MicroCode, WHEN/DO, tiles, rules, icon editor, offline programming, pages, save slots, draft, /state, sensors, shake, tilt, Examples, Tilt faces, Smiley buttons, 5x5 image, host tests

#### Captions

- Host: The story we just watched was written in code. Could I write code on the badge itself?
- Builder: You can. MicroCode is a little editor built from icon tiles. A rule starts with WHEN, so pick an event, say a shake.
- Host: And then the badge just knows what to do?
- Builder: Not yet. You add DO tiles: show a picture, a smiley, once. Now shake it and the smiley appears.
- Host: Can I change the trigger?
- Builder: Swap one tile. Tilt left for a sad face, or press right. Those come straight from the built-in examples.
- Host: How big can a program get?
- Builder: Five pages, up to eight rules each. Edits autosave a draft and there are three save slots, all on the badge, no laptop.

#### Visualization

slide-type: code
techniques: code-listing, illustration
composition: juxtaposed
animation: progressive-reveal, outcome-loop
devices: direct-labels, annotation, highlight

### Badges sync without pairing {#quantum-diffusion}

#### Notes

illustrative

#### Summary

Quantum Diffusion turns motion and touch into shockwaves, and nearby badges fall into one shared pulse with no pairing: each flashes about every two seconds, beacons its phase over Bluetooth LE and nudges toward what it hears.

#### Keywords

Quantum Diffusion, firefly sync, phase coupling, Bluetooth LE, BLE advertisements, beacons, shockwaves, motion, touch, no pairing, simulation

#### Captions

- Leave a dozen badges on one table. Do they ever talk to each other?
- With this app, yes. Each flashes every two seconds, but they all start at their own moment.
- So it's a mess of flashes. Who pairs with whom?
- Nobody pairs. Each badge just shouts its phase over Bluetooth a few times a second.
- And the others listen?
- They nudge toward what they hear, a quarter of the gap at a time. A few beats later, it's one pulse.
- And if I shake one?
- You get your own little wave, and the shared beat carries on. This is a simulation; to see it for real, you need real badges.

#### Visualization

slide-type: diagram
techniques: small-multiples, custom:phase-dial
composition: juxtaposed
animation: staged-transition, custom:convergence-simulation
devices: annotation, direct-labels

### A 12,932-parameter poet {#tiny-inference}

#### Notes

illustrative

#### Summary

Tiny Inference writes endless two-line poems offline with its own 12,932-parameter int8 word model on the badge's Cortex-M33; the 13,336-byte model is checked bit-exact against training, though its 64-word poems can repeat.

#### Keywords

Tiny Inference, language model, word RNN, int8, quantization, asm_thumb, Cortex-M33, poems, parameters, SRAM, PSRAM, SmolLM2, bit-exact, offline

#### Captions

- A language model on a badge? Really?
- A very small one. It writes two-line poems, one word at a time, on the badge's own processor.
- How small is very small?
- Under thirteen thousand parameters. The whole model file is about thirteen kilobytes.
- And a real language model?
- Even the smallest SmolLM2 needs about sixty-four megabytes. That is far more memory than the badge has.
- Is the poet any good?
- It's checked to match its training exactly. But it only knows sixty-four words, so poems repeat.

#### Visualization

slide-type: data
analytical-intent: comparison, part-to-whole
narrative-pattern: contrast, reveal
techniques: big-number, dot-plot, custom:typewriter-stream
composition: dashboard
animation: staged-transition, custom:typewriter
devices: direct-labels, annotation, highlight

### Small screen, whole worlds {#inspiration}

#### Notes

illustrative

#### Summary

A badge screen the size of a thumbnail holds whole worlds (a story, a code editor, fireflies, a poet), and each one must still reach the badge safely.

#### Keywords

inspiration, interlude, small screen, thumbnail, pixels, zoom, four apps, story, code editor, fireflies, poem, safe delivery, checkpoint

#### Captions

- Host: Let's catch our breath. Look how small that screen is.
- Builder: About the size of a thumbnail picture. Now zoom in.
- Host: Oh, it's busy in there. A story, little code tiles, fireflies, and something typing.
- Builder: Four whole worlds, each one its own app.
- Host: So how does a world like that get onto my badge without breaking the others?
- Builder: One at a time, through a checkpoint. That's the other half of the story.

#### Visualization

slide-type: concept
techniques: illustration
composition: juxtaposed
animation: semantic-zoom, progressive-reveal, ambient
devices: highlight, annotation

### Ship it safely {#ship-it-safely}

#### Summary

Band header (automation): how one maintainer and a coding agent keep four apps safe to ship.

#### Keywords

automation, shipping, tests, CI, deploy, safety, pull requests

#### Captions

- Now the other half. How do four apps ship without breaking each other?
- Small pull requests, a strict app contract, tests on every push and a careful deployer.

### 11 of 12 PRs merged {#one-plus-agent}

#### Summary

The collection arrived through a dozen small pull requests, nearly all merged and mostly written by the maintainer, with one from the Copilot coding agent; the issue tracker stayed empty and no agentic workflows run in the repository.

#### Keywords

pull requests, merged, open, Copilot coding agent, Copilot cloud agent, maintainer, issues, agentic workflows, unit chart, repository activity, measured

#### Captions

- Host: Four apps and a pile of tooling. How did all of that actually land?
- Builder: Twelve pull requests, each one small enough to review in a sitting.
- Host: And did they all make it in?
- Builder: Eleven merged. One is still sitting open.
- Host: Who wrote them, just you?
- Builder: Mostly. One came from the Copilot coding agent, and its runs both went green.
- Host: So where are the bug reports?
- Builder: There aren't any yet. No issues, and no agentic workflows running here either.

#### Visualization

slide-type: data
analytical-intent: part-to-whole, comparison
narrative-pattern: accumulation
techniques: unit-chart
composition: juxtaposed
animation: progressive-reveal, staged-transition
devices: pictograms, direct-labels, annotation

### Every app deploys on its own {#app-contract}

#### Notes

illustrative

#### Summary

Each app ships as one sealed folder with its own entry point and assets, and the deployer refuses any folder with a symlink, a reserved or unsafe name, no __init__.py or an icon.png before anything is copied.

#### Keywords

app contract, AGENTS.md, deploy_all.py, badge/apps, /system/apps, BADGER volume, symlink, reserved names, menu, startup, icon.png, __init__.py, self-contained apps, host tests

#### Captions

- Four apps on one badge. What stops one of them from trampling another, or the launcher?
- Each app travels as its own sealed crate: one folder, its own entry point, its own assets, nothing shared.
- And who inspects the crates?
- The deploy script, before it copies a single file. Call a folder menu, sneak in an icon.png or a symlink, and it gets sent straight back.
- So the clean ones just walk across?
- One at a time, into their own slot on the badge. And twelve host tests make sure those checks don't quietly go soft.

#### Visualization

slide-type: diagram
techniques: flow-diagram, illustration
composition: single
animation: progressive-reveal, custom:travelling-crates
devices: annotation, highlight, direct-labels, evidence-drill

### 176 tests run on every push {#tests-ci}

#### Summary

The Tests workflow runs 176 host test cases for four apps and the deployer on every push and pull request; all five recorded runs passed, but none of them touches a real badge.

#### Keywords

Tests workflow, tests.yml, push, pull_request, workflow_dispatch, unittest, Python 3.12, host tests, CI, stacked bar, conveyor, measured

#### Captions

- Host: Each app is a sealed box. So who checks the boxes on every push?
- Builder: A plain GitHub runner. Push or open a pull request and one job starts, read-only.
- Host: What does it actually do?
- Builder: Checks out the code, installs Python 3.12, then runs everything in the tests folder.
- Host: How many tests is that?
- Builder: A hundred and seventy-six, across all four apps and the deployer.
- Host: And do they pass?
- Builder: All five recorded runs went green. But not one of them touched a real badge.

#### Visualization

slide-type: data
analytical-intent: flow, part-to-whole
narrative-pattern: accumulation, journey
techniques: flow-diagram, stacked-bar
composition: sequential
animation: staged-transition, progressive-reveal
devices: direct-labels, annotation, evidence-drill

### Nothing copies until all pass {#safe-deploy}

#### Notes

illustrative

#### Summary

The deployer checks every app before the first file moves, keeps backups, and refuses the bootloader drive.

#### Keywords

deploy_all.py, dry run, preflight, --replace, --write, backups, BADGER volume, RP2350, USB Disk Mode, eject, deploy-all-apps skill, host tests

#### Captions

- How do the apps get onto the badge?
- Someone puts the badge into USB Disk Mode, and the deploy script takes over from there.
- And if it's pointed at the wrong drive?
- It checks the pad first. If it sees the RP2350 bootloader drive, it refuses to touch it.
- Then it checks all four apps. One fails, and the whole launch holds. Nothing gets copied.
- And when they all pass?
- Then it copies them one at a time and backs up whatever it replaces. If a copy fails halfway, it stops there. The earlier apps stay updated.
- So someone still checks the badge afterwards?
- Yes. Eject the drive, wait for the badge to come back, and run through every app on the real hardware.

#### Visualization

slide-type: diagram
techniques: flow-diagram, illustration
composition: single
animation: progressive-reveal, custom:travelling-token
devices: annotation, highlight, direct-labels, evidence-drill

### Hardware checks stay manual {#hardware-gap}

#### Summary

Host tests and the simulator rehearse app logic, but Bluetooth sync, asm_thumb kernels and real sensors only show up on a badge, and the deploy skill's physical checklist names three of the four apps.

#### Keywords

physical verification, dress rehearsal, simulator, hardware, Bluetooth, asm_thumb, sensors, deploy-all-apps skill, checklist, Tiny Inference, manual, measured

#### Captions

- Host: The launch is guarded on the host. So what can only the badge itself confirm?
- Builder: Rehearsal covers a lot: a hundred and seventy-six tests, plus a simulator bundle for MicroCode.
- Host: And what never makes it into rehearsal?
- Builder: The Bluetooth sync, Tiny Inference's native kernels, and real sensors. Those need a badge in a hand.
- Host: So the deploy skill keeps a checklist for that?
- Builder: It does, for three of the four apps. Tiny Inference, the one whose kernels only run on a badge, isn't on it.

#### Visualization

slide-type: data
analytical-intent: comparison, part-to-whole
narrative-pattern: contrast, anomaly
techniques: custom:strike-out-columns, table
composition: juxtaposed
animation: staged-transition, progressive-reveal
devices: highlight, direct-labels, annotation, evidence-drill

### Where agents fit next {#finale}

#### Notes

illustrative

#### Summary

The gaps still walked by hand (tests only on push, hardware checks, a deploy checklist missing an app, no issue triage) become WHEN/DO proposals for agentic workflows, while ticking the checklist on a real badge stays human.

#### Keywords

finale, agentic workflows, proposals, WHEN/DO, MicroCode tiles, scheduled tests, hardware checklist, deploy checklist, Tiny Inference, issue triage, next steps, badge boot

#### Captions

- Host: So where would agents help next?
- Builder: Right in the gaps. The tests only run when someone pushes, so a weekly rule could keep all 176 running.
- Host: And the checks on a real badge?
- Builder: No runner can do those. But when a pull request touches an app, an agent could post that app's checklist.
- Host: Anything already slipping?
- Builder: The deploy checklist forgot Tiny Inference. A rule could notice a new app folder and open a fix.
- Host: And when issues start arriving?
- Builder: Another rule sorts them by app. These are proposals, though. The badge still boots to a checklist only a person can tick.

#### Visualization

slide-type: concept
techniques: illustration, table
composition: juxtaposed
animation: progressive-reveal, staged-transition
devices: direct-labels, annotation, pictograms
