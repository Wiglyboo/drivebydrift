# Dune & Tide

**Branch `last-man-standing`**: one mode only, last man standing, with slower cars that turn, slide and dodge. The published game with all modes is on `main`. This branch can be played at https://wiglyboo.github.io/drivebydrift/last-man-standing/ (a copy of this `index.html`).

A car battle on a breakable desert island, for one player or several together, in the browser. Eight cars, three lives each, in a 480 m wide stretch of open desert with sheds, ramps and cover. Lose all three lives and you are out and watch the others. The last one left wins; after seven minutes the most lives decide, then the most wrecks. Leave the zone for more than 5 seconds and homing missiles come down on you.

- **Handling**: top speeds are 62% of the main game (`CONFIG.truck.pace`), with tighter turns, stronger grip and harder brakes. Shift in a turn swings the car round.
- **Dodge**: E with a direction. Left or right rolls sideways, W flips forward, S backward, on its own it hops. It shakes off a homing missile. There is no flying. Numbers in `CONFIG.hop`.

One gun per vehicle, each with its own character (for example a siege cannon on the War Rig, a flamethrower on the Hot Rod, a needle gun on the Buggy), three power-ups on the ground (repair, extra nitro, homing missile), eleven wasteland vehicles, computer drivers to fill the gaps, cel-shaded. A wrecked car comes back as a ghost for 3 seconds: it drives, but cannot shoot or be shot.

Standard keys: W A S D drive, Shift brakes and slides, Space is nitro, E dodges, the mouse aims, left click fires the vehicle's gun, holding right click locks a homing missile you picked up, Cmd or F looks back, C changes the view. Everything can be changed under Settings. Made for laptops and desktops.

Three ways to play:

- **Public match**: puts you in the first lobby with space (8 drivers at most). It starts after 20 seconds, with computer drivers in the empty places.
- **Play with friends**: make a room and share its link or its name. The leader presses Start.
- **Play against AI**: choose the difficulty and the number of opponents.

Whoever arrives during a match can watch, and joins the next match. Everything is in `index.html`; host it on any static site (GitHub Pages works).

- Tunable values are in the `CONFIG` object at the top of the script: vehicles (speed, health, ramming and gun of each one), island size, how easily things break, stunt points, driving feel. The match rules (lives, time) are in `CONFIG.last`, the zone size in `CONFIG.battle`, the countdown and joining times in `CONFIG.lobby`.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- Lettering: Big Shoulders Stencil and Saira Extra Condensed, both under the SIL Open Font License 1.1, stored inside `index.html`.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.

## Older versions

- [New track](https://wiglyboo.github.io/drivebydrift/archive/new-track/): the first 4 km track, seen from the drone, before the new steering and camera. To go back to it, copy `archive/new-track/index.html` over `index.html`.
- [Big map](https://wiglyboo.github.io/drivebydrift/archive/big-map/): the first 4 km version, before the new look and the efficiency work. To go back to it, copy `archive/big-map/index.html` over `index.html`.
- [First guns](https://wiglyboo.github.io/drivebydrift/archive/first-guns/): the same gun on every vehicle, and a camera that ignores the mouse. To go back to it, copy `archive/first-guns/index.html` over `index.html`.
- [Before guns](https://wiglyboo.github.io/drivebydrift/archive/before-guns/): powers, ramming and arches only. To go back to it, copy `archive/before-guns/index.html` over `index.html`.
