### A 12,932-parameter poet {#tiny-inference}

#### Notes

illustrative

#### Summary

Tiny Inference writes endless two-line poems offline with its own 12,932-parameter int8 word model on the badge's Cortex-M33; the 13,336-byte model is checked bit-exact against training, though its 64-word poems can repeat.

#### Keywords

Tiny Inference, language model, word RNN, int8, quantization, asm_thumb, Cortex-M33, poems, parameters, SRAM, PSRAM, SmolLM2, bit-exact, offline

#### Captions

- A language model on a badge? Really?
- A very small one. It writes two-line poems, one word at a time, on the badge's own processor.
- How small is very small?
- Under thirteen thousand parameters. The whole model file is about thirteen kilobytes.
- And a real language model?
- Even the smallest SmolLM2 needs about sixty-four megabytes. That is far more memory than the badge has.
- Is the poet any good?
- It's checked to match its training exactly. But it only knows sixty-four words, so poems repeat.

#### Reading

[
  {
    "type": "text",
    "text": "A typewriter writes a two-line poem one word at a time, then a MENU dashboard shows the model's size."
  },
  {
    "type": "table",
    "caption": "Model facts",
    "columns": [
      "Measure",
      "Value"
    ],
    "rows": [
      [
        "Parameters",
        "12,932 (int8)"
      ],
      [
        "Model file",
        "13,336 bytes"
      ],
      [
        "Vocabulary",
        "64 words"
      ],
      [
        "Processor",
        "the badge's Cortex-M33"
      ],
      [
        "Smallest SmolLM2, for comparison",
        "about 64 MB"
      ]
    ]
  },
  {
    "type": "text",
    "text": "The model is checked bit-exact against training, but with 64 words its poems can repeat."
  }
]

#### Visualization

slide-type: data
analytical-intent: comparison, part-to-whole
narrative-pattern: contrast, reveal
techniques: big-number, dot-plot, custom:typewriter-stream
composition: dashboard
animation: staged-transition, custom:typewriter
devices: direct-labels, annotation, highlight

#### Rank

total: 68.2
scores: thesis 2, arc 3, focus 2, encoding 2, evidence 1, voice 2, memorability 2
fingerprint: 068bebe07ddb
rubric: 3
ranked: 2026-12-21
why: Repeated words in gold make the poet’s limits visible, but the checklist gives no evaluation sample or run source for 99.96%; matching training does not answer whether the poems are good.
fix: Highlight + annotation — “The badge writes offline with just 64 words”: connect each repeated pair, replace the duplicate parameter count with the vocabulary limit and source the checks with run, sample and gates.

