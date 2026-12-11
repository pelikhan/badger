---
name: cracktro-refresh-safe-deploy
description: Recompute the measured data on the cracktro "Nothing copies until all pass" slide and update deck/safe-deploy.js.
---

# Refresh: Nothing copies until all pass

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: deploy tooling, not a workflow) | `$REPO` | deploy_all.py preflight, write loop, destination check | host test count, refusal and stop behaviour, app folder names |

## 1. Slide

- File `cracktro/deck/safe-deploy.js`, marker `// Nothing copies until all pass`, CSS prefix `sd-`.
- Data: the four app lights and slots come from the kit's `APPS` (`badge/apps/<dir>`); the pad check (BADGER ✓, RP2350 ✕) from `check_destination()`; the go/no-go poll and sequential copy from `deploy_all()` in `tools/deploy_all.py`.
- Strings: footer "12 host tests pin this flow · deploy_all.py at 254a049", and the Show evidence excerpt `README.md` L84-L98 pinned at `8c7ef1cb160f19a8adc8fb558fbcfdf735a8968e`.
- Illustrative: the HOLD step (quantum_diffusion fails preflight) and the ABORT step (copy stops at slot 3); no recorded failure exists. The tag reads "ILLUSTRATIVE · hold, abort".

## 2. Window & snapshot

Code snapshot at commit 254a049. No time window: the flow is source and the value is a test count.
Roll forward by re-reading the files at the new HEAD and updating the commit in the footer. Re-pin the evidence
href to a pushed commit whose `README.md` lines 84-98 match the excerpt.

## 3. Sources

- `tools/deploy_all.py` (`check_destination`, lines 83-107; `deploy_all`, lines 110-138)
- `README.md` (Deploy the whole collection, lines 84-98)
- `tests/test_deploy_all.py` (host tests)
- `badge/apps/` (app folders)

## 4. Queries

```sh
sed -n '83,138p' tools/deploy_all.py
grep -c "def test" tests/test_deploy_all.py
ls badge/apps
sed -n '84,98p' README.md
```

