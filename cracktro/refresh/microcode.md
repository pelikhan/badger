---
name: cracktro-refresh-microcode
description: Recompute the measured data on the cracktro "WHEN/DO tiles program the badge" slide and update deck/microcode.js.
---

# Refresh: WHEN/DO tiles program the badge

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: app source, not a workflow) | `$REPO` | MicroCode app | page count, rules per page, save slots, host test count, default and example rules |

## 1. Slide

- File `cracktro/deck/microcode.js`, marker `// WHEN/DO tiles program the badge`, CSS prefix `mc-`.
- Data: the Try rules (`Move · shake`, `Tilt faces`, `Smiley buttons`) and the HAPPY/SAD 5x5 bitmaps, copied from `badge/apps/microcode/model.py`.
- Strings: bar "PAGE 1/5", room strip "5 pages × 8 rules" (5x8 unit grid), chips "draft · 1 · 2 · 3", "52 host tests",
  lede for step 2 ("Five pages of up to eight rules … three slots"), source tag "at 254a049", and the notes.

## 2. Window & snapshot

Code snapshot at commit 254a049 (2026-12-10). No time window: the values are static source constants and a test count.
Roll forward by re-reading the files at the new HEAD and updating the commit in the source tag.

## 3. Sources

- `badge/apps/microcode/model.py` (`PAGES`, `MAX_RULES`, `new_rule`, `HAPPY`/`SAD`, Examples)
- `badge/apps/microcode/editor.py` (save slots `("1", "2", "3")`, help text "one of 3 slots … autosave a draft")
- `badge/apps/microcode/README.md`
- `tests/test_microcode.py` (host tests)

## 4. Queries

```sh
grep -n "^PAGES =\|^MAX_RULES =" badge/apps/microcode/model.py
grep -n 'for slot in' badge/apps/microcode/editor.py
grep -c "def test" tests/test_microcode.py
```

Baseline: `PAGES = 5`, `MAX_RULES = 8`, slots `("1", "2", "3")`, `52` tests.

## 5. Update steps

1. If `PAGES` or `MAX_RULES` changed, update "PAGE 1/5", "5 pages × 8 rules", the unit-grid size, the step-2 lede and notes.
2. If the slot tuple changed, update the chips, lede and notes.
3. Update "52 host tests" and the notes with the new test count.
4. If `new_rule` defaults, the Examples or the bitmaps changed, update the Try rules and `HAPPY`/`SAD` copies.
5. Update the commit in the source tag.

## 6. Validation

`node --check cracktro/deck/microcode.js`; preview `#microcode` at every step, press each Try button,
and check the "ILLUSTRATIVE · simulated badge" flag stays visible.

## 7. Pitfalls

- The badge animation is a simulation, not a capture; keep the illustrative flag.
- Test counts include every `def test` in the file; do not count tests from sibling apps.

## Story

```json story
{
  "id": "microcode",
  "heading": "WHEN/DO tiles program the badge",
  "spatial": {
    "candidate": false,
    "reason": "A direct code-to-consequence split keeps each WHEN/DO tile and reaction legible."
  },
  "kicker": "MicroCode",
  "workflows": [
    "microcode"
  ],
  "status": "measured",
  "intent": {
    "source": "inferred",
    "provenance": [
      "badge/apps/microcode/README.md",
      "tests/test_microcode.py (52 cases)",
      "tools/simulator_project.py",
      ".cracktro-work/context.md"
    ],
    "problem": "(inferred) Programming a badge normally needs a laptop and a text editor.",
    "outcome": "Anyone can build a program on the badge itself with icon tiles, offline.",
    "mechanism": "A clean-room WHEN/DO editor: up to eight rules per page across five pages, a draft plus three slots under /state, sensors and animations; the official simulator can preview it via tools/simulator_project.py.",
    "beneficiaries": "Badge owners new to code, and hackers.",
    "success": [
      "Rules can be built, run and stored on the badge"
    ],
    "questions": [
      "What can a rule do and how many fit?"
    ],
    "evolution": [
      {
        "when": "2026-10-28",
        "change": "App and tooling landed in the repository's only active day of pushes (created and last pushed 2026-10-28; context.md)."
      }
    ]
  },
  "evidence": [
    {
      "id": "e1",
      "level": "context",
      "claim": "MicroCode has five pages, up to eight rules per page and three storage slots plus a draft.",
      "source": "badge/apps/microcode/README.md :3, :57, :98",
      "value": "5 pages, 8 rules/page, 3 slots",
      "window": "repository at HEAD 254a049",
      "snapshot": "2026-12-10"
    },
    {
      "id": "e2",
      "level": "mechanism",
      "claim": "Tile glyphs and 5x5 images are integer bitmaps drawn with rectangles; no PNG, network or credentials.",
      "source": "badge/apps/microcode/README.md intro"
    },
    {
      "id": "e3",
      "level": "mechanism",
      "claim": "Rules react to badge sensors and timers (250 ms, 1 s, 5 s, random).",
      "source": "badge/apps/microcode/README.md :103-107"
    },
    {
      "id": "e4",
      "level": "activity",
      "claim": "52 host test cases target MicroCode.",
      "source": "inventory.json tooling tests per_file test_microcode.py",
      "value": "52",
      "window": "repository at HEAD 254a049",
      "snapshot": "2026-12-10"
    }
  ],
  "narrative": {
    "patterns": [
      "accumulation"
    ],
    "thesis": "Programming the badge needs no laptop: a WHEN tile, a DO tile, and the badge answers; five pages of such rules live on the device itself.",
    "structure": "aristotelian",
    "techniques": [
      "specificity",
      "juxtaposition"
    ],
    "limits": [
      "The example rule (WHEN shake DO show image) is illustrative, chosen for the demo.",
      "The badge launcher shows a generic icon for MicroCode."
    ],
    "beats": [
      {
        "assertion": "A rule is a WHEN tile followed by DO tiles.",
        "evidence": [
          "e2"
        ],
        "visual": "Left: the enlarged 160x120 editor; a WHEN shake tile drops into row 1."
      },
      {
        "assertion": "Adding a DO show-image tile completes the rule and the badge reacts.",
        "evidence": [
          "e2",
          "e3"
        ],
        "visual": "Right: the badge screen shows the 5x5 image after a shake animation."
      },
      {
        "assertion": "Five pages of eight rules, stored in three slots, run without a laptop.",
        "evidence": [
          "e1",
          "e4"
        ],
        "visual": "Page dots and slot icons fill in; small '52 host tests' badge."
      }
    ]
  },
  "concepts": [
    {
      "stars": 5,
      "name": "Labelled editor screenshot",
      "metaphor": "none",
      "mechanics": "A static drawing of the WHEN/DO editor with callouts for the six tiles, pages and slots.",
      "scores": {
        "intent": 2,
        "mapping": 3,
        "evidence": 3,
        "surprise": 0,
        "comprehension": 3,
        "originality": 1,
        "feasibility": 3
      }
    },
    {
      "stars": 7,
      "name": "Light-switch wiring",
      "metaphor": "light-switch wiring",
      "mechanics": "composition: a wall switch (WHEN) wired to a lamp (DO); animation: flipping the switch lights the lamp, which becomes the badge's 5x5 picture.",
      "scores": {
        "intent": 2,
        "mapping": 1,
        "evidence": 2,
        "surprise": 1,
        "comprehension": 3,
        "originality": 2,
        "feasibility": 3
      }
    },
    {
      "stars": 9,
      "name": "Live rule bench",
      "metaphor": "none",
      "mechanics": "Code-to-consequence split: the real six-tile rule row on the left, a simulated badge on the right replaying the rule (event motion, then the 5x5 picture). Steps add WHEN, then DO, then the five-page, three-slot room; Try buttons swap in rules the app ships (Move default, Examples Tilt faces and Smiley buttons).",
      "scores": {
        "intent": 3,
        "mapping": 3,
        "evidence": 3,
        "surprise": 2,
        "comprehension": 3,
        "originality": 3,
        "feasibility": 3
      },
      "selected": true,
      "rationale": "Beats the screenshot (runner-up on total) because the audience sees cause become consequence and can swap the trigger themselves; the wiring metaphor misleads (a rule also has condition, repeat and rule tiles) and the domino chain hides the tiles the audience should recognise."
    },
    {
      "stars": 9,
      "name": "Domino chain",
      "metaphor": "domino chain",
      "mechanics": "animation: a shake knocks the first domino, toppling a chain into a picture; revelation: each domino is one tile.",
      "scores": {
        "intent": 2,
        "mapping": 1,
        "evidence": 2,
        "surprise": 3,
        "comprehension": 2,
        "originality": 2,
        "feasibility": 2
      }
    },
    {
      "stars": 11,
      "name": "Program the room",
      "metaphor": "live exhibit",
      "mechanics": "interaction: every attendee builds a rule on their own badge and the hall's badges react together; infeasible in a deck and needs physical hardware.",
      "scores": {
        "intent": 3,
        "mapping": 3,
        "evidence": 1,
        "surprise": 3,
        "comprehension": 2,
        "originality": 3,
        "feasibility": 0
      }
    }
  ],
  "metaphor": {
    "world": "none"
  },
  "layout": "Code ↔ consequence split: six-tile WHEN/DO rule row (left, 1040px) beside a simulated 320x240 badge replaying the rule (right); steps WHEN → DO → room (5 pages x 8 rules, draft + 3 slots, 52 host tests); Try buttons swap in shipped rules.",
  "interaction": "Pick a different WHEN trigger tile to see the matching reaction (illustrative).",
  "band": {
    "id": "product",
    "role": "build"
  },
  "reconsider": [
    "Page, rule or slot limits change"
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
      "removal": "Removing it loses the creative-coding feature; keep.",
      "substitution": "Specific tile language; passes.",
      "causality": "Rule-to-reaction is program semantics, not an empirical causal claim."
    }
  }
}
```
