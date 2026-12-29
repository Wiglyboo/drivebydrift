# Dune & Tide

A car battle on a breakable desert island, for one player or several together, in the browser. Capture five flags, then be the last car standing. Eleven power-ups, eleven wasteland vehicles, computer drivers to fill the gaps, a commentator, cel-shaded.

The game is `index.html`; `commentary.mp3` beside it holds the commentator's lines (without it the game still runs, with the lines as text only). Host both on any static site (GitHub Pages works) and share the link: everyone who opens it is on the same island.

- Tunable values are in the `CONFIG` object at the top of the script: vehicles, island size, how easily things break, stunt points, driving feel.
- Multiplayer settings are in `CONFIG.net`. Players meet through free public MQTT brokers (messages are encrypted), then connect directly over WebRTC when their networks allow it. If not, play continues through the brokers. Add your own broker or TURN server there for something more dependable.
- The commentator is an AI-generated voice made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0).
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.
