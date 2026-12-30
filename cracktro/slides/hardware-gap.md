### Hardware checks stay manual {#hardware-gap}

#### Summary

Host tests and the simulator rehearse app logic, but Bluetooth sync, asm_thumb kernels and real sensors only show up on a badge, and the deploy skill's physical checklist names three of the four apps.

#### Keywords

physical verification, dress rehearsal, simulator, hardware, Bluetooth, asm_thumb, sensors, deploy-all-apps skill, checklist, Tiny Inference, manual, measured

#### Captions

- Host: The launch is guarded on the host. So what can only the badge itself confirm?
- Builder: Rehearsal covers a lot: a hundred and seventy-six tests, plus a simulator bundle for MicroCode.
- Host: And what never makes it into rehearsal?
- Builder: The Bluetooth sync, Tiny Inference's native kernels, and real sensors. Those need a badge in a hand.
- Host: So the deploy skill keeps a checklist for that?
- Builder: It does, for three of the four apps. Tiny Inference, the one whose kernels only run on a badge, isn't on it.

#### Reading

[
  {
    "type": "table",
    "caption": "Dress rehearsal vs opening night",
    "columns": [
      "Checked on the host",
      "Only a real badge can check"
    ],
    "rows": [
      [
        "176 host tests",
        "Bluetooth LE sync"
      ],
      [
        "MicroCode simulator bundle",
        "asm_thumb kernels"
      ],
      [
        "",
        "Real sensors"
      ]
    ]
  },
  {
    "type": "text",
    "text": "The deploy skill's physical checklist covers three of the four apps; Tiny Inference is missing."
  }
]

#### Visualization

slide-type: data
analytical-intent: comparison, part-to-whole
narrative-pattern: contrast, anomaly
techniques: custom:strike-out-columns, table
composition: juxtaposed
animation: staged-transition, progressive-reveal
devices: highlight, direct-labels, annotation, evidence-drill

#### Rank

total: 97
scores: thesis 3, arc 3, focus 3, encoding 3, evidence 3, voice 3, memorability 2
fingerprint: b98aaec6ad58
review: 174ca94f-de96-4c3c-9789-69e31ee3534c
rubric: 3
ranked: 2026-12-30
why: The host-versus-opening-night contrast states the remaining hardware uncertainty plainly.
fix: Use the opening-night strike-out-column comparison and retain the single strongest badge-only check.
