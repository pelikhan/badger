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

#### Reading

[
  {
    "type": "text",
    "text": "Four gaps still walked by hand become WHEN/DO rules on the badge. The rules are proposals, not running workflows."
  },
  {
    "type": "table",
    "caption": "Proposed rules",
    "columns": [
      "Gap today",
      "Proposed rule"
    ],
    "rows": [
      [
        "Tests run only on push",
        "Rerun the 176 tests on a schedule"
      ],
      [
        "Hardware checks need a person",
        "When a pull request touches an app, comment that app's on-badge checklist"
      ],
      [
        "Deploy checklist misses Tiny Inference",
        "When a new app folder appears, open a pull request adding it to the checklist"
      ],
      [
        "No issue triage",
        "Label issues by app"
      ]
    ]
  },
  {
    "type": "text",
    "text": "The final step boots the badge to an unticked checklist of all four apps: the part that stays human."
  }
]

#### Visualization

slide-type: concept
techniques: illustration, table
composition: juxtaposed
animation: progressive-reveal, staged-transition
devices: direct-labels, annotation, pictograms

#### Rank

total: 95.5
scores: thesis 3, arc 3, focus 3, encoding 3, evidence 2, voice 3, memorability 3
fingerprint: 4e17332f91fc
review: 174ca94f-de96-4c3c-9789-69e31ee3534c
rubric: 3
ranked: 2026-12-30
why: The proposed WHEN/DO rules turn the measured limitations into a punchy concrete next action.
fix: Keep the TODAY-to-proposal table and badge preview, and animate one rule at a time to preserve the final message.
