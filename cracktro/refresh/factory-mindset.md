---
name: cracktro-refresh-factory-mindset
description: Recompute the measured data on the cracktro "A PR story told in 15 scenes" slide and update deck/factory-mindset.js.
---

# Refresh: A PR story told in 15 scenes

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| (none: app source, not a workflow) | `$REPO` | Factory Mindset app | scene list, per-scene durations, transition time |

## 1. Slide

- File `cracktro/deck/factory-mindset.js`, marker `// A PR story told in 15 scenes`, CSS prefix `fmx-`.
- Data constants: `SCENES` (copied from `SLIDES` in `badge/apps/factory_mindset/factory_slides.py`),
  `DUR`, `TRANS`, `REVEAL` (from `DURATIONS`, `TRANSITION_MS`, `REVEAL_MS` in `factory_player.py`).
- Strings: heading "15 scenes", lede "Fifteen scenes … ≈ 93 s", axis "15 scenes", "≈ 93 s", source tag "at 254a049".

## 2. Window & snapshot

Code snapshot at commit 254a049 (2026-12-10). No time window: the values are static source constants.
Roll forward by re-reading the files at the new HEAD and updating the commit in the source tag.

## 3. Sources

- `badge/apps/factory_mindset/factory_player.py` (`DURATIONS`, `TRANSITION_MS`, `REVEAL_MS`)
- `badge/apps/factory_mindset/factory_slides.py` (`SLIDES`, colours)
- `badge/apps/factory_mindset/README.md` ## Usage ("fifteen scenes … about 93 seconds")

## 4. Queries

```sh
python3 - <<'PY'
import ast, pathlib
src = pathlib.Path("badge/apps/factory_mindset/factory_player.py").read_text()
v = {t.targets[0].id: ast.literal_eval(t.value) for t in ast.parse(src).body
     if isinstance(t, ast.Assign) and isinstance(t.targets[0], ast.Name) and t.targets[0].id in ("DURATIONS", "TRANSITION_MS")}
d, tr = v["DURATIONS"], v["TRANSITION_MS"]
print({"scenes": len(d), "loop_ms": sum(d) + tr * len(d)})
PY
```

Baseline: `{"scenes": 15, "loop_ms": 92800}` (shown as "≈ 93 s", matching the README).

## 5. Update steps

1. If `SLIDES`, `DURATIONS` or the timing constants changed, copy them into `SCENES`/`DUR`/`TRANS`/`REVEAL`.
2. Update the scene count in the heading, lede, axis and notes, and "≈ 93 s" if the loop moved.
3. Update the commit in the `.fmx-src` caption. Notes are not illustrative (they state "recreation").
4. If scenes 8 to 10 (quoted gh-aw figures) move, update their `quote: true` flags.

## 6. Validation

`node --check cracktro/deck/factory-mindset.js`; preview `#factory-mindset` at every step;
check the "not Badger data" flag appears on the quoted scenes.

## 7. Pitfalls

- The loop includes one 420 ms slide transition per scene; summing `DURATIONS` alone gives 86.5 s.
- Scenes 8 to 10 quote figures from a supplied talk slide about github/gh-aw; never present them as Badger data.
- Canvas text uses the deck's Mona Sans, not the firmware's MonaSans-Medium.af, so line widths differ slightly.

## Story

```json story
{
  "id": "factory-mindset",
  "heading": "A PR story told in 15 scenes",
  "spatial": {
    "candidate": false,
    "reason": "The audience needs exact scene order and timing; perspective would make the timeline harder to compare."
  },
  "kicker": "Factory Mindset",
  "workflows": [
    "factory_mindset"
  ],
  "status": "measured",
  "intent": {
    "source": "inferred",
    "provenance": [
      "badge/apps/factory_mindset/README.md",
      "tests/test_factory_mindset.py (16 cases)",
      ".cracktro-work/context.md"
    ],
    "problem": "(inferred) A talk about programming from a phone with a cloud agent needs to travel on the badge, not only on a projector.",
    "outcome": "An autoplaying, navigable vector story on the badge screen.",
    "mechanism": "Fifteen code-drawn scenes on the 320x240 HIRES display autoplay and loop in about 93 seconds; LEFT/RIGHT navigate, SELECT pauses.",
    "beneficiaries": "Badge owners and talk audiences.",
    "success": [
      "Scenes play, loop and navigate without images or saved data"
    ],
    "questions": [
      "How long is the story and how is it controlled?"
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
      "claim": "Factory Mindset has fifteen scenes that loop in about 93 seconds.",
      "source": "badge/apps/factory_mindset/README.md ## Usage",
      "value": "15 scenes, ~93 s",
      "window": "repository at HEAD 254a049",
      "snapshot": "2026-12-10"
    },
    {
      "id": "e2",
      "level": "mechanism",
      "claim": "LEFT/RIGHT move between scenes with wrap-around; SELECT pauses and resumes.",
      "source": "badge/apps/factory_mindset/README.md control table"
    },
    {
      "id": "e3",
      "level": "mechanism",
      "claim": "Scenes are native vector primitives and text, not pictures, on the 320x240 HIRES display.",
      "source": "badge/apps/factory_mindset/README.md ## Story and artwork"
    },
    {
      "id": "e4",
      "level": "context",
      "claim": "The story covers a laptop failure, a phone-to-agent-to-PR workflow and building a human-agent process.",
      "source": "badge/apps/factory_mindset/README.md ## Story and artwork"
    }
  ],
  "narrative": {
    "patterns": [
      "transformation"
    ],
    "thesis": "A broken laptop becomes a phone-to-agent-to-PR story that fits in your lanyard: fifteen scenes, drawn by code, looping every 93 seconds.",
    "structure": "labov",
    "techniques": [
      "metonymy",
      "specificity"
    ],
    "limits": [
      "The app's factory metrics (PR counts, time to merge) are transcribed from a supplied slide about another repository; do not show them as Badger data.",
      "Scene thumbnails on the slide are a recreation; label them as such if not captured from the app."
    ],
    "beats": [
      {
        "assertion": "The story opens on a laptop failure.",
        "evidence": [
          "e4"
        ],
        "visual": "Scene strip, scene 1 enlarged 4x on the badge frame."
      },
      {
        "assertion": "Fifteen vector scenes carry it from phone to cloud agent to pull request.",
        "evidence": [
          "e1",
          "e3",
          "e4"
        ],
        "visual": "Timeline of 15 ticks; a playhead walks through scenes with staged text reveals."
      },
      {
        "assertion": "LEFT/RIGHT and SELECT put the audience in charge of the pace.",
        "evidence": [
          "e2"
        ],
        "visual": "Button glyphs light up as the playhead jumps and pauses."
      }
    ]
  },
  "concepts": [
    {
      "stars": 5,
      "name": "Scene list",
      "metaphor": "none",
      "mechanics": "A numbered list of the fifteen scene titles beside one static screenshot.",
      "scores": {
        "intent": 2,
        "mapping": 1,
        "evidence": 2,
        "surprise": 0,
        "comprehension": 3,
        "originality": 1,
        "feasibility": 3
      }
    },
    {
      "stars": 7,
      "name": "Film reel",
      "metaphor": "film reel",
      "mechanics": "Fifteen frames on a reel run through a projector gate; the gate is the badge screen and the reel length is the loop.",
      "scores": {
        "intent": 3,
        "mapping": 2,
        "evidence": 2,
        "surprise": 2,
        "comprehension": 3,
        "originality": 2,
        "feasibility": 2
      }
    },
    {
      "stars": 9,
      "name": "Drivable flip-book",
      "metaphor": "flip-book",
      "mechanics": "The flip-book strip plus a duration bar whose segments are each scene's real time from factory_player.py; steps open on scene 1, walk phone→agent→PR, thumb-flip all fifteen at x12 to fill the ~93 s bar, then demo RIGHT wrap, LEFT and SELECT pause; finally the on-slide LEFT/SELECT/RIGHT keys and thumbnails drive a port of the app's own Player.",
      "scores": {
        "intent": 3,
        "mapping": 3,
        "evidence": 3,
        "surprise": 3,
        "comprehension": 3,
        "originality": 3,
        "feasibility": 3
      },
      "selected": true,
      "rationale": "Beats the film reel (runner-up) because a flip-book maps directly to the app's controls (flip forward/back with wrap, hold the page = SELECT) and the audience operates the same player logic the badge runs; the duration bar makes the 15-scene / ~93 s loop a measured length rather than a caption."
    },
    {
      "stars": 11,
      "name": "Theatre marquee",
      "metaphor": "theatre marquee",
      "mechanics": "Scenes as acts on a marquee with curtain transitions; the audience votes the next act.",
      "scores": {
        "intent": 2,
        "mapping": 1,
        "evidence": 2,
        "surprise": 3,
        "comprehension": 2,
        "originality": 3,
        "feasibility": 1
      }
    }
  ],
  "metaphor": {
    "world": "flip-book",
    "mapping": [
      {
        "source": "page",
        "target": "scene"
      },
      {
        "source": "thumb flipping",
        "target": "autoplay at ~93 s per loop"
      },
      {
        "source": "holding the page",
        "target": "SELECT pause"
      },
      {
        "source": "flipping back",
        "target": "LEFT navigation with wrap"
      }
    ],
    "mechanics": [
      "animation: playhead walks the 15-tick strip and the enlarged scene cross-fades",
      "interaction: arrow keys on the slide mimic LEFT/RIGHT/SELECT"
    ]
  },
  "layout": "Stepped timeline and crew clusters: 15-thumbnail flip-book strip and a duration bar with a playhead under an enlarged, recreated 320x240 screen driven by on-slide LEFT/SELECT/RIGHT keys",
  "interaction": "Click any scene tick to jump; a pause toggle mirrors SELECT.",
  "band": {
    "id": "product",
    "role": "build"
  },
  "reconsider": [
    "Scene count or loop duration changes in the README"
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
      "removal": "Removing it loses the only narrative app; keep.",
      "substitution": "Specific to a 15-scene vector story; passes.",
      "causality": "No causal claims."
    }
  },
  "producer_notes": "Do not display the gh-aw factory metrics from the app as this repository's numbers."
}
```
