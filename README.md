# Dune & Tide

An endless, relaxing off-road drive along a desert coast, for one player or several together, in the browser.

Everything is in `index.html`. Host it on any static site (GitHub Pages works) and share the link: everyone who opens it drives the same coast.

- Tunable values are in the `CONFIG` object at the top of the script. Multiplayer settings are in `CONFIG.net`.
- Browsers connect directly to each other over WebRTC using [Trystero](https://github.com/dmotz/trystero) (MIT), so there is no game server.
- 3D graphics use [Three.js](https://threejs.org), loaded from a CDN.
