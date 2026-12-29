# Dune & Tide

A car battle on a breakable 4 km desert island, for one player or several together, in the browser. Two modes:

- **Death race**: three laps of a 4 km track with shortcuts, jumps and wrecking balls, eight cars. Guns unlock after the first kilometre. The finishing place and every wreck pay points, and the most points wins. Leave the track for more than 5 seconds and homing missiles come down on you until you are back on it.
- **Zone battle**: race to a marked zone, then wreck everyone in it. Five zones, two minutes each.

Whoever has the most wrecks carries a bounty. A minigun and a missile launcher on every car, three power-ups on the ground (repair, extra nitro, homing missile), eleven wasteland vehicles, computer drivers to fill the gaps, cel-shaded.

A wrecked car comes back at the same place, as a ghost for 3 seconds: it drives, but cannot shoot or be shot.

Standard keys: W A S D drive, Shift brakes, Space is nitro, the mouse aims, left click fires the machine gun, right click a missile (hold it to lock a homing missile), Cmd or F looks back. Everything can be changed under Settings. C switches between the race view, the drone view and the top-down view. Made for laptops and desktops.

Three ways to play:

- **Public match**: puts you in the first Death race lobby with space (8 drivers at most). It starts after 20 seconds, with computer drivers in the empty places.
- **Play with friends**: make a room and share its link or its name. The leader picks the mode and presses Start.
- **Play against AI**: choose the mode, the difficulty and the number of opponents.

Whoever arrives during a match can watch, and joins at the next zone or the next race. Everything is in `index.html`; host it on any static site (GitHub Pages works).

- Tunable values are in the `CONFIG` object at the top of the script: vehicles, island size, how easily things break, stunt points, driving feel. The match rules (points, zone size, times) are in `CONFIG.battle`, the laps, off-track rule, ramps and obstacles in `CONFIG.race`, the countdown and joining times in `CONFIG.lobby`.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- Lettering: Big Shoulders Stencil and Saira Extra Condensed, both under the SIL Open Font License 1.1, stored inside `index.html`.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.

## Older versions

- [New track](https://wiglyboo.github.io/drivebydrift/archive/new-track/): the first 4 km track, seen from the drone, before the new steering and camera. To go back to it, copy `archive/new-track/index.html` over `index.html`.
- [Big map](https://wiglyboo.github.io/drivebydrift/archive/big-map/): the first 4 km version, before the new look and the efficiency work. To go back to it, copy `archive/big-map/index.html` over `index.html`.
- [First guns](https://wiglyboo.github.io/drivebydrift/archive/first-guns/): the same gun on every vehicle, and a camera that ignores the mouse. To go back to it, copy `archive/first-guns/index.html` over `index.html`.
- [Before guns](https://wiglyboo.github.io/drivebydrift/archive/before-guns/): powers, ramming and arches only. To go back to it, copy `archive/before-guns/index.html` over `index.html`.
