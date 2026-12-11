---
name: cracktro-refresh-finale
description: Recheck the measured gaps behind the cracktro "Where agents fit next" slide and update deck/finale.js; its WHEN/DO rules are illustrative proposals.
---

# Refresh: Where agents fit next

## Workflows mined

| Workflow file | Repo | Role in the slide | Signal mined |
|---|---|---|---|
| `.github/workflows/tests.yml` (Tests) | `$REPO` | gap 1: tests run only on push, PR or dispatch | triggers; run count and dates |
| (none: `.github/skills/deploy-all-apps/SKILL.md`) | `$REPO` | gap 3: physical checklist coverage | apps named in step 7 vs `badge/apps/*` |
| (none: issues) | `$REPO` | gap 4: no issue triage | issue count; any agentic workflow |

## 1. Slide

- File `cracktro/deck/finale.js`, CSS prefix `fn-`.
- Data constants in `build`: `RULES[]` (`gap` text is measured; `when`/`do` are illustrative proposals), `LEDE[]`.
- Strings: footer tag "ILLUSTRATIVE · PROPOSALS", the sources/date line and the notes.

## 2. Window & snapshot

Runs all time to 2026-12-11 (all five on 2026-10-28); test count and checklist at commit 254a049;
issues 2026-09-28..2026-10-28; snapshot 2026-12-10.

## 3. Sources

- `gh run list --workflow tests.yml` (cached in `.cracktro-work/raw/tests-runs.json`); `tests.yml` lines 3-6
- `grep -h "def test_" tests/test_*.py | wc -l`
- `.github/skills/deploy-all-apps/SKILL.md` step 7 vs `ls badge/apps`
- `gh issue list --state all`; `ls .github/workflows` for `*.md` / `*.lock.yml`

## 4. Queries

```sh
. .agents/skills/cracktro/refresh/repo.sh
gh run list -R "$REPO" --workflow tests.yml --limit 200 --json createdAt --jq 'map(.createdAt[:10]) | group_by(.) | map({(.[0]): length}) | add'
grep -h "def test_" tests/test_*.py | wc -l
ls badge/apps; sed -n '/^7\./,/outstanding/p' .github/skills/deploy-all-apps/SKILL.md
gh issue list -R "$REPO" --state all --limit 1000 --json number --jq length
ls .github/workflows
```

Baseline: 5 Tests runs, all 2026-10-28; 176 tests; checklist names 3 of 4 apps (no Tiny Inference); 0 issues; no agentic workflows.

## 5. Update steps

1. Update each `RULES[].gap` string and the matching `LEDE[]` line and notes sentence.
2. If a gap has closed (a scheduled run, triage or agentic workflow lands, or the checklist adds Tiny Inference),
   replace that row's proposal with the next real gap, or turn the row into a measured "done" rule; reconsider the story.
3. Update the footer date; keep `ILLUSTRATIVE · PROPOSALS` while any rule is unbuilt.
