---
name: cracktro-refresh-hardware-gap
description: Recheck the hardware-only rows and the deploy skill's per-app physical checklist on the cracktro "Hardware checks stay manual" slide and update deck/hardware-gap.js.
---

# Refresh: Hardware checks stay manual

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: `.github/skills/deploy-all-apps/SKILL.md`) | `$REPO` | the cast list | apps named in step 7's physical checklist vs apps in `badge/apps/` |
| (none: `tools/simulator_project.py`, app READMEs) | `$REPO` | the rehearsal and opening-night rows | which capabilities the simulator or host tests cannot exercise |
| `.github/workflows/tests.yml` | `$REPO` | the "176 host tests" row | test-case count (shared with `refresh/tests-ci.md`) |

## 1. Slide

- File `cracktro/deck/hardware-gap.js`, marker `// Hardware checks stay manual`, CSS prefix `hg-`.
- Data constants in `build`: `HOST[]` (rehearsal rows; `hw` marks hardware-only rows that move to the badge column,
  `ti` the ringed Tiny Inference row), `CAST[]` (apps with slot width `w`; `miss` for apps absent from the checklist);
  `LISTED` is derived.
- Strings: `LEDE[]`, `DESC[]`, footer tag "MEASURED · HEAD 254a049", the snapshot line, the evidence excerpt
  (`SKILL.md` lines 53-58 pinned to a full SHA) and the notes.

## 2. Window & snapshot

Repository state at HEAD 254a049; snapshot 2026-12-10. No time window: these are point-in-time file facts.

## 3. Sources

- `.github/skills/deploy-all-apps/SKILL.md` step 7 (apps named in the physical checklist)
- `badge/apps/*/` (the app list)
- `badge/apps/quantum_diffusion/README.md` (simulator radio stub), `badge/apps/tiny_inference/README.md`
  (asm_thumb kernels, simulator cannot run them), `badge/apps/microcode/README.md` (simulator sensors are not proof)
- `tools/simulator_project.py` (packages MicroCode for the simulator, never USB)
- `tests/test_*.py` count (see `refresh/tests-ci.md`)

## 4. Queries

```sh
git rev-parse --short HEAD
ls -d badge/apps/*/
grep -n "README checklist" -A6 .github/skills/deploy-all-apps/SKILL.md
git log -1 --format=%H -- .github/skills/deploy-all-apps/SKILL.md
grep -n -i "simulator" badge/apps/*/README.md
grep -c "def test_" tests/test_*.py | awk -F: '{s+=$2} END {print s}'
```

Baseline: 4 apps (factory_mindset, microcode, quantum_diffusion, tiny_inference); step 7 names Factory Mindset,
MicroCode and Quantum Diffusion (3 of 4); 176 host tests.

## 5. Update steps

1. Set `CAST[]` from `badge/apps/` and mark `miss: true` on apps step 7 does not name; keep slot widths summing
   to 1700 minus gaps (20 px each). If every app is listed, drop the ringed row and rewrite `LEDE[2]`, `DESC[2]`,
   the heading kicker and the notes (the irony is gone).
2. Update `HOST[]` if the simulator gains radio, native kernels or sensors, or if hardware-in-the-loop tests land
   (then a row stays on the host side).
3. Update the "176 host tests" row from `refresh/tests-ci.md`.
4. If `SKILL.md` changes, update the evidence `lines`, `first`, `mark`, `note` and pin `href` to the new SHA.
5. Update the footer tag and snapshot line.

## 6. Validation

`node --check cracktro/deck/hardware-gap.js`; preview `#hardware-gap` at steps 0-2 and back, open Show evidence,
check light mode and reduced motion, and check the cast strip and footer clear the caption band (y < 960).

## 7. Pitfalls

- An app absent from the skill's checklist may still have its own README physical checklist (Tiny Inference does);
  the slide claims a documentation gap, not an untested app.
- Do not mark a row as badge-only unless a README or the simulator docs say the simulator or host cannot exercise it.
