# Rust in Pieces

A car battle on a breakable 4 km desert island, for one player or several together, in the browser. Three modes. Only the Arena is switched on at the moment; the others come back when they are added to `CONFIG.modes`:

- **Arena**: everyone against everyone in a giant colosseum for four minutes, eight cars. One point for each bit of damage done and 100 for a kill (`CONFIG.arena.killPoints`); the most points win. It uses the earlier, livelier steering and starts in the drone view (`CONFIG.arena.old`); the view can be changed under Settings.
- **Death race**: three laps of a 4 km track with shortcuts, jumps and wrecking balls, eight cars. Guns are live from the start. First across the line wins; wrecks do not count towards the result. Leave the track for more than 5 seconds and homing missiles come down on you until you are back on it.
- **Zone battle**: race to a marked zone, then wreck everyone in it. Five zones, two minutes each.

In a Zone battle the driver with the most wrecks carries a bounty. One gun per vehicle, each with its own character (for example a rocket launcher on the War Rig, a burning oil thrower on the Hot Rod, a sticking canister on the Brute), two power-ups on the ground (repair and shield), eleven wasteland vehicles, computer drivers to fill the gaps, cel-shaded. A repair works at once. A shield is carried until you use it: a second layer of health for 5 seconds, half as big as the vehicle's own. On the War Rig, hold the left button on a target until the ring turns red and let go: the rocket follows it, until that driver rolls or shoves. A short click fires straight ahead.

A wrecked car comes back at the same place, as a ghost for 3 seconds: it drives, but cannot shoot or be shot.

On the start screen the vehicles stand in a carousel: change them with the arrows on the screen or on the keyboard. Each one has its own story and condition.

The Arena has eight round ramps that can be driven from every side and fourteen patches of tall grass. A car in the grass has no name tag and no mark on the map until someone is within 16 m, or it shoots or gets hit (`CONFIG.arena.grass`). A Brute canister on the ground has two circles: drive into the small yellow one and it sticks to your car, the big red one is the blast.

Settings, Look: Realistic, or Pixel (a small picture with few colours, which is also the lightest to draw).

Standard keys: W A S D drive, Space brakes, Shift is nitro, which refills by itself, the mouse aims, left click fires the vehicle's gun, right click uses the shield you picked up, Q and E roll to the side (the War Rig, the Bus and the Brute shove with the shoulder instead). When a match ends you have 15 seconds to press Restart (or Enter), otherwise you go back to the main menu. Holding Tab shows the leaderboard, P pauses, M turns the sound off. Everything can be changed under Settings. The camera sits behind the car; V or Settings changes how far back (close, normal, far, very far). Made for laptops and desktops.

Three ways to play:

- **Public match**: puts you in the first Arena lobby with space (8 drivers at most). It starts after 20 seconds, with computer drivers in the empty places.
- **Play with friends**: make a room and share its link or its name. The leader picks the mode and presses Start.
- **Play against AI**: choose the mode, the difficulty and the number of opponents.

Whoever arrives during a match can watch, and joins at the next zone or the next race, or at once in the Arena. Everything is in `index.html`; host it on any static site (GitHub Pages works).

- Tunable values are in the `CONFIG` object at the top of the script: vehicles (speed, health, ramming and gun of each one), island size, how easily things break, stunt points, driving feel. The match rules (points, zone size, times) are in `CONFIG.battle`, the laps, off-track rule, ramps and obstacles in `CONFIG.race`, the colosseum in `CONFIG.arena`, the countdown and joining times in `CONFIG.lobby`.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- Lettering: Big Shoulders Stencil and Saira Extra Condensed, both under the SIL Open Font License 1.1, stored inside `index.html`.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.

## Older versions

- [Before visuals upgrade](https://wiglyboo.github.io/drivebydrift/archive/before-visuals-upgrade/): Rust in Pieces with the comic look, before the realistic visuals. To go back to it, copy `archive/before-visuals-upgrade/index.html` over `index.html`.
- [New track](https://wiglyboo.github.io/drivebydrift/archive/new-track/): the first 4 km track, seen from the drone, before the new steering and camera. To go back to it, copy `archive/new-track/index.html` over `index.html`.
- [Big map](https://wiglyboo.github.io/drivebydrift/archive/big-map/): the first 4 km version, before the new look and the efficiency work. To go back to it, copy `archive/big-map/index.html` over `index.html`.
- [First guns](https://wiglyboo.github.io/drivebydrift/archive/first-guns/): the same gun on every vehicle, and a camera that ignores the mouse. To go back to it, copy `archive/first-guns/index.html` over `index.html`.
- [Before guns](https://wiglyboo.github.io/drivebydrift/archive/before-guns/): powers, ramming and arches only. To go back to it, copy `archive/before-guns/index.html` over `index.html`.
