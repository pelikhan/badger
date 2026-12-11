---
name: cracktro-refresh-tests-ci
description: Recompute the measured test counts and Tests workflow run results on the cracktro "176 tests run on every push" slide and update deck/tests-ci.js.
---

# Refresh: 176 tests run on every push

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| `.github/workflows/tests.yml` (Tests) | `$REPO` | the conveyor: trigger, checkout, Python, unittest | steps and triggers; run events and conclusions |
| (none: `tests/test_*.py`) | `$REPO` | the unittest station's stacked bar | test cases per file, grouped by app |

## 1. Slide

- File `cracktro/deck/tests-ci.js`, marker `// 176 tests run on every push`, CSS prefix `tc-`.
- Data constants in `build`: `STATIONS[]` (station subtitles), `APPS_TESTS[]` (name, count, files, label row),
  `RUNS[]` (event of each recorded run, oldest first); `TOTAL` is derived.
- Strings: heading "176 tests run on every push", `LEDE[]`, `DESC[]`, `TALLY[]` ("176 tests · 6 files"),
  "5 of 5 runs passed", footer tag "MEASURED · 5 runs", the date/commit/snapshot line, the evidence excerpt
  (`tests.yml` lines 3-26 pinned to a full SHA) and the notes.

## 2. Window & snapshot

Test counts at commit 254a049; runs all time to 2026-12-11 (all five on 2026-10-28); snapshot 2026-12-10.

## 3. Sources

- `tests/test_*.py` (count `def test_`; `benchmark_*.py` is not a test file)
- `gh run list --workflow tests.yml` (event, conclusion, createdAt); cached in `.cracktro-work/raw/tests-runs.json`
- `.github/workflows/tests.yml` for the station subtitles and evidence excerpt

## 4. Queries

```sh
. .agents/skills/cracktro/refresh/repo.sh
git rev-parse --short HEAD
grep -c "def test_" tests/test_*.py
gh run list -R "$REPO" --workflow tests.yml --limit 200 --json event,conclusion,createdAt \
  --jq 'sort_by(.createdAt)[] | [.createdAt[:10], .event, .conclusion] | @tsv'
git log -1 --format=%H -- .github/workflows/tests.yml
```

Baseline: quantum_diffusion 47 + quantum_firefly 17 (Quantum Diffusion 64), microcode 52, tiny_inference 32,
factory_mindset 16, deploy_all 12 = 176 in 6 files. Runs: push, pull_request, push, pull_request, push; all success.

## 5. Update steps

1. Update `APPS_TESTS[]` counts (map each test file to its app under `badge/apps/`); keep the order by count.
   If a segment drops below ~110 px (n/TOTAL*1700), move its label to the other row or right-align it (`end: true`).
2. Update the heading number, `TALLY[]` file count and `DESC[2]`.
3. Set `RUNS[]` to the run events (`PR` for pull_request); if more than six runs exist, show the latest six and say
   "latest N of M" in the runs label. If any run failed, add a distinct failed chip (icon `xCircle` plus the text
   "failed"), never colour alone, and change "5 of 5 runs passed", `LEDE[3]` and the notes.
4. If `tests.yml` changes, update `STATIONS[]`, the evidence `lines`, `first`, `mark` and pin `href` to the new SHA.
5. Update the footer tag, date/commit/snapshot line and the notes.

## 6. Validation

`node --check cracktro/deck/tests-ci.js`; preview `#tests-ci` at steps 0-3 and back, hover/focus each bar segment
for its files, open Show evidence, check light mode and reduced motion, and check the footer clears the caption band.

## 7. Pitfalls

- Count test cases, not files or assertions; `benchmark_quantum_diffusion.py` has no `def test_`.
- `test_quantum_firefly.py` exercises `badge/apps/quantum_diffusion`; it belongs to Quantum Diffusion.
- Passing runs show the host suite passed, not that the apps work on a badge; keep the "not in CI" station.
- A dormant workflow is not a removed one: if no runs are new, keep the old window and say so.
