/* ---- gun, missile and explosion sounds. Each is drawn once as a wave, sample by sample, in a few variants ---- */
const Waves = {
  make(rate, sec, f) { const n = Math.floor(rate * sec), a = new Float32Array(n), dt = 1 / rate; for (let i = 0; i < n; i++) a[i] = f(i * dt, dt); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); const fade = Math.min(n, rate * .02 | 0); for (let i = 0; i < n; i++) a[i] *= .95 / m * Math.min(1, (n - i) / fade); return a; },
  noise: () => Math.random() * 2 - 1,
  low() { let y = 0; return (x, hz, dt) => y += (x - y) * (1 - Math.exp(-6.283 * hz * dt)); },                     // lets low tones through
  band() { let lo = 0, b = 0; return (x, hz, q, dt) => { const f = 2 * Math.sin(Math.min(.24, hz * dt * .5) * 6.283); lo += f * b; const h = x - lo - b / q; b += f * h; return b; }; },   // rings around one tone
  shot(rate, v) {                              // a heavy minigun round: sharp crack, body, chest thump, short desert tail
    const N = this.noise, a = this.low(), b = this.low(), c = this.low(), r = this.band(); let p = 0; return this.make(rate, .34, (t, dt) => { const x = N(), crack = (x - a(x, 2600, dt)) * Math.exp(-t / .005) * 1.5, body = b(x, 2300 + v * 250, dt) * Math.exp(-t / .024) * 2.1, tail = c(N(), 800, dt) * Math.exp(-t / .095) * 1.1; p += (62 + 150 * Math.exp(-t / .016)) * dt; return Math.tanh(1.9 * (crack + body + tail + Math.sin(6.283 * p) * Math.exp(-t / .042) * 1.15 + r(x * Math.exp(-t / .01), 1150 + v * 90, 9, dt) * .25)); });
  },
  launch(rate, v) {                            // tube pop, then the motor lights and tears away
    const N = this.noise, a = this.low(), b = this.band(), c = this.low(); let p = 0; return this.make(rate, 1.25, (t, dt) => { p += (48 + 110 * Math.exp(-t / .03)) * dt; const on = 1 - Math.exp(-Math.max(0, t - .035) / .03), away = Math.exp(-Math.max(0, t - .12) / .34), hz = 480 + 1900 * Math.exp(-(((t - .2) / .17) ** 2)) + v * 60; return Math.tanh(1.6 * (Math.sin(6.283 * p) * Math.exp(-t / .07) * 1.3 + a(N(), 1500, dt) * Math.exp(-t / .03) * 1.6 + (b(N(), hz, 1.3, dt) * .85 + c(N(), 260, dt) * 2.4) * on * away * (1 + .25 * Math.sin(t * 190)))); });
  },
  boom(rate, v) {                              // blast front, rolling fireball, deep sub, falling bits
    const N = this.noise, a = this.low(), a2 = this.low(), b = this.low(), d = this.band(); let p = 0, bit = 0; return this.make(rate, 2.1, (t, dt) => { p += (30 + 48 * Math.exp(-t / .1)) * dt; const x = N(), cut = 130 + 4200 * Math.exp(-t / .13); if (t > .12 && Math.random() < dt * 38 * Math.exp(-t / .7)) bit = 1; bit *= Math.exp(-dt / .006); return Math.tanh(2.1 * (x * Math.exp(-t / .004) * .9 + a2(a(x, cut, dt), cut, dt) * Math.exp(-t / .42) * (2.1 + .7 * Math.sin(t * (21 + v * 4))) + b(N(), 210, dt) * Math.exp(-t / .75) * 2.2 + Math.sin(6.283 * p) * Math.exp(-t / .38) * 1.1 + d(N() * bit, 1500, 3, dt) * .5)); });
  },
  clank(rate, v) { const N = this.noise, f = [830, 1370, 2210, 3140].map(q => q * (1 + v * .07)); return this.make(rate, .3, t => N() * Math.exp(-t / .002) * .8 + f.reduce((s, q, i) => s + Math.sin(6.283 * q * t) * Math.exp(-t / (.06 - i * .011)), 0) * .35); },          // metal on metal: a round that lands, a missile that locks into its tube
  hiss(rate) { const N = this.noise, a = this.low(); return this.make(rate, 1.1, (t, dt) => { const x = N(); return (x - a(x, 2400, dt)) * (1 - Math.exp(-t / .02)) * Math.exp(-t / .33); }); },                     // steam from hot barrels
};
