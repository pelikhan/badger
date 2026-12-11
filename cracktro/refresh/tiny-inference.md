---
name: cracktro-refresh-tiny-inference
description: Recompute the measured data on the cracktro "A 12,932-parameter poet" slide and update deck/tiny-inference.js.
---

# Refresh: A 12,932-parameter poet

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: app source and training tool, not a workflow) | `$REPO` | Tiny Inference app | parameter count, vocabulary, sizes, held-out metrics, gates, sample poems |

## 1. Slide

- File `cracktro/deck/tiny-inference.js`, marker `// A 12,932-parameter poet`, CSS prefix `ti-`.
- `POEMS`: 12 couplets sampled from the shipped `assets/poet.bin` by the host integer reference (seed 349).
- `SIZES`: poet.bin 13,336 B; guard 64 KiB; SRAM 520 KiB; PSRAM 8 MiB; SmolLM2-135M at 4-bit ≈64 MiB.
- Strings: heading and big number "12,932", chips "68 tokens · 64 hidden · int8", MODEL page "64 × 136", "68 × 68",
  "64 words", "3–8 words a line"; CHECKS page "1.80", "gate ≤ 2.5", "99.96%", "gate ≥ 98%"; ledes; notes.

## 2. Window & snapshot

Code snapshot at commit 254a049 (2026-12-10). No time window: values are source constants, a manifest and a
deterministic sample. Roll forward by re-running the queries at the new HEAD.

## 3. Sources

- `badge/apps/tiny_inference/README.md` (## Requirements and limits, ## Trained poetry model and device fit)
- `badge/apps/tiny_inference/assets/poet.json` (`trainable_parameters`, `vocabulary`, `hidden`, `weight_bytes`, `training`)
- `tools/train_tiny_poet.py` (`verify_export`, gate `accuracy < 0.98 or loss > 2.5`)
- `tests/test_tiny_inference.py` (`RuntimeTests.poet`, `ReferenceKernel`)

## 4. Queries

```sh
jq '{trainable_parameters, vocabulary, hidden, weight_bytes, training: {held_out_cross_entropy: .training.held_out_cross_entropy, held_out_argmax_category_accuracy: .training.held_out_argmax_category_accuracy}}' badge/apps/tiny_inference/assets/poet.json
wc -c < badge/apps/tiny_inference/assets/poet.bin
grep -n "accuracy < 0.98 or loss > 2.5" tools/train_tiny_poet.py
cd tests && python3 -c "
import json, test_tiny_inference as t
tc = t.RuntimeTests('test_poet_endless_generation_is_bounded_and_learned'); tc.setUp()
p = tc.poet(349); list(p.prepare()); out = []
for _ in range(12):
    while not p.complete: list(p.step())
    out.append(list(p.text)); p.restart()
print(json.dumps(out)); tc.doCleanups()"
```

Baseline: 12932 parameters, 68 tokens, 64 hidden, 13328 weight bytes, poet.bin 13336 bytes, loss 1.803731,
accuracy 0.999581; first poem "Patient seeds breathe beside golden ferns." / "Mossy pines breathe beside green ferns."

## 5. Update steps

1. Replace `POEMS` with the new sample; keep `START[2]` on a poem that repeats a word.
2. Update `SIZES`, the big number, heading, chips, MODEL page and CHECKS page values.
3. Update the ledes, notes (keep "illustrative"), and the slides.md Summary and Captions.
4. If the heading number changes, update the slides.md heading and the dossier.

## 6. Validation

`node --check cracktro/deck/tiny-inference.js`; preview `#tiny-inference` at every step and in reduced motion;
check the "ILLUSTRATIVE · recreated screen" tag and that the longest poem line wraps inside the screen.

## 7. Pitfalls

- Poems come from the host reference kernel with Python's RNG; a badge samples with its own random bits, so device
  poems differ. The screen layout and word pacing are recreations, not captures.
- The SmolLM2 size is the README's ≈64 MiB estimate for ideal 4-bit packing of 135M weights, not a measurement.
- Do not place the model in SRAM: the heap requirement (512 KiB free) exceeds SRAM, so sizes are a yardstick only.
