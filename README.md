# Dune & Tide

A car battle on a breakable 4 km desert island, for one player or several together, in the browser. Race to a marked zone, then wreck everyone in it: five zones, two minutes each, most points wins. Whoever has the most wrecks carries a bounty. Power-ups come down by parachute in boxes you can shoot. A minigun and a missile launcher on every car, eleven power-ups, eleven wasteland vehicles, computer drivers to fill the gaps, cel-shaded.

Everything is in `index.html`. Host it on any static site (GitHub Pages works) and share the link: everyone who opens it is on the same island.

- Tunable values are in the `CONFIG` object at the top of the script: vehicles, island size, how easily things break, stunt points, driving feel. The match rules (points, zone size, times) are in `CONFIG.battle`.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- Lettering: Big Shoulders Stencil and Saira Extra Condensed, both under the SIL Open Font License 1.1, stored inside `index.html`.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.

## Older versions

- [Big map](https://wiglyboo.github.io/drivebydrift/archive/big-map/): the first 4 km version, before the new look and the efficiency work. To go back to it, copy `archive/big-map/index.html` over `index.html`.
- [First guns](https://wiglyboo.github.io/drivebydrift/archive/first-guns/): the same gun on every vehicle, and a camera that ignores the mouse. To go back to it, copy `archive/first-guns/index.html` over `index.html`.
- [Before guns](https://wiglyboo.github.io/drivebydrift/archive/before-guns/): powers, ramming and arches only. To go back to it, copy `archive/before-guns/index.html` over `index.html`.
