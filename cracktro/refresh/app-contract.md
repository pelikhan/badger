---
name: cracktro-refresh-app-contract
description: Recompute the measured data on the cracktro "Every app deploys on its own" slide and update deck/app-contract.js.
---

# Refresh: Every app deploys on its own

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: tooling and contract, not a workflow) | `$REPO` | deploy_all.py discovery checks | refusal rules, host test count, app folder names |

## 1. Slide

- File `cracktro/deck/app-contract.js`, marker `// Every app deploys on its own`, CSS prefix `ac-`.
- Data: `RULES` (the four refusal chips) from `discover_apps()` in `tools/deploy_all.py`; crate names from the kit's `APPS` (`badge/apps/<dir>`).
- Strings: lede step 2 and the stamp "12 host tests pin the rules", footer "Sources: AGENTS.md, tools/deploy_all.py, 12 tests at 254a049", and the Show evidence excerpt `AGENTS.md` L44-L49 pinned at `8c7ef1cb160f19a8adc8fb558fbcfdf735a8968e`.
- Illustrative: the bad crates (`menu`, `my_app` + icon.png, symlink, no `__init__.py`); no recorded rejection exists.

## 2. Window & snapshot

Code snapshot at commit 254a049 (2026-12-10). No time window: the rules are source and the value is a test count.
Roll forward by re-reading the files at the new HEAD and updating the commit in the footer. Re-pin the evidence
href to a pushed commit whose `AGENTS.md` lines 44-49 match the excerpt.

## 3. Sources

- `tools/deploy_all.py` (`discover_apps`, lines 53-80)
- `AGENTS.md` (Collection layout, lines 44-49)
- `tests/test_deploy_all.py` (host tests)
- `badge/apps/` (app folders)

## 4. Queries

```sh
sed -n '53,80p' tools/deploy_all.py
grep -c "def test" tests/test_deploy_all.py
ls badge/apps
sed -n '44,49p' AGENTS.md
```
