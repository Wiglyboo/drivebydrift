# Dune & Tide

A stunt and bumper-truck playground on a breakable island, for one player or several together, in the browser.

Everything is in `index.html`. Host it on any static site (GitHub Pages works) and share the link: everyone who opens it is on the same island.

- Tunable values are in the `CONFIG` object at the top of the script: island size, how easily things break, stunt points, driving feel.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.
