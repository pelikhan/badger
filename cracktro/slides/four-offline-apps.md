### Four apps run fully on-badge {#four-offline-apps}

#### Notes

illustrative

#### Summary

Four independent apps each live in one folder, draw for the badge's own 160x120 or 320x240 screen, and run without Wi-Fi, credentials or downloads; Quantum Diffusion only talks to nearby badges over Bluetooth LE.

#### Keywords

Badger collection, badge/apps, offline apps, launcher, MicroPython, HIRES, 160x120, 320x240, Bluetooth LE, Factory Mindset, MicroCode, Quantum Diffusion, Tiny Inference

#### Captions

- Four apps on a conference badge. Do I have to find Wi-Fi at the venue to use them?
- Nope. Each app is one folder you copy over, and the launcher picks it up like a cartridge.
- And they all get the big screen?
- Three switch to the 320 by 240 HIRES mode; the poet stays on the default 160 by 120.
- So what do they need from the outside world?
- Nothing to download and no credentials. Only Quantum Diffusion reaches out, and just to badges sitting next to it.

#### Reading

[
  {
    "type": "text",
    "text": "The stock launcher is the hub; each app is one folder under badge/apps that lands in /system/apps/<name> on the badge. The launcher drawing is illustrative."
  },
  {
    "type": "table",
    "caption": "What each app needs",
    "columns": [
      "App",
      "Screen",
      "Network"
    ],
    "rows": [
      [
        "Factory Mindset",
        "320×240 HIRES",
        "No Wi-Fi, no downloads"
      ],
      [
        "MicroCode",
        "320×240 HIRES",
        "No Wi-Fi, no downloads"
      ],
      [
        "Quantum Diffusion",
        "320×240 HIRES",
        "No Wi-Fi; Bluetooth LE to nearby badges"
      ],
      [
        "Tiny Inference",
        "160×120 default",
        "No Wi-Fi, no downloads"
      ]
    ]
  }
]

#### Visualization

slide-type: diagram
techniques: flow-diagram, small-multiples
composition: single
animation: progressive-reveal, custom:flowing-wire
devices: direct-labels, annotation

#### Rank

total: 79
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 3, voice 3, memorability 1
fingerprint: dfdf6eb8b2c8
rubric: 3
ranked: 2026-12-21
why: The venue Wi-Fi question lands, but four near-identical spec cards and blank launcher icons bury the one app that talks to its neighbors.
fix: Flow diagram — “All four run offline; only one talks to nearby badges”: draw four distinct cartridges entering one badge and a single dotted BLE link leaving Quantum Diffusion for a second badge.

