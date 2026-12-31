/* ---- the match ---- */
// ph: start (everyone on the grid), race (first to the zone), fight (stay in and wreck each other), end (final standings)
// n match, t seconds left, i zone number, f middle of the zone, d start line, s points, r who has reached this zone and in which place, a grid order, w winner, b computer drivers
const M = { n: 0, ph: 'start', t: 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [] };
const LATE = 50;                               // "place" of a car that came after the race was over
const ord = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
