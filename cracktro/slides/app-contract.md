### Every app deploys on its own {#app-contract}

#### Notes

illustrative

#### Summary

Each app ships as one sealed folder with its own entry point and assets, and the deployer refuses any folder with a symlink, a reserved or unsafe name, no __init__.py or an icon.png before anything is copied.

#### Keywords

app contract, AGENTS.md, deploy_all.py, badge/apps, /system/apps, BADGER volume, symlink, reserved names, menu, startup, icon.png, __init__.py, self-contained apps, host tests

#### Captions

- Four apps on one badge. What stops one of them from trampling another, or the launcher?
- Each app travels as its own sealed crate: one folder, its own entry point, its own assets, nothing shared.
- And who inspects the crates?
- The deploy script, before it copies a single file. Call a folder menu, sneak in an icon.png or a symlink, and it gets sent straight back.
- So the clean ones just walk across?
- One at a time, into their own slot on the badge. And twelve host tests make sure those checks don't quietly go soft.

#### Reading

[
  {
    "type": "text",
    "text": "Host app folders under badge/apps cross a customs line, tools/deploy_all.py, into slots under /system/apps on the BADGER volume, one at a time."
  },
  {
    "type": "text",
    "text": "A folder is refused before anything is copied when it has a reserved or unsafe name, a symlink, no __init__.py or an icon.png. The refused crates shown are illustrative. Twelve host tests pin these rules."
  }
]

#### Visualization

slide-type: diagram
techniques: flow-diagram, illustration
composition: single
animation: progressive-reveal, custom:travelling-crates
devices: annotation, highlight, direct-labels, evidence-drill

#### Rank

total: 66.7
scores: thesis 3, arc 2, focus 2, encoding 1, evidence 2, voice 3, memorability 1
fingerprint: 9bd9cde10925
rubric: 3
ranked: 2026-12-21
why: The empty host suggests a move rather than a copy, and the stack of identical blue rows makes the host tests look like a fifth installed app.
fix: Flow diagram — “Copy one self-contained folder per app”: retain host originals, pin the tests to the inspection gate and show a rejected menu crate beside it.

