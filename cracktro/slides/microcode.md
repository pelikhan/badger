### WHEN/DO tiles program the badge {#microcode}

#### Notes

illustrative

#### Summary

MicroCode puts an offline WHEN/DO icon editor on the badge itself: an event tile and a command tile make a rule, and five pages of up to eight rules live on the device with an autosaved draft and three save slots.

#### Keywords

MicroCode, WHEN/DO, tiles, rules, icon editor, offline programming, pages, save slots, draft, /state, sensors, shake, tilt, Examples, Tilt faces, Smiley buttons, 5x5 image, host tests

#### Captions

- Host: The story we just watched was written in code. Could I write code on the badge itself?
- Builder: You can. MicroCode is a little editor built from icon tiles. A rule starts with WHEN, so pick an event, say a shake.
- Host: And then the badge just knows what to do?
- Builder: Not yet. You add DO tiles: show a picture, a smiley, once. Now shake it and the smiley appears.
- Host: Can I change the trigger?
- Builder: Swap one tile. Tilt left for a sad face, or press right. Those come straight from the built-in examples.
- Host: How big can a program get?
- Builder: Five pages, up to eight rules each. Edits autosave a draft and there are three save slots, all on the badge, no laptop.

#### Reading

[
  {
    "type": "text",
    "text": "A rule is a WHEN event tile followed by DO command tiles. The slide builds rules from the app's built-in examples: shake to show a smiley once, tilt left for a sad face, or press right."
  },
  {
    "type": "table",
    "caption": "Program limits",
    "columns": [
      "Item",
      "Limit"
    ],
    "rows": [
      [
        "Pages",
        "5"
      ],
      [
        "Rules per page",
        "up to 8"
      ],
      [
        "Save slots",
        "3, plus an autosaved draft"
      ]
    ]
  }
]

#### Visualization

slide-type: code
techniques: code-listing, illustration
composition: juxtaposed
animation: progressive-reveal, outcome-loop
devices: direct-labels, annotation, highlight

#### Rank

total: 84.8
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 2
fingerprint: d31acda3f8a2
rubric: 3
ranked: 2026-12-21
why: The smile tile matches the badge pixel for pixel, but the test count competes with the rule and the narration calls a change of both trigger and face a one-tile swap.
fix: Outcome loop — “Program a shake to make the badge smile”: highlight the firing WHEN and matching DO, keep the smile constant when swapping triggers and move test counts to evidence.

