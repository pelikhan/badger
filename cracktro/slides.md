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

MicroCode lets anyone build a program on the badge itself with WHEN/DO icon tiles, offline.

#### Keywords

MicroCode, WHEN/DO, tiles, rules, editor, sensors, offline programming

#### Captions

- Can you program the badge without a laptop?
- Yes: pick a WHEN tile, add a DO tile, and the badge reacts.

### Badges sync without pairing {#quantum-diffusion}

#### Notes

illustrative

#### Summary

Quantum Diffusion turns motion and touch into shockwaves, and nearby badges fall into a shared rhythm with no pairing.

#### Keywords

Quantum Diffusion, firefly sync, Bluetooth LE, shockwaves, motion, touch, no pairing

#### Captions

- What happens when several badges sit on one table?
- Their pulses drift into one beat, with no pairing and no Wi-Fi.

### A 12,932-parameter poet {#tiny-inference}

#### Summary

Tiny Inference writes endless poems on the badge with its own small trained model, offline.

#### Keywords

Tiny Inference, language model, int8, asm_thumb, Cortex-M33, poems, benchmark

#### Captions

- A language model on a badge? Really?
- A very small one. It writes short poems on the badge's own processor.

### Small screen, whole worlds {#inspiration}

#### Summary

A pixel the size of a thumbnail holds a whole world, and every world must still travel safely to the badge.

#### Keywords

inspiration, concept, small screen, pixels, safe delivery

#### Captions

- Why go to this much trouble for such a tiny screen?
- Because a tiny screen can hold a whole world, as long as it gets there safely.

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

Work on the collection lands through small reviewed pull requests from one maintainer and a coding agent.

#### Keywords

repository activity, pull requests, coding agent, maintainer, merged, issues

#### Captions

- Who built all of this?
- One maintainer and a coding agent, through small pull requests.

### Every app deploys on its own {#app-contract}

#### Notes

illustrative

#### Summary

Each app ships as one self-contained folder, and the deployer turns away any folder that breaks the contract.

#### Keywords

app contract, AGENTS.md, deploy_all.py, symlink, reserved names, icon.png, self-contained

#### Captions

- What stops one app from breaking another?
- Each app is a sealed folder, and the deployer rejects any that break the rules.

### 176 tests run on every push {#tests-ci}

#### Summary

The Tests workflow checks app logic and tooling on every push and pull request without a badge.

#### Keywords

Tests workflow, tests.yml, push, pull_request, unittest, Python 3.12, CI

#### Captions

- How do you test badge apps without a badge?
- On a regular runner: host tests replay the app logic on every push.

### Nothing copies until all pass {#safe-deploy}

#### Summary

The deployer checks every app before the first file moves, keeps backups, and refuses the bootloader drive.

#### Keywords

deploy_all.py, dry run, --replace, --write, backups, BADGER volume, RP2350, deploy-all-apps skill

#### Captions

- How do the apps get onto the badge?
- A deploy script checks all of them first, and copies nothing unless every check passes.

### Hardware checks stay manual {#hardware-gap}

#### Summary

Host tests and the simulator rehearse a lot, but Bluetooth, kernels and the screen still need a person with a real badge.

#### Keywords

physical verification, simulator, hardware, Bluetooth, asm_thumb, checklist, manual

#### Captions

- So once tests pass, are we done?
- Not quite. Some things only a real badge, in a real hand, can confirm.

### Where agents fit next {#finale}

#### Summary

The gaps left by manual checks become proposals for agentic workflows, written as WHEN/DO rules.

#### Keywords

finale, agentic workflows, proposals, WHEN/DO, next steps

#### Captions

- So where would agents help next?
- Right in the gaps: each one becomes a WHEN-something, DO-something rule.
