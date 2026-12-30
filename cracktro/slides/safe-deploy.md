### Nothing copies until all pass {#safe-deploy}

#### Notes

illustrative

#### Summary

The deployer checks every app before the first file moves, keeps backups, and refuses the bootloader drive.

#### Keywords

deploy_all.py, dry run, preflight, --replace, --write, backups, BADGER volume, RP2350, USB Disk Mode, eject, deploy-all-apps skill, host tests

#### Captions

- How do the apps get onto the badge?
- Someone puts the badge into USB Disk Mode, and the deploy script takes over from there.
- And if it's pointed at the wrong drive?
- It checks the pad first. If it sees the RP2350 bootloader drive, it refuses to touch it.
- Then it checks all four apps. One fails, and the whole launch holds. Nothing gets copied.
- And when they all pass?
- Then it copies them one at a time and backs up whatever it replaces. If a copy fails halfway, it stops there. The earlier apps stay updated.
- So someone still checks the badge afterwards?
- Yes. Eject the drive, wait for the badge to come back, and run through every app on the real hardware.

#### Reading

[
  {
    "type": "text",
    "text": "Four swimlanes read like a launch countdown: a person, tools/deploy_all.py, the BADGER USB drive and the badge."
  },
  {
    "type": "text",
    "text": "A person enters USB Disk Mode. The script refuses the RP2350 bootloader drive, then preflights all four apps; if one fails, the launch holds and nothing is copied. These HOLD and ABORT runs are illustrative."
  },
  {
    "type": "text",
    "text": "With --write, the apps copy one at a time, each with a timestamped backup of what it replaces. A failure mid-copy stops without rolling back. Afterwards a person ejects the drive and checks every app on the badge."
  }
]

#### Visualization

slide-type: diagram
techniques: swimlane, flow-diagram, illustration
composition: single
animation: progressive-reveal, custom:travelling-token
devices: annotation, highlight, direct-labels, evidence-drill

#### Rank

total: 95.5
scores: thesis 3, arc 3, focus 3, encoding 3, evidence 2, voice 3, memorability 3
fingerprint: 2f8a53652d70
review: 174ca94f-de96-4c3c-9789-69e31ee3534c
rubric: 3
ranked: 2026-12-30
why: Disk Mode and the staged copy swimlane make the deploy gate unusually concrete and memorable.
fix: Keep the human, volume and eject swimlanes; animate only the copy packet once all preflight checks pass.
