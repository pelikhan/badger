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

#### Reading

[
  {
    "type": "text",
    "text": "On every push and pull request, a read-only GitHub runner checks out the code, installs Python 3.12 and runs everything in the tests folder."
  },
  {
    "type": "table",
    "caption": "Host test cases",
    "columns": [
      "Suite",
      "Tests"
    ],
    "rows": [
      [
        "Quantum Diffusion",
        "64"
      ],
      [
        "Other suites, largest first",
        "52, 32, 16"
      ],
      [
        "deploy_all.py",
        "12"
      ],
      [
        "Total",
        "176"
      ]
    ]
  },
  {
    "type": "text",
    "text": "All five recorded runs passed; none of them touches a real badge."
  }
]

#### Visualization

slide-type: data
analytical-intent: flow, part-to-whole
narrative-pattern: accumulation, journey
techniques: flow-diagram, stacked-bar
composition: sequential
animation: staged-transition, progressive-reveal
devices: direct-labels, annotation, evidence-drill
continuity: keeps the customs crossing from #app-contract, now as a host-side conveyor that the same app folders ride through the tests before deployment

#### Rank

total: 75.8
scores: thesis 3, arc 3, focus 1, encoding 2, evidence 3, voice 2, memorability 1
fingerprint: d32375593485
rubric: 3
ranked: 2026-12-21
why: The proportional test bar works, but five setup cards, the bar and five result chips compete while the untouched badge sits in a corner.
fix: Juxtaposition — “Five runs passed without touching a badge”: end the segmented test conveyor at a visible gap before an unplugged badge; move setup details into evidence.

