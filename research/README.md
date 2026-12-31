# Rust in Pieces: research and test versions

Everything made next to the live game, saved on 31 December 2026. The live game is `index.html` on `main` (commit `9a622ef`, also kept as the branch `before-epic`). Nothing in this folder is used by the live game.

To try a test page, download it and open it in a browser on a laptop or desktop.

## Test pages

| File | What it is | State |
|---|---|---|
| `arena/doorway-test.html` | Arena with six raised doorways, a curved wall you can drive on, an off-centre camera near the wall and tall grass | Experiment, no decision yet |
| `lab/gun-test.html` | Two guns per vehicle: a light one and a heavy one, with shooting angles | Put aside for now; the second gun is not sent to other players yet |
| `lab/control-lab.html` | Small pad to test steering, rolls, shoves and single guns | Its results are in the live game |
| `last-man-standing/` | Copy of that version, with its own branch `last-man-standing` | Kept as it is |
| `checkpoints/before-visuals-upgrade/` | The game before the realistic look | Safe point, also a branch and in `archive/` |

## Sheets, sketches and pictures

- `lab/car-details.xlsx`: all vehicles with weapons, sizes, hit boxes and balance results. `lab/car-specs.xlsx` is the earlier sheet.
- `lab/double-guns-2.xlsx`: plan for two guns and the shooting angle. `lab/double-guns.xlsx` is the rejected first list.
- `arena/arena-sketch.png` and the pictures beside it: the doorway arena.
- `hud/`, `visuals/`, `screens/`, `lab/hit-boxes.png`: pictures of each step.

## Source and tests

- `src/v3` to `src/v24`: how each version was made. Each step is a Python script that changes the previous page. `src/OLD-VERSIONS.md` says which commit holds each starting page.
- `src/v24/final.html` is the live page. Order: `real.py`, `all.py`, `final.py`, `again.py`.
- `arena/src/doors`: `doors.py` with `grass.js` and `panel.js` makes the doorway test from `src/v24/final.html`.
- `lab/src/twoguns`: `guns2.py` and `lab.py` make the gun test. `lab/src`: control lab, balance simulation (`sim.js`, `bal3.py`), hit boxes (`hb/`), sheets (`sheet/`).
- The `.mjs` files are the checks (Playwright). Run `./setup.sh` first, because the scripts expect their files under `/tmp/w`.

Design decisions and findings: [DESIGN-NOTES.md](DESIGN-NOTES.md).
