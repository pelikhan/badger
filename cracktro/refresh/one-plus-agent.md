---
name: cracktro-refresh-one-plus-agent
description: Recompute the measured pull-request, issue and agent-run counts on the cracktro "11 of 12 PRs merged" slide and update deck/one-plus-agent.js.
---

# Refresh: 11 of 12 PRs merged

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| Copilot coding agent (dynamic `copilot-swe-agent`, not a workflow file) | `$REPO` | authored one PR | PR author type, agent run count and conclusions |
| (none: repository activity) | `$REPO` | pull requests and issues | PR state per number, issue count |

## 1. Slide

- File `cracktro/deck/one-plus-agent.js`, marker `// 11 of 12 PRs merged`, CSS prefix `pa-`.
- Data constants in `build`: `N = 12`, `OPEN = new Set([8])`, `AGENT = new Set([12])`.
- Strings: heading "11 of 12 PRs merged", `LEDE[]`, `TALLY[]` ("12 opened", "11 merged · 1 open", "11 maintainer · 1 agent"),
  `DESC[]`, the agent note "Copilot cloud agent: 2 runs, both succeeded", the empty-lane "0" values and subtitles,
  the footer tag "MEASURED · n = 12 PRs", the window/snapshot line, and the notes.

## 2. Window & snapshot

PR window 2026-09-28..2026-10-28 (all PRs #1-#12 were created 2026-10-28), snapshot 2026-12-10.
Roll forward by re-running the queries; if new PRs exist, extend the window to cover them and update the snapshot date.

## 3. Sources

- `gh pr list --state all` (number, state, author, createdAt)
- `gh issue list --state all`
- Actions runs of the Copilot cloud agent dynamic workflow (`.cracktro-work/inventory.json` `dynamic_workflows_not_counted`)
- Workflow files under `.github/workflows/` (agentic workflows are `*.md` with a compiled `*.lock.yml`)

## 4. Queries

```sh
. .agents/skills/cracktro/refresh/repo.sh
gh pr list -R "$REPO" --state all --limit 200 --json number,state,author,createdAt \
  --jq 'sort_by(.number)[] | [.number, .state, .author.login, .author.is_bot, .createdAt[:10]] | @tsv'
gh issue list -R "$REPO" --state all --limit 200 --json number --jq length
gh run list -R "$REPO" --limit 200 --json workflowName,conclusion \
  --jq '[.[] | select(.workflowName | test("Copilot"; "i"))] | group_by(.conclusion) | map({(.[0].conclusion): length}) | add'
ls .github/workflows/*.md 2>/dev/null | wc -l
```

Baseline: 12 PRs; #8 OPEN, others MERGED; #12 by `app/copilot-swe-agent` (bot), others by the maintainer; 0 issues;
Copilot agent runs 2, both `success`; 0 agentic workflows.

## 5. Update steps

1. Set `N` to the PR count and `OPEN`/`AGENT` to the open and agent-authored PR numbers.
2. Update the heading (merged of total), `TALLY[]`, `LEDE[]`, `DESC[]` and the footer `n =` tag.
3. If N grows past 12, the 120px units no longer fit one row of 1616px: shrink `.pa-box`/`.pa-u` width or wrap to two rows.
4. Update the agent-run note, the empty-lane zeros (and remove a lane's "empty" framing if it becomes non-zero).
5. Update the window/snapshot line and the notes; keep the counts-not-effort caveat.

## 6. Validation

`node --check cracktro/deck/one-plus-agent.js`; preview `#one-plus-agent` at steps 0-3 and back,
hover/focus each unit for its tooltip, check light mode and reduced motion, and check the footer clears the caption band.

## 7. Pitfalls

- `author.is_bot` identifies the coding agent; do not count human-merged agent PRs as human-authored.
- Counts measure volume, not effort or quality; one agent PR is not the agent's share of the work.
- Closed-unmerged PRs (state CLOSED) are neither merged nor open; add a third unit style if one appears.

## Story

```json story
{
  "id": "one-plus-agent",
  "heading": "11 of 12 PRs merged",
  "spatial": {
    "candidate": false,
    "reason": "The small measured PR unit chart is most legible on one aligned plane."
  },
  "kicker": "Repository activity",
  "workflows": [
    "copilot-swe-agent"
  ],
  "status": "measured",
  "intent": {
    "source": "inferred",
    "provenance": [
      ".cracktro-work/context.md Activity",
      ".cracktro-work/inventory.json dynamic_workflows_not_counted"
    ],
    "problem": "(inferred) Four apps plus tooling is a lot for one maintainer.",
    "outcome": "Work lands through small reviewed pull requests, some written by a coding agent.",
    "mechanism": "One human maintainer opens and merges PRs; the Copilot cloud agent authored one.",
    "beneficiaries": "The maintainer and future contributors.",
    "success": [
      "PRs merge rather than stall"
    ],
    "questions": [
      "How much work landed, and who wrote it?"
    ],
    "evolution": [
      {
        "when": "2026-09-28..2026-10-28",
        "change": "12 PRs opened, 11 merged; no activity after 2026-10-28."
      }
    ]
  },
  "evidence": [
    {
      "id": "e1",
      "level": "activity",
      "claim": "12 PRs opened, 11 merged, 1 open.",
      "source": ".cracktro-work/context.md Activity (gh pr list)",
      "value": "12 opened / 11 merged / 1 open",
      "window": "2026-09-28..2026-10-28",
      "snapshot": "2026-12-10"
    },
    {
      "id": "e2",
      "level": "activity",
      "claim": "1 of 12 PRs was authored by the Copilot coding agent; 11 by a human.",
      "source": ".cracktro-work/context.md Activity",
      "value": "1 bot / 11 human",
      "window": "2026-09-28..2026-10-28",
      "snapshot": "2026-12-10"
    },
    {
      "id": "e3",
      "level": "activity",
      "claim": "The Copilot cloud agent dynamic workflow ran twice, both successful.",
      "source": ".cracktro-work/inventory.json dynamic_workflows_not_counted",
      "value": "2 runs / 2 success",
      "window": "all time to 2026-12-11",
      "snapshot": "2026-12-10"
    },
    {
      "id": "e4",
      "level": "context",
      "claim": "No issues were filed; there are no agentic workflows.",
      "source": ".cracktro-work/context.md; .cracktro-work/inventory.json aws_status",
      "value": "0 issues",
      "window": "2026-09-28..2026-10-28",
      "snapshot": "2026-12-10"
    }
  ],
  "narrative": {
    "patterns": [
      "accumulation"
    ],
    "thesis": "Four apps and their tooling arrived as 12 small pull requests from one maintainer and a coding agent; 11 merged, and the issue tracker stayed empty.",
    "structure": "in-medias-res",
    "techniques": [
      "specificity"
    ],
    "limits": [
      "Small n and a historical window; no activity after 2026-10-28.",
      "Counts say nothing about effort or quality; one bot PR does not measure the agent's share of work."
    ],
    "beats": [
      {
        "assertion": "12 pull requests carried the collection in.",
        "evidence": [
          "e1"
        ],
        "visual": "12 PR squares drop into a row."
      },
      {
        "assertion": "11 merged and one is still open; one came from the coding agent.",
        "evidence": [
          "e1",
          "e2",
          "e3"
        ],
        "visual": "Squares fill blue for merged, outlined for open; one square carries an agent glyph."
      },
      {
        "assertion": "No issues were filed, and no agentic workflows run here yet.",
        "evidence": [
          "e4"
        ],
        "visual": "An empty issue lane beside the PR row, labelled 0."
      }
    ]
  },
  "concepts": [
    {
      "stars": 5,
      "name": "Big number",
      "metaphor": "none",
      "mechanics": "A single 11/12 number.",
      "scores": {
        "intent": 2,
        "mapping": 1,
        "evidence": 3,
        "surprise": 0,
        "comprehension": 3,
        "originality": 1,
        "feasibility": 3
      },
      "visual": {
        "techniques": [
          "big-number"
        ],
        "composition": "single",
        "animation": "none",
        "scores": {
          "perception": 3,
          "accuracy": 2,
          "memorability": 2,
          "accessibility": 3,
          "originality": 1,
          "performance": 3
        }
      }
    },
    {
      "stars": 7,
      "name": "Unit chart",
      "metaphor": "none",
      "mechanics": "12 PR units animate from opened to merged with an agent marker; empty issue lane.",
      "scores": {
        "intent": 3,
        "mapping": 3,
        "evidence": 3,
        "surprise": 2,
        "comprehension": 3,
        "originality": 2,
        "feasibility": 3
      },
      "selected": true,
      "rationale": "Unit marks keep the small n honest and visible: each PR is one square, so 11/12, the open one and the single agent PR read without a scale; beats the Big number runner-up, which hides the open PR and the author split.",
      "visual": {
        "techniques": [
          "unit-chart"
        ],
        "composition": "juxtaposed",
        "animation": "progressive-reveal",
        "scores": {
          "perception": 3,
          "accuracy": 3,
          "memorability": 2,
          "accessibility": 3,
          "originality": 2,
          "performance": 3
        }
      }
    },
    {
      "stars": 9,
      "name": "Workbench",
      "metaphor": "workbench",
      "mechanics": "Two workers at a bench passing parts.",
      "scores": {
        "intent": 2,
        "mapping": 2,
        "evidence": 1,
        "surprise": 2,
        "comprehension": 2,
        "originality": 2,
        "feasibility": 2
      },
      "visual": {
        "techniques": [
          "data-comic"
        ],
        "composition": "panels",
        "animation": "staged-transition",
        "scores": {
          "perception": 2,
          "accuracy": 1,
          "memorability": 3,
          "accessibility": 2,
          "originality": 3,
          "performance": 2
        }
      }
    }
  ],
  "metaphor": {
    "world": "none"
  },
  "layout": "Measured chart that animates into evidence: header (kicker, 84px heading, per-step lede) over a 1700px PR lane of 12 numbered 120px units (merged solid + merge icon, open dashed + 'open' tag, author glyph row, agent-run note), two dashed empty lanes (Issues filed 0, Agentic workflows 0) at step 3, and a two-line MEASURED source footer.",
  "interaction": "Hover a PR unit for its state and author type (human or agent), no names.",
  "band": {
    "id": "automation",
    "role": "Establisher"
  },
  "reconsider": [
    "New PRs or issues appear",
    "Agentic workflows are added"
  ],
  "review": {
    "stage": "plan",
    "reviewer": "self",
    "scores": {
      "intent": 2,
      "mechanism": 2,
      "grounding": 3,
      "significance": 2,
      "metaphor": 2,
      "delight": 2,
      "visual": 2,
      "originality": 2,
      "honesty": 3,
      "coherence": 2
    },
    "notes": "Architect self-review at plan stage; producers re-explore concepts at stage 5 and the editor reviews captures at stage 7.",
    "tests": {
      "removal": "Sets the scale of the operation; keep.",
      "substitution": "Specific counts; passes.",
      "causality": "No causal claim; counts only.",
      "diversity": "Three signatures (big-number|single, unit-chart|juxtaposed, data-comic|panels); inventory has no unit-chart, so the pick adds a new technique to the deck. Pass.",
      "encoding": "Count = one square per PR (no scale to distort); state uses fill plus icon plus dashed border, author uses glyph plus label, so nothing depends on colour alone; empty lanes show a literal 0. Pass."
    }
  },
  "visualization": {
    "takeaway": "Eleven of twelve pull requests merged, one written by the Copilot coding agent, with no issues filed.",
    "audience": "Universe badge audience; knows what a pull request is, not this repository's history.",
    "data": "12 PRs (#1-#12), 2026-09-28..2026-10-28; fields: state (merged/open) and author type (maintainer/coding agent); plus 0 issues, 0 agentic workflows, 2 agent runs; measured snapshot 2026-12-10.",
    "intent": [
      "part-to-whole",
      "comparison"
    ],
    "patterns": [
      "accumulation"
    ],
    "engines": {
      "considered": ["plot", "matrix"],
      "reason": "Plot handles the unit chart's aligned counts and state progression; Matrix would be suitable for the author/state grouping but adds no new reading."
    },
    "inventory": "5 of 15 slides classified (four-offline-apps, factory-mindset, microcode, quantum-diffusion, inspiration); none uses unit-chart; automation band neighbours are unclassified stubs."
  }
}
```
