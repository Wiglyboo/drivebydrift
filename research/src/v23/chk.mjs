
/* =====================================================================================
   DUNE & TIDE - Death race and Zone battle on a breakable desert island.

   Contents
     1. CONFIG              everything you are likely to tweak
     2. Setup               Three.js, renderer, lights, sky
     3. Terrain             dunes, camps, trails, coast, ramps
     4. Ground + ocean      materials and shaders, cel shading
     5. Scenery             procedural models, their weights, instancing pools
     6. Chunks              what is drawn around the truck
     7. Smashing, birds
     8. Vehicles            models, driving, air tricks, collisions
     9. Particles, tracks   dust, spray, tyre marks
    10. Audio               WebAudio engine, tyres, surf, crashes
    11. Camera
    12. Input
    13. Stunts, score, HUD, maps
    14. Multiplayer         relay messages plus direct WebRTC links
    15. Battle              health, power-ups, zones, spectating, computer drivers
    16. Main loop

   Axes: +Z is north, +X is west (left when facing north), +Y is up. The middle of the island
   is (0, 0). Units are metres, seconds, radians, and tonnes for weight.
   ===================================================================================== */

/* ===== 1. CONFIG ==================================================================== */
const CONFIG = {
  truck: {
    topSpeed: 132,          // km/h on packed sand
    boostSpeed: 178,        // km/h with boost held
    reverseSpeed: 32,       // km/h
    engine: 13,             // acceleration, m/s^2
    boostEngine: 13,        // extra acceleration while boosting
    acceleration: 1.6,      // multiplies the engine of every vehicle (1 = calm, 2 = violent)
    weightAccel: 0.38,      // how much a vehicle's weight changes its acceleration: light ones launch, heavy ones crawl (0 = all the same)
    brake: 24,              // m/s^2
    momentum: 55,           // km/h that the heaviest vehicle adds to its top speed by keeping its foot down; light ones add almost nothing
    coastDrag: 0.22,        // how quickly it slows when you lift off
    gravity: 19,            // higher = heavier, shorter jumps
    bounce: 0.3,            // rebound off things that don't break
  },
  steering: {
    slowTurn: 1.9,          // turn rate at low speed, rad/s
    sideForce: 34,          // hardest cornering, m/s2: the faster you go, the calmer the wheel
    help: 1,                // steering help in a Death race: follows the bend a little and holds you in at the edges (0 = none). Players can switch it off
    response: 11,           // how quickly the truck answers the wheel
    wheelAngle: 0.52,       // visible front wheel angle
    selfAlign: 1.15,        // pulls the nose back to the direction of travel (higher = more forgiving)
  },
  drift: {
    grip: 1.25,             // sideways grip while sliding. LOWER = LOOSER, longer drifts
    handbrakeTurn: 1.55,    // extra turn rate with the handbrake on
    carry: 0.62,            // sideways speed turned back into forward speed (0..1)
    minAngle: 0.25,         // slide angle that counts as a drift, rad
    points: 1.6,            // score for sliding
  },
  // Pick one on the start or pause screen. top and boost in km/h, weight in tonnes (heavier accelerates slower, rams and smashes
  // and shoves better), hp = health, ram = ramming damage, move = what Q and E do (roll or shove), roll = seconds until the next one, beat = how to fight against it, stop = brakes, quick = how fast it answers the wheel, grip and turn multiply the road holding and steering, air = how fast it spins and flips.
  // wb, tw, wr, tyre: half wheelbase, half track, wheel radius, tyre width. hull, rad: collision circles. view: camera distance
  vehicles: {
    Pickup: { type: 'Truck', note: "All-rounder", top: 134, boost: 178, weight: 2.2, hp: 410, ram: 1, grip: 1.0, turn: 1.0, quick: 1.0, stop: 1.0, air: 1.00, wb: 1.55, tw: 0.95, wr: 0.50, tyre: 0.36, hull: [1.35, -1.35], rad: 1.08, pitch: 1.0, view: 1.0, move: 'roll', roll: 1.3,
      beat: "Keep moving sideways, or get out of its 85 m reach",
      gun: { name: "Machine gun", text: "Steady fire, good at every distance", kind: "bullet", damage: 2.7, count: 1, burst: 1, rate: 10, spread: 0.022, speed: 210, range: 85, radius: 0, shots: 55, cool: 2.5, swing: 8, kick: 0, push: 0.15, size: 0.12, color: "#fff0a8", sound: ["shot", 0.5, 1.0] } },
    Rig: { type: 'Truck', note: "Heavy tanker", top: 98, boost: 136, weight: 10, hp: 500, ram: 1.85, grip: 1.05, turn: 0.66, quick: 0.6, stop: 0.7, air: 0.70, wb: 2.75, tw: 1.02, wr: 0.62, tyre: 0.46, hull: [3.0, 1.0, -1.0, -3.0], rad: 1.3, pitch: 0.62, view: 1.38, six: true, move: 'shove', roll: 2.6,
      beat: "Watch for the rocket: it is slow. Dodge sideways, then attack while it reloads",
      gun: { name: "Rocket launcher", text: "One big rocket with a wide blast. Slow to aim and reload", kind: "shell", damage: 36.3, count: 1, burst: 1, rate: 0.5, spread: 0.004, speed: 80, range: 120, radius: 8, shots: 4, cool: 4, swing: 1.6, kick: 5, push: 14, size: 0.3, color: "#a3281c", sound: ["launch", 1, 0.6], look: "rocket" } },
    Brute: { type: 'Truck', note: "Brawler", top: 118, boost: 158, weight: 4.2, hp: 425, ram: 1.25, grip: 1.05, turn: 0.98, quick: 0.9, stop: 0.9, air: 0.95, wb: 1.60, tw: 1.18, wr: 0.88, tyre: 0.72, hull: [1.4, -1.4], rad: 1.4, pitch: 0.78, view: 1.12, crush: 0.45, move: 'shove', roll: 1.7,
      beat: "A canister on you? Roll or shove with Q or E. On the ground? Drive on",
      gun: { name: "Canister toss", text: "A canister that sticks where it lands and bursts 2 seconds later. A roll or shove shakes it off", kind: "can", damage: 117, count: 1, burst: 1, rate: 0.8, spread: 0.02, speed: 38, range: 55, radius: 7, fuse: 2, shots: 4, cool: 3.5, swing: 4.5, kick: 1, push: 8, size: 0.42, color: "#c8321f", sound: ["launch", 0.6, 0.8] } },
    Interceptor: { type: 'Car', note: "Hunter", top: 168, boost: 222, weight: 1.6, hp: 385, ram: 0.85, grip: 0.9, turn: 1.06, quick: 1.1, stop: 1.0, air: 1.05, wb: 1.45, tw: 0.90, wr: 0.44, tyre: 0.38, hull: [1.3, -1.3], rad: 1.02, pitch: 0.9, view: 0.95, move: 'roll', roll: 1.1,
      beat: "Get close and block it. It slides in tight turns",
      gun: { name: "Twin autocannon", text: "Two barrels in turn, fast and accurate. Made for chasing", kind: "bullet", damage: 3.35, count: 1, burst: 1, rate: 8, spread: 0.01, speed: 240, range: 100, radius: 0, shots: 40, cool: 2, swing: 9, kick: 0, push: 0.2, size: 0.14, color: "#ffe08a", twin: 0.26, sound: ["shot", 0.55, 0.8] } },
    Scrapper: { type: 'Car', note: "Armoured bruiser", top: 134, boost: 178, weight: 3.0, hp: 440, ram: 1.55, grip: 1.12, turn: 1.02, quick: 0.95, stop: 1.05, air: 0.95, wb: 1.45, tw: 0.88, wr: 0.44, tyre: 0.32, hull: [1.4, -1.3], rad: 1.08, pitch: 1.1, view: 0.97, move: 'roll', roll: 1.5,
      beat: "The blades are slow. Stay away from walls, they bounce",
      gun: { name: "Saw launcher", text: "Rusty saw blades that bounce off walls up to three times", kind: "blade", damage: 14.3, count: 1, burst: 1, rate: 1.8, spread: 0.01, speed: 56, range: 150, radius: 0, bounce: 3, shots: 10, cool: 2.5, swing: 5, kick: 0.5, push: 1.5, size: 0.5, color: "#7a3d1c", sound: ["clank", 0.5, 0.7] } },
    Rally: { type: 'Car', note: "Precision racer", top: 158, boost: 204, weight: 1.4, hp: 385, ram: 0.8, grip: 1.35, turn: 1.22, quick: 1.2, stop: 1.25, air: 1.10, wb: 1.35, tw: 0.90, wr: 0.47, tyre: 0.32, hull: [1.2, -1.2], rad: 1.04, pitch: 1.25, view: 0.93, move: 'roll', roll: 0.9,
      beat: "Ram it. Its own ram is weak, and it needs exact aim",
      gun: { name: "Burst rifle", text: "Three quick, very accurate shots per burst. Rewards good aim", kind: "bullet", damage: 5.0, count: 1, burst: 3, rate: 1.7, spread: 0.006, speed: 260, range: 105, radius: 0, shots: 8, cool: 2, swing: 10, kick: 0, push: 0.3, size: 0.13, color: "#bfe8ff", sound: ["shot", 0.55, 1.2] } },
    Hotrod: { type: 'Car', note: "Drag racer", top: 156, boost: 232, weight: 1.3, hp: 400, ram: 0.7, grip: 0.74, turn: 1.02, quick: 1.0, stop: 0.85, air: 1.10, wb: 1.65, tw: 0.95, wr: 0.58, wrF: 0.42, tyre: 0.52, hull: [1.4, -1.3], rad: 1.02, pitch: 0.8, view: 0.96, move: 'roll', roll: 1.1,
      beat: "Do not drive through the flames, and fight it from more than 50 m",
      gun: { name: "Burning oil thrower", text: "Throws burning oil. A hit sets the car on fire for 4 seconds, and oil on the ground burns for 5", kind: "oil", damage: 1, count: 1, burst: 1, rate: 8, spread: 0.05, speed: 45, range: 50, radius: 0, burn: 7.9, burnFor: 4, pool: 2.8, poolFor: 5, shots: 32, cool: 3, swing: 8, kick: 0, push: 0, size: 0.24, color: "#ff8a2a", sound: ["hiss", 0.16, 0.6] } },
    Hearse: { type: 'Car', note: "Sniper", top: 138, boost: 188, weight: 2.6, hp: 420, ram: 1.15, grip: 1.0, turn: 0.88, quick: 0.8, stop: 0.95, air: 0.90, wb: 1.78, tw: 0.90, wr: 0.46, tyre: 0.34, hull: [1.9, 0, -1.9], rad: 1.06, pitch: 0.75, view: 1.05, move: 'roll', roll: 1.6,
      beat: "Never drive straight toward it. Get close, it turns slowly",
      gun: { name: "Undertaker rifle", text: "One heavy bullet across the whole field. A miss costs you", kind: "bullet", damage: 45.5, count: 1, burst: 1, rate: 0.6, spread: 0, speed: 420, range: 175, radius: 0, shots: 4, cool: 3.5, swing: 2.6, kick: 2, push: 4, size: 0.2, color: "#e8f6ff", sound: ["shot", 0.9, 0.5] } },
    Camper: { type: 'Truck', note: "Trickster", top: 124, boost: 170, weight: 2.8, hp: 460, ram: 1.4, grip: 0.9, turn: 1.0, quick: 0.85, stop: 0.9, air: 1.15, wb: 1.35, tw: 0.90, wr: 0.48, tyre: 0.34, hull: [1.25, -1.25], rad: 1.12, pitch: 1.4, view: 1.04, move: 'roll', roll: 1.4,
      beat: "The rockets wobble: keep your distance or change direction",
      gun: { name: "Firework rockets", text: "Five wobbling rockets in a fan. Unpredictable, great against groups", kind: "rocket", damage: 13.8, count: 5, burst: 1, rate: 0.7, spread: 0.03, fan: 0.05, speed: 48, range: 75, radius: 3.5, shots: 4, cool: 3.5, swing: 5, kick: 1, push: 2, size: 0.2, color: "#ff6a4a", sound: ["launch", 0.6, 1.3] } },
    Bus: { type: 'Truck', note: "Moving fortress", top: 96, boost: 132, weight: 9, hp: 530, ram: 2.5, grip: 1.0, turn: 0.68, quick: 0.65, stop: 0.75, air: 0.60, wb: 2.45, tw: 1.06, wr: 0.60, tyre: 0.42, hull: [3.1, 1.0, -1.0, -3.1], rad: 1.38, pitch: 0.55, view: 1.42, move: 'shove', roll: 2.4,
      beat: "Get right beside it. The bombs cannot land closer than 14 m",
      gun: { name: "Triple mortar", text: "Three bombs in a high arc, over walls and cars. Not closer than 14 m", kind: "lob", damage: 37.5, count: 3, burst: 1, rate: 0.45, spread: 0.03, speed: 70, range: 100, radius: 6, shots: 3, cool: 4, swing: 2.2, kick: 0, push: 6, size: 0.36, color: "#2f2a2e", sound: ["launch", 0.7, 0.7] } },
    Buggy: { type: 'Car', note: "Nimble pest", top: 162, boost: 206, weight: 0.9, hp: 370, ram: 0.55, grip: 1.15, turn: 1.35, quick: 1.35, stop: 1.15, air: 1.38, wb: 1.35, tw: 0.98, wr: 0.54, wrF: 0.42, tyre: 0.44, hull: [1.0, -1.0], rad: 1.05, pitch: 1.35, view: 0.9, move: 'roll', roll: 0.7,
      beat: "Block its way and ram it once or twice. Its bullets are weak",
      gun: { name: "Needle gun", text: "Tiny bullets, but 22 a second, and it aims instantly", kind: "bullet", damage: 1.27, count: 1, burst: 1, rate: 22, spread: 0.03, speed: 230, range: 65, radius: 0, shots: 88, cool: 1.5, swing: 14, kick: 0, push: 0.05, size: 0.08, color: "#ffd76a", sound: ["shot", 0.32, 1.7] } },
  },
  air: {                    // tricks while airborne
    spin: 4.2,              // steer: turning speed, rad/s
    flip: 7.6,              // brake key: front flip (hold brake for a back flip)
    roll: 7.6,              // brake key + steer: barrel roll
    level: 5,               // how eagerly it levels out when you let go
    forgive: 1.15,          // landing tilt you get away with, rad. Lower = harder
  },
  stunts: {                 // points before the multiplier
    minAir: 0.45, air: 60,  // seconds before a jump counts, points per second
    spin: 60, flip: 220, roll: 200,      // per half turn, per flip, per roll
    smash: 6, bump: 14,     // grows with the weight smashed; per m/s of impact on another player
    comboMax: 10, comboSeconds: 4.5,     // highest multiplier, seconds before it runs out
    boostPoints: 700,       // points that fill a whole nitro bar
  },
  breakables: {
    easy: 1.2, tough: 3.6,  // m/s needed to break something = easy + tough x square root of its weight
    slow: 1.0,              // speed lost to heavy things (0 = none, 2 = twice as heavy)
    fling: 1.0,             // how far light things fly
    respawnSeconds: 90,     // smashed things come back when nobody is near
  },
  // grip = sideways grip, drag = slowdown, speed = share of top speed, color = dust
  surfaces: {
    trail: { name: 'Packed trail',  grip: 7.4, drag: 0.00, speed: 1.00, dust: 0.75, color: [.97, .85, .65] },
    ramp:  { name: 'Ramp',          grip: 6.6, drag: 0.00, speed: 1.00, dust: 0.00, color: [.8, .7, .6] },
    sand:  { name: 'Loose sand',    grip: 3.1, drag: 0.06, speed: 0.90, dust: 1.00, color: [.98, .88, .69] },
    pan:   { name: 'Hard pan',      grip: 5.2, drag: 0.00, speed: 1.05, dust: 0.60, color: [.99, .91, .75] },
    wet:   { name: 'Wet sand',      grip: 7.8, drag: 0.00, speed: 1.00, dust: 0.05, color: [.8, .7, .55] },
    water: { name: 'Shallow water', grip: 4.2, drag: 0.55, speed: 0.62, dust: 0.00, color: [1, 1, 1] },
  },
  boost: {
    seconds: 4, wait: 1, fill: 8,            // a full nitro bar lasts this long, waits, and then fills by itself in this many seconds. Fighting, drifting and stunts add some
    push: 7, pushSeconds: .16, pushRest: .7, pushCost: .08, least: .1,   // the push at the start: m/s, how long, seconds between two, share of the bar it costs, least needed to start
  },
  moves: {                  // Q and E. Every car does one of the two, see move in the table above
    roll: { side: 13, up: 6.4, seconds: .46 },           // m/s sideways and upwards, length of the roll
    shove: { speed: 16, seconds: .4, guard: .5, through: .2, damage: 18, push: 11, spin: 4.5 },   // m/s sideways, how long, seconds of protection, share of damage that still gets through, damage x ram power, push and spin on the other car
  },
  // One gun per vehicle, in the table above. damage per hit, count = pieces per shot, burst = shots per press, rate = presses per second, shots = presses until it overheats,
  // cool = seconds until it works again, swing = how fast the turret turns (rad/s), kick = recoil, push = shove on the car it hits, radius = size of the blast,
  // fuse = seconds until a canister bursts, burn, burnFor = damage per second and seconds on fire, pool, poolFor = size and seconds of burning oil on the ground
  guns: {
    botDamage: 0.4,         // share of the damage computer drivers do with guns
  },
  battle: {
    zones: 5,               // zones in a match
    startSeconds: 3,        // countdown on the starting grid. The guns are live from the first second
    raceSeconds: 70, fightSeconds: 50, endSeconds: 16,   // time to reach a zone, time to fight in it, final standings
    zoneRadius: 160, travel: 1500,                       // metres; how far one battleground is from the next
    arrive: [100, 60, 40, 25, 15],                       // points for the 1st, 2nd, 3rd... car in the zone
    killZone: 50, killRoad: 20,                          // points for wrecking a car: in the zone, on the way there
    bounty: 50, bountyStep: 25, bountyMax: 200, bountyFrom: 2,   // extra points for wrecking the driver with the most wrecks: to start with, more for each wreck since they were last wrecked, at most; wrecks needed to get one
    drain: 2,               // points lost per second outside the zone
    outGrace: 1.5, spawnGrace: 12,                       // seconds before that starts: after sliding out, after coming back from a wreck
    respawnSeconds: 1.5, afterSeconds: 3,                 // wrecked cars come back after this, and are ghosts for this long: they drive, but cannot shoot, be shot or be rammed
    lockRange: 200,         // homing missile (not on the ground at the moment): metres
    cooldown: 0,            // seconds between two powers
    fillTo: 6,              // computer drivers fill the island up to this many cars (0 = none)
    botSkill: 0.6,          // 0 = harmless, 1 = nasty
    nitroStart: 1, nitroGain: 1.0, dodgeWindow: 1.0,  // hit nitro this many seconds before a missile lands to dodge it
    pickupSeconds: 15, pickupGap: 62,                    // seconds until something new lies there, metres between them in the open
    fixShare: .4, superSeconds: 3, superSpeed: 1.2,      // repair: share of the full health. Boost pads: this many times the normal nitro speed
    ramDamage: 1.35, ramFrom: 5, ramMax: 45, botRam: 0.6, // health per m/s of impact above ramFrom, most one hit can take (both times the ram power of the car), share for computer drivers
    missileDamage: 38, drumDamage: 34, missileRadius: 10, missileSpeed: 66, missileTurn: 2.6,
    // a shield is a second layer of health for shieldSeconds, this share of the car's full health. Everything hits the shield first
    ghostSeconds: 5, pushRadius: 25, pushTo: 50, pushSlow: 2, mushRadius: 5, mushSeconds: 5, hookRange: 55,
    shieldSeconds: 5, shieldShare: .5, jamRadius: 30, jamSeconds: 3, cloudRadius: 17, cloudSeconds: 6, drumSeconds: 40,
  },
  camera: {
    zoom: 1.0,              // LOWER = CLOSER (0.7 is close, 1.4 is far)
    views: [                // the C key steps through these (metres)
      { name: 'Race view',     back: 10.5, height: 4.7, lookAhead: 13, fov: 60, turn: 20, shift: 0, lag: 5.5, lead: .22, rise: .3 },   // turn, shift: how much the pointer moves it; lag: higher = follows quicker; lead: looks into the bend; rise: how much it climbs over buildings
      { name: 'Drone view',    back: 17, height: 25, lookAhead: 5 },
      { name: 'Top-down view', back: 6,  height: 44, lookAhead: 5 },
    ],
    mouseTurn: 35,          // degrees the camera turns when the pointer is at the left or right edge (0 = never)
    mouseShift: 6,          // metres it slides toward the pointer
    mouseLag: 5,            // lower = lazier
    turnLag: 2.6,           // lower = lazier swing into corners
    moveLag: 9,             // lower = the camera trails further behind
    fov: 46, fovBoost: 12,  // FOV at rest, and how much speed adds
  },
  effects: {
    dust: 1.0,              // dust amount multiplier
    ink: 1.0,               // outline thickness, 0 = none
    spray: 1.0,             // water spray multiplier
    trackSeconds: 26,       // how long tyre tracks last
  },
  world: {
    size: 800,              // the island is this many car lengths across (one car length = 5 m)
    seed: 7,                // another number makes another island
    hills: 1.0,             // height of the dunes
    camps: 1.0,             // how many small camps of sheds there are
    scenery: 1.0,           // 0..1, how densely nature is placed
    ramps: 1.0,             // how many ramps are out in the open
    titleSpot: [14, -26],     // where the start screen shows your vehicle, measured from the middle of the arena
  },
  quality: {                // the quality button steps through these. range = view distance in 80 m steps, ink = outlines
    High:   { shadows: 2048, particles: 1300, pixelRatio: 2.0, range: 5, ink: true },
    Medium: { shadows: 1024, particles: 700,  pixelRatio: 1.25, range: 4, ink: true },
    Low:    { shadows: 0,    particles: 260,  pixelRatio: 1.0, range: 3, ink: false },
  },
  arena: {                  // Arena: everyone against everyone in a colosseum, most wrecks wins
    at: [-690, 400], radius: 115,                        // where it stands, metres from the middle to the wall
    seconds: 240, endSeconds: 16, cars: 8,               // length of a match, final standings, cars on the sand
    mound: 4.2, rim: 2.6,                                // height of the hill in the middle, and of the bank along the wall
    old: { fastTurn: 1.02, trail: 5.6, turn: 75, shift: 9 },   // the earlier controls, used here only: turn rate at top speed (rad/s), grip, how far the pointer turns (degrees) and slides (metres) the drone view
    pillars: 8, lateSeconds: 20,                         // broken columns to hide behind; nobody can join in the last seconds
  },
  race: {                   // Death race: laps of the track round the Scrap Arena
    laps: 3, width: 44,     // metres from edge to edge
    offSeconds: 5,          // seconds off the track before homing missiles come down on you
    skyEvery: 2.5, skyDamage: 0.35,                      // seconds between them, share of your full health each one takes
    pace: [.12, .22, 260],  // computer drivers far ahead slow down this much, far behind they speed up this much; metres for the full effect
    maxSeconds: 580, lastSeconds: 60, endSeconds: 16,    // longest race, time the others get after the first car is home, final standings
    botGrip: 15,            // how hard computer drivers dare to corner, m/s2
    skip: 150,              // metres you can miss by driving across the sand before you have to go back
    cars: 8, boxEvery: 330, // cars on the grid, metres between rows of power-ups
    hills: [[.30, .035, 6], [.455, .03, 5], [.63, .035, 7], [.77, .03, 5], [.90, .045, 6]],   // where, half length (shares of a lap), metres high
    pads: [[.066, 0], [.232, -9], [.345, 8], [.505, -8], [.61, 0], [.84, 9], [.77, 6], [.30, 0, 'canyon'], [.72, 0, 'barn'], [.12, 0, 'bones']],   // boost pads: where, metres left of the middle, on which shortcut
    padSeconds: 1.1,
    ball: { at: [.272, .318], side: [-13, 0, 13], high: 14, rope: 11.6, swing: 1.05, seconds: 3.6, damage: 14, push: 17 },   // wrecking balls: where they hang, height, length and time of a swing
    ramps: [[.0358, 14.5, 'hump', 12, 26, 2], [.0358, -14.5, 'hump', 12, 26, 2], [.078, 8, 'kick', 11, 13, 1.7], [.355, -10, 'kick', 11, 13, 1.7], [.572, 0, 'hump', 14, 24, 1.8], [.945, -13, 'kick', 11, 14, 2], [.945, 0, 'kick', 11, 14, 2], [.945, 13, 'kick', 11, 14, 2], [.885, 10, 'hump', 12, 24, 1.8], [.42, 0, 'kick', 11, 15, 2.2, 'canyon']],   // where (share of a lap), metres left of the middle, shape, width, length, height, shortcut
    blocks: [[.095, 12, 'tyres'], [.118, 0, 'bus'], [.138, 0, 'bus'], [.172, -11, 'wreck'], [.186, 9, 'barrels'], [.2, -4, 'crates'], [.256, 12, 'wreck'], [.295, -14, 'barrels'], [.295, 6, 'tyres'],
      [.382, 9, 'box'], [.41, 9, 'boxes'], [.46, 10, 'box'], [.475, -4, 'barrels'], [.525, 7, 'tyres'], [.543, -8, 'crates'], [.54, 8, 'tyres'], [.58, -6, 'barrels'], [.625, 0, 'wall'], [.645, 0, 'wall'], [.685, 8, 'wreck'],
      [.722, 9, 'wreck'], [.735, -9, 'crates'], [.785, 0, 'bus'], [.8, 11, 'barrels'], [.815, -9, 'tyres'], [.905, -2, 'box'], [.919, -2, 'box'],
      [.3, 0, 'wall', 'barn'], [.36, 0, 'wall', 'barn'], [.5, 3, 'crates', 'barn'], [.62, 0, 'wall', 'barn'], [.53, -2.5, 'wreck', 'canyon'], [.53, 3, 'wreck', 'canyon'], [.57, 0, 'barrels', 'canyon'], [.42, 3.5, 'spikes', 'bones'], [.56, -3.5, 'crates', 'bones'], [.7, 3.5, 'barrels', 'bones']],
  },
  lobby: {
    publicSeconds: 20,      // countdown in a public lobby
    listenSeconds: 4,       // how long to listen for others before deciding that nobody is there
    joinSeconds: 12,        // you can still drop into a zone this many seconds after its race began
  },
  net: {
    maxPlayers: 8,          // per lobby; when a public one is full, the next player opens another
    bump: 1.0,              // how hard trucks shove each other (0 = drive through)
    // Free public MQTT brokers where players meet. All are used at once, so one being down is fine.
    // For your own: 'wss://user:password@host:port/mqtt'
    brokers: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://public:public@public.cloud.shiftr.io'],
    relayRate: 9, relayDelay: 0.34,      // updates per second and seconds of smoothing through the relay
    direct: true,           // also try a direct browser-to-browser link, which is smoother
    sendRate: 20, delay: 0.16,           // the same two settings for direct links
    stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'],
    turn: [],               // optional TURN servers: { urls, username, credential }
  },
  frameRate: 60,            // most frames per second while driving: 30, 60 or 0 for no limit. Players can change it in the settings
  autoResolution: true,     // quietly lowers the resolution if the frame rate is poor
  volume: 0.55,
};

/* ===== 2. SETUP ===================================================================== */
const $ = id => document.getElementById(id);
function fatal(msg) { $('boot').classList.add('stop'); $('bootText').textContent = msg; }

let THREE;
for (const url of ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js',
                   'https://unpkg.com/three@0.170.0/build/three.module.min.js']) {
  try { THREE = await import(url); break; } catch (e) { console.warn('Three.js did not load from', url); }
}
if (!THREE) { fatal('Three.js could not be downloaded. Check your internet connection and reload the page.'); throw new Error('no three.js'); }

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);   // frame-rate independent smoothing factor
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;

const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fatal('This browser could not start WebGL, which the game needs. Try turning on hardware acceleration.'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const FOG = '#f1dcbb';
const scene = new THREE.Scene();
scene.background = new THREE.Color(FOG);
scene.fog = new THREE.Fog(FOG, 110, 380);   // distances are set by the quality level
const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, 0.5, 1600);

// Low sun over the sea, slightly ahead of the truck: long shadows fall inland and toward the camera.
const SUN = new THREE.Vector3(-0.84, 0.46, 0.20).normalize();
const sun = new THREE.DirectionalLight('#ffd29a', 3.7);
sun.shadow.camera.left = sun.shadow.camera.bottom = -62;
sun.shadow.camera.right = sun.shadow.camera.top = 62;
sun.shadow.camera.near = 10; sun.shadow.camera.far = 330;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight('#dcd6d0', '#d9a066', 1.5));

// Sky dome. Custom shaders in this file output display colours directly, so the horizon matches the fog.
const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 24, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: SUN }, haze: { value: new THREE.Color().setStyle(FOG, THREE.LinearSRGBColorSpace) } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `varying vec3 vDir; uniform vec3 sunDir, haze;
    void main(){
      vec3 d = normalize(vDir); float h = max(d.y, 0.);
      vec3 c = mix(haze, vec3(.66,.84,.90), smoothstep(.0,.13,h));
      c = mix(c, vec3(.27,.60,.87), smoothstep(.08,.55,h));
      float s = max(dot(d, sunDir), 0.);
      c += vec3(1.,.78,.45) * (pow(s, 900.)*2. + pow(s, 24.)*.32 + pow(s, 5.)*.10);
      gl_FragColor = vec4(c, 1.);
    }`,
}));
sky.renderOrder = 10; sky.frustumCulled = false;
scene.add(sky);

/* ===== 3. TERRAIN =======================================================================
   A closed island. The ground is a pure function of (x, z), built up in layers:
     1. dunes        six regions of sand with their own shape, blended where they meet
     2. camps        nearly level ground for the sheds
     3. trails       smoothed ribbons that join the camps, cut into the dunes
     4. coast        beach and sea bed all the way round
   It is drawn as square chunks around the truck. groundAt() reads the same triangles you see. */
const UNIT = 5;                                // one car length in metres
const HALF = CONFIG.world.size * UNIT / 2;     // the island reaches about this far from the middle
const SEED = CONFIG.world.seed;
function hash(ix, iz) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(SEED, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function noise(x, z) {                         // smooth value noise, 0..1
  const ix = Math.floor(x), iz = Math.floor(z); let fx = x - ix, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), fx), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), fx), fz);
}
function rng(seed) {                           // small seeded random generator
  let a = Math.imul(seed ^ SEED, 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The whole island is sand. These regions only change its shape and what lies around on it.
const BIOMES = [
  { name: 'Scrub Flats',   x:  0.02, z:  0.00, low: '#f3cb8c', high: '#fae0ac', steep: '#d9a265' },
  { name: 'Great Dunes',   x: -0.62, z: -0.36, low: '#f1c381', high: '#fce5b4', steep: '#d49a58' },
  { name: 'Rust Valley',   x:  0.60, z: -0.34, low: '#ecba7c', high: '#f7d8a4', steep: '#cb8f52' },
  { name: 'Long Dunes',    x:  0.46, z:  0.52, low: '#f2c686', high: '#fbe2b0', steep: '#d69d5c' },
  { name: 'High Sands',    x: -0.44, z:  0.56, low: '#f0c17f', high: '#fde8bc', steep: '#cf9450' },
  { name: 'Bone Flats',    x: -0.02, z: -0.66, low: '#f5d9a8', high: '#fae4bc', steep: '#d9ad74' },
];
const [SCRUB, DUNES, RUST, LONG, HIGH, BONE] = [0, 1, 2, 3, 4, 5];
for (const b of BIOMES) { b.X = b.x * HALF; b.Z = b.z * HALF; for (const k of ['low', 'high', 'steep']) b[k] = new THREE.Color(b[k]); }

// The seven battlegrounds where fights happen: one in the middle and six around it, so that every one is the same distance from its neighbours.
// Many small camps of a few leaning sheds are added further down.
const TRAVEL = CONFIG.battle.travel, SITE_R = CONFIG.battle.zoneRadius, CAMPS = [{ name: 'Scrap Arena', X: 0, Z: 0, r: SITE_R, yaw: 0, kind: 'arena', site: true, sheds: 9 }];
['Gull Shack', 'Crow’s Rest', 'Last Fuel', 'Dry Dock', 'Windbreak', 'Rust Hollow'].forEach((name, i) => CAMPS.push({ name, X: Math.cos(i * TAU / 6) * TRAVEL, Z: Math.sin(i * TAU / 6) * TRAVEL, r: SITE_R, yaw: i * 1.3, site: true, sheds: 9 }));
const SITES = CAMPS.slice();
const P$ = CONFIG.arena, PIT = { X: P$.at[0], Z: P$.at[1], R: P$.radius, out: P$.radius + 27, H: 0, things: [] };   // the colosseum: a flat floor, a hill in the middle, a bank that rises to the wall
{ const c = { name: 'The Colosseum', X: PIT.X, Z: PIT.Z, r: PIT.out + 10, yaw: 0, kind: 'pit' }; CAMPS.push(c); PIT.camp = c; }
const pitLift = (x, z) => { const d = Math.hypot(x - PIT.X, z - PIT.Z); return d > PIT.R + 6 ? 0 : P$.mound * (1 - smooth(9, 27, d)) + P$.rim * smooth(PIT.R - 17, PIT.R - 1, d) * (1 - smooth(PIT.R + 1, PIT.R + 6, d)); };
const campGrid = new Map(), GCELL = 160, gkey = (a, b) => (a + 512) * 1024 + b + 512;
function addCamp(c) {
  c.cos = Math.cos(c.yaw); c.sin = Math.sin(c.yaw); c.H = Math.max(2.4, coastHeight(c.X, c.Z, inland(c.X, c.Z)));
  const R = c.r + 60; for (let i = Math.floor((c.X - R) / GCELL); i <= Math.floor((c.X + R) / GCELL); i++) for (let j = Math.floor((c.Z - R) / GCELL); j <= Math.floor((c.Z + R) / GCELL); j++) { const k = gkey(i, j); if (!campGrid.has(k)) campGrid.set(k, []); campGrid.get(k).push(c); }
}
const lapm = { dist: 999, side: 0, s: 0, h: 0 }, lapc = { dist: 999, side: 0, s: 0, h: 0, along: 0, cut: null }, lapq = { dist: 999, side: 0, s: 0, cut: null };
const NONE = [], campsNear = (x, z) => campGrid.get(gkey(Math.floor(x / GCELL), Math.floor(z / GCELL))) || NONE;
const fromCamp = (c, lx, lz) => [c.X + lx * c.cos + lz * c.sin, c.Z - lx * c.sin + lz * c.cos];
function campAt(x, z, pad = 0) { for (const c of campsNear(x, z)) if (Math.hypot(x - c.X, z - c.Z) < c.r + pad) return c; return null; }

function inland(x, z) {                        // roughly metres from the waterline; negative is out at sea
  const r = Math.hypot(x, z) || 1, a = x / r, b = z / r;
  return HALF * 0.94 + (noise(a * 2.3 + 20, b * 2.3 + 20) - 0.5) * HALF * 0.16 + (noise(a * 9 + 50, b * 9 + 50) - 0.5) * 90 - r;
}
const W = new Float32Array(BIOMES.length);     // blend weights, filled by weigh()
function weigh(x, z) {
  const wx = x + (noise(x / 210, z / 210) - 0.5) * 300, wz = z + (noise(x / 210 + 9, z / 210 + 9) - 0.5) * 300; let sum = 0;
  for (let i = 0; i < W.length; i++) { const dx = (wx - BIOMES[i].X) / HALF, dz = (wz - BIOMES[i].Z) / HALF, q = dx * dx + dz * dz + 0.002; sum += W[i] = 1 / (q * q * q); }
  let best = 0; for (let i = 0; i < W.length; i++) { W[i] /= sum; if (W[i] > W[best]) best = i; } return best;
}
const ridge = (x, z) => 1 - Math.abs(2 * noise(x, z) - 1);
function landHeight(x, z) {                    // layer 1: dunes, taller or longer depending on the region
  weigh(x, z); const wx = x + (noise(x / 60, z / 60) - 0.5) * 40;
  const crest = W[SCRUB] * 2.2 + W[DUNES] * 9.5 + W[RUST] * 4.5 + W[LONG] * 6 + W[HIGH] * 9, mound = W[SCRUB] * 5 + W[DUNES] * 18 + W[RUST] * 12 + W[LONG] * 13 + W[HIGH] * 34 + W[BONE] * 0.8;
  const r = ridge(wx / 44 + 11, z / 66), m = noise(x / 125 + 5, z / 150); let h = r * r * crest + m * m * mound + noise(x / 26, z / 26) * 0.7;
  if (W[LONG] > 0.02) { const q = ridge((wx * 0.8 + z * 0.6) / 75, (z * 0.8 - x * 0.6) / 420); h += W[LONG] * q * q * q * 13; }
  return h * CONFIG.world.hills;
}
function coastHeight(x, z, d) {
  if (d < 0) return Math.max(-6, d * 0.05 - smooth(0, 60, -d) * 1.2);
  const beach = d < 26 ? d * 0.045 : 1.17 + (Math.min(d, 160) - 26) * 0.018;
  return beach + (d > 18 ? smooth(18, 130, d) * landHeight(x, z) : 0);
}
function campHeight(x, z, d) {                 // layer 2: camps stand on nearly level ground
  let h = coastHeight(x, z, d);
  for (const c of campsNear(x, z)) { const e = Math.hypot(x - c.X, z - c.Z) - c.r; if (e < 55) h = lerp(lerp(c.H, h, c.kind === 'pit' ? 0 : c.site ? (c.kind ? .14 : .3) : .06), h, smooth(0, 55, e)); }
  return h;
}
for (const c of CAMPS) addCamp(c); PIT.H = PIT.camp.H;

/* Trails: a ring round the island through six battlegrounds, plus a track from each to the middle one. Points are about 24 m apart. */
const ROAD = 5, ROADS = [], roadGrid = new Map(), RCELL = 96, rkey = gkey;
{
  const curve = (pts, closed) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
    const n = Math.max(4, Math.round(c.getLength() / 24)), out = c.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z, h: 0 })); if (closed) out.pop();
    for (const p of out) p.h = campHeight(p.x, p.z, inland(p.x, p.z));
    for (let pass = 0; pass < 5; pass++) { const h = out.map(p => p.h); out.forEach((p, i) => { const a = closed ? (i + n - 1) % n : Math.max(i - 1, 0), b = closed ? (i + 1) % n : Math.min(i + 1, out.length - 1); if (!campAt(p.x, p.z, 8)) p.h = Math.max(1.6, (h[a] + h[b] + h[i]) / 3); }); }
    ROADS.push({ pts: out, closed });
  };
  const ring = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = i % 4, r = TRAVEL * (k === 0 ? 1 : Math.cos(TAU / 12) / Math.cos((k - 2) * TAU / 24)) + (k === 2 ? 26 : k ? -14 : 0) * (i % 8 < 4 ? 1 : -1); ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
  curve(ring, true);
  const link = (A, B, bend) => { const a = CAMPS[A], b = CAMPS[B], mx = (a.X + b.X) / 2 - (b.Z - a.Z) * bend, mz = (a.Z + b.Z) / 2 + (b.X - a.X) * bend; curve([[a.X, a.Z], [mx, mz], [b.X, b.Z]], false); };
  for (let i = 1; i < 7; i++) link(0, i, i % 2 ? .03 : -.03);
  curve([[CAMPS[0].X, CAMPS[0].Z], [-0.08 * HALF, -0.3 * HALF], [BIOMES[BONE].X, BIOMES[BONE].Z]], false);
  ROADS.forEach((R, ri) => { const n = R.pts.length; for (let i = 0; i < (R.closed ? n : n - 1); i++) {
    const a = R.pts[i], b = R.pts[(i + 1) % n], s = { a, b, ri, i, dx: b.x - a.x, dz: b.z - a.z }; s.len2 = s.dx * s.dx + s.dz * s.dz; s.len = Math.sqrt(s.len2);
    for (let gx = Math.floor((Math.min(a.x, b.x) - 60) / RCELL); gx <= Math.floor((Math.max(a.x, b.x) + 60) / RCELL); gx++) for (let gz = Math.floor((Math.min(a.z, b.z) - 60) / RCELL); gz <= Math.floor((Math.max(a.z, b.z) + 60) / RCELL); gz++) { const k = rkey(gx, gz); if (!roadGrid.has(k)) roadGrid.set(k, []); roadGrid.get(k).push(s); }
  } });
}
const near = { dist: 999, side: 999, h: 0, yaw: 0, seg: null };
function trailNear(x, z) {                     // nearest trail: distance, signed side, height
  near.dist = near.side = 999; near.seg = null; const L = roadGrid.get(rkey(Math.floor(x / RCELL), Math.floor(z / RCELL)));
  if (L) for (const s of L) {
    const px = x - s.a.x, pz = z - s.a.z, t = clamp((px * s.dx + pz * s.dz) / s.len2, 0, 1), ex = px - s.dx * t, ez = pz - s.dz * t, d = Math.hypot(ex, ez);
    if (d < near.dist) { near.dist = d; near.side = (px * s.dz - pz * s.dx) >= 0 ? d : -d; near.h = lerp(s.a.h, s.b.h, t); near.seg = s; }
  }
  return near;
}
const smallCamps = () => {                     // small nameless camps: some beside the trails, some out in the dunes
  const R = rng(909), want = 105 * CONFIG.world.camps; for (let i = 0, made = 0; i < 12000 && made < want; i++) {
    const x = (R() * 2 - 1) * HALF * .92, z = (R() * 2 - 1) * HALF * .92, sheds = 1 + Math.floor(R() * R() * 3.4), r = 13 + sheds * 6, yaw = R() * TAU, d = inland(x, z); if (d < 45 + r) continue;
    const rd = roadNear(x, z).dist; if (rd < r + 9 || (rd > 70 && R() < .4) || Math.hypot(x - BIOMES[BONE].X, z - BIOMES[BONE].Z) < 150 || CAMPS.some(c => Math.hypot(c.X - x, c.Z - z) < c.r + r + 95)) continue;
    const c = { X: x, Z: z, r, yaw, sheds }; CAMPS.push(c); addCamp(c); made++;
  }
};
/* The race track: one closed loop of about four kilometres that runs through the Scrap Arena, with three narrow shortcuts.
   s = metres along it from the start line, side = metres to the left of its middle. A shortcut has its own shape; places on it
   count as the s they lead to, so the race order stays right whichever way a car goes. */
const LAP = { w: CONFIG.race.width / 2, pts: [], len: 0, grid: new Map(), cutGrid: new Map(), cuts: [], things: [] };
{
  const soft = P => { const C = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); C.arcLengthDivisions = 2000; let Q = C.getSpacedPoints(400); Q.pop(); Q = Q.map(p => [p.x, p.z]); const n = Q.length; for (let i = 0; i < 90; i++) Q = Q.map((q, j) => [0, 1].map(k => (Q[(j + n - 1) % n][k] + 2 * q[k] + Q[(j + 1) % n][k]) / 4)); return Q.filter((q, i) => i % 5 === 0); };   // takes the sharpness out of the bends
  const K = .998, line = (P, closed, step) => {
    const C = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x * K, 0, z * K)), closed, 'centripetal'); C.arcLengthDivisions = 2000; const L = C.getLength(), n = Math.round(L / step), Q = C.getSpacedPoints(n); if (closed) Q.pop();
    const O = Q.map((p, i) => ({ x: p.x, z: p.z, h: campHeight(p.x, p.z, inland(p.x, p.z)), s: i / n * L })), m = O.length; O.forEach((p, i) => { const q = O[closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = O[closed ? (i + m - 1) % m : Math.max(i - 1, 0)]; p.next = q; p.dx = q.x - p.x; p.dz = q.z - p.z; p.len2 = p.dx * p.dx + p.dz * p.dz || 1; p.yaw = Math.atan2(q.x - o.x, q.z - o.z); }); return [O, L];
  }, index = (grid, P, m) => { for (const p of P) for (let a = Math.floor((p.x - m) / 48); a <= Math.floor((p.x + m) / 48); a++) for (let b = Math.floor((p.z - m) / 48); b <= Math.floor((p.z + m) / 48); b++) { const k = gkey(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); } };
  const [P, L] = line(soft([[0, -150], [0, 0], [0, 150], [0, 268], [44, 366], [150, 404], [270, 396], [340, 336], [352, 246], [372, 150], [440, 84], [540, 74], [628, 104], [676, 190], [686, 310], [736, 432], [846, 468], [944, 424], [972, 330], [944, 236], [884, 168], [880, 70], [950, -10], [972, -120], [944, -250], [838, -330], [712, -292], [622, -206], [520, -146], [424, -176], [392, -268], [388, -372], [338, -462], [236, -486], [120, -470], [40, -404], [4, -290]]), true, 8), n = P.length;
  for (let pass = 0; pass < 40; pass++) { const h = P.map(p => p.h); P.forEach((p, i) => { p.h = Math.max(1.8, (h[(i + n - 1) % n] + h[(i + 1) % n] + h[i]) / 3); }); }
  for (const [u, w, a] of CONFIG.race.hills) for (const p of P) { const d = Math.abs(p.s / L - u) / w; if (d < 1) p.h += a * (.5 + .5 * Math.cos(d * Math.PI)); }
  P.forEach((p, i) => { p.bend = wrapPi(P[(i + 3) % n].yaw - P[(i + n - 3) % n].yaw) / (6 * L / n); }); P.forEach((p, i) => { let b = 0; for (let k = -4; k <= 4; k++) b += P[(i + n + k) % n].bend; p.bank = clamp(-b, -.11, .11); });   // bend = 1 / radius, positive = turning left; the outside of a bend is higher
  Object.assign(LAP, { pts: P, len: L }); index(LAP.grid, P, 92);
  for (const c of [{ name: 'barn', w: 7, p: [[0, 206], [40, 254], [112, 268], [190, 240], [266, 240], [326, 246], [362, 196]] }, { name: 'canyon', w: 7.5, p: [[684, 292], [738, 330], [812, 334], [884, 316], [966, 300]] }, { name: 'bones', w: 7, p: [[720, -296], [650, -318], [570, -324], [480, -318], [420, -330], [390, -360]] }]) {
    const [Q, l] = line(c.p, false, 7), A = lapMain(Q[0].x, Q[0].z), from = A.s, ha = A.h, B = lapMain(Q[Q.length - 1].x, Q[Q.length - 1].z), to = B.s, hb = B.h; for (let pass = 0; pass < 25; pass++) { const h = Q.map(p => p.h); Q.forEach((p, i) => { const o = Math.min(i, Q.length - 1 - i); p.h = o < 4 ? i < 4 ? ha : hb : Math.max(1.8, (h[i - 1] + h[i + 1] + h[i]) / 3); }); }
    const C = { name: c.name, w: c.w, pts: Q, len: l, from, to }; Q.pop(); for (const p of Q) p.cut = C; LAP.cuts.push(C); index(LAP.cutGrid, Q, 50);
  }
  { const raw = P.map(p => Math.abs(p.bend) > .0036 ? -Math.sign(p.bend) : 0); P.forEach((p, i) => { let r = 0; for (let k = 0; k < 4 && !r; k++) r = raw[(i + k) % n] || raw[(i + n - k) % n]; if (r) for (const e of [LAP.w, LAP.w + 6]) { const c = lapCut(p.x + Math.cos(p.yaw) * r * e, p.z - Math.sin(p.yaw) * r * e); if (c.cut && c.dist < c.cut.w + 9) r = 0; } p.rail = r; }); }   // which side has a rail there: 1 = left, -1 = right
}
function lapMain(x, z) {                       // nearest bit of the main track, up to about 80 m away
  const o = lapm; o.dist = 999; const G = LAP.grid.get(gkey(Math.floor(x / 48), Math.floor(z / 48))); if (G) for (const p of G) { const px = x - p.x, pz = z - p.z, t = clamp((px * p.dx + pz * p.dz) / p.len2, 0, 1), d = Math.hypot(px - p.dx * t, pz - p.dz * t); if (d < o.dist) { o.dist = d; o.p = p; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.s = p.s + t * LAP.len / LAP.pts.length; o.h = lerp(p.h, p.next.h, t) + clamp(o.side, -LAP.w - 3, LAP.w + 3) * lerp(p.bank, p.next.bank, t); } }
  return o;
}
function lapCut(x, z) {                        // nearest bit of a shortcut, up to about 40 m away
  const o = lapc; o.dist = 999; o.cut = null; const G = LAP.cutGrid.get(gkey(Math.floor(x / 48), Math.floor(z / 48))); if (G) for (const p of G) { const px = x - p.x, pz = z - p.z, t = clamp((px * p.dx + pz * p.dz) / p.len2, 0, 1), d = Math.hypot(px - p.dx * t, pz - p.dz * t); if (d < o.dist) { const C = p.cut; o.dist = d; o.cut = C; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.along = p.s + t * Math.sqrt(p.len2); o.s = lerp(C.from, C.to, o.along / C.len); o.h = lerp(p.h, p.next.h, t); } }
  return o;
}
function lapNear(x, z) {                       // nearest bit of either. dist is LAP.w at the edge, also on the narrow shortcuts
  const m = lapMain(x, z), q = lapq; q.dist = m.dist; q.side = m.side; q.s = m.s; q.cut = null; if (m.dist > LAP.w) { const c = lapCut(x, z); if (c.cut) { const w = c.cut.w, d = c.dist < w ? c.dist / w * LAP.w : c.dist - w + LAP.w; if (d < m.dist) { q.dist = d; q.side = c.side; q.s = c.s; q.cut = c.cut; } } } return q;
}
function lapAt(s, side = 0) {                  // the point s metres along: [x, z, heading, bend]
  const n = LAP.pts.length, u = ((s / LAP.len % 1) + 1) % 1 * n, i = Math.floor(u) % n, t = u - Math.floor(u), p = LAP.pts[i], q = p.next, w = p.yaw + wrapPi(q.yaw - p.yaw) * t; return [lerp(p.x, q.x, t) + Math.cos(w) * side, lerp(p.z, q.z, t) - Math.sin(w) * side, w, lerp(p.bend, q.bend, t)];
}
function cutAt(C, a, side = 0) {               // the same for a shortcut, a = metres from where it leaves the track
  const u = clamp(a / C.len, 0, .9999) * C.pts.length, i = Math.floor(u), t = u - i, p = C.pts[i], q = p.next, w = p.yaw + wrapPi(q.yaw - p.yaw) * t; return [lerp(p.x, q.x, t) + Math.cos(w) * side, lerp(p.z, q.z, t) - Math.sin(w) * side, w, 0];
}
function roadNear(x, z) {                      // nearest trail or race track. The track counts as close as far out as its edge
  const r = trailNear(x, z), q = lapNear(x, z), d = Math.max(0, q.dist - LAP.w + ROAD); if (q.dist < 900 && d < r.dist) { r.dist = d; r.side = q.side; } return r;
}
smallCamps();
function heightFn(x, z) {                      // the finished ground
  const d = inland(x, z); let h = campHeight(x, z, d);
  if (d > 0) { const r = trailNear(x, z); if (r.dist < 40) h = lerp(r.h, h, campAt(x, z, 4) ? 1 : smooth(ROAD + 2, 40, r.dist)); const q = lapMain(x, z), far = q.dist; if (far < LAP.w + 55) h = lerp(q.h, h, smooth(LAP.w + 3, LAP.w + 55, far)); const c = lapCut(x, z); if (c.dist < 34) h = lerp(h, c.h, (1 - smooth(c.cut.w + 2, 34, c.dist)) * smooth(LAP.w - 5, LAP.w + 16, far)); }
  if (Math.abs(x - PIT.X) < PIT.R + 6 && Math.abs(z - PIT.Z) < PIT.R + 6) h += pitLift(x, z);
  return h;
}


const CHUNK = 80, CELLS = 16, DC = CHUNK / CELLS, NV = CELLS + 1;
const ckey = (cx, cz) => (cx + 256) * 512 + cz + 256;
const loaded = new Map();                      // chunk key -> chunk, for fast lookups
function groundAt(x, z) {
  const gx = x / DC, gz = z / DC, ix = Math.floor(gx), iz = Math.floor(gz), s = gx - ix, t = gz - iz, cx = Math.floor(ix / CELLS), cz = Math.floor(iz / CELLS), c = loaded.get(ckey(cx, cz));
  let h00, h10, h01, h11;
  if (c) { const o = (iz - cz * CELLS) * NV + ix - cx * CELLS, H = c.H; h00 = H[o]; h10 = H[o + 1]; h01 = H[o + NV]; h11 = H[o + NV + 1]; }
  else { h00 = heightFn(ix * DC, iz * DC); h10 = heightFn(ix * DC + DC, iz * DC); h01 = heightFn(ix * DC, iz * DC + DC); h11 = heightFn(ix * DC + DC, iz * DC + DC); }
  return s + t <= 1 ? h00 + s * (h10 - h00) + t * (h01 - h00) : h11 + (1 - s) * (h01 - h11) + (1 - t) * (h10 - h11);
}

/* Ramps: part of the drivable surface. kick = curved launch ramp, hump = rounded table you can take both ways. */
const RAMPS = [];
function rampY(r, x, z) {                      // height above the ramp's base, or -1 when off it
  const dx = x - r.x, dz = z - r.z, lx = dx * r.cos - dz * r.sin, lz = dx * r.sin + dz * r.cos;
  if (Math.abs(lx) > r.w / 2 || Math.abs(lz) > r.l / 2) return -1; const t = lz / r.l + 0.5;
  return r.type === 'kick' ? r.h * Math.pow(t, 1.5) : r.h * smooth(0, 0.36, t) * (1 - smooth(0.64, 1, t));
}
function supportAt(x, z, y) {                  // ground, or a ramp if the truck is high enough to be on it
  let h = groundAt(x, z);
  for (const r of nearRamps) { const q = rampY(r, x, z); if (q >= 0) { const top = r.y + q; if (top > h && top < y + 0.95) h = top; } }
  return h;
}
let nearRamps = [];
const addRamp = (type, x, z, yaw, w, l, h) => {
  const r = { type, x, z, yaw, w, l, h, cos: Math.cos(yaw), sin: Math.sin(yaw), R: Math.hypot(w, l) / 2 };
  r.y = type === 'kick' ? heightFn(x - r.sin * l / 2, z - r.cos * l / 2) : heightFn(x, z); r.y -= 0.03; RAMPS.push(r);
};
{
  // the colosseum: kickers along the wall that throw you over the containers, and tables between the hill and the columns
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = a + Math.PI / 4; addRamp('kick', PIT.X + Math.sin(a) * 86, PIT.Z + Math.cos(a) * 86, a + Math.PI / 2, 10, 13, 2.4); addRamp('hump', PIT.X + Math.sin(q) * 40, PIT.Z + Math.cos(q) * 40, q + Math.PI / 2, 10, 20, 1.8); }
  // Scrap Arena: four kickers facing the middle and a big table
  const M = CAMPS[0], at = (c, lx, lz, yaw, ...a) => { const [x, z] = fromCamp(c, lx, lz), d = lapNear(x, z).dist; if (d > 2 && d < LAP.w + a[2] / 2 + 3) return; addRamp(a[0], x, z, yaw + c.yaw, a[1], a[2], a[3]); };
  at(M, 0, 0, 0, 'hump', 12, 26, 2.8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; at(M, Math.sin(a) * 40, Math.cos(a) * 40, a + Math.PI, 'kick', 8, 10, 2.3); }
  for (const [s, side, type, w, l, h, name] of CONFIG.race.ramps) { const C = name && LAP.cuts.find(c => c.name === name), [x, z, yaw] = C ? cutAt(C, s * C.len, side) : lapAt(s * LAP.len, side); addRamp(type, x, z, yaw, w, l, h); }
  // Bone Flats stunt park
  const sx = BIOMES[BONE].X, sz = BIOMES[BONE].Z;
  for (let i = 0; i < 4; i++) { addRamp('kick', sx - 75 + i * 50, sz - 35, 0, 10, 13 + i * 2.2, 2.4 + i * 0.8); addRamp('hump', sx - 75 + i * 50, sz + 45, 0, 12, 26, 2.4 + (i % 3) * 0.7); }
  for (let i = 0; i < 5; i++) { const a = (i / 5 - .3) * Math.PI * 1.1; addRamp('kick', sx + Math.sin(a) * 125, sz + Math.cos(a) * 125, a + Math.PI, 12, 18, 4.2); }
  // and on open ground wherever it is level enough
  const R = rng(4242), rise = (x, z, yaw, l) => { const sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2; return [Math.abs(heightFn(x - sn, z - cs) - heightFn(x + sn, z + cs)), Math.abs(heightFn(x + cs, z - sn) - heightFn(x - cs, z + sn))]; };
  for (const c of SITES) { const L = [], n = c.kind ? 5 : 7; for (let k = 0; k < n; k++) for (let t = 0; t < 30; t++) {   // in every battleground: spread all round, some facing in, some across
    const a = (k + (R() - .5) * .9) / n * TAU, r = c.kind ? lerp(100, 138, R()) : lerp(35, 132, R()), x = c.X + Math.sin(a) * r, z = c.Z + Math.cos(a) * r, yaw = a + [Math.PI, Math.PI / 2, -Math.PI / 2][k % 3] + (R() - .5) * .5, hump = k % 4 === 3, l = hump ? 22 : 11 + R() * 5, [u, v] = rise(x, z, yaw, l);
    if (roadNear(x, z).dist < 15 || u > 1.5 || v > 1.5 || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 48)) continue; L.push([x, z]); addRamp(hump ? 'hump' : 'kick', x, z, yaw, hump ? 11 : 8.5, l, hump ? 2.4 : l * .22); break;
  } }
  for (let i = 0, made = 0; i < 9000 && made < 90 * CONFIG.world.ramps; i++) {
    const x = (R() * 2 - 1) * HALF * 0.9, z = (R() * 2 - 1) * HALF * 0.9, yaw = R() * TAU; if (inland(x, z) < 60 || campAt(x, z, 14)) continue;
    const l = 10 + R() * 8, sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2, a = heightFn(x - sn, z - cs), b = heightFn(x + sn, z + cs), c = heightFn(x + cs, z - sn), d = heightFn(x - cs, z + sn);
    const rd = roadNear(x, z).dist; if (rd < 12 || Math.abs(a - b) > 1.1 || Math.abs(c - d) > 1.4) continue; addRamp('kick', x, z, yaw, 8, l, l * 0.23); made++;
  }
}

// Height of the sea at the shore. The shaders use the same formula (see SWASH).
const K = TAU / 1024;
const shoreS = (x, z) => (x + z) * 0.7;
const swash = (x, z, t) => { const s = shoreS(x, z); return 0.12 * Math.sin(t * 0.62 + s * K * 7) + 0.05 * Math.sin(t * 1.03 - s * K * 19); };

/* ===== 4. GROUND AND OCEAN MATERIALS ================================================
   Cel shading: light falls in flat steps instead of a smooth gradient, shadows are solid,
   and everything standing on the sand gets an ink outline (see INK further down).      */
const uTime = { value: 0 };
const GLSL_NOISE = `
  uniform sampler2D uNoise;
  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return texture2D(uNoise, (i+f+.5)/256.).r; }`;
const uNoise = { value: (() => {                // random values, blended by the graphics chip: one look-up instead of four sums per pixel
  const n = 256, d = new Uint16Array(n * n); let s = 7; for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const r = Math.imul(s ^ s >>> 13, 0x297a2d39) >>> 0; d[i] = THREE.DataUtils.toHalfFloat(r / 4294967296); }
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})() };
const SWASH = `float swash(float s,float t){ return .12*sin(t*.62+s*${(K * 7).toFixed(8)})+.05*sin(t*1.03-s*${(K * 19).toFixed(8)}); }`;
// Replaces the usual smooth light falloff with steps. soft = width of the blend between two steps
const cel = soft => `vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection){ float d = dot(normal, lightDirection);
  return vec3(.04 + .26*smoothstep(-${soft}, ${soft}, d-.06) + .31*smoothstep(-${soft}, ${soft}, d-.30) + .24*smoothstep(-${soft}, ${soft}, d-.62)); }`;

const sandMat = new THREE.MeshToonMaterial({ vertexColors: true });
sandMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime; sh.uniforms.uNoise = uNoise;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 aInfo; varying vec4 vInfo; varying vec3 vWp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vInfo = aInfo; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.028')).replace('#include <common>', `#include <common>
    uniform float uTime; varying vec4 vInfo; varying vec3 vWp; ${GLSL_NOISE} ${SWASH}
    float line(float x, float w, float f){ return (1.-smoothstep(w-f, w+f, abs(x)))*(1.-smoothstep(.5, 1.6, f/w*.5)); }
    // a bundle of old, broken, parallel wheel marks running in direction a
    float marks(vec2 p, float a, float s){
      vec2 d = vec2(sin(a), cos(a)); float l = dot(p, d), u = dot(p, vec2(d.y, -d.x)) + 11.*sin(l*.014 + s) + s*31., fu = fwidth(u);
      float here = smoothstep(.62, .70, vn(vec2(u*.05, l*.011) + s*17.)); if (here <= 0.) return 0.; float id = floor(u/1.55), q = fract(u/1.55) - .5;
      float broken = smoothstep(.36, .50, vn(vec2(l*.055 + id*7.3, id*3.1 + s)));
      return here*broken*line(q*1.55, .028 + .03*h21(vec2(id, s)), fu);
    }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    { // vInfo = (distance inland, signed and plain distance to the trail, sand ripples)
      vec2 P = vWp.xz; float n = vn(P*.5), dry = smoothstep(.5, 1., vWp.y);
      vec3 c = diffuseColor.rgb; c *= .97 + .06*vn(P*.09);
      float w = (P.x*1.2 + P.y*1.5)*1.7 + n*5. + vn(P*.05)*30., fw = fwidth(w), rip = smoothstep(.55, .85, sin(w)*.5+.5);
      c *= 1. - .055*rip*(1.-smoothstep(.5,2.2,fw))*dry*vInfo.w*smoothstep(.35,.6,vn(P*.021));       // patches of wind ripples
      vec3 ink = vec3(.62,.47,.33);
      float m = max(max(marks(P, .62, 1.), marks(P, 2.05, 2.)), marks(P, 1.35, 3.))*dry;
      c *= mix(vec3(1.), ink*1.12, m*.62);
      // the trail: packed, slightly darker sand with ruts worn into it
      float fy = fwidth(vInfo.y), fg = fwidth(P.x*1.3); if (vInfo.z < 7.) {
      float e = vInfo.z + (n-.5)*2.2, hw = 1.-smoothstep(3.4, 5.6, e), y = vInfo.y + (vn(vec2(P.x+P.y, P.x-P.y)*.05)-.5)*1.6;
      c *= mix(vec3(1.), vec3(.90,.84,.76), hw*.75);
      float rut = max(max(line(y-.95, .16, fy), line(y+.95, .16, fy)), max(line(y-2.3, .09, fy), line(y+.35, .07, fy))*.7), wear = smoothstep(.22,.5,vn(P*.12+4.));
      rut = max(rut, max(line(y+2.75, .08, fy), line(y-3.6,.07, fy))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,6.5,vInfo.z))*.6); }
      // grit
      vec2 gp = P*1.3, gi = floor(gp); float gh = h21(gi+3.7); if (gh >= .93 && fg < .14) { float gr = length(fract(gp)-.5-(vec2(h21(gi+1.),h21(gi+2.))-.5)*.6);
      c *= 1. - .30*(1.-smoothstep(.05,.09, gr))*(1.-smoothstep(.05,.14,fg))*dry; }
      if (vInfo.x < 90.) { float lvl = swash((P.x+P.y)*.7, uTime), sea = 1. - smoothstep(60., 90., vInfo.x);
      float damp = (1. - smoothstep(.24, .34, vWp.y + (n-.5)*.10))*sea, soaked = (1. - smoothstep(.02, .09, vWp.y - lvl))*sea;
      c *= mix(vec3(1.), vec3(.76,.69,.63), damp); c = mix(c, c*.72 + vec3(.05,.08,.09), soaked*.8); }
      diffuseColor.rgb = c;
    }`);
};

// Ocean: colour from depth, foam where it is thin, breakers rolling in, sun glitter
const waterMat = new THREE.ShaderMaterial({
  transparent: true, fog: true, depthWrite: false,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { sunDir: { value: SUN.clone() } }]),
  vertexShader: `
    attribute vec2 aInfo; uniform float uTime; varying vec3 vInfo; varying float vDepth; varying vec3 vW;
    #include <fog_pars_vertex>
    ${SWASH}
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.); float d = aInfo.x, s = (w.x+w.z)*.7, sea = smoothstep(5., 45., -d);
      vInfo = vec3(d, s, (w.x-w.z)*.7); float lvl = swash(s, uTime);
      w.y = mix(lvl, 0., sea) + sea*(.30*sin(d*.20 - uTime*1.0 + s*.08) + .20*sin(s*.23 - uTime*.8 + d*.11));
      vDepth = w.y - aInfo.y; vW = w.xyz;
      vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    uniform float uTime; uniform vec3 sunDir; varying vec3 vInfo; varying float vDepth; varying vec3 vW;
    #include <fog_pars_fragment>
    ${GLSL_NOISE}
    void main(){
      float d = vInfo.x, t = uTime; vec2 P = vW.xz;
      float n1 = vn(P*.25 + t*.12), n2 = .62*vn(P*.55 + vec2(t*.2,0.)) + .38*vn(P*1.4 + 9. - t*.2);
      float web = abs(.6*vn(P*.52 + 31. + t*.15) + .4*vn(P*1.15 + 5. - t*.1) - .5);
      vec3 c = mix(vec3(.80,.80,.62), vec3(.64,.78,.62), smoothstep(.05, .8, vDepth));
      c = mix(c, vec3(.43,.68,.60), smoothstep(.7, 2.6, vDepth));
      c = mix(c, vec3(.29,.46,.54), smoothstep(28., 85., -d + (vn(P*.03)-.5)*50.));
      c *= .93 + .14*vn(P*.06 - t*.02);
      vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (N.y < 0.) N = -N;
      c *= 1. + .55*(dot(N, sunDir) - sunDir.y);
      vec3 V = normalize(cameraPosition - vW), H = normalize(V + sunDir);
      c += vec3(1.,.88,.66)*pow(max(dot(N,H),0.), 60.)*.10;
      vec2 gp = P*2.4, gi = floor(gp); float gh = h21(gi);
      vec2 gf = abs(fract(gp) - .5 - (vec2(h21(gi+7.), h21(gi+13.))-.5)*.5);
      float fleck = step(.68, gh)*smoothstep(.2,.7, sin(t*(1.5+gh*3.) + gh*90.))*(1.-smoothstep(.10,.20, gf.x + gf.y*.55));
      c = mix(c, vec3(1.,.99,.93), fleck*smoothstep(.50,.80, vn(P*.065 + t*.04))*smoothstep(3.,14.,-d)*(1.-smoothstep(90.,170.,distance(cameraPosition,vW))));
      c = mix(c, vec3(.74,.88,.90), .30*pow(1.-max(V.y,0.), 4.));
      float edge = 1. - smoothstep(.02, .06 + .11*n1, vDepth), lace = (1. - smoothstep(.015,.055, web))*(1. - smoothstep(.08,.5, vDepth));
      float p = fract(d/21. - t*.085 + (n1-.5)*.10 + .30*sin(vInfo.y*.031)), band = smoothstep(.70, .96, p)*(1. - smoothstep(.96, 1., p));
      float brk = smoothstep(.30,.70, band + (n2-.62)*1.3)*smoothstep(3., 9., -d)*(1.-smoothstep(38., 62., -d));
      float foam = clamp(edge + lace*.7 + brk, 0., 1.);
      c = mix(c, vec3(1.,.985,.94), foam*.93);
      float a = mix(.42, .96, smoothstep(.0, 1.3, vDepth)); a = max(a, foam*.92);
      gl_FragColor = vec4(c, a);
      #include <fog_fragment>
    }`,
});
waterMat.uniforms.uTime = uTime; waterMat.uniforms.uNoise = uNoise;

/* ===== 5. SCENERY =======================================================================
   Each kind of prop is one merged, vertex-coloured geometry drawn with one InstancedMesh.
   Instances live in a tightly packed pool, so only what is nearby is drawn and nothing is
   allocated while you drive.
     max    instances available        t     weight in tonnes at normal size
     r      solid radius (or box)      top   height, for jumping over it
     fly    knocked away in one piece  bits  colours of the pieces it breaks into            */
const M4 = THREE.Matrix4, V3 = THREE.Vector3;
class Builder {                                // collects primitives into one geometry
  constructor() { this.pos = []; this.col = []; this.ipos = []; this.iout = []; this.lo = []; this.ilo = []; this.loose = 0; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], jitter = 0, seed = 1, ink = true, shade = 0 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position, v = new V3(), c = new THREE.Color(color);
    const m = new M4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s)), from = this.pos.length; let lo = 1e9, hi = -1e9; if (shade) { g.computeBoundingBox(); lo = g.boundingBox.min.y; hi = g.boundingBox.max.y; }
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      if (jitter) { const q = k => hash(Math.round(v.x * 97) + k * 31 + seed * 7, Math.round(v.y * 89) * 57 + Math.round(v.z * 83)) - 0.5; const [a1, b1, c1] = [q(1), q(2), q(3)]; v.x += a1 * jitter; v.y += b1 * jitter; v.z += c1 * jitter; }
      const k = shade ? 1 - shade * (1 - (v.y - lo) / (hi - lo || 1)) : 1; v.applyMatrix4(m); this.pos.push(v.x, v.y, v.z); this.col.push(c.r * k, c.g * k, c.b * k); this.lo.push(this.loose);   // shade: darker toward the foot
    }
    if (ink) this.outline(from);
    return this;
  }
  outline(from) {                              // where the ink hull should grow: outward from each corner of this piece
    const P = this.pos, sum = new Map(), A = new V3(), B = new V3(), C = new V3(), key = i => Math.round(P[i] * 500) + ',' + Math.round(P[i + 1] * 500) + ',' + Math.round(P[i + 2] * 500);
    for (let i = from; i < P.length; i += 9) { A.set(P[i], P[i + 1], P[i + 2]); B.set(P[i + 3], P[i + 4], P[i + 5]).sub(A); C.set(P[i + 6], P[i + 7], P[i + 8]).sub(A); B.cross(C).normalize(); for (const j of [i, i + 3, i + 6]) { const k = key(j), s = sum.get(k) || sum.set(k, []).get(k); if (!s.some(q => q.dot(B) > .99)) s.push(B.clone()); } }
    for (const [k, s] of sum) sum.set(k, s.reduce((a, q) => a.add(q), new V3()).normalize()); for (let i = from; i < P.length; i += 3) { const n = sum.get(key(i)); this.ipos.push(P[i], P[i + 1], P[i + 2]); this.iout.push(n.x, n.y, n.z); this.ilo.push(this.loose); }
  }
  hull() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.ipos, 3)); g.setAttribute('aOut', new THREE.Float32BufferAttribute(this.iout, 3)); return g; }
  tri(a, b, c, color, o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); return this.add(g, color, { ink: false, ...o }); }
  // --- carpentry for the sheds ---
  // A wall of old vertical boards from (x0, z0) to (x1, z1). h0, h1: height at each end. holes: [from, to, bottom, top] along the wall
  boards(x0, z0, x1, z1, h0, h1, { y = 0, holes = [], gone = .06, seed = 1, wide = .3, cols = BOARD } = {}) {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / wide), yaw = Math.atan2(-(z1 - z0), x1 - x0), R = rng(seed * 131 + 7), w = len / n;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), h = lerp(h0, h1, t), a = R(), c = cols[Math.floor(R() * cols.length)], tilt = (R() - .5) * .035, off = (R() - .5) * .05; if (a < gone) continue;
      const put = (lo, hi) => { if (hi - lo > .15) this.box(w * (.86 + R() * .1), hi - lo, .06 + R() * .03, c, { p: [x + Math.sin(yaw) * off, y + (lo + hi) / 2, z + Math.cos(yaw) * off], r: [0, yaw, tilt], shade: .28 }); };
      const q = holes.find(o => t * len > o[0] && t * len < o[1]), foot = -.35 + (R() < .15 ? R() * .5 : 0), top = h - (a < gone * 2.5 ? R() * h * .45 : R() * .07); if (q) { put(foot, q[2]); put(q[3], top); } else put(foot, top);
    }
    for (const [a, b, lo, hi] of holes) { const F = '#a5825f', m = (a + b) / 2 / len, px = lerp(x0, x1, m), pz = lerp(z0, z1, m), nx = Math.sin(yaw) * .06, nz = Math.cos(yaw) * .06; for (const v of [lo, hi]) if (v > .2) this.box(b - a + .24, .1, .1, F, { p: [px + nx, y + v, pz + nz], r: [0, yaw, 0] }); for (const u of [a, b]) this.box(.1, hi - lo, .1, F, { p: [lerp(x0, x1, u / len) + nx, y + (lo + hi) / 2, lerp(z0, z1, u / len) + nz], r: [0, yaw, 0] }); }
    return this;
  }
  // A sheet of corrugated iron. Slopes from height ya at z = za to yb at z = zb; some sheets are rusty, bent or gone
  tin(xa, xb, za, ya, zb, yb, { seed = 1, gone = 0, cols = TIN, ink = true } = {}) {
    const R = rng(seed * 77 + 3), n = Math.round((xb - xa) / .155), L = Math.hypot(zb - za, yb - ya), r = Math.atan2(ya - yb, zb - za), sheets = Math.max(1, Math.round((xb - xa) / .95)); const S = Array.from({ length: sheets }, () => ({ c: Math.floor(R() * cols.length), out: (R() - .5) * .35, up: R() < .25 ? R() * .1 : 0, gone: R() < gone, cut: R() < gone * 2 ? .55 + R() * .3 : 1 }));
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, s = S[Math.min(sheets - 1, Math.floor(t * sheets))]; if (s.gone) continue; const l = (L + s.out) * s.cut, k = s.cut < 1 ? (1 - s.cut) / 2 : 0, u = .5 - k; this.box((xb - xa) / n * 1.02, .05, l, cols[s.c][i % 2], { p: [lerp(xa, xb, t), lerp(ya, yb, u) + (i % 2) * .055 + s.up, lerp(za, zb, u)], r: [r, 0, 0], ink: ink && (i % 6 === 0 || i === n - 1) }); }
    return this;
  }
  beam(a, b, w, color, o) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = new THREE.BoxGeometry(w, d.length(), w); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return this.add(g, color, { ...o, p: [m.x, m.y, m.z] }); }
  skull(x, y, z, s, r = [0, 0, 0]) { const B = '#f4ead2'; const g = new Builder(); g.taper(.34, .5, .2, 1.5, 1.2, B, { p: [0, 0, 0] }).box(.1, .1, .06, DARKW, { p: [.14, .1, .11] }).box(.1, .1, .06, DARKW, { p: [-.14, .1, .11] }); for (const k of [1, -1]) g.beam([.22 * k, .2, 0], [.6 * k, .3, 0], .09, B).beam([.6 * k, .3, 0], [.72 * k, .62, .05], .06, B); return this.merge(g, { p: [x, y, z], r, s: [s, s, s] }); }
  merge(o, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) { const m = new M4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s)), v = new V3(), move = (A, B) => { for (let i = 0; i < A.length; i += 3) { v.set(A[i], A[i + 1], A[i + 2]).applyMatrix4(m); B.push(v.x, v.y, v.z); } }; move(o.pos, this.pos); this.col.push(...o.col); this.lo.push(...o.lo); this.ilo.push(...o.ilo); move(o.ipos, this.ipos); for (let i = 0; i < o.iout.length; i += 3) { v.set(o.iout[i], o.iout[i + 1], o.iout[i + 2]).transformDirection(m); this.iout.push(v.x, v.y, v.z); } return this; }
  box(w, h, d, color, o) { return this.add(new THREE.BoxGeometry(w, h, d), color, o); }
  cyl(r1, r2, h, n, color, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), color, o); }
  taper(w, h, d, tx, tz, color, o, shift = 0) {   // box whose top is scaled by tx, tz and slid along z
    const g = new THREE.BoxGeometry(w, h, d), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * tx); a.setZ(i, a.getZ(i) * tz + shift); }
    return this.add(g, color, o);
  }
  gable(w, h, d, color, o) {                      // triangular roof, ridge along z
    const g = new THREE.BufferGeometry(), x = w / 2, z = d / 2, A = [-x, 0, z], B = [x, 0, z], C = [0, h, z], D = [-x, 0, -z], E = [x, 0, -z], F = [0, h, -z];
    g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, C, E, D, F, B, E, F, B, F, C, D, A, C, D, C, F, A, D, E, A, E, B].flat(), 3)); return this.add(g, color, o);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals(); return g;
  }
}
const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const WOOD = '#8a6242', WOOD2 = '#6e4c35', GREY_WOOD = '#a08a72', DARKW = '#2c1f19';
const PLANK = ['#7d5c46', '#8b6850', '#6e5140'], BOARD = ['#7a5641', '#8a6249', '#6b4a38', '#94705a', '#805b44'];
const TIN = [['#d8c0a0', '#bfa382'], ['#cfb28f', '#b3936f'], ['#e0cdb0', '#c6ad8c'], ['#c08a5c', '#9f6b44']], RUSTY = [['#b06a3c', '#8d4f2b'], ['#a55f38', '#7f4628'], ['#c08a5c', '#9f6b44']];
const RUST_ = ['#a5552c', '#8a4526', '#b96a3a', '#6f3a24'], STEEL = '#6b635d', BLACK = '#2b2729', BONEC = '#efe2c6';

const PROPS = {
  // ---- nature ----
  rock: { max: 700, t: 1.3, r: .95, top: 1, bits: ['#b0895f', '#9c7753', '#c39a72'], tint: 1, make: b => b.add(ico(1, 1), '#e8dccb', { s: [1, .72, .9], p: [0, .3, 0], jitter: .32 }) },
  crag: { max: 260, t: 1.8, r: 1.15, top: 1.5, bits: ['#9c7753', '#b0895f'], tint: 1, make: b => b.add(ico(1, 1), '#e2d5c4', { s: [1.1, 1.05, .8], p: [0, .45, 0], jitter: .4, seed: 4 }).add(ico(.55, 1), '#f2e8da', { s: [1, .7, 1], p: [1.15, .15, .3], jitter: .25, seed: 9 }).add(ico(.38, 0), '#e0d2c0', { p: [-.9, .1, .75] }) },
  bush: { max: 900, t: .02, r: .8, top: 1.1, soft: 1, leaf: 1, bits: ['#c39d66', '#a07c4e'], make: b => {        // feathery dry scrub: tufts of thin blades that arch over and droop
    const cs = ['#c8a26b', '#a98253', '#dcbb84', '#8f6b45', '#b98f5c'], R = rng(77);
    for (let k = 0; k < 11; k++) { const ta = R() * TAU, tr = Math.sqrt(R()) * .75, ox = Math.cos(ta) * tr, oz = Math.sin(ta) * tr, th = .75 + R() * .75;
      for (let i = 0; i < 15; i++) { const a = R() * TAU, out = .15 + R() * .75, h = th * (.6 + R() * .5), w = .035 + R() * .03, c = cs[Math.floor(R() * 5)], dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w, m = [ox + dx * out * .45, h, oz + dz * out * .45], e = [ox + dx * out * 1.25, h * (.45 + R() * .4), oz + dz * out * 1.25];
        b.tri([ox - px, -.05, oz - pz], [ox + px, -.05, oz + pz], m, cs[3]).tri([m[0] - px, m[1], m[2] - pz], [m[0] + px, m[1], m[2] + pz], e, c).tri([ox + dx * out * .2 - px * 1.4, h * .5, oz + dz * out * .2 - pz * 1.4], [ox + dx * out * .2 + px * 1.4, h * .5, oz + dz * out * .2 + pz * 1.4], m, c); } } } },
  tumble: { max: 200, t: .015, r: .5, top: 1, fly: 1, leaf: 1, bits: ['#a98253'], make: b => { const R = rng(5), cs = ['#a98253', '#8f6b45', '#c39d66']; for (let i = 0; i < 90; i++) { const p = () => { const a = R() * TAU, u = R() * 2 - 1, s = Math.sqrt(1 - u * u); return new V3(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(.42 + R() * .1); }, A = p(), B = p().lerp(A, .45), w = .022; b.tri([A.x, A.y + .45, A.z], [B.x, B.y + .45, B.z], [B.x + w, B.y + .45 + w, B.z + w], cs[i % 3]); } } },
  deadtree: { max: 260, t: .5, r: .35, top: 5, fly: 1, bits: ['#6b4a38', '#8a6a52'], make: b => { const R = rng(31), grow = (a, d, l, w, k) => { const e = [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l]; b.beam(a, e, w, k ? '#6f5140' : '#5d4334', { ink: w > .05 }); if (w < .045) return; const n = k ? 2 : 3; for (let i = 0; i < n; i++) { const v = new V3(d[0] + (R() - .5) * 1.5, d[1] + (R() - .35) * .9, d[2] + (R() - .5) * 1.5).normalize(); grow(e, [v.x, v.y, v.z], l * (.62 + R() * .2), w * .6, k + 1); } }; grow([0, -.3, 0], [.08, 1, .05], 2, .26, 0); } },
  cactus: { max: 200, t: .35, r: .42, top: 3.3, fly: 1, bits: ['#6d7f52', '#7d8d5e'], make: b => { const g = '#7f8a55', g2 = '#8f9a63'; b.cyl(.27, .32, 3.2, 8, g, { p: [0, 1.6, 0], shade: .3 }).add(ico(.27, 0), g2, { p: [0, 3.2, 0] })
    .cyl(.17, .17, .8, 6, g2, { p: [.5, 1.6, 0], r: [0, 0, Math.PI / 2] }).cyl(.17, .19, 1.1, 6, g2, { p: [.85, 2.1, 0] }).add(ico(.17, 0), g, { p: [.85, 2.65, 0] })
    .cyl(.15, .15, .7, 6, g2, { p: [-.45, 1.15, 0], r: [0, 0, Math.PI / 2] }).cyl(.15, .17, .8, 6, g2, { p: [-.75, 1.5, 0] }).add(ico(.15, 0), g, { p: [-.75, 1.9, 0] }); } },
  driftwood: { max: 140, t: .15, r: .8, top: .6, fly: 1, bits: [GREY_WOOD], make: b => b.cyl(.12, .2, 3, 6, '#b7a388', { p: [0, .12, 0], r: [0, 0, Math.PI / 2 - .05] }).cyl(.05, .1, 1.2, 5, '#a8957b', { p: [.5, .4, .2], r: [.6, 0, .7] }) },
  ribs: { max: 60, t: .6, r: 1.8, top: 2.4, bits: [BONEC, '#d9c8a4'], make: b => { for (let i = 0; i < 6; i++) { const z = -2.2 + i * .85, s = 1 - Math.abs(i - 2.2) * .13; for (const k of [1, -1]) if (i !== 4 || k > 0) b.beam([.15 * k, 2.1 * s, z], [1.15 * s * k, 1.75 * s, z + .1], .15, BONEC).beam([1.15 * s * k, 1.75 * s, z + .1], [1.35 * s * k, .75 * s, z + .15], .13, BONEC).beam([1.35 * s * k, .75 * s, z + .15], [1 * s * k, -.3, z + .2], .1, '#dccba8'); b.box(.32, .28, .5, '#e4d5b2', { p: [0, 2.1 * s, z] }); } b.skull(0, .55, 3.4, 1.9, [.5, 0, .15]); } },
  // ---- fences and poles ----
  post: { max: 1100, t: .05, r: .2, top: 1.6, fly: 1, bits: PLANK, make: b => b.taper(.17, 2.1, .16, .7, .8, '#5d4334', { p: [0, .6, 0], r: [.06, 0, .05], shade: .25 }) },
  pole: { max: 160, t: .45, r: .3, top: 7.4, fly: 1, bits: PLANK, make: b => { b.cyl(.12, .19, 8, 7, '#5f4433', { p: [0, 3.6, 0], shade: .3 }).box(2.6, .17, .17, '#5f4433', { p: [0, 7.1, 0], r: [0, 0, .05] }).beam([.75, 7.05, 0], [0, 6.35, 0], .08, WOOD2).beam([-.75, 7.05, 0], [0, 6.35, 0], .08, WOOD2); for (const x of [-1.1, 0, 1.1]) b.cyl(.06, .08, .22, 6, '#cfd6c8', { p: [x, 7.27 + x * .05, 0] }); } },
  pillar: { max: 24, t: 5000, r: 1.75, top: 9, bits: ['#d8b680', '#bd9460'], make: b => {   // a broken column. Nothing knocks it down
    b.box(4, .7, 4, '#b98f5c', { p: [0, .2, 0] }).cyl(1.75, 1.85, .6, 14, '#d8b680', { p: [0, .8, 0] }); for (let i = 0; i < 4; i++) b.cyl(1.38 - i * .02, 1.42 - i * .02, 1.95, 12, i % 2 ? '#d2ae78' : '#c9a26b', { p: [Math.sin(i * 4) * .07, 2.05 + i * 1.96, Math.cos(i * 4) * .07], r: [0, i * .3, 0], shade: .16 }); b.add(new THREE.IcosahedronGeometry(1.35, 1), '#b98f5c', { p: [.1, 9, 0], s: [1, .45, 1], jitter: .5 });
    b.cyl(1.5, 1.5, .5, 12, '#a33a26', { p: [0, 3, 0], ink: false }); for (let i = 0; i < 3; i++) b.add(new THREE.IcosahedronGeometry(.55, 0), '#c9a26b', { p: [Math.sin(i * 2.3) * 2.3, .2, Math.cos(i * 2.3) * 2.3], jitter: .3, seed: i }); } },
  spikes: { max: 160, t: .2, r: .9, top: 1.4, bits: [...PLANK, ...RUST_], make: b => { b.beam([-1.5, .55, 0], [1.5, .6, 0], .16, '#6b4a38'); for (let i = 0; i < 5; i++) { const x = -1.2 + i * .6; b.beam([x, -.1, -.6], [x + .1, 1.35, .65], .1, '#7a5641').beam([x + .1, -.1, .6], [x, 1.3, -.6], .1, '#8a6249').add(new THREE.ConeGeometry(.09, .4, 5), STEEL, { p: [x + .11, 1.5, .78], r: [.7, 0, 0] }); } } },
  flag: { max: 170, t: .06, r: .2, top: 4.5, fly: 1, bits: ['#a33a24', '#5d4334'], make: b => { b.cyl(.04, .07, 5, 6, '#5d4334', { p: [0, 2.3, 0] }); for (let i = 0; i < 6; i++) { const a = i / 6, w = .3, y = 4.4 - a * .25 + Math.sin(i * 1.7) * .06, h = 1.05 - a * .55; b.box(w, h, .035, i % 2 ? '#a33a24' : '#b8452b', { p: [.18 + i * w, y, Math.sin(i * 1.3) * .13], r: [0, Math.sin(i * 1.9) * .4, 0], ink: false }); } b.skull(0, 4.95, 0, .55); } },
  // ---- junk ----
  barrel: { max: 420, t: .1, r: .42, top: 1, fly: 1, bits: RUST_, tint: 1, make: b => { b.cyl(.38, .38, 1.1, 11, '#f0dccb', { p: [0, .5, 0], shade: .25 }).cyl(.34, .34, .02, 11, '#5a4238', { p: [0, 1.06, 0], ink: false }); for (const y of [.02, .36, .7, 1.03]) b.cyl(.41, .41, .05, 11, '#d5b9a4', { p: [0, y, 0], ink: false }); b.cyl(.06, .06, .05, 6, BLACK, { p: [.18, 1.08, 0] }); } },
  crate: { max: 260, t: .14, r: .75, top: 1, bits: ['#b08455', WOOD, '#a57a4c'], make: b => { b.box(1.08, 1.08, 1.08, DARKW, { p: [0, .55, 0] }); for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const u = -.42 + i * .28, c = BOARD[(i + (s > 0 ? 2 : 0)) % 5]; b.box(1.2, .25, .07, c, { p: [0, .13 + i * .28, s * .57] }).box(.07, .25, 1.12, c, { p: [s * .57, .13 + i * .28, 0] }); if (s > 0) b.box(.25, .06, 1.2, c, { p: [u, 1.12, 0] }); } b.beam([-.5, .1, .63], [.5, 1, .63], .1, '#a5825f').beam([-.5, .1, -.63], [.5, 1, -.63], .1, '#a5825f'); } },
  tyres: { max: 520, t: .16, r: .6, top: 1.1, fly: 1, bits: ['#38343a'], make: b => { for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.42, .17, 6, 12), i === 1 ? '#4a4446' : '#353135', { p: [i * .07, .16 + i * .32, i === 2 ? .06 : 0], r: [Math.PI / 2 + (i - 1) * .05, 0, 0] }); } },
  scrap: { max: 220, t: .8, r: 1.3, top: 1.3, bits: [...RUST_, STEEL], make: b => { const R = rng(12); b.add(ico(1.35, 1), '#7a5236', { p: [0, -.25, 0], s: [1.1, .7, 1], jitter: .4 }); for (let i = 0; i < 26; i++) { const a = R() * TAU, r = R() * 1.3, y = .75 - r * .5 + R() * .2, c = R() < .3 ? STEEL : RUST_[i % 4], o = { p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [R() * 3, R() * 3, R() * 3] }; i % 4 === 0 ? b.cyl(.05, .05, 1.4 + R(), 5, c, o) : i % 4 === 1 ? b.box(.9 + R() * .5, .05, .6, c, o) : i % 4 === 2 ? b.add(new THREE.TorusGeometry(.34, .13, 5, 9), BLACK, o) : b.box(.4, .3, .35, c, o); } } },
  sheet: { max: 200, t: .06, r: .6, top: .9, fly: 1, bits: RUST_, make: b => { const g = new Builder(); g.tin(-.9, .9, -.8, 0, .8, 0, { seed: 9, cols: RUSTY }); b.merge(g, { p: [0, .35, 0], r: [.5, .3, .12] }); } },
  sign: { max: 90, t: .08, r: .25, top: 2.2, fly: 1, bits: PLANK, make: b => b.cyl(.06, .09, 2.8, 5, WOOD2, { p: [0, 1, 0], r: [.04, 0, .05] }).box(1.6, .42, .08, '#c9a578', { p: [.15, 1.95, 0], r: [0, 0, .09] }).box(1.25, .34, .08, '#a5825f', { p: [-.15, 1.42, .02], r: [0, 0, -.12] }).box(.9, .07, .1, '#8e2f1e', { p: [.1, 1.98, .02], r: [0, 0, .09], ink: false }).box(.7, .07, .1, '#8e2f1e', { p: [-.15, 1.43, .04], r: [0, 0, -.12], ink: false }) },
  boat: { max: 60, t: .5, r: 1.6, top: 1, fly: 1, bits: ['#b7a388', '#7a5641'], make: b => { for (let i = 0; i < 4; i++) for (const k of [1, -1]) b.beam([k * (.45 + i * .13), .1 + i * .2, -1.7], [k * (.5 + i * .16), .1 + i * .2, .5], .19, BOARD[i], {}).beam([k * (.5 + i * .16), .1 + i * .2, .5], [k * .06, .25 + i * .22, 2.2], .18, BOARD[i + 1]); b.box(1.1, .1, 3.2, DARKW, { p: [0, .12, -.2] }).box(1.8, .08, .3, WOOD, { p: [0, .72, -.6] }).box(1.1, .85, .12, BOARD[1], { p: [0, .4, -1.72] }); } },
  // ---- wrecks ----
  wreck: { max: 240, t: 1.1, box: [1, 2.1], top: 1.4, fly: 1, bits: [...RUST_, BLACK], tint: 1, make: b => { b.taper(1.8, .55, 4.2, .96, .98, '#ffffff', { p: [0, .5, 0], shade: .4 }).box(1.5, .1, 1.9, DARKW, { p: [0, .8, -.15], ink: false }).box(1.5, .5, .9, DARKW, { p: [0, .62, 1.42] }).box(.7, .38, .7, STEEL, { p: [.05, .72, 1.4] }).box(1.62, .06, 1.15, '#f0d8c8', { p: [.12, 1.12, 1.62], r: [-.5, .06, .04] }).box(1.35, .07, 1.45, '#ffffff', { p: [0, 1.42, -.2], r: [.03, 0, .02] });
    for (const x of [.72, -.72]) b.beam([x * 1.1, .75, .85], [x * .88, 1.4, .45], .09, '#e8c8b4').beam([x * 1.1, .75, -1.25], [x * .88, 1.4, -.85], .1, '#e8c8b4').beam([x * 1.12, .75, -.2], [x * .9, 1.4, -.2], .08, '#e8c8b4'); b.box(1.9, .16, .14, '#c9a08a', { p: [0, .45, 2.12], r: [0, 0, .06] }).box(1.85, .16, .14, '#c9a08a', { p: [0, .5, -2.12] }).box(.5, .5, .5, '#7a5a48', { p: [.4, .95, -.6] });
    for (const [x, z] of [[.86, 1.3], [-.86, -1.3]]) b.cyl(.3, .3, .2, 10, '#4a3a34', { p: [x, .25, z], r: [0, 0, Math.PI / 2] }); b.add(new THREE.TorusGeometry(.33, .13, 6, 11), BLACK, { p: [-.98, .12, 1.5], r: [Math.PI / 2 - .2, 0, 0] }); } },
  bus: { max: 40, t: 5, box: [1.35, 4.9], top: 3, bits: [...RUST_, '#c9953a', DARKW], tint: 1, make: b => { b.box(2.4, .95, 9.4, '#ffffff', { p: [0, .75, 0], shade: .4 }).box(2.2, 1, 9.1, DARKW, { p: [0, 1.6, 0], ink: false }).taper(2.45, .32, 9.4, .82, .98, '#ffffff', { p: [0, 2.35, 0] }); for (let i = 0; i < 9; i++) for (const x of [1.18, -1.18]) if (i !== 5) b.box(.09, 1.05, .16, '#f0dcc8', { p: [x, 1.7, -4.5 + i * 1.12] }); for (let i = 0; i < 4; i++) b.box(.08, .75, .95, RUST_[i], { p: [i % 2 ? 1.22 : -1.22, 1.68, -3.3 + i * 2.2], r: [.06 * (i - 1), 0, 0] }); b.box(1.9, .6, .8, '#e8cdb8', { p: [0, .75, 4.95] }).box(2.3, .16, .2, STEEL, { p: [0, .4, 5.35], r: [0, 0, .07] }); for (const z of [-3, 3]) for (const x of [1.1, -1.1]) if (x > 0 || z > 0) b.cyl(.48, .48, .3, 12, BLACK, { p: [x, .25, z], r: [0, 0, Math.PI / 2 + .1] }); b.box(1.5, .5, 1.6, '#8a6249', { p: [.1, 2.75, -1.5] }).cyl(.3, .3, 1.3, 9, '#a5552c', { p: [-.3, 2.8, 1], r: [Math.PI / 2, 0, .2] }); } },
  tanker: { max: 30, t: 7, box: [1.5, 4], top: 3.2, bits: [...RUST_, STEEL], make: b => { b.cyl(1.4, 1.4, 7.4, 14, '#b06a3c', { p: [0, 1.7, 0], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 6; i++) b.cyl(1.45, 1.45, .12, 14, i % 2 ? '#8a4526' : '#96603c', { p: [0, 1.7, -3.5 + i * 1.4], r: [Math.PI / 2, 0, 0], ink: false }); b.cyl(.4, .45, .4, 10, '#8a4526', { p: [0, 3.15, .5] }).box(.8, .12, 6.6, '#7f4628', { p: [0, 3.05, 0] }).box(1.8, .3, 7.4, '#4a3a34', { p: [0, .35, 0] }); for (const z of [-2.6, -1.6]) for (const x of [1.1, -1.1]) b.cyl(.48, .48, .34, 12, BLACK, { p: [x, .3, z], r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 6; i++) b.box(.07, .07, .6, STEEL, { p: [1.42, .8 + i * .4, 3], ink: false }); } },
  container: { max: 90, t: 9, box: [1.3, 4.5], top: 2.7, bits: [...RUST_, '#7f8a86'], tint: 1, make: b => {   // a rusty cargo box
    b.box(2.5, 2.5, 9, '#ffffff', { p: [0, 1.3, 0], shade: .35 }); for (let i = 0; i < 17; i++) for (const e of [1, -1]) b.box(.09, 2.2, .24, '#d9d2ca', { p: [e * 1.28, 1.3, -4.2 + i * .525], ink: false }); for (const z of [4.53, -4.53]) b.box(2.2, 2.2, .06, '#c9bdb2', { p: [0, 1.3, z], ink: false }).box(.07, 2.2, .1, '#4a3a34', { p: [0, 1.3, z * 1.005], ink: false }); for (const x of [1.2, -1.2]) for (const y of [.1, 2.5]) b.box(.2, .2, 9.1, '#8a7466', { p: [x, y, 0], ink: false }); for (let i = 0; i < 8; i++) b.box(2.3, .05, .2, '#e2dbd2', { p: [0, 2.57, -3.9 + i * 1.1], ink: false }); b.box(1.1, .03, 1.7, '#9a6a4c', { p: [.4, 2.62, 1.4], r: [0, .4, 0], ink: false }); } },
  planks: { max: 90, t: .05, box: [1.8, .16], top: 2.7, bits: [...PLANK, '#d9b98a'], make: b => {   // a loose board wall that bursts when a car hits it
    b.boards(-1.8, 0, 1.8, 0, 2.7, 2.5, { seed: 91, gone: .04 }).beam([-1.8, .7, .14], [1.8, .8, .14], .12, '#6b4a38').beam([-1.8, 2, .14], [1.8, 1.9, .14], .12, '#6b4a38'); for (let i = 0; i < 4; i++) b.box(.42, .42, .05, i % 2 ? '#ecdcb8' : '#c43a22', { p: [-1.2 + i * .8, 1.38, .22], r: [0, 0, Math.PI / 4], ink: false }); } },
  // ---- buildings ----
  tank: { max: 60, t: 3, r: 1.7, top: 9.5, bits: PLANK, make: b => { for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) b.beam([x * 1.15, -.4, z * 1.15], [x, 6.1, z], .24, '#5f4433'); for (let i = 0; i < 2; i++) for (const s of [1, -1]) { const y = .6 + i * 2.7; b.beam([-1.35, y, 1.35 * s], [1.3, y + 2.5, 1.3 * s], .1, WOOD2).beam([1.35 * s, y, 1.35], [1.3 * s, y + 2.5, -1.3], .1, WOOD2); } for (let i = 0; i < 9; i++) b.box(.36, .1, 3.4, BOARD[i % 5], { p: [-1.52 + i * .38, 6.15, 0] });
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; b.box(.5, 2.6 + (i % 3) * .06, .1, BOARD[(i * 2) % 5], { p: [Math.sin(a) * 1.5, 7.5, Math.cos(a) * 1.5], r: [0, a, 0], shade: .2 }); } for (const y of [6.7, 7.5, 8.3]) b.cyl(1.6, 1.6, .08, 18, '#6f3a24', { p: [0, y, 0], ink: false }); b.add(new THREE.ConeGeometry(1.85, 1, 10), '#b3936f', { p: [0, 9.35, 0] }); for (let i = 0; i < 12; i++) b.box(.5, .06, .06, WOOD, { p: [0, .3 + i * .5, 1.45 - i * .012], ink: false }); b.beam([.27, 0, 1.47], [.27, 6.1, 1.32], .06, WOOD).beam([-.27, 0, 1.47], [-.27, 6.1, 1.32], .06, WOOD); } },
  windpump: { max: 50, t: .9, r: 1, top: 9, fly: 1, bits: [STEEL, ...RUST_], make: b => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam([x, -.3, z], [x * .14, 8, z * .14], .12, '#7a5641'); for (let i = 0; i < 4; i++) { const y = i * 1.9, a = 1 - y / 9.2, c = 1 - (y + 1.9) / 9.2; for (const s of [1, -1]) b.beam([-a, y, a * s], [c, y + 1.9, c * s], .06, WOOD2).beam([a * s, y, a], [c * s, y + 1.9, -c], .06, WOOD2); } b.cyl(.16, .16, .8, 8, STEEL, { p: [0, 8.2, .2], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) if (i !== 3 && i !== 8) { const a = i / 12 * TAU; b.taper(.24, 1.45, .04, 2, 1, i % 3 ? '#c9b496' : '#a5552c', { p: [Math.sin(a) * 1.02, 8.2 + Math.cos(a) * 1.02, .62], r: [0, .35, -a] }); } b.box(.05, .1, 1.7, STEEL, { p: [0, 8.2, -1] }).box(.05, .9, 1.1, '#b06a3c', { p: [0, 8.25, -2.1] }); } },
  watch: { max: 50, t: 2.2, r: 1.6, top: 6.8, bits: [...PLANK, '#b06a3c'], make: b => { for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) b.beam([x * 1.2, -.4, z * 1.2], [x, 6.4, z], .2, '#5f4433'); b.beam([-1.5, .4, 1.5], [1.4, 3.6, 1.4], .1, WOOD2).beam([1.5, .4, -1.5], [-1.4, 3.6, -1.4], .1, WOOD2).beam([1.5, .4, 1.5], [1.4, 3.6, -1.4], .1, WOOD2); for (let i = 0; i < 9; i++) b.box(.33, .1, 3.2, BOARD[i % 5], { p: [-1.42 + i * .355, 3.9, 0] }); b.boards(-1.4, 1.4, 1.4, 1.4, 1.1, 1.1, { y: 4.1, seed: 3 }).boards(-1.4, -1.4, 1.4, -1.4, 1.1, 1, { y: 4.1, seed: 4 }).boards(1.4, 1.4, 1.4, -1.4, 1, 1.1, { y: 4.1, seed: 5 }).tin(-1.9, 1.9, -1.9, 6.3, 1.9, 6.9, { seed: 3, cols: RUSTY }).skull(0, 4.9, 1.55, 1.1); for (let i = 0; i < 8; i++) b.box(.07, .06, .6, WOOD, { p: [-1.62 + i * .03, .3 + i * .5, 0], ink: false }); } },
  // The shed from the reference picture: lean-to roof of corrugated iron, board walls, broken porch
  shed: { max: 170, t: 2.6, box: [2.9, 2.6], top: 3.7, bits: [...PLANK, '#cdb594', '#94705a'], make: b => shedOn(b, 5.4, 4.8, 3.7, 2.55, 11, 0) },
  shedB: { max: 170, t: 3.4, box: [2.4, 3.7], top: 3.5, bits: [...PLANK, '#b06a3c', '#94705a'], make: b => shedOn(b, 4.4, 7, 3.3, 2.4, 23, 1) },
  barn: { max: 90, t: 5.5, box: [3.4, 4.3], top: 6, bits: [...PLANK, '#cdb594', '#6b4a38'], make: b => {       // a gabled barn with half its roof gone
    b.box(6.2, 3, 7.8, DARKW, { p: [0, 1.3, 0], ink: false }); const D = [[2.3, 4.3, 0, 2.6]];
    b.boards(-3.3, 4.1, 3.3, 4.1, 3.2, 3.2, { seed: 41, holes: D, gone: .05 }).boards(3.3, -4.1, -3.3, -4.1, 3.2, 3.2, { seed: 42, gone: .12 }).boards(3.3, 4.1, 3.3, -4.1, 3.2, 3.2, { seed: 43, holes: [[2, 3.1, 1.2, 2.2], [5.2, 6.3, 1.2, 2.2]] }).boards(-3.3, -4.1, -3.3, 4.1, 3.2, 3.2, { seed: 44, gone: .14 });
    for (const z of [4.1, -4.1]) for (let i = 0; i < 20; i++) { const x = -3.1 + i * .33, h = 2.2 * (1 - Math.abs(x) / 3.5); if (h > .15 && (i * 7) % 11 !== 3) b.box(.29, h, .07, BOARD[(i * 3) % 5], { p: [x, 3.15 + h / 2, z] }); }
    for (let i = 0; i < 8; i++) { const z = -4 + i * 1.14; for (const s of [1, -1]) b.beam([3.6 * s, 3, z], [0, 5.5, z], .12, '#6b4a38'); } b.beam([0, 5.5, -4.3], [0, 5.5, 4.3], .16, '#6b4a38');
    const roof = (s, seed, gone) => { const g = new Builder(); g.tin(-4.4, 4.4, 0, 2.62, 3.75, 0, { seed, gone, cols: s > 0 ? TIN : RUSTY }); b.merge(g, { p: [0, 3.0, 0], r: [0, s * Math.PI / 2, 0] }); }; roof(1, 5, .12); roof(-1, 8, .34);
    b.box(1, 2.5, .09, '#94705a', { p: [-1.7, 1.2, 4.6], r: [0, -.7, .04] }).beam([-1.2, 3.9, 4.2], [-1.2, 3.9, 5.2], .12, WOOD2).skull(0, 3.7, 4.3, 1.3); } },
  ruin: { max: 90, t: 1.6, box: [2.6, 2.6], top: 2.6, bits: PLANK, make: b => {                            // a shed that has already half fallen down
    b.boards(-2.5, 2.4, 2.5, 2.4, 2.9, 1.5, { seed: 61, gone: .22, holes: [[2.8, 3.8, .9, 1.7]] }).boards(-2.5, -2.4, -2.5, 2.4, 1.2, 2.9, { seed: 62, gone: .25 }).boards(2.5, -2.4, -2.5, -2.4, .9, 1.4, { seed: 63, gone: .35 });
    for (const [x, z, h] of [[-2.5, 2.4, 3.3], [2.5, 2.4, 2.4], [-2.5, -2.4, 2.7], [2.5, -2.4, 1.6]]) b.beam([x, -.3, z], [x * 1.04, h, z], .18, '#5f4433'); b.beam([-2.5, 3.1, 2.4], [1.6, .2, -1.6], .16, '#6b4a38').beam([-2.6, 2.5, -2.4], [2.2, .2, 1.2], .14, '#6b4a38');
    const g = new Builder(); g.tin(-2, 2, -1.8, 0, 1.8, 0, { seed: 66, gone: .2, cols: RUSTY }); b.merge(g, { p: [.6, .95, -.3], r: [.34, .25, -.38] }); const R = rng(9); for (let i = 0; i < 14; i++) b.box(.26, .07, 1.2 + R() * 1.4, BOARD[i % 5], { p: [(R() - .3) * 5.4, .06 + R() * .12, (R() - .5) * 6], r: [R() * .15, R() * 3, R() * .15] }); } },
  outhouse: { max: 90, t: .5, box: [.8, .8], top: 2.6, fly: 1, bits: PLANK, make: b => { b.box(1.2, 2, 1.2, DARKW, { p: [0, 1, 0], ink: false }).boards(-.7, .7, .7, .7, 2.5, 2.5, { seed: 71, holes: [[.35, 1.05, .15, 1.95]] }).boards(.7, .7, .7, -.7, 2.5, 2.1, { seed: 72 }).boards(-.7, -.7, -.7, .7, 2.1, 2.5, { seed: 73 }).boards(.7, -.7, -.7, -.7, 2.1, 2.1, { seed: 74 }).tin(-.95, .95, -.95, 2.15, 1, 2.65, { seed: 7 }).box(.68, 1.85, .07, '#94705a', { p: [.52, 1.05, .98], r: [0, 1.1, .03] }); } },
  // ---- ramps, knocked together from planks and sheet iron ----
  kick: { max: 90, t: 1e9, make: b => { const f = t => Math.pow(t, 1.5), n = 9; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, ya = f(a), yc = f(c), q = (x, t, y) => [x, y, t - .5], quad = (A, B, C, D, col) => b.tri(A, B, C, col).tri(A, C, D, col); for (let k = 0; k < 5; k++) { const x0 = -.5 + k * .2, x1 = x0 + .192, edge = k === 0 || k === 4; quad(q(x0, a, ya), q(x0, c, yc), q(x1, c, yc), q(x1, a, ya), edge ? (i % 2 ? '#e8b23c' : '#3a2f2a') : (i + k) % 3 ? '#a87a55' : '#8f6347'); } quad(q(-.5, a, ya - .012), q(-.5, c, yc - .012), q(.5, c, yc - .012), q(.5, a, ya - .012), '#3a2a20');
      quad(q(.5, a, -.6), q(.5, a, ya), q(.5, c, yc), q(.5, c, -.6), i % 2 ? '#7a5641' : '#6b4a38'); quad(q(-.5, c, -.6), q(-.5, c, yc), q(-.5, a, ya), q(-.5, a, -.6), i % 2 ? '#7a5641' : '#6b4a38'); } for (let k = 0; k < 6; k++) { const x0 = -.5 + k / 6, x1 = x0 + 1 / 6; b.tri([x0, -.6, .5], [x1, -.6, .5], [x1, 1, .5], k % 2 ? '#8a4526' : '#a5552c').tri([x0, -.6, .5], [x1, 1, .5], [x0, 1, .5], k % 2 ? '#8a4526' : '#a5552c'); } } },
  hump: { max: 30, t: 1e9, make: b => { const n = 16, f = t => smooth(0, .36, t) * (1 - smooth(.64, 1, t)); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, q = (x, t, y) => [x, y, t - .5], quad = (A, B, C, D, col) => b.tri(A, B, C, col).tri(A, C, D, col); for (let k = 0; k < 6; k++) { const x0 = -.5 + k / 6, x1 = x0 + 1 / 6; quad(q(x0, a, f(a)), q(x0, c, f(c)), q(x1, c, f(c)), q(x1, a, f(a)), k === 0 || k === 5 ? (i % 2 ? '#e8b23c' : '#3a2f2a') : (i + k) % 3 ? '#b06a3c' : '#96583a'); } quad(q(.5, a, -.4), q(.5, a, f(a)), q(.5, c, f(c)), q(.5, c, -.4), '#7a5641'); quad(q(-.5, c, -.4), q(-.5, c, f(c)), q(-.5, a, f(a)), q(-.5, a, -.4), '#7a5641'); } } },
};
function shedOn(b, w, d, hi, lo, seed, kind) {   // w along x, d along z; the roof falls from hi (front, +z) to lo (back)
  const x = w / 2, z = d / 2, H = t => lerp(lo, hi, t);
  b.taper(w - .3, lo - .1, d - .3, 1, 1, DARKW, { p: [0, lo / 2 - .1, 0], ink: false });
  b.boards(-x, z, x, z, hi, hi, { seed, holes: kind ? [[.6, 2.6, 0, 2.3]] : [[.5, 1.6, 0, 2.1], [2.9, 4.2, 1.1, 2.1]] }).boards(x, -z, -x, -z, lo, lo, { seed: seed + 1, gone: .1 }).boards(x, z, x, -z, hi, lo, { seed: seed + 2, gone: .08, holes: [[d * .45, d * .45 + 1.1, 1, 1.9]] }).boards(-x, -z, -x, z, lo, hi, { seed: seed + 3, gone: .1, holes: kind ? [[1, 2, 1, 1.8]] : [] });
  for (const [px, pz, h] of [[-x, z, hi], [x, z, hi], [-x, -z, lo], [x, -z, lo]]) b.beam([px * 1.01, -.4, pz * 1.01], [px * 1.01, h + .05, pz * 1.01], .17, '#5f4433');
  const g = .35, sl = (hi - lo) / d; b.tin(-x - g, x + g, -z - g, lo + .16 - sl * g, z + .55, hi + .16 + sl * .55, { seed: seed + 4, gone: kind ? .1 : .03, cols: kind ? RUSTY : TIN });
  for (const k of [-1, 1]) b.beam([k * (x + g), lo + .06 - sl * g, -z - g], [k * (x + g), hi + .06 + sl * .55, z + .55], .13, '#6b4a38');
  const R = rng(seed);                                                                                       // the porch, with boards missing and sprung
  for (let i = 0; i < 9; i++) if (R() > .2) b.box(.3, .07, 1.7 + R() * .5, BOARD[i % 5], { p: [-x + .4 + i * .37, .22 + R() * .05, z + 1], r: [(R() - .5) * .12, (R() - .5) * .14, (R() - .5) * .1] });
  b.beam([-x + .2, .12, z + 1.7], [-x + 3.5, .1, z + 1.75], .14, '#5f4433').beam([-x + .25, -.3, z + 1.75], [-x + .2, 1.9, z + 1.75], .13, '#5f4433').beam([-x + 3.4, -.3, z + 1.7], [-x + 3.55, 1.2, z + 1.8], .13, '#5f4433').box(1, 2, .08, '#94705a', { p: [-x + .75, 1.05, z + .5], r: [0, -.95, .05] });
  b.skull(kind ? 1.2 : .1, 2.75, z + .13, 1).beam([x + .1, 0, -z * .2], [x + .7, 0.1, z * .8], .09, WOOD).box(.9, 1.3, .06, '#b06a3c', { p: [x + .16, .7, -z * .55], r: [0, Math.PI / 2, .12] });
  if (kind) b.cyl(.13, .13, 1.6, 7, STEEL, { p: [x * .5, hi - .1, -z * .4] }).add(new THREE.ConeGeometry(.26, .22, 7), RUST_[0], { p: [x * .5, hi + .75, -z * .4] }); else b.box(1.4, .1, .5, '#a5825f', { p: [.85, 1.02, z + .25] });
}

// Old wood and rusty iron: streaks and blotches drawn in each object's own space, plus stepped light
const grime = m => { m.onBeforeCompile = sh => { sh.uniforms.uNoise = uNoise;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')).replace('#include <common>', `#include <common>
    varying vec3 vOb; ${GLSL_NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float far = smoothstep(.02, .12, fwidth(vOb.y)), g = vn(vec2(dot(vOb.xz, vec2(9.,11.)), vOb.y*.9)), k = vn(vec2(dot(vOb.xz, vec2(1.1,-.9)), vOb.y*1.3)+7.);
      diffuseColor.rgb *= mix(.90 + .16*g - .16*smoothstep(.70,.76,g), .97, far); diffuseColor.rgb *= 1. - .13*smoothstep(.60,.64,k); }`);
}; return m; };
const propMat = grime(new THREE.MeshToonMaterial({ vertexColors: true })), leafMat = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide }); leafMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')); };
/* INK: outlines are a second copy of each model, pushed outward and drawn inside out, so only its rim shows */
const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { width: { value: CONFIG.effects.ink } }]),
  vertexShader: `attribute vec3 aOut; uniform float width;
    #include <fog_pars_vertex>
    void main(){ mat4 m = modelViewMatrix;
      #ifdef USE_INSTANCING
        m = m*instanceMatrix;
      #endif
      vec4 mvPosition = m*vec4(position, 1.); mvPosition.xyz += normalize(mat3(m)*aOut)*clamp(-mvPosition.z*.0018, .016, .12)*width; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    #include <fog_pars_fragment>
    void main(){ gl_FragColor = vec4(.16,.10,.08, 1.);
      #include <fog_fragment>
    }`,
});
const WHITE = new THREE.Color(1, 1, 1), tmpC = new THREE.Color();
for (const [name, p] of Object.entries(PROPS)) {
  const b = new Builder(); p.make(b); p.name = name; p.items = [];
  p.mesh = new THREE.InstancedMesh(b.build(), p.leaf ? leafMat : propMat, p.max); p.mesh.count = 0; p.mesh.castShadow = p.mesh.receiveShadow = true; p.mesh.frustumCulled = false;
  if (p.tint) for (let i = 0; i < p.max; i++) p.mesh.setColorAt(i, WHITE);
  scene.add(p.mesh); if (b.ipos.length) { p.ink = new THREE.InstancedMesh(b.hull(), inkMat, 1); p.ink.instanceMatrix = p.mesh.instanceMatrix; p.ink.count = 0; p.ink.frustumCulled = false; scene.add(p.ink); }
}
function addItem(type, matrix, tint) {         // returns a handle; its slot can move as others are removed
  const p = PROPS[type], i = p.items.length; if (i >= p.max) return null;
  const it = { p, i, tint }; p.items.push(it); p.mesh.setMatrixAt(i, matrix); if (p.tint) { p.mesh.setColorAt(i, tint || WHITE); p.mesh.instanceColor.needsUpdate = true; }
  p.mesh.instanceMatrix.needsUpdate = true; showItem(it, true); return it;
}
const swapM = new Float32Array(16);
function swapItems(p, a, b) {                  // trade places in the pool
  if (a === b) return; const A = p.mesh.instanceMatrix.array, x = p.items[a], y = p.items[b]; swapM.set(A.subarray(a * 16, a * 16 + 16)); A.copyWithin(a * 16, b * 16, b * 16 + 16); A.set(swapM, b * 16); p.items[a] = y; p.items[b] = x; y.i = a; x.i = b; p.mesh.instanceMatrix.needsUpdate = true;
  if (p.tint) { const C = p.mesh.instanceColor.array; for (let k = 0; k < 3; k++) { const t = C[a * 3 + k]; C[a * 3 + k] = C[b * 3 + k]; C[b * 3 + k] = t; } p.mesh.instanceColor.needsUpdate = true; }
}
function showItem(it, on) { const p = it.p, n = p.mesh.count; if (on === it.i < n) return; swapItems(p, it.i, on ? n : n - 1); p.mesh.count = on ? n + 1 : n - 1; if (p.ink) p.ink.count = p.mesh.count; }
let cullAt = 0; const cullAll = () => { cullAt = 0; };
function cullItems() {                         // a few times a second, with a wide margin so nothing pops in at the edge and shadows from outside still fall into view
  if (--cullAt > 0) return; cullAt = 4; camera.updateMatrixWorld(); const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / l, fz = -e[10] / l, q = camera.position, half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.max(camera.aspect, 1)), wide = Math.tan(Math.min(1.4, half * (1 + Math.min(.5, Math.abs(e[9]) * .6)) + (camera.view?.enabled ? .3 : 0) + .2));
  for (const k in PROPS) {
    const p = PROPS[k], A = p.mesh.instanceMatrix.array, seen = i => { if (p.items[i].flying) return true; const x = A[i * 16 + 12] - q.x, z = A[i * 16 + 14] - q.z, f = x * fx + z * fz; return f > -40 && Math.abs(x * fz - z * fx) < (f + 40) * wide + 34; };
    let i = 0, j = p.items.length - 1; for (;;) { while (i <= j && seen(i)) i++; while (j > i && !seen(j)) j--; if (i >= j) break; swapItems(p, i++, j--); } p.mesh.count = i; if (p.ink) p.ink.count = i;
  }
}
function removeItem(it) {
  showItem(it, false); const p = it.p, last = p.items.pop(); if (last !== it) { p.items[it.i] = last; const A = p.mesh.instanceMatrix.array; A.copyWithin(it.i * 16, last.i * 16, last.i * 16 + 16); if (p.tint) { const C = p.mesh.instanceColor.array; C.copyWithin(it.i * 3, last.i * 3, last.i * 3 + 3); p.mesh.instanceColor.needsUpdate = true; } last.i = it.i; }
  p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;
}

/* ===== 6. CHUNKS ========================================================================
   A disc of chunks follows the truck. Buffers are reused as chunks move from one side to the
   other. Big things (sheds, wrecks) appear at full range, small things only nearby.        */
const buf = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k);
const gridIx = []; for (let r = 0; r < CELLS; r++) for (let c = 0; c < CELLS; c++) { const a = r * NV + c, b = a + NV; gridIx.push(a, b, a + 1, a + 1, b, b + 1); }
const gridIndex = new THREE.BufferAttribute(new Uint16Array(gridIx), 1);
const wireMat = new THREE.LineBasicMaterial({ color: '#4a3a35' });
const WIRE_MAX = 620, DETAIL = 2;               // wire segments per chunk; chunks around the truck with small props
const SAND = Object.fromEntries(Object.entries({ beach: '#ecc98e', bed: '#d6bd86' }).map(([k, v]) => [k, new THREE.Color(v)]));
const RESPAWN = () => CONFIG.breakables.respawnSeconds * 1000;
const broken = new Map();                      // id -> time it was smashed

function makeSlot() {
  const g = new THREE.BufferGeometry(); g.setIndex(gridIndex);
  for (const [n, k] of [['position', 3], ['color', 3], ['normal', 3], ['aInfo', 4]]) g.setAttribute(n, buf(NV * NV, k));
  const w = new THREE.BufferGeometry(); w.setIndex(gridIndex); w.setAttribute('position', g.attributes.position.clone()); w.setAttribute('aInfo', buf(NV * NV, 2));
  const P = g.attributes.position, Q = w.attributes.position; for (let r = 0, i = 0; r < NV; r++) for (let c = 0; c < NV; c++, i++) { P.setXYZ(i, c * DC, 0, r * DC); Q.setXYZ(i, c * DC, 0, r * DC); }
  w.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 62); g.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 90);
  const l = new THREE.BufferGeometry(); l.setAttribute('position', buf(WIRE_MAX * 2, 3)); l.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 110);
  const c = { key: null, cx: 0, cz: 0, H: new Float32Array(NV * NV), sand: new THREE.Mesh(g, sandMat), water: new THREE.Mesh(w, waterMat), wire: new THREE.LineSegments(l, wireMat), big: [], small: [], solids: [], wires: [], detail: false, seen: 0 };
  c.sand.receiveShadow = c.sand.castShadow = true; c.water.renderOrder = 1; c.sand.renderOrder = 5; c.wire.castShadow = true;
  for (const m of [c.sand, c.water, c.wire]) { m.visible = false; scene.add(m); } return c;
}

const tmpM = new M4(), tmpQ = new THREE.Quaternion(), tmpP = new V3(), tmpS = new V3(), tmpE = new THREE.Euler();
const EH = new Float32Array((NV + 2) * (NV + 2));
function freeProps(c, which) { for (const it of c[which]) if (it.i >= 0 && !it.flying) removeItem(it); c[which].length = 0; c.solids = c.solids.filter(s => s.big !== (which === 'big')); }
function buildChunk(c, cx, cz) {
  if (c.key !== null) { loaded.delete(c.key); freeProps(c, 'big'); freeProps(c, 'small'); }
  c.key = ckey(cx, cz); c.cx = cx; c.cz = cz; c.detail = false; c.solids = []; c.wires = [];
  const x0 = cx * CHUNK, z0 = cz * CHUNK, G = c.sand.geometry.attributes, E = NV + 2;
  for (const m of [c.sand, c.water, c.wire]) { m.position.set(x0, 0, z0); m.visible = true; }
  for (let r = 0, i = 0; r < E; r++) for (let q = 0; q < E; q++) EH[i++] = heightFn(x0 + (q - 1) * DC, z0 + (r - 1) * DC);
  const P = G.position.array, C = G.color.array, N = G.normal.array, I = G.aInfo.array, WI = c.water.geometry.attributes.aInfo.array; let low = 1e9;
  for (let r = 0, i = 0; r < NV; r++) for (let q = 0; q < NV; q++, i++) {
    const x = x0 + q * DC, z = z0 + r * DC, o = (r + 1) * E + q + 1, h = EH[o], hx = (EH[o + 1] - EH[o - 1]) / (2 * DC), hz = (EH[o + E] - EH[o - E]) / (2 * DC), nl = 1 / Math.hypot(hx, 1, hz), d = inland(x, z);
    c.H[i] = P[i * 3 + 1] = h; low = Math.min(low, h); N[i * 3] = -hx * nl; N[i * 3 + 1] = nl; N[i * 3 + 2] = -hz * nl;
    weigh(x, z); const steep = smooth(0.35, 0.75, Math.hypot(hx, hz)), n = noise(x / 23 + 40, z / 23), k = smooth(24, 120, d), hi = clamp((h - 6) / 22 + (n - .5) * .5, 0, 1); let R = 0, Gr = 0, B = 0;
    for (let b = 0; b < W.length; b++) { const w = W[b]; if (w < .01) continue; const Q = BIOMES[b], H1 = hi; R += w * lerp(lerp(Q.low.r, Q.high.r, H1), Q.steep.r, steep); Gr += w * lerp(lerp(Q.low.g, Q.high.g, H1), Q.steep.g, steep); B += w * lerp(lerp(Q.low.b, Q.high.b, H1), Q.steep.b, steep);  }
    const S = SAND.beach, D = SAND.bed, u = smooth(0, 20, -d);
    C[i * 3] = lerp(lerp(S.r, D.r, u), R, k); C[i * 3 + 1] = lerp(lerp(S.g, D.g, u), Gr, k); C[i * 3 + 2] = lerp(lerp(S.b, D.b, u), B, k);
    const lq = lapNear(x, z).dist; if (lq < LAP.w + 5) { const k = 1 - smooth(LAP.w - 1, LAP.w + 5, lq); C[i * 3] *= 1 - .17 * k; C[i * 3 + 1] *= 1 - .24 * k; C[i * 3 + 2] *= 1 - .28 * k; }
    const rd = roadNear(x, z); if (lq > LAP.w + 2) for (const t of campsNear(x, z)) rd.dist += 9 * (1 - smooth(-26, 6, Math.hypot(x - t.X, z - t.Z) - t.r)); I[i * 4] = d; I[i * 4 + 1] = rd.side; I[i * 4 + 2] = rd.dist; I[i * 4 + 3] = 1 - steep;
    WI[i * 2] = d; WI[i * 2 + 1] = h;
  }
  for (const a of Object.values(G)) a.needsUpdate = true; c.water.geometry.attributes.aInfo.needsUpdate = true; c.water.visible = low < 0.35 && inland(x0 + CHUNK / 2, z0 + CHUNK / 2) < 200;
  c.sand.geometry.boundingSphere.center.y = c.H[NV * 8 + 8]; c.wire.geometry.boundingSphere.center.y = c.H[NV * 8 + 8];
  loaded.set(c.key, c); fillBig(c);
}
const TINTS = { box: ['#b0532f', '#3f7672', '#c08a35', '#7f8a86', '#8d3b2a', '#566b4c'], rock: ['#b0895f', '#a57b52', '#c39a72', '#94704e'], rust: ['#b06a3c', '#8f5030', '#c4804e', '#a35a34', '#7d6a58', '#8b8f86', '#c9a05a'], bus: ['#c9953a', '#b9572f', '#8f8a78'], barrel: ['#b5532c', '#8f4a2c', '#a39a86', '#4f6a68', '#c08a3a'] };
for (const [k, v] of Object.entries(TINTS)) TINTS[k] = v.map(c => new THREE.Color(c));
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
// Places one prop and, if it is solid, registers it for collisions. Ids are the same for every player.
function place(c, R, big, type, x, z, s = 1, yaw = 0, { sink = 0, tilt = 0, tint = null, sy = s, y = null } = {}) {
  const id = c.key * 512 + (big ? 0 : 256) + (big ? c.nBig++ : c.nSmall++), p = PROPS[type];
  const t = broken.get(id); if (t !== undefined) { if (performance.now() - t < RESPAWN()) return null; broken.delete(id); }
  const gy = y ?? groundAt(x, z) - sink; tmpM.compose(tmpP.set(x, gy, z), tmpQ.setFromEuler(tmpE.set(tilt, yaw, tilt * .6)), tmpS.set(s, sy, s));
  const it = addItem(type, tmpM, tint); if (!it) return null; it.id = id; c[big ? 'big' : 'small'].push(it);
  if (p.r || p.box) { const o = { id, it, x, z, y: gy, top: gy + p.top * sy, yaw, big, t: p.t * s * s * sy, hurt: 0, s }; if (p.box) { o.hx = p.box[0] * s; o.hz = p.box[1] * s; o.r = Math.hypot(o.hx, o.hz); } else o.r = p.r * s; c.solids.push(o); }
  return it;
}
const clearAt = (x, z, pad) => { if (inland(x, z) < 14 || campAt(x, z, pad) || roadNear(x, z).dist < ROAD + pad) return false; for (const r of RAMPS) if (Math.abs(r.x - x) < r.R + pad + 9 && Math.abs(r.z - z) < r.R + pad + 9) return false; return true; };

/* Camps are laid out once, at start-up, and handed to the chunks that contain them */
const LAID = new Map(), laid = (x, z) => { const k = ckey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)); if (!LAID.has(k)) LAID.set(k, { big: [], small: [], fence: [] }); return LAID.get(k); };
const OBST = [];                               // what stands in the battlegrounds and along the race track: x, z, radius
{
  const R = rng(777), W0 = LAP.w, L = LAP.len, clear = (x, z, r) => lapNear(x, z).dist > W0 + r && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) && !(Math.hypot(x, z) < 86);
  const add = (big, type, [x, z, w], turn, o, k = 1) => laid(x, z)[big ? 'big' : 'small'].push([type, x, z, k, w + turn, o || {}]), rust = () => ({ tint: pick(TINTS.box, R()), sink: .05 });
  const put = (big, type, s, side, turn, o = {}, k = 1, r = 0) => { const at = lapAt(s, side), [x, z] = at; if (r) { if (!clear(x, z, r)) return false; OBST.push([x, z, r]); } add(big, type, at, turn, o, k); return true; };
  // on the track. Everything here can be dodged, smashed or driven through
  for (const [u, side, kind, name] of CONFIG.race.blocks) {
    const C = name && LAP.cuts.find(c => c.name === name), at = (ds, dw) => C ? cutAt(C, u * C.len + ds, side + dw) : lapAt(u * L + ds, side + dw), [x, z] = at(0, 0), r = kind === 'box' ? 3 : kind === 'boxes' ? 2.6 : kind === 'wall' ? 0 : 3.4; if (r) OBST.push([x, z, r + 2]); if (!C && r) LAP.things.push([u * L, side, r, /^(bus|box|boxes)$/.test(kind)]); if (C && r) (C.things ||= []).push([u * C.len, side]);
    if (kind === 'wreck') add(1, 'wreck', at(0, 0), R() * TAU, { tint: pick(TINTS.rust, R()), sink: .1 });
    else if (kind === 'bus') add(1, 'bus', at(0, 0), (R() - .5) * .3, { tint: pick(TINTS.bus, R()), sink: .2 });
    else if (kind === 'box') add(1, 'container', at(0, 0), 0, rust());
    else if (kind === 'boxes') { add(1, 'container', at(0, 0), Math.PI / 2, rust()); }
    else if (kind === 'barrels') for (let i = 0; i < 10; i++) add(0, 'barrel', at((i % 2) * 1.2, (Math.floor(i / 2) - 2) * 1.2), 0, { tint: pick(TINTS.barrel, R()) });
    else if (kind === 'wall') { const w = C ? C.w : W0, n = Math.floor(w * 2 / 3.7); for (let i = 0; i < n; i++) if (C || (i + 1) % 4) add(0, 'planks', at(0, (i - (n - 1) / 2) * 3.7), 0); }   // boards right across: drive through them
    else { const k = kind === 'crates' ? 'crate' : 'tyres', y = heightFn(x, z); for (let q = 0; q < 2; q++) for (let i = 0; i < 5 - q; i++) add(0, k, at(0, (i + q / 2 - 2) * 1.35), 0, { y: y + q * 1.18 }); }
  }
  // beside it
  const yard = ['shed', 'shedB', 'container', 'shed', 'barn', 'shedB', 'ruin', 'container', 'shed', 'bus', 'shedB', 'watch', 'shed', 'tank', 'container', 'tanker', 'shed', 'windpump'], size = { barn: 6.5, bus: 5, tanker: 5, container: 5, watch: 3, tank: 3, windpump: 3 }; let q = 0;
  for (let s = 22; s < L; s += 22) for (const e of [1, -1]) { if (R() < .25) continue; const t = yard[q++ % yard.length], r = size[t] || 4.8, side = e * (W0 + r + 2 + R() * R() * 12), long = t === 'bus' || t === 'tanker' || t === 'container'; put(1, t, s + R() * 6, side, long ? (R() - .5) * .4 : (e > 0 ? -1 : 1) * Math.PI / 2 + (R() - .5) * .5, { sink: t === 'bus' ? .25 : t === 'tanker' ? .3 : .05, tilt: (R() - .5) * .04, ...(t === 'bus' ? { tint: pick(TINTS.bus, R()) } : t === 'container' ? { tint: pick(TINTS.box, R()) } : {}) }, 1, r); }
  for (let s = 0; s < L; s += 3.8) { const b = lapAt(s)[3], e = b > 0 ? -1 : 1; if (Math.abs(b) > .0105) put(0, 'tyres', s, e * (W0 + 1.7), R() * TAU, {}, 1.1, .1); }   // tyre walls on the outside of the bends
  for (let s = 18; s < L; s += 24) for (const e of [1, -1]) if (lapMain(...lapAt(s, e * W0)).p.rail !== e) put(0, 'flag', s, e * (W0 + 1.2), 0, {}, 1, .1);
  for (const C of LAP.cuts) for (let a = 14; a < C.len - 10; a += 13) for (const e of [1, -1]) { const at = cutAt(C, a, e * (C.w + 1.7)); if (lapMain(at[0], at[1]).dist < W0 + 3) continue; const k = C.name === 'bones' ? 'spikes' : C.name === 'barn' ? (a / 13 | 0) % 2 ? 'crate' : 'barrel' : (a / 13 | 0) % 3 ? 'spikes' : 'tyres'; OBST.push([at[0], at[1], 2]); add(0, k, at, Math.PI / 2, k === 'barrel' ? { tint: pick(TINTS.barrel, R()) } : {}); }
}
CAMPS.forEach((c, ci) => {
  const R = rng(5000 + ci), taken = c.site ? OBST : [], sheds = ['shed', 'shed', 'shedB', 'shedB', 'barn', 'ruin'];
  const free = (x, z, r) => roadNear(x, z).dist > ROAD + r * .8 && inland(x, z) > 10 && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r + 3) && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + r);
  const put = (big, type, lx, lz, yaw, r, o = {}, s = 1) => { const [x, z] = fromCamp(c, lx, lz); if (r && !free(x, z, r)) return false; if (r) taken.push([x, z, r]); laid(x, z)[big ? 'big' : 'small'].push([type, x, z, s, yaw + c.yaw, o]); return true; };
  const junk = (n, r0, r1) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = lerp(r0, r1, R()), x = Math.sin(a) * r, z = Math.cos(a) * r, q = R(), yaw = R() * TAU; if (q < .2) { const k = 1 + Math.floor(R() * 3); for (let j = 0; j < k; j++) put(0, 'barrel', x + (j % 2) * .95, z + Math.floor(j / 2) * .95 + j * .2, yaw, .4, { tint: pick(TINTS.barrel, R()) }); } else if (q < .34) put(0, 'tyres', x, z, yaw, .7); else if (q < .46) put(0, 'crate', x, z, yaw, .8); else if (q < .58) put(0, 'scrap', x, z, yaw, 1.4, {}, .7 + R() * .6); else if (q < .7) put(0, 'sheet', x, z, yaw, .7); else if (q < .9) put(0, 'bush', x, z, yaw, .7, {}, .7 + R() * .8); else put(0, 'spikes', x, z, yaw, 1.3); } };
  const fence = (pts, gap) => { let prev = null; pts.forEach(([lx, lz]) => { const [x, z] = fromCamp(c, lx, lz); if (R() < gap || !free(x, z, .4)) { prev = null; return; } const p = { x, z, yaw: R() * TAU, to: null }; laid(x, z).fence.push(p); if (prev) prev.to = p; prev = p; }); };
  // A battleground: yards of sheds, wrecks to hide behind, stacks and barrels, spread out so there is always a lane between them
  const ground = r0 => {
    const spot = (r, fn, tries = 40) => { for (let t = 0; t < tries; t++) { const a = R() * TAU, q = Math.sqrt(lerp(r0 * r0, 150 * 150, R())), x = Math.sin(a) * q, z = Math.cos(a) * q, [wx, wz] = fromCamp(c, x, z); if (!free(wx, wz, r)) continue; fn(x, z); taken.push([wx, wz, r]); return true; } return false; };
    const many = (n, r, fn) => { for (let i = 0; i < n; i++) spot(r, fn); }, inner = r0 > 50;
    const one = (type, r, o = () => ({}), s = () => 1) => [r, (x, z) => put(1, type, x, z, R() * TAU, 0, o(), s())], rust = () => ({ tint: pick(TINTS.rust, R()), sink: R() * .2, tilt: (R() - .5) * .1 }), wreckage = () => ({ tint: pick(TINTS.bus, R()), sink: .25, tilt: .04 });
    const stack = (x, z) => { const w = R() * TAU, k = R() < .5 ? 'crate' : 'tyres', m = 2 + Math.floor(R() * 3), [px, pz] = fromCamp(c, x, z), y = heightFn(px, pz); for (let r = 0; r < 2; r++) for (let i = 0; i < m - r; i++) put(0, k, x + Math.cos(w) * (i + r / 2 - m / 2) * 1.35, z - Math.sin(w) * (i + r / 2 - m / 2) * 1.35, w, 0, { y: y + r * 1.18 }); };
    const barrels = (x, z) => { const m = 3 + Math.floor(R() * 4); for (let i = 0; i < m; i++) put(0, 'barrel', x + (i % 3) * .95 - 1, z + Math.floor(i / 3) * .95, 0, 0, { tint: pick(TINTS.barrel, R()) }); };
    // yards first: two or three sheds around a small court, open toward the middle
    many(inner ? 3 : 6, 15, (x, z) => { const face = Math.atan2(-x, -z), m = 2 + (R() < .5 ? 1 : 0); for (let i = 0; i < m; i++) { const w = face + Math.PI + (i - (m - 1) / 2) * 1.5; put(1, pick(['shed', 'shedB', 'shed', 'shedB', 'barn', 'ruin'], R()), x + Math.sin(w) * 8.5, z + Math.cos(w) * 8.5, w + Math.PI, 0, { sink: .05, tilt: (R() - .5) * .035 }, .95 + R() * .15); } for (let k = 0; k < 4; k++) { const w = R() * TAU, q = 2 + R() * 2.5; put(0, k < 2 ? 'barrel' : k === 2 ? 'crate' : 'scrap', x + Math.sin(w) * q, z + Math.cos(w) * q, w, 0, k < 2 ? { tint: pick(TINTS.barrel, R()) } : {}); } });
    const T = { 'Gull Shack': one('boat', 7), 'Rust Hollow': one('bus', 10, wreckage), 'Last Fuel': one('tanker', 9, () => ({ sink: .3, tilt: .05 })), 'Dry Dock': [7, stack], 'Windbreak': one('windpump', 7), 'Crow’s Rest': one('deadtree', 5, undefined, () => 1 + R() * .5) }[c.name] || one('ruin', 9); many(inner ? 3 : 5, ...T);
    many(inner ? 4 : 9, ...one('wreck', 8, rust)); many(inner ? 1 : 2, ...one('bus', 10, wreckage)); many(1, ...one('tank', 8)); many(1, ...one('watch', 8)); many(inner ? 2 : 5, ...one('crag', 8, () => ({ sink: .25, tint: pick(TINTS.rock, R()) }), () => 1.1 + R()));
    many(inner ? 4 : 8, 7, stack); many(inner ? 3 : 5, 6, barrels); many(3, 6, (x, z) => { const w = R() * TAU; for (let i = -1; i < 2; i++) put(0, 'spikes', x + Math.cos(w) * i * 2.4, z - Math.sin(w) * i * 2.4, w, 0); });
    for (let i = 0; i < 4; i++) { const a = R() * TAU, r = lerp(Math.max(r0, 60), 135, R()), m = 6 + Math.floor(R() * 5); fence(Array.from({ length: m }, (_, k) => { const w = a + (k - m / 2) * 4.2 / r; return [Math.sin(w) * r, Math.cos(w) * r]; }), .06); }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, q = Math.sqrt(R()) * 156; if (q > r0) put(0, 'bush', Math.sin(a) * q, Math.cos(a) * q, R() * TAU, .7, {}, .6 + R() * .9); }
  };
  if (c.kind === 'arena') {
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, r = 61; if (k % 10 === 0 || k % 10 === 1 || k % 10 === 9) continue; const t = k % 5; put(t === 0, t === 0 ? 'wreck' : t === 2 ? 'spikes' : t === 3 ? 'scrap' : 'tyres', Math.sin(a) * r, Math.cos(a) * r, a + (t === 0 ? Math.PI / 2 : 0), 1.2, t === 0 ? { tint: pick(TINTS.rust, R()) } : {}); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; put(1, k % 2 ? 'bus' : 'watch', Math.sin(a) * 72, Math.cos(a) * 72, a + Math.PI / 2 * (k % 2), 4, k % 2 ? { tint: pick(TINTS.bus, R()) } : {}); for (const s of [-.2, .2]) put(0, 'flag', Math.sin(a + s) * 66, Math.cos(a + s) * 66, a, .4); for (const [u, v] of [[0, 0], [1.4, 0], [.7, 1.25]]) put(0, 'crate', Math.sin(a + .75) * 24 + u, Math.cos(a + .75) * 24 + v, 0, 0); }
    put(1, 'shed', -92, 26, Math.PI / 2, 4); put(1, 'shedB', 90, -30, -Math.PI / 2, 4); put(1, 'tank', 86, 34, 0, 3); put(1, 'windpump', -86, -38, .4, 2); junk(26, 50, 98); ground(100); return;
  }
  if (c.site) { ground(14); return; }
  if (c.kind === 'pit') {
    const N = P$.pillars, ring = (n, r, off, fn) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU; fn(Math.sin(a) * r, Math.cos(a) * r, a, i); } }, thing = (x, z, r) => PIT.things.push([c.X + x, c.Z + z, r]), rust = () => ({ tint: pick(TINTS.box, R()), sink: .05 });
    ring(N, 61, .5, (x, z, a, i) => { put(1, 'pillar', x, z, a, 0, { sy: [1, .62, .85, .5][i % 4] }); thing(x, z, 2.6); });
    ring(4, 86, .285, (x, z, a) => { put(1, 'container', x, z, a, 0, rust()); thing(x, z, 5.4); });   // where the kickers throw you
    ring(4, 76, .64, (x, z, a, i) => { put(1, i % 2 ? 'bus' : 'wreck', x, z, a + .9, 0, { tint: pick(i % 2 ? TINTS.bus : TINTS.rust, R()), sink: .2 }); thing(x, z, i % 2 ? 5.4 : 3); });
    ring(8, 98, .5, (x, z, a, i) => { if (i % 2) for (const e of [-1.4, 0, 1.4]) put(0, 'tyres', x + Math.cos(a) * e, z - Math.sin(a) * e, 0, 0); else for (let k = 0; k < 6; k++) put(0, 'barrel', x + (k % 3 - 1) * 1.1, z + (k > 2 ? 1.1 : 0), 0, 0, { tint: pick(TINTS.barrel, R()) }); });
    ring(4, 49, 0, (x, z, a) => { for (const e of [-1.3, 0, 1.3]) put(0, 'crate', x + Math.cos(a) * e, z - Math.sin(a) * e, a, 0); }); ring(6, 71, .3, (x, z, a) => put(0, 'scrap', x, z, a, 0)); return;
  }
  const n = c.sheds, big = n >= 5, ring = big ? c.r * .55 : n > 1 ? c.r * .42 : 0; let a0 = R() * TAU;
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU + (R() - .5) * .5, r = ring * (.85 + R() * .4), kind = big && i === 0 ? 'barn' : n === 1 ? pick(['shed', 'shed', 'shedB', 'barn', 'ruin'], R()) : pick(sheds, R()), size = kind === 'barn' ? 6 : 4.4;
    const lx = Math.sin(a) * r, lz = Math.cos(a) * r, face = a + Math.PI + (R() - .5) * .6; if (!put(1, kind, lx, lz, face, size, { sink: .05, tilt: (R() - .5) * .035 }, .95 + R() * .2)) continue;
    for (let k = 0; k < 4; k++) { const w = R() * TAU, q = size + .4 + R() * 1.5; put(0, k < 2 ? 'bush' : k === 2 ? 'barrel' : 'crate', lx + Math.sin(w) * q, lz + Math.cos(w) * q, w, .6, k === 2 ? { tint: pick(TINTS.barrel, R()) } : {}, k < 2 ? .8 + R() * .7 : 1); } }
  const extra = (type, r, o) => { for (let t = 0; t < 6; t++) { const a = R() * TAU, q = lerp(c.r * .35, c.r * .95, R()); if (put(1, type, Math.sin(a) * q, Math.cos(a) * q, R() * TAU, r, o)) return; } };
  if (big || R() < .4) extra(R() < .5 ? 'tank' : 'windpump', 2.4); if (big || R() < .3) extra('outhouse', 1.3); if (big) { extra('watch', 2.4); extra('bus', 5, { tint: pick(TINTS.bus, R()), sink: .25, tilt: .04 }); } if (R() < (big ? .8 : .25)) extra('tanker', 4.4, { sink: .3, tilt: .05 });
  for (let i = 0; i < (big ? 4 : 1 + R() * 1.6); i++) extra('wreck', 2.4, { tint: pick(TINTS.rust, R()), sink: R() * .25, tilt: (R() - .5) * .1 });
  junk(big ? 24 : 4 + n * 3, 3, c.r); if (big) for (let i = 0; i < 3; i++) put(0, 'flag', (R() - .5) * c.r * 1.6, (R() - .5) * c.r * 1.6, 0, .4);
  const m = Math.floor(c.r * .92 * TAU / 4.2), skew = R() * TAU, pts = Array.from({ length: m }, (_, i) => { const a = skew + i / m * TAU, sq = c.r * .92 * (1 + .12 * Math.cos(4 * (a - skew)) + (R() - .5) * .03); return [Math.sin(a) * sq, Math.cos(a) * sq]; }); fence(big ? pts : pts.slice(0, Math.floor(m * (.4 + R() * .4))), .05);
  if (R() < .6) put(0, 'sign', Math.sin(skew) * c.r, Math.cos(skew) * c.r, skew, .4);
});

function fillBig(c) {                          // sheds, wrecks, large rocks, poles, ramps
  const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 7 + 1), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nBig = 0;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
  for (const r of RAMPS) if (inChunk(r.x, r.z)) { tmpM.compose(tmpP.set(r.x, r.y, r.z), tmpQ.setFromEuler(tmpE.set(0, r.yaw, 0)), tmpS.set(r.w, r.h, r.l)); const it = addItem(r.type, tmpM); if (it) c.big.push(it); }
  const A = c.wire.geometry.attributes.position; A.array.fill(0); c.q = 0; A.needsUpdate = true; if (Math.hypot(midx, midz) > HALF * 1.12) return;
  for (const [type, x, z, s, yaw, o] of LAID.get(c.key)?.big || NONE) place(c, R, true, type, x, z, s, yaw, o);
  // open desert
  const bio = weigh(midx, midz), n = k => Math.floor(k * dens + R()), of = (...v) => v[bio];                 // scrub, dunes, rust, long, high, bone
  const scatter = (count, type, pad, f) => { for (let i = n(count); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(.5, .15, .7, .2, .25, .1), 'crag', 4, (x, z, q, a) => place(c, R, true, 'crag', x, z, .8 + q * q * 1.8, a, { sink: .25, tint: pick(TINTS.rock, a / TAU) }));
  scatter(of(.5, .15, .4, .3, .15, .15), 'cactus', 4, (x, z, q, a) => place(c, R, true, 'cactus', x, z, .8 + q * .7, a, { sink: .15 }));
  scatter(of(.45, .15, .4, .4, .15, .1), 'deadtree', 4, (x, z, q, a) => place(c, R, true, 'deadtree', x, z, .75 + q * .7, a));
  scatter(of(.35, .12, 1.5, .2, .1, .25), 'wreck', 4, (x, z, q, a) => place(c, R, true, 'wreck', x, z, 1, a, { sink: q * .5, tilt: (q - .5) * .35, tint: pick(TINTS.rust, a / TAU) }));
  scatter(of(.03, .02, .16, .03, .02, .03), 'bus', 8, (x, z, q, a) => place(c, R, true, q < .7 ? 'bus' : 'tanker', x, z, 1, a, { sink: .3 + q * .8, tilt: (q - .35) * .25, tint: pick(TINTS.bus, a / TAU) }));
  scatter(of(.05, .06, .08, .04, .05, .35), 'ribs', 5, (x, z, q, a) => place(c, R, true, 'ribs', x, z, .8 + q * .9, a, { sink: .2 }));
  scatter(of(.12, .03, .12, .08, .03, .02), 'ruin', 7, (x, z, q, a) => place(c, R, true, q < .55 ? 'ruin' : 'shed', x, z, 1, a, { sink: .1, tilt: (q - .3) * .06 }));
  // utility poles along the trails, with sagging wires to the next pole
  const segs = new Set(); for (const [ox, oz] of [[0, 0], [CHUNK, 0], [0, CHUNK], [CHUNK, CHUNK], [CHUNK / 2, CHUNK / 2]]) for (const s of roadGrid.get(rkey(Math.floor((x0 + ox) / RCELL), Math.floor((z0 + oz) / RCELL))) || []) segs.add(s);
  const poleAt = (ri, i) => { const road = ROADS[ri], P = road.pts, m = P.length; if (road.closed) i = (i + m) % m; if (i < 0 || i >= m || hash(ri * 50 + Math.floor(i / 14), 77) > .62) return null; const p = P[i], q = P[road.closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = P[road.closed ? (i + m - 1) % m : Math.max(i - 1, 0)], yaw = Math.atan2(q.x - o.x, q.z - o.z), x = p.x + Math.cos(yaw) * 9.5, z = p.z - Math.sin(yaw) * 9.5; return campAt(x, z, 2) || lapNear(x, z).dist < LAP.w + 3 || inland(x, z) < 12 ? null : { x, z, yaw, y: groundAt(x, z) + 7.25 }; };
  for (const s of [...segs].sort((a, b) => a.ri - b.ri || a.i - b.i)) if (s.i % 2 === 0) { const a = poleAt(s.ri, s.i); if (!a || !inChunk(a.x, a.z)) continue; if (!place(c, R, true, 'pole', a.x, a.z, 1, a.yaw, { tilt: (hash(s.i, s.ri) - .5) * .09 })) continue; const b = poleAt(s.ri, s.i + 2); if (b) for (const o of [-1.1, 0, 1.1]) addWire(c, a.x + Math.cos(a.yaw) * o, a.y, a.z - Math.sin(a.yaw) * o, b.x + Math.cos(b.yaw) * o, b.y, b.z - Math.sin(b.yaw) * o, 1.5, 10); }
}
function addWire(c, ax, ay, az, bx, by, bz, sag, seg) {
  const A = c.wire.geometry.attributes.position.array, x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, from = c.q; if (from + seg * 6 > A.length) return;
  for (let s = 0; s < seg; s++) for (const e of [s, s + 1]) { const t = e / seg; A[c.q++] = lerp(ax, bx, t) - x0; A[c.q++] = lerp(ay, by, t) - sag * 4 * t * (1 - t); A[c.q++] = lerp(az, bz, t) - z0; }
  c.wires.push({ ax, az, bx, bz, from, to: c.q });
}
function cutWires(x, z) { for (const c of loaded.values()) for (const w of c.wires) if (w.to && (Math.hypot(w.ax - x, w.az - z) < 1.6 || Math.hypot(w.bx - x, w.bz - z) < 1.6)) { c.wire.geometry.attributes.position.array.fill(0, w.from, w.to); c.wire.geometry.attributes.position.needsUpdate = true; w.to = 0; } }

function fillSmall(c) {                        // scrub, small rocks, fences, junk
  c.detail = true; const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 13 + 5), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nSmall = 0; const qBefore = c.q;
  if (Math.hypot(midx, midz) > HALF * 1.12) return;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK, bio = weigh(midx, midz), of = (...v) => v[bio];
  const strand = (a, b) => { for (const h of [.6, .95, 1.3]) addWire(c, a.x, groundAt(a.x, a.z) + h, a.z, b.x, groundAt(b.x, b.z) + h, b.z, .16 + (h * 7 % 1) * .1, 5); };
  const L = LAID.get(c.key); if (L) { for (const [type, x, z, s, yaw, o] of L.small) place(c, R, false, type, x, z, s, yaw, o); for (const p of L.fence) { const it = place(c, R, false, 'post', p.x, p.z, 1, p.yaw, { tilt: (hash(p.x | 0, p.z | 0) - .5) * .2 }); if (it && p.to) strand(p, p.to); } }
  const scatter = (count, type, pad, f) => { for (let i = Math.floor(count * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(2.6, 1.2, 3.4, 1.6, 1.4, .5), 'rock', 2, (x, z, q, a) => place(c, R, false, 'rock', x, z, .3 + q * q * 1.2, a, { sink: .08, tint: pick(TINTS.rock, a / TAU) }));
  for (let i = Math.floor(of(1.6, .9, 1.1, 1.4, .8, .15) * dens + R()); i--;) {        // long thickets of dry scrub
    const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, a = R() * TAU, len = 5 + Math.floor(R() * 7); for (let k = 0; k < len; k++) { const px = x + Math.sin(a) * k * 1.3 + (R() - .5) * 2.2, pz = z + Math.cos(a) * k * 1.3 + (R() - .5) * 2.2, s = .8 + R() * .9, w = R() * TAU; if (inChunk(px, pz) && clearAt(px, pz, 2)) place(c, R, false, 'bush', px, pz, s, w); }
  }
  scatter(of(3.6, 2, 3, 3, 1.8, .5), 'bush', 2, (x, z, q, a) => place(c, R, false, 'bush', x, z, .5 + q * .9, a));
  scatter(of(.6, .5, .5, .6, .4, .8), 'tumble', 2, (x, z, q, a) => place(c, R, false, 'tumble', x, z, .7 + q * .7, a));
  scatter(of(.3, .1, 1.4, .15, .1, .6), 'junk', 3, (x, z, q, a) => place(c, R, false, q < .3 ? 'barrel' : q < .55 ? 'tyres' : q < .75 ? 'sheet' : 'scrap', x, z, 1, a, q < .3 ? { tint: pick(TINTS.barrel, a / TAU) } : {}));
  if (bio === BONE) scatter(.9, 'stack', 4, (x, z, q, a) => { const m = 2 + Math.floor(q * 4); for (let r = 0; r < 2; r++) for (let k = 0; k < m - r; k++) place(c, R, false, q < .5 ? 'crate' : 'tyres', x + Math.cos(a) * (k + r / 2) * 1.35, z - Math.sin(a) * (k + r / 2) * 1.35, 1, a, { y: groundAt(x, z) + r * 1.18 }); });
  const d = inland(midx, midz);
  if (d > -30 && d < 70) { for (let i = Math.floor(1.2 * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z), s = R(); if (q > 6 && q < 16) place(c, R, false, 'driftwood', x, z, .7 + s * .7, s * TAU * 3); }
    if (R() < .3) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z); if (q > 7 && q < 18) place(c, R, false, 'boat', x, z, 1, R() * TAU, { sink: .1, tilt: .13 }); } }
  if (R() < of(.6, .42, .5, .6, .38, .15) * dens) {                            // a run of fence crossing the sand
    let x = midx + (R() - .5) * 40, z = midz + (R() - .5) * 40, prev = null; const a = R() * TAU, m = 7 + Math.floor(R() * 9), bend = (R() - .5) * .16;
    for (let k = 0; k < m; k++) { const w = a + k * bend; x += Math.sin(w) * 4.2; z += Math.cos(w) * 4.2; if (!inChunk(x, z) || !clearAt(x, z, 3)) break; if (!place(c, R, false, 'post', x, z, 1, R() * TAU, { tilt: (R() - .5) * .22 })) { prev = null; continue; } const p = { x, z }; if (prev) strand(prev, p); prev = p; }
  }
  c.qSmall = qBefore; c.wire.geometry.attributes.position.needsUpdate = true;
  for (let i = 0; i < 6; i++) { const x = x0 + hash(c.key, i) * CHUNK, z = z0 + hash(c.key, i + 9) * CHUNK, q = inland(x, z); if (q > 2 && q < 9) { if (hash(c.key, 50) < .7) Birds.settle(x, z, c.key & 0xffff); break; } }
}
function dropSmall(c) { freeProps(c, 'small'); c.detail = false; if (c.qSmall !== undefined) { c.wire.geometry.attributes.position.array.fill(0, c.qSmall, c.q); c.q = c.qSmall; c.wires = c.wires.filter(w => w.from < c.qSmall); c.wire.geometry.attributes.position.needsUpdate = true; } }

const chunks = []; let RANGE = 5, offsets = [], healAt = 0;
function setRange(n) {                         // how many chunks to draw in each direction
  RANGE = n; offsets = []; for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) if (Math.hypot(x, z) <= n + .3) offsets.push([x, z]); offsets.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  while (chunks.length < offsets.length + 12) chunks.push(makeSlot());
  scene.fog.near = n * CHUNK * .34; scene.fog.far = (n - .35) * CHUNK;
}
function updateChunks(all) {
  const hx = Math.floor(truck.x / CHUNK), hz = Math.floor(truck.z / CHUNK); let budget = all ? 1e9 : 1;
  for (const c of chunks) if (c.key !== null) { const far = Math.hypot(c.cx - hx, c.cz - hz); if (far > RANGE + 1.6) { loaded.delete(c.key); freeProps(c, 'big'); dropSmall(c); c.key = null; c.qSmall = undefined; for (const m of [c.sand, c.water, c.wire]) m.visible = false; } else if (c.detail && far > DETAIL + 1.5) dropSmall(c); }
  for (const [ox, oz] of offsets) {            // nearest first, one job per frame so there are no hitches
    const k = ckey(hx + ox, hz + oz); let c = loaded.get(k);
    if (!c) { c = chunks.find(q => q.key === null); if (!c) return; c.qSmall = undefined; buildChunk(c, hx + ox, hz + oz); if (--budget <= 0) break; }
    if (!c.detail && Math.hypot(ox, oz) <= DETAIL + .3) { fillSmall(c); if (--budget <= 0) break; }
  }
  nearRamps = RAMPS.filter(r => Math.abs(r.x - truck.x) < 170 && Math.abs(r.z - truck.z) < 170);
  const now = performance.now(); if (now > healAt) {                            // rebuild smashed things once nobody is close
    healAt = now + 5000; for (const c of loaded.values()) { if (!c.hit || now - c.hit < RESPAWN()) continue; const x = (c.cx + .5) * CHUNK, z = (c.cz + .5) * CHUNK; if ([truck, ...Net.trucks()].some(T => Math.hypot(T.x - x, T.z - z) < 110)) continue; const d = c.detail; c.hit = 0; buildChunk(c, c.cx, c.cz); if (d) fillSmall(c); break; }
  }
}
function placeName(x, z) { const c = campAt(x, z, 14); if (c) return c.name || 'A lonely camp'; const d = inland(x, z); return d < 0 ? 'The sea' : d < 45 ? 'The beach' : BIOMES[weigh(x, z)].name; }

/* ===== 7. SMASHING THINGS, AND BIRDS ====================================================
   Every solid prop has a weight. How hard you must hit it, and how much speed it costs you,
   both come from that weight (see CONFIG.breakables). Light things fly off whole, heavy things
   burst into pieces, and big buildings need several hits.                                    */
const breakSpeed = t => CONFIG.breakables.easy + CONFIG.breakables.tough * Math.sqrt(t);   // m/s needed to break it in one go
const Smash = {
  MAX: 420, mesh: null, p: [], head: 0, flying: [], falling: [],
  init() {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial(), this.MAX); this.mesh.castShadow = true; this.mesh.frustumCulled = false; for (let i = 0; i < this.MAX; i++) { this.mesh.setMatrixAt(i, ZERO); this.mesh.setColorAt(i, WHITE); this.p.push({ life: 0 }); } scene.add(this.mesh);
  },
  piece(x, y, z, vx, vy, vz, size, color) {
    const i = this.head; this.head = (i + 1) % this.MAX; const q = this.p[i], r = () => Math.random();
    Object.assign(q, { x, y, z, vx, vy, vz, a: r() * 6, b: r() * 6, wa: (r() - .5) * 14, wb: (r() - .5) * 14, sx: size * (.5 + r()), sy: size * (.25 + r() * .5), sz: size * (.4 + r() * 1.2), life: 3.5 + r() * 2, age: 0, rest: false }); this.mesh.setColorAt(i, tmpC.set(color)); this.mesh.instanceColor.needsUpdate = true;
  },
  // break one thing. (dx, dz) is the direction of the hit and v its speed
  burst(s, dx, dz, v) {
    if (s.gone) return; s.gone = true; broken.set(s.id, performance.now()); const p = s.it.p, c = loaded.get(Math.floor(s.id / 512)); if (c) { c.hit = performance.now(); const i = c.solids.indexOf(s); if (i >= 0) c.solids.splice(i, 1); }
    const h = s.top - s.y, big = Math.sqrt(s.t), near = Math.hypot(s.x - truck.x, s.z - truck.z) < 160; if (p.name === 'pole' || p.name === 'post') cutWires(s.x, s.z);
    if (p.fly && near) { s.it.flying = true; const k = clamp(1.15 - s.t * .3, .45, 1.1) * CONFIG.breakables.fling; this.flying.push({ it: s.it, x: s.x, y: s.y + .1, z: s.z, vx: dx * v * k + (Math.random() - .5) * 2, vy: 2.5 + v * .22 * k, vz: dz * v * k + (Math.random() - .5) * 2, yaw: s.yaw || 0, tilt: 0, w: (2 + v * .16) * k, ax: dz, az: -dx, s: s.s, h, age: 0, spin: (Math.random() - .5) * 5 * k }); }
    else if (p.box && p.box[0] > 2 && near) { s.it.flying = true; this.falling.push({ it: s.it, s, age: 0 }); }
    else if (s.it.i >= 0) removeItem(s.it);
    if (!near) return; const n = Math.round(clamp((p.fly ? 3 : 7) + big * 8, 3, 60) * (Dust.limit / Dust.MAX * .7 + .3));
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * Math.min(s.r, 7), up = Math.random(); this.piece(s.x + Math.sin(a) * r, s.y + .3 + up * h * .8, s.z + Math.cos(a) * r, dx * v * (.2 + Math.random() * .6) + Math.sin(a) * (2 + big), 2 + Math.random() * (4 + big), dz * v * (.2 + Math.random() * .6) + Math.cos(a) * (2 + big), clamp(.22 + big * .16, .2, 1.1) * (p.fly ? .7 : 1), pick(p.bits, Math.random())); }
    if (s.t > .3) for (let i = 0; i < 4 + big * 5; i++) { const a = Math.random() * TAU, r = Math.random() * s.r; Dust.puff(s.x + Math.sin(a) * r, s.y + Math.random() * Math.min(h, 6), s.z + Math.cos(a) * r, Math.sin(a) * 4 + dx * v * .2, 1 + Math.random() * 2, Math.cos(a) * 4 + dz * v * .2, 1.2 + big * .25); }
    Sound.crash(s.t, p, clamp(1 - Math.hypot(s.x - truck.x, s.z - truck.z) / 160, 0, 1));
  },
  remote(id, dx, dz, v) { broken.set(id, performance.now()); const c = loaded.get(Math.floor(id / 512)); const s = c && c.solids.find(q => q.id === id); if (s) this.burst(s, dx, dz, v); else if (c) c.hit = performance.now(); },
  update(dt) {
    this.flying = this.flying.filter(f => {
      f.age += dt; if (f.age > 4 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      f.vy -= 16 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.tilt += f.w * dt; f.yaw += f.spin * dt; const g = groundAt(f.x, f.z) + .15; if (f.y < g) { f.y = g; f.vy = Math.abs(f.vy) * .35; const k = Math.exp(-3 * dt - .1); f.vx *= k; f.vz *= k; f.w *= .8; f.spin *= .8; if (Math.abs(f.vy) < .8) { const rest = Math.round(f.tilt / Math.PI - .5) * Math.PI + Math.PI / 2; f.tilt += (rest - f.tilt) * damp(6, dt); f.w = 0; } }
      const k = f.s * (1 - smooth(3.2, 4, f.age)); tmpQ.setFromAxisAngle(tmpP.set(f.ax, 0, f.az), f.tilt).multiply(flyQ.setFromAxisAngle(UP, f.yaw)); tmpM.compose(tmpP.set(f.x, f.y, f.z), tmpQ, tmpS.setScalar(Math.max(k, .001))); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true; return true;
    });
    this.falling = this.falling.filter(f => {   // buildings drop into their own dust
      f.age += dt; const h = f.s.top - f.s.y, k = f.age / clamp(.35 + h * .05, .4, 1.8); if (k >= 1 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      const s = f.s, sh = .25; tmpQ.setFromEuler(tmpE.set((Math.random() - .5) * .04, s.yaw, k * .12)); tmpM.compose(tmpP.set(s.x + (Math.random() - .5) * sh, s.y - k * k * h * 1.05, s.z + (Math.random() - .5) * sh), tmpQ, tmpS.set(s.s, (s.top - s.y) / f.it.p.top, s.s)); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true;
      if (Math.random() < dt * 40) { const a = Math.random() * TAU; Dust.puff(s.x + Math.sin(a) * s.r * .8, s.y + .5, s.z + Math.cos(a) * s.r * .8, Math.sin(a) * 6, 1, Math.cos(a) * 6, 2.4); } return true;
    });
    for (let i = 0; i < this.MAX; i++) {
      const q = this.p[i]; if (!q.life) continue; q.age += dt; if (q.age > q.life) { q.life = 0; this.mesh.setMatrixAt(i, ZERO); continue; }
      if (!q.rest) { q.vy -= 18 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; const g = groundAt(q.x, q.z) + q.sy * .5; if (q.y < g) { q.y = g; q.vy = -q.vy * .35; q.vx *= .6; q.vz *= .6; q.wa *= .5; q.wb *= .5; if (Math.abs(q.vy) < .7) q.rest = true; } }
      const k = 1 - smooth(q.life - .8, q.life, q.age); tmpM.compose(tmpP.set(q.x, q.y, q.z), tmpQ.setFromEuler(tmpE.set(q.a, q.b, 0)), tmpS.set(q.sx * k + .001, q.sy * k + .001, q.sz * k + .001)); this.mesh.setMatrixAt(i, tmpM);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  },
};
const ZERO = new M4().makeScale(0, 0, 0), UP = new V3(0, 1, 0), flyQ = new THREE.Quaternion();

const Birds = {                                // flocks on the wet sand that scatter as you approach
  FLOCKS: 8, PER: 7, flocks: [], body: null, wing: null,
  init() {
    const n = this.FLOCKS * this.PER, w = '#fdfaf2';
    this.body = new THREE.InstancedMesh(new Builder().add(ico(.17, 1), w, { p: [0, .24, 0], s: [.8, .8, 1.7] }).add(ico(.1, 0), w, { p: [0, .4, .24] }).add(new THREE.ConeGeometry(.035, .16, 4), '#e58a2c', { p: [0, .39, .39], r: [Math.PI / 2, 0, 0] })
      .box(.13, .03, .22, '#6d6a70', { p: [0, .26, -.34] }).cyl(.012, .012, .2, 3, '#e58a2c', { p: [.05, .06, 0] }).cyl(.012, .012, .2, 3, '#e58a2c', { p: [-.05, .06, 0] }).build(), propMat, n);
    const g = new Builder().box(.62, .025, .24, w, { p: [.31, 0, 0] }).box(.2, .03, .2, '#6d6a70', { p: [.68, 0, -.03] }).build();
    this.wing = new THREE.InstancedMesh(g, propMat, n * 2);
    for (const m of [this.body, this.wing]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
    for (let f = 0; f < this.FLOCKS; f++) this.flocks.push({ state: 'off', z: -1e9, x: 0, t: 0, birds: Array.from({ length: this.PER }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, ph: 0 })) });
    for (let i = 0; i < n; i++) this.hide(i);
  },
  hide(i) { this.body.setMatrixAt(i, ZERO); this.wing.setMatrixAt(i * 2, ZERO); this.wing.setMatrixAt(i * 2 + 1, ZERO); },
  settle(x, z, seed) {
    if (Math.hypot(x - truck.x, z - truck.z) < 60) return;
    let f = this.flocks[0]; for (const o of this.flocks) if (Math.hypot(o.x - truck.x, o.z - truck.z) > Math.hypot(f.x - truck.x, f.z - truck.z)) f = o;
    f.state = 'idle'; f.x = x; f.z = z; f.t = 0;
    f.birds.forEach((b, i) => { b.x = x + (hash(seed, i) - .5) * 5; b.z = z + (hash(seed, i + 20) - .5) * 9; b.y = groundAt(b.x, b.z); b.yaw = hash(seed, i + 40) * TAU; b.ph = hash(seed, i + 60) * 10; });
  },
  update(dt, t) {
    this.flocks.forEach((f, fi) => {
      if (f.state === 'off') return;
      const dist = Math.hypot(f.x - truck.x, f.z - truck.z);
      if (f.state === 'idle' && dist < 14 + truck.speed * 0.5) {
        f.state = 'fly'; f.t = 0;
        for (const b of f.birds) { const a = Math.atan2(b.x - truck.x, b.z - truck.z) + (Math.random() - .5) * 1.4; b.vx = Math.sin(a) * 6 - 5 + truck.vx * .3; b.vz = Math.cos(a) * 6 + truck.vz * .45; b.vy = 3.5 + Math.random() * 2.5; }
        if (game.mode === 'play') Sound.chirp();
      }
      if (f.state === 'fly') { f.t += dt; if (f.t > 9) { f.state = 'off'; f.birds.forEach((_, i) => this.hide(fi * this.PER + i)); return; } }
      f.birds.forEach((b, i) => {
        const id = fi * this.PER + i; let flap = 1.35, pitch = 0;
        if (f.state === 'fly') { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy += (0.9 - b.vy) * dt * .7; b.yaw = Math.atan2(b.vx, b.vz); flap = Math.sin(t * 17 + b.ph) * .85; pitch = -.25; }
        else { const st = Math.sin(t * .7 + b.ph * 3); if (st > .75) { b.x += Math.sin(b.yaw) * dt * .7; b.z += Math.cos(b.yaw) * dt * .7; if (Math.hypot(b.x - f.x, b.z - f.z) > 6) b.yaw = Math.atan2(f.x - b.x, f.z - b.z); b.y = groundAt(b.x, b.z); } else if (st < -.5) pitch = .5 * Math.max(0, Math.sin(t * 6 + b.ph)); }
        tmpQ.setFromEuler(tmpE.set(pitch, b.yaw, 0, 'YXZ'));
        tmpM.compose(tmpP.set(b.x, b.y, b.z), tmpQ, tmpS.setScalar(1.25)); this.body.setMatrixAt(id, tmpM);
        for (const s of [1, -1]) {                // folded against the body when standing, flapping in flight
          const w = birdM.makeRotationFromEuler(tmpE.set(0, f.state === 'fly' ? 0 : s * 1.3, 0, 'XYZ')); if (s < 0) w.multiply(MIRROR);
          birdM2.makeRotationZ(s * (f.state === 'fly' ? flap : -.15)).multiply(w).setPosition(s * .09, .3, 0);
          birdM.multiplyMatrices(tmpM, birdM2); this.wing.setMatrixAt(id * 2 + (s > 0 ? 0 : 1), birdM);
        }
      });
    });
    this.body.instanceMatrix.needsUpdate = this.wing.instanceMatrix.needsUpdate = true;
  },
};
const birdM = new M4(), birdM2 = new M4(), MIRROR = new M4().makeRotationY(Math.PI);


/* ===== 8. VEHICLES AND DRIVING ========================================================
   Arcade model. Each step splits velocity into forward and sideways parts:
     forward   engine, brakes, drag, slope
     sideways  fades at the surface's grip rate. While sliding it fades at CONFIG.drift.grip
               instead, and part of what is lost is handed back as forward speed.
   Height comes from the four wheels. If the ground drops away faster than gravity, it flies.
   CONFIG.vehicles holds how each one drives; BODIES below holds how each one looks.        */
const VEH = CONFIG.vehicles, VEH_NAMES = Object.keys(VEH).sort((a, b) => (VEH[a].type === 'Car') - (VEH[b].type === 'Car')), DRIVE = { ...CONFIG.truck }; for (const k in VEH) VEH[k].engine = CONFIG.truck.engine * CONFIG.truck.acceleration * Math.pow(2.2 / VEH[k].weight, CONFIG.truck.weightAccel);
let car = VEH[VEH_NAMES[0]];                   // what you are driving
const truck = {
  x: 0, y: 0, z: 20, fly: 0, yaw: 0, vx: 0, vy: 0, vz: 0, yawRate: 0, steer: 0, speed: 0, vF: 0, vL: 0, slip: 0,
  slide: 0, grounded: true, groundY: 0, pitch: 0, roll: 0, depth: 0, surface: CONFIG.surfaces.trail, boost: 1, boosting: false,
  heave: 0, heaveV: 0, lean: 0, leanV: 0, dive: 0, diveV: 0, acc: 0, wheelH: [0, 0, 0, 0], braking: false, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0, bumpCool: 0, hand: false, gas: false, airTime: 0, carry: [0, 0], trail: [null, null, null, null],
};
const PAINTS = { White: '#f7efdf', Rust: '#c4633a', Teal: '#3f8f8a', Mustard: '#e0a238', Blue: '#5078a8', Olive: '#87904e', Bone: '#d8c39c', Black: '#3f3a3e' };
const PAINT_NAMES = Object.keys(PAINTS), DARK = '#2d2a2c', GLASS = '#33434a', TRIM = '#554d49', IRON = '#8a7c70', RUSTED = '#9c5732';
const both = f => { f(1); f(-1); };
const plate = (b, w, h, d, p, r, c = RUSTED) => { b.box(w, h, d, c, { p, r }); };
const spikesOn = (b, n, w, y, z, len = .45) => { for (let i = 0; i < n; i++) b.add(new THREE.ConeGeometry(.075, len, 6), '#c9bfb0', { p: [(i / (n - 1) - .5) * w, y, z + len / 2], r: [Math.PI / 2, 0, 0] }); };
const BODIES = {
  Pickup(b, W) {
    b.box(1.72, .22, 4.5, DARK, { p: [0, .62, 0] }).box(1.98, .46, 1, W, { p: [0, .98, 2.02] }).taper(1.94, .2, 1.55, .92, .94, W, { p: [0, 1.3, 1.72] }, -.03).box(.62, .16, .8, DARK, { p: [0, 1.46, 1.68] }).box(.5, .1, .1, IRON, { p: [0, 1.55, 2.02] })
      .box(1.98, .52, 1.75, W, { p: [0, .98, .28] }).taper(1.86, .66, 1.85, .84, .7, GLASS, { p: [0, 1.56, .15] }, -.08).box(1.6, .09, 1.34, W, { p: [0, 1.92, .07] })
      .box(1.98, .52, .3, W, { p: [0, .98, -2.28] }).box(1.7, .1, 1.7, TRIM, { p: [0, .86, -1.4] }).box(2.06, .24, .22, TRIM, { p: [0, .72, 2.55] }).box(2, .2, .2, TRIM, { p: [0, .68, -2.48] })
      .add(new THREE.TorusGeometry(.33, .14, 6, 12), DARK, { p: [-.25, 1.06, -1.75], r: [Math.PI / 2 - .12, 0, 0] }).box(.62, .42, .5, '#8b6850', { p: [.45, 1.12, -.95] }).cyl(.2, .2, .6, 9, RUSTED, { p: [-.5, 1.2, -.9] });
    b.beam([-.8, .7, 2.72], [-.8, 1.35, 2.68], .09, IRON).beam([.8, .7, 2.72], [.8, 1.35, 2.68], .09, IRON).beam([-.8, 1.32, 2.68], [.8, 1.32, 2.68], .09, IRON).beam([-.8, 1, 2.72], [.8, 1, 2.72], .07, IRON); both(k => { b.box(.14, .3, 1.7, W, { p: [.92 * k, 1.12, -1.4] }).beam([.86 * k, 1.35, -.65], [.8 * k, 2.05, -.75], .08, IRON).beam([.86 * k, 1.35, -2.2], [.8 * k, 2.05, -.75], .07, IRON).box(.05, .4, 1.1, RUSTED, { p: [1.01 * k, .95, .3], r: [0, 0, .04 * k] }).cyl(.07, .07, .16, 8, '#ffe9b8', { p: [.45 * k, 2.06, .55], r: [Math.PI / 2, 0, 0] }); }); b.beam([-.8, 2.05, -.75], [.8, 2.05, -.75], .08, IRON).box(1.3, .06, .07, DARK, { p: [0, 2.0, .55] });
    for (const x of [1, -1]) for (const z of [1.55, -1.55]) b.taper(.26, .34, 1.32, .8, .72, TRIM, { p: [x * .98, 1, z] });
  },
  Rig(b, W) {                                  // the war rig: long bonnet, stacks, a tank on its back and a plough
    b.box(1.5, .35, 8, DARK, { p: [0, .85, -.2] }).taper(1.5, 1, 2.3, .82, .96, W, { p: [0, 1.55, 2.5] }).box(1.3, .95, .14, IRON, { p: [0, 1.5, 3.7] }); for (let i = 0; i < 6; i++) b.box(.07, .85, .08, DARK, { p: [-.5 + i * .2, 1.5, 3.78], ink: false });
    b.box(2.25, 1.2, 1.7, W, { p: [0, 1.65, .55] }).taper(2.15, .85, 1.6, .86, .8, GLASS, { p: [0, 2.6, .55] }, -.08).box(1.95, .14, 1.4, W, { p: [0, 3.06, .5] }).box(1.9, .1, .5, RUSTED, { p: [0, 2.93, 1.32], r: [.35, 0, 0] });
    b.cyl(1.08, 1.08, 3.7, 14, '#b9a88e', { p: [0, 2.1, -2.35], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) b.cyl(1.13, 1.13, .13, 14, i % 2 ? RUSTED : '#8a4526', { p: [0, 2.1, -3.9 + i * 1.02], r: [Math.PI / 2, 0, 0] }); b.box(.8, .1, 3.2, TRIM, { p: [0, 3.2, -2.35] }).box(2.2, .4, .3, TRIM, { p: [0, .9, -4.25] });
    both(k => { b.cyl(.13, .13, 2.9, 9, '#cfc4b4', { p: [1.02 * k, 2.8, -.45] }).cyl(.17, .13, .3, 9, DARK, { p: [1.02 * k, 4.3, -.45] }).box(.75, .16, 2.1, W, { p: [.98 * k, 1.55, 2.55], r: [.05, 0, 0] }).box(.6, .3, 1.5, TRIM, { p: [1.05 * k, .85, .5] }).box(.07, .8, 1.5, RUSTED, { p: [1.16 * k, 1.6, .55], r: [0, 0, .03 * k] }).box(.5, .5, .7, RUSTED, { p: [1.1 * k, 1.1, -1.2] }); });
    b.taper(2.9, 1.05, .3, .9, .4, RUSTED, { p: [0, .85, 4.05], r: [-.25, 0, 0] }); spikesOn(b, 7, 2.5, 1, 4.1, .6); b.skull(0, 2.35, 3.78, 1.1); b.beam([.6, 3.2, -3.6], [.6, 4.6, -3.7], .06, TRIM).box(.7, .45, .03, '#a33a24', { p: [.95, 4.3, -3.7], r: [0, .3, -.1], ink: false });
  },
  Brute(b, W) {                                // monster truck
    b.box(1.5, .25, 4.2, DARK, { p: [0, 1.35, 0] }).box(2, .55, 4.4, W, { p: [0, 1.8, 0] }).taper(1.9, .25, 1.5, .92, .9, W, { p: [0, 2.2, 1.45] }, -.05).taper(1.85, .7, 1.7, .82, .72, GLASS, { p: [0, 2.42, -.05] }, -.06).box(1.55, .1, 1.25, W, { p: [0, 2.8, -.12] }).box(1.7, .1, 1.3, TRIM, { p: [0, 2.08, -1.5] }).box(.7, .35, .7, IRON, { p: [0, 2.42, 1.4] }).box(.5, .16, .3, DARK, { p: [0, 2.68, 1.5] });
    both(k => { b.beam([.55 * k, 1.35, 1.4], [1 * k, .9, 1.7], .13, IRON).beam([.55 * k, 1.35, 1.4], [1 * k, .9, 1.35], .13, IRON).beam([.55 * k, 1.35, -1.4], [1 * k, .9, -1.7], .13, IRON).beam([.55 * k, 1.35, -1.4], [1 * k, .9, -1.35], .13, IRON).cyl(.09, .09, .8, 7, '#d8a23c', { p: [.72 * k, 1.35, 1.55], r: [0, 0, .5 * k] }).cyl(.09, .09, .8, 7, '#d8a23c', { p: [.72 * k, 1.35, -1.55], r: [0, 0, .5 * k] }).box(.05, .45, 2, RUSTED, { p: [1.02 * k, 1.8, -.1] }).beam([.8 * k, 2.1, -1], [.72 * k, 2.9, -.85], .09, IRON).beam([.8 * k, 2.1, -2.1], [.72 * k, 2.9, -.85], .08, IRON); b.taper(.5, .14, 1.5, 1, .8, W, { p: [1.05 * k, 2.08, 1.55] }).taper(.5, .14, 1.5, 1, .8, W, { p: [1.05 * k, 2.08, -1.55] }); });
    b.beam([-.72, 2.9, -.85], [.72, 2.9, -.85], .09, IRON).box(2.1, .3, .24, TRIM, { p: [0, 1.6, 2.35] }); spikesOn(b, 5, 1.7, 1.62, 2.42, .4); b.skull(0, 2.12, 2.3, .9);
  },
  Interceptor(b, W) {                          // low black muscle car with a blower through the bonnet
    b.box(1.8, .2, 4.4, DARK, { p: [0, .42, 0] }).box(1.92, .42, 4.5, W, { p: [0, .72, 0] }).taper(1.86, .16, 1.75, .94, .92, W, { p: [0, .99, 1.32] }, -.04).taper(1.86, .14, 1.05, .94, .85, W, { p: [0, .98, -1.72] }).taper(1.7, .5, 2.05, .76, .55, GLASS, { p: [0, 1.2, -.3] }, -.12).box(1.25, .07, 1.08, W, { p: [0, 1.46, -.42] }).beam([.82, .98, -1.35], [.6, 1.44, -.95], .12, W).beam([-.82, .98, -1.35], [-.6, 1.44, -.95], .12, W);
    b.box(.55, .3, .75, '#cfc4b4', { p: [0, 1.2, 1.2] }).box(.62, .16, .5, DARK, { p: [0, 1.42, 1.28] }).box(.5, .1, .06, '#a33a24', { p: [0, 1.42, 1.55] }).box(1.8, .06, .4, W, { p: [0, 1.32, -2.15], r: [-.12, 0, 0] }).box(1.5, .2, .1, DARK, { p: [0, .74, 2.28] }).box(1.9, .16, .2, TRIM, { p: [0, .5, 2.36] }).box(1.9, .16, .2, TRIM, { p: [0, .52, -2.32] });
    both(k => { b.box(.06, .3, .1, W, { p: [.7 * k, 1.15, -2.15] }); for (let i = 0; i < 4; i++) b.cyl(.055, .055, .42, 7, '#cfc4b4', { p: [1 * k, .62, .95 - i * .2], r: [0, 0, 1 * k] }); b.cyl(.09, .09, 1.7, 8, '#b5aa9b', { p: [1.05 * k, .42, -.2], r: [Math.PI / 2, 0, 0] }).cyl(.2, .2, .75, 9, RUSTED, { p: [.42 * k, 1.2, -1.75], r: [Math.PI / 2, 0, 0] }); for (const z of [1.45, -1.45]) b.taper(.22, .3, 1.1, .7, .75, W, { p: [.92 * k, .88, z] }); });
  },
  Scrapper(b, W) {                             // rusty saloon wearing whatever plates were lying around
    b.box(1.75, .2, 4.4, DARK, { p: [0, .5, 0] }).box(1.9, .5, 4.5, W, { p: [0, .84, 0] }).taper(1.8, .12, 1.4, .94, .94, W, { p: [0, 1.14, 1.5] }).taper(1.75, .6, 2.5, .84, .74, GLASS, { p: [0, 1.38, -.35] }, -.03).box(1.5, .08, 1.85, W, { p: [0, 1.7, -.4] });
    b.box(1.5, .04, .5, IRON, { p: [0, 1.42, .72], r: [.85, 0, 0] }); for (let i = 0; i < 6; i++) b.beam([-.7 + i * .28, 1.14, .98], [-.6 + i * .24, 1.68, .5], .045, IRON, { ink: false }); both(k => { plate(b, .06, .62, .95, [.98 * k, 1.12, .3], [0, 0, .06 * k]); plate(b, .06, .55, 1, [1 * k, 1.02, -.75], [.06, 0, -.03 * k], '#8b8176'); b.box(.05, .1, 1.9, IRON, { p: [.8 * k, 1.5, -.35] }).cyl(.07, .07, 1.3, 7, '#b5aa9b', { p: [.95 * k, 1.35, -1.75], r: [-.5, 0, .2 * k] }); for (const z of [1.45, -1.45]) b.taper(.2, .28, 1.15, .7, .75, RUSTED, { p: [.92 * k, .98, z] }); });
    b.taper(2.15, .55, .24, .94, .5, RUSTED, { p: [0, .72, 2.45], r: [-.2, 0, 0] }); spikesOn(b, 6, 1.9, .8, 2.52, .42); b.box(1.3, .12, 1.3, WOOD, { p: [0, 1.8, -.45] }).add(new THREE.TorusGeometry(.34, .13, 6, 12), DARK, { p: [.25, 1.98, -.2], r: [Math.PI / 2, 0, 0] }).box(.55, .4, .7, '#8b6850', { p: [-.3, 2.02, -.7], r: [0, .2, 0] }).box(1.9, .18, .2, TRIM, { p: [0, .6, -2.35] });
  },
  Buggy(b, W) {                                // tube frame, exposed engine
    b.box(1.2, .12, 3, DARK, { p: [0, .55, 0] }).taper(1, .35, 1.1, .7, .8, W, { p: [0, .82, 1.45] }).box(.5, .5, .5, '#4a3a34', { p: [.32, .9, -.15] }).box(.5, .5, .5, '#4a3a34', { p: [-.32, .9, -.15] }).box(.8, .5, .8, IRON, { p: [0, .95, -1.35] }).box(.5, .2, .5, '#cfc4b4', { p: [0, 1.28, -1.35] }).box(1.3, .06, .9, W, { p: [0, 1.93, -.2] });
    both(k => { const P = [[.5, .75, 1.95], [.72, .95, .85], [.62, 1.88, .3], [.62, 1.9, -.6], [.7, 1.1, -1.85], [.62, .55, -1.9]]; for (let i = 0; i < 5; i++) b.beam([P[i][0] * k, P[i][1], P[i][2]], [P[i + 1][0] * k, P[i + 1][1], P[i + 1][2]], .085, W); b.beam([.72 * k, .95, .85], [.72 * k, .9, -.8], .08, W).beam([.72 * k, .9, -.8], [.62 * k, 1.9, -.6], .08, W).beam([.4 * k, .6, 1.5], [.95 * k, .5, 1.35], .07, IRON).beam([.5 * k, .6, -1.4], [1 * k, .55, -1.35], .09, IRON).cyl(.06, .06, .9, 7, '#cfc4b4', { p: [.3 * k, 1.35, -1.95], r: [-.7, 0, 0] }).cyl(.09, .09, .12, 9, '#ffe9b8', { p: [.35 * k, 2.02, .22], r: [Math.PI / 2, 0, 0] }); });
    b.beam([-.62, 1.88, .3], [.62, 1.88, .3], .08, W).beam([-.62, 1.9, -.6], [.62, 1.9, -.6], .08, W).beam([-.5, .75, 1.95], [.5, .75, 1.95], .09, IRON).add(ico(.2, 1), '#8a7a5a', { p: [.32, 1.45, -.12] }).box(.4, .45, .28, '#6b5a45', { p: [.32, 1.12, -.12] }); b.skull(0, .98, 2.02, .7);
  },
  Rally(b, W) {                                // small hatchback with a big wing and a row of lamps
    b.box(1.72, .2, 3.9, DARK, { p: [0, .5, 0] }).box(1.86, .5, 3.95, W, { p: [0, .84, 0] }).taper(1.78, .14, 1.15, .94, .92, W, { p: [0, 1.15, 1.35] }, -.04).taper(1.74, .56, 2.35, .84, .72, GLASS, { p: [0, 1.36, -.45] }, -.06).box(1.48, .08, 1.68, W, { p: [0, 1.67, -.52] });
    b.box(.34, .03, 1.1, '#a33a24', { p: [0, 1.235, 1.33], ink: false }).box(.34, .03, 1.6, '#a33a24', { p: [0, 1.72, -.52], ink: false }).box(.5, .12, .5, DARK, { p: [0, 1.76, -.3] }).box(1.7, .07, .42, DARK, { p: [0, 1.98, -1.72], r: [-.14, 0, 0] }).box(1.95, .2, .2, TRIM, { p: [0, .56, 2.02] }).box(1.9, .2, .2, TRIM, { p: [0, .58, -2] }).beam([-.75, 1.12, 2.12], [.75, 1.12, 2.12], .08, IRON);
    for (const x of [-.54, -.18, .18, .54]) b.cyl(.15, .15, .12, 9, '#ffe9b8', { p: [x, 1.22, 2.16], r: [Math.PI / 2, 0, 0] });
    both(k => { b.box(.07, .36, .3, DARK, { p: [.72 * k, 1.78, -1.7] }).box(.05, .34, .9, '#fff1c8', { p: [.945 * k, .88, -.1], ink: false }).box(.05, .16, 2.2, RUSTED, { p: [.95 * k, .62, 0] }); for (const z of [1.35, -1.35]) b.taper(.26, .3, 1.16, .7, .74, W, { p: [.92 * k, .96, z] }); }); b.cyl(.09, .09, .4, 8, '#b5aa9b', { p: [.55, .5, -2.05], r: [Math.PI / 2, 0, 0] });
  },
  Hotrod(b, W) {                               // chopped cab, bare engine, fat back wheels
    b.box(.9, .2, 4.3, DARK, { p: [0, .55, .1] }).taper(.95, .8, .3, .82, .8, W, { p: [0, 1, 2.05] }).box(.6, .6, .06, IRON, { p: [0, .98, 2.22] }).box(.62, .5, 1.15, IRON, { p: [0, .92, 1.15] }).box(.5, .22, .6, '#cfc4b4', { p: [0, 1.28, 1.15] }).box(.56, .22, .34, '#a33a24', { p: [0, 1.5, 1.2] });
    b.taper(1.5, .62, 1.75, 1.04, 1, W, { p: [0, .96, -.4] }).taper(1.42, .46, 1.35, .84, .76, GLASS, { p: [0, 1.48, -.45] }, -.05).box(1.22, .09, 1.06, W, { p: [0, 1.73, -.5] }).taper(1.4, .5, 1.15, .8, .7, W, { p: [0, .96, -1.75] }, .08).box(1.1, .1, .1, IRON, { p: [0, .62, -2.42] });
    both(k => { for (let i = 0; i < 4; i++) b.beam([.32 * k, 1.05, 1.55 - i * .26], [.72 * k, .72, 1.4 - i * .26], .09, '#cfc4b4'); b.cyl(.1, .1, 1.9, 8, '#cfc4b4', { p: [.78 * k, .62, .1], r: [Math.PI / 2, 0, 0] }).beam([.3 * k, .55, 1.65], [.95 * k, .45, 1.65], .09, IRON).beam([.4 * k, .6, -1.65], [.95 * k, .58, -1.65], .12, IRON).box(.04, .2, 1.1, '#d8a23c', { p: [.79 * k, 1.02, -.4], ink: false }); }); b.skull(0, 1.5, 2.12, .55);
  },
  Hearse(b, W) {                               // long and low, with somebody's last ride on the roof
    b.box(1.74, .2, 5.3, DARK, { p: [0, .46, 0] }).box(1.9, .5, 5.4, W, { p: [0, .82, 0] }).taper(1.8, .14, 1.55, .95, .94, W, { p: [0, 1.12, 1.85] }, -.03).taper(1.74, .66, 3.55, .86, .9, GLASS, { p: [0, 1.38, -.85] }, .02).box(1.52, .1, 3.15, W, { p: [0, 1.74, -.85] }).box(1.3, .32, .1, IRON, { p: [0, .92, 2.72] });
    for (const z of [.55, -.6, -1.75, -2.5]) both(k => b.beam([.87 * k, 1.05, z], [.76 * k, 1.72, z * .95], .11, W)); b.taper(.75, .34, 2.1, .8, .94, '#6b4a38', { p: [0, 1.98, -.9] }).box(.1, .04, 1.1, '#d8a23c', { p: [0, 2.17, -.9], ink: false }).box(.42, .04, .1, '#d8a23c', { p: [0, 2.17, -.6], ink: false }); both(k => { b.beam([.6 * k, 1.8, -1.95], [.6 * k, 2.05, -1.95], .06, IRON).beam([.6 * k, 1.8, .1], [.6 * k, 2.05, .1], .06, IRON).beam([.6 * k, 2.05, -2], [.6 * k, 2.05, .15], .07, IRON).box(.05, .12, 4.6, '#cfc4b4', { p: [.97 * k, .86, 0] }); for (const z of [1.78, -1.78]) b.taper(.2, .28, 1.15, .7, .75, W, { p: [.92 * k, .94, z] }); });
    b.box(1.95, .18, .2, '#cfc4b4', { p: [0, .56, 2.76] }).box(1.9, .18, .2, '#cfc4b4', { p: [0, .58, -2.76] }); b.skull(0, 1.32, 2.6, .75);
  },
  Camper(b, W) {                               // two-tone van with luggage and a surfboard
    b.box(1.7, .2, 4, DARK, { p: [0, .55, 0] }).box(1.92, .72, 4.15, W, { p: [0, .98, 0] }).taper(1.9, .84, 4.05, .9, .92, '#efe2c6', { p: [0, 1.74, 0] }, -.04).box(1.62, .1, 3.5, '#efe2c6', { p: [0, 2.2, -.04] }).box(1.5, .5, .06, GLASS, { p: [0, 1.76, 1.98], r: [-.12, 0, 0] }).box(1.4, .44, .06, GLASS, { p: [0, 1.76, -1.99], r: [.08, 0, 0] });
    both(k => { for (const z of [1.1, .1, -.95]) b.box(.06, .44, .82, GLASS, { p: [.93 * k, 1.76, z], r: [0, 0, .11 * k] }); b.box(.04, .1, 4, '#cfc4b4', { p: [.98 * k, 1.34, 0] }).beam([.72 * k, 2.4, 1.2], [.72 * k, 2.4, -1.6], .06, IRON); for (const z of [1.2, -.2, -1.6]) b.beam([.72 * k, 2.22, z], [.72 * k, 2.42, z], .06, IRON); for (const z of [1.35, -1.35]) b.taper(.2, .28, 1.15, .7, .75, W, { p: [.94 * k, .96, z] }); });
    b.box(.62, .42, .8, '#8b6850', { p: [-.32, 2.46, .5] }).box(.7, .34, .6, '#a33a24', { p: [.3, 2.42, -.2] }).box(.5, .5, .5, WOOD, { p: [-.35, 2.5, -.7] }).taper(.5, .08, 2.6, .9, .8, '#e0a238', { p: [.35, 2.7, -.3], r: [.03, .08, 0] }).cyl(.42, .42, .16, 12, DARK, { p: [0, 1.05, 2.14], r: [Math.PI / 2, 0, 0] }).box(1.95, .2, .18, TRIM, { p: [0, .62, 2.12] }).box(1.95, .2, .18, TRIM, { p: [0, .62, -2.12] });
  },
  Bus(b, W) {                                  // school bus after the end of the world
    b.box(1.8, .3, 7.8, DARK, { p: [0, .78, 0] }).box(2.3, 1.05, 6.5, W, { p: [0, 1.4, -.55] }).taper(2.3, 1, 6.5, .92, .98, GLASS, { p: [0, 2.4, -.55] }).box(2.14, .18, 6.4, W, { p: [0, 2.95, -.55] }).taper(1.9, .85, 1.35, .84, .92, W, { p: [0, 1.4, 3.3] }, -.05).box(1.4, .6, .1, IRON, { p: [0, 1.35, 4] });
    both(k => { for (let i = 0; i < 7; i++) b.box(.12, 1, .16, W, { p: [1.11 * k, 2.4, 2.6 - i * 1.04], r: [0, 0, .09 * k] }); b.box(.05, .12, 6.4, DARK, { p: [1.17 * k, 1.62, -.55], ink: false }).box(.08, .75, 1.6, RUSTED, { p: [1.16 * k, 2.35, .1], r: [0, 0, .08 * k] }).box(.08, .7, 1.2, '#8b8176', { p: [1.15 * k, 2.35, -2.5], r: [0, 0, .08 * k] }); for (let i = 0; i < 9; i++) b.beam([1.15 * k, 1, 2.2 - i * .62], [1.5 * k, 1.05, 2.2 - i * .62], .07, '#c9bfb0'); for (const z of [2.45, -2.45]) b.taper(.3, .34, 1.5, .8, .8, DARK, { p: [1.05 * k, 1.2, z] }); b.beam([.8 * k, 3.05, 1.8], [.8 * k, 3.5, 1.8], .08, IRON).beam([.8 * k, 3.05, -3], [.8 * k, 3.5, -3], .08, IRON).beam([.8 * k, 3.5, 1.8], [.8 * k, 3.5, -3], .08, IRON); });
    b.box(1.1, .5, 1.2, '#8b6850', { p: [-.15, 3.3, .6] }).cyl(.36, .36, 1, 10, RUSTED, { p: [.35, 3.54, -.9] }).cyl(.36, .36, 1, 10, '#a33a24', { p: [-.4, 3.54, -1.2] }).add(new THREE.TorusGeometry(.42, .17, 6, 12), DARK, { p: [0, 3.2, -2.3], r: [Math.PI / 2, 0, 0] }).taper(2.6, .8, .28, .9, .4, RUSTED, { p: [0, .85, 4.2], r: [-.25, 0, 0] }).box(2.3, .3, .2, TRIM, { p: [0, .8, -3.95] }); spikesOn(b, 6, 2.2, .95, 4.28, .5); b.skull(0, 2, 4.02, 1);
  },
};
/* Life after the end: every vehicle wears scrap somebody found. Measurements per body, in metres:
   w, y, z, d  half width, height, middle and length of the doors      r  height, middle and half width of the roof
   h  height, middle and half width of the bonnet                      e  end of the car: z, height      n  nose: z, height
   g  side windows: half width, height, middle, length                 */
const KIT = {
  Pickup:      { w: 1.0,  y: .98,  z: .28,  d: 1.2, r: [1.97, .07, .72],  h: [1.41, 1.72, .64], e: [-2.5, 1.0],  n: [2.6, .72],  g: [.86, 1.56, .15, 1.3] },
  Rig:         { w: 1.2,  y: 1.62, z: .55,  d: 1.3, r: [3.14, .5, .9],    h: [2.06, 2.5, .5],   e: [-4.42, .95], n: [4.0, .7],   g: [1.02, 2.6, .55, 1.2] },
  Brute:       { w: 1.05, y: 1.8,  z: -.1,  d: 1.3, r: [2.86, -.12, .72], h: [2.33, 1.45, .7],  e: [-2.24, 1.8], n: [2.45, 1.6], g: [.86, 2.42, -.05, 1.2] },
  Interceptor: { w: .98,  y: .74,  z: -.3,  d: 1.3, r: [1.5, -.42, .56],  h: [1.08, 1.4, .68],  e: [-2.4, .7],   n: [2.44, .5],  g: [.76, 1.2, -.35, 1.3] },
  Scrapper:    { w: 1.02, y: .86,  z: -1.5, d: .8,  r: [1.75, -.4, .66],  h: [1.21, 1.6, .7],   e: [-2.4, .8],   n: [2.5, .7],   g: [.82, 1.38, -.35, 1.7] },
  Buggy:       { w: .74,  y: .74,  z: .05,  d: 1.3, r: [1.97, -.2, .55],  h: [1.0, 1.45, .3],   e: [-1.95, .85], n: [2.0, .75],  g: null },
  Rally:       { w: .97,  y: .84,  z: .55,  d: .6,  r: [1.72, -.52, .66], h: [1.23, 1.35, .7],  e: [-2.08, .8],  n: [2.1, .56],  g: [.8, 1.36, -.45, 1.6] },
  Hotrod:      { w: .8,   y: .98,  z: -.5,  d: 1,   r: [1.79, -.5, .55],  h: null,              e: [-2.44, .8],  n: [2.2, .6],   g: [.66, 1.48, -.45, .9] },
  Hearse:      { w: .98,  y: .82,  z: .2,   d: 1.4, r: [1.8, -.85, .72],  h: [1.2, 1.85, .7],   e: [-2.82, .8],  n: [2.84, .56], g: [.84, 1.4, -.85, 2.8] },
  Camper:      { w: .99,  y: .96,  z: -.1,  d: 1.3, r: [2.26, -.04, .74], h: null,              e: [-2.18, 1.1], n: [2.2, .62],  g: null },
  Bus:         { w: 1.18, y: 1.36, z: .8,   d: 1.7, r: [3.05, -.55, 1.0], h: [1.84, 3.3, .7],   e: [-4.02, 1.4], n: [4.1, .8],   g: [1.14, 2.4, -1.2, 1.5] },
};
const LOOSE = [.3, .48, .66, .82];             // damage (0 to 1) at which the loose parts fall off, one group after the other
const PLATES = [RUSTED, '#8b8176', '#b06a3c', '#6f7f78', '#a3452c'];
function wasteland(b, kind, W) {
  const K = KIT[kind], R = rng(VEH_NAMES.indexOf(kind) * 53 + 11), col = () => PLATES[Math.floor(R() * PLATES.length)], big = Math.max(1, K.w), light = '#efe2c6', war = W === PAINTS.Rust ? light : '#a3281c';
  const rivets = (x, y, z, h, d, k) => { for (const a of [1, -1]) for (const c of [1, -1]) b.box(.04, .06, .06, '#d8c8ae', { p: [x + .035 * k, y + a * h * .38, z + c * d * .4], ink: false }); };
  const scrap = (k, y, z, h, d, c, tilt) => { const x = (K.w + .045) * k; b.box(.05, h, d, c, { p: [x, y, z], r: [tilt, 0, .03 * k] }); rivets(x, y, z, h, d, k); };
  // doors: plates that do not match, bolted on crooked
  b.loose = LOOSE[0]; scrap(1, K.y + .06, K.z + K.d * .12, .5 * big, K.d * .72, col(), .07); b.loose = LOOSE[2]; scrap(-1, K.y + .02, K.z - K.d * .1, .46 * big, K.d * .8, col(), -.06); b.loose = 0; scrap(1, K.y - .1, K.z - K.d * .5, .3 * big, K.d * .4, '#8b8176', -.1);
  // spikes along the sills
  both(k => { for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(.06, .34, 5), '#c9bfb0', { p: [(K.w + .17) * k, K.y - .26 * big, K.z + (i / 3 - .5) * K.d], r: [0, 0, -Math.PI / 2 * k] }); });
  // window bars
  if (K.g) both(k => { const [x, y, z, d] = K.g, n = Math.max(3, Math.round(d / .34)); for (let i = 0; i < n; i++) { const q = z + ((i + .5) / n - .5) * d; b.beam([(x + .05) * k, y - .28 * big, q - .08], [(x - .06) * k, y + .28 * big, q + .08], .045, IRON, { ink: false }); } b.beam([(x + .04) * k, y, z - d / 2], [(x + .04) * k, y, z + d / 2], .05, RUSTED); });
  // roof: a patch of sheet iron, and what the driver counts in paint
  const [ry, rz, rw] = K.r; b.loose = LOOSE[3]; b.box(rw * .85, .04, .62, col(), { p: [-rw * .52, ry + .02, rz - .3], r: [.02, .22, .03] }); b.loose = 0; for (let i = 0; i < 4; i++) b.box(.06, .025, .42, war, { p: [rw * .4 + i * .13, ry + .012, rz + .34], r: [0, .1 * (i - 1), 0], ink: false }); b.box(.62, .025, .06, war, { p: [rw * .4 + .2, ry + .02, rz + .34], r: [0, .6, 0], ink: false });
  // bonnet: war paint, a bolted plate
  if (K.h) { const [y, z, w] = K.h; for (const k of [1, -1]) for (let i = 0; i < 3; i++) b.box(.09, .025, .46, i % 2 ? light : war, { p: [(w * .55 + i * .13) * k, y + .006, z - .1 - i * .1], r: [0, .5 * k, 0], ink: false }); b.loose = LOOSE[1]; b.box(w * .8, .045, .55, '#8b8176', { p: [w * .42, y + .03, z + .3], r: [.02, -.2, .02] }); b.loose = 0; }
  // back: fuel cans and a rolled tarp, tied on
  const [ez, ey] = K.e; b.loose = LOOSE[1]; b.box(.34, .44, .2, '#a3281c', { p: [.5, ey + .16, ez - .1], r: [0, 0, .05] }).box(.12, .06, .08, DARK, { p: [.5, ey + .41, ez - .1] }).box(.22, .22, .02, light, { p: [.5, ey + .15, ez - .21], r: [0, 0, .78], ink: false }); b.loose = LOOSE[2]; b.box(.34, .44, .2, '#6f7748', { p: [.12, ey + .15, ez - .1], r: [0, 0, -.04] }).box(.12, .06, .08, DARK, { p: [.12, ey + .4, ez - .1] }); b.loose = 0; b.cyl(.13, .13, .72, 8, '#a08a62', { p: [-.48, ey + .1, ez - .06], r: [0, 0, Math.PI / 2] }).box(.05, .3, .3, DARK, { p: [-.3, ey + .1, ez - .06], ink: false }).box(.05, .3, .3, DARK, { p: [-.66, ey + .1, ez - .06], ink: false });
  // a whip aerial with rags
  const ax = -(K.w - .16), az = Math.max(ez + .35, -3.6), top = ry + 1.05; b.beam([ax, ey + .1, az], [ax - .08, top, az - .3], .045, DARK, { ink: false }); for (let i = 0; i < 4; i++) b.box(.03, .3 - i * .05, .3, i % 2 ? light : '#a3281c', { p: [ax - .08 + (i % 2) * .05, top - .16 - (i % 2) * .05, az - .44 - i * .24], r: [.12 * i, .25 * (i % 2 ? 1 : -1), 0], ink: i < 3 });
  // nose: a slack chain and hazard stripes that have seen better days
  const [nz, ny] = K.n; for (let i = 0; i < 15; i++) { const t = i / 14 - .5; b.add(new THREE.TorusGeometry(.075, .026, 4, 8), '#8f8478', { p: [t * K.w * 1.5, ny + .02 - (.25 - t * t) * .75, nz + .1], r: [i % 2 ? 1.35 : 0, 0, t * 1.1], s: [1.25, .8, 1], ink: false }); } b.loose = LOOSE[0]; for (let i = 0; i < 5; i++) b.box(.15, .15, .04, i % 2 ? DARK : '#e0a238', { p: [-K.w * .7 + i * .15, ny + .06, nz + .03], r: [0, 0, -.06], ink: i === 2 }); b.loose = 0;
}
const LAMPS = { Rally: [.7, .92, 1.99, .95, -1.99], Hotrod: [.62, 1.05, 2.1, .9, -2.35], Hearse: [.78, .95, 2.72, .95, -2.72], Camper: [.7, 1.05, 2.1, 1.05, -2.09], Bus: [.72, 1.4, 4.0, 1.3, -3.82], Pickup: [.72, 1.06, 2.54, 1.05, -2.44], Rig: [.95, 1.75, 3.63, 1, -4.42], Brute: [.75, 1.85, 2.22, 1.85, -2.22], Interceptor: [.7, .8, 2.28, .78, -2.27], Scrapper: [.72, .98, 2.27, .92, -2.27], Buggy: [.3, .95, 2.02, 1.02, -1.92] };
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const MOUNT = { Pickup: .05, Rig: .5, Brute: -.1, Interceptor: -.42, Scrapper: -.1, Buggy: -.2, Rally: -.45, Hotrod: -.5, Hearse: .35, Camper: 1.35, Bus: 1.75 }, ROOF = {};   // where on the roof the guns stand
/* What every gun stands on, built from the parts and paint of the body. b = turning base, W = paint */
const FWD = [Math.PI / 2, 0, 0], CHROME = '#cfc4b4', GOLD = '#d8a23c', RED = '#a33a24', HOLE = '#1f1b1e', TIP = '#d8412f';
const tube = (l, x, y, z, r, tip = TIP) => l.cyl(r, r, .05, 9, HOLE, { p: [x, y, z], r: FWD, ink: false }).cyl(.01, r * .72, .17, 8, tip, { p: [x, y, z + .06], r: FWD, ink: false });
const GUNSTYLE = {
  Pickup(b, W) {
    b.cyl(.42, .5, .12, 10, DARK, { p: [0, .06, 0] }).cyl(.13, .16, .5, 8, IRON, { p: [0, .3, 0] }).beam([-.62, .5, 0], [.62, .5, 0], .12, IRON).beam([-.3, .1, -.3], [-.55, .5, 0], .08, IRON).beam([.3, .1, -.3], [.55, .5, 0], .08, IRON);
  },
  Rig(b, W) {
    b.cyl(.62, .7, .16, 12, RUSTED, { p: [0, .08, 0] }).cyl(.34, .42, .34, 8, DARK, { p: [0, .3, 0] }).box(1.3, .18, .4, IRON, { p: [0, .5, 0] });
  },
  Brute(b, W) {
    b.cyl(.5, .6, .14, 12, IRON, { p: [0, .07, 0] }).box(.9, .14, .5, W, { p: [0, .56, 0] }); for (const x of [-.32, .32]) for (const z of [-.16, .16]) { b.cyl(.075, .075, .42, 7, GOLD, { p: [x, .33, z] }); for (const y of [.2, .32, .44]) b.cyl(.1, .1, .035, 7, DARK, { p: [x, y, z], ink: false }); }
  },
  Camper(b, W) {
    b.cyl(.5, .5, .1, 14, CHROME, { p: [0, .05, 0] }).cyl(.2, .24, .4, 10, '#efe2c6', { p: [0, .28, 0] }).box(1.1, .12, .3, '#efe2c6', { p: [0, .5, 0] });
  },
  Bus(b, W) {
    b.cyl(.62, .68, .14, 12, DARK, { p: [0, .07, 0] }).cyl(.4, .46, .3, 10, W, { p: [0, .29, 0] }).box(1.3, .14, .42, DARK, { p: [0, .49, 0] });
  },
  Interceptor(b, W) {
    b.cyl(.46, .56, .1, 12, DARK, { p: [0, .05, 0] }).taper(1.15, .2, .6, .8, .7, W, { p: [0, .2, -.05] });
  },
  Scrapper(b, W) {
    b.add(new THREE.TorusGeometry(.42, .13, 6, 12), DARK, { p: [0, .12, 0], r: FWD }).cyl(.22, .28, .4, 7, IRON, { p: [0, .28, 0] }).box(1.15, .13, .3, RUSTED, { p: [0, .5, 0], r: [0, .06, .04] });
  },
  Rally(b, W) {
    b.cyl(.44, .48, .1, 14, DARK, { p: [0, .05, 0] }).taper(1.05, .18, .4, .85, .8, W, { p: [0, .26, 0] }).cyl(.16, .2, .2, 10, DARK, { p: [0, .15, 0] }); for (const x of [-.12, .12]) b.cyl(.1, .1, .09, 9, '#ffe9b8', { p: [x, .42, .24], r: FWD });
  },
  Hotrod(b, W) {
    b.cyl(.4, .46, .1, 14, CHROME, { p: [0, .05, 0] }).cyl(.14, .18, .34, 10, W, { p: [0, .24, 0] }).cyl(.07, .07, 1.05, 8, CHROME, { p: [0, .44, 0], r: [0, 0, Math.PI / 2] });
  },
  Hearse(b, W) {
    b.cyl(.46, .52, .1, 12, DARK, { p: [0, .05, 0] }).cyl(.16, .22, .34, 8, CHROME, { p: [0, .26, 0] }).box(1.1, .1, .3, W, { p: [0, .46, 0] });
  },
  Buggy(b, W) {
    b.cyl(.36, .4, .08, 10, DARK, { p: [0, .04, 0] }); for (const k of [1, -1]) b.beam([.3 * k, .06, .24], [.42 * k, .46, 0], .07, W).beam([.3 * k, .06, -.24], [.42 * k, .46, 0], .07, W); b.beam([-.62, .46, 0], [.62, .46, 0], .08, W);
  },
};
/* Damage: one number per car, 0 = fine and 1 = about to blow. The shader buckles the body, drops the loose parts, and adds rust, soot, bullet holes and cracked glass */
const GLSL_DENT = `attribute float aLoose; uniform float uDmg;
  vec3 wreckage(vec3 p){ float a = uDmg*uDmg*.45 + uDmg*.55; if (aLoose > 0.) { if (uDmg > aLoose) return vec3(0., .9, 0.); p.y -= .22*smoothstep(aLoose - .16, aLoose, uDmg); }
    return p + a*vec3(.10*sin(p.y*3.7 + p.z*2.3 + 1.), .09*sin(p.x*2.9 + p.z*2.6 + 2.) - .05*smoothstep(1., 2.6, abs(p.z)), .08*sin(p.x*3.3 + p.y*2.7)); }`;
const wreckMat = dmg => { const m = grime(new THREE.MeshToonMaterial({ vertexColors: true })), base = m.onBeforeCompile; m.customProgramCacheKey = () => 'car'; m.onBeforeCompile = sh => { base(sh); sh.uniforms.uDmg = dmg;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_DENT).replace('vOb = position;', 'vOb = position; transformed = wreckage(transformed);');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDmg;').replace('#include <color_fragment>', `#include <color_fragment>
    { vec3 q = vOb, N = abs(normalize(cross(dFdx(q), dFdy(q)))); vec2 u = N.y > .6 ? q.xz : N.x > .6 ? q.zy : q.xy; float soft = clamp(1.4 - fwidth(u.x)*9. - fwidth(u.y)*9., 0., 1.);
      float a = vn(u*1.35 + q.y*.7 + 3.), c = vn(u*6.3 + 11.), n = a*.68 + c*.32, glass = 1. - step(.035, distance(vColor.rgb, vec3(.0331,.0561,.0685))), paint = 1. - glass;
      float rust = smoothstep(.665 - .20*uDmg, .69 - .20*uDmg, n)*paint; diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.30,.115,.045), vec3(.16,.06,.03), step(.5, c)), rust*.86);
      float soot = smoothstep(.60, .44, vn(u*.8 + 19.)*.7 + vn(u*2.7)*.3 + (1. - uDmg)*.46 - .07*smoothstep(.3, 2.2, q.z)); diffuseColor.rgb *= 1. - .74*soot;
      vec2 g = u*2.1, i = floor(g), f = fract(g) - .5; vec2 h = fract(sin(vec2(dot(i, vec2(127.1,311.7)), dot(i, vec2(269.5,183.3))))*43758.5453); float hole = length(f - (h - .5)*.55)/2.1, on = step(h.x*1.5 + .10 + .5*step(.52, a), uDmg)*soft; hole += (c - .5)*.05;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50,.44,.37), on*step(hole, .072)*paint); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), on*step(hole, .050));
      float w = min(abs(vn(u*2.3 + 5.) - .5), abs(vn(u*3.1 + 40.) - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.70,.70), glass*step(w, .004 + .009*uDmg)*soft*smoothstep(.22, .3, uDmg)); }`);
  }; return m; };
const wreckInk = dmg => { const m = inkMat.clone(); m.uniforms.width = inkMat.uniforms.width; m.uniforms.uDmg = dmg; m.vertexShader = GLSL_DENT + inkMat.vertexShader.replace('vec4(position, 1.)', 'vec4(wreckage(position), 1.)'); return m; };
function batter(F, dt) {                       // called every frame for every car near you
  const r = F.rig; if (!r || F.dead) return; const want = clamp(1 - F.hp / F.max, 0, 1), was = r.dmg.value, T = F.T; r.dmg.value = Math.abs(want - was) < .002 ? want : was + (want - was) * damp(want > was ? 9 : 4, dt); const d = r.dmg.value; r.lamps.visible = d < .72 || (d < .9 && Math.sin(now() * 31) + Math.sin(now() * 17) > -.4);
  if (Math.hypot(T.x - truck.x, T.z - truck.z) > 160 || (on(F, 'invis') && !F.me)) return;
  LOOSE.forEach((k, i) => { if (was <= k && d > k) { for (let n = 0; n < 5; n++) Smash.piece(T.x, T.y + 1 + Math.random(), T.z, T.vx * .5 + (Math.random() - .5) * 9, 3 + Math.random() * 4, T.vz * .5 + (Math.random() - .5) * 9, .45, n % 2 ? PAINTS[F.paint] : PLATES[(i + n) % PLATES.length]); Sound.crash(.4, null, clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 90, 0, 1) * .6); } });
  const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), z = F.V.wb * (F.kind === 'Buggy' || F.kind === 'Camper' ? -.9 : .75), x = T.x + sn * z, q = T.z + cs * z, y = T.y + r.turretY * .72;   // smoke from the engine, then fire
  if (d > .38 && Math.random() < dt * (d > .6 ? 20 : 9)) { const c = d > .6 ? .17 : .5; Dust.emit(x, y, q, T.vx * .3, 2.6, T.vz * .3, { life: d > .6 ? 1.5 : 1, size: .8, grow: 1.6, alpha: d > .6 ? .6 : .4, gravity: 0, drag: .8, color: [c, c * .93, c * .9] }); }
  if (d > .74 && Math.random() < dt * 45) { const k = Math.random(); Dust.emit(x + (Math.random() - .5) * .8, y - .1, q + (Math.random() - .5) * .8, T.vx * .75, 2.4 + k * 2, T.vz * .75, { life: .22 + k * .2, size: .75, grow: -.9, alpha: 1, gravity: 0, drag: .6, color: k > .5 ? [1, .72, .2] : [1, .36, .08] }); }
}
/* What each gun looks like. g = the gun, x = 0 is its middle, +z is forward. Returns [height, length, spinning part] */
const GUNS3D = {
  Pickup(g, W) { g.box(.34, .34, .8, DARK, { p: [0, .66, -.1] }).box(.36, .3, .4, '#6d7a45', { p: [.38, .6, -.14] }).taper(1, .62, .07, .82, 1, W, { p: [0, .76, .34], r: [-.14, 0, 0] }); return [.66, 1.6, [5, .1, .04, 1.25, '#6f6a6c', IRON]]; },
  Rig(g) {                                     // rocket launcher: a fat tube with the next rocket looking out, spare rockets on both sides
    g.box(1.1, .3, 1.5, RUSTED, { p: [0, .62, -.1] }).cyl(.46, .46, 2.5, 14, '#5d6b43', { p: [0, 1.02, .35], r: FWD }).cyl(.62, .46, .5, 14, DARK, { p: [0, 1.02, -1.1], r: [-Math.PI / 2, 0, 0] }).cyl(.53, .53, .2, 14, GOLD, { p: [0, 1.02, 1.55], r: FWD }).cyl(.53, .53, .16, 14, DARK, { p: [0, 1.02, .2], r: FWD }).cyl(.4, .4, .1, 14, HOLE, { p: [0, 1.02, 1.63], r: FWD, ink: false });
    g.cyl(.3, .3, .7, 12, '#efe2c6', { p: [0, 1.02, 1.75], r: FWD }).cyl(.03, .3, .62, 12, RED, { p: [0, 1.02, 2.4], r: FWD }).box(.3, .34, .4, DARK, { p: [.55, 1.42, .1] }).cyl(.11, .11, .1, 9, '#7fc4d6', { p: [.55, 1.44, .33], r: FWD });
    for (const s of [1, -1]) { g.cyl(.2, .2, 1.3, 10, '#efe2c6', { p: [.82 * s, .72, .05], r: FWD }).cyl(.02, .2, .42, 10, RED, { p: [.82 * s, .72, .9], r: FWD }).cyl(.21, .21, .12, 10, RED, { p: [.82 * s, .72, -.35], r: FWD }); for (const r of [0, Math.PI / 2]) g.box(.58, .04, .3, RED, { p: [.82 * s, .72, -.55], r: [0, 0, r + .78] }); } return [1.02, 2.3];
  },
  Brute(g, W) {                                // canister thrower: one short wide tube over a drum full of canisters
    g.box(.9, .4, .8, W, { p: [0, .74, -.35] }).cyl(.36, .3, 1.15, 12, IRON, { p: [0, .92, .5], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.43, .43, .18, 12, GOLD, { p: [0, 1.0, 1.02], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.3, .3, .2, 12, HOLE, { p: [0, 1.005, 1.04], r: [Math.PI / 2 - .16, 0, 0], ink: false }).cyl(.52, .52, .5, 12, DARK, { p: [0, 1.2, -.4], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; for (const s of [1, -1]) g.cyl(.13, .13, .16, 8, i % 2 ? GOLD : '#c8321f', { p: [.27 * s, 1.2 + Math.sin(a) * .33, -.4 + Math.cos(a) * .33], r: [0, 0, Math.PI / 2] }); } for (const s of [1, -1]) g.cyl(.16, .16, .5, 9, '#c8321f', { p: [.62 * s, .72, -.2] }).cyl(.17, .17, .09, 9, GOLD, { p: [.62 * s, .74, -.2], ink: false }); return [.98, 1.15];
  },
  Camper(g) {
    g.box(1.15, .5, .9, '#8b6850', { p: [0, .78, -.15] }).box(1.18, .07, .93, CHROME, { p: [0, .78, -.15] }).box(.3, .06, .1, DARK, { p: [0, 1.07, -.15] }).taper(.3, 1.2, .07, .35, 1, GOLD, { p: [.72, 1, -.2], r: [-.16, 0, -.1] });
    ['#d8412f', '#e0a238', '#3f8f8a', '#f7efdf', '#5078a8'].forEach((c, i) => { const x = (i - 2) * .21; g.cyl(.095, .095, 1, 9, c, { p: [x, .82, .45], r: FWD }); tube(g, x, .82, .97, .085, c); }); return [.82, 1.1];
  },
  Bus(g, W) {
    g.box(1.5, .4, .95, W, { p: [0, .72, -.1] }).box(1.53, .09, .98, DARK, { p: [0, .72, -.1], ink: false }); for (const x of [-.5, 0, .5]) { g.cyl(.24, .24, 1.1, 12, '#5b5456', { p: [x, 1.12, .15], r: [.7, 0, 0] }).cyl(.29, .29, .14, 12, DARK, { p: [x, 1.51, .47], r: [.7, 0, 0] }).cyl(.2, .2, .16, 12, HOLE, { p: [x, 1.515, .475], r: [.7, 0, 0], ink: false }); } return [1.5, .55];
  },
  Interceptor(g, W) { g.taper(.95, .26, 1.1, .75, .75, W, { p: [0, .4, -.05] }).box(.06, .03, .9, RED, { p: [0, .54, -.1], ink: false }); for (const x of [-.26, .26]) g.cyl(.065, .085, 1.4, 8, CHROME, { p: [x, .42, .85], r: FWD }).cyl(.12, .12, .24, 8, DARK, { p: [x, .42, 1.5], r: FWD }).cyl(.15, .15, .3, 8, DARK, { p: [x, .42, .45], r: FWD }); return [.42, 1.65]; },
  Scrapper(g) {
    g.box(1.05, .09, 1.45, IRON, { p: [0, .58, .15] }).box(.7, .09, .9, RUSTED, { p: [0, .9, -.15], r: [0, .05, 0] }).box(.1, .16, 1.4, RUSTED, { p: [.5, .66, .15] }).box(.1, .16, 1.4, '#8b8176', { p: [-.5, .66, .15] }).cyl(.2, .2, .4, 9, IRON, { p: [0, .98, -.4] }).box(.3, .3, .3, '#8b6850', { p: [.66, .7, -.45], r: [0, .3, 0] }); return [.74, 1.2, 'saw'];
  },
  Rally(g, W) { g.taper(.36, .32, 1.05, .8, .85, W, { p: [0, .56, -.05] }).box(.1, .03, .85, RED, { p: [0, .735, -.05], ink: false }).cyl(.05, .065, 1.15, 8, DARK, { p: [0, .57, .95], r: FWD }).cyl(.095, .095, .26, 8, '#8d929a', { p: [0, .57, 1.5], r: FWD }).cyl(.07, .07, .4, 8, DARK, { p: [0, .84, -.05], r: FWD }).box(.05, .3, .35, '#fff1c8', { p: [.2, .54, -.2] }); return [.57, 1.65]; },
  Hotrod(g, W) {                               // burning oil thrower: two black oil drums, a pump and a wide nozzle that drips
    for (const x of [-.31, .31]) g.cyl(.27, .27, .9, 12, '#2a2426', { p: [x, .74, -.45], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.2], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.7], r: FWD }).cyl(.05, .05, .5, 7, CHROME, { p: [x * .5, .68, .15], r: FWD });
    g.cyl(.12, .16, 1, 10, IRON, { p: [0, .66, .55], r: FWD }).cyl(.3, .14, .36, 12, DARK, { p: [0, .66, 1.15], r: FWD }).cyl(.24, .24, .37, 12, HOLE, { p: [0, .66, 1.16], r: FWD, ink: false }).cyl(.02, .1, .34, 7, '#ffb23e', { p: [0, .46, 1.34], ink: false }).cyl(.05, .02, .22, 7, '#2a2426', { p: [0, .38, 1.2], ink: false }).skull(0, 1.05, .1, .38); return [.66, 1.4];
  },
  Hearse(g) {
    g.taper(.6, .4, .6, .86, 1, '#6b4a38', { p: [0, .76, .3] }).taper(.6, .4, .95, .8, .92, '#6b4a38', { p: [0, .76, -.4] }).box(.66, .05, 1.4, '#54382a', { p: [0, .56, -.08] }).box(.08, .03, .8, GOLD, { p: [0, .97, -.3], ink: false }).box(.32, .03, .08, GOLD, { p: [0, .97, -.12], ink: false });
    g.cyl(.065, .1, 2.4, 10, DARK, { p: [0, .78, 1.6], r: FWD }).cyl(.12, .12, .3, 10, CHROME, { p: [0, .78, 2.75], r: FWD }).cyl(.085, .085, .7, 10, GOLD, { p: [0, 1.12, .3], r: FWD }).cyl(.11, .11, .1, 10, DARK, { p: [0, 1.12, .66], r: FWD }).beam([0, .95, .15], [0, 1.1, .15], .06, CHROME).beam([0, .95, .45], [0, 1.1, .45], .06, CHROME); return [.78, 2.95];
  },
  Buggy(g, W) { g.box(.22, .22, .55, IRON, { p: [0, .6, -.1] }).box(.26, .22, .28, '#4a3a34', { p: [.24, .56, -.12] }); for (const x of [-.18, .18]) g.beam([x, .76, -.3], [x, .76, .45], .05, W).beam([x, .76, .45], [x, .5, .45], .05, W); g.beam([-.18, .76, .45], [.18, .76, .45], .05, W); return [.6, 1.25, [4, .065, .03, .9, '#8d8785', IRON]]; },
};
function mountGuns(R, kind, add) {
  const z = MOUNT[kind], W = PAINTS[R.paint] || PAINTS.White; if (!ROOF[kind]) { R.body.updateMatrixWorld(true); const h = new THREE.Raycaster(new V3(.02, 9, z), new V3(0, -1, 0)).intersectObject(R.body.children[0], false)[0]; ROOF[kind] = h ? h.point.y : 1.8; }
  const t = R.turret = new THREE.Group(), gun3 = R.gun3 = new THREE.Group(), foot = new Builder(), g = new Builder(), k = R.gunScale = { Rig: 1.35, Bus: 1.2, Brute: 1.2, Buggy: .95 }[kind] || 1.1;
  t.position.set(0, ROOF[kind], z); t.scale.setScalar(k); R.turretY = ROOF[kind]; R.turretZ = z; R.body.add(t); t.add(gun3); R.arms = [gun3, gun3]; R.barrels = new THREE.Group();
  GUNSTYLE[kind](foot, W); const [y, len, spin] = GUNS3D[kind](g, W); R.gunY = y; R.gunLen = len; add(foot, R.mat, t); add(g, R.mat, gun3); R.barrels.position.set(0, y, 0); gun3.add(R.barrels); R.saw = spin === 'saw';
  if (R.saw) { R.barrels.position.z = .55; const q = new Builder(); q.cyl(.47, .47, .06, 14, '#7a3d1c', {}).cyl(.3, .3, .075, 12, '#a3582c', { ink: false }).cyl(.12, .12, .08, 8, RED, { ink: false }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.box(.17, .06, .17, '#4a2412', { p: [Math.sin(a) * .5, 0, Math.cos(a) * .5], r: [0, a + .6, 0], ink: false }); } add(q, propMat, R.barrels); }
  else if (spin) { const [n, r, w, l, metal, ring] = spin, q = new Builder(); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.cyl(w, w, l, 6, metal, { p: [Math.cos(a) * r, Math.sin(a) * r, .3 + l / 2], r: FWD, ink: false }); } for (const f of [.42, .95]) q.cyl(r + w * 1.4, r + w * 1.4, .09, 10, ring, { p: [0, 0, .3 + l * f], r: FWD }); add(q, propMat, R.barrels); }
}
function makeRig(kind, paint) {                // builds one vehicle; other players get one each
  const V = VEH[kind], rig = { root: new THREE.Group(), body: new THREE.Group(), wheels: [], brakeMat: null, paint, kind, V, dmg: { value: 0 } }, b = new Builder(), W = PAINTS[paint] || PAINTS.White; BODIES[kind](b, W); wasteland(b, kind, W); rig.mat = wreckMat(rig.dmg); rig.ink = wreckInk(rig.dmg);
  const add = (q, mat, parent = rig.body) => { const m = new THREE.Mesh(q.geo || (q.geo = q.build()), mat); m.castShadow = m.receiveShadow = true; parent.add(m); if ((mat === propMat || mat === rig.mat) && q.ipos.length) { const i = new THREE.Mesh(q.edge || (q.edge = q.hull()), mat === propMat ? inkMat : rig.ink); i.name = 'ink'; i.visible = INK; parent.add(i); } return m; };
  b.geo = b.build(); b.geo.setAttribute('aLoose', new THREE.Float32BufferAttribute(b.lo, 1)); b.edge = b.hull(); b.edge.setAttribute('aLoose', new THREE.Float32BufferAttribute(b.ilo, 1)); add(b, rig.mat); const [lx, ly, lz, by, bz] = LAMPS[kind];
  rig.lamps = add(new Builder().box(.34, .18, .06, '#fff1c8', { p: [lx, ly, lz] }).box(.34, .18, .06, '#fff1c8', { p: [-lx, ly, lz] }), glowMat);
  rig.brakeMat = new THREE.MeshBasicMaterial({ color: '#8d2a22' }); const bx = kind === 'Buggy' ? .35 : kind === 'Hotrod' ? .5 : .8; add(new Builder().box(.24, .18, .06, '#fff', { p: [bx, by, bz] }).box(.24, .18, .06, '#fff', { p: [-bx, by, bz] }), rig.brakeMat);
  const wheel = (r, w) => { const q = new Builder(), k = r / .5, S = [0, 0, Math.PI / 2]; q.cyl(r, r, w, 16, '#343034', { r: S }).cyl(r * .56, r * .56, w + .03, 9, '#a5774f', { r: S, ink: false }).cyl(r * .34, r * .34, w + .05, 6, '#d8c8ae', { r: S, ink: false }).cyl(r * .13, r * .13, w + .09, 6, RUSTED, { r: S, ink: false }); const n = Math.round(9 * Math.sqrt(k)); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.box(w + .02, .08 * k, .17 * k, '#443e42', { p: [0, Math.cos(a) * r, Math.sin(a) * r], r: [a, 0, 0], ink: r > .7 }); } return q; };
  const F = wheel(V.wrF || V.wr, V.tyre * (V.wrF ? .7 : 1)), Q = V.wrF ? wheel(V.wr, V.tyre) : F, spots = [[V.tw, V.wb], [-V.tw, V.wb], [V.tw, -V.wb], [-V.tw, -V.wb]]; if (V.six) spots.push([V.tw, -V.wb + V.wr * 2.15], [-V.tw, -V.wb + V.wr * 2.15]);
  spots.forEach(([x, z], i) => { const r = i < 2 ? V.wrF || V.wr : V.wr, pivot = new THREE.Group(), spin = new THREE.Group(); pivot.position.set(x, r, z); rig.root.add(pivot); pivot.add(spin); add(i < 2 ? F : Q, propMat, spin); rig.wheels.push({ pivot, spin, x, z, r }); });   // front left, front right, rear left, rear right, extras
  mountGuns(rig, kind, add); rig.root.add(rig.body); rig.root.rotation.order = 'YXZ'; scene.add(rig.root); return rig;
}
function dropRig(rig) { scene.remove(rig.root); rig.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); rig.brakeMat.dispose(); rig.mat.dispose(); rig.ink.dispose(); }
let INK = true, rig = null;
function setVehicle(kind, paint) {             // swap what you are driving
  car = VEH[kind]; Object.assign(DRIVE, CONFIG.truck, { topSpeed: car.top, boostSpeed: car.boost, engine: car.engine, brake: CONFIG.truck.brake * car.stop, boostEngine: CONFIG.truck.boostEngine * car.engine / CONFIG.truck.engine, weight: car.weight }); if (rig) dropRig(rig); rig = makeRig(kind, paint);
}
setVehicle(VEH_NAMES[0], PAINT_NAMES[0]);

function setTruck(x, z, yaw) {                 // put the truck somewhere, standing still and upright
  Object.assign(truck, { x, z, yaw, vx: 0, vy: 0, vz: 0, yawRate: 0, slide: 0, heaveV: -1.5, grounded: true, airTime: 0, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0 });
  truck.groundY = truck.y = truck.fly = supportAt(x, z, 1e3); cam.yaw = yaw; Tracks.lift();
}
const Help = {                                 // worked out once per frame for your own car
  on: false, rate: 0, push: 0, nx: 0, nz: 0,
  update() {
    this.on = false; this.push = this.rate = 0; const T = truck; if (!CONFIG.steering.help || !Race.on || game.mode !== 'play' || Me.dead) return; const q = lapNear(T.x, T.z), C = q.cut, W = LAP.w, edge = C ? q.dist < W ? (q.dist / W - 1) * C.w : q.dist - W : q.dist - W; if (edge > 9) return;
    const s = q.s, side = q.side, w = Race.way(q), a = wrapPi(w - T.yaw); if (Math.abs(a) > 1) return; this.on = true; const v = T.speed, k = C ? clamp(wrapPi(cutAt(C, (s - C.from) / (C.to - C.from) * C.len + 14)[2] - w) / 14, -.02, .02) : lapAt(s + 8)[3];
    this.rate = k * v * .55 + (input.steer ? 0 : clamp(a, -.3, .3) * 1.1);
    const e = edge + (C ? 2 : 4), mouth = C ? 0 : lapCut(T.x, T.z), sg = Math.sign(side) || 1; this.nx = -Math.cos(w) * sg; this.nz = Math.sin(w) * sg; if (e > 0 && !(mouth && mouth.cut && mouth.dist < mouth.cut.w + 5)) { const f = Math.min(1, e / 5); if (T.vx * this.nx + T.vz * this.nz < 2) { this.push = 30 * f; this.rate -= sg * .5 * f; } }
  },
};
let lastReset = -1e9;
function resetTruck() {                        // R: stand the truck up; press again (or in the sea) for the nearest road
  const now = performance.now(), again = now - lastReset < 2500; lastReset = now; if (!again && truck.depth < .5) { setTruck(truck.x, truck.z, truck.yaw); return; }
  if (Pit.on) { Me.fell = [truck.x, truck.z]; setTruck(...Pit.back(Me)); Me.fell = null; cam.init = false; updateChunks(true); return; }
  if (Race.on && Me.prog !== null) { setTruck(...Race.back(Me).slice(0, 3)); cam.init = false; updateChunks(true); return; }
  let best = null, bd = 1e18; for (const R of ROADS) R.pts.forEach((p, i) => { const d = (p.x - truck.x) ** 2 + (p.z - truck.z) ** 2; if (d < bd && !campAt(p.x, p.z, 4)) { bd = d; const q = R.pts[(i + 1) % R.pts.length]; best = [p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)]; } });
  setTruck(...best); cam.init = false; updateChunks(true);
}

function surfaceAt(T, x, z, y) {
  const S = CONFIG.surfaces, d = inland(x, z); T.depth = d < 70 ? Math.max(0, swash(x, z, uTime.value) - y) : 0;
  if (T.depth > 0.05) return S.water; if (d < 70 && y < 0.40) return S.wet; if (y > groundAt(x, z) + .25) return S.ramp;
  if (roadNear(x, z).dist < ROAD || campAt(x, z)) return S.trail; if (d < 45) return S.sand;
  weigh(x, z); return W[BONE] > .5 ? S.pan : S.sand;
}

/* Momentum: 0..1, fills while the throttle stays down. The heavier the vehicle, the longer that takes and the more speed it adds */
const heavy = V => clamp(Math.log(V.weight / .9) / Math.log(9.5 / .9), 0, 1);
function momentum(T, V, h, gas, vF) {          // returns the extra top speed in m/s
  const H = heavy(V), base = V.top / 3.6; let m = T.mom || 0;
  if (gas && vF > base * .45 * (1 + m * .5)) m += h / (3 + 5 * H); else if (!gas) m -= h / (1.5 + 4 * H); else m -= h * 1.2;
  T.mom = clamp(m, 0, 1); return T.mom * H * CONFIG.truck.momentum / 3.6;
}
/* ---- moves: Q and E. Most cars roll to the side, the heavy ones throw their shoulder at whoever stands there. Both shake off canisters ---- */
const HOP = {
  go(F, side) {                                // side: 1 = left, -1 = right. The heavier the car, the shorter the hop
    const T = F.T, H = CONFIG.moves.roll, t = now(), sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), w = 1 / Math.sqrt(1 + heavy(F.V) * 1.2); if (!T.grounded || t < (T.hopNext || 0) || F.dead) return false;
    T.vx += cs * H.side * side * w; T.vz -= sn * H.side * side * w; T.vy = H.up * (.55 + .45 * w); T.fly = T.y + .16; T.grounded = false; T.airTime = 0; T.hopNext = 1e9; T.hop = { b: -side, k: 0 }; T.yawRate *= .3;
    const near = clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (near) { Sound.blip('sine', 130, 360, .16, .28 * near); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; Dust.puff(T.x + Math.cos(a), T.y + .2, T.z + Math.sin(a), Math.cos(a) * 5 - T.vx * .2, 1.2, Math.sin(a) * 5 - T.vz * .2, .9, T.surface?.color || DUST); } } return true;
  },
  turn(T, h) { const q = T.hop; q.k = Math.min(1, q.k + h / CONFIG.moves.roll.seconds); T.flip = 0; T.barrel = q.b * q.k * q.k * (3 - 2 * q.k) * TAU; if (q.k >= 1) { T.barrel = 0; T.hop = null; } },
  land(T) { if (!(T.hopNext > 1e8)) return false; T.hopNext = now() + (T.fighter?.V.roll || 1.3); if (T.hop) { T.hop = null; T.barrel = wrapPi(T.barrel); } return true; },   // true when it was a roll and not a jump
};
const Move = {
  side: 0, at: -1e9,
  press(side) { this.side = side; this.at = now(); },
  mine() { if (!this.side) return; if (now() - this.at > .2) { this.side = 0; return; } if (!Me.dead && !Battle.held() && this.go(Me, this.side)) this.side = 0; },   // pressed a little early, just before landing, still counts
  ready(F) { return F.T.grounded && now() >= (F.V.move === 'shove' ? F.shv?.next || 0 : F.T.hopNext || 0); },
  go(F, side) { const ok = F.V.move === 'shove' ? this.shove(F, side) : HOP.go(F, side); if (ok && Hazard.shake(F, side)) Net.cast('u', [F.id, side]); return ok; },
  clear(F) { F.shv = null; F.T.hop = null; F.T.hopNext = 0; },
  // --- the shoulder shove: the car throws itself sideways on its wheels. It dodges, takes far less damage for a moment and knocks away whatever stands there ---
  shove(F, side) {
    const t = now(), T = F.T, V = F.V, C = CONFIG.moves.shove; if (!T.grounded || F.dead || t < (F.shv?.next || 0)) return false; F.shv = { side, age: 0, next: t + C.seconds + V.roll, hit: false, vF: 0 }; F.fx.guard = t + C.guard;
    const near = clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (F.me) cam.shake = Math.max(cam.shake, .2); if (!near) return true; Sound.thud(.8 * near); Sound.blip('sawtooth', 70, 120, .22, .2 * near);
    const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (let i = 0; i < 16; i++) { const l = (i / 15 - .5) * 2 * V.hl, a = V.tw * -side; Dust.puff(T.x + sn * l + cs * a, T.y + .2, T.z + cs * l - sn * a, -cs * side * 6 + (Math.random() - .5) * 3, 1.5, sn * side * 6 + (Math.random() - .5) * 3, 1, DUST); } return true;
  },
  before(F, h) {                               // before a physics step: hold the sideways speed
    const q = F.shv; if (!q || !q.side) return; const T = F.T, C = CONFIG.moves.shove, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vL = T.vx * cs - T.vz * sn, k = q.age / C.seconds, want = C.speed * q.side * (k < .7 ? 1 : 1 - (k - .7) / .3 * .6); q.vF = T.vx * sn + T.vz * cs;
    if (k >= 1 || !T.grounded || q.age > .06 && vL * q.side < Math.abs(want) * .4) { q.side = 0; return; }   // over, or it ran into something heavy
    T.vx = sn * q.vF + cs * want; T.vz = cs * q.vF - sn * want; if (F.me) T.leanV -= q.side * 26 * h; else T.lean -= q.side * .9 * h; q.age += h;
  },
  after(F, h) {                                // afterwards: sideways speed must not turn into forward speed
    const q = F.shv; if (!q || !q.side) return; const T = F.T, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vF = T.vx * sn + T.vz * cs, d = clamp(vF - q.vF, -50 * h, 25 * h) - (vF - q.vF); T.vx += sn * d; T.vz += cs * d;
  },
};
/* Nitro: a quick push, then more speed for as long as the key stays down. The bar waits a moment and then fills by itself. Empty ends it until the key is pressed again */
const Nitro = {
  on: false, was: false, left: 0, next: 0, idle: 0, t: 0,
  frame(want) {
    const N = CONFIG.boost, t = now(), dt = clamp(t - this.t, 0, .1), T = truck; this.t = t; if (Me.dead || game.mode !== 'play') want = false; if (!want || T.boost <= 0) { this.on = false; this.left = 0; }
    if (want && !this.was && T.boost >= N.least && !Battle.held() && !on(Me, 'jam')) { this.on = true; if (t >= this.next) { T.boost = Math.max(.01, T.boost - N.pushCost); this.left = N.pushSeconds; this.next = t + N.pushRest; cam.shake = Math.max(cam.shake, .16); Sound.blip('sawtooth', 90, 260, .2, .25); } }
    this.was = want; if (this.on) this.idle = 0; else if ((this.idle += dt) > N.wait) T.boost = Math.min(1, T.boost + dt / N.fill); return this.on;
  },
  step(h) { if (this.left <= 0) return; const N = CONFIG.boost, k = Math.min(h, this.left) / N.pushSeconds * N.push; this.left -= h; if (!truck.grounded) return; truck.vx += Math.sin(truck.yaw) * k; truck.vz += Math.cos(truck.yaw) * k; },   // spread over a moment, so it feels like a push and not a jump
};

function stepTruck(h, input) {
  const T = truck, C = DRIVE, S = CONFIG.steering, D = CONFIG.drift, A = CONFIG.air;
  const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw);
  let vF = T.vx * sin + T.vz * cos, vL = T.vx * cos - T.vz * sin;                // forward, left
  const v0 = vF;
  const was_ = Pit.on && P$.old;               // the earlier controls
  if (was_) { const k = h * (input.steer ? 5.5 : 8); T.steer += clamp(input.steer - T.steer, -k, k); } else { const back = input.steer * T.steer < 0 || !input.steer, k = h * (back ? 14 : Math.abs(T.steer) < .5 ? 8 : 3); T.steer += clamp(input.steer - T.steer, -k, k); }   // a tap is a small correction, holding the key is a full turn, letting go straightens at once

  // wheels on the ground (or on a ramp)
  const wh = T.wheelH;
  for (let i = 0; i < 4; i++) { const w = rig.wheels[i]; wh[i] = supportAt(T.x + sin * w.z + cos * w.x, T.z + cos * w.z - sin * w.x, T.y); }
  const front = (wh[0] + wh[1]) / 2, rear = (wh[2] + wh[3]) / 2, left = (wh[0] + wh[2]) / 2, right = (wh[1] + wh[3]) / 2, gy = (front + rear) / 2;
  const surf = T.surface = surfaceAt(T, T.x, T.z, gy);

  if (T.grounded) {
    // --- forward ---
    const was = T.boosting, sup = on(Me, 'super') && game.mode !== 'title'; T.boosting = ((!!input.boost && T.boost > 0) || sup) && input.throttle > 0 && !on(Me, 'jam'); if (T.boosting && !was) T.boostAt = uTime.value;
    if (T.boosting && !sup && game.mode !== 'title') T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds);
    const top = (T.boosting ? C.boostSpeed * (sup ? B$.superSpeed : 1) : C.topSpeed) / 3.6 * surf.speed * slowed(T) + momentum(T, car, h, input.throttle > 0 && !input.brake, vF) * slowed(T);
    T.braking = false;
    if (input.throttle > 0 && vF < top) vF += (C.engine + (T.boosting ? C.boostEngine * (sup ? 3 : 1) : 0)) * input.throttle * (1 - Math.pow(Math.max(vF, 0) / top, 2.2)) * h;
    if (input.brake > 0) {
      if (vF > 0.6) { vF = Math.max(0, vF - C.brake * input.brake * h); T.braking = true; }
      else if (vF > -C.reverseSpeed / 3.6 && !input.hand) vF -= C.engine * 0.7 * input.brake * h;
    } else if (vF < 0 && input.throttle > 0) vF += C.brake * 0.5 * h;
    if (input.hand && vF > .6 && game.mode !== 'title') { const k = 1 - (was_ ? .72 : .86) * Math.min(1, Math.abs(input.steer) * 1.4); vF = Math.max(0, vF - (C.brake + C.engine * (input.throttle > 0 ? 1 : 0)) * k * h); T.braking = true; }   // the brake: straight on it stops you hard, with the wheel turned it makes the car slide
    if (vF > top) vF += (top - vF) * damp(slowed(T) < 1 ? 5 : 1.1, h);
    vF *= Math.exp(-(surf.drag + T.depth * 1.1 + (input.throttle || input.brake ? 0 : C.coastDrag * (1.35 - heavy(car))) + (input.hand ? 0.28 : 0)) * h);

    // --- sideways ---
    T.slip = Math.hypot(vF, vL) > 3 ? Math.atan2(vL, Math.max(Math.abs(vF), 0.1)) : 0;
    const holding = Math.abs(T.slip) > 0.28 && input.throttle > 0 && Math.abs(input.steer) > 0.1;
    T.slide += ((input.hand && Math.abs(vF) > 4 ? 1 : holding ? 0.8 : 0) - T.slide) * damp(input.hand ? 9 : 2.6, h);
    const grip = lerp((was_ && surf === CONFIG.surfaces.trail ? was_.trail : surf.grip) * car.grip, D.grip * (surf === CONFIG.surfaces.wet ? 1.5 : 1), T.slide);
    const lost = vL * damp(grip, h); vL -= lost; vF += Math.sign(vF) * Math.abs(lost) * D.carry * Math.min(1, Math.abs(T.slip) * 1.6);

    // --- slopes ---
    const gF = (front - rear) / (2 * car.wb), gL = (left - right) / (2 * car.tw), idle = !input.throttle && !input.brake && Math.abs(vF) < 0.7;
    if (idle) { vF *= Math.exp(-6 * h); vL *= Math.exp(-6 * h); }
    else { vF -= 9.8 * gF * (gF > 0.35 ? 1.2 : 0.6) * h; vL -= 9.8 * gL * 0.32 * h; }

    // --- steering ---
    const sp = Math.abs(vF), turn = was_ ? lerp(S.slowTurn, was_.fastTurn, clamp(sp / (C.topSpeed / 3.6), 0, 1)) : Math.min(S.slowTurn, S.sideForce / Math.max(sp, 5));
    let rate = T.steer * turn * car.turn * clamp(vF / 7, -1, 1) * lerp(1, D.handbrakeTurn, T.slide);
    if (vF > 2) rate += clamp(T.slip, -1, 1) * S.selfAlign * lerp(0.6, 1, Math.abs(T.slip));
    if (Help.on && !input.hand && vF > 8) { rate += Help.rate; vL += Help.push * (Help.nx * cos - Help.nz * sin) * h; vF += Help.push * (Help.nx * sin + Help.nz * cos) * h; }
    T.yawRate += (rate - T.yawRate) * damp(S.response * car.quick * lerp(1, 0.55, T.slide), h);
  } else {                                     // in the air: spin, flip and roll
    T.boosting = T.braking = false; T.slide *= Math.exp(-h);
    const trick = input.hand && T.airTime > .12 && !T.hop, roll = trick && Math.abs(input.steer) > .1;
    T.yawRate += ((trick ? 0 : T.hop ? input.steer * 1.5 : was_ ? input.steer * A.spin * car.air : input.steer * .7 + (vF > 5 ? clamp(Math.atan2(vL, vF), -1, 1) * 2.5 : 0)) - T.yawRate) * damp(trick || input.steer ? 6 : 1.5, h);
    const wantF = trick && !roll ? (input.brake ? -A.flip : A.flip) * car.air : 0, wantB = roll ? -input.steer * A.roll * car.air : 0;
    T.flipV += (wantF - T.flipV) * damp(9, h); T.barrelV += (wantB - T.barrelV) * damp(9, h);
    T.flip += T.flipV * h; T.barrel += T.barrelV * h; T.spun += T.yawRate * h;
    // let go and it levels itself out, as long as there is time
    if (!wantF) T.flip += (Math.round(T.flip / TAU) * TAU - T.flip) * damp(A.level, h); if (!wantB) T.barrel += (Math.round(T.barrel / TAU) * TAU - T.barrel) * damp(A.level, h);
  }
  if (T.hop) { T.flipV = T.barrelV = 0; HOP.turn(T, h); }
  if (T.grounded && (T.flip || T.barrel)) { const k = damp(9, h); T.flip -= T.flip * k; T.barrel -= T.barrel * k; if (Math.abs(T.flip) + Math.abs(T.barrel) < .01) T.flip = T.barrel = 0; }

  T.yaw += T.yawRate * h;
  T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin;

  // --- the edge of the map: deep water pushes you back to the island ---
  const out = smooth(1.0, 2.6, T.depth) * 26; if (out) { const r = Math.hypot(T.x, T.z) || 1; T.vx -= T.x / r * out * h; T.vz -= T.z / r * out * h; }

  T.x += T.vx * h; T.z += T.vz * h;
  collide(T); rails(T, car); ram(Me); if (Me.dead) return;

  // --- height, jumps and landings ---
  const groundV = clamp((gy - T.groundY) / h, -30, Math.min(19, 1 + T.speed * .75)); T.groundY = gy;
  // "fly" is where the truck would be if it were thrown. Small gaps are absorbed by the
  // suspension (STICK), so it only really leaves the ground over proper crests and ramps.
  const STICK = 0.12; T.vy -= C.gravity * h; T.fly += T.vy * h;
  const hit = groundV - T.vy, gap = T.fly - gy;
  if (gap <= 0) { T.fly = gy; T.vy = groundV; }
  if (gap <= STICK) {
    if (!T.grounded) {
      if (T.airTime > 0.18) { T.heaveV -= Math.min(hit, 14) * 0.42; cam.shake = Math.min(0.5, hit * 0.03); if (hit > 3) { Sound.thud(hit / 14); landDust(hit); } }
      const tilt = Math.max(Math.abs(wrapPi(T.flip)), Math.abs(wrapPi(T.barrel))), hop = HOP.land(T), ok = hop || tilt < A.forgive; if (game.mode === 'play' && !hop) Stunts.land(T, ok);
      T.flip = wrapPi(T.flip); T.barrel = wrapPi(T.barrel); T.flipV = T.barrelV = T.spun = 0;
      if (!ok) { T.vx *= .35; T.vz *= .35; T.vy = 5; T.fly = gy + STICK + .05; cam.shake = .6; Sound.crash(1.2, null, 1); for (let i = 0; i < 10; i++) Smash.piece(T.x, T.y + 1, T.z, (Math.random() - .5) * 9, 3 + Math.random() * 4, (Math.random() - .5) * 9, .25, PAINTS[Net.paint]); }
    }
    T.grounded = true; T.airTime = 0; T.y = gy;
  } else { T.grounded = false; T.airTime += h; T.y = T.fly - STICK; }

  // --- body: attitude follows the wheels, with springs for roll, dive and bounce ---
  const follow = damp(T.grounded ? 14 : 1.2, h);
  T.pitch += ((T.grounded ? Math.atan2(front - rear, 2 * car.wb) : -0.12) - T.pitch) * follow;
  T.roll += ((T.grounded ? Math.atan2(left - right, 2 * car.tw) : 0) - T.roll) * follow;
  T.acc += ((vF - v0) / h - T.acc) * damp(8, h);
  const lat = T.yawRate * vF;
  T.leanV += ((clamp(lat * 0.0075, -0.16, 0.16) - T.lean) * 95 - T.leanV * 9) * h; T.lean += T.leanV * h;
  T.diveV += ((clamp(T.acc * 0.0055, -0.11, 0.08) - T.dive) * 95 - T.diveV * 9) * h; T.dive += T.diveV * h;
  T.heaveV += (-T.heave * 150 - T.heaveV * 10 - clamp(groundV, -6, 6) * 0.5 * (T.grounded ? 1 : 0)) * h; T.heave = clamp(T.heave + T.heaveV * h, -0.2, 0.22);
  T.hand = input.hand; T.gas = input.throttle > 0; T.vF = vF; T.vL = vL; T.speed = Math.hypot(T.vx, T.vz);
}

function landDust(hit) { for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; Dust.puff(truck.x + Math.cos(a) * 1.4, truck.y + .2, truck.z + Math.sin(a) * 1.4, Math.cos(a) * 3 + truck.vx * .4, 1, Math.sin(a) * 3 + truck.vz * .4, .8 + hit * .05, truck.surface.color); } }

const hitN = { x: 0, z: 0, pen: 0, inside: false };
function touching(s, px, pz, R) {              // circle against a circle or a rotated box; fills hitN
  if (s.hx) {
    const c1 = Math.cos(s.yaw), s1 = Math.sin(s.yaw), dx = px - s.x, dz = pz - s.z, lx = dx * c1 - dz * s1, lz = dx * s1 + dz * c1;
    const qx = clamp(lx, -s.hx, s.hx), qz = clamp(lz, -s.hz, s.hz); let ex = lx - qx, ez = lz - qz, dist = Math.hypot(ex, ez);
    if (dist > R) return false; hitN.inside = dist < 1e-4;
    if (hitN.inside) { const ax = s.hx - Math.abs(lx), az = s.hz - Math.abs(lz); if (ax < az) { ex = Math.sign(lx) || 1; ez = 0; dist = -ax; } else { ex = 0; ez = Math.sign(lz) || 1; dist = -az; } } else { ex /= dist; ez /= dist; }
    hitN.x = ex * c1 + ez * s1; hitN.z = -ex * s1 + ez * c1; hitN.pen = R - dist; return true;
  }
  const dx = px - s.x, dz = pz - s.z, dist = Math.hypot(dx, dz) || 0.01; hitN.pen = R + s.r - dist; hitN.inside = false; if (hitN.pen <= 0) return false; hitN.x = dx / dist; hitN.z = dz / dist; return true;
}
function bounceOff(T, o, pen) {                // solid contact: push out, rebound, maybe spin a little
  const nx = hitN.x, nz = hitN.z, k = CONFIG.truck; T.x += nx * pen; T.z += nz * pen; const vn = T.vx * nx + T.vz * nz; if (vn >= 0) return;
  const v0 = Math.hypot(T.vx, T.vz); T.vx -= nx * vn * (1 + k.bounce); T.vz -= nz * vn * (1 + k.bounce);
  if (v0 > 9) { let tx = -nz, tz = nx, d = T.vx * tx + T.vz * tz; if (Math.abs(d) < 1) d = Math.sin(T.yaw) * tx + Math.cos(T.yaw) * tz || .1; if (d < 0) { tx = -tx; tz = -tz; d = -d; } const v = Math.max(d, v0 * .62); T.vx = tx * v + nx * 2; T.vz = tz * v + nz * 2; T.yaw += clamp(wrapPi(Math.atan2(tx, tz) - T.yaw), -.6, .6) * .5; }   // glance off and carry on along it, instead of standing still in front of it
  if (vn < -2.5 && !(T.hitCool > 0)) { T.hitCool = 0.4; T.heaveV += 1.4; T.yawRate += clamp((nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw)) * o * -vn * 0.05, -1, 1); if (T === truck) { cam.shake = clamp(-vn * 0.03, 0.1, 0.6); Sound.thud(-vn / 16); landDust(4); } }
}
function rails(T, V) {                         // you scrape along a rail and keep most of your speed. A very hard hit or a jump takes you over it. From outside it lets you back in
  Pit.wall(T, V); if (!Race.on) return; const q = lapMain(T.x, T.z), W = LAP.w + .7 - V.rad; if (q.dist < W || q.dist > LAP.w + 3 || !q.p.rail || q.p.rail !== Math.sign(q.side) || T.y > q.h + 1.4) return;
  const w = lapAt(q.s)[2], nx = Math.cos(w) * q.p.rail, nz = -Math.sin(w) * q.p.rail, vo = T.vx * nx + T.vz * nz; if (vo <= 0) return; const near = Math.hypot(T.x - truck.x, T.z - truck.z) < 90; if (vo > 21) { if (near) { Sound.crash(1.6, null, .8); for (let i = 0; i < 10; i++) Smash.piece(T.x + nx, T.y + .8, T.z + nz, T.vx * .5 + (Math.random() - .5) * 8, 4, T.vz * .5 + (Math.random() - .5) * 8, .4, i % 2 ? '#a35a34' : '#ecdcb8'); } T.vx *= .85; T.vz *= .85; T.x += nx * 2.6; T.z += nz * 2.6; return; }
  const k = clamp(vo * .012, 0, .16); T.vx = (T.vx - nx * vo * 1.12) * (1 - k); T.vz = (T.vz - nz * vo * 1.12) * (1 - k); const over = q.dist - W; T.x -= nx * over * .5; T.z -= nz * over * .5; const f = Math.sin(T.yaw) * Math.sin(w) + Math.cos(T.yaw) * Math.cos(w) < 0 ? w + Math.PI : w; T.yaw += clamp(wrapPi(f - T.yaw), -.5, .5) * .12;
  if (vo > 2 && !(T.railCool > now())) { T.railCool = now() + .3; if (T === truck) cam.shake = Math.max(cam.shake, Math.min(.3, vo * .025)); if (near) { Sound.crash(clamp(vo / 16, .2, .8), null, T === truck ? .8 : .3); for (let i = 0; i < 5; i++) Dust.emit(T.x + nx * V.rad, T.y + .8, T.z + nz * V.rad, T.vx * .6 + (Math.random() - .5) * 5, 2 + Math.random() * 4, T.vz * .6 + (Math.random() - .5) * 5, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); } }
}
const rampSide = {};
function collide(T) {                          // the truck is two circles, nose and tail
  if (T.hitCool > 0) T.hitCool -= 1 / 120;
  const cx = Math.floor(T.x / CHUNK), cz = Math.floor(T.z / CHUNK), B = CONFIG.breakables, M = car.weight;
  for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
    const c = loaded.get(ckey(cx + gx, cz + gz)); if (!c) continue;
    for (let i = c.solids.length - 1; i >= 0; i--) {
      const s = c.solids[i]; if (!s) continue; const far = s.r + 3; if (Math.abs(s.x - T.x) > far || Math.abs(s.z - T.z) > far || T.y > s.top || T.y + 2 < s.y) continue;
      for (const o of car.hull) {
        if (!touching(s, T.x + Math.sin(T.yaw) * o, T.z + Math.cos(T.yaw) * o, car.rad)) continue;
        const speed = Math.hypot(T.vx, T.vz), vn = -(T.vx * hitN.x + T.vz * hitN.z), roof = hitN.inside && !T.grounded;   // came down through the roof
        const force = roof ? Math.max(speed, -T.vy, 9) : vn; if (force < .4 && !hitN.inside) { if (!PROPS_SOFT(s)) { T.x += hitN.x * hitN.pen; T.z += hitN.z * hitN.pen; } continue; }
        if (force > 1.2) s.hurt += (force / breakSpeed(s.t)) ** 2;
        if (s.hurt >= 1 || roof || PROPS_SOFT(s) || (car.crush && s.t < car.crush)) {      // it gives way. Momentum is shared with it, so heavy things cost more speed
          const keep = Math.max(.68, M / (M + s.t * B.slow)), dx = speed > .5 ? T.vx / speed : -hitN.x, dz = speed > .5 ? T.vz / speed : -hitN.z, v = Math.max(force, speed);
          T.vx *= keep; T.vz *= keep; Smash.burst(s, dx, dz, v * Math.min(1, keep + .25)); Net.broke(s.id, dx, dz, v);
          const k = 1 - keep; T.heaveV += k * 2; if (k > .02) { cam.shake = Math.max(cam.shake, clamp(k * v * .04, .04, .7)); T.yawRate += (Math.random() - .5) * k * 1.5; }
          if (T === truck && game.mode === 'play') Stunts.smash(s, v); break;
        }
        const soft = s.hurt; bounceOff(T, o, hitN.pen); if (vn > 4) for (let q = 0; q < 5; q++) Smash.piece(T.x + Math.sin(T.yaw) * o * 1.6, T.y + .8, T.z + Math.cos(T.yaw) * o * 1.6, hitN.x * 4 + (Math.random() - .5) * 5, 3 + Math.random() * 3, hitN.z * 4 + (Math.random() - .5) * 5, .3, pick(s.it.p.bits, Math.random()));
      }
    }
  }
  for (const r of nearRamps) {                 // the tall sides and backs of ramps are solid
    if (Math.abs(r.x - T.x) > r.R + 3 || Math.abs(r.z - T.z) > r.R + 3) continue; rampSide.x = r.x; rampSide.z = r.z; rampSide.yaw = r.yaw; rampSide.hx = r.w / 2; rampSide.hz = r.l / 2;
    for (const o of car.hull) { const px = T.x + Math.sin(T.yaw) * o, pz = T.z + Math.cos(T.yaw) * o; if (!touching(rampSide, px, pz, 1.02)) continue; const e = hitN.pen - 1.02, ix = px - hitN.x * (hitN.inside ? 0 : -e + .02), iz = pz - hitN.z * (hitN.inside ? 0 : -e + .02), q = rampY(r, ix, iz); if (q > 0 && r.y + q > T.y + 1.25) bounceOff(T, o, hitN.pen); }
  }
}
const PROPS_SOFT = s => !!s.it.p.soft;

const poseV = new V3();
function poseTruck(T, rig, dt) {               // T is any truck state: yours or another player's
  rig.root.rotation.set(-T.pitch + T.flip, T.yaw, T.roll + T.barrel);
  if (T.flip || T.barrel) { poseV.set(0, .95, 0).applyEuler(rig.root.rotation); rig.root.position.set(T.x - poseV.x, T.y + .95 - poseV.y, T.z - poseV.z); } else rig.root.position.set(T.x, T.y, T.z);
  rig.body.position.y = T.heave; rig.body.rotation.set(-T.dive, 0, T.lean);
  rig.wheels.forEach((w, i) => {
    const plane = T.y + Math.tan(T.pitch) * w.z + Math.tan(T.roll) * w.x, y = T.grounded ? clamp(T.wheelH[i > 3 ? i - 2 : i] - plane, -.2, .26) : -.2;
    w.pivot.position.y += (w.r + y - w.pivot.position.y) * damp(25, dt);
    if (i < 2) w.pivot.rotation.y = T.steer * CONFIG.steering.wheelAngle;
    w.spin.rotation.x += (i > 1 && T.hand ? 0 : T.vF / w.r) * dt;
  });
  rig.brakeMat.color.set(T.braking || T.hand ? '#ff4a33' : '#8d2a22');
}

/* ===== 9. PARTICLES AND TYRE TRACKS ================================================= */
const DUST = [.94, .84, .68];
const Dust = {                                 // one ring buffer of soft points for dust, spray and confetti
  MAX: CONFIG.quality.High.particles, limit: 0, head: 0, p: [], points: null,
  init() {
    this.p = Array.from({ length: this.MAX }, () => ({ age: 1, life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 1, grow: 0, alpha: 0, gravity: 0, drag: 0 }));
    const g = new THREE.BufferGeometry(), dyn = (n, k) => { const a = buf(this.MAX, k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.aP = dyn('position', 3); this.aI = dyn('aInfo', 3); this.aC = dyn('aColor', 3);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScale: { value: 500 } }]),
      vertexShader: `attribute vec3 aInfo, aColor; uniform float uScale; varying vec4 vC; varying float vSeed;
        #include <fog_pars_vertex>
        void main(){ vC = vec4(aColor, aInfo.y); vSeed = aInfo.z; vec4 mvPosition = modelViewMatrix*vec4(position,1.);
          gl_Position = projectionMatrix*mvPosition; gl_PointSize = aInfo.x*uScale/max(-mvPosition.z,.1);
          vC.a *= mix(.12, 1., smoothstep(5., 26., -mvPosition.z));
          #include <fog_vertex>
        }`,
      fragmentShader: `varying vec4 vC; varying float vSeed;
        #include <fog_pars_fragment>
        ${GLSL_NOISE}
        void main(){ vec2 q = gl_PointCoord*2.-1.; float r = length(q);
          float big = step(0., vSeed), n = big*(vn(q*1.7 + vSeed*40.) + .5*vn(q*4. + vSeed*17.) - .75);
          float a = vC.a * mix(1.-smoothstep(.25,1.,r), (1.-smoothstep(.15,1., r + n*.55))*(1.-smoothstep(.65,1.,r)), big); if (a < .004) discard;
          gl_FragColor = vec4(vC.rgb*(1. - big*(.13*q.y + .16*n + .05)), a);
          #include <fog_fragment>
        }`,
    }));
    this.points.material.uniforms.uNoise = uNoise; this.points.frustumCulled = false; this.points.renderOrder = 3; scene.add(this.points);
  },
  emit(x, y, z, vx, vy, vz, o) {
    if (!this.limit) return;
    const p = this.p[this.head], c = o.color; this.aC.setXYZ(this.head, c[0], c[1], c[2]); this.head = (this.head + 1) % this.limit;
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.age = 0; p.life = o.life; p.size = o.size; p.grow = o.grow; p.alpha = o.alpha; p.gravity = o.gravity; p.drag = o.drag;
    p.seed = o.grow > .5 ? Math.random() : -1;
  },
  puff(x, y, z, vx, vy, vz, s = 1, c = DUST) { const k = Math.random() * .07; this.emit(x, y, z, vx, vy, vz, { life: 1.6 + Math.random() * 1.9, size: 1.0 * s, grow: 2.6 * s, alpha: .62, gravity: -.1, drag: 1.7, color: [c[0] - k, c[1] - k, c[2] - k] }); },
  fromTruck(T, dt) {
    const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw), wet = T.surface === CONFIG.surfaces.water, q = this.limit / this.MAX;
    const slide = Math.abs(T.vL), work = T.grounded ? T.speed * .75 + slide * 4.5 + (T.gas ? Math.max(0, 14 - T.speed) * 1.6 : 0) : 0;
    for (const i of [0, 1]) {
      const w = rig.wheels[i + 2], x = T.x + sin * w.z + cos * w.x, z = T.z + cos * w.z - sin * w.x;
      if (wet && T.grounded && T.speed > 1.5) {
        T.carry[i] += T.speed * 4.2 * (0.6 + Math.min(T.depth, .6)) * CONFIG.effects.spray * (.35 + q * .65) * dt;
        for (; T.carry[i] > 1; T.carry[i]--) {
          const side = (i ? -1 : 1) * (1 + Math.random() * 3.5), up = 1.5 + Math.random() * T.speed * .20, f = Math.random();
          if (f < .8) this.emit(x + cos * side * .1 + sin * Math.random() * 2, T.y + T.depth, z - sin * side * .1 + cos * Math.random() * 2, T.vx * .55 + cos * side, up, T.vz * .55 - sin * side, { life: .45 + Math.random() * .5, size: .08 + Math.random() * Math.random() * .4, grow: .3, alpha: .7, gravity: 10, drag: .6, color: [.97, .99, .96] });
          else this.emit(x, T.y + T.depth + .08, z, cos * side * .4, .1, -sin * side * .4, { life: 1.8, size: .8, grow: 1.3, alpha: .4, gravity: 0, drag: 1.5, color: [1, .99, .95] });
        }
      } else if (work > 2) {
        T.carry[i] += work * T.surface.dust * CONFIG.effects.dust * (.25 + q * .75) * 2.6 * dt;
        for (; T.carry[i] > 1; T.carry[i]--) { const f = Math.random() * dt; this.puff(x - T.vx * f + (Math.random() - .5) * .5, T.y + .25, z - T.vz * f + (Math.random() - .5) * .5, T.vx * .28 + (Math.random() - .5) * 2, .7 + Math.random() * 1.5, T.vz * .28 + (Math.random() - .5) * 2, .75 + Math.min(slide, 12) * .05 + T.speed * .008, T.surface.color); }
      }
    }
  },
  update(dt) {
    const P = this.aP.array, I = this.aI.array;
    for (let i = 0; i < this.MAX; i++) {
      const p = this.p[i]; if (p.age >= p.life) { I[i * 3 + 1] = 0; P[i * 3 + 1] = -999; continue; }
      p.age += dt; const k = Math.exp(-p.drag * dt); p.vx = p.vx * k + .5 * dt; p.vz *= k; p.vy = p.vy * k - p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const t = Math.min(1, p.age / p.life);
      P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z;
      I[i * 3] = (p.size + p.grow * Math.sqrt(t) * 1.4) * 1; I[i * 3 + 1] = p.alpha * Math.min(1, t * 9) * (1 - t) * (p.grow > .5 ? 1 : 1.6); I[i * 3 + 2] = p.seed;
    }
    this.aP.needsUpdate = this.aI.needsUpdate = this.aC.needsUpdate = true;
  },
};

const Tracks = {                               // ring buffer of ground-hugging quads, faded by age in the shader
  N: 3600, head: 0, mesh: null,
  init() {
    const g = new THREE.BufferGeometry(), ix = new Uint16Array(this.N * 6);
    for (let i = 0; i < this.N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    this.aP = buf(this.N * 4, 3); this.aI = buf(this.N * 4, 3); g.setAttribute('position', this.aP); g.setAttribute('aInfo', this.aI);
    for (let i = 0; i < this.N * 4; i++) this.aI.setXYZ(i, 0, -1e6, 0);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { life: { value: CONFIG.effects.trackSeconds } }]),
      vertexShader: `attribute vec3 aInfo; uniform float uTime, life; varying float vA, vU;
        #include <fog_pars_vertex>
        void main(){ vU = aInfo.x; vA = aInfo.z*(1.-smoothstep(.35,1.,(uTime-aInfo.y)/life)); vec4 mvPosition = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `varying float vA, vU;
        #include <fog_pars_fragment>
        void main(){ float u = abs(vU), g = smoothstep(.30,.55,u)*(1.-smoothstep(.72,1.,u)); // two pressed grooves per tyre
          float a = vA*(.35*(1.-smoothstep(.75,1.,u)) + .65*g); if (a < .01) discard; gl_FragColor = vec4(.40,.27,.17, a*.62);
          #include <fog_fragment>
        }`,
    }));
    this.mesh.material.uniforms.uTime = uTime; this.mesh.frustumCulled = false; scene.add(this.mesh);
  },
  lift(T = truck) { T.trail = [null, null, null, null]; },
  update(T) {
    if (!T.grounded || T.surface === CONFIG.surfaces.water || T.surface === CONFIG.surfaces.ramp) return this.lift(T);
    const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw), dark = clamp(.55 + Math.abs(T.vL) * .06 + (T.braking ? .3 : 0), 0, 1) * (T.surface === CONFIG.surfaces.pan ? .6 : 1);
    for (let i = 0; i < 4; i++) {
      const w = rig.wheels[i], x = T.x + sin * w.z + cos * w.x, z = T.z + cos * w.z - sin * w.x, l = T.trail[i];
      const dx = l ? x - l.x : 0, dz = l ? z - l.z : 0, len = Math.hypot(dx, dz);
      if (l && len < .7) continue;
      if (l && len > 6) { T.trail[i] = null; continue; }
      const nx = l ? dz / len : cos, nz = l ? -dx / len : -sin, hw = .24;
      const n = { x, z, ax: x + nx * hw, az: z + nz * hw, bx: x - nx * hw, bz: z - nz * hw, dark };
      n.ay = groundAt(n.ax, n.az) + .035; n.by = groundAt(n.bx, n.bz) + .035;
      if (l) {
        const v = this.head * 4, t = uTime.value; this.head = (this.head + 1) % this.N;
        this.aP.setXYZ(v, l.ax, l.ay, l.az); this.aP.setXYZ(v + 1, l.bx, l.by, l.bz); this.aP.setXYZ(v + 2, n.ax, n.ay, n.az); this.aP.setXYZ(v + 3, n.bx, n.by, n.bz);
        this.aI.setXYZ(v, 1, l.t ?? t, l.dark); this.aI.setXYZ(v + 1, -1, l.t ?? t, l.dark); this.aI.setXYZ(v + 2, 1, t, dark); this.aI.setXYZ(v + 3, -1, t, dark);
        for (const a of [this.aP, this.aI]) { a.addUpdateRange(v * 3, 12); a.needsUpdate = true; }
      }
      n.t = uTime.value; T.trail[i] = n;
    }
  },
};

/* ===== 10. AUDIO =======================================================================
   Everything is synthesised, nothing is downloaded. Three oscillators make the engine, filtered noise makes tyres,
   surf and splashes. The context is only created after the first click, tap or key press.   */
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
const Sound = {
  waves: {},
  ctx: null, muted: false, rpm: 0, gear: 0,
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const x = this.ctx = new AC(), gain = (v, to) => { const g = x.createGain(); g.gain.value = v; g.connect(to); return g; };
    const squeeze = x.createDynamicsCompressor(); squeeze.threshold.value = -14; squeeze.ratio.value = 5; squeeze.attack.value = .004; squeeze.release.value = .16; squeeze.connect(x.destination); this.master = gain(this.muted ? 0 : CONFIG.volume, squeeze);   // keeps a big fight from distorting
    [['shot', 5], ['launch', 3], ['boom', 4], ['clank', 3], ['hiss', 1]].forEach(([k, n], q) => { this.waves[k] = []; for (let v = 0; v < n; v++) setTimeout(() => { const w = Waves[k](x.sampleRate, v), b = x.createBuffer(1, w.length, x.sampleRate); b.copyToChannel(w, 0); this.waves[k].push(b); }, q * 40 + v * 15); });
    this.motor = ['sawtooth', 'triangle'].map((type, i) => { const o = x.createOscillator(), f = x.createBiquadFilter(), g = gain(0, this.master); o.type = type; f.type = 'bandpass'; f.frequency.value = i ? 1500 : 620; f.Q.value = 1.2; o.connect(f); f.connect(g); o.start(); return { o, g, k: i ? 5.02 : 1 }; });
    const len = x.sampleRate * 2, nb = this.noiseBuf = x.createBuffer(1, len, x.sampleRate), a = nb.getChannelData(0); for (let i = 0; i < len; i++) a[i] = Math.random() * 2 - 1;
    this.engGain = gain(0, this.master); this.engFilter = x.createBiquadFilter(); this.engFilter.type = 'lowpass'; this.engFilter.Q.value = 2; this.engFilter.connect(this.engGain);
    this.osc = [['sawtooth', 1, .5], ['square', .5, .45], ['sawtooth', 1.012, .35]].map(([type, mul, v]) => { const o = x.createOscillator(); o.type = type; o.connect(gain(v, this.engFilter)); o.start(); return { o, mul }; });
    const loop = (type, f, q) => { const s = x.createBufferSource(), fl = x.createBiquadFilter(), g = gain(0, this.master); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(g); s.start(0, Math.random()); return { fl, g }; };
    this.tyre = loop('bandpass', 700, .7); this.surf = loop('lowpass', 520, .3); this.wind = loop('bandpass', 380, .5); this.splash = loop('highpass', 1300, .3);
  },
  update(dt, on) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const T = truck, t = this.ctx.currentTime, set = (p, v, k = .06) => p.setTargetAtTime(v, t, k), sp = Math.abs(T.vF), top = DRIVE.boostSpeed / 3.6;
    // fake gearbox: revs climb within each of five gears, and pitch rises overall with speed
    const g = Math.min(4, Math.floor(sp / top * 5.2)), within = clamp(sp / top * 5.2 - g, 0, 1), thr = input.throttle || input.brake * .4;
    const rpm = .12 + within * .5 + g * .09 + thr * .1 + (T.grounded ? 0 : .22) + T.slide * .12; this.rpm += (rpm - this.rpm) * damp(7, dt);
    const f = (42 + this.rpm * 112) * car.pitch; for (const o of this.osc) set(o.o.frequency, f * o.mul, .03);
    set(this.engFilter.frequency, 220 + this.rpm * 700 + thr * 500 + (T.boosting ? 500 : 0)); set(this.engGain.gain, on ? .07 + thr * .07 + this.rpm * .05 : 0);
    const dry = T.surface !== CONFIG.surfaces.water, gr = T.grounded ? 1 : 0;
    set(this.tyre.g.gain, on && dry ? gr * (Math.min(sp / 40, 1) * .07 + clamp(Math.abs(T.vL) / 12, 0, 1) * .30) : 0); set(this.tyre.fl.frequency, 420 + sp * 12 + Math.abs(T.vL) * 45);
    set(this.splash.g.gain, on && !dry ? gr * Math.min(T.speed / 22, 1) * .3 : 0);
    const spin = on && Me.spin > 1 ? Me.spin / 34 : 0; for (const m of this.motor) { set(m.o.frequency, (40 + spin * 105) * m.k, .03); set(m.g.gain, spin * (m.k > 1 ? .05 : .16), .03); }   // the barrels turning
    set(this.surf.g.gain, on ? (.10 + .06 * Math.sin(uTime.value * .62)) * (1 - smooth(5, 110, inland(T.x, T.z)) * .85) : 0, .3); set(this.wind.g.gain, on ? Math.min(sp / 50, 1) * .10 : 0, .2);
  },
  // one of the drawn sounds at a place in the world: quieter and duller with distance, left or right of the camera
  play(name, vol, X, Z, { rate = 1, reach = 200, delay = 0 } = {}) {
    const L = this.waves[name]; if (!this.ctx || !L?.length || this.muted) return; const dx = X === undefined ? 0 : X - truck.x, dz = X === undefined ? 0 : Z - truck.z, d = Math.hypot(dx, dz), near = clamp(1 - d / reach, 0, 1); if (near < .03) return;
    const x = this.ctx, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), w = cam.yaw + cam.turn, side = d ? -(dx * Math.cos(w) - dz * Math.sin(w)) / Math.max(d, 14) : 0; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === L.last) i = (i + 1) % L.length; L.last = i;
    s.buffer = L[i]; s.playbackRate.value = rate * (.96 + Math.random() * .08); f.type = 'lowpass'; f.frequency.value = 700 + 17000 * near ** 3; g.gain.value = vol * near ** 1.6; s.connect(f); f.connect(g); if (x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = clamp(side * .7, -.8, .8); g.connect(p); p.connect(this.master); } else g.connect(this.master); s.start(x.currentTime + delay);
  },
  blip(type, f0, f1, dur, vol, delay = 0) {
    if (!this.ctx) return; const x = this.ctx, t = x.currentTime + delay, o = x.createOscillator(), g = x.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .05);
  },
  thud(s) { s = clamp(s, .15, 1); this.blip('sine', 130, 38, .28, .55 * s); this.blip('triangle', 260, 70, .1, .2 * s); },
  crash(t, p, near) {                         // wood, stone or metal giving way: filtered noise plus a low thump
    if (!this.ctx || near < .05 || this.ctx.currentTime - (this.hitAt || 0) < .045) return; this.hitAt = this.ctx.currentTime; const x = this.ctx, s = clamp(Math.sqrt(t), .15, 4), dur = .12 + s * .28, n = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
    n.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(5200 / (1 + s * .9), x.currentTime); f.frequency.exponentialRampToValueAtTime(260, x.currentTime + dur); g.gain.setValueAtTime(clamp(.12 + s * .16, 0, .6) * near, x.currentTime); g.gain.exponentialRampToValueAtTime(.001, x.currentTime + dur);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(0, Math.random() * 1.2); n.stop(x.currentTime + dur + .05); this.blip('sine', 150 / (1 + s * .25), 34, .16 + s * .1, clamp(.15 + s * .14, 0, .6) * near); if (p && (p.name === 'wreck' || p.name === 'bus' || p.name === 'sheet' || p.name === 'scrap' || p.name === 'tanker' || p.name === 'barrel')) this.blip('square', 900 + Math.random() * 500, 300, .09, .05 * near);
  },
  chime(n) { const b = 523 * Math.pow(2, Math.min(n - 1, 4) * 2 / 12); [1, 1.26, 1.5].forEach((m, i) => this.blip('triangle', b * m, b * m * .999, .5, .16, i * .08)); },
  chirp() { for (let i = 0; i < 5; i++) { const f = 1900 + Math.random() * 900; this.blip('sine', f, f * .62, .16, .045, i * .09 + Math.random() * .05); } },
  mute(m) { this.muted = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : CONFIG.volume, this.ctx.currentTime, .03); store('mute', m ? 1 : 0); $('bMute').classList.toggle('muted', m); Menu.draw(); },
  volume(v) { CONFIG.volume = v; store('volume', v); if (this.ctx && !this.muted) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .03); },
};

/* ===== 11. CAMERA =======================================================================
   A drone on a lazy tether. Its heading eases toward the direction of travel, its anchor
   trails the truck, and it aims at a point ahead of where the truck is going.              */
const cam = { yaw: 0, pos: new V3(), look: new V3(), view: 0, back: 20, height: 10, ahead: 8, lift: 0, spin: 2.4, turn: 0, px: 0, py: 0, fov: CONFIG.camera.fov, shake: 0, init: false };
function viewOf() { return clamp(load(Pit.on ? 'cameraArena' : 'camera', Pit.on ? 1 : 0) | 0, 0, CONFIG.camera.views.length - 1); }
function updateCamera(dt, t) {
  const C = CONFIG.camera, T = truck, title = game.mode === 'title', was_ = Pit.on && P$.old; if (cam.pit !== Pit.on) { cam.pit = Pit.on; cam.view = viewOf(); }   // the arena starts in the drone view and remembers its own choice
  const v = title ? { back: 15, height: 8.5, lookAhead: 7 } : C.views[cam.view], ease = damp(title ? 9 : 2.4, dt);
  cam.back += (v.back - cam.back) * ease; cam.height += (v.height - cam.height) * ease; cam.ahead += (v.lookAhead - cam.ahead) * ease;
  let want = T.yaw + (v.lead ? T.yawRate * v.lead : 0); if (T.vF > 4) want += clamp(T.slip, -1, 1) * 0.75;                        // look where it is going, not where it points
  cam.yaw += wrapPi(want + (title ? -0.5 : 0) - cam.yaw) * damp(v.lag || C.turnLag, dt);
  // the pointer turns and shifts the view. Only its place on the screen counts, so a still mouse gives a still camera
  const free = game.mode === 'play' && Guns.live && cam.mouse && !BigMap.open && (!Me.dead || Battle.watching), mx = free ? clamp(Guns.mouse[0] / innerWidth * 2 - 1, -1, 1) : 0, my = free ? clamp(1 - Guns.mouse[1] / innerHeight * 2, -1, 1) : 0, soft = damp(C.mouseLag, dt), curve = v => Math.sign(v) * Math.max(0, Math.abs(v) - .06) ** 1.35 * 1.09;
  cam.turn += (-curve(mx) * (v.turn ?? (was_ ? was_.turn : C.mouseTurn)) * Math.PI / 180 - cam.turn) * soft; cam.px += (curve(mx) * (v.shift ?? (was_ ? was_.shift : C.mouseShift)) - cam.px) * soft; cam.py += (curve(my) * (v.shift ?? (was_ ? was_.shift : C.mouseShift)) - cam.py) * soft;
  const rear = input.look && game.mode === 'play' && !Me.dead ? Math.PI : 0, s = Math.sin(cam.yaw + cam.turn + rear), c = Math.cos(cam.yaw + cam.turn + rear), sx = s * cam.py - c * cam.px, sz = c * cam.py + s * cam.px, narrow = camera.aspect < 1 ? 1.25 : 1, zoom = C.zoom * narrow * car.view;
  const k = cam.init ? damp(C.moveLag, dt) : 1;
  cam.look.x += (T.x - cam.look.x) * k; cam.look.y += (T.y - cam.look.y) * (cam.init ? damp(5, dt) : 1); cam.look.z += (T.z - cam.look.z) * k; cam.init = true;
  // when a building is in the way, rise toward a top-down view until the truck is visible again
  let block = 0; const bx = cam.look.x - s * cam.back * zoom, bz = cam.look.z - c * cam.back * zoom, H = cam.height * zoom, gx = Math.floor(T.x / CHUNK), gz = Math.floor(T.z / CHUNK);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = loaded.get(ckey(gx + i, gz + j)); if (q) for (const o of q.solids) if (o.top - o.y > 4 && o.hx) for (let u = .12; u < 1.1; u += .14) if (o.top > cam.look.y + H * u && touching(o, lerp(T.x, bx, u), lerp(T.z, bz, u), 1.2)) { block = Math.max(block, 1); break; } }
  block *= v.rise ?? 1; cam.lift += (block - cam.lift) * damp(block ? 5 : 1.6, dt);
  const back = cam.back * zoom * (1 - cam.lift * .82) + (rear ? T.speed * .2 : 0), high = lerp(H, Math.max(H, 34 * zoom), cam.lift);
  cam.pos.set(cam.look.x - s * back + sx, cam.look.y + high, cam.look.z - c * back + sz);
  cam.pos.y = Math.max(cam.pos.y, groundAt(cam.pos.x, cam.pos.z) + 2.4, 1.8);
  const close = Pit.view(cam.pos); cam.shake *= Math.exp(-6 * dt);
  camera.position.copy(cam.pos); camera.position.x += Math.sin(t * 61) * cam.shake * .5; camera.position.y += Math.sin(t * 73) * cam.shake * .5;
  const a = (cam.ahead + T.speed * .13) * (1 - Math.max(cam.lift * .75, close * .9));
  camera.lookAt(T.x * .5 + cam.look.x * .5 + s * a + sx, cam.look.y + 1, T.z * .5 + cam.look.z * .5 + c * a + sz);
  const want2 = (v.fov || C.fov) + C.fovBoost * smooth(12, DRIVE.boostSpeed / 3.6, T.speed) + (T.boosting ? 3 : 0);
  cam.fov += (want2 - cam.fov) * damp(2.5, dt);
  if (Math.abs(camera.fov - cam.fov) > .01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
  // On the start screen the camera circles the parked vehicle. Dragging turns it by hand
  if (title) {
    const tall = innerWidth < innerHeight || innerWidth < 640; if ((cam.held = Math.max(0, (cam.held || 0) - dt)) <= 0) cam.spin += dt * .13; const R = (6.4 + car.wb * 3.1 + car.wr * 2) * (tall ? 1.5 : 1), a = cam.spin, x = T.x + Math.sin(a) * R, z = T.z + Math.cos(a) * R;
    camera.position.set(x, Math.max(T.y + R * .27, groundAt(x, z) + 1), z); camera.lookAt(T.x, T.y + 1 + car.wr * .5, T.z); if (camera.fov !== 34) { camera.fov = 34; camera.updateProjectionMatrix(); }
    const w = innerWidth, h = innerHeight; camera.setViewOffset(w, h, 0, h * (tall ? .17 : .07), w, h); cam.titled = true;
  } else if (cam.titled) { cam.titled = false; camera.clearViewOffset(); camera.fov = cam.fov; camera.updateProjectionMatrix(); }
  Dust.points.material.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  sky.position.copy(camera.position);

  // The shadow map follows the action, snapped to whole texels so shadow edges don't shimmer
  const px = 124 / (sun.shadow.mapSize.x || 1024), cx = T.x + s * 24, cz = T.z + c * 24;
  sunR.set(0, 1, 0).cross(SUN).normalize(); sunU.crossVectors(SUN, sunR);
  const pr = cx * sunR.x + cz * sunR.z, pu = cx * sunU.x + cz * sunU.z, dr = Math.round(pr / px) * px - pr, du = Math.round(pu / px) * px - pu;
  sun.target.position.set(cx, T.y, cz).addScaledVector(sunR, dr).addScaledVector(sunU, du); sun.position.copy(sun.target.position).addScaledVector(SUN, 170);
}
const sunR = new V3(), sunU = new V3();

const load = (k, d) => { try { const v = localStorage.getItem('dune-tide:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem('dune-tide:' + k, JSON.stringify(v)); } catch {} };
/* ===== 12. INPUT ==================================================================== */
const keys = new Set(), held = new Set();      // keyboard keys down, touch buttons down
const input = { throttle: 0, brake: 0, steer: 0, hand: false, boost: false };
/* Everything you can do and the keys for it, two each. Players change them in the settings. Mouse buttons count as keys: Mouse0 = left, Mouse1 = middle, Mouse2 = right */
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), ACTIONS = [
  ['gas', 'Gas', 'KeyW', 'ArrowUp'], ['back', 'Slow down, reverse', 'KeyS', 'ArrowDown'], ['left', 'Steer left', 'KeyA', 'ArrowLeft'], ['right', 'Steer right', 'KeyD', 'ArrowRight'],
  ['brake', 'Brake and slide', 'Space', ''], ['nitro', 'Nitro', 'ShiftLeft', ''], ['rollL', 'Roll or shove left', 'KeyQ', ''], ['rollR', 'Roll or shove right', 'KeyE', ''], ['gun', 'Gun', 'Mouse0', ''], ['shield', 'Use the shield', 'Mouse2', ''],
  ['look', 'Look back', ...(MAC ? ['MetaLeft', 'KeyF'] : ['KeyF', ''])], ['view', 'Change the view', 'KeyC', ''], ['reset', 'Put the car upright', 'KeyR', ''], ['map', 'Map, in Zone battle', 'Tab', ''], ['pause', 'Pause', 'KeyP', ''], ['mute', 'Sound on or off', 'KeyM', '']];
const BINDS = {}, standard = () => ACTIONS.forEach(([a, , x, y]) => { BINDS[a] = [x, y]; }); standard();
{ const s = load('keys2', null); if (s && typeof s === 'object') for (const a in BINDS) if (Array.isArray(s[a])) BINDS[a] = [0, 1].map(i => typeof s[a][i] === 'string' && /^\w{0,20}$/.test(s[a][i]) ? s[a][i] : ''); }
const act = a => { const b = BINDS[a]; return !!b[0] && keys.has(b[0]) || !!b[1] && keys.has(b[1]); }, bound = (c, a) => a ? BINDS[a].includes(c) : Object.values(BINDS).some(b => b.includes(c));
const codeOf = e => e.code.replace(/^(Shift|Meta|Alt|Control)Right$/, '$1Left').replace(/^OS(Left|Right)$/, 'MetaLeft');   // left and right Shift, Cmd and Alt are the same key here
const KEYNAMES = { Space: 'Space', ShiftLeft: 'Shift', MetaLeft: MAC ? 'Cmd' : 'Windows', AltLeft: MAC ? 'Option' : 'Alt', ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps' };
const keyName = c => !c ? '' : KEYNAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ').replace(/([a-z])([A-Z])/g, '$1 $2');
// While Cmd is down a Mac does not report that other keys were let go. Keys pressed during that time count only as long as they repeat
const cmd = { keys: new Map(), at: -1e9, gas: false, clear() { for (const a of ['back', 'left', 'right', 'brake', 'nitro']) for (const c of BINDS[a]) if (!/^Mouse/.test(c)) keys.delete(c); for (const c of this.keys.keys()) keys.delete(c); this.keys.clear(); this.gas = act('gas'); } };
function readInput() {
  const h = n => held.has(n); if (cmd.keys.size) for (const [c, t] of cmd.keys) if (performance.now() - t > 700) { cmd.keys.delete(c); keys.delete(c); }
  input.throttle = act('gas') || h('tGas') ? 1 : 0; input.brake = act('back') || h('tBrake') ? 1 : 0;
  input.steer = (act('left') || h('tL') ? 1 : 0) - (act('right') || h('tR') ? 1 : 0);
  input.hand = act('brake') || h('tDrift'); input.boost = Nitro.frame(act('nitro') || h('tBoost')); input.look = act('look');
  Help.update();
  if (input.boost && truck.boost > 0 && !input.hand || on(Me, 'super')) input.throttle = 1;
}
function press(c) {                            // things that happen once per press
  if (bound(c, 'mute')) Sound.mute(!Sound.muted);
  if (bound(c, 'pause')) { if (BigMap.open) BigMap.show(false); else pause(); return; }
  if (Me.dead) { if (bound(c, 'left')) Battle.follow(-1); if (bound(c, 'right')) Battle.follow(1); }
  if (!Me.dead) { if (bound(c, 'rollL')) Move.press(1); if (bound(c, 'rollR')) Move.press(-1); if (bound(c, 'shield')) Battle.use(Me, 1); }
  if (bound(c, 'map')) BigMap.show(!BigMap.open);
  if (bound(c, 'reset') && !Me.dead) resetTruck();
  if (bound(c, 'view')) { cam.view = (cam.view + 1) % CONFIG.camera.views.length; toast(CONFIG.camera.views[cam.view].name); store(Pit.on ? 'cameraArena' : 'camera', cam.view); }
  if (cmd.gas && (bound(c, 'back') || bound(c, 'brake'))) { cmd.gas = false; for (const g of BINDS.gas) keys.delete(g); }
}
addEventListener('keydown', e => {
  if (Controls.wait || e.target.tagName === 'INPUT' && e.target.type !== 'range') return; const c = codeOf(e), playing = game.mode === 'play', meta = e.metaKey && c !== 'MetaLeft'; if (e.metaKey || e.ctrlKey) cmd.at = performance.now();
  if (e.ctrlKey || e.metaKey && !(playing && bound('MetaLeft')) || e.altKey && !(playing && bound('AltLeft'))) return;
  if (playing && (bound(c) || meta || /^(Arrow|Space|Tab)/.test(c))) e.preventDefault();
  if (playing && meta) cmd.keys.set(c, performance.now()); if (playing && e.repeat && bound(c)) keys.add(c); if (e.repeat) return;
  if (c === 'Escape') { if (Menu.up) Menu.open(''); else if (BigMap.open) BigMap.show(false); else if (playing) pause(); else if (game.mode === 'pause') resume(); return; }
  if (!playing) { if (bound(c, 'mute')) Sound.mute(!Sound.muted); else if (game.mode === 'pause' && bound(c, 'pause') && !Menu.up) resume(); if (!Menu.up && game.mode === 'title') { if (e.code === 'ArrowLeft' || e.code === 'KeyA') Menu.step(-1); if (e.code === 'ArrowRight' || e.code === 'KeyD') Menu.step(1); if (e.code === 'Enter' && document.activeElement === document.body) { const b = $('start').querySelector('.nav:not([hidden]) .go:not([hidden])'); if (b) b.click(); } } return; }
  keys.add(c); if (cmd.gas && bound(c, 'gas')) cmd.gas = false; Sound.start(); press(c);
});
addEventListener('beforeunload', e => { if (game.mode === 'play' && performance.now() - cmd.at < 2500) e.preventDefault(); });   // Cmd or Ctrl with W closes the tab: ask first
const letGo = () => { for (let n = 0; n < 5; n++) keys.delete('Mouse' + n); Guns.grab = false; };
const trigger = e => { if (Guns.grab) [1, 4, 2, 8, 16].forEach((bit, n) => { let is = !!(e.buttons & bit); if (Guns.ctrl) is = n === 2 ? is || !!(e.buttons & 1) : n ? is : false; if (is) keys.add('Mouse' + n); else keys.delete('Mouse' + n); }); };   // several buttons can be held at once. Control + click counts as a right click
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; if (game.mode === 'play') Guns.live = true; trigger(e); });
canvas.addEventListener('pointerdown', e => { if (game.mode !== 'play') return; if (Me.dead && Battle.watching) { Battle.follow(e.button === 2 ? -1 : 1); return; } if (e.pointerType === 'touch') return; if (e.button === 1) e.preventDefault(); Guns.mouse = [e.clientX, e.clientY]; Guns.seen = Guns.grab = true; Guns.ctrl = e.ctrlKey && e.button === 0; trigger(e); press('Mouse' + (Guns.ctrl ? 2 : e.button)); Sound.start(); try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch') letGo(); });
addEventListener('keyup', e => { const c = codeOf(e); keys.delete(c); cmd.keys.delete(c); if (c === 'MetaLeft') cmd.clear(); if (cmd.gas && bound(c, 'gas')) cmd.gas = false; });
addEventListener('blur', () => { keys.clear(); held.clear(); cmd.keys.clear(); cmd.gas = false; Guns.grab = false; });
const Full = {                                 // full screen. There the browser hands Cmd or Ctrl + W to the game instead of closing the tab
  can: !!document.documentElement.requestFullscreen, on: 0,
  go() { if (!this.can || !this.on || document.fullscreenElement) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => navigator.keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyQ', 'KeyE', 'MetaLeft', 'MetaRight', 'Tab', 'Space'])).catch(() => {}); },
  set(v) { this.on = v; store('full', v); if (v) this.go(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); },
};
Full.on = load('full', MAC ? 1 : 0); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && game.mode === 'play') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveBest(); if (game.mode === 'play') pause(); } });
addEventListener('pagehide', () => saveBest());
addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
for (const b of document.querySelectorAll('#touch button')) {
  const up = () => { held.delete(b.id); b.classList.remove('down'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} held.add(b.id); b.classList.add('down'); Sound.start(); if (b.id === 'tBack' && !Me.dead) Battle.use(Me, 1); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up);
}

/* ===== 13. STUNTS, SCORE AND HUD ==================================================== */
const game = { mode: 'title', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, drifting: false, best: { score: 0, chain: 0, ...load('stunts', {}) }, hadBest: false, told: false, smashed: 0 };
const score = () => Math.floor(game.score);
const fmt = n => Math.floor(n).toLocaleString('en-US');
const fmtD = m => m < 1000 ? `${Math.floor(m)} m` : `${(m / 1000).toFixed(1)} km`;
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

const NAMES = { rock: 'Rock', crag: 'Boulder', cactus: 'Cactus', deadtree: 'Dead tree', post: 'Fence', pole: 'Pole', wreck: 'Car wreck', bus: 'Bus wreck', tanker: 'Tanker', shed: 'Shed', shedB: 'Shed', barn: 'Barn', ruin: 'Ruin', outhouse: 'Outhouse', tank: 'Water tower', windpump: 'Wind pump', watch: 'Watchtower', ribs: 'Bones', scrap: 'Scrap heap', sheet: 'Sheet iron', spikes: 'Barricade', flag: 'Flag', boat: 'Boat', crate: 'Crate', barrel: 'Barrel', tyres: 'Tyre stack', sign: 'Sign', container: 'Cargo box', planks: 'Board wall', driftwood: 'Driftwood' };
const Stunts = {                               // every trick pays points x multiplier, and raises the multiplier
  add(name, pts, gain = .5) {
    const G = game; if (pts < 1) return; const p = Math.round(pts * G.combo); G.score += p; G.chain += p; G.combo = Math.min(CONFIG.stunts.comboMax, G.combo + gain); G.grace = CONFIG.stunts.comboSeconds;
    truck.boost = clamp(truck.boost + pts / CONFIG.stunts.boostPoints, 0, 1);
    if (G.chain > G.best.chain) G.best.chain = Math.floor(G.chain);
  },
  land(T, ok) {                                // called when the wheels come back down
    const P = CONFIG.stunts, flips = Math.floor(Math.abs(T.flip) / TAU + .3), rolls = Math.floor(Math.abs(T.barrel) / TAU + .3), spins = Math.floor(Math.abs(T.spun) / Math.PI + .25), air = T.airTime;
    if (!ok) { if (game.combo > 1 || flips || rolls || air > .7) { game.combo = 1; game.chain = 0; } return; }
    const parts = []; let pts = 0, times = n => n > 1 ? ['', '', 'Double ', 'Triple ', 'Quad '][Math.min(n, 4)] : '';
    if (spins) { parts.push(`${spins * 180} spin`); pts += P.spin * spins; } if (flips) { parts.push(`${times(flips)}${T.flip > 0 ? 'front' : 'back'} flip`); pts += P.flip * flips * (1 + (flips - 1) * .5); } if (rolls) { parts.push(`${times(rolls)}barrel roll`); pts += P.roll * rolls * (1 + (rolls - 1) * .5); }
    if (air > P.minAir) { pts += P.air * air; if (!parts.length) parts.push(air > 1.8 ? 'Huge air' : air > 1.2 ? 'Big air' : 'Jump'); }
    if (pts) { const s = parts.join(' + '); this.add(s[0].toUpperCase() + s.slice(1), pts, .5 * parts.length); if (flips + rolls > 1 || parts.length > 1 || air > 1.9) {} if (parts.length > 1 || flips || rolls || air > 1.4) Sound.chime(Math.min(5, Math.round(game.combo))); }
  },
  smash(s, v) { const P = CONFIG.stunts, n = s.it.p.name; game.smashed++; const pts = P.smash * (1 + Math.sqrt(s.t) * 6); if (s.t < .035) { game.score += 2; return; } this.add(`${NAMES[n] || 'Smash'} smashed`, pts, s.t > 5 ? .5 : .15); },
  bump(p, v) { this.add(`Bumped ${p.name}`, CONFIG.stunts.bump * v, .5); },
};
let gained = 0, gainAt = -9; function gain(n) { const e = $('gain'), t = now(); gained = t - gainAt < 1 ? gained + n : n; gainAt = t; e.textContent = '+' + gained; e.className = ''; void e.offsetWidth; e.className = 'on'; }   // match points you just won, beside your score
function tip(s) { Hud.tip = s; Hud.tipTo = now() + 1.6; Hud.t = 0; }   // a few words above your weapons
let toastTimer; function toast(s, big) { const e = $('toast'); e.textContent = s; e.classList.toggle('count', !!big); e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 1700); }
function notice(text, colour) {                // card for people arriving and leaving; stays a few seconds
  const e = document.createElement('div'), i = document.createElement('i'), s = document.createElement('span'); i.style.background = colour; s.textContent = text; e.append(i, s); $('notices').append(e); while ($('notices').children.length > 2) $('notices').firstChild.remove(); setTimeout(() => { e.classList.add('off'); setTimeout(() => e.remove(), 400); }, 3500);
}
function saveBest() { if (game.mode === 'title') return; const b = game.best, s = score(); if (s > b.score) b.score = s; store('stunts', b); }
function travelTo(x, z, yaw = truck.yaw) { cullAll(); setTruck(x, z, yaw); cam.init = false; updateChunks(true); setTruck(x, z, yaw); }
function showUI() {
  $('start').hidden = game.mode !== 'title'; $('pause').hidden = game.mode !== 'pause'; $('hud').hidden = game.mode === 'title'; $('hud').classList.toggle('still', game.mode === 'pause'); $('touch').classList.toggle('live', game.mode === 'play'); if (game.mode !== 'play') BigMap.show(false);
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}
function pause() {
  saveBest(); game.mode = 'pause'; keys.clear(); held.clear();
  $('pauseInfo').textContent = `${ord(Battle.rank(Me.id))} place with ${fmt(Battle.points(Me.id))} points. Stunt score ${fmt(score())}, best ${fmt(game.best.score)}.`; showUI(); Sound.update(.1, false); Net.beat(true);
}
function resume() { Menu.open(''); game.mode = 'play'; Guns.live = false; showUI(); Sound.start(); last = performance.now(); Net.beat(true); }

const QUALS = Object.keys(CONFIG.quality); let quality = load('quality', 'High'), resScale = 1;
if (!QUALS.includes(quality)) quality = 'High';
function setQuality(q) {
  quality = q; store('quality', q); const Q = CONFIG.quality[q]; resScale = 1; perf.n = perf.sum = 0;
  sun.castShadow = Q.shadows > 0; if (Q.shadows) { sun.shadow.mapSize.set(Q.shadows, Q.shadows); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  Dust.limit = Math.min(Q.particles, Dust.MAX); Dust.head = 0; setRange(Q.range); INK = Q.ink; for (const p of Object.values(PROPS)) if (p.ink) p.ink.visible = INK; scene.traverse(o => { if (o.name === 'ink') o.visible = INK; });
  Menu.draw(); resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, CONFIG.quality[quality].pixelRatio) * resScale);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
CONFIG.volume = clamp(+load('volume', CONFIG.volume) || 0, 0, 1);
const Menu = {                                 // settings and help open over the start and pause screens
  open(id) { Controls.stop(); for (const e of document.querySelectorAll('.sheet')) e.hidden = e.id !== id; if (id) { this.draw(); $(id).querySelector('.done').focus({ preventScroll: true }); $(id).querySelector('.done').blur(); } },
  get up() { return !!document.querySelector('.sheet:not([hidden])'); },
  pick(id, list, now, set) { const e = $(id); while (e.children.length < list.length) e.append(document.createElement('button')); list.forEach(([label, v], i) => { const b = e.children[i]; b.textContent = label; b.setAttribute('aria-pressed', v === now); b.onclick = () => { set(v); this.draw(); b.blur(); }; }); },
  draw() {
    if (!this.ready) return; this.pick('oQual', [['Low', 'Low'], ['Medium', 'Medium'], ['High', 'High']], quality, setQuality); this.pick('oFps', [['30', 30], ['60', 60], ['Unlimited', 0]], fps, v => { fps = v; store('fps', v); perf.n = perf.sum = 0; });
    this.pick('oMute', [['On', false], ['Off', true]], !!Sound.muted, v => Sound.mute(v)); this.pick('oHelp', [['On', 1], ['Off', 0]], CONFIG.steering.help ? 1 : 0, v => { CONFIG.steering.help = v; store('help', v); }); this.pick('oFull', [['On', 1], ['Off', 0]], Full.on ? 1 : 0, v => Full.set(v)); this.pick('oCam', [['On', 1], ['Off', 0]], cam.mouse ? 1 : 0, v => { cam.mouse = v; store('mousecam', v); }); $('oVol').value = Math.round(CONFIG.volume * 100);
  },
  step(d) { const i = VEH_NAMES.indexOf(Net.kind); Net.setKind(VEH_NAMES[(i + d + VEH_NAMES.length) % VEH_NAMES.length]); for (const b of document.querySelectorAll('.garage [aria-checked=true]')) if (b.offsetParent) b.scrollIntoView({ block: 'nearest', inline: 'center' }); this.tick(1); },
  tick(n) { Sound.blip(n ? 'square' : 'triangle', n ? 190 : 420, n ? 80 : 400, n ? .07 : .03, n ? .09 : .035); },
  start() {
    this.ready = true; Controls.start(); if (Full.can) { const go = () => { if (game.mode === 'play' || Lobby.kind) Full.go(); }; for (const id of ['bGo', 'bPublic', 'bWatch', 'bResume']) $(id).addEventListener('click', () => Full.go()); canvas.addEventListener('pointerdown', go); } else $('oFull').parentNode.hidden = true; this.draw(); $('oVol').oninput = e => Sound.volume(e.target.value / 100); for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => { this.open(b.dataset.open); b.blur(); }; for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => this.open('');
    for (const e of document.querySelectorAll('.sheet')) e.addEventListener('pointerdown', q => { if (q.target === e) this.open(''); });
    addEventListener('pointerover', e => { const b = e.target.closest?.('.menu button, .sheet button'); if (b && b !== this.on && e.pointerType === 'mouse') this.tick(0); this.on = b; }); addEventListener('click', e => { if (e.target.closest?.('.menu button, .sheet button')) { Sound.start(); this.tick(1); } });
    { const c = document.createElement('canvas'), n = c.width = c.height = 180, g = c.getContext('2d'); for (let i = 0; i < 900; i++) { const a = Math.random(); g.fillStyle = `rgba(${a > .5 ? '255,220,180' : '0,0,0'},${(.02 + Math.random() * .05).toFixed(3)})`; g.fillRect(Math.random() * n, Math.random() * n, 1 + Math.random() * (a > .9 ? 50 : 3), 1 + Math.random() * 1.5); } document.documentElement.style.setProperty('--metal', `url(${c.toDataURL()})`); }   // brushed, scratched metal for the panels
    let grab = null; canvas.addEventListener('pointerdown', e => { if (game.mode === 'title') grab = e.clientX; }); addEventListener('pointermove', e => { if (grab === null) return; cam.spin -= (e.clientX - grab) * .008; grab = e.clientX; cam.held = 3; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null; });
    $('boot').remove();
  },
};

const Controls = {                             // change the keys
  wait: null,
  note(s) { $('keyNote').textContent = s || 'Click a key to change it. Esc cancels, Backspace clears it.'; },
  start() {
    const L = $('keyRows'); for (const [a, name] of ACTIONS) { const r = document.createElement('div'), s = document.createElement('span'); s.textContent = name; r.append(s); for (let i = 0; i < 2; i++) { const b = document.createElement('button'); b.onclick = () => { this.stop(); this.wait = [a, i, b]; b.classList.add('wait'); b.textContent = 'Press a key'; b.blur(); }; b.dataset.key = a + i; r.append(b); } L.append(r); }
    addEventListener('keydown', e => { if (!this.wait) return; e.preventDefault(); e.stopImmediatePropagation(); const c = codeOf(e); if (c === 'Escape') { this.stop(); this.note(); } else this.set(c === 'Backspace' || c === 'Delete' ? '' : c); }, true);
    addEventListener('pointerdown', e => { if (!this.wait || e.pointerType === 'touch') return; e.preventDefault(); e.stopImmediatePropagation(); this.set('Mouse' + e.button); if (e.button === 0) { const eat = q => { q.stopImmediatePropagation(); q.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 400); } }, true);
    $('keyReset').onclick = () => { this.stop(); standard(); this.save('Standard keys are back.'); }; this.stop(); this.note(); this.draw();
  },
  stop() { if (this.wait) { this.wait[2].classList.remove('wait'); this.wait = null; this.draw(); } },
  set(c) {
    const [a, i] = this.wait; this.wait[2].classList.remove('wait'); this.wait = null; if (/^(Control|F\d+$|Unidentified$|$)/.test(c) && c) { this.note(`${keyName(c).replace(' Left', '')} belongs to the browser. Pick another key.`); this.draw(); return; }
    let lost = ''; if (c) for (const [o, name] of ACTIONS) for (let k = 0; k < 2; k++) if (BINDS[o][k] === c && !(o === a && k === i)) { BINDS[o][k] = ''; if (o !== a) lost = `${keyName(c)} was "${name}" before.` + (BINDS[o].some(Boolean) ? '' : ' That has no key now.'); }
    BINDS[a][i] = c; this.save(lost || (c === 'MetaLeft' && MAC ? 'Cmd + W closes the tab in a window. Play in full screen, or use another key.' : 'Saved.'));
  },
  save(s) { store('keys2', BINDS); keys.clear(); this.note(s); this.draw(); },
  draw() {
    for (const [a] of ACTIONS) for (let i = 0; i < 2; i++) { const b = document.querySelector(`[data-key=${a}${i}]`); if (b) { b.textContent = keyName(BINDS[a][i]) || '\u2013'; b.classList.toggle('none', !BINDS[a][i]); } }
    const k = (...A) => A.map(a => BINDS[a].find(Boolean)).filter(Boolean).map(c => `<kbd>${keyName(c).replace(/[&<]/g, '')}</kbd>`).join('') || '<kbd>none</kbd>'; $('helpKeys').innerHTML = [[k('gas', 'left', 'back', 'right'), 'Drive'], [k('gun'), 'Gun. Every vehicle has its own, the mouse aims'], [k('shield'), 'Shield, when you carry one'], [k('nitro'), 'Nitro, hold. It fills by itself'], [k('rollL', 'rollR'), 'Roll to the side. War Rig, Bus and Brute shove instead. Both shake off canisters'], [k('brake'), 'Brake. With the wheel turned: slide. In the air: flip or roll'], [k('look'), 'Look back, and shoot backwards'], [k('reset', 'view'), 'Put the car upright, change the view'], [k('map', 'pause'), 'Map in Zone battle, pause']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    const n = c => keyName(BINDS[c].find(Boolean)); setText($('nitro').lastChild, n('nitro') ? `Nitro (${n('nitro')})` : 'Nitro'); const G = $('guns').children; G[0].title = `Gun, ${n('gun')}`;
  },
};

function updateScore(dt) {
  const G = game, D = CONFIG.drift, T = truck;
  const was = G.drifting; G.drifting = T.grounded && T.vF > 6 && Math.abs(T.slip) > D.minAngle;
  if (G.drifting) { G.drift += D.points * T.speed * Math.min(Math.abs(T.slip), 1.2) * dt; G.grace = Math.max(G.grace, 1); }
  else if (was || G.drift) { G.idle = (G.idle || 0) + dt; if (G.idle > .35) { if (G.drift > 25) Stunts.add(G.drift > 300 ? 'Monster drift' : G.drift > 120 ? 'Long drift' : 'Drift', G.drift, .3); G.drift = 0; G.idle = 0; } }
  if (G.drifting) G.idle = 0;
  if (T.grounded && !G.drifting) { G.grace -= dt; if (G.grace < 0) { G.combo = 1; G.chain = 0; } }
  if (G.hadBest && !G.told && score() > G.best.score) { G.told = true; }
}

/* The island map is painted once, a few rows at a time, then reused by the minimap and the big map */
const MAPN = 1500, ROWS = 420, mapImg = document.createElement('canvas'), small = document.createElement('canvas'); mapImg.width = mapImg.height = MAPN; small.width = small.height = ROWS; const SPAN = HALF * 2.2;   // metres covered by the map
const mapPos = (x, z, S) => [(.5 - x / SPAN) * S, (.5 - z / SPAN) * S];   // north (+z) is up, +x is left, as seen from the drone
(function paint(row = 0) {
  let c = small.getContext('2d'); const t0 = performance.now(), tint = BIOMES.map(b => b.low.clone().lerp(b.high, .4).getStyle().match(/\d+/g).map(Number)); let img = null;
  while (row < ROWS && performance.now() - t0 < 7) {
    img = c.createImageData(ROWS, 1); const z = (.5 - (row + .5) / ROWS) * SPAN;
    for (let i = 0; i < ROWS; i++) { const x = (.5 - (i + .5) / ROWS) * SPAN, d = inland(x, z); let r, g, b; if (d < 0) { const k = smooth(0, 260, -d); r = lerp(150, 74, k); g = lerp(196, 121, k); b = lerp(172, 138, k); } else { const s = clamp(1 + (coastHeight(x + 9, z, d + 1) - coastHeight(x - 9, z, d - 1)) * -.026, .72, 1.16); weigh(x, z); r = g = b = 0; for (let q = 0; q < W.length; q++) { r += W[q] * tint[q][0] * s; g += W[q] * tint[q][1] * s; b += W[q] * tint[q][2] * s; } const k = 1 - smooth(25, 70, d); r = lerp(r, 240, k); g = lerp(g, 214, k); b = lerp(b, 165, k); } img.data.set([r, g, b, 255], i * 4); }
    c.putImageData(img, 0, row++);
  }
  if (row < ROWS) { setTimeout(paint, 8, row); return; }
  c = mapImg.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, MAPN, MAPN);
  c.lineJoin = c.lineCap = 'round'; for (const [w, s] of [[6, 'rgba(120,78,50,.55)'], [2.6, 'rgba(255,240,210,.9)']]) for (const R of ROADS) { c.beginPath(); for (const p of R.pts) c.lineTo(...mapPos(p.x, p.z, MAPN)); if (R.closed) c.closePath(); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
  lapPath(c, p => mapPos(p.x, p.z, MAPN), [[LAP.w * 2 / SPAN * MAPN + 3, 'rgba(94,52,34,.9)'], [LAP.w * 2 / SPAN * MAPN, '#e9cf9c']]);
  for (const t of CAMPS) { const [x, y] = mapPos(t.X, t.Z, MAPN), q = rng(t.X | 0), n = t.sheds || 9, R = t.r / SPAN * MAPN; c.fillStyle = '#5d3f30'; for (let i = 0; i < n; i++) { const a = q() * TAU, r = n > 1 ? R * .6 * q() + 1 : 0, s = 3.4; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a); c.fillRect(-s / 2, -s / 2, s * 1.3, s); c.restore(); } if (t.kind) { c.beginPath(); c.arc(x, y, 62 / SPAN * MAPN, 0, TAU); c.lineWidth = 3; c.strokeStyle = '#8e3a22'; c.stroke(); } }
})();
function lapPath(c, at, L) { c.lineJoin = c.lineCap = 'round'; const [w0, s0] = L[0]; for (const C of LAP.cuts) for (const [w, s] of [[w0 * .42, s0], [w0 * .22, '#ffb63a']]) { c.beginPath(); for (const p of C.pts) c.lineTo(...at(p)); c.lineTo(...at(C.pts[C.pts.length - 1].next)); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } for (const [w, s] of L) { c.beginPath(); for (const p of LAP.pts) c.lineTo(...at(p)); c.closePath(); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } }
function marker(c, x, y, yaw, colour, size, me) { c.save(); c.translate(x, y); c.rotate(-yaw); c.fillStyle = colour; c.strokeStyle = '#2c2430'; c.lineWidth = size * .28; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -size); c.lineTo(size * .75, size * .8); c.lineTo(0, size * .4); c.lineTo(-size * .75, size * .8); c.closePath(); c.stroke(); c.fill(); c.restore(); }
function ring(c, x, y, colour, r) { const t = (performance.now() / 1300) % 1; c.beginPath(); c.arc(x, y, r * (.7 + t * 1.3), 0, TAU); c.strokeStyle = colour; c.globalAlpha = 1 - t; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; }

const mapCtx = $('map').getContext('2d'); let hudTick = 0; const gauge = { rev: -1, nitro: -1 };
function updateHUD() {
  const T = truck, G = game, kmh = T.speed * 3.6;
  const share = clamp(kmh / (DRIVE.boostSpeed + heavy(car) * CONFIG.truck.momentum), 0, 1), nitro = Math.round(T.boost * 100), rev = Math.round(share * 200) / 2; setText($('kmh'), String(Math.round(kmh)));
  if (gauge.rev !== rev) { gauge.rev = rev; $('arc').setAttribute('stroke-dasharray', `${rev % 1000} 200`); $('needle').style.transform = `rotate(${(-130 + (rev % 1000) * 2.6).toFixed(1)}deg)`; } if (gauge.nitro !== nitro) { gauge.nitro = nitro; $('nitroBar').style.transform = `scaleX(${nitro / 100})`; $('nitro').classList.toggle('low', nitro < 3); } if (gauge.on !== T.boosting) { gauge.on = T.boosting; $('nitro').classList.toggle('on', T.boosting); }
  if (hudTick++ % 4) return;
  setText($('surface'), T.grounded ? T.surface.name : 'Airborne'); setText($('score'), fmt(Battle.points(Me.id))); 
  if (hudTick % 24 === 1) { Net.drawList(); setText($('place'), placeName(T.x, T.z)); }
  if (hudTick % 480 === 1) saveBest();
  if (hudTick % 8 === 1) { drawMap(); if (BigMap.open) BigMap.draw(); }
}
function drawMap() {
  const c = mapCtx, S = 312, view = Pit.on ? 330 : 760, k = S / view, X = x => S / 2 - (x - truck.x) * k, Y = z => S / 2 - (z - truck.z) * k, [mx, my] = mapPos(truck.x, truck.z, MAPN), w = view / SPAN * MAPN;
  c.fillStyle = '#4a798a'; c.fillRect(0, 0, S, S); c.imageSmoothingEnabled = true; c.drawImage(mapImg, mx - w / 2, my - w / 2, w, w, 0, 0, S, S);
  c.fillStyle = '#f0653a'; for (const r of RAMPS) { const x = X(r.x), y = Y(r.z); if (x < 0 || x > S || y < 0 || y > S) continue; c.save(); c.translate(x, y); c.rotate(-r.yaw); c.beginPath(); c.moveTo(0, -7); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore(); }
  Battle.chart(c, X, Y, k);
  for (const p of Net.seen()) {             // friends are always on the map; far ones sit on the edge, pointing the way
    const dx = X(p.T.x) - S / 2, dy = Y(p.T.z) - S / 2, m = Math.max(Math.abs(dx), Math.abs(dy)) / (S / 2 - 20), far = m > 1, x = S / 2 + dx / Math.max(m, 1), y = S / 2 + dy / Math.max(m, 1), col = PAINTS[p.paint];
    ring(c, x, y, col, 15); marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, p.bot === undefined ? 14 : 11); if (far && p.bot === undefined) { c.font = '700 19px Saira, system-ui, sans-serif'; c.textAlign = x > S * .75 ? 'right' : x < S * .25 ? 'left' : 'center'; c.lineWidth = 4; c.strokeStyle = '#2c2430'; c.fillStyle = '#fff'; const s = fmtD(Math.hypot(p.T.x - truck.x, p.T.z - truck.z)), ty = clamp(y + (y > S / 2 ? -22 : 34), 20, S - 8); c.strokeText(s, clamp(x, 8, S - 8), ty); c.fillText(s, clamp(x, 8, S - 8), ty); }
  }
  marker(c, S / 2, S / 2, truck.yaw, '#fff', 16);
}
const BigMap = {                               // Tab, or tap the minimap
  open: false, S: 1000,
  show(on) { if (Race.on || Pit.on) on = false; this.open = on; $('bigmap').hidden = !on; if (on) this.draw(); },
  stand() {                                    // everyone in the match, best first
    const L = [...Net.seenAll()].sort((a, b) => Battle.points(b.id) - Battle.points(a.id) || Battle.kills(b.id) - Battle.kills(a.id)), T = $('rows'); while (T.children.length > L.length) T.lastChild.remove(); setText($('stHead'), M.ph === 'start' ? 'Get ready' : `Zone ${M.i + 1} of ${B$.zones}`); setText($('stSub'), M.ph === 'race' ? `Race: ${mmss(M.t + .99)} left` : M.ph === 'fight' ? `Fight: ${mmss(M.t + .99)} left` : '');
    L.forEach((F, i) => { let r = T.children[i]; if (!r) { r = document.createElement('tr'); for (let n = 0; n < 5; n++) r.append(document.createElement('td')); r.children[1].append(document.createElement('span'), document.createElement('mark')); T.append(r); } const c = r.children, gold = F.id === M.h; r.style.setProperty('--c', PAINTS[F.paint]); r.className = (F === Me ? 'me ' : '') + (F.dead ? 'out' : ''); setText(c[0], String(i + 1)); setText(c[1].firstChild, F === Me ? 'You' : F.name); c[1].lastChild.hidden = !gold; if (gold) setText(c[1].lastChild, `Bounty +${Battle.bounty()}`); setText(c[2], String(Battle.points(F.id))); setText(c[3], String(Battle.kills(F.id))); setText(c[4], String(M.x[F.id] || 0)); });
  },
  draw() {
    this.stand(); const c = $('island').getContext('2d'), S = this.S; c.imageSmoothingEnabled = true; c.drawImage(mapImg, 0, 0, S, S); c.textAlign = 'center'; c.lineJoin = 'round';
    const text = (s, x, y, f, fill = '#fff') => { c.font = f; c.lineWidth = 7; c.strokeStyle = 'rgba(44,36,48,.8)'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
    for (const b of BIOMES) { if (b.name === 'Scrub Flats') continue; const [x, y] = mapPos(b.X, b.Z, S); text(b.name, x, y, 'italic 600 22px Saira, system-ui, sans-serif', '#ffe9c4'); }
    for (const t of CAMPS) { if (!t.name) continue; const [x, y] = mapPos(t.X, t.Z, S); text(t.name, x, y - t.r / SPAN * S - 10, '700 27px Saira, system-ui, sans-serif'); }
    Battle.chart(c, x => mapPos(x, 0, S)[0], z => mapPos(0, z, S)[1], S / SPAN, true);
    for (const p of Net.seen()) { const [x, y] = mapPos(p.T.x, p.T.z, S); ring(c, x, y, PAINTS[p.paint], 24); marker(c, x, y, p.T.yaw, PAINTS[p.paint], 20); text(p.name, x, y + 48, '700 25px Saira, system-ui, sans-serif'); }
    const [x, y] = mapPos(truck.x, truck.z, S); ring(c, x, y, '#fff', 24); marker(c, x, y, truck.yaw, '#fff', 22); text('You', x, y + 50, '700 25px Saira, system-ui, sans-serif');
  },

};

/* The garage: one card per vehicle on the start and pause screens. Pictures are taken once at start-up */
const SHOTS = {}, VEH_LABEL = k => k === 'Rig' ? 'War Rig' : k === 'Hotrod' ? 'Hot Rod' : k;
function thumbs() {
  const S = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(26, 1.6, .1, 60), L = new THREE.DirectionalLight('#ffe6c0', 4.2), TW = 384, TH = 240, rt = new THREE.WebGLRenderTarget(TW, TH, { samples: 4, colorSpace: THREE.SRGBColorSpace }), px = new Uint8Array(TW * TH * 4), old = renderer.shadowMap.autoUpdate; S.fog = new THREE.Fog('#fff', 500, 900); L.position.set(-3, 6, 6); S.add(L, new THREE.HemisphereLight('#f4eee6', '#e2b07a', 2.5)); renderer.shadowMap.autoUpdate = false;
  for (const k of VEH_NAMES) {
    const r = makeRig(k, k === 'Interceptor' ? 'Blue' : k === 'Scrapper' ? 'Rust' : k === 'Buggy' ? 'Mustard' : k === 'Brute' ? 'Teal' : k === 'Rig' ? 'Olive' : k === 'Rally' ? 'Blue' : k === 'Hotrod' ? 'Rust' : k === 'Hearse' ? 'Bone' : k === 'Camper' ? 'Teal' : k === 'Bus' ? 'Mustard' : 'White'), v = VEH[k]; S.add(r.root); r.root.rotation.y = .75; r.root.updateMatrixWorld(true); const P = [], q = new V3(), dir = new V3(0, .40, 1).normalize(), mid = new V3(0, v.wr + .6, 0); r.root.traverse(o => { if (!o.isMesh || o.name === 'ink') return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) P.push(q.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).clone()); }); let d = 16;
    for (let n = 0; n < 5; n++) { cam2.position.copy(mid).addScaledVector(dir, d); cam2.lookAt(mid); cam2.updateMatrixWorld(); const lo = [9, 9], hi = [-9, -9]; for (const p of P) { q.copy(p).project(cam2); lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y); } const s = d * Math.tan(cam2.fov / 2 * Math.PI / 180); mid.x += (lo[0] + hi[0]) / 2 * s * cam2.aspect; mid.y += (lo[1] + hi[1]) / 2 * s * 1.05; d *= Math.max((hi[0] - lo[0]) / 1.9, (hi[1] - lo[1]) / 1.86); } cam2.position.copy(mid).addScaledVector(dir, d); cam2.lookAt(mid);
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(S, cam2); renderer.readRenderTargetPixels(rt, 0, 0, TW, TH, px); renderer.setRenderTarget(null); S.remove(r.root); dropRig(r);
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'), I = g.createImageData(TW, TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const a = ((TH - 1 - y) * TW + x) * 4, b = (y * TW + x) * 4; for (let q = 0; q < 3; q++) I.data[b + q] = px[a + q]; I.data[b + 3] = px[a + 3]; } g.putImageData(I, 0, 0); SHOTS[k] = c.toDataURL();
  }
  rt.dispose(); renderer.shadowMap.autoUpdate = old; renderer.shadowMap.needsUpdate = true;
  for (const box of document.querySelectorAll('.garage')) for (const k of VEH_NAMES) {
    const b = document.createElement('button'); b.dataset.k = k; b.setAttribute('role', 'radio'); b.innerHTML = `<img alt="" src="${SHOTS[k]}"><b>${VEH_LABEL(k)}</b>`; b.onclick = () => { Net.setKind(k); b.blur(); }; box.append(b);
  }
  drawGarage();
}
function drawGarage() {
  const v = VEH[Net.kind], bar = (n, f) => { const L = VEH_NAMES.map(k => f(VEH[k])), lo = Math.min(...L), hi = Math.max(...L); return `<span>${n}</span><u style="--v:${Math.round(12 + 88 * (f(v) - lo) / (hi - lo))}%"></u>`; };
  if (v) for (const e of document.querySelectorAll('.spec')) e.innerHTML = `<h3>${VEH_LABEL(Net.kind)}</h3><p>${v.note}. <b>${v.gun.name}:</b> ${v.gun.text}</p><p><b>Against it:</b> ${v.beat}</p><i>${bar('Speed', q => q.top + heavy(q) * CONFIG.truck.momentum)}${bar('Acceleration', q => q.engine)}${bar('Health', q => q.hp)}${bar('Ramming', q => q.ram)}${bar('Grip', q => q.grip)}${bar('Turning', q => q.turn * q.quick)}</i>`;
  for (const b of document.querySelectorAll('.garage button')) b.setAttribute('aria-checked', b.dataset.k === Net.kind); }

/* ===== 14. MULTIPLAYER =================================================================
   There is no game server of our own. Two routes run side by side:
     1. relay    small encrypted messages through free public MQTT brokers (CONFIG.net.brokers).
                 Works on any network that can open a secure WebSocket, so friends always see
                 each other within a few seconds.
     2. direct   a WebRTC connection between the two browsers, set up through the relay. Smoother
                 when the networks allow it; if it can't be made, the relay simply carries on.
   Everybody generates the same island from CONFIG.world.seed, simulates only their own truck
   and sends its state. Other trucks are drawn slightly in the past, blended between updates.
   Everything received comes from another person's browser, so it is checked before use.
   Changing the terrain or message layout? Raise PROTOCOL so old and new versions don't mix.  */
const PROTOCOL = 17, APP_ID = 'dune-and-tide-q7m2x9';
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : null;
const cleanName = s => String(s ?? '').replace(/[^\p{L}\p{N}\p{Emoji_Presentation} _.'-]/gu, '').trim().slice(0, 14);
const utf = new TextEncoder(), unutf = new TextDecoder(), hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');

class Broker {                                 // the small part of MQTT 3.1.1 the game needs (QoS 0 only)
  constructor(url, topics, onMessage, onChange) { Object.assign(this, { url, topics, onMessage, onChange, up: false, closed: false, tries: 0, buf: new Uint8Array(0) }); this.open(); }
  static str(s) { const b = utf.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  packet(type, body) { const len = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; len.push(d); } while (n); const p = new Uint8Array(1 + len.length + body.length); p[0] = type; p.set(len, 1); p.set(body, 1 + len.length); try { if (this.ws.readyState === 1) this.ws.send(p); } catch {} }
  open() {
    const u = new URL(this.url), user = decodeURIComponent(u.username), pass = decodeURIComponent(u.password); u.username = u.password = ''; let ws; try { ws = this.ws = new WebSocket(u.href, 'mqtt'); } catch { return; }
    ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0); const S = Broker.str, stuck = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => this.packet(0x10, [...S('MQTT'), 4, 2 | (user ? 0xC0 : 0), 0, 45, ...S('dt' + hex(crypto.getRandomValues(new Uint8Array(9)))), ...(user ? [...S(user), ...S(pass)] : [])]);
    ws.onmessage = e => { if (e.data instanceof ArrayBuffer && ws === this.ws) this.read(new Uint8Array(e.data), stuck); };
    ws.onclose = () => { clearTimeout(stuck); clearInterval(this.ping); const was = this.up; this.up = false; if (was) this.onChange(); if (!this.closed) { this.timer = setTimeout(() => this.open(), Math.min(30000, 1500 * 2 ** this.tries++) * (.7 + Math.random() * .6)); } };
  }
  read(d, stuck) {
    let b = this.buf; if (b.length) { const j = new Uint8Array(b.length + d.length); j.set(b); j.set(d, b.length); b = j; } else b = d;
    for (;;) {
      if (b.length < 2) break; let n = 0, m = 1, i = 1, c; do { if (i >= b.length || i > 4) { this.buf = b; return; } c = b[i++]; n += (c & 127) * m; m *= 128; } while (c & 128);
      if (n > 65536) { this.ws.close(); return; } if (b.length < i + n) break; const body = b.subarray(i, i + n), type = b[0] >> 4;
      if (type === 2) { if (body[1] === 0) this.packet(0x82, [0, 1, ...this.topics.flatMap(t => [...Broker.str(t), 0])]); else this.ws.close(); }
      else if (type === 9) { clearTimeout(stuck); this.up = true; this.tries = 0; clearInterval(this.ping); this.ping = setInterval(() => this.packet(0xC0, []), 20000); this.onChange(); }
      else if (type === 3) { const tl = body[0] << 8 | body[1], q = b[0] >> 1 & 3; this.onMessage(body.slice(2 + tl + (q ? 2 : 0)), this); }
      b = b.subarray(i + n);
    }
    this.buf = b.slice();
  }
  publish(topic, bytes) { if (!this.up || this.ws.bufferedAmount > 60000) return; const t = Broker.str(topic), p = new Uint8Array(t.length + bytes.length); p.set(t); p.set(bytes, t.length); this.packet(0x30, p); }
  close() { this.closed = true; clearTimeout(this.timer); clearInterval(this.ping); if (this.up) this.packet(0xE0, []); this.up = false; this.ws?.close(); }
}

const Net = {
  players: new Map(), brokers: [], status: 'connecting', solo: false, room: '', code: '', maker: false, n: 1, session: 0, id: '', seq: 0, born: 0, recent: [], gone: new Set(),
  name: cleanName(load('name', '')) || 'Driver ' + (10 + Math.floor(Math.random() * 90)), paint: load('paint', 'White'), kind: load('vehicle', VEH_NAMES[0]),
  seenAll() { return [...this.friends(), ...[...Battle.bots.values()].filter(b => b.live), ...(Me.wait ? [] : [Me])]; },
  trucks() { return this.friends().map(p => p.T); },
  seen() { return [...this.friends(), ...Battle.bots.values()].filter(p => p.live && !p.dead && !(on(p, 'invis') && Battle.host)); },
  friends() { return [...this.players.values()].filter(p => p.live); },

  // --- connection ---
  start() { setInterval(() => this.send(), 1000 / CONFIG.net.sendRate); setInterval(() => this.beat(), 2500); },
  async connect() {
    const me = ++this.session; this.leave(); this.key = null; this.id = ''; this.born = 0; this.setStatus('off'); if (this.solo || !this.room) return;
    if (!globalThis.crypto?.subtle || !globalThis.WebSocket) return; this.setStatus('connecting');
    const N = CONFIG.net, room = `${APP_ID}-v${PROTOCOL}-${CONFIG.world.seed}-${CONFIG.world.size}-${this.room}-${this.n}`, dig = async s => crypto.subtle.digest('SHA-256', utf.encode(s));
    const key = await crypto.subtle.importKey('raw', await dig('key:' + room), 'AES-GCM', false, ['encrypt', 'decrypt']), base = 'dunetide/' + hex(await dig('room:' + room)).slice(0, 24); if (me !== this.session) return;
    this.key = key; this.base = base; this.id = hex(crypto.getRandomValues(new Uint8Array(8))); this.born = Date.now() - (this.maker ? 1e10 : 0); this.seq = 0;   // whoever made the room stays its leader, also when the clocks of two computers differ
    this.brokers = N.brokers.map(u => { try { return new Broker(u, [base + '/all', base + '/' + this.id], (b, k) => { if (me === this.session) this.receive(b, k); }, () => { if (me === this.session) this.brokerChange(); }); } catch (e) { console.warn('Bad relay address', u); return null; } }).filter(Boolean);
    this.slow = setTimeout(() => { if (me === this.session && this.status === 'connecting') this.setStatus('off'); }, 14000);
  },
  brokerChange() { const up = this.brokers.some(b => b.up); if (up) this.beat(true); this.setStatus(up || this.friends().some(p => p.direct) ? 'on' : 'connecting'); },
  leave() {  this.post('bye', 0); clearTimeout(this.slow); for (const id of [...this.players.keys()]) this.drop(id, true); const old = this.brokers; this.brokers = []; setTimeout(() => old.forEach(b => b.close()), 250); },
  setStatus(s) { if (this.status !== s) { this.status = s; this.drawStatus(); } },

  // --- relay messages: [sender, sequence, kind, data], encrypted with a key made from the room name ---
  async post(kind, data, to, brokers = this.brokers) {
    const key = this.key; if (!key || !brokers.some(b => b.up)) return; const iv = crypto.getRandomValues(new Uint8Array(12)), topic = this.base + '/' + (to || 'all'), msg = utf.encode(JSON.stringify([this.id, ++this.seq, kind, data]));
    try { const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, msg)), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); for (const b of brokers) b.publish(topic, out); } catch (e) { console.warn('Relay send failed', e); }
  },
  async receive(bytes, broker) {
    if (bytes.length < 30 || bytes.length > 40000) return; const me = this.session; let m; try { m = JSON.parse(unutf.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, this.key, bytes.subarray(12)))); } catch { return; }
    if (me !== this.session || !Array.isArray(m)) return; const [id, seq, kind, d] = m; if (typeof id !== 'string' || !/^[0-9a-f]{16}$/.test(id) || id === this.id || !Number.isInteger(seq)) return;
    if (this.gone.has(id)) return; if (kind === 'bye') { this.gone.add(id); this.drop(id); return; } const p = this.player(id); if (!p) return; p.heard.set(broker, performance.now());
    if (p.seen.has(seq)) return; p.seen.add(seq); if (p.seen.size > 300) p.seen = new Set([...p.seen].slice(-120));   // the same message also arrives through the other brokers
    this.handle(p, kind, d, false);
  },
  handle(p, kind, d, direct) {
    p.alive = performance.now();
    if (kind === 'hi') this.onHello(p, d); else if (kind === 's') this.onState(p, d, direct); else if (kind === 'x') this.onBreak(d); else if (kind === 'rtc' && !direct) this.onSignal(p, d); else if (p.met && /^[amghkbrfqzcouv]$/.test(kind)) Battle.onEvent(p, kind, d);
  },
  // --- direct links. Of each pair, the lower id makes the offer ---
  dial(p) {
    if (!CONFIG.net.direct || !globalThis.RTCPeerConnection || p.direct || this.id > p.id || p.tries >= 4 || performance.now() < p.dialAt) return;
    p.dialAt = performance.now() + 12000 * ++p.tries; this.offer(p).catch(e => console.warn('Direct link', e.message));
  },
  peer(p) {
    p.pc?.close(); p.direct = false; const N = CONFIG.net, pc = p.pc = new RTCPeerConnection({ iceServers: [...N.stun.map(urls => ({ urls })), ...N.turn] });
    p.fast = pc.createDataChannel('s', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }); p.sure = pc.createDataChannel('e', { negotiated: true, id: 1 });
    p.fast.onopen = () => { if (p.pc === pc) { p.direct = true; p.tries = 0; this.setStatus('on'); this.drawList(); } };
    for (const c of [p.fast, p.sure]) c.onmessage = e => { if (p.pc !== pc || typeof e.data !== 'string' || e.data.length > 40000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (Array.isArray(m) && this.players.get(p.id) === p) this.handle(p, m[0], m[1], true); };
    pc.onconnectionstatechange = () => { if (p.pc !== pc) return; if (pc.connectionState === 'connected' && p.fast.readyState === 'open') p.direct = true; else if (/disconnected|failed|closed/.test(pc.connectionState)) { p.direct = false; if (pc.connectionState === 'failed') p.dialAt = performance.now() + 3000; } };
    return pc;
  },
  gathered(pc) { return new Promise(ok => { const t = setTimeout(ok, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); },
  async offer(p) { const pc = this.peer(p), call = p.call = (p.call || 0) + 1; await pc.setLocalDescription(); await this.gathered(pc); if (p.pc === pc) this.post('rtc', { t: 'offer', c: call, s: pc.localDescription.sdp }, p.id); },
  async onSignal(p, d) {
    if (!d || typeof d.s !== 'string' || d.s.length > 30000 || !CONFIG.net.direct || !globalThis.RTCPeerConnection) return;
    try {
      if (d.t === 'offer' && this.id > p.id) { const pc = this.peer(p); await pc.setRemoteDescription({ type: 'offer', sdp: d.s }); await pc.setLocalDescription(); await this.gathered(pc); if (p.pc === pc) this.post('rtc', { t: 'answer', c: d.c, s: pc.localDescription.sdp }, p.id); }
      else if (d.t === 'answer' && d.c === p.call && p.pc?.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp: d.s });
    } catch (e) { console.warn('Direct link', e.message); }
  },

  // --- sending ---
  beat(now) {                                  // "I am here", every 2.5 seconds and whenever something changes
    if (!this.key || this.solo) return; if (now && performance.now() - (this.beatAt || 0) < 250) { this.again ||= setTimeout(() => { this.again = 0; this.beat(true); }, 260); return; } this.beatAt = performance.now();
    this.post('hi', { n: this.name, p: this.paint, v: this.kind, m: Lobby.on && game.mode === 'title' ? 'lobby' : game.mode, b: this.born, h: document.hidden ? 1 : 0, sc: score() });
  },
  state(F) {
    const T = F.T, q = (v, k) => Math.round((v || 0) * k) / k, f = (T.grounded ? 1 : 0) | (T.braking ? 2 : 0) | (T.hand ? 4 : 0) | (T.gas ? 8 : 0) | (F.me && game.mode === 'pause' ? 16 : 0) | (T.boosting ? 32 : 0);
    return [0, q(T.x, 100), q(T.y, 100), q(T.z, 100), q(wrapPi(T.yaw), 1000), q(T.pitch, 1000), q(T.roll, 1000), q(T.vx, 100), q(T.vz, 100), q(T.steer, 50), q(T.lean, 1000), f, F.me ? score() : 0, q(wrapPi(T.flip), 1000), q(wrapPi(T.barrel), 1000), ...Battle.pack(F)];
  },
  send() {
    if (!this.players.size || game.mode === 'title') return;
    const now = performance.now(), slow = game.mode === 'pause' || document.hidden; if (slow && now - (this.sent || 0) < 900) return; this.sent = now;
    const d = this.state(Me); d[0] = Math.round(now); d.push(Battle.isHost() ? [...Battle.bots.values()].filter(b => b.live).map(b => { const e = this.state(b); e[0] = b.bot; return e; }) : 0);
    let direct = null; const via = new Set();
    for (const p of this.players.values()) {
      if (p.direct && p.fast.readyState === 'open') { direct ||= JSON.stringify(['s', d]); try { if (p.fast.bufferedAmount < 20000) p.fast.send(direct); continue; } catch {} }
      const b = this.brokers.find(b => b.up && now - (p.heard.get(b) ?? -1e9) < 7000) || this.brokers.find(b => b.up); if (b) via.add(b);   // one broker both of us are on
    }
    if (via.size && now - (this.relayed || 0) > 1000 / CONFIG.net.relayRate - 4) { this.relayed = now; this.post('s', d, null, [...via]); }
  },
  broke(id, dx, dz, v) {                       // tell the others what was smashed; bundled to keep the message count low
    if (id < 0) return; this.recent.push([id, performance.now()]); if (this.recent.length > 400) this.recent.shift(); if (!this.players.size) return;
    (this.queue ||= []).push([id, Math.round(dx * 100) / 100, Math.round(dz * 100) / 100, Math.round(v * 10) / 10]); this.flush ||= setTimeout(() => { this.flush = 0; const q = this.queue; this.queue = []; this.tell(q); }, 120);
  },
  cast(kind, data) { if (this.players.size) this.tell(data, null, kind); },
  tell(list, only, kind = 'x') { const m = JSON.stringify([kind, list]); let relay = false; for (const p of only ? [only] : this.players.values()) { if (p.direct && p.sure.readyState === 'open') { try { p.sure.send(m); continue; } catch {} } relay = true; } if (relay) this.post(kind, list, only?.id); },

  // --- receiving ---
  player(id) {
    let p = this.players.get(id);
    if (!p) {
      if (this.players.size >= CONFIG.net.maxPlayers * 2) return null;
      p = this.blank(id);
      this.players.set(id, p);
    }
    return p;
  },
  tag() {                                      // the sign over a car: name, health, chosen gun, speech
    const L = document.createElement('div'), el = (t, ...c) => { const e = document.createElement(t); e.append(...c); return e; }; L.append(el('i'), el('span'), el('u', el('s')), el('em', el('img')), el('q')); for (const m of L.querySelectorAll('img')) { m.alt = ''; m.src = icon(0); } L.lastChild.hidden = L.hidden = true; $('labels').append(L); return L;
  },
  blank(id) {
    return fresh({ id, name: 'Driver', paint: 'White', kind: VEH_NAMES[0], mode: '', live: false, buf: [], offset: null, play: null, at: 0, alive: performance.now(), score: 0, paused: false, rig: null, label: this.tag(), get V() { return VEH[this.kind]; }, local: false, heard: new Map(), seen: new Set(), direct: false, tries: 0, dialAt: 0, delay: CONFIG.net.relayDelay,
        T: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, vx: 0, vz: 0, vF: 0, vL: 0, speed: 0, steer: 0, lean: 0, dive: 0, heave: 0, wheelH: [0, 0, 0, 0], grounded: true, surface: CONFIG.surfaces.sand, depth: 0, carry: [0, 0], trail: [null, null, null, null], yawRate: 0, heaveV: 0, slide: 0, slip: 0, vy: 0, fly: 0, boost: 0, airTime: 0 } });
  },
  onHello(p, d) {
    if (!d || typeof d !== 'object') return; const first = !p.met, was = p.mode;
    p.name = cleanName(d.n) || 'Driver'; const paint = PAINT_NAMES.includes(d.p) ? d.p : 'White'; const kind = VEH_NAMES.includes(d.v) ? d.v : VEH_NAMES[0]; if (p.rig && (p.paint !== paint || p.kind !== kind)) { dropRig(p.rig); p.rig = null; } p.paint = paint; if (p.kind !== kind) { p.kind = kind; p.max = B$.health[kind]; } p.label.firstChild.style.background = PAINTS[paint];
    p.mode = ['title', 'lobby', 'play', 'pause'].includes(d.m) ? d.m : 'title'; p.hidden = !!d.h; p.born = num(d.b, 0, 1e14) ?? 0; p.score = num(d.sc, 0, 1e12) ?? 0;
    if (first) { p.met = true; this.beat(true); this.makeRoom(); if (!this.players.has(p.id)) return; const now = performance.now(), keep = this.recent.filter(r => now - r[1] < RESPAWN()).slice(-120).map(r => [r[0], 0, 0, 0]); if (keep.length) this.tell(keep, p); }
    if (game.mode !== 'title') { if (p.mode === 'lobby' && first) notice(`${p.name} is here and joins ${Race.on ? 'the next race' : Pit.on ? 'soon' : 'at the next zone'}`, PAINTS[paint]); else if (/play|pause/.test(p.mode) && !/play|pause/.test(was || '')) { notice(`${p.name} joined the match`, PAINTS[paint]); Sound.chime(3); } }
    if (/title|lobby/.test(p.mode) && p.live) this.unlive(p); if (Lobby.on) Lobby.t = 0;
    this.dial(p); this.drawList(); this.drawStatus();
  },
  makeRoom() {                                 // lobby full: whoever came last moves on to the next one. A friends' room just says so
    const ahead = [...this.players.values()].filter(q => q.met && (q.born < this.born || (q.born === this.born && q.id < this.id))).length; if (ahead < CONFIG.net.maxPlayers || game.mode !== 'title') return; if (Lobby.kind === 'public') { if (this.n < 40) { this.n++; Lobby.upAt = 0; Object.assign(M, { ph: 'lobby', t: CONFIG.lobby.publicSeconds }); this.connect(); } } else setTimeout(() => Lobby.leave(`The room “${Net.code}” is full. ${CONFIG.net.maxPlayers} is the most.`));
  },
  onBreak(d) { if (!Array.isArray(d)) return; for (const e of d.slice(0, 160)) { if (!Array.isArray(e)) continue; const id = num(e[0], 0, 512 ** 3); if (id === null || !Number.isInteger(id)) continue; const v = num(e[3], 0, 60) ?? 5; Smash.remote(id, num(e[1], -1, 1) ?? 0, num(e[2], -1, 1) ?? 0, v); } },
  onState(p, d, direct) {
    if (!Array.isArray(d) || d.length < 22) return; const R = HALF * 2;
    const s = [num(d[0], 0, 1e12), num(d[1], -R, R), num(d[2], -50, 200), num(d[3], -R, R), num(d[4], -7, 7), num(d[5], -2, 2), num(d[6], -2, 2), num(d[7], -90, 90), num(d[8], -90, 90), num(d[9], -1, 1), num(d[10], -1, 1), num(d[11], 0, 255), num(d[13], -4, 4), num(d[14], -4, 4)];
    if (s.includes(null)) return;
    const now = performance.now(), off = now - s[0];
    // the smallest gap between their clock and ours is the least delayed message; creep upward to follow drift
    if (p.viaDirect !== direct) { p.viaDirect = direct; p.offset = null; }
    p.offset = p.offset === null || Math.abs(off - p.offset) > 3000 ? off : Math.min(off, p.offset + 0.4);
    const last = p.buf[p.buf.length - 1]; if (last && s[0] <= last[0]) { if (last[0] - s[0] > 3000) p.buf.length = 0; else return; }
    if (last && Math.hypot(s[1] - last[1], s[3] - last[3]) > 90) { p.buf.length = 0; Tracks.lift(p.T); }  // they jumped: don't slide across the map
    p.buf.push(s); if (p.buf.length > 30) p.buf.shift(); p.at = now; p.paused = !!(s[11] & 16); p.score = num(d[12], 0, 1e12) ?? 0;
    if (Array.isArray(d[22])) Battle.onBots(p, d[22], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18], d[19], d[20], d[21]);
    if (!p.live && p.met) { p.live = true; p.T.x = s[1]; p.T.z = s[3]; this.drawList(); this.drawStatus(); }
  },
  unlive(p) { p.live = false; p.buf.length = 0; if (p.rig) p.rig.root.visible = false; Tracks.lift(p.T); this.drawList(); },
  drop(id, quiet) {
    const p = this.players.get(id); if (!p) return; this.players.delete(id); p.label.remove(); if (p.rig) dropRig(p.rig); const pc = p.pc; p.pc = null; pc?.close();
    if (!quiet && p.met && p.mode !== 'title') notice(`${p.name} left`, '#9a8f8a'); this.drawList(); this.drawStatus();
  },

  // --- drawing other trucks ---
  update(dt) {
    const now = performance.now();
    Battle.elect();
    for (const p of [...this.players.values(), ...Battle.bots.values()]) {
      if (p.bot >= 0 && !p.local && now - p.alive > 6000) { Battle.dropBot(p); continue; }
      if (p.bot === undefined && now - p.alive > (p.hidden ? 75000 : 11000)) { this.drop(p.id); continue; }
      if (!p.live) continue; const T = p.T; let y = T.y; if (!p.local) {
      if (!p.buf.length) continue;
      const want = p.viaDirect ? CONFIG.net.delay : CONFIG.net.relayDelay; p.delay += (want - p.delay) * damp(1, dt);
      const B = p.buf, t = now - (p.play = p.play === null || Math.abs(p.offset - p.play) > 400 ? p.offset : p.play + (p.offset - p.play) * damp(1.5, dt)) - p.delay * 1000; let i = B.length - 1; while (i > 0 && B[i][0] > t) i--;
      const a = B[i], b = B[i + 1]; let x, z, yaw, pitch, roll, vx, vz, steer, lean, flip = a[12], barrel = a[13];
      if (b && t >= a[0]) {
        const h = (b[0] - a[0]) / 1000, k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), k2 = k * k, k3 = k2 * k, m = (p0, v0, p1, v1) => (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * h * v0 + (3 * k2 - 2 * k3) * p1 + (k3 - k2) * h * v1;
        x = m(a[1], a[7], b[1], b[7]); z = m(a[3], a[8], b[3], b[8]); y = lerp(a[2], b[2], k); yaw = a[4] + wrapPi(b[4] - a[4]) * k; pitch = lerp(a[5], b[5], k); roll = lerp(a[6], b[6], k); vx = lerp(a[7], b[7], k); vz = lerp(a[8], b[8], k); steer = lerp(a[9], b[9], k); lean = lerp(a[10], b[10], k); flip = a[12] + wrapPi(b[12] - a[12]) * k; barrel = a[13] + wrapPi(b[13] - a[13]) * k;
      } else {                                 // no newer update yet: coast forward for a moment
        const e = clamp((t - a[0]) / 1000, 0, a[11] & 16 ? 0 : p.viaDirect ? .35 : .6); x = a[1] + a[7] * e; z = a[3] + a[8] * e; [, , y, , yaw, pitch, roll, vx, vz, steer, lean] = a; if (a[11] & 16 || t - a[0] > 900) vx = vz = 0;
      }
      const f = a[11]; T.x = x; T.z = z; T.yaw = yaw; T.steer = steer; T.lean = lean; T.pitch = pitch; T.roll = roll; T.vx = vx; T.vz = vz; T.flip = flip; T.barrel = barrel;
      T.grounded = !!(f & 1); T.braking = !!(f & 2); T.hand = !!(f & 4); T.gas = !!(f & 8); T.boosting = !!(f & 32); }
      const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw); T.vF = T.vx * sin + T.vz * cos; T.vL = T.vx * cos - T.vz * sin; T.speed = Math.hypot(T.vx, T.vz);
      const dist = Math.hypot(T.x - truck.x, T.z - truck.z), near = dist < scene.fog.far; if (near && !p.rig) p.rig = makeRig(p.kind, p.paint);
      if (p.rig) p.rig.root.visible = near && !p.dead && !on(p, 'invis'); if (!near || p.dead) { T.y = y; Tracks.lift(T); continue; }
      let g = 0; for (let w = 0; w < 4; w++) { const q = p.rig.wheels[w]; g += (T.wheelH[w] = supportAt(T.x + sin * q.z + cos * q.x, T.z + cos * q.z - sin * q.x, y)) / 4; }
      if (!p.local) T.y = T.grounded ? g : Math.max(y, g); T.surface = surfaceAt(T, T.x, T.z, g); poseTruck(T, p.rig, dt);
      if (dist < 150 && !p.paused && game.mode !== 'pause') { if (!on(p, 'invis')) Dust.fromTruck(T, dt); Tracks.update(T); } else Tracks.lift(T);
    }
  },
  placeLabels() {                              // names float over trucks on screen; off screen they sit at the edge with an arrow
    Hud.labels();
    for (const p of [...this.players.values(), ...Battle.bots.values(), Me]) {
      const T = p.T, d = Math.hypot(T.x - truck.x, T.z - truck.z), show = M.ph !== 'end' && p.live && game.mode === 'play' && !BigMap.open && !p.dead && (p.me ? p.lineTo > uTime.value : !on(p, 'invis') && (d < 190 || p.lostAt > uTime.value - 2.5 || p.bot === undefined || p.id === M.h)); if (p.label.hidden === show) p.label.hidden = !show; if (!show) continue;
      const w = innerWidth, h = innerHeight; tmpP.set(T.x, T.y + (p.me || p.shownTo > uTime.value ? 7 : 3.1), T.z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const behind = tmpS.z > -1; tmpP.project(camera);
      let sx = tmpP.x, sy = tmpP.y; if (behind) { sx = -sx * 5; sy = -Math.abs(sy) * 5 - 2; } const mx = 1 - Math.min(620 / w, .55), my = 1 - Math.min(230 / h, .5), m = Math.max(Math.abs(sx) / mx, Math.abs(sy) / my), edge = !p.me && (behind || Math.abs(sx) > .97 || sy > .84 || sy < -.95 || d > scene.fog.far * .8), shot = !p.me && p.lostAt > uTime.value - 2.5, hush = edge && p.bot >= 0 && p.id !== M.h && !shot, k = edge && m > 1 ? 1 / m : 1; sx *= k; sy *= k;
      const [arrow, text] = p.label.children; p.label.classList.toggle('edge', edge); p.label.style.opacity = hush ? 0 : 1; p.label.classList.toggle('wanted', p.id === M.h); p.label.classList.toggle('shot', shot && edge); if (!p.me) setText(text, p.name + (p.id === M.h ? ` +${Battle.bounty()}` : '') + (shot && p.lost && p.lostAt > uTime.value - 1.2 ? `  -${Math.max(1, Math.round(p.lost))}` : '') + (shot && edge ? `  ${Math.ceil(p.hp)} left` : '') + (on(p, 'burn') ? '  on fire' : '') + (p.paused ? ' (paused)' : edge ? '  ' + fmtD(d) : '')); arrow.style.transform = edge ? `rotate(${Math.atan2(sx * w, sy * h).toFixed(2)}rad)` : '';
      p.label.style.transform = `translate(${((sx + 1) / 2 * w).toFixed(1)}px, ${((1 - sy) / 2 * h).toFixed(1)}px) translate(-50%, ${edge ? -50 : -100}%)`;
    }
  },


  // --- menus and player list ---
  link() { return location.protocol === 'file:' ? '' : location.origin + location.pathname + location.search + (this.code ? '#' + this.code : ''); },
  async invite(b) {
    const url = this.link(); let msg = 'Link copied';
    if (!url) msg = 'Host the game first'; else try { await navigator.clipboard.writeText(url); } catch { msg = 'Copy the address bar'; }
    b.textContent = msg; setTimeout(() => { b.textContent = 'Copy invite link'; }, 1800); b.blur();
  },
  drawStatus() {
    setText($('hudNet'), this.solo || this.status === 'on' ? '' : this.status === 'off' ? 'Not connected' : 'Connecting…'); $('hudNet').hidden = !$('hudNet').textContent; $('players').hidden = false; $('bInvite').hidden = $('bInvite2').hidden = !this.code; if (Lobby.on) Lobby.t = 0;
  },
  drawList() {                                 // rows are reused so a click never lands on a rebuilt button
    const ro = Race.on || Pit.on ? Battle.table() : [], L = $('list'), fl = p => Battle.points(p.id), f = [...this.players.values(), ...Battle.bots.values(), Me].filter(p => p.me ? !Me.wait : p.met && p.live).sort((a, b) => (Race.on || Pit.on ? (ro.indexOf(a) + 1 || 99) - (ro.indexOf(b) + 1 || 99) : 0) || b.live - a.live || fl(b) - fl(a) || (a.bot ?? -1) - (b.bot ?? -1));
    while (L.children.length > f.length) L.lastChild.remove();
    f.forEach((p, i) => {
      let b = L.children[i]; if (!b) { b = document.createElement('button'); b.append(...['i', 'em', 'b', 'span', 'small', 'u', 'u'].map(t => document.createElement(t))); b.onclick = () => { if (b.dataset.id !== Me.id) Battle.follow(0, b.dataset.id); b.blur(); }; L.append(b); }
      b.dataset.id = p.id; const [dot, no, nm, sc, sub, kl, dt] = b.children, a = Math.hypot(p.T.x - truck.x, p.T.z - truck.z); dot.style.background = PAINTS[p.paint];
      setText(no, p.live ? String(i + 1) : ''); b.className = (p.me ? 'me ' : '') + (!p.live || p.dead ? 'out ' : '') + (p.id === M.h ? 'gold' : ''); b.title = p.me ? '' : 'Watch while you are wrecked'; setText(nm, p.me ? 'You' : p.name); setText(sc, String(fl(p))); setText(kl, String(Battle.kills(p.id))); setText(dt, String(M.x[p.id] || 0)); setText(sub, p.paused ? 'Paused' : p.dead ? 'Wrecked' : on(p, 'invis') ? 'Invisible' : Battle.inZone(p) ? 'In the zone' : Race.done(p) ? 'Finished' : a < 25 ? 'Beside you' : `${fmtD(a)} away`);
    });
  },
  saveName() { const n = cleanName($('name').value); if (n) this.name = n; $('name').value = this.name; store('name', this.name); this.beat(true); },
  setKind(k) { const r = Me.hp / Me.max; this.kind = k; Me.max = B$.health[k]; Me.hp = r * Me.max; store('vehicle', k); setVehicle(k, this.paint); rig.root.visible = !Me.dead || game.mode === 'title'; drawGarage(); this.beat(true); },
  setPaint(c) { this.paint = c; store('paint', c); setVehicle(this.kind, c); drawGarage(); for (const b of $('paints').children) b.setAttribute('aria-checked', b.dataset.c === c); this.beat(true); },
  bindUI() {
    if (!PAINT_NAMES.includes(this.paint)) this.paint = 'White'; if (!VEH_NAMES.includes(this.kind)) this.kind = VEH_NAMES[0];
    for (const c of PAINT_NAMES) { const b = document.createElement('button'); b.dataset.c = c; b.style.background = PAINTS[c]; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', c); b.onclick = () => this.setPaint(c); $('paints').append(b); }
    this.setPaint(this.paint); $('name').value = this.name; $('name').onchange = () => this.saveName(); $('name').onkeydown = e => { if (e.key === 'Enter') $('name').blur(); };
    $('bInvite').onclick = $('bInvite2').onclick = e => this.invite(e.currentTarget);
    addEventListener('pagehide', () => this.post('bye', 0)); addEventListener('pageshow', e => { if (e.persisted) this.connect(); });
    this.drawStatus();
  },
};

/* ===== 14b. LOBBIES =====================================================================
   Every match starts from a lobby: a public one that starts by itself, a room for friends that
   starts when its leader says so, or your own against computer drivers. While you are in one,
   game.mode stays 'title'. The host (see Battle.elect) runs the countdown and the match.     */
const LEVELS = [['Easy', { botSkill: .3, botDamage: .3, botRam: .35 }], ['Normal', { botSkill: .6, botDamage: .5, botRam: .6 }], ['Hard', { botSkill: .95, botDamage: .85, botRam: .9 }]];
const roomName = s => String(s ?? '').toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '').slice(0, 24);
const Lobby = {
  kind: '', bots: 1, mode: load('mode2', 'pit'), game: 'pit', level: load('level', 1), count: load('rivals', 7), since: 0, t: 0, late: false, note: '',
  get on() { return !!this.kind; },
  get ai() { return this.kind === 'ai'; },
  // --- in and out ---
  open(kind, code = '') {
    Net.saveName(); this.kind = kind; this.game = kind === 'public' ? 'pit' : MODE(this.mode); this.note = ''; this.late = false; this.bots = 1; this.seen = 0; this.upAt = 0; Net.n = 1; Net.solo = kind === 'ai'; Net.code = kind === 'private' ? code : ''; Net.room = kind === 'private' ? 'room-' + code : kind === 'public' ? 'public' : '';
    Net.maker = kind === 'private' && load('made', '') === code; Object.assign(M, { ph: 'lobby', t: kind === 'public' ? CONFIG.lobby.publicSeconds : 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [], k: {}, q: {}, x: {}, h: '' }); Battle.host = ''; Battle.heard = -1e9;
    try { history.replaceState(null, '', location.pathname + location.search + (kind === 'private' ? '#' + code : '')); } catch {} Net.connect(); this.show();
  },
  make() { const A = ['rusty', 'dusty', 'angry', 'lucky', 'mad', 'greasy', 'sandy', 'burnt', 'wild', 'loud', 'toxic', 'crooked', 'hungry', 'stray', 'bent', 'savage'], B = ['camel', 'piston', 'vulture', 'cactus', 'skull', 'bandit', 'gasket', 'scorpion', 'diesel', 'coyote', 'wrench', 'mirage', 'lizard', 'convoy', 'hubcap', 'bucket'], r = crypto.getRandomValues(new Uint16Array(3)), c = `${A[r[0] % 16]}-${B[r[1] % 16]}-${100 + r[2] % 900}`; store('made', c); this.open('private', c); },
  join(text) { const m = String(text).match(/#([^#\s]+)\s*$/), c = roomName(m ? m[1] : text); if (c.length < 3) { this.say('A room name has at least 3 letters or numbers'); return; } this.open('private', c); },
  leave(note = '') { this.kind = ''; this.friends = false; Net.solo = false; Net.room = Net.code = ''; Net.connect(); Battle.host = ''; this.garage(); try { history.replaceState(null, '', location.pathname + location.search); } catch {} this.note = note; this.show(); },
  say(s) { this.note = s; this.draw(); },
  garage() {                                   // park in the garage again and clear the battlefield away
    saveBest(); game.mode = 'title'; Battle.clear(); Guns.wipe(); for (const b of [...Battle.bots.values()]) Battle.dropBot(b); for (const o of [Battle.wall, Battle.poles, Battle.beam, Battle.gold]) o.visible = false; for (const m of Battle.patchG) m.visible = false; for (const g of Pick.pool) g.visible = false; if (Me.bubble) Me.bubble.visible = false; for (const p of Net.players.values()) { if (p.bubble) p.bubble.visible = false; if (p.live && M.ph === 'lobby') Net.unlive(p); }
    keys.clear(); held.clear(); Guns.grab = false; Guns.live = false; fresh(Me); Me.wait = false; Me.fell = null; Me.losing = false; Battle.watching = ''; document.body.classList.remove('dead', 'over', 'aiming'); $('board').hidden = $('dead').hidden = $('cross').hidden = true; for (const id of ['speedo', 'mine']) $(id).style.visibility = ''; $('hurt').style.opacity = $('sand').style.opacity = 0;
    travelTo(...HOME); rig.dmg.value = 0; rig.root.visible = true; Menu.open(''); this.show(); Net.beat(true);
  },
  // --- who is here ---
  people() { return [...Net.players.values()].filter(p => p.met && p.mode !== 'title'); },
  roster() { return [...this.people().map(p => [p.born, p.id, p]), [Net.born, Me.id, Me]].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(q => q[2]); },
  get leader() { return this.roster()[0]; },
  get leads() { return this.ai || this.leader === Me; },
  get settled() { return this.ai || Net.status === 'off' || this.people().length > 0 || !!this.upAt && performance.now() - this.upAt > (Net.maker ? 600 : CONFIG.lobby.listenSeconds * 1000); },   // have we listened long enough to know who is here?
  get full() { return this.ai ? this.count : this.bots ? (this.game === 'lap' ? R$.cars : this.game === 'pit' ? P$.cars : B$.fillTo) - 1 : 0; },   // computer drivers make up this many cars besides you
  rules(o) { if (Array.isArray(o)) { this.bots = o[0] ? 1 : 0; this.game = MODE(o[2]); if (LEVELS[o[1]]) this.now = o[1]; } Object.assign(B$, { botSkill: LEVELS[this.now ?? 1][1].botSkill, botRam: LEVELS[this.now ?? 1][1].botRam }); G$.botDamage = LEVELS[this.now ?? 1][1].botDamage; },
  // --- the match ---
  start() {                                    // the leader's button, or the end of the countdown
    if (M.ph !== 'lobby' || !this.settled) return; const L = this.roster().length; if (!this.ai && !this.bots && L < 2) { this.say('Turn on the AI drivers or wait for a friend'); return; } this.now = this.ai ? this.level : 1; this.rules(); Battle.host = Me.id; this.enter(true); Battle.crew(); Battle.begin();
  },
  soon() { if (Pit.on) return M.ph === 'start' || M.ph === 'fight' && M.t > P$.lateSeconds; return M.ph === 'start' || Race.on && M.ph === 'race' && M.t > R$.maxSeconds - CONFIG.lobby.joinSeconds || !Race.on && (M.ph === 'race' && M.t > B$.raceSeconds - CONFIG.lobby.joinSeconds); },   // the moments when you can still get in
  enter(first) { saveBest(); Object.assign(game, { mode: 'play', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, told: false, smashed: 0, hadBest: game.best.score > 0 }); Menu.open(''); this.note = ''; if (!first) Battle.enter(); showUI(); Guns.live = false; Net.beat(true); },
  watch() { if (M.ph === 'lobby' || M.ph === 'end' || !Net.friends().length) return; this.enter(true); Race.reset(Me); Me.wait = true; Me.dead = true; Me.deadAt = now() - 9; Me.wake = 1e12; Me.killer = ''; Battle.watching = ''; rig.root.visible = false; Hud.t = 0; },
  when() { return Pit.on ? 'after this match' : Race.on ? 'in the next race' : M.ph === 'race' || M.ph === 'fight' ? (M.i + 1 >= B$.zones && M.ph === 'fight' ? 'after this match, in ' : `at zone ${M.i + 2}, in `) + mmss((M.ph === 'race' ? B$.fightSeconds : 0) + Math.max(0, M.t) + (M.i + 1 >= B$.zones ? B$.endSeconds : 0) + .99) : 'after this match'; },
  update(dt) {                                 // while you are in the lobby
    if (!this.on) return; if (Net.status === 'on') this.upAt ||= performance.now(); else if (Net.status !== 'on') this.upAt = 0;
    if (M.ph !== 'lobby') {                    // a match is on: get in as soon as that is fair
      const live = Net.friends().length; if (live) this.quietAt = 0; else this.quietAt ||= performance.now(); if (live && this.soon() && !document.hidden) { this.enter(); return; }
      if (!live && performance.now() - this.quietAt > 6000 && performance.now() - Battle.heard > 6000) { M.ph = 'lobby'; M.t = this.kind === 'public' ? CONFIG.lobby.publicSeconds : 0; this.quietAt = 0; }
    } else if (!this.settled) M.t = this.kind === 'public' ? CONFIG.lobby.publicSeconds : 0;
    else if (Battle.isHost() || this.ai) {
      if (this.kind !== 'public') M.t = 0; else if (M.t <= 0) { this.start(); return; } if (performance.now() - Battle.sent > 1000) Battle.tell();
    } else M.t = Math.max(M.t, 0);
    if ((this.t -= dt) < 0) { this.t = .2; this.draw(); }
  },
  // --- the screen ---
  show() { showUI(); this.draw(); },
  draw() {
    const S = $('start'), k = this.kind, panel = k || (this.friends ? 'friends' : 'home'), run = M.ph !== 'lobby', L = this.on ? this.roster() : [], lead = this.leader, st = this.settled; if (S.dataset.panel !== panel) S.dataset.panel = panel;
    for (const e of S.querySelectorAll('[data-in]')) { const h = !e.dataset.in.split(' ').includes(panel); if (e.hidden !== h) e.hidden = h; }
    for (const e of S.querySelectorAll('.note')) { setText(e, this.note); e.hidden = !this.note; } if (!this.on) return;
    setText($('lobbyName'), k === 'public' ? 'Public match' : k === 'ai' ? 'Against AI' : Net.code); $('lobbyName').classList.toggle('room', k === 'private');
    let big = '', small = '';
    if (Net.status === 'off' && !this.ai) small = 'Can’t reach the meeting servers. ' + (k === 'public' ? 'You’ll fight AI drivers instead.' : 'Friends can’t join right now.'); else if (!st) small = k === 'public' ? 'Looking for other drivers…' : 'Looking for the room…';
    if (st && run) { big = mmss(Math.max(0, M.t) + (M.ph === 'race' ? B$.fightSeconds : 0) + .99); small = `A match is on: zone ${M.i + 1} of ${B$.zones}. You join ${this.when()}.`; if (Race.on) { const L = Race.order()[0]; big = L && L.prog > 0 ? `Lap ${Race.lap(L)}/${R$.laps}` : ''; small = 'A Death race is on. You join the next one.'; } if (Pit.on) { big = mmss(Math.max(0, M.t) + .99); small = 'An Arena match is about to end. You join the next one.'; } if (M.ph === 'start') small = 'Starting…'; }
    else if (st && k === 'public') { big = String(Math.ceil(Math.max(0, M.t))); small ||= L.length >= CONFIG.net.maxPlayers ? 'The lobby is full. Get ready.' : 'Arena, 4 minutes. Starts by itself, and AI drivers take the empty places.'; }
    else if (st && k === 'private') small = small || (this.note || (lead === Me ? L.length > 1 ? 'Everyone here? Press Start.' : 'Send your friends the link, or tell them the room name.' : `${lead.name} starts the match.`)); else if (this.ai) small = this.note || 'Pick your vehicle and how hard it should be.';
    setText($('lobbyBig'), big); $('lobbyBig').hidden = !big; setText($('lobbySmall'), small); const go = $('bGo'); go.hidden = k === 'public' || run || !st || !this.leads; $('bWatch').hidden = !(run && M.ph !== 'end' && Net.friends().length); $('bCopy').hidden = k !== 'private';
    $('optMode').hidden = !(this.ai || k === 'private') || run || !st; if (!$('optMode').hidden) { Menu.pick('oMode', [['Arena', 'pit'], ['Race', 'lap'], ['Zones', 'zone']], this.game, v => { if (!this.leads) return; this.game = this.mode = v; store('mode2', v); this.note = ''; if (!this.ai) { Battle.host = Me.id; Battle.tell(); } this.draw(); }); for (const b of $('oMode').children) b.disabled = !this.leads; }
    $('optAi').hidden = k !== 'private' || run || !st; if (!$('optAi').hidden) Menu.pick('oAi', [['On', 1], ['Off', 0]], this.bots, v => { if (this.leads) { this.bots = v; this.note = ''; Battle.host = Me.id; Battle.tell(); this.draw(); } }); for (const b of $('oAi').children) b.disabled = !this.leads;
    $('optLevel').hidden = $('optCount').hidden = !this.ai; if (this.ai) { Menu.pick('oLevel', LEVELS.map((q, i) => [q[0], i]), this.level, v => { this.level = v; store('level', v); this.draw(); }); Menu.pick('oCount', [1, 3, 5, 7].map(v => [String(v), v]), this.count, v => { this.count = v; store('rivals', v); this.draw(); }); }
    const R = $('roster'), rows = this.ai ? [] : [...L, ...Array(Math.max(0, CONFIG.net.maxPlayers - L.length)).fill(null)]; $('rosterBox').hidden = this.ai; setText($('rosterHead'), `Drivers ${L.length} of ${CONFIG.net.maxPlayers}`); while (R.children.length > rows.length) R.lastChild.remove();
    rows.forEach((F, i) => { let r = R.children[i]; if (!r) { r = document.createElement('li'); for (const t of ['i', 'b', 'span']) r.append(document.createElement(t)); R.append(r); } const c = F ? (F === Me ? 'me' : '') : 'empty'; if (r.className !== c) r.className = c; r.children[0].style.background = F ? PAINTS[F.paint] : 'transparent'; setText(r.children[1], F ? F === Me ? `${F.name} (you)` : F.name : 'Open'); setText(r.children[2], !F ? '' : (F !== Me && F.mode !== 'lobby' ? 'Racing' : VEH_LABEL(F.kind)) + (k === 'private' && F === lead ? ', leader' : '')); });
    if (L.length !== this.seen) { if (this.seen && L.length > this.seen) Sound.chime(3); this.seen = L.length; }
  },
  bind() {
    $('bPublic').onclick = () => { Sound.start(); this.open('public'); }; $('bFriends').onclick = () => { this.friends = true; this.note = ''; this.draw(); }; $('bAi').onclick = () => { Sound.start(); this.open('ai'); }; $('bBack').onclick = () => { this.friends = false; this.note = ''; this.draw(); };
    $('bMake').onclick = () => { Sound.start(); this.make(); }; $('bJoin').onclick = () => { Sound.start(); this.join($('code').value); }; $('code').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('bJoin').click(); }; $('code').oninput = () => { if (this.note) this.say(''); };
    $('bGo').onclick = () => { Sound.start(); Net.saveName(); this.start(); }; $('bWatch').onclick = () => this.watch(); $('bCopy').onclick = e => Net.invite(e.currentTarget); $('bLeave').onclick = () => this.leave();
    addEventListener('hashchange', () => { const c = roomName(location.hash.slice(1)); if (c.length >= 3 && c !== Net.code) { if (game.mode !== 'title') { M.ph = 'lobby'; this.garage(); } this.open('private', c); } });
    const c = roomName((() => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } })()); if (c.length >= 3) this.open('private', c); else this.show();
  },
};

/* ===== 15. BATTLE ========================================================================
   Zones, health, power-ups, computer drivers. Nobody is in charge of everything:
     - every browser owns its own car, and decides itself when that car is hit
     - the player who has been here longest also runs the match clock, the flag and the
       computer drivers. If they leave or pause, the next one carries on from the same state
   Attacks are sent as events, and every browser plays them out on its own screen.          */
const now = () => uTime.value, B$ = CONFIG.battle, R$ = CONFIG.race; B$.health = Object.fromEntries(VEH_NAMES.map(k => [k, VEH[k].hp]));
// ids are used in messages: only add new ones at the end
const POWERS = [null,
  { name: 'See ya later Bich',  c: '#7d6bc9', d: 'M12 2a8 8 0 0 0-8 8v12l3-2.500 2.500 2.500L12 19.500l2.500 2.500L17 19.500l3 2.500V10a8 8 0 0 0-8-8zM9 8.500a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zm6 0a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z' },
  { name: 'You shall not pass', c: '#2f86c9', d: 'M12 1l4 5h-2.500v4h-3V6H8zM12 23l-4-5h2.500v-4h3v4H16zM1 12l5-4v2.500h4v3H6V16zM23 12l-5 4v-2.500h-4v-3h4V8z' },
  { name: 'Repair',          c: '#3f9a58', d: 'M22.700 19l-9.100-9.100c.9-2.300.4-5-1.500-6.900-2-2-5-2.400-7.400-1.300L9 6 6 9 1.600 4.700C.4 7.100.9 10.100 2.900 12.100c1.900 1.900 4.600 2.400 6.900 1.500l9.100 9.100c.4.4 1 .4 1.400 0l2.300-2.300c.5-.4.5-1.100.1-1.400z' },
  { name: 'Suck it up',         c: '#7a4a2a', d: 'M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z' },
  { name: 'Homing missile',   c: '#d8412f', d: 'M21 3c-6 0-10 2-13 6l-4 1-2 3 4 .5 4.500 4.500.5 4 3-2 1-4c4-3 6-7 6-13z' },
  { name: 'Mind the gap',       c: '#e08a1e', d: 'M5 2h14v3l-1.500 1v4.500H6.500V6L5 5zM6.500 12h11v5.500L19 19v3H5v-3l1.500-1.500z' },
  { name: 'Get over here',      c: '#5b6470', d: 'M9.500 1h4v12a2.200 2.200 0 1 0 4.400 0H15l4.500-6L24 13h-2.600a5.900 5.900 0 0 1-11.900 0z' },
  { name: 'Shield',             c: '#2f86c9', d: 'M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5z' },
  { name: 'Lights out',         c: '#c9a21a', d: 'M14 1L4 14h6l-2 9 11-14h-6z' },
  { name: 'Eat my dust',        c: '#b98a4e', d: 'M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 8a5.500 5.500 0 0 1-.5 11z' },
  { name: 'Extra nitro',        c: '#e0357a', d: 'M3 3h5l6 9-6 9H3l6-9zM12 3h4l6 9-6 9h-4l6-9z' },
];
const [GHOST, PUSH, FIX, MUSH, MISSILE, DRUM, HOOK, SHIELD, JAM, CLOUD, SUPER] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
for (const p of POWERS) if (p) {               // one picture per power, used in the HUD, over cars and in the world
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.fillStyle = p.c; g.fill(); g.lineWidth = 9; g.strokeStyle = '#2c2430'; g.stroke(); g.translate(28, 28); g.scale(3, 3); g.fillStyle = '#fff5e1'; g.fill(new Path2D(p.d), 'evenodd');
  p.url = c.toDataURL(); p.tex = new THREE.CanvasTexture(c); p.tex.colorSpace = THREE.SRGBColorSpace;
}
const icon = k => k ? POWERS[k].url : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/* ---- fighters: you, the other players and the computer drivers all carry the same fields ---- */
const EFFECTS = ['invis', 'shield', 'slow', 'jam', 'mush', 'safe', 'super', 'guard', 'burn'], VOID = { super: 0, guard: 0, burn: 0, invis: 0, shield: 0, slow: 0, jam: 0, mush: 0, safe: 0 };
const fresh = F => Object.assign(F, { max: B$.health[F.kind], hp: B$.health[F.kind], slots: [0], sel: 0, sh: 0, cool: 0, fx: { ...VOID }, dead: false, wake: 0, lay: 0, gun: F.gun || 0, heat: [0, 0], lock: [0, 0], next: [0, 0], shot: [0, 0], firedAt: [], queue: [], gy: undefined, firing: false, trigger: null, hits: null });
const Me = { me: true, local: true, T: truck, get id() { return Net.id || 'solo'; }, get name() { return Net.name; }, get kind() { return Net.kind; }, get paint() { return Net.paint; }, get V() { return car; }, get live() { return game.mode === 'play'; }, get rig() { return rig; }, paused: false };
const on = (F, k) => F.fx[k] > now();
const isBot = id => /^bot\d$/.test(id);
const DRIVERS = [['Rustbeard', 'Rig', 'Olive'], ['Mama Diesel', 'Brute', 'Teal'], ['Sir Skids', 'Interceptor', 'Blue'], ['Granny Torque', 'Hearse', 'Black'], ['Captain Clunk', 'Bus', 'Mustard'], ['Lady Piston', 'Hotrod', 'Bone'], ['Dusty Bin', 'Scrapper', 'Rust']];
const nitro = (F, v) => { F.T.boost = clamp((F.T.boost || 0) + v * B$.nitroGain, 0, 1); };
const slowed = T => { const F = T.fighter; return F ? (on(F, 'slow') ? .5 : 1) * (F.inMush ? .38 : 1) : 1; };

/* ---- short-lived shapes: rings, beams, flashes ---- */
const flash = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
const G_BALL = new THREE.IcosahedronGeometry(1, 2), G_RING = new THREE.TorusGeometry(1, .035, 6, 48).rotateX(Math.PI / 2), G_WALL = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), G_LINE = new THREE.CylinderGeometry(.09, .09, 1, 6).translate(0, .5, 0).rotateX(Math.PI / 2);
const Fx = {
  list: [],
  add(mesh, life, step) { scene.add(mesh); this.list.push({ mesh, life, age: 0, step }); step(mesh, 0, 0); return mesh; },
  update(dt) { this.list = this.list.filter(f => { f.age += dt; const k = f.age / f.life; if (k >= 1) { scene.remove(f.mesh); f.mesh.material.dispose(); return false; } f.step(f.mesh, k, f.age); return true; }); },
  ring(x, y, z, R, c, life = .6) { for (const [h, q] of [[.6, 1], [1.6, .85]]) this.add(new THREE.Mesh(G_RING, flash(c)), life, (m, k) => { const e = 1 - (1 - k) ** 3; m.position.set(x, y + h, z); m.scale.setScalar(Math.max(.1, R * e * q)); m.scale.y *= 3; m.material.opacity = 1 - k * k; }); },
  boom(x, y, z, R) {                           // cartoon fireball, smoke and scraps
    const near = clamp(1 - Math.hypot(x - truck.x, z - truck.z) / 260, 0, 1); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.random() * R * .45, s = R * (.22 + Math.random() * .3), d = i * .02, c = ['#fff1b8', '#ffb23e', '#f0653a', '#c23a22', '#3a2f33'][Math.min(4, i >> 1)]; this.add(new THREE.Mesh(G_BALL, flash(c)), .55 + d * 2, (m, k) => { m.position.set(x + Math.sin(a) * r * (1 + k), y + .8 + s * .5 + k * R * .35, z + Math.cos(a) * r * (1 + k)); m.scale.setScalar(Math.max(.01, s * Math.sin(Math.min(1, k * 1.25 + .12) * Math.PI * .82))); m.material.opacity = 1 - k ** 4; }); }
    this.ring(x, y, z, R, '#ffe2a0', .45); if (!near) return; for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 5 + Math.random() * 9; Smash.piece(x, y + 1, z, Math.sin(a) * v, 5 + Math.random() * 9, Math.cos(a) * v, .3, ['#3a2f33', '#8e3a22', '#c9b8a0'][i % 3]); Dust.puff(x, y + 1, z, Math.sin(a) * v, 2 + Math.random() * 4, Math.cos(a) * v, 1.9, i % 2 ? [.45, .38, .34] : DUST); }
    Sound.play('boom', R > 6.5 ? 1 : .8, x, z, { reach: 420, rate: R > 6.5 ? .88 : 1.08 }); cam.shake = Math.max(cam.shake, near * near * .8);
  },
  badge(F, k) {                                // the power's picture jumps out of the roof
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: POWERS[k].tex, transparent: true, depthTest: false })); s.renderOrder = 9; this.add(s, 1.5, (m, q, t) => { const T = F.T, grow = t < .22 ? 1.35 * Math.sin(t / .22 * 1.75) : 1.05 + Math.sin(t * 9) * .06; m.position.set(T.x, T.y + 3.2 + Math.min(1, t * 5) * 1.5 + q * .8, T.z); m.scale.setScalar(Math.max(.01, 2.7 * grow)); m.material.rotation = t < .4 ? (1 - t / .4) * 5 : 0; m.material.opacity = 1 - smooth(.75, 1, q); });
    this.ring(F.T.x, F.T.y, F.T.z, 4.5, POWERS[k].c, .5);
  },
};
const Track = {                                // the parts of the track that do something: boost pads and wrecking balls
  pads: [], balls: [],
  init() {
    for (const [u, side, name] of CONFIG.race.pads) { const C = name && LAP.cuts.find(c => c.name === name), at = C ? cutAt(C, u * C.len, side) : lapAt(u * LAP.len, side); this.pads.push({ s: u * LAP.len, side, cut: C, x: at[0], z: at[1], w: at[2], sn: Math.sin(at[2]), cs: Math.cos(at[2]) }); }
    const ball = new Builder().add(new THREE.IcosahedronGeometry(2.2, 1), '#5a5350', { shade: .5 }), G = [ball.build(), ball.hull()], N = R$.ball, rope = new THREE.CylinderGeometry(.09, .09, N.rope, 5).translate(0, -N.rope / 2, 0), dark = new THREE.MeshBasicMaterial({ color: '#33292a' }); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - i / 4; ball.add(new THREE.ConeGeometry(.32, .8, 5), '#8f5030', { p: [Math.sin(a) * Math.sqrt(1 - y * y) * 2.3, y * 2.3, Math.cos(a) * Math.sqrt(1 - y * y) * 2.3], r: [Math.acos(clamp(y, -1, 1)), a, 0, 'YXZ'] }); } G[0] = ball.build(); G[1] = ball.hull();
    for (const u of N.at) {
      const [x, z, w] = lapAt(u * LAP.len), y = groundAt(x, z), W0 = LAP.w + 4, H = N.high, b = new Builder(); for (const e of [1, -1]) { const gx = x + Math.cos(w) * e * W0, gz = z - Math.sin(w) * e * W0, lo = groundAt(gx, gz) - y - 1; for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.beam([e * W0 + p, lo, q * 1.3], [e * W0 + p * .5, H + .6, q * .6], .24, '#6b4a38'); for (let k = 0; k < 4; k++) b.beam([e * W0 - .9, lo + k * 3.4, 1.1], [e * W0 + .9, lo + k * 3.4 + 3.4, 1], .13, '#8f5030').beam([e * W0 + .9, lo + k * 3.4, -1.1], [e * W0 - .9, lo + k * 3.4 + 3.4, -1], .13, '#8f5030'); } b.beam([-W0, H + .4, 0], [W0, H + .4, 0], .42, '#8d3b2a'); for (let i = 0; i < 14; i++) if (i % 2) b.box(W0 / 7, .46, .46, '#e0a21e', { p: [-W0 + (i + .5) * W0 / 7, H + .4, 0], ink: false });
      const g = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; g.add(new THREE.Mesh(b.build(), propMat), ink); g.children[0].castShadow = true; g.position.set(x, y, z); g.rotation.y = w; scene.add(g);
      N.side.forEach((side, i) => { const p = new THREE.Group(), m = new THREE.Mesh(G[0], propMat), k = new THREE.Mesh(G[1], inkMat); k.name = 'ink'; m.castShadow = true; m.position.y = k.position.y = -N.rope; p.add(new THREE.Mesh(rope, dark), m, k); p.position.set(side, H, 0); g.add(p); this.balls.push({ p, x: x + Math.cos(w) * side, z: z - Math.sin(w) * side, y: y + H, sn: Math.sin(w), cs: Math.cos(w), phase: u * 40 + i * 2.1, a: 0, v: 0, bx: 0, by: 0, bz: 0 }); });
    }
  },
  update(dt, t) {
    const N = R$.ball, clock = M.g === 'lap' && M.ph === 'race' ? R$.maxSeconds - M.t : 0;   // the shared race clock keeps them the same in every browser. After the first car is home it only has to look right
    this.time = M.r && Object.keys(M.r).length || !clock ? (this.time || 0) + dt : clock; for (const b of this.balls) { const f = this.time * TAU / N.seconds + b.phase; b.a = Math.sin(f) * N.swing; b.v = Math.cos(f) * N.swing * TAU / N.seconds * N.rope; b.p.rotation.z = b.a; const o = Math.sin(b.a) * N.rope; b.bx = b.x + b.cs * o; b.bz = b.z - b.sn * o; b.by = b.y - Math.cos(b.a) * N.rope; }
    if (game.mode !== 'play' || Battle.held()) return;
    for (const F of Battle.locals()) {
      const T = F.T; if (T.grounded && !(F.padded > t)) for (const p of this.pads) { const dx = T.x - p.x, dz = T.z - p.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || Math.abs(dx * p.cs - dz * p.sn) > 4 || Math.abs(dx * p.sn + dz * p.cs) > 5) continue; F.padded = t + 1.5; F.fx.super = Math.max(F.fx.super, t + R$.padSeconds); T.boostAt = t; T.vx += p.sn * 9; T.vz += p.cs * 9; Sound.blip('sawtooth', 90, 460, .5, F.me ? .3 : .3 * clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 150, 0, 1)); if (F.me) cam.shake = Math.max(cam.shake, .2); break; }
      if (on(F, 'safe') || F.struck > t) continue; for (const b of this.balls) { const dx = T.x - b.bx, dz = T.z - b.bz, d = Math.hypot(dx, dz); if (d > 2.3 + F.V.rad + .5 || Math.abs(T.y + 1 - b.by) > 3.3) continue; F.struck = t + 1.2; const e = Math.sign(b.v) || 1; Battle.fling(F, b.cs * e, -b.sn * e, N.push, 6); Battle.hurt(F, N.damage, '', 'ball'); if (Math.hypot(b.bx - truck.x, b.bz - truck.z) < 150) Sound.crash(1.8, null, F.me ? 1 : .5); break; }
    }
  },
};
const LapArt = {                               // the edges, start line, pads and arrows, painted on the sand, and the arches
  init() {
    const pos = [], col = [], G0 = new THREE.Group(), c = new THREE.Color(), quad = (a, b, d, e, k) => { c.set(k); for (const p of [a, b, d, d, b, e]) { pos.push(p[0], groundAt(p[0], p[1]) + .13, p[1]); col.push(c.r, c.g, c.b); } }, L = LAP.len, n = Math.round(L / 2.5 / 4) * 4;
    for (let i = 0; i < n; i++) for (const e of [1, -1]) { const s = i / n * L, t = (i + 1) / n * L, w = LAP.w, a = lapAt((s + t) / 2, e * w), k = lapCut(a[0], a[1]); if (k.cut && k.dist < k.cut.w + .5) continue; quad(lapAt(s, e * w), lapAt(s, e * (w - 1)), lapAt(t, e * w), lapAt(t, e * (w - 1)), i % 4 < 2 ? '#b8452b' : '#ecdcb8'); }
    for (const C of LAP.cuts) { const m = Math.round(C.len / 2.5); for (let i = 0; i < m; i++) for (const e of [1, -1]) { const a = i / m * C.len, d = (i + 1) / m * C.len, q = cutAt(C, a, e * C.w); if (lapMain(q[0], q[1]).dist < LAP.w + .8) continue; quad(cutAt(C, a, e * C.w), cutAt(C, a, e * (C.w + .6)), cutAt(C, d, e * C.w), cutAt(C, d, e * (C.w + .6)), i % 4 < 2 ? '#33292a' : '#e0a21e'); } }
    const arrow = (at, k, col) => { for (const e of [1, -1]) { const p = (f, r) => [at[0] + Math.sin(at[2]) * f + Math.cos(at[2]) * r, at[1] + Math.cos(at[2]) * f - Math.sin(at[2]) * r]; for (let q = 0; q < 3; q++) { const u = q / 3, v = (q + 1) / 3; quad(p((1 - u) * 2.2 * k, e * u * 3 * k), p((1 - u) * 2.2 * k - 1.3 * k, e * u * 3 * k), p((1 - v) * 2.2 * k, e * v * 3 * k), p((1 - v) * 2.2 * k - 1.3 * k, e * v * 3 * k), col); } } };
    for (const p of Track.pads) for (let i = -1; i < 2; i++) arrow([p.x + p.sn * (i * 3 - 1), p.z + p.cs * (i * 3 - 1), p.w], 1.2, i ? '#ff7a1e' : '#ffd23a'); for (const C of LAP.cuts) for (let i = 0; i < 3; i++) arrow(cutAt(C, 4 + i * 5), 1, '#e0a21e');
    for (const [s, w, , solid] of LAP.things) if (solid) for (let i = 0; i < 8; i++) { const a = w - 4 + i, u = s - 20; quad(lapAt(u, a), lapAt(u, a + 1), lapAt(u + 1.6, a), lapAt(u + 1.6, a + 1), i % 2 ? '#33292a' : '#e0a21e'); }   // a striped bar ahead of anything that will not give way
    for (let r = 0; r < 3; r++) for (let i = 0; i < 36; i++) { const a = -LAP.w + i * LAP.w / 18, b = a + LAP.w / 18, s = -1.6 + r * 1.1; quad(lapAt(s, a), lapAt(s, b), lapAt(s + 1.1, a), lapAt(s + 1.1, b), (i + r) % 2 ? '#33292a' : '#ecdcb8'); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); { const N = g.attributes.normal.array; for (let i = 0; i < N.length; i += 3) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } }
    const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m);
    const b = new Builder(), W0 = LAP.w + 2.6, H = 10.5; for (const e of [1, -1]) { const x = e * W0; for (const [p, q] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) b.beam([x + p, -1, q], [x + p * .8, H + 1.4, q * .8], .2, '#5d4334'); for (let y = 0; y < 5; y++) { const o = y * 2.3; b.beam([x - .8, o, .8], [x + .8, o + 2.3, .8], .11, '#8f5030').beam([x + .8, o, -.8], [x - .8, o + 2.3, -.8], .11, '#8f5030'); } b.box(2.6, .22, 2.6, '#7d5c46', { p: [x, H + 1.2, 0] }).box(1.5, 1.1, .12, '#a35a34', { p: [x, 3.4, .95], r: [0, 0, .06 * e] }); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.55, .22, 6, 12), '#353135', { p: [x - e * 1.6, .2 + i * .42, 0], r: [Math.PI / 2, 0, 0] }); }
    b.beam([-W0, H + .9, .5], [W0, H + .9, .5], .2, '#5b6470').beam([-W0, H - 1.5, .5], [W0, H - 1.5, .5], .2, '#5b6470'); for (let i = 0; i < 24; i++) { const x = -W0 + (i + .5) * W0 / 12; b.box(W0 / 12 - .1, 2.1 + hash(i, 5) * .35, .1, ['#b06a3c', '#a35a34', '#c4804e'][i % 3], { p: [x, H - .3, .32], r: [0, 0, (hash(i, 9) - .5) * .05] }); } for (let i = 0; i < 20; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2) b.box(1.05, .55, .06, '#ecdcb8', { p: [(i - 9.5) * 1.05, H - .02 - r * .55, .22], ink: false }); else b.box(1.05, .55, .06, '#33292a', { p: [(i - 9.5) * 1.05, H - .02 - r * .55, .22], ink: false });
    
    { // over the shortcuts: bare barn trusses, and the ribs of something very large
      const put = (B, [x, z, w]) => { const g = new THREE.Group(), ink = new THREE.Mesh(B[1], inkMat); ink.name = 'ink'; g.add(new THREE.Mesh(B[0], propMat), ink); g.children[0].castShadow = true; g.position.set(x, groundAt(x, z), z); g.rotation.y = w; scene.add(g); }, made = q => [q.build(), q.hull()];
      const [barn, , bones] = LAP.cuts, t = new Builder(), r = new Builder(), w = barn.w + 1.6, v = bones.w + 1.3; for (const e of [1, -1]) t.beam([e * w, -1, 0], [e * w, 5.2, 0], .36, '#6b4a38').beam([e * w, 5, 0], [0, 8.4, 0], .3, '#5d4334').beam([e * w, 3, 0], [e * (w - 2.6), 6, 0], .2, '#7a5641').box(2.4, 3.6, .14, '#94705a', { p: [e * (w + 1.2), 1.7, .1], r: [0, 0, .04 * e] }); t.beam([-w, 5.2, 0], [w, 5.2, 0], .26, '#5d4334'); const T = made(t); for (let i = 0; i < 9; i++) put(T, cutAt(barn, barn.len * .36 + i * 6));
      for (const e of [1, -1]) { let p = [e * v, -1, 0]; for (let i = 1; i <= 7; i++) { const a = i / 7 * 1.28, q = [e * v * Math.cos(a) * (1 + .22 * Math.sin(a * 2)), -1 + Math.sin(a) * 10.5, .5 * Math.sin(a * 2)]; r.beam(p, q, .85 - i * .085, i % 2 ? BONEC : '#e6d9b8'); p = q; } } const B = made(r); for (let i = 0; i < 11; i++) put(B, cutAt(bones, bones.len * .3 + i * 11));
    }
    // rails of scrap metal round the outside of the bends, with boards that point the way
    this.rail = new THREE.Group(); scene.add(this.rail); { const n = LAP.pts.length; let b = null, o = null, c = 0, m = 0; const end = () => { if (!c) return; const g = new THREE.Group(), k = new THREE.Mesh(b.hull(), inkMat); k.name = 'ink'; g.add(new THREE.Mesh(b.build(), propMat), k); g.children[0].castShadow = true; g.position.set(o[0], o[1], o[2]); this.rail.add(g); c = 0; };
      LAP.pts.forEach((p, i) => { const q = p.next, r = p.rail; if (!r || q.rail !== r) { end(); m = 0; return; } if (!c) { b = new Builder(); o = [p.x, p.h, p.z]; } const at = (k, e, y) => { const s = lerp(p.s, p.s + LAP.len / n, k), [x, z] = lapAt(s, r * (LAP.w + 1.1 + e)); return [x - o[0], groundAt(x, z) + y - o[1], z - o[2]]; };
        for (const k of [0, .5]) { b.beam(at(k, .25, -.5), at(k, .25, 1.15), .2, '#5d4334'); b.beam(at(k, 0, .85), at(k + .5, 0, .85), .34, (i + k * 2) % 2 ? '#ecdcb8' : '#b8452b'); b.beam(at(k, 0, .35), at(k + .5, 0, .35), .3, ['#8f5030', '#a35a34', '#7d6a58'][(i * 2 + k * 2) % 3], { ink: false }); }
        if (m++ % 4 === 1) { const [, , w, bend] = lapAt(p.s), d = Math.sign(bend) || -r, sn = Math.sin(w), cs = Math.cos(w), B = at(0, 1.5, 0), put = (x, y, z, W, H, col, a = 0, ink = true) => b.box(W, H, .1, col, { p: [B[0] + cs * x + sn * z, B[1] + y, B[2] - sn * x + cs * z], r: [0, w, a, 'YXZ'], ink }); for (const x of [-1.2, 1.2]) put(x, 1, .1, .18, 2.6, '#5d4334'); put(0, 2.5, 0, 3.6, 1.7, '#33292a'); for (const x of [-.8, .7]) for (const e of [1, -1]) put(x * d + .05 * d, 2.5 + e * .3, -.09, .34, 1.05, '#ffc21f', e * d * 1.02, false); }
        if (++c >= 8) end(); }); end(); }
    const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add(new THREE.Mesh(b.build(), propMat), ink); G.children[0].castShadow = true; const [x, z, w] = lapAt(0); G.position.set(x, groundAt(x, z), z); G.rotation.y = w; scene.add(G); this.arch = G;
  },
};
function drape(R, seg, rings) {                // a flat disc that follows the ground; shape(x, z) places it
  const g = new THREE.CircleGeometry(1, seg); g.dispose(); const n = 1 + seg * rings, pos = new Float32Array(n * 3), ix = []; for (let r = 0; r < rings; r++) for (let i = 0; i < seg; i++) { const a = 1 + r * seg + i, b = 1 + r * seg + (i + 1) % seg; if (!r) ix.push(0, a, b); else { const c = a - seg, d = b - seg; ix.push(c, a, b, c, b, d); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setIndex(ix); q.shape = (x, z, lift = .14, S = 1) => { for (let i = 0; i < n; i++) { const r = i ? (Math.floor((i - 1) / seg) + 1) / rings * R * S : 0, a = i ? (i - 1) % seg / seg * TAU : 0, px = Math.sin(a) * r, pz = Math.cos(a) * r; pos[i * 3] = px; pos[i * 3 + 1] = groundAt(x + px, z + pz) + lift; pos[i * 3 + 2] = pz; } q.attributes.position.needsUpdate = true; }; return q;
}

/* ---- pickups: fixed places along the trails and beside the camps. What lies there changes each time ---- */
const SPOTS = [];
{
  const put = (x, z) => { if (inland(x, z) > 50 && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 2) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 9)) && !SPOTS.some(s => Math.hypot(s.x - x, s.z - z) < B$.pickupGap)) SPOTS.push({ x, z, y: groundAt(x, z), n: 0, down: 0 }); };
  // the race track first: rows right across it, a different kind in every lane, and a few on the shortcuts
  const free = (x, z) => !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 1) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 8) + 1), lay = (at, more) => { const q = lapNear(at[0], at[1]); SPOTS.push({ x: at[0], z: at[1], y: groundAt(at[0], at[1]), n: 0, down: 0, lap: true, s: q.s, side: q.side, cut: q.cut, ...more }); };
  for (let i = 0, n = Math.floor(LAP.len / CONFIG.race.boxEvery); i < n; i++) for (let k = 0; k < 5; k++) for (let j = 0; j < 12; j++) { const at = lapAt((i + .45) / n * LAP.len + j * 6, (k - 2) * 8); if (free(at[0], at[1])) { lay(at, { row: i, col: k }); break; } }
  LAP.cuts.forEach((C, i) => { for (const [u, e] of [[.22, -3], [.22, 3], [.8, 0]]) for (let j = 0; j < 8; j++) { const at = cutAt(C, u * C.len + j * 5, e); if (free(at[0], at[1])) { lay(at, { row: i * 2, col: e ? e + 3 : 1 }); break; } } });
  for (const R of ROADS) R.pts.forEach(p => put(p.x, p.z)); for (const c of CAMPS) if (!c.kind) put(...fromCamp(c, 0, c.r + 4)); 
  for (const c of SITES) for (let i = 0; i < 13; i++) { const a = i * 2.4 + c.yaw, r = 34 + i * 8.6, x = Math.sin(a) * r, z = Math.cos(a) * r; for (let k = 0; k < 6; k++) { const [px, pz] = fromCamp(c, x + k * 5, z); if (!OBST.some(o => Math.hypot(o[0] - px, o[1] - pz) < o[2]) && !RAMPS.some(q => Math.hypot(q.x - px, q.z - pz) < q.R + 3)) { put(px, pz); break; } } }   // more of them in the battlegrounds
}
// the colosseum has its own: a shield on top of the hill, one ring near the hill and one near the wall
for (const [n, r, off, first] of [[1, 0, 0, 1], [4, 34, 0, 0], [8, 74, 0, 0], [4, 103, .5, 2]]) for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU, x = PIT.X + Math.sin(a) * r, z = PIT.Z + Math.cos(a) * r; SPOTS.push({ x, z, y: groundAt(x, z), n: 0, down: 0, pit: true, col: first + i, row: 0 }); }
const LANES = [FIX, SHIELD, FIX, SHIELD, FIX], LIE = [FIX, SHIELD], lying = i => { const s = SPOTS[i]; return s.lap || s.pit ? LANES[(s.col + s.row * 2 + s.n) % 5] : LIE[Math.floor(hash(i * 7 + 3, s.n * 13 + 5) * LIE.length * .9999)]; };
const Pick = {                                 // what lies on the ground: a toolbox or a shield on a round plate, with its picture above it
  pool: [], t: 0, down: [],
  init() {
    const made = b => [b.build(), b.hull()], S = [Math.PI / 2, 0, 0], plate = new Builder().cyl(1.75, 2, .22, 10, '#4a4048', { p: [0, .1, 0] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; plate.box(.55, .1, .5, i % 2 ? '#e0a21e' : '#33292a', { p: [Math.sin(a) * 1.55, .22, Math.cos(a) * 1.55], r: [0, a, 0], ink: false }); } const P = made(plate), item = {};
    { const b = new Builder(), face = (z, w, h, c, o) => { for (const [x, y, k, l, a] of [[0, .28, 1.5, .85, 0], [.33, -.3, .8, .75, .42], [-.33, -.3, .8, .75, -.42], [0, -.55, .62, .62, .785]]) b.box(k * w, l * h, .16, c, { p: [x * w, y * h, z], r: [0, 0, a], ...o }); }; face(0, 1.12, 1.12, '#cfe6f5', {}); for (const e of [1, -1]) face(.07 * e, .86, .86, '#2f86c9', { ink: false }); for (const e of [.17, -.17]) b.box(.18, .95, .05, '#fff5e1', { p: [0, 0, e], ink: false }).box(.8, .18, .05, '#fff5e1', { p: [0, .2, e], ink: false }); item[SHIELD] = made(b); }
    { const b = new Builder().box(1.7, .8, .9, '#3f9a58', { p: [0, -.05, 0] }).box(1.74, .14, .94, '#2f6f41', { p: [0, .32, 0] }).beam([-.5, .4, 0], [-.5, .85, 0], .11, '#3a3036').beam([.5, .4, 0], [.5, .85, 0], .11, '#3a3036').beam([-.55, .85, 0], [.55, .85, 0], .16, '#3a3036'); for (const z of [.47, -.47]) b.box(.75, .2, .05, '#fff5e1', { p: [.08, -.1, z], r: [0, 0, .5], ink: false }).box(.34, .38, .05, '#fff5e1', { p: [-.3, -.29, z], r: [0, 0, .5], ink: false }); item[FIX] = made(b); }
    this.item = item;
    for (let i = 0; i < 20; i++) { const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })), r = new THREE.Mesh(G_RING, flash('#fff1b8')), w = new THREE.Mesh(G_WALL, flash('#fff1b8', { opacity: .2, blending: THREE.AdditiveBlending })), k = new THREE.Group(), m = new THREE.Mesh(item[FIX][0], propMat), e = new THREE.Mesh(item[FIX][1], inkMat), b = new THREE.Mesh(P[0], propMat); e.name = 'ink'; m.castShadow = true; k.add(m, e); w.scale.set(1.3, 5, 1.3); w.position.y = 2.6; g.add(s, r, w, k, b); g.visible = false; scene.add(g); this.pool.push(g); }
  },
  waves(f) { SPOTS.forEach((s, i) => { if (Math.hypot(s.x - f[0], s.z - f[1]) > B$.zoneRadius) return; s.n = M.n * 97 + M.i * 13; s.down = 0; }); this.t = 0; },   // a new zone: everything in it is there from the start
  update(dt) {
    const t = now(); if ((this.t -= dt) < 0) { this.t = .25; this.down = SPOTS.map((s, i) => [Math.hypot(s.x - truck.x, s.z - truck.z), i]).filter(q => q[0] < 300 && SPOTS[q[1]].down <= t).sort((a, b) => a[0] - b[0]).slice(0, this.pool.length).map(q => q[1]); }
    this.pool.forEach((g, q) => {
      const i = this.down[q], s = SPOTS[i]; g.visible = !!s && s.down <= t; if (!g.visible) return; const k = lying(i), P = POWERS[k], [icon, ring, beam, item] = g.children, grow = smooth(0, .4, t - s.down); if (g.kind !== k) { g.kind = k; [item.children[0].geometry, item.children[1].geometry] = this.item[k]; ring.material.color.set(P.c); beam.material.color.set(P.c); icon.material.map = P.tex; icon.material.needsUpdate = true; }
      g.position.set(s.x, s.y, s.z); g.scale.setScalar(Math.max(.01, grow)); item.position.y = 1.55 + Math.sin(t * 2.4 + s.x) * .16; item.rotation.set(0, t * 1.7 + i, .12); item.children[1].visible = INK; ring.scale.setScalar(2.3 + Math.sin(t * 3 + i) * .12); ring.position.y = .3; icon.position.y = 4.1 + Math.sin(t * 2.4 + s.x) * .16; icon.scale.setScalar(1.7);
    });
    if (!Battle.held() && M.ph !== 'end') for (const F of Battle.locals()) for (let i = 0; i < SPOTS.length; i++) {
      const s = SPOTS[i]; if (s.down > t || Math.abs(s.x - F.T.x) > 3.4 || Math.abs(s.z - F.T.z) > 3.4 || Math.abs(F.T.y - s.y) > 4) continue; const k = lying(i), free = F.slots.indexOf(0), no = m => { if (F.me && !(F.told > t)) { F.told = t + 4; tip(m); } };
      if (k === FIX && F.hp >= F.max) { no('Your health is full'); continue; } if (k === SHIELD && free < 0) { no('You already carry a shield'); continue; }
      Net.cast('g', [i, s.n]); this.take(i); Fx.ring(s.x, s.y, s.z, 3.4, POWERS[k].c, .35); if (k === SHIELD) F.slots[free] = k; else Battle.cast(F, k, 1); if (F.me) { Sound.chime(2); if (k === SHIELD) { const e = $('slots').children[free]; e.classList.remove('got'); void e.offsetWidth; e.classList.add('got'); } Hud.t = 0; } break;
    }
  },
  take(i, n = SPOTS[i].n) { const s = SPOTS[i]; s.n = n + 1; s.down = now() + B$.pickupSeconds; this.t = 0; },
};

/* ---- the match ---- */
// ph: lobby (nobody is driving), start (everyone on the grid), race (first to the zone), fight (stay in and wreck each other), end (final standings)
// n match, t seconds left, i zone number, f middle of the zone, d start line, s points, r who has reached this zone and in which place, a grid order, w winner, b computer drivers
// k wrecks per driver, x how often each was wrecked, q wrecks since their own last one, h who has the bounty
// g: 'lap' = Death race (laps of the track, fastest and deadliest), 'zone' = Zone battle. In a Death race there are only start, race and end, r holds the finishing places
const M = { g: 'lap', n: 0, ph: 'lobby', t: 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [], k: {}, q: {}, x: {}, h: '' };
const LATE = 50;                               // "place" of a car that came after the race was over
const ord = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
const MODES = ['lap', 'zone', 'pit'], MODE = m => MODES.includes(m) ? m : 'lap';
const Pit = {                                  // Arena: the colosseum, its rules and its walls
  get on() { return M.g === 'pit' && M.ph !== 'lobby'; },
  slot(i) { const a = (i + .5) / P$.cars * TAU, r = PIT.R - 22; return [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r, a + Math.PI]; },
  back(F) {                                    // after a wreck: the same place, or the nearest free sand next to it. Nose toward the middle
    if (!F.fell) return this.slot(Math.floor(Math.random() * P$.cars)); const [ox, oz] = F.fell, L = Battle.fighters().filter(o => o !== F && !o.dead); let x = ox, z = oz;
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = i ? 3 + i * .9 : 0; x = ox + Math.sin(a) * r; z = oz + Math.cos(a) * r; if (Math.hypot(x - PIT.X, z - PIT.Z) > PIT.R - 7 || L.some(o => Math.hypot(o.T.x - x, o.T.z - z) < 8) || RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 1) || PIT.things.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 3)) continue; return [x, z, Math.atan2(PIT.X - x, PIT.Z - z)]; } return this.slot(Math.floor(Math.random() * P$.cars));
  },
  begin() { Object.assign(M, { f: null, d: [PIT.X, PIT.Z, 0], k: {}, q: {}, x: {}, h: '', i: 0, s: {}, r: {}, w: '', a: Battle.shuffled() }); M.n++; Battle.phase('start', B$.startSeconds); },
  run(dt) {                                    // host only
    M.t -= dt; if (M.t <= 0) {
      if (M.ph === 'start') Battle.phase('fight', P$.seconds); else if (M.ph === 'fight') { const w = Battle.table()[0]; M.w = w && Battle.kills(w.id) ? w.id : ''; Battle.phase('end', P$.endSeconds); }
      else { M.d = null; M.b = []; Battle.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }
    }
    if (M.ph !== 'end') Battle.crew(); if (M.h && !Battle.byId(M.h)?.live) Battle.hunt(); if (performance.now() - Battle.sent > 1000) Battle.tell();
  },
  wall(T, V) {                                 // the inner wall keeps everyone in, at any height. You scrape along it and keep most of your speed. From outside the building is solid too
    const dx = T.x - PIT.X, dz = T.z - PIT.Z; if (Math.abs(dx) > PIT.out + 6 || Math.abs(dz) > PIT.out + 6) return; const mid = Math.hypot(dx, dz) || 1; if (mid < PIT.R - 7) return; const inside = mid < PIT.R + 12, sg = inside ? 1 : -1; let deep = 0, nx = 0, nz = 0;
    for (const o of V.hull) { const x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad) : PIT.out + V.rad - d; if (p > deep) { deep = p; nx = x / d * sg; nz = z / d * sg; } } if (!deep) return;
    T.x -= nx * deep; T.z -= nz * deep; const vo = T.vx * nx + T.vz * nz; if (vo <= 0) return; const k = clamp(vo * .008, 0, .14); T.vx = (T.vx - nx * vo * 1.15) * (1 - k); T.vz = (T.vz - nz * vo * 1.15) * (1 - k);
    let tx = -nz, tz = nx; if (T.vx * tx + T.vz * tz < 0) { tx = -tx; tz = -tz; } if (vo < 30 && Math.sin(T.yaw) * nx + Math.cos(T.yaw) * nz > 0) T.yaw += clamp(wrapPi(Math.atan2(tx, tz) - T.yaw), -.6, .6) * .14;
    if (vo > 2.5 && !(T.railCool > now())) { T.railCool = now() + .3; const near = Math.hypot(T.x - truck.x, T.z - truck.z) < 90; if (T === truck) cam.shake = Math.max(cam.shake, Math.min(.35, vo * .025)); if (near) { Sound.crash(clamp(vo / 16, .2, .9), null, T === truck ? .8 : .3); for (let i = 0; i < 6; i++) Dust.emit(T.x + nx * V.rad, T.y + .8, T.z + nz * V.rad, T.vx * .6 + (Math.random() - .5) * 5, 2 + Math.random() * 4, T.vz * .6 + (Math.random() - .5) * 5, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); } }
  },
  hits(x, y, z) { const d = Math.hypot(x - PIT.X, z - PIT.Z); return d > PIT.R && d < PIT.out && y < PIT.H + 24; },   // has a missile hit the building?
  column(x, y, z) { return Math.abs(x - PIT.X) < PIT.R && Math.abs(z - PIT.Z) < PIT.R && PIT.things.some(o => o[2] === 2.6 && y < PIT.H + 6 && Math.hypot(o[0] - x, o[1] - z) < 2.2); },
  goal(b) {                                    // computer drivers: hurt = find a toolbox, else charge someone, then collect and circle, then charge again. Around whatever stands in the way
    const T = b.T, m = b.mind, t = now(), d = (x, z) => Math.hypot(x - T.x, z - T.z), inside = (x, z) => Math.hypot(x - PIT.X, z - PIT.Z) < PIT.R - 6; m.cap = 99; let g = null;
    const find = (ok, far) => { let q = null, qd = far; SPOTS.forEach((s, i) => { if (!s.pit || s.down > t) return; const e = d(s.x, s.z); if (e < qd && e > 5 && ok(lying(i))) { qd = e; q = s; } }); return q && [q.x, q.z]; };
    if (b.hp < b.max * .45) g = find(k => k === FIX, 140);
    if (!g) { const foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'safe')).map(F => [d(F.T.x, F.T.z) * (F.id === m.last ? 1.4 : 1) * (F.id === M.h ? .75 : 1) * (.8 + hash(b.bot * 31 + F.id.length, Math.floor(t / 9) + F.id.charCodeAt(F.id.length - 1)) * .7), F]).sort((p, q) => p[0] - q[0])[0];
      if (foes && t > (m.rest || 0)) { m.charge ||= t + 5 + Math.random() * 2; if (t < m.charge) { const O = foes[1].T, e = d(O.x, O.z), l = Math.min(1.1, e / 36); if (e < 45 && e > 9) m.push = t + .4; g = [O.x + O.vx * l, O.z + O.vz * l]; if (!inside(...g)) g = [O.x, O.z]; } else { m.last = foes[1].id; m.charge = 0; m.rest = t + 3 + Math.random() * 4; m.roam = null; } } }
    if (!g) g = find(k => k === SHIELD ? b.slots.includes(0) : b.hp < b.max * .85, 70);
    if (!g) { if (!m.roam || t > m.roamTo || d(...m.roam) < 14) { const a = Math.atan2(T.x - PIT.X, T.z - PIT.Z) + (b.bot % 2 ? 1 : -1) * (.6 + Math.random() * .8), r = 30 + Math.random() * 68; m.roam = [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r]; m.roamTo = t + 5; } g = m.roam; }
    const gx = g[0] - T.x, gz = g[1] - T.z, far = Math.hypot(gx, gz) || 1, ux = gx / far, uz = gz / far, reach = Math.min(far, 12 + T.speed * .9); let near = reach, turn = 0; for (const o of PIT.things) { const x = o[0] - T.x, z = o[1] - T.z, a = x * ux + z * uz, s = x * uz - z * ux, w = o[2] + b.V.rad + 1.2; if (a > 0 && a < near + o[2] && Math.abs(s) < w) { near = a; turn = (s > 0 ? -1 : 1) * (w + 1.5 - Math.abs(s)); } }
    if (turn) { const a = Math.max(near, 6); return [T.x + ux * a + uz * turn, T.z + uz * a - ux * turn]; } return g;
  },
  chart(c, X, Y, k) { c.beginPath(); c.arc(X(PIT.X), Y(PIT.Z), PIT.R * k, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#8e3a22'; c.stroke(); c.fillStyle = 'rgba(243,220,174,.45)'; c.fill(); for (const o of PIT.things) { c.beginPath(); c.arc(X(o[0]), Y(o[1]), o[2] * k * 1.3, 0, TAU); c.fillStyle = '#6b4a38'; c.fill(); } },
  view(p) {                                    // the camera stays inside the wall and climbs instead
    const dx = p.x - PIT.X, dz = p.z - PIT.Z, d = Math.hypot(dx, dz), lim = PIT.R - 1.4; if (d < lim || Math.hypot(truck.x - PIT.X, truck.z - PIT.Z) > PIT.R + 1) return 0; const k = lim / d; p.x = PIT.X + dx * k; p.z = PIT.Z + dz * k; p.y += Math.min(9, (d - lim) * .8); return clamp((d - lim) / 9, 0, 1);
  },
  cheer: 0, crowd: [], parts: null, fires: [],
  init() {                                     // the building, in twelve pieces so that only what you look at is drawn
    const N = 48, R = PIT.R, dA = TAU / N, G = this.parts = new THREE.Group(); scene.add(G); G.position.set(PIT.X, PIT.H, PIT.Z); const wide = r => 2 * r * Math.tan(dA / 2) + .06, stone = ['#d8b680', '#c9a26b', '#d2ae78', '#bd9460'], rust = ['#8f5030', '#a35a34', '#b06a3c', '#7d6a58'], J = 9, step = 2.2, rise = 1.45, top = 5.2 + J * rise, r1 = R + 1.4 + J * step, base = r => heightFn(PIT.X + r, PIT.Z) - PIT.H;
    const upper = i => { const q = ((i - 5) % N + N) % N; return q < 21 ? 2 : q === 21 || q === N - 1 ? 1.5 : q > 38 || q < 26 ? 1 : hash(i, 71) > .45 ? 1 : .5; };   // how much of the arcade still stands there
    for (let s = 0; s < 12; s++) {
      const b = new Builder(); for (let i = s * 4; i < s * 4 + 4; i++) {
        const a = (i + .5) * dA, sn = Math.sin(a), cs = Math.cos(a), box = (w, h, d, col, r, y, x = 0, o = {}, tilt = 0, pitch = 0) => b.box(w, h, d, col, { p: [sn * r + cs * x, y, cs * r - sn * x], r: [pitch, a, tilt, 'YXZ'], ...o }), gate = i % 12 === 0, c = stone[i % 4];
        const lo = P$.rim - .2; if (gate) { const w = wide(R); for (const e of [1, -1]) box(w / 2 - 3.4, 6, 1.2, '#b98f5c', R + .6, 2.8, e * (w / 4 + 1.7)); box(w, 1.5, 1.8, '#8e3a22', R + .4, 7.2); box(7, 6, .3, '#241c20', R + 1.1, 3.4, 0, { ink: false }); for (let k = -3; k <= 3; k++) box(.22, 5.6, .22, '#5b6470', R + .3, 3.6, k * .95); for (const y of [3.6, 5.2]) box(6.8, .2, .2, '#5b6470', R + .22, y); const S = a + Math.PI; b.skull(sn * (R - .7), 7.3, cs * (R - .7), 3, [0, S, 0]); }
        else { box(wide(R), 6, 1.2, c, R + .6, 2.4, 0, { shade: .22 }); for (let k = -1; k <= 1; k++) if (hash(i * 3 + k, 12) > .25) box(4.3, 1.7 + hash(i, k + 5) * .5, .14, rust[(i * 3 + k + 8) % 4], R - .05, lo + 1.15, k * 4.9, {}, (hash(i, k + 9) - .5) * .07); for (let k = 0; k < 4; k++) box(wide(R) / 4, .55, 1.5, (i * 4 + k) % 2 ? '#ecdcb8' : '#b8452b', R + .5, 5.35, (k - 1.5) * wide(R) / 4, { ink: false }); if (i % 4 === 2) box(1.7, .5, 1.7, '#5d4334', R + 1, 5.8); }
        for (let j = 0; j < J; j++) { const r = R + 1.5 + (j + .5) * step, y = 5.2 + (j + 1) * rise - rise, aisle = i % 4 === 3; box(wide(r + step / 2), rise + .5, step, stone[(i + j * (j % 3 === 0 ? 1 : 0)) % 4], r, y - .25, 0, { ink: j % 3 === 0, shade: .3 }); if (aisle) for (const h of [0, .72]) box(2, .72, step / 2, '#a57b4c', r + (h ? step / 4 : -step / 4), y + rise / 2 - .1 + h - .25, 0, { ink: false }); }
        // the outer wall with its arches
        const W = wide(r1 + 2), U = upper(i), arch = (y, h, r, dark) => { for (const e of [1, -1]) { const x = e * W / 4; if (dark) box(W / 2 - 2.6, h - 2, .3, '#4a3428', r + 1.25, y + h / 2 - 1, x, { ink: false }); else { box(1.7, h, 1.8, c, r, y + h / 2, x - W / 4 + .85 - (e > 0 ? .85 : 0)); if (e > 0) box(.9, h, 1.8, c, r, y + h / 2, W / 2 - .45); for (const f of [1, -1]) box(1.9, .8, 1.6, c, r, y + h - 1, x + f * (W / 4 - 1.6), { ink: false }, f * -.75); } } };
        box(W, top + 3, 2.2, c, r1 + 1, top / 2 - 1.5, 0, { shade: .25 }); arch(.5, 7, r1 + 1, 1); arch(9.2, 7, r1 + 1, 1); box(W, .7, 3, '#b98f5c', r1 + 1, 8.6); box(W, .9, 3.2, '#b98f5c', r1 + 1, top + .3);
        if (U >= 1) { arch(top + .7, 6.6, r1 + 1); box(W, 1.2, 2.6, '#b98f5c', r1 + 1, top + 7.9); } else { box(1.7, 3 + hash(i, 3) * 3, 1.8, c, r1 + 1, top + 2, -W / 4); box(1.5, 1.6 + hash(i, 4) * 3, 1.8, stone[(i + 1) % 4], r1 + 1, top + 1.3, W / 5); }
        if (U >= 2) { arch(top + 8.4, 5.6, r1 + 1); box(W, 1.4, 2.8, '#b98f5c', r1 + 1, top + 14.6); } else if (U > 1) { box(1.7, 5, 1.8, c, r1 + 1, top + 11, W / 4 * (i % N === 26 ? -1 : 1)); box(W / 2, 2, 2, c, r1 + 1, top + 9.3, W / 4 * (i % N === 26 ? -1 : 1)); }
        if (i % 6 === 3 && U >= 1) { box(4.4, 9.5, .14, '#a33a26', r1 - .4, top + 2.6); box(4.6, .3, .3, '#5d4334', r1 - .45, top + 7.4); box(4.4, .7, .1, '#ecdcb8', r1 - .5, top - .9, 0, { ink: false }); b.skull(sn * (r1 - .7), top + 3.4, cs * (r1 - .7), 4, [0, a + Math.PI, 0]); }
      }
      const g = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat), m = new THREE.Mesh(b.build(), propMat); ink.name = 'ink'; m.castShadow = m.receiveShadow = true; g.add(m, ink); G.add(g);
    }
    for (let i = 0; i < N; i++) if (i % 4 === 2) { const a = (i + .5) * dA; this.fires.push([PIT.X + Math.sin(a) * (R + 1), PIT.H + 6.3, PIT.Z + Math.cos(a) * (R + 1)]); }
    // the crowd: sixteen blocks that jump one after the other
    const p = new Builder().taper(.62, 1, .42, .75, .8, '#ffffff', { p: [0, .5, 0] }).add(new THREE.IcosahedronGeometry(.24, 0), '#c98f62', { p: [0, 1.22, 0] }).box(.13, .62, .13, '#c98f62', { p: [.36, 1, 0], r: [0, 0, -.4] }).box(.13, .62, .13, '#c98f62', { p: [-.36, 1, 0], r: [0, 0, .4] }), geo = p.build(), cols = ['#b8452b', '#3f7672', '#c08a35', '#6b5a4c', '#8d3b2a', '#d8c6a0', '#566b4c', '#4a4048'].map(q => new THREE.Color(q)), Q = rng(4242), up = new THREE.Quaternion(), yaw = new THREE.Euler();
    for (let k = 0; k < 16; k++) { const L = []; for (let j = 0; j < J; j++) { const r = R + 1.3 + (j + .5) * step, n = Math.floor(r * TAU / 16 / 1.25); for (let i = 0; i < n; i++) { const w = (k + (i + .5) / n) * TAU / 16, seg = Math.floor(w / dA) % N, off = Math.abs(((w / dA) % 1 + 1) % 1 - .5) * dA * r; if (Q() < (j < 2 ? .42 : .56) || seg % 4 === 3 && off < 1.5) continue; L.push([w + (Q() - .5) * .004, r, 5.2 + j * rise + .42, .9 + Q() * .3, cols[Math.floor(Q() * 8)]]); } }
      const m = new THREE.InstancedMesh(geo, propMat, L.length); L.forEach(([w, r, y, s, col], i) => { m.setMatrixAt(i, new M4().compose(new V3(Math.sin(w) * r, y, Math.cos(w) * r), up.setFromEuler(yaw.set(0, w + Math.PI, 0)), new V3(s, s, s)).clone()); m.setColorAt(i, col); }); m.computeBoundingSphere(); G.add(m); this.crowd.push(m); }
  },
  update(dt, t) {
    const d = Math.hypot(camera.position.x - PIT.X, camera.position.z - PIT.Z), show = d < PIT.out + scene.fog.far; if (this.parts.visible !== show) this.parts.visible = show; if (!show) return; this.cheer = Math.max(0, this.cheer - dt * .35);
    const e = .1 + this.cheer * .75; this.crowd.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * (3 + this.cheer * 3) + k * 2.1)) * e; }); if (d < PIT.R + 90) for (const [x, y, z] of this.fires) if (Math.random() < dt * 16 && Math.hypot(x - camera.position.x, z - camera.position.z) < 170) Dust.emit(x + (Math.random() - .5) * .8, y, z + (Math.random() - .5) * .8, 0, 3 + Math.random() * 2, 0, { life: .6, size: 1.5, grow: -1.6, alpha: 1, gravity: 0, drag: .5, color: Math.random() < .5 ? [1, .55, .15] : [1, .82, .35] });
  },
};
const Race = {                                 // Death race: progress along the track, the off-track rule, places and points
  get on() { return M.g === 'lap' && M.ph !== 'lobby'; },
  done(F) { return this.on && !!M.r[F.id]; },
  lap(F) { return clamp(Math.floor((F.prog ?? 0) / LAP.len) + 1, 1, R$.laps); },
  slot(i) { return lapAt(-10 - Math.floor(i / 4) * 12, [-15, -5, 5, 15][i % 4]); },   // grid: rows of four behind the line
  way(q) { const C = q.cut; return C ? cutAt(C, (q.s - C.from) / (C.to - C.from) * C.len)[2] : lapAt(q.s)[2]; },   // which way the race goes here
  order() { const k = F => M.r[F.id] ? 1e7 - M.r[F.id] : F.prog ?? -1e6; return Battle.fighters().filter(F => F.prog !== null || M.r[F.id] || F.bot >= 0).sort((a, b) => k(b) - k(a)); },
  back(F, stuck) {                             // after a wreck: the same place, or the nearest free bit of track next to it, also on a shortcut
    if (F.spot && !stuck) F.prog = F.spot[2]; const [ox, oz] = F.spot || lapAt(F.prog ?? -30, 0), q = { ...lapNear(ox, oz) }, w = this.way(q), sn = Math.sin(w), cs = Math.cos(w), L = Battle.fighters().filter(o => o !== F && !o.dead), flip = Math.random() < .5 ? 1 : -1;
    for (let i = stuck ? 5 : 0; i < 60; i++) { const b = -Math.floor(i / 5) * 5, e = [0, 4, -4, 8, -8][i % 5] * flip, x = ox + sn * b + cs * e, z = oz + cs * b - sn * e; if (lapNear(x, z).dist > LAP.w - 1 || RAMPS.some(r => Math.hypot(r.x - x, r.z - z) < r.R + 1) || L.some(o => Math.hypot(o.T.x - x, o.T.z - z) < 4) || this.blocked(x, z)) continue; return [x, z, w]; } return [...lapAt(F.prog ?? -30, 0).slice(0, 2), w];
  },
  blocked(x, z) { let hit = false; Guns.solids(x, z, s => { if (s.t > .1 && Math.hypot(s.x - x, s.z - z) < s.r + 3) hit = true; }); return hit; },
  prep() {                                     // once per match, in every browser, also for people who come in later: lay out the power-ups, forget the last race
    const key = [Net.room, Net.n, M.n, M.g].join(); if (M.ph === 'lobby' || this.key === key) return; this.key = key; for (const F of [...Net.players.values(), ...Battle.bots.values(), Me]) this.reset(F); SPOTS.forEach(s => { s.n = 0; s.hurt = 0; s.down = this.on && !s.lap || Pit.on && !s.pit ? 1e9 : 0; }); Pick.t = 0;
  },
  reset(F) { F.prog = null; F.off = 0; F.sky = 0; F.cut = false; F.spot = null; F.wrong = 0; if (F.mind) F.mind.via = null; },
  track(F, dt, t) {                            // your own car and, for the host, the computer drivers. Others send theirs
    if (!F.local || F.dead || F.wait) { F.off = 0; F.wrong = 0; return; } const T = F.T, q = lapNear(T.x, T.z), on_ = q.dist < LAP.w + 1.5, L = LAP.len;
    if (F.prog === null || F.prog === undefined) { if (q.dist > 60) return; F.prog = q.s > L / 2 ? q.s - L : q.s; }
    const d = ((q.s - F.prog) % L + L * 1.5) % L - L / 2, ok = q.dist < 60 && Math.abs(d) < R$.skip; if (ok && (on_ || d < 0 || q.dist < 30)) { const was = this.lap(F); F.prog += d; if (on_ && T.grounded) F.spot = [T.x, T.z, F.prog]; if (F.me && was !== this.lap(F) && F.prog > 0 && this.lap(F) > was && M.ph === 'race') { Sound.chime(3); Hud.t = 0; } } F.cut = !ok;
    if (M.ph !== 'race' || this.done(F)) { F.off = 0; F.wrong = 0; return; }
    if (on_ && ok) { F.off = 0; F.sky = 0; } else if (T.grounded && !on(F, 'safe')) F.off += dt;   // jumps don't count
    if (F.off >= R$.offSeconds && t > (F.sky || 0)) { F.sky = t + R$.skyEvery; Net.cast('z', F.id); this.strike(F); }
    const w = this.way(q); F.wrong = on_ && ok && T.vx * Math.sin(w) + T.vz * Math.cos(w) < -4 ? (F.wrong || 0) + dt : 0;
  },
  strike(F) {                                  // a homing missile drops out of the sky
    const a = Math.random() * TAU, g = Battle.model('rocket'); g.scale.setScalar(1.7); Battle.missiles.push({ sky: true, x: F.T.x + Math.sin(a) * 45, z: F.T.z + Math.cos(a) * 45, y: F.T.y + 120, yaw: 0, by: '', to: F.id, life: 9, v: 45, g, d: 120 }); Sound.play('launch', .8, F.T.x, F.T.z, { reach: 240, rate: .6 });
  },
  fall(m, dt) {                                // false when it is gone. Only the browser that owns the car takes health off it
    const O = this_(m.to); m.life -= dt; if (!O || O.dead || !O.live || m.life <= 0) { Battle.gone(m); Fx.boom(m.x, m.y, m.z, 4); return false; } const T = O.T, dx = T.x - m.x, dy = T.y + 1 - m.y, dz = T.z - m.z, d = Math.hypot(dx, dy, dz) || .1; m.d = d; m.v = Math.min(m.v + 60 * dt, 130); const v = Math.min(d, m.v * dt); m.x += dx / d * v; m.y += dy / d * v; m.z += dz / d * v; m.g.position.set(m.x, m.y, m.z); m.g.rotation.set(-Math.asin(clamp(dy / d, -1, 1)), Math.atan2(dx, dz), 0, 'YXZ');
    if (Math.random() < dt * 60) Dust.puff(m.x, m.y, m.z, 0, .5, 0, .9, [.7, .66, .64]); if (d > 2.6) return true; Battle.gone(m); Battle.blast(T.x, T.z, 7, 0, '', '', T.y); if (O.local && !on(O, 'safe')) { Battle.fling(O, 0, 0, 0, 5); Battle.hurt(O, O.max * R$.skyDamage, '', 'sky'); } return false;
  },
  tally(F) { const k = Battle.kills(F.id), d = M.x[F.id] || 0; return `${k} kill${k === 1 ? '' : 's'}, ${d} death${d === 1 ? '' : 's'}`; },
  home(F) { const n = Object.keys(M.r).length + 1; M.r[F.id] = n; Battle.arrived(F.id, n); },
  run(dt) {                                    // host only
    M.t -= dt; const L = Battle.fighters();
    if (M.ph === 'race') {
      for (const F of L.filter(F => !M.r[F.id] && F.prog >= R$.laps * LAP.len).sort((a, b) => b.prog - a.prog)) { this.home(F); if (Object.keys(M.r).length === 1) M.t = Math.min(M.t, R$.lastSeconds); Battle.tell(); }
      const people = L.filter(F => !(F.bot >= 0) && F.prog !== null && !F.wait); if (people.length && people.every(F => M.r[F.id])) M.t = Math.min(M.t, 3);
    }
    if (M.t <= 0) {
      if (M.ph === 'start') Battle.phase('race', R$.maxSeconds); else if (M.ph === 'race') { for (const F of this.order()) if (!M.r[F.id] && F.prog !== null) this.home(F); M.w = Object.keys(M.r).find(id => M.r[id] === 1) || ''; Battle.phase('end', R$.endSeconds); }
      else { M.d = null; M.b = []; Battle.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }
    }
    if (M.ph === 'start' || M.t > R$.maxSeconds - CONFIG.lobby.joinSeconds) Battle.crew(); if (M.h && !Battle.byId(M.h)?.live) Battle.hunt(); if (performance.now() - Battle.sent > 1000) Battle.tell();
  },
  clock() { return M.ph === 'start' ? M.t + .99 : Object.keys(M.r).length ? M.t + .99 : R$.maxSeconds - M.t; },
  chart(c, X, Y, k) { lapPath(c, p => [X(p.x), Y(p.z)], [[LAP.w * 2 * k + 4, '#8e3a22'], [LAP.w * 2 * k, '#f3dcae']]); const [ax, az] = lapAt(0, -LAP.w), [bx, bz] = lapAt(0, LAP.w); c.beginPath(); c.moveTo(X(ax), Y(az)); c.lineTo(X(bx), Y(bz)); c.lineWidth = 5; c.strokeStyle = '#2c2430'; c.stroke(); },
};
const Battle = {
  bots: new Map(), host: '', heard: -1e9, sent: 0, eid: 0, missiles: [], drums: [], clouds: [], patches: [], past: [], watching: '',
  init() {
    this.pics = POWERS.map(p => { const i = new Image(); if (p) i.src = p.url; return i; });
    truck.fighter = Me; fresh(Me); truck.boost = B$.nitroStart; Pick.init(); const L = Net.tag(); Me.label = L; L.className = 'mine';
    this.beam = new THREE.Mesh(G_WALL, flash('#ff9a3e', { opacity: .4, blending: THREE.AdditiveBlending, fog: false })); this.beam.scale.set(3, 420, 3); this.beam.frustumCulled = false;
    // the edge of the zone: a glowing fence that follows the ground, with flags on poles
    const n = this.wallN = 260, uv = new Float32Array(n * 4 + 4), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i <= n; i++) { uv.set([i / n, 0, i / n, 1], i * 4); if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6 + 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.wall = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uTime, c: { value: new THREE.Color('#ff7a2e') } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float t; uniform vec3 c; void main(){ float a = fract(v.x * 110. + abs(v.y - .45) * .8 - t * .35), k = step(.5, a), low = 1. - smoothstep(.0, .16, v.y); gl_FragColor = vec4(mix(c, vec3(1., .93, .75), k * .45 + low * .4), (.2 + k * .28) * (1. - smoothstep(.25, 1., v.y)) + low * .6); }' })); this.wall.frustumCulled = false; this.wall.renderOrder = 4;
    const pole = new Builder().cyl(.13, .18, 8, 7, '#6b5140', { p: [0, 3, 0] }).box(.1, 1.7, 2.9, '#f0653a', { p: [0, 5.9, 1.5] }).box(.12, .45, 2.9, '#fff5e1', { p: [0, 5.9, 1.5] }), pg = pole.build(), ph = pole.hull(); this.poles = new THREE.Group(); for (let i = 0; i < 18; i++) { const p = new THREE.Group(), ink = new THREE.Mesh(ph, inkMat); ink.name = 'ink'; p.add(new THREE.Mesh(pg, propMat), ink); p.children[0].castShadow = true; this.poles.add(p); }
    this.gold = new THREE.Mesh(G_RING, flash('#ffc928', { opacity: .95 })); this.gold.frustumCulled = false;
    for (const o of [this.beam, this.wall, this.poles, this.gold]) { o.visible = false; scene.add(o); }
    this.patchG = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(drape(B$.mushRadius, 20, 2), flash('#4a2c18', { opacity: .8, polygonOffset: true, polygonOffsetFactor: -3 })); m.visible = false; m.frustumCulled = false; scene.add(m); this.patchG.push(m); }
    this.ghost = new THREE.MeshBasicMaterial({ color: '#d6f1ff', transparent: true, opacity: .34, depthWrite: false });
  },
  // --- who is who ---
  fighters() { const L = Net.friends(); for (const b of this.bots.values()) if (b.live) L.push(b); if (Me.live) L.push(Me); return L; },
  locals() { const L = []; if (Me.live && !Me.dead) L.push(Me); if (this.host === Me.id) for (const b of this.bots.values()) if (b.local && !b.dead) L.push(b); return L; },
  byId(id) { return id === Me.id ? Me : this.bots.get(id) || Net.players.get(id); },
  isHost() { return this.host === Me.id; },
  elect() {                                    // the longest present driver who is not paused
    let best = null; const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), wait = M.ph === 'lobby', L = (wait ? Lobby.people() : Net.friends().filter(p => !p.paused)).filter(p => !p.hidden).map(p => [p.born, p.id]); if ((wait ? Lobby.on && Lobby.settled : Me.live) && !document.hidden) L.push([Net.born, Me.id]); for (const q of L) if (!best || less(q, best)) best = q; if (!best) return;
    if (best[1] === Me.id && this.host !== Me.id && L.length > 1 && performance.now() - this.heard < 2600) return;   // the old host may just be slow
    if (this.host !== best[1]) { this.host = best[1]; const mine = this.isHost(); for (const b of this.bots.values()) { b.local = mine; b.buf.length = 0; b.alive = performance.now(); if (mine) { b.T.fly = b.T.y; b.T.vy = 0; b.fx = { ...VOID, ...b.fx }; if (b.dead) b.wake = now() + 5; } } }
  },
  bot(i) { const id = 'bot' + i; let b = this.bots.get(id); if (!b) { b = Net.blank(id); [b.name, b.kind, b.paint] = DRIVERS[i]; b.bot = i; b.met = true; b.mode = 'play'; b.label.firstChild.style.background = PAINTS[b.paint]; fresh(b); b.mind = { t: 0, stuck: 0, back: 0, goal: null, fire: 2 + Math.random() * 4 }; this.bots.set(id, b); } return b; },
  dropBot(b) { this.bots.delete(b.id); b.label.remove(); if (b.rig) dropRig(b.rig); if (b.bubble) scene.remove(b.bubble); },
  crew() {                                     // host: keep the island busy, but make room for people
    const want = this.quiet ? 0 : Lobby.ai ? Lobby.count : clamp(Lobby.full - Lobby.people().length, 0, DRIVERS.length);
    for (let i = DRIVERS.length - 1; i >= 0 && this.bots.size > want; i--) { const b = this.bots.get('bot' + i); if (b) this.dropBot(b); }
    for (let i = 0; i < DRIVERS.length && this.bots.size < want; i++) if (!this.bots.has('bot' + i)) { const b = this.bot(i); b.local = b.live = true; this.place(b); }
    M.b = [...this.bots.values()].map(b => b.bot);
  },
  // --- getting on the island ---
  comeBack(F) {                                // wrecked in the zone: the same spot. Wrecked on the way, or the battle moved on meanwhile: the nearest bit of track, pointing at the zone
    const Z = M.f, [wx, wz] = F.fell, L = this.fighters().filter(o => o !== F && !o.dead), gap = (x, z) => Math.min(99, ...L.map(o => Math.hypot(o.T.x - x, o.T.z - z))), away = Math.hypot(wx - Z[0], wz - Z[1]);
    const free = (x, z, r) => { if (inland(x, z) < 45 || RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 3) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 9) + 2)) return false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = loaded.get(ckey(Math.floor(x / CHUNK) + i, Math.floor(z / CHUNK) + j)); if (c && c.solids.some(s => s.t > .3 && Math.hypot(s.x - x, s.z - z) < s.r + 4)) return false; } return gap(x, z) > r; };
    if (away >= B$.zoneRadius) { let best = null, bd = 1e9; for (const R of ROADS) for (let j = 0; j + 1 < R.pts.length; j++) { const p = R.pts[j], q = R.pts[j + 1], d = Math.hypot(p.x - wx, p.z - wz) + (Math.hypot(p.x - Z[0], p.z - Z[1]) > away + 60 ? 300 : 0) + (gap(p.x, p.z) < 9 ? 40 : 0) + (1 - Math.abs((q.x - p.x) * (Z[0] - p.x) + (q.z - p.z) * (Z[1] - p.z)) / (Math.hypot(q.x - p.x, q.z - p.z) * Math.hypot(Z[0] - p.x, Z[1] - p.z) || 1)) * 90; if (d < bd && inland(p.x, p.z) > 45) { bd = d; const w = Math.atan2(q.x - p.x, q.z - p.z); best = [p.x, p.z, (Z[0] - p.x) * Math.sin(w) + (Z[1] - p.z) * Math.cos(w) < 0 ? w + Math.PI : w]; } } if (best && bd < 90) return best; }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = i ? 5 + i * 1.4 : 0, x = wx + Math.sin(a) * r, z = wz + Math.cos(a) * r; if (free(x, z, 9)) return [x, z, Math.atan2(Z[0] - x, Z[1] - z)]; } return null;
  },
  spawnPoint(F) {                              // on a trail near the zone, away from other cars. Whoever has not reached the zone yet starts again about as far from it as they were
    if (Pit.on) return Pit.back(F); if (Race.on) return F.fell || F.prog > 0 ? Race.back(F) : this.grid(F); if (F.fell && M.f) { const p = this.comeBack(F); if (p) return p; } let best = null, bd = -1e9; const L = this.fighters().filter(o => o !== F && !o.dead), Z = M.f, was = F.fell, close = B$.zoneRadius + 90, want = Z && was && !M.r[F.id] ? Math.max(close, Math.hypot(was[0] - Z[0], was[1] - Z[1])) : Z && !was && M.ph === 'race' ? TRAVEL * .6 : close;
    for (const R of ROADS) for (let j = 0; j + 1 < R.pts.length; j++) { const p = R.pts[j], q = R.pts[j + 1], far = Z ? Math.hypot(Z[0] - p.x, Z[1] - p.z) : want; if (Math.abs(far - want) > 160 || inland(p.x, p.z) < 60) continue; const near = Math.min(120, ...L.map(o => Math.hypot(o.T.x - p.x, o.T.z - p.z))), d = near * .5 + Math.random() * 40 - Math.abs(far - want) - (far < close - 20 ? 200 : 0) - (was && !M.r[F.id] ? Math.hypot(was[0] - p.x, was[1] - p.z) * .3 : 0); if (d > bd) { bd = d; const w = Math.atan2(q.x - p.x, q.z - p.z); best = [p.x, p.z, Z && (Z[0] - p.x) * Math.sin(w) + (Z[1] - p.z) * Math.cos(w) < 0 ? w + Math.PI : w]; } }
    return best || [0, 60, Math.PI];
  },
  grid(F) {                                    // rows of three behind the start line
    if (!M.d && !Race.on) return this.spawnPoint(F); let i = M.a.indexOf(F.id); if (i < 0) { i = M.a.length; M.a.push(F.id); } if (Race.on) return Race.slot(i); if (Pit.on) return Pit.slot(i % P$.cars); const [x, z, w] = M.d, side = (i % 3 - 1) * 6, back = Math.floor(i / 3) * 10, sn = Math.sin(w), cs = Math.cos(w); return [x - sn * back + cs * side, z - cs * back - sn * side, w];
  },
  place(F, at = M.ph === 'start' ? this.grid(F) : this.spawnPoint(F)) {
    const [x, z, yaw] = at, T = F.T; if (F.me) { setTruck(x, z, yaw); cam.init = false; updateChunks(true); setTruck(x, z, yaw); rig.root.visible = true; } else Object.assign(T, { x, z, yaw, vx: 0, vz: 0, vy: 0, yawRate: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, grounded: true, y: groundAt(x, z), fly: groundAt(x, z) });
    Move.clear(F); F.dead = false; F.fx.safe = now() + (M.ph === 'start' ? 2.5 : B$.afterSeconds); F.mercy = now() + B$.afterSeconds + 2; F.fell = null; F.off = 0; F.lastBy = ''; if (F.me) this.watching = '';
  },
  revive(F, at) { fresh(F); F.T.boost = B$.nitroStart; this.place(F, at); if (F.me) Hud.t = 0; },
  enter() { truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false; if (Race.on) Race.reset(Me); this.revive(Me); toast(M.ph === 'start' || Race.on || Pit.on ? 'Get ready' : `Race to zone ${M.i + 1}`); },   // from the lobby into a match that others are in
  // --- the clock (host only) ---
  tell() { this.sent = performance.now(); const p = {}; for (const id in M.s) p[id] = Math.round(M.s[id] * 10) / 10; Net.cast('m', { g: M.g, n: M.n, ph: M.ph, t: Math.round(M.t * 10) / 10, i: M.i, f: M.f, d: M.d, s: p, r: M.r, a: M.a, w: M.w, b: M.b, k: M.k, q: M.q, x: M.x, h: M.h, o: [Lobby.bots, Lobby.now ?? 1, Lobby.game] }); },
  phase(ph, t) { const was = M.ph; M.ph = ph; M.t = t; Race.prep(); this.changed(was); this.tell(); },
  begin() {                                    // a new match: a clear straight for the grid, then the first zone
    M.g = Lobby.game; if (M.g === 'pit') { Pit.begin(); return; } if (M.g === 'lap') { const at = lapAt(0); Object.assign(M, { f: null, d: [at[0], at[1], wrapPi(at[2])], k: {}, q: {}, x: {}, h: '', i: 0, s: {}, r: {}, w: '', a: this.shuffled() }); M.n++; this.phase('start', B$.startSeconds); return; }
    this.past = []; M.f = this.pickZone(null); const [zx, zz] = M.f; let d = [0, 60, 0], top = 1e9;
    for (const R of ROADS) for (let i = 2; i + 1 < R.pts.length; i++) {   // on a trail, as far from the zone as the zones are from each other, and pointing at it
      const p = R.pts[i], q = R.pts[i + 1], far = Math.hypot(p.x - zx, p.z - zz); if (Math.abs(far - TRAVEL) > 90 || inland(p.x, p.z) < 110 || campAt(p.x, p.z, 25) || RAMPS.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 40)) continue;
      const w = Math.atan2(q.x - p.x, q.z - p.z), a = ((zx - p.x) * Math.sin(w) + (zz - p.z) * Math.cos(w)) / far, k = (1 - Math.abs(a)) * 6 + Math.random(); if (k < top) { top = k; d = [p.x, p.z, a < 0 ? wrapPi(w + Math.PI) : w]; }
    }
    M.d = d.map(v => Math.round(v * 100) / 100); M.k = {}; M.q = {}; M.x = {}; M.h = '';
    M.n++; M.i = 0; M.s = {}; M.r = {}; M.w = ''; M.a = this.shuffled(); this.phase('start', B$.startSeconds);
  },
  shuffled() { return [Me, ...Lobby.people().filter(p => !p.hidden), ...this.bots.values()].map(F => [Math.random(), F.id]).sort((a, b) => a[0] - b[0]).map(q => q[1]); },
  pickZone(from) {                             // a neighbour of the last battleground that has not been used, and that does not lead into a dead end
    const used = c => this.past.some(q => Math.hypot(q[0] - c.X, q[1] - c.Z) < 200), next = (x, z, gone) => SITES.filter(c => !gone.includes(c) && Math.abs(Math.hypot(c.X - x, c.Z - z) - TRAVEL) < 50), room = (c, gone, n) => n <= 0 || next(c.X, c.Z, gone).some(o => room(o, [...gone, o], n - 1));
    const gone = SITES.filter(used), left = B$.zones - gone.length - 1, L = from ? next(from[0], from[1], gone) : SITES, good = L.filter(c => room(c, [...gone, c], left)), K = good.length ? good : L.length ? L : SITES, c = K[Math.floor(Math.random() * K.length)], f = [Math.round(c.X), Math.round(c.Z)]; this.past.push(f); return f;
  },
  // --- bounty: the driver with the most wrecks is worth extra. The host decides who that is ---
  kills(id) { return M.k[id] || 0; },
  bounty() { return M.h ? Math.min(B$.bountyMax, B$.bounty + B$.bountyStep * (M.q[M.h] || 0)) : 0; },
  hunt() {                                     // in the arena it only marks the leader, in a race there is none
    if (Race.on) { M.h = ''; return; }
    const L = this.fighters(), top = Math.max(0, ...L.map(F => this.kills(F.id))), was = M.h; if (top < B$.bountyFrom) M.h = ''; else if (!L.some(F => F.id === M.h) || this.kills(M.h) < top) M.h = L.find(F => this.kills(F.id) === top).id; if (was !== M.h) { this.hunted(); this.tell(); }
  },
  hunted() { const F = M.h && this.byId(M.h); Hud.t = 0; if (!F || game.mode !== 'play') return; if (F === Me) { Sound.chime(4); } },
  add(F, n) { M.s[F.id] = Math.max(0, (M.s[F.id] || 0) + n); },
  run(dt) {
    if (Race.on) { Race.run(dt); return; } if (Pit.on) { Pit.run(dt); return; } M.t -= dt; if (!M.f) return;
    if (M.ph === 'race' || M.ph === 'fight') for (const F of this.fighters()) {
      if (this.inZone(F) && !M.r[F.id]) { const n = M.ph === 'race' ? Object.values(M.r).filter(p => p < LATE).length + 1 : LATE; M.r[F.id] = n; if (n < LATE) this.add(F, this.prize(n)); this.arrived(F.id, n); this.tell(); }
      if (F.losing) this.add(F, -B$.drain * dt);
    }
    if (M.t <= 0) {
      if (M.ph === 'start') this.phase('race', B$.raceSeconds); else if (M.ph === 'race') this.phase('fight', B$.fightSeconds); else if (M.ph === 'end') { M.f = M.d = null; M.b = []; this.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }
      else if (M.i + 1 >= B$.zones) { M.w = this.table()[0]?.id || ''; this.phase('end', B$.endSeconds); } else { M.i++; M.r = {}; M.f = this.pickZone(M.f); this.phase('race', B$.raceSeconds); }
    }
    this.crew(); if (M.h && !this.byId(M.h)?.live) this.hunt(); if (performance.now() - this.sent > 1000) this.tell();
  },
  // --- zones and points ---
  held() { return game.mode === 'play' && M.ph === 'start' && M.t > 0; },   // everyone waits on the grid
  prize(n) { return B$.arrive[Math.min(n, B$.arrive.length) - 1]; },
  points(id) { return Math.floor(M.s[id] || 0); },
  table() { if (Race.on) return Race.order(); if (Pit.on) return this.fighters().sort((a, b) => (M.ph === 'end' ? (b.id === M.w) - (a.id === M.w) : 0) || this.kills(b.id) - this.kills(a.id) || (M.x[a.id] || 0) - (M.x[b.id] || 0) || (a.id < b.id ? -1 : 1)); return this.fighters().sort((a, b) => (M.s[b.id] || 0) - (M.s[a.id] || 0)); },
  rank(id) { if (Race.on || Pit.on) { const i = this.table().findIndex(F => F.id === id); return i < 0 ? this.fighters().length : i + 1; } return this.fighters().filter(F => F.id !== id && this.points(F.id) > this.points(id)).length + 1; },
  toZone(T) { return M.f ? Math.hypot(T.x - M.f[0], T.z - M.f[1]) - B$.zoneRadius : 1e9; },   // metres to its edge, negative inside
  inZone(F) { return (M.ph === 'race' || M.ph === 'fight') && !F.dead && !F.paused && this.toZone(F.T) < 0; },
  track(F, t, dt) {                            // is this car losing points right now? Every browser works it out, the host takes the points
    if (Pit.on) { F.losing = false; return; }
    if (Race.on) { F.losing = false; Race.track(F, dt, t); if (Race.done(F) && F.local) F.fx.safe = t + .5; return; }
    if (F.dead) { F.wasDead = true; F.losing = false; return; } if (F.wasDead) { F.wasDead = false; F.graceTo = t + B$.spawnGrace; }
    if (this.inZone(F)) F.graceTo = t + B$.outGrace; F.losing = !F.paused && this.toZone(F.T) >= 0 && (M.ph === 'fight' || (M.ph === 'race' && !!M.r[F.id])) && t > (F.graceTo || 0);
  },
  arrived(id, n) {                             // runs in every browser
    const F = this.byId(id); if (!F) return; Hud.t = 0; Fx.ring(F.T.x, F.T.y, F.T.z, 16, '#ff9a3e', .7); if (F.local && n < LATE) nitro(F, .25);
    if (F === Me) { if (game.mode !== 'play') return; if (n < LATE && !Race.on) gain(this.prize(n)); Sound.chime(n === 1 ? 5 : 3); } 
  },
  changed(was) {                               // runs in every browser when the match moves on
    if (M.ph === 'lobby') { if (game.mode !== 'title') Lobby.garage(); return; } if (game.mode === 'title') return; Hud.t = 0; const playing = game.mode === 'play', w = this.table()[0], lead = w && this.points(w.id) > 0 ? `${w === Me ? 'You lead' : w.name + ' leads'} with ${this.points(w.id)} points` : '';
    if (M.ph === 'start') { this.clear(); Guns.wipe(); for (const F of [...this.bots.values(), Me]) if (F.local && F.live) { F.wait = false; F.wasDead = false; F.graceTo = 0; F.fell = null; this.revive(F); } if (playing) toast(Race.on ? `${R$.laps} laps. Guns are live` : Pit.on ? 'Most wrecks wins. Guns are live' : 'Get ready to race'); }
    if (M.ph === 'race' && Race.on) { if (playing) toast('Go!', 1); Sound.chime(5); return; }
    if (M.ph === 'race') { Pick.waves(M.f); if (playing) { if (was === 'start') toast('Go!', 1); else toast(`Zone ${M.i + 1} is marked`); }; Sound.chime(was === 'start' ? 5 : 4); }
    if (M.ph === 'fight') { if (Pit.on) { if (playing) toast('Go!', 1); Sound.chime(5); } else Sound.chime(2); }
    if (M.ph === 'end') { if (BigMap.open) BigMap.show(false); Sound.chime(M.w === Me.id ? 5 : 3); }
  },
  clear() { this.missiles.length = this.drums.length = this.clouds.length = this.patches.length = 0; for (const o of this.bits || []) scene.remove(o); this.bits = []; },
  // --- ramming. The car that drives into the other one deals the damage and takes none; in a head-on crash both get hurt.
  // A car on a hook is the one that gets hurt, never the car that pulled it in.
  crash(F, p, a, b, vn, w) {                   // a, b: how fast F and p were closing in; w: weight of p compared with F
    const t = now(), reel = (P, Q) => P.pull && P.pull.by === Q.id && P.pull.to > t, hit = (P, Q, share, w) => {   // Q hits P
      if (share < .35 || vn <= B$.ramFrom || on(Q, 'guard')) return; const d = Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage) * Math.min(1, share * 1.25) * Q.V.ram * (Q.bot >= 0 ? B$.botRam : 1); if (d < 1) return;
      if (P.local) this.rammed(P, Q, d); else if (Q.local) { const m = Q.rams ??= {}; if (!(m[P.id] > t)) { m[P.id] = t + .8; Net.cast('r', [P.id, Q.id, Math.round(d)]); } }
    };
    if (reel(p, F)) { p.pull.to = Math.min(p.pull.to, t + 1); hit(p, F, 1, 1); } else if (reel(F, p)) { F.pull.to = Math.min(F.pull.to, t + 1); hit(F, p, 1, 1); } else { const n = a + b || 1; hit(p, F, a / n, 1 / w); hit(F, p, b / n, w); }
  },
  shoved(P, Q, nx, nz) {                       // a shoulder shove: a fixed hit that throws the car away and spins it
    const t = now(), C = CONFIG.moves.shove, r = Math.sqrt(Q.V.weight / P.V.weight), k = C.push * Math.min(1.5, r) * (on(P, 'guard') ? C.through : 1); if (P.dead || on(P, 'safe')) return; (P.ramBy ??= {})[Q.id] = t + .8; P.T.vx += nx * k; P.T.vz += nz * k; P.T.yawRate += (Math.random() < .5 ? -1 : 1) * C.spin * Math.min(1.3, r); if (P.me) { cam.shake = Math.max(cam.shake, .5); Sound.crash(1.8, null, 1); } this.hurt(P, C.damage * Q.V.ram * (Q.bot >= 0 ? B$.botRam : 1), Q.id, 'ram');
  },
  rammed(P, Q, d) { const m = P.ramBy ??= {}, t = now(); if (m[Q.id] > t || P.dead) return; m[Q.id] = t + .8; if (Q.mind) { Q.mind.charge = 0; Q.mind.rest = t + 4 + Math.random() * 5; } this.hurt(P, d, Q.id, 'ram'); },
  // --- damage. Only ever applied by the browser that owns the car ---
  hurt(F, dmg, by, k) {
    if (!F.local || F.dead || F.paused || !F.live || on(F, 'safe') || M.ph === 'end' || this.held()) return; if (on(F, 'guard')) dmg *= CONFIG.moves.shove.through; let took = 0; if (on(F, 'shield')) { took = Math.min(F.sh, dmg); F.sh -= took; if (F.sh < .5) { F.sh = 0; F.fx.shield = 0; } }
    F.hp -= dmg - took; if (by) { F.lastBy = by; F.lastAt = now(); } else if (now() - (F.lastAt ?? -99) > 12) F.lastBy = ''; const e = [F.id, by || '', k, Math.round(dmg), took > dmg / 2 ? 1 : 0]; Net.cast('h', e); this.onHit(...e); if (F.hp <= 0) this.wreck(F, by || F.lastBy || '');
  },
  onHit(v, by, k, dmg, shield) {
    const V = this.byId(v), A = this.byId(by); if (!V) return; if (by === Me.id && v !== Me.id && dmg && game.mode === 'play') Mark.hit(V, dmg, false, shield); if (v === Me.id) { Hud.hit = k === 'gun' ? Math.max(Hud.hit, .45) : 1; if (k === 'gun') cam.shake = Math.max(cam.shake, .1); else if (k !== 'ram') cam.shake = Math.max(cam.shake, .4); }
    if (by === Me.id && v !== Me.id && game.mode === 'play' && k !== 'ram' && k !== 'gun') Stunts.add(k === 'dodge' ? '' : `Hit ${V.name}`, 20 + dmg * 2, .5); if (by === Me.id && v !== Me.id && k === 'ram' && dmg && game.mode === 'play') Stunts.add(`Rammed ${V.name}, ${dmg} damage`, 10 + dmg * 2, .3); if (A && A.local && k !== 'dodge') nitro(A, k === 'gun' || k === 'rocket' ? dmg * .003 : k === 'ram' ? .12 : .2);
  },
  dodged(F) { nitro(F, .35); if (F.me) { Stunts.add('Dodged', 80, 1); tip('Dodged'); {} } },
  wreck(F, by) { F.hp = 0; F.dead = true; F.deadAt = now(); F.wake = now() + B$.respawnSeconds; F.slots = [0]; F.sh = 0; F.fx = { ...VOID }; F.fell = [F.T.x, F.T.z]; Net.cast('k', [F.id, by]); this.onWreck(F.id, by); },
  onWreck(v, by) {                             // runs in every browser; the host gives the points
    const V = this.byId(v), A = by && by !== v && this.byId(by); if (!V) return; const Z = o => this.toZone(o.T) < 0, pay = !A || M.ph === 'end' || M.ph === 'start' ? 0 : Race.on || Z(V) || Z(A) ? B$.killZone : B$.killRoad, prize = pay && v === M.h ? this.bounty() : 0; V.dead = true;
    if (this.isHost() && M.ph !== 'end') { if (pay) { if (!Race.on && !Pit.on) this.add(A, pay + prize); M.k[A.id] = this.kills(A.id) + 1; M.q[A.id] = (M.q[A.id] || 0) + 1; } M.q[v] = 0; if (M.ph !== 'start') M.x[v] = (M.x[v] || 0) + 1; this.hunt(); this.tell(); }
    if (Pit.on) Pit.cheer = 1; Fx.boom(V.T.x, V.T.y, V.T.z, 7); if (Math.hypot(V.T.x - truck.x, V.T.z - truck.z) < 200) for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 4 + Math.random() * 9; Smash.piece(V.T.x, V.T.y + 1, V.T.z, Math.sin(a) * v + V.T.vx * .3, 5 + Math.random() * 8, Math.cos(a) * v + V.T.vz * .3, i < 4 ? .95 : .6, i < 4 ? '#343034' : [PAINTS[V.paint], '#3a302c', RUSTED, IRON][i % 4]); } const nm = F => F === Me ? 'You' : F.name; if (A === Me || V === Me) notice(A ? `${nm(A)} wrecked ${V === Me ? 'you' : V.name}` : `${nm(V)} ${V === Me ? 'are' : 'is'} wrecked`, V === Me ? '#d8412f' : PAINTS[(A || V).paint]);
    if (A === Me && game.mode === 'play') { Mark.hit(V, 0, true); Stunts.add('', 150, 1); if (pay && !Race.on && !Pit.on) gain(pay + prize); Sound.chime(prize ? 5 : 3); }  if (A && A.local) nitro(A, .4);
    if (V.rig) V.rig.root.visible = false; if (V === Me) { Me.killer = A ? A.id : ''; this.watching = ''; truck.vx = truck.vz = truck.speed = truck.vF = 0; if (BigMap.open) BigMap.show(false); } Hud.t = 0;
  },
  fling(F, dx, dz, v, up) { const T = F.T; T.vx += dx * v; T.vz += dz * v; T.vy = Math.max(T.vy || 0, up); T.fly = Math.max(T.fly, T.y) + .2; T.grounded = false; if (F.me) cam.shake = Math.max(cam.shake, .35); },
  blast(x, z, R, dmg, by, skip, y = groundAt(x, z)) {   // everything breaks, cars in range fly
    Fx.boom(x, y, z, R); const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = loaded.get(ckey(cx + i, cz + j)); if (c) for (const s of [...c.solids]) { const d = Math.hypot(s.x - x, s.z - z); if (s.it && d < R * .75 + Math.min(s.r, 3) && s.t < 12) Smash.burst(s, (s.x - x) / (d || 1), (s.z - z) / (d || 1), 14); } }
    if (!dmg) return;
    for (const F of this.locals()) { if (F.id === by || F.id === skip) continue; const dx = F.T.x - x, dz = F.T.z - z, d = Math.hypot(dx, dz) || .1; if (d > R + 1) continue; if (!on(F, 'safe')) this.fling(F, dx / d, dz / d, 9 * (1 - d / R * .5), 6); this.hurt(F, dmg * (1 - .5 * clamp(d / R, 0, 1)), by, 'blast'); }
  },
  // --- using a power ---
  aim(F, dir, range, wide) { let best = null, bd = 1e9; const T = F.T, h = F.me && Guns.seen ? F.aimYaw : T.yaw + (dir < 0 ? Math.PI : 0); for (const O of this.fighters()) { if (O === F || O.dead || O.paused || on(O, 'invis') || on(O, 'safe')) continue; const dx = O.T.x - T.x, dz = O.T.z - T.z, d = Math.hypot(dx, dz), a = Math.abs(wrapPi(Math.atan2(dx, dz) - h)); if (d > range || a > wide) continue; const s = d * (1 + a * 1.6); if (s < bd) { bd = s; best = O; } } return best; },

  use(F, dir) {
    if (Race.done(F) || on(F, 'safe')) return;
    const k = F.slots[F.sel], t = now(), T = F.T, no = s => { if (F.me) { tip(s); Sound.blip('square', 160, 110, .12, .12); } }; if (F.dead || M.ph === 'end' || this.held()) return; if (!k) return no('No shield on board'); if (on(F, 'jam')) return no('Lights out! Nothing works'); if (F.cool > t) return no('Still cooling down');
    F.slots[F.sel] = 0; F.cool = t + B$.cooldown; F.fx.invis = 0; this.cast(F, k, dir);
  },
  cast(F, k, dir) {                            // set a power off, here and in every other browser
    const T = F.T, O = k === MISSILE ? F.homeTo || this.aim(F, dir, B$.lockRange, 1.1) : k === HOOK ? this.aim(F, dir, B$.hookRange, .8) : null;
    const q = v => Math.round(v * 100) / 100, e = { k, f: F.id, e: ++this.eid % 1e6, x: q(T.x), z: q(T.z), y: q(T.y), w: q(wrapPi(T.yaw)), v: q(T.vF || 0), t: O ? O.id : '', d: dir, l: Math.random() < .35 ? 0 : 1 }; Net.cast('a', e); this.perform(e, F); if (F.me) Hud.t = 0;
  },
  perform(e, F) {
    const near = clamp(1 - Math.hypot(e.x - truck.x, e.z - truck.z) / 190, 0, 1), dx = Math.sin(e.w) * e.d, dz = Math.cos(e.w) * e.d, t = now();
    if (!e.r) { const line = POWERS[e.k].name; if (near > 0 && !F.me) { Fx.badge(F, e.k); F.line = line; F.lineTo = t + 2.6; F.shownTo = t + 1.5; } Sound.blip('triangle', 330, 880, .16, .16 * near); }
    const others = r => this.locals().filter(G => G !== F && Math.hypot(G.T.x - e.x, G.T.z - e.z) < r);
    if (e.k === GHOST) { if (F.local) F.fx.invis = t + B$.ghostSeconds; for (const m of this.missiles) if (m.to === F.id) m.to = ''; for (let i = 0; i < 12; i++) Dust.puff(e.x, e.y + 1, e.z, (Math.random() - .5) * 9, 3, (Math.random() - .5) * 9, 1.6, [.8, .76, .95]); }
    else if (e.k === PUSH) { Fx.ring(e.x, e.y, e.z, B$.pushTo, '#8fd0ff', .8); this.dome(e, '#8fd0ff', B$.pushRadius); Sound.blip('sine', 60, 320, .4, .5 * near); for (const G of others(B$.pushRadius)) { if (on(G, 'safe')) continue; const x = G.T.x - e.x, z = G.T.z - e.z, d = Math.hypot(x, z) || 1, air = .85, v = Math.min(46, (B$.pushTo - d) / air) * .62, n = G.T.vx * x / d + G.T.vz * z / d; this.fling(G, x / d, z / d, v - Math.min(n, 0), CONFIG.truck.gravity * air / 2); G.fx.slow = t + air + B$.pushSlow; this.hurt(G, 6, F.id, 'push'); } }
    else if (e.k === FIX) { if (F.local) { F.hp = Math.min(F.max, F.hp + F.max * B$.fixShare); F.fx.slow = F.fx.jam = F.fx.mush = 0; F.clean = t + 1; } for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; Dust.emit(e.x + Math.sin(a) * 2, e.y + .5, e.z + Math.cos(a) * 2, 0, 4 + Math.random() * 3, 0, { life: 1, size: .35, grow: .1, alpha: 1, gravity: 0, drag: .6, color: [.35, .9, .5] }); } }
    else if (e.k === MUSH) F.lay = t + B$.mushSeconds;
    else if (e.k === MISSILE) { const g = this.model('rocket'); this.missiles.push({ x: e.x + dx * 3, z: e.z + dz * 3, y: e.y + 1.4, yaw: e.w + (e.d < 0 ? Math.PI : 0), by: F.id, to: e.t, life: 5.5, v: Math.max(38, Math.abs(e.v) + 14), g }); Sound.play('launch', .75, e.x, e.z, { reach: 240, rate: .82 }); }
    else if (e.k === DRUM) { const s = e.d > 0 ? Math.max(0, e.v) + 24 : -3; this.drums.push({ id: F.id + ':' + e.e, by: F.id, x: e.x + dx * 3, y: e.y + 1.5, z: e.z + dz * 3, vx: Math.sin(e.w) * s, vz: Math.cos(e.w) * s, vy: e.d > 0 ? 9 : 2, age: 0, spin: 0, g: this.model('drum') }); }
    else if (e.k === HOOK) {
      const O = e.t && this.byId(e.t), end = () => O && !O.dead ? O.T : { x: e.x + dx * 45, y: e.y, z: e.z + dz * 45 }; Fx.add(new THREE.Mesh(G_LINE, flash('#3a3036')), .75, (m, k) => { const a = F.T, b = end(), q = Math.min(1, k * 5); m.position.set(a.x, a.y + 1.4, a.z); tmpP.set(b.x, b.y + 1, b.z); m.lookAt(tmpP); m.scale.set(1, 1, Math.max(.1, m.position.distanceTo(tmpP) * q)); }); Sound.blip('square', 240, 1200, .18, .14 * near);
      if (O && !on(O, 'shield')) O.pull = { by: F.id, to: t + 2 }; if (O && O.local && !O.dead && !on(O, 'safe')) { if (on(O, 'shield') && !e.r) { this.reflect(O, F, HOOK); return; } const x = F.T.x - O.T.x, z = F.T.z - O.T.z, d = Math.hypot(x, z) || 1; if (d < B$.hookRange * 1.5) { const v = Math.min(40, d / .8); O.T.vx *= .2; O.T.vz *= .2; this.fling(O, x / d, z / d, v, 7.5); this.hurt(O, 12, F.id, 'hook'); } }
    } else if (e.k === SHIELD) { if (F.local) { F.fx.shield = t + B$.shieldSeconds; F.sh = F.max * B$.shieldShare; if (F.me) store('shielded', load('shielded', 0) + 1); } Fx.ring(e.x, e.y, e.z, 6, '#7fd4ff', .5); Sound.blip('sine', 240, 720, .35, .35 * near); }
    else if (e.k === JAM) { Fx.ring(e.x, e.y, e.z, B$.jamRadius, '#ffe14a', .7); this.dome(e, '#ffe14a', B$.jamRadius); Sound.blip('sawtooth', 1400, 60, .5, .2 * near); for (const G of others(B$.jamRadius)) { if (on(G, 'safe') || on(G, 'shield')) continue; G.fx.jam = t + B$.jamSeconds; if (G.me) this.hurt(G, 0, F.id, 'jam'); } }
    else if (e.k === SUPER) { if (F.local) { F.fx.super = t + B$.superSeconds; F.T.boostAt = t; const T = F.T; T.vx += Math.sin(T.yaw) * 12; T.vz += Math.cos(T.yaw) * 12; } if (F.me) { cam.shake = .5; {} } Sound.blip('sawtooth', 70, 420, .9, .35 * near); }
    else if (e.k === CLOUD) this.clouds.push({ x: e.x + dx * (e.d > 0 ? 26 : 12), z: e.z + dz * (e.d > 0 ? 26 : 12), by: F.id, to: t + B$.cloudSeconds, c: 0 });
  },
  reflect(O, F, k) { const T = O.T, e = { k, f: O.id, e: ++this.eid % 1e6, x: T.x, z: T.z, y: T.y, w: wrapPi(Math.atan2(F.T.x - T.x, F.T.z - T.z)), v: 0, t: F.id, d: 1, l: 0, r: 1 }; Net.cast('a', e); this.perform(e, O); if (O.me) { Stunts.add('Sent it back', 80, 1); {} } },
  dome(e, c, R) { Fx.add(new THREE.Mesh(G_BALL, flash(c)), .5, (m, k) => { m.position.set(e.x, e.y, e.z); m.scale.setScalar(Math.max(.1, R * (1 - (1 - k) ** 2))); m.scale.y *= .5; m.material.opacity = .34 * (1 - k); }); },
  model(n) {
    const b = this.geo ||= {}, q = b[n] ||= (() => { const m = new Builder(), S = [Math.PI / 2, 0, 0]; if (n === 'rocket') { m.cyl(.3, .3, 1.7, 8, '#fff5e1', { r: S }).cyl(.02, .3, .7, 8, '#d8412f', { r: S, p: [0, 0, 1.2] }).box(1.3, .06, .5, '#d8412f', { p: [0, 0, -.7] }).box(.06, 1.3, .5, '#d8412f', { p: [0, 0, -.7] }); } else m.cyl(.62, .62, 1.5, 12, '#d8412f', {}).cyl(.65, .65, .16, 12, '#3a3036', { p: [0, .4, 0] }).cyl(.65, .65, .16, 12, '#3a3036', { p: [0, -.4, 0] }); return [m.build(), m.hull()]; })();
    const g = new THREE.Group(); g.add(new THREE.Mesh(q[0], propMat), new THREE.Mesh(q[1], inkMat)); g.children[0].castShadow = true; g.scale.setScalar(n === 'rocket' ? 1.35 : 1.15); scene.add(g); (this.bits ||= []).push(g); return g;
  },
  gone(o) { scene.remove(o.g); this.bits = this.bits.filter(g => g !== o.g); },
  // --- everything in flight ---
  update(dt) {
    const t = now(); if (this.isHost()) this.run(dt); else M.t -= dt;
    for (const b of this.bots.values()) if (b.local && this.isHost() && !this.held()) { Bot.step(b, dt); if (!b.dead) Guns.bot(b, dt); }
    Guns.update(dt);
    const flying = this.missiles; this.missiles = [];   // one that is sent back joins the new list
    const still = flying.filter(m => {
      if (m.sky) return Race.fall(m, dt);
      const O = m.to && this.byId(m.to); if (O && (O.dead || on(O, 'invis') || on(O, 'safe'))) m.to = ''; m.life -= dt; m.v = Math.min(m.v + 45 * dt, B$.missileSpeed); let d = 1e9;
      if (O && m.to) { const dx = O.T.x - m.x, dz = O.T.z - m.z; d = Math.hypot(dx, dz); m.yaw += clamp(wrapPi(Math.atan2(dx, dz) - m.yaw), -B$.missileTurn * dt, B$.missileTurn * dt); m.y += (O.T.y + 1.2 - m.y) * damp(d < 25 ? 7 : 2, dt); m.d = d; }
      m.x += Math.sin(m.yaw) * m.v * dt; m.z += Math.cos(m.yaw) * m.v * dt; m.y = Math.max(m.y, groundAt(m.x, m.z) + .9); m.g.position.set(m.x, m.y, m.z); m.g.rotation.y = m.yaw; if (Math.random() < dt * 45) Dust.puff(m.x, m.y, m.z, 0, .5, 0, .75, [.75, .7, .68]);
      if (d < 3.4) {
        if (O.local) { const T = O.T; if (T.boosting && (on(O, 'super') || t - (T.boostAt ?? -9) < B$.dodgeWindow)) { m.to = ''; m.skip = O.id; m.life = Math.min(m.life, .3); m.v = B$.missileSpeed; this.dodged(O); return true; } if (on(O, 'shield')) { this.gone(m); const F = this.byId(m.by); Fx.ring(m.x, m.y, m.z, 5, '#6fe3e6', .4); if (F) this.reflect(O, F, MISSILE); return false; } }
        this.gone(m); this.blast(O.T.x, O.T.z, B$.missileRadius, B$.missileDamage, m.by, '', O.T.y); return false;
      }
      if (m.life <= 0 || Pit.column(m.x, m.y, m.z)) { this.gone(m); this.blast(m.x, m.z, B$.missileRadius, B$.missileDamage, m.by, m.skip, m.y); return false; } return true;
    });
    this.missiles.unshift(...still);
    for (const q of [...this.drums]) {
      q.age += dt; const g = groundAt(q.x, q.z) + .75; q.vy -= 19 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < g) { q.y = g; q.vy = Math.abs(q.vy) * .3; const k = Math.exp(-7 * dt - .12); q.vx *= k; q.vz *= k; } q.g.position.set(q.x, q.y, q.z); q.g.rotation.set(q.age * 2 * Math.min(1, Math.hypot(q.vx, q.vz) / 4), 0, 0); q.g.scale.setScalar(1.15 + (Math.sin(t * 9) > .6 ? .1 : 0));
      if (q.age > B$.drumSeconds) { this.popDrum(q.id); continue; } if (q.age < .6) continue; for (const F of this.locals()) if ((F.id !== q.by || q.age > 2) && !on(F, 'safe') && Math.hypot(F.T.x - q.x, F.T.z - q.z) < 3.6 && Math.abs(F.T.y - q.y) < 4) { Net.cast('b', q.id); this.popDrum(q.id, F.id === q.by); break; }
    }
    // mushy sand
    for (const F of this.fighters()) if (F.lay > t && !F.dead) { const p = F.lastPatch, T = F.T; if (!p || t - p.at > 1 || Math.hypot(p.x - T.x, p.z - T.z) > B$.mushRadius * .8) { F.lastPatch = { x: T.x, z: T.z, at: t, to: t + B$.mushSeconds, by: F.id }; this.patches.push(F.lastPatch); if (this.patches.length > this.patchG.length) this.patches.shift(); } }
    this.patches = this.patches.filter(p => p.to > t); this.patchG.forEach((m, i) => { const p = this.patches[i]; m.visible = !!p; if (!p) { m.p = null; return; } if (m.p !== p) { m.p = p; m.geometry.shape(p.x, p.z, .16); m.position.set(p.x, 0, p.z); } m.material.opacity = .78 * smooth(0, 1, p.to - t); if (Math.random() < dt * 1.5) Dust.puff(p.x + (Math.random() - .5) * 6, groundAt(p.x, p.z) + .1, p.z + (Math.random() - .5) * 6, 0, 1.4, 0, .5, [.4, .26, .16]); });
    // clouds
    this.clouds = this.clouds.filter(c => c.to > t); for (const c of this.clouds) { if (Math.hypot(c.x - truck.x, c.z - truck.z) > 260) continue; c.c += dt * 60; const y = groundAt(c.x, c.z); for (; c.c > 1; c.c--) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * B$.cloudRadius; Dust.emit(c.x + Math.sin(a) * r, y + 1 + Math.random() * 5, c.z + Math.cos(a) * r, Math.cos(a) * 3, .5, -Math.sin(a) * 3, { life: 1.6, size: 6, grow: 4, alpha: .75, gravity: 0, drag: .4, color: [.86, .68, .45] }); } }
    for (const F of this.fighters()) {
      const T = F.T; F.inMush = !F.dead && !(F.clean > t) && this.patches.some(p => p.by !== F.id && Math.abs(p.x - T.x) < B$.mushRadius && Math.hypot(p.x - T.x, p.z - T.z) < B$.mushRadius); F.blind = this.clouds.some(c => c.by !== F.id && Math.hypot(c.x - T.x, c.z - T.z) < B$.cloudRadius + 1);
      this.track(F, t, dt);
      this.dress(F, dt);
    }
    if (Me.dead && (Me.wait ? Lobby.soon() : t > Me.wake) && M.ph !== 'end') { if (Me.wait) this.enter(); else this.revive(Me); } for (const b of this.bots.values()) if (b.local && b.dead && t > b.wake && M.ph !== 'end') this.revive(b);
    if (Me.dead) this.watch(); Pick.update(dt); Fx.update(dt); this.scenery(); Hud.update(dt);
  },
  popDrum(id, own) { const i = this.drums.findIndex(q => q.id === id); if (i < 0) return; const q = this.drums[i]; this.drums.splice(i, 1); this.gone(q); this.blast(q.x, q.z, B$.missileRadius, B$.drumDamage, own ? '' : q.by, '', q.y - .7); },
  // --- while you wait to come back you ride along with another car. Click, or A and D, for the next one ---
  seats() { return this.fighters().filter(F => F !== Me && !F.dead && !F.paused && !on(F, 'invis')).sort((a, b) => a.id < b.id ? -1 : 1); },
  follow(step, id) {
    if (!Me.dead || now() - Me.deadAt < 1.2) return; const L = this.seats(); if (!L.length) { this.watching = ''; return; } let i = id ? L.findIndex(F => F.id === id) : L.findIndex(F => F.id === this.watching); if (id && i < 0) return; if (!id) i = (Math.max(i, 0) + step + L.length) % L.length;
    if (L[i].id === this.watching) return; const T = L[i].T; this.watching = L[i].id; Hud.t = 0; truck.x = T.x; truck.y = T.y; truck.z = T.z; truck.yaw = cam.yaw = T.yaw; cam.init = false; updateChunks(true);
  },
  watch() {
    if (now() - Me.deadAt < 1.8) return; let S = this.watching && this.byId(this.watching);
    if (!S || S.dead || !S.live) { const L = this.seats(), d = F => Math.hypot(F.T.x - truck.x, F.T.z - truck.z), K = L.find(F => F.id === Me.killer) || L.sort((a, b) => d(a) - d(b))[0]; if (!K) { this.watching = ''; return; } this.follow(0, K.id); S = this.byId(this.watching); if (!S) return; }
    for (const k of ['x', 'y', 'z', 'yaw', 'vx', 'vz', 'vF', 'speed']) truck[k] = S.T[k]; truck.slip = 0; truck.boosting = false;
  },
  dress(F, dt) {                               // shield bubble, sparks, see-through body
    const T = F.T, t = now(), sh = on(F, 'shield'); if (F.local && on(F, 'safe') && F.fx.safe - t < .2 && t < F.mercy && this.fighters().some(o => o !== F && !o.dead && !on(o, 'safe') && Math.hypot(o.T.x - T.x, o.T.z - T.z) < o.V.wb + F.V.wb + 2)) F.fx.safe = t + .2; if (sh && !F.bubble) { F.bubble = new THREE.Mesh(G_BALL, flash('#5fc0ff', { opacity: .3 })); scene.add(F.bubble); } if (F.bubble) { F.bubble.visible = sh && !F.dead; F.bubble.position.set(T.x, T.y + 1.1, T.z); F.bubble.scale.setScalar(2.2 + F.V.wb * .75 + Math.sin(t * 8) * .08); F.bubble.material.opacity = .16 + .26 * clamp(F.sh / (F.max * B$.shieldShare), 0, 1); } if (F.shWas && !sh && !F.dead) { Fx.ring(T.x, T.y, T.z, 5, '#7fd4ff', .35); Sound.blip('sine', 700, 200, .2, .25 * clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 90, 0, 1)); } F.shWas = sh;
    if (F.dead) return; if (on(F, 'jam') && Math.random() < dt * 40) Dust.emit(T.x + (Math.random() - .5) * 3, T.y + 1 + Math.random() * 1.5, T.z + (Math.random() - .5) * 3, 0, 3, 0, { life: .35, size: .3, grow: 0, alpha: 1, gravity: 0, drag: 0, color: [1, .9, .3] }); if ((on(F, 'slow') || F.inMush) && Math.random() < dt * 25) Dust.puff(T.x, T.y + .3, T.z, (Math.random() - .5) * 4, 1, (Math.random() - .5) * 4, 1, F.inMush ? [.42, .28, .17] : DUST);
    if (T.boosting && F.V) { const s2 = on(F, 'super'), z = -(F.V.wb + 1.1); for (let i = Math.random() < dt * (s2 ? 150 : 70) ? 2 : 0; i > 0; i--) for (const k of [.45, -.45]) { const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); Dust.emit(T.x + sn * z + cs * k, T.y + .75, T.z + cs * z - sn * k, T.vx * .6 - sn * 9, .4, T.vz * .6 - cs * 9, { life: s2 ? .34 : .2, size: s2 ? .95 : .6, grow: -.6, alpha: 1, gravity: 0, drag: 1, color: s2 ? (i % 2 ? [.95, .35, .75] : [.55, .85, 1]) : (i % 2 ? [1, .55, .15] : [1, .85, .4]) }); } }
    batter(F, dt);
    { const R = F.me ? rig : F.rig, left = F.fx.safe - t, g = F.me && on(F, 'invis') || !F.me && game.mode === 'play' && Math.hypot(T.x - camera.position.x, T.z - camera.position.z) < F.V.wb + 4.5 || left > 0 && M.ph !== 'start' && !(F.local && left < .9 && left * 8 % 1 < .5); if (R && g !== !!R.faded) { R.faded = g; R.root.traverse(o => { if (!o.isMesh) return; if (g) { o.solid = o.material; o.material = this.ghost; o.castShadow = false; } else if (o.solid) { o.material = o.solid; o.castShadow = o.name !== 'ink'; } }); } }
  },
  scenery() {
    LapArt.rail.visible = Race.on || game.mode === 'title';
    const H = M.h && this.byId(M.h), gold = !!H && !H.dead && !on(H, 'invis') && M.ph !== 'end' && game.mode === 'play'; this.gold.visible = gold; if (gold) { this.gold.position.set(H.T.x, H.T.y + .5, H.T.z); this.gold.scale.setScalar(2.6 + H.V.wb * .7 + Math.sin(now() * 5) * .15); this.gold.scale.y = 5; }
    const show = !!M.f && M.ph !== 'end' && game.mode === 'play'; this.wall.visible = this.poles.visible = show; this.beam.visible = show && this.toZone(truck) > 0; if (!show) return; const [x, z] = M.f, R = B$.zoneRadius, key = M.f.join();
    if (this.wallKey !== key) { this.wallKey = key; const a = this.wall.geometry.attributes.position, n = this.wallN; for (let i = 0; i <= n; i++) { const w = i / n * TAU, px = x + Math.sin(w) * R, pz = z + Math.cos(w) * R, y = groundAt(px, pz); a.setXYZ(i * 2, px, y - .4, pz); a.setXYZ(i * 2 + 1, px, y + 8, pz); } a.needsUpdate = true; this.poles.children.forEach((p, i) => { const w = i / 18 * TAU, px = x + Math.sin(w) * R, pz = z + Math.cos(w) * R; p.position.set(px, groundAt(px, pz), pz); p.rotation.y = w; }); }
    { const d = Math.hypot(x - truck.x, z - truck.z), k = Math.min(1, 520 / (d || 1)); this.beam.position.set(truck.x + (x - truck.x) * k, 190, truck.z + (z - truck.z) * k); }   // far zones: shown closer, in the same direction
    this.beam.material.opacity = .34 + .1 * Math.sin(now() * 4); this.wall.material.uniforms.c.value.set(Me.losing ? '#ff2e1e' : '#ff7a2e');
  },
  // --- messages ---
  pack(F) { let b = 0; EFFECTS.forEach((k, i) => { if (on(F, k)) b |= 1 << i; }); if (F.dead) b |= 1024; return [Math.round(Math.max(0, F.hp) / B$.health[F.kind] * 100), b, F.slots[0], F.prog === null || F.prog === undefined ? -9999 : Math.round(F.prog), Math.round(wrapPi(F.aimYaw || 0) * 100), (F.gun || 0) | (F.firing ? 2 : 0) | (F.lock[0] ? 4 : 0) | Math.min(127, Math.round(F.aimD || 60)) << 3, Math.round(clamp((F.sh || 0) / (F.max * B$.shieldShare), 0, 1) * 100)]; },
  unpack(p, hp, bits, s, far, aim, gun, sh) {
    far = num(far, -9999, 1e5); if (far !== null) p.prog = far === -9999 ? null : far;
    aim = num(aim, -700, 700); gun = num(gun, 0, 1023); if (aim !== null && gun !== null) { gun |= 0; p.aimYaw = aim / 100; p.gun = gun & 1; p.firing = !!(gun & 2); p.lock = [gun & 4 ? 1 : 0, 0]; p.aimD = gun >> 3; }
    hp = num(hp, 0, 400); bits = num(bits, 0, 2047); s = num(s, 0, 11); sh = num(sh, 0, 100); if (hp === null || bits === null || s === null) return; const t = now(); p.max = Math.max(B$.health[p.kind], hp / 100 * B$.health[p.kind]); p.hp = hp / 100 * B$.health[p.kind]; EFFECTS.forEach((k, i) => { p.fx[k] = bits >> i & 1 ? t + .6 : 0; }); p.dead = !!(bits & 1024); p.slots = [s | 0]; p.sh = (sh || 0) / 100 * p.max * B$.shieldShare;
  },
  onBots(p, L, time, direct) { if (p.id !== this.host || this.isHost() || !Array.isArray(L)) return; for (const d of L.slice(0, DRIVERS.length)) { if (!Array.isArray(d) || !DRIVERS[d[0]]) continue; const b = this.bot(d[0]); b.local = false; b.alive = performance.now(); Net.onState(b, [time, ...d.slice(1)], direct); } },
  onEvent(p, kind, d) {
    const speaks = id => id === p.id || (isBot(id) && p.id === this.host);
    if (kind === 'm') { this.onMatch(p, d); return; } if (kind === 'f') { Guns.onHit(p, d); return; } if (kind === 'q') { Guns.onShot(p, d); return; } if (kind === 'c') { Hazard.onStick(p, d); return; } if (kind === 'o') { Hazard.onPour(p, d); return; } if (kind === 'u') { Hazard.onShake(p, d); return; }
    if (kind === 'v') { if (!Array.isArray(d)) return; const P = this.byId(d[0]), Q = this.byId(d[1]), x = num(d[2], -1, 1), z = num(d[3], -1, 1); if (P && P.local && Q && !Q.local && Q.V?.move === 'shove' && x !== null && z !== null && (Q === p || isBot(d[1]) && p.id === this.host) && Math.hypot(P.T.x - Q.T.x, P.T.z - Q.T.z) < 25) this.shoved(P, Q, x, z); return; }
    if (kind === 'r') { if (!Array.isArray(d)) return; const P = this.byId(d[0]), Q = this.byId(d[1]), n = num(d[2], 0, B$.ramMax * 3); if (P && P.local && Q && n && (Q === p || (isBot(d[1]) && !Q.local)) && Math.hypot(P.T.x - Q.T.x, P.T.z - Q.T.z) < 25) this.rammed(P, Q, n); return; } if (kind === 'g') { if (Array.isArray(d) && Number.isInteger(d[0]) && SPOTS[d[0]] && Number.isInteger(d[1])) Pick.take(d[0], d[1]); return; } if (kind === 'b') { if (typeof d === 'string') this.popDrum(d); return; } if (kind === 'z') { const F = typeof d === 'string' && speaks(d) && this.byId(d); if (F && !F.local && Race.on && game.mode === 'play' && this.missiles.length < 60) Race.strike(F); return; }
    if (kind === 'a') { if (!d || !speaks(d.f) || !POWERS[d.k]) return; const F = this.byId(d.f), R = HALF * 2, e = { k: d.k, f: d.f, e: num(d.e, 0, 1e6), x: num(d.x, -R, R), y: num(d.y, -50, 200), z: num(d.z, -R, R), w: num(d.w, -7, 7), v: num(d.v, -90, 90), d: d.d === -1 ? -1 : 1, l: d.l ? 1 : 0, r: d.r ? 1 : 0, t: typeof d.t === 'string' ? d.t.slice(0, 16) : '' }; if (F && !Object.values(e).includes(null) && game.mode === 'play') this.perform(e, F); return; }
    if (!Array.isArray(d) || !speaks(d[0])) return; const by = typeof d[1] === 'string' ? d[1] : ''; if (kind === 'k') this.onWreck(d[0], by); else if (kind === 'h') this.onHit(d[0], by, typeof d[2] === 'string' ? d[2] : '', num(d[3], 0, 400) ?? 0, !!d[4]);
  },
  onMatch(p, d) {
    if (!d || typeof d !== 'object' || (this.isHost() && (Me.live || d.ph === 'lobby') && (Net.born < p.born || (Net.born === p.born && Net.id < p.id))) || (d.ph === 'lobby' && M.ph !== 'lobby' && Me.live && p.id !== this.host)) return; if (Array.isArray(d.o)) Lobby.rules(d.o);
    const pt = v => Array.isArray(v) && num(v[0], -HALF, HALF) !== null && num(v[1], -HALF, HALF) !== null ? [v[0], v[1]] : null, ids = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 30) : [], nums = (v, m) => { const o = {}; if (v && typeof v === 'object') for (const k of Object.keys(v).slice(0, 40)) if (/^\w{1,20}$/.test(k)) o[k] = num(v[k], 0, m) ?? 0; return o; };
    const t = num(d.t, -60, 600), f = pt(d.f), sp = pt(d.d), yw = sp && num(d.d[2], -7, 7); if (!['lobby', 'start', 'race', 'fight', 'end'].includes(d.ph) || t === null || (!f && d.ph !== 'lobby' && d.g === 'zone')) return;
    const n = num(d.n, 0, 1e6) | 0, i = num(d.i, 0, 50) | 0, was = M.ph, old = M.r, known = performance.now() - this.heard < 5000, same = known && n === M.n && i === M.i, moved = was !== d.ph || n !== M.n || i !== M.i; this.heard = performance.now(); if (n !== M.n) this.past = []; if (f && (f.join() !== M.f?.join() || !this.past.length)) this.past.push(f); const hunted = typeof d.h === 'string' ? d.h : '', fresh1 = hunted !== M.h;
    Object.assign(M, { g: MODE(d.g), n, ph: d.ph, i, t: Math.abs(M.t - t) > .7 || moved ? t : M.t, f, d: sp && yw !== null ? [...sp, yw] : null, s: nums(d.s, 1e6), r: nums(d.r, 99), a: ids(d.a), w: typeof d.w === 'string' ? d.w : '', k: nums(d.k, 9999), q: nums(d.q, 9999), x: nums(d.x, 9999), h: hunted }); if (fresh1) this.hunted();
    if (same) for (const id in M.r) if (!old[id]) this.arrived(id, M.r[id]);
    const keep = Array.isArray(d.b) ? d.b : []; if (!this.isHost()) for (const b of [...this.bots.values()]) if (!keep.includes(b.bot)) this.dropBot(b); Race.prep(); if (moved) this.changed(was);
  },
  // --- maps ---
  chart(c, X, Y, k, big) {
    const s = big ? 1.5 : 1; if (Race.on) Race.chart(c, X, Y, k); if (Pit.on) Pit.chart(c, X, Y, k); if (!big) for (const p of SPOTS) if (p.down <= now()) { c.beginPath(); c.arc(X(p.x), Y(p.z), 3.2, 0, TAU); c.fillStyle = POWERS[lying(SPOTS.indexOf(p))].c; c.fill(); }
    if (Race.on || Pit.on) { const H = M.h && this.byId(M.h); if (H && !H.dead && !on(H, 'invis')) { ring(c, X(H.T.x), Y(H.T.z), '#ffc928', 20 * s); } return; } if (!M.f || M.ph === 'end') return; const zx = X(M.f[0]), zy = Y(M.f[1]), zr = B$.zoneRadius * k; c.beginPath(); c.arc(zx, zy, zr, 0, TAU); c.fillStyle = 'rgba(255,122,46,.3)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#d9480f'; c.stroke();
    const S = c.canvas.width, dot = (x, z, col, d) => { let px = X(x), py = Y(z); const m = Math.max(Math.abs(px - S / 2), Math.abs(py - S / 2)) / (S / 2 - 20); if (m > 1) { px = S / 2 + (px - S / 2) / m; py = S / 2 + (py - S / 2) / m; } ring(c, px, py, col, 17 * s); c.beginPath(); c.arc(px, py, 13 * s, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2c2430'; c.stroke(); c.save(); c.translate(px - 9 * s, py - 9 * s); c.scale(.75 * s, .75 * s); c.fillStyle = '#2c2430'; c.fill(new Path2D(d), 'evenodd'); c.restore(); };
    { const H = M.h && this.byId(M.h); if (H && !H.dead && !on(H, 'invis')) dot(H.T.x, H.T.z, '#ffc928', SKULL_D); }
    if (big || Math.max(Math.abs(zx - S / 2), Math.abs(zy - S / 2)) > S / 2) dot(M.f[0], M.f[1], '#ff9a3e', FLAG_D);
  },
};
const SKULL_D = 'M12 2a8 8 0 0 0-8 8c0 3 1.500 5 3.500 6v4h9v-4c2-1 3.500-3 3.500-6a8 8 0 0 0-8-8zM9 8.500a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zm6 0a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z';
const FLAG_D = 'M5 2h2.500v1h12l-3 4.500 3 4.500h-12v10H5z';

/* ---- hit boxes: every car has its own set, fitted to the model. Each box: [back, front, half width, bottom, top] in metres, x = 0 is the middle of the car.
   body = the car with its wheels, gun = the gun on the roof, which turns with the turret. rect = the outline for ramming. Aerial, rags and spike tips do not count.
   Scenery and walls still use the circles hull and rad ---- */
const BOX = {"Pickup": {"body": [[-2.76, 0.9, 1.08, 0.9, 1.26], [-2.58, 2.76, 1.02, 0.54, 1.44], [-2.1, -1.02, 1.2, -0.06, 1.2], [-1.98, 0.96, 0.9, 0.48, 1.68], [-1.5, 0.78, 0.84, 0.48, 2.04], [1.02, 2.1, 1.14, 0.12, 1.2], [1.26, 1.92, 1.2, -0.06, 0.96], [1.26, 2.28, 0.36, 0.48, 1.56]], "gun": [[-0.6, 1.74, 0.18, 0.54, 0.96], [-0.54, 0.48, 0.54, -0.06, 0.84], [0.24, 0.42, 0.48, -0.06, 1.2]], "ty": 1.965, "tz": 0.05, "rect": [-2.76, 2.76, 1.2], "top": 2.04}, "Rig": {"body": [[-4.68, -4.08, 1.14, 0.66, 1.26], [-4.2, 1.62, 1.08, 1.38, 3.18], [-4.2, 3.96, 0.78, 0.66, 2.1], [-4.02, -0.72, 0.42, 2.22, 3.3], [-3.42, -0.72, 1.32, 0.0, 1.38], [-0.66, -0.24, 1.14, 1.32, 4.5], [-0.36, 1.32, 1.32, 0.66, 2.04], [2.04, 3.42, 1.32, 0.0, 1.68], [3.72, 3.9, 0.78, 0.66, 2.94], [3.96, 4.38, 1.44, 0.3, 1.08]], "gun": [[-1.86, 2.28, 0.66, -0.06, 2.04], [-1.86, 3.3, 0.36, 0.96, 1.74], [-0.96, 1.32, 1.38, 0.66, 1.26]], "ty": 3.13, "tz": 0.5, "rect": [-4.68, 4.38, 1.44], "top": 4.5}, "Brute": {"body": [[-2.52, -0.6, 1.56, 0.24, 1.5], [-2.46, 2.34, 1.32, 1.5, 2.16], [-2.22, -0.96, 1.56, 0.0, 1.8], [-1.98, 2.46, 0.9, 1.2, 2.4], [-1.44, 0.6, 0.84, 2.34, 2.88], [0.6, 2.58, 1.56, 0.24, 1.5], [0.96, 2.22, 1.56, 0.0, 1.74], [1.44, 1.8, 1.56, -0.12, 1.86], [-1.2, 1.2, 0.9, 0.9, 1.3]], "gun": [[-1.08, 1.38, 0.42, 0.72, 1.68], [-0.72, 0.72, 0.42, 0.0, 1.92], [-0.54, 0.24, 0.72, 0.0, 1.2]], "ty": 2.85, "tz": -0.1, "rect": [-2.52, 2.58, 1.56], "top": 2.88}, "Camper": {"body": [[-2.4, 2.28, 0.72, 1.02, 1.5], [-2.22, 2.04, 1.02, 0.42, 2.04], [-1.92, 1.86, 0.9, 0.42, 2.28], [-1.92, 2.22, 1.08, 0.48, 1.02], [-1.86, -0.84, 1.14, -0.06, 0.9], [-1.68, 1.26, 0.78, 0.42, 2.76], [0.84, 1.86, 1.14, -0.06, 0.9], [2.22, 2.4, 0.78, 0.42, 0.78]], "gun": [[-0.72, 0.54, 0.66, 0.0, 1.14], [-0.72, 1.26, 0.6, 0.78, 1.02], [-0.24, -0.06, 0.18, 0.0, 1.26]], "ty": 2.25, "tz": 1.35, "rect": [-2.4, 2.4, 1.14], "top": 2.76}, "Bus": {"body": [[-4.26, -4.08, 0.72, 1.32, 1.8], [-4.08, 4.2, 0.96, 0.6, 1.86], [-3.84, 2.7, 1.2, 0.84, 2.76], [-3.78, 2.7, 1.08, 0.84, 3.6], [-3.12, -1.8, 1.32, 0.0, 1.2], [-3.12, 1.68, 1.26, 1.02, 2.4], [-1.5, -0.6, 0.72, 0.6, 4.08], [1.8, 3.12, 1.32, 0.0, 1.38], [3.96, 4.14, 0.72, 0.6, 2.52], [4.08, 4.44, 1.32, 0.42, 1.08]], "gun": [[-0.72, 0.48, 0.96, 0.6, 1.14], [-0.72, 0.78, 0.78, 0.0, 1.32], [-0.06, 0.84, 0.9, 1.14, 1.98]], "ty": 3.04, "tz": 1.75, "rect": [-4.26, 4.44, 1.32], "top": 4.08}, "Interceptor": {"body": [[-2.64, 0.6, 0.84, 0.6, 1.2], [-2.46, 2.34, 0.96, 0.42, 0.96], [-2.4, -1.92, 0.96, 0.42, 1.38], [-2.22, 2.22, 1.02, 0.3, 1.08], [-2.16, -1.32, 0.6, 0.3, 1.44], [-1.98, 2.64, 1.14, 0.42, 0.6], [-1.86, -1.02, 1.14, 0.0, 0.84], [-1.14, 0.3, 0.78, 0.36, 1.5], [-1.02, 0.36, 1.08, 0.3, 1.02], [0.78, 1.62, 0.36, 0.3, 1.56], [1.02, 1.86, 1.14, 0.0, 0.84]], "gun": [[-0.6, 0.6, 0.48, -0.06, 0.6], [-0.42, 0.36, 0.6, -0.06, 0.42], [0.06, 1.8, 0.42, 0.36, 0.6]], "ty": 1.495, "tz": -0.42, "rect": [-2.64, 2.64, 1.14], "top": 1.56}, "Scrapper": {"body": [[-2.64, 2.34, 0.96, 0.72, 1.14], [-2.46, 2.7, 0.96, 0.42, 1.02], [-2.22, 2.22, 0.9, 0.36, 1.26], [-2.16, -1.74, 0.96, 0.42, 1.92], [-1.92, -1.02, 1.14, 0.0, 1.2], [-1.92, 0.84, 1.08, 0.72, 1.44], [-1.44, 0.66, 0.78, 0.36, 1.8], [-1.14, 0.24, 0.66, 0.36, 2.1], [1.02, 1.92, 1.08, 0.0, 1.14]], "gun": [[-0.66, -0.24, 0.24, 0.06, 1.32], [-0.66, 1.02, 0.66, 0.54, 0.9], [-0.54, 0.6, 0.6, 0.0, 1.08]], "ty": 2.061, "tz": -0.1, "rect": [-2.64, 2.7, 1.14], "top": 2.1}, "Rally": {"body": [[-2.34, 1.98, 1.02, 0.72, 1.14], [-2.1, 2.16, 1.02, 0.48, 0.72], [-1.98, -1.5, 0.9, 0.54, 2.04], [-1.98, 2.28, 0.9, 0.36, 1.26], [-1.86, -0.84, 1.08, 0.12, 1.08], [-1.86, 0.6, 0.9, 0.48, 1.44], [-1.62, -1.08, 1.08, -0.06, 0.36], [-1.44, 0.42, 0.78, 0.36, 1.74], [0.84, 1.86, 1.08, 0.12, 1.08], [1.08, 1.62, 1.08, -0.06, 0.24]], "gun": [[-0.6, 1.8, 0.12, 0.54, 0.72], [-0.54, 0.54, 0.24, -0.06, 0.84], [-0.24, 0.24, 0.54, -0.06, 0.42]], "ty": 1.82, "tz": -0.45, "rect": [-2.34, 2.28, 1.08], "top": 2.04}, "Hotrod": {"body": [[-2.7, 1.2, 0.72, 0.48, 1.2], [-2.28, -1.02, 1.26, 0.0, 1.14], [-2.28, 2.34, 0.48, 0.42, 1.2], [-1.8, -1.5, 1.26, -0.06, 1.26], [-1.38, 0.48, 0.9, 0.48, 1.32], [-1.14, 0.18, 0.78, 0.48, 1.8], [0.84, 1.5, 0.3, 0.42, 1.62], [1.2, 2.16, 1.2, 0.0, 0.84], [1.92, 2.22, 0.42, 0.42, 1.74]], "gun": [[-1.02, 0.18, 0.66, 0.48, 1.14], [-0.54, 1.5, 0.24, 0.42, 0.96], [-0.48, 0.48, 0.48, 0.0, 0.48]], "ty": 1.775, "tz": -0.5, "rect": [-2.7, 2.34, 1.26], "top": 1.8}, "Hearse": {"body": [[-3.06, 2.82, 0.96, 0.48, 1.2], [-2.7, 3.06, 0.9, 0.36, 0.66], [-2.58, 0.9, 0.84, 0.36, 1.8], [-2.52, 0.6, 0.96, 0.48, 1.44], [-2.34, 1.02, 1.08, 0.54, 1.14], [-2.28, -1.26, 1.14, 0.0, 0.84], [-2.04, 0.18, 0.66, 0.36, 2.16], [1.26, 2.28, 1.14, 0.0, 1.26]], "gun": [[-0.96, 0.72, 0.36, 0.0, 1.08], [-0.96, 3.24, 0.12, 0.72, 0.96], [-0.24, 0.24, 0.6, 0.0, 0.6]], "ty": 1.79, "tz": 0.35, "rect": [-3.06, 3.06, 1.14], "top": 2.16}, "Buggy": {"body": [[-2.22, -1.98, 0.66, 0.84, 1.62], [-2.16, 0.84, 0.72, 0.78, 1.38], [-1.98, 1.38, 0.84, 0.48, 1.02], [-1.98, 2.16, 0.54, 0.6, 1.02], [-1.92, -0.78, 1.26, 0.12, 1.02], [-1.68, -1.02, 1.26, -0.06, 1.14], [-1.44, 0.66, 0.72, 0.78, 1.56], [-1.14, 0.54, 0.72, 0.96, 1.8], [-0.84, 0.36, 0.72, 1.5, 1.98], [0.84, 1.86, 1.2, 0.24, 0.6], [0.96, 1.74, 1.2, 0.0, 0.84]], "gun": [[-0.36, 0.42, 0.24, -0.06, 0.78], [-0.36, 1.2, 0.12, 0.48, 0.66], [-0.24, 0.18, 0.42, -0.06, 0.42]], "ty": 1.96, "tz": -0.2, "rect": [-2.22, 2.16, 1.26], "top": 1.98}}, FLY = 1;             // FLY: height above the ground at which shots level out. Every car has a body there
for (const k in BOX) Object.assign(VEH[k], { box: BOX[k], hw: BOX[k].rect[2], hl: (BOX[k].rect[1] - BOX[k].rect[0]) / 2, hm: (BOX[k].rect[1] + BOX[k].rect[0]) / 2 });
const gunTurn = O => wrapPi((O.gy ?? O.T.yaw) - O.T.yaw);
const boxM = new THREE.Matrix4(), boxE = new THREE.Euler(0, 0, 0, 'YXZ'), boxV = new V3();
function inCar(T, x, y, z) {                   // a point in the world, seen from the car: [left, up, forward]. Follows rolls and slopes like the model does
  const a = -(T.pitch || 0) + (T.flip || 0), b = (T.roll || 0) + (T.barrel || 0); x -= T.x; y -= T.y; z -= T.z;
  if (Math.abs(a) + Math.abs(b) < .01) { const s = Math.sin(T.yaw), c = Math.cos(T.yaw); return [x * c - z * s, y, x * s + z * c]; }
  const p = T.flip || T.barrel ? .95 : 0; boxV.set(x, y - p, z).applyMatrix4(boxM.makeRotationFromEuler(boxE.set(a, T.yaw, b)).transpose()); return [boxV.x, boxV.y + p, boxV.z];
}
function slab(B, a, b, r, flat) {              // where the line a to b enters the box (0 to 1), or 2 for a miss
  let lo = 0, hi = 1; for (let i = 0; i < 3; i++) { if (flat && i === 1) continue; const n = (i === 0 ? -B[2] : i === 1 ? B[3] : B[0]) - r, f = (i === 0 ? B[2] : i === 1 ? B[4] : B[1]) + r, d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < n || a[i] > f) return 2; continue; } let p = (n - a[i]) / d, q = (f - a[i]) / d; if (p > q) [p, q] = [q, p]; if (p > lo) lo = p; if (q < hi) hi = q; if (lo > hi) return 2; } return lo;
}
const spinGun = (H, w, p) => { const s = Math.sin(w), c = Math.cos(w), z = p[2] - H.tz; return [p[0] * c - z * s, p[1] - H.ty, p[0] * s + z * c]; };
function hitCar(O, A, B, r, flat) {            // a shot from A to B with half size r. flat: height does not matter (point blank)
  const T = O.T, reach = O.V.hl + 3 + r; if (Math.min(A[0], B[0]) > T.x + reach || Math.max(A[0], B[0]) < T.x - reach || Math.min(A[2], B[2]) > T.z + reach || Math.max(A[2], B[2]) < T.z - reach) return 2;
  const H = O.V.box, a = inCar(T, ...A), b = inCar(T, ...B); if (flat) return Math.abs(A[1] - T.y) > 6 ? 2 : slab([H.rect[0], H.rect[1], H.rect[2], 0, 1], a, b, r, true); let k = 2; for (const q of H.body) k = Math.min(k, slab(q, a, b, r)); if (k < 2 && k <= 0) return k;
  const w = gunTurn(O), c = spinGun(H, w, a), d = spinGun(H, w, b); for (const q of H.gun) k = Math.min(k, slab(q, c, d, r)); return k;
}
function farFrom(O, x, y, z) { const p = inCar(O.T, x, y, z); let m = 1e9; for (const q of O.V.box.body) m = Math.min(m, Math.hypot(Math.max(0, Math.abs(p[0]) - q[2]), Math.max(0, q[3] - p[1], p[1] - q[4]), Math.max(0, q[0] - p[2], p[2] - q[1]))); return m; }   // metres from a point to the car
function overCar(O, x, z) { const T = O.T, s = Math.sin(T.yaw), c = Math.cos(T.yaw), dx = x - T.x, dz = z - T.z, R = O.V.box.rect, l = dx * c - dz * s, f = dx * s + dz * c; return Math.hypot(Math.max(0, Math.abs(l) - R[2]), Math.max(0, R[0] - f, f - R[1])); }   // the same on the ground only
function touchCars(A, T, B, O) {               // two outlines on the ground: [] or [[nx, nz, depth]], the shortest way apart, from A to B
  const cx = O.x + Math.sin(O.yaw) * B.hm - T.x - Math.sin(T.yaw) * A.hm, cz = O.z + Math.cos(O.yaw) * B.hm - T.z - Math.cos(T.yaw) * A.hm; let deep = 1e9, nx = 0, nz = 0;
  for (const w of [T.yaw, T.yaw + Math.PI / 2, O.yaw, O.yaw + Math.PI / 2]) { const x = Math.sin(w), z = Math.cos(w), ext = (V, y) => V.hl * Math.abs(Math.sin(y) * x + Math.cos(y) * z) + V.hw * Math.abs(Math.cos(y) * x - Math.sin(y) * z), d = cx * x + cz * z, p = ext(A, T.yaw) + ext(B, O.yaw) - Math.abs(d); if (p <= 0) return []; if (p < deep) { deep = p; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; } }
  return [[nx, nz, deep]];
}

/* ---- contact between cars. Each browser works out its own side of the hit ---- */
function ram(F) {
  const T = F.T, C = F.V, mine = F.me; if (game.mode !== 'play' || !CONFIG.net.bump || F.dead) return;
  for (const p of Battle.fighters()) {
    if (p === F || p.dead || p.paused || on(p, 'safe') || on(F, 'safe')) { p.shave = 0; continue; } const O = p.T, ax = O.x - T.x, az = O.z - T.z; if (Math.abs(ax) > 12 || Math.abs(az) > 12 || Math.abs(O.y - T.y) > 2) { if (p.shave) p.shave = 0; continue; }
    const V = p.V, B = C.box.rect; let touch = false; for (const [ax2, az2, pen] of touchCars(C, T, V, O)) {
      touch = true; const o = clamp(ax * Math.sin(T.yaw) + az * Math.cos(T.yaw), B[0], B[1]) * .7, across = ax2 * Math.cos(T.yaw) - az2 * Math.sin(T.yaw); if (F.shv?.side && !F.shv.hit && across * F.shv.side > .5) { F.shv.hit = true; if (p.local) Battle.shoved(p, F, ax2, az2); else Net.cast('v', [p.id, F.id, Math.round(ax2 * 100) / 100, Math.round(az2 * 100) / 100]); if (mine) { cam.shake = Math.max(cam.shake, .4); Sound.crash(1.8, null, 1); } Guns.sparks((T.x + O.x) / 2, T.y + 1, (T.z + O.z) / 2, 14); }
      const nx = -ax2, nz = -az2, vn = -((T.vx - O.vx) * nx + (T.vz - O.vz) * nz); T.x += nx * pen * .16; T.z += nz * pen * .16; if (vn <= 0 || T.bumpCool > now()) continue; const reel = p.pull && p.pull.by === F.id && p.pull.to > now();
      const a = -(T.vx * nx + T.vz * nz), b = O.vx * nx + O.vz * nz, hitter = a > b || reel, k = (reel ? .35 : 1) * vn * CONFIG.net.bump * (hitter ? .6 : 1.15) * 2 * V.weight / (V.weight + C.weight); T.vx += nx * k; T.vz += nz * k;
      if (vn > 2.5) {
        T.bumpCool = now() + .35; T.heaveV = (T.heaveV || 0) + 1; T.yawRate += clamp((nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw)) * o * vn * .07, -2.4, 2.4); if (vn > 9 && !hitter) { T.vy = Math.max(T.vy, Math.min(vn * .32, 6)); T.fly += .15; }
        const near = mine ? 1 : clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (mine) { cam.shake = Math.max(cam.shake, clamp(vn * .03, .08, .6)); if (hitter) Stunts.bump(p, vn); } if (near && (mine || !p.me)) { Sound.crash(clamp(vn / 9, .3, 2), null, near); for (let i = 0; i < Math.min(14, vn); i++) Smash.piece(T.x - nx, T.y + .9, T.z - nz, nx * 3 + (Math.random() - .5) * 8, 2 + Math.random() * 4, nz * 3 + (Math.random() - .5) * 8, .2, PAINTS[Math.random() < .5 ? p.paint : F.paint]); }
        Battle.crash(F, p, Math.max(a, 0), Math.max(b, 0), vn, V.weight / C.weight); if (F.dead) return;
      }
    }
    if (mine) { const d = Math.hypot(ax, az), rel = Math.hypot(T.vx - O.vx, T.vz - O.vz); if (touch) p.shave = -1; else if (d < 4.8 && rel > 15 && p.shave !== -1) p.shave = 1; else if (d > 8) { if (p.shave === 1 && !(F.shaved > now())) { F.shaved = now() + 2; Stunts.add('Close shave', 45, .3); nitro(F, .1); } p.shave = 0; } }
  }
}

/* ---- computer drivers ---- */
const this_lap = b => Math.floor((b.prog ?? 0) / LAP.len);
const Bot = {
  step(b, dt) {
    if (b.dead) return; const n = Math.max(1, Math.ceil(dt * 60 - .01)), h = dt / n; this.think(b, dt); for (let i = 0; i < n; i++) { Move.before(b, h); this.move(b, h); Move.after(b, h); } b.T.score = 0;
  },
  lapGoal(b) {                                 // along the track: look ahead, cut the bends, take a shortcut now and then, go for power-ups and for whoever is right in front
    const T = b.T, m = b.mind, p = b.prog ?? 0, q = { ...lapNear(T.x, T.z) }, L = LAP.len, W0 = LAP.w, ahead = s => ((s - p) % L + L) % L; if (Race.done(b)) { m.cap = 14; return lapAt(p + 25, (b.bot - 3) * 4); }
    const v = T.speed, look = 18 + v * .75; for (const C of LAP.cuts) if (!m.via && !q.cut && ahead(C.from) > 40 && ahead(C.from) < 110 && m.asked !== C.name + this_lap(b)) { m.asked = C.name + this_lap(b); if (Math.random() < .3 + B$.botSkill * .15) m.via = C; }
    const C = q.cut || m.via; if (C) {         // on a shortcut, or on the way to one
      const k = lapCut(T.x, T.z), in_ = k.cut === C && k.dist < C.w + 7, a = in_ ? k.along : 0, l = 10 + v * .55; m.via = C; if (a > C.len - 14 || !in_ && ahead(C.from) > 130 && ahead(C.from) < L - 60) m.via = null;
      else { let cap = 40; for (let d = 6; d < 12 + v; d += 7) { const e = Math.abs(wrapPi(cutAt(C, a + d + 7)[2] - cutAt(C, a + d)[2])) / 7; if (e > .006) cap = Math.min(cap, Math.sqrt(R$.botGrip * b.V.grip / e + d * 12)); } m.cap = cap; if (!in_ && ahead(C.from) < 130) { m.cap = 34; return cutAt(C, 5); } let side = (b.bot % 3 - 1) * 2.5; for (const o of C.things || []) if (o[0] - a > 2 && o[0] - a < l + 18 && Math.abs(o[1] - side) < 3.4) { side = o[1] > 0 ? o[1] - 5.5 : o[1] + 5.5; break; } return cutAt(C, a + l, clamp(side, -C.w + 2, C.w - 2)); }
    }
    if (b.cut || q.dist > W0 + 4) { m.cap = 24; return lapAt(p + 16, clamp(q.side, -W0 + 8, W0 - 8)); }
    let side = (b.bot % 7 - 3) * 5 + Math.sin(p / 260 + b.bot * 2) * 4, cap = 99;
    for (let d = 0; d < 20 + v * v / 22; d += 8) { const k = Math.abs(lapAt(p + d)[3]); if (k > .004) cap = Math.min(cap, Math.sqrt(R$.botGrip * lerp(.8, 1.12, B$.botSkill) * b.V.grip / k + d * 16)); } m.cap = cap;
    const bend = lapAt(p + look)[3]; if (Math.abs(bend) > .006) side = side * .5 + Math.sign(bend) * 9;
    let best = null, bd = 12; SPOTS.forEach((s, i) => { if (!s.lap || s.cut || s.down > now() || Math.abs(s.side - q.side) > bd) return; const d = ahead(s.s), k = lying(i); if (d < 9 || d > 75 || k === FIX && b.hp > b.max * .8 || k === SHIELD && !b.slots.includes(0)) return; best = s; bd = Math.abs(s.side - q.side); }); if (best) side = best.side; else for (const o of Track.pads) if (!o.cut && ahead(o.s) > 9 && ahead(o.s) < 75 && Math.abs(o.side - q.side) < 9) { best = o; side = o.side; break; }
    for (const [s, w, r] of LAP.things) { const d = ahead(s); if (d < look + 28 && (!best || d < ahead(best.s)) && Math.abs(side - w) < r + 3) { const e = Math.abs(w) > 10 ? -Math.sign(w) : Math.sign(q.side - w) || 1; side = w + e * (r + 4.5); best = null; break; } }
    if (best) return lapAt(p + Math.min(look, Math.max(8, ahead(best.s))), side);
    if (now() > (m.rest || 0) && !on(b, 'safe')) for (const F of Battle.fighters()) if (F !== b && !F.dead && !on(F, 'safe') && F.prog - p > 3 && F.prog - p < 22 && Math.hypot(F.T.x - T.x, F.T.z - T.z) < 26 && b.bot % 2) { m.charge ||= now() + 3; if (now() > m.charge) { m.charge = 0; m.rest = now() + 5 + Math.random() * 5; break; } if (T.boost > .3) m.push = now() + .4; return [F.T.x + F.T.vx * .3, F.T.z + F.T.vz * .3]; }
    return lapAt(p + look, clamp(side, -W0 + 3, W0 - 3));
  },
  goal(b) {
    if (Race.on) return this.lapGoal(b); if (Pit.on) return Pit.goal(b); b.mind.cap = 99;
    const T = b.T, d = (x, z) => Math.hypot(x - T.x, z - T.z), foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'invis')), near = foes.map(F => [d(F.T.x, F.T.z) * (F.id === b.mind.last ? 1.5 : 1) * (F.id === M.h ? .6 : 1), F]).sort((p, q) => p[0] - q[0])[0];
    const m = b.mind, R = B$.zoneRadius, out = Battle.toZone(T), fight = M.ph === 'race' || M.ph === 'fight';
    if (fight && M.f && out > -R * .15) {      // not in the zone, or about to leave it. On the way: grab what lies near, ram whoever is right there
      if (out > 60) { if (near && near[0] < 22 && b.bot % 2) { const O = near[1].T; return [O.x + O.vx * .4, O.z + O.vz * .4]; } if (b.slots.includes(0)) for (const s of SPOTS) if (s.down <= now() && !(b.hp >= b.max && lying(SPOTS.indexOf(s)) === FIX) && d(s.x, s.z) < 45 && d(s.x, s.z) > 6 && Math.hypot(s.x - M.f[0], s.z - M.f[1]) < out + R - 15) return [s.x, s.z]; }
      if (out > 110) { const r = roadNear(T.x, T.z), g = r.seg, P = g && r.dist < 75 && ROADS[g.ri]; if (P) { const n = P.pts.length, here = d(...M.f); let q = null, qd = here - 15; for (const s of [4, -3]) { let i = g.i + s; if (P.closed) i = (i + n) % n; else i = clamp(i, 0, n - 1); const p = P.pts[i], e = Math.hypot(p.x - M.f[0], p.z - M.f[1]); if (e < qd) { qd = e; q = p; } } if (q) return [q.x + (b.bot - 2) * 1.8, q.z + (b.bot - 2) * 1.8]; } }   // trails are faster than sand
      const a = b.bot * 1.3; return [M.f[0] + Math.sin(a) * R * .3, M.f[1] + Math.cos(a) * R * .3];
    }
    if (fight && M.f && b.hp < b.max * .5) { let q = null, qd = 110; SPOTS.forEach((s, i) => { const e = d(s.x, s.z); if (e < qd && s.down <= now() && lying(i) === FIX && Math.hypot(s.x - M.f[0], s.z - M.f[1]) < R * .9) { qd = e; q = s; } }); if (q) return [q.x, q.z]; }   // hurt: look for a spanner
    if (fight && M.f) {                        // in the zone: charge, then drive around collecting and shooting, then charge again
      const inside = (x, z) => Math.hypot(x - M.f[0], z - M.f[1]) < R * .85; if (near && inside(near[1].T.x, near[1].T.z) && now() > (m.rest || 0)) { m.charge ||= now() + 5; if (now() < m.charge) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); if (near[0] < 45) m.push = now() + .5; return [O.x + O.vx * l, O.z + O.vz * l]; } m.charge = 0; m.rest = now() + 4 + Math.random() * 5; }
      if (b.slots.includes(0)) { let q = null, qd = 1e9; for (const s of SPOTS) if (s.down <= now() && inside(s.x, s.z) && !(b.hp >= b.max && lying(SPOTS.indexOf(s)) === FIX) && d(s.x, s.z) < qd && d(s.x, s.z) > 6) { qd = d(s.x, s.z); q = s; } if (q) return [q.x, q.z]; }
      if (!m.roam || now() > m.roamTo || d(...m.roam) < 12 || !inside(...m.roam)) { const a = Math.random() * TAU, r = R * (.25 + Math.random() * .5); m.roam = [M.f[0] + Math.sin(a) * r, M.f[1] + Math.cos(a) * r]; m.roamTo = now() + 5; } return m.roam;
    }
    if (near && near[0] < 85 && now() > (b.mind.rest || 0)) { b.mind.charge ||= now() + 5; if (now() < b.mind.charge) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); if (near[0] < 45) b.mind.push = now() + .5; return [O.x + O.vx * l, O.z + O.vz * l]; } b.mind.charge = 0; b.mind.rest = now() + 5 + Math.random() * 6; }
    if (b.slots.includes(0) || !near || near[0] > 260) { let best = null, bd = 420; SPOTS.forEach((s, i) => { const q = d(s.x, s.z) + hash(i, b.bot) * 90; if (s.down <= now() && q < bd && q > 6) { bd = q; best = s; } }); if (best && (b.slots.indexOf(0) >= 0)) return [best.x, best.z]; } if (near) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); return [O.x + O.vx * l, O.z + O.vz * l]; } return [0, 0];
  },
  think(b, dt) {
    const m = b.mind, T = b.T, t = now(); if ((m.t -= dt) < 0) { m.t = Race.on || Pit.on ? .1 : .35 + Math.random() * .3; if (Race.on) { let d = 1e9; for (const F of Battle.fighters()) if (!(F.bot >= 0) && F.prog !== null && !F.wait && !M.r[F.id] && Math.abs(F.prog - b.prog) < Math.abs(d)) d = F.prog - b.prog; const [lo, hi, far] = R$.pace, want = d > 1e8 ? 1 : 1 + clamp((d + 20 - b.bot * 12) / far, -lo, hi); m.pace = (m.pace || 1) + (want - (m.pace || 1)) * .05; } m.goal = this.goal(b); if (inland(T.x, T.z) < 45) m.goal = [0, 0]; }
    if (T.speed < 1.6 && t > m.back && !on(b, 'slow')) { m.stuck += dt; if (m.stuck > 1) { m.stuck = 0; m.back = t + 1.1; m.side = Math.random() < .5 ? 1 : -1; } } else m.stuck = 0;
    if (Race.on && M.ph === 'race') { if (!(Math.abs((m.mark ?? -1e9) - b.prog) < 6)) { m.mark = b.prog; m.markAt = t; } else if (t - m.markAt > 6) { m.markAt = t; m.back = 0; Battle.place(b, Race.back(b, 1)); } }
    const inc = Battle.missiles.find(q => q.to === b.id); if (T.boosting) m.idle = 0; else if ((m.idle = (m.idle || 0) + dt) > CONFIG.boost.wait) T.boost = Math.min(1, T.boost + dt / CONFIG.boost.fill); this.moves(b, dt); if (inc && inc.d < 26 && m.saw !== inc) { m.saw = inc; if (Math.random() < B$.botSkill * .7 && T.boost > .1) m.push = t + .9; }
    if ((m.fire -= dt) > 0 || on(b, 'jam') || on(b, 'safe') || b.cool > t) return; m.fire = .5 + Math.random() * .6; const has = k => b.slots.indexOf(k), go = (k, d) => { b.sel = has(k); Battle.use(b, d); m.fire = 4 + Math.random() * (4 - 3 * B$.botSkill); };
    if (has(SHIELD) >= 0 && t - (b.lastAt ?? -9) < 1.2 && b.hp < b.max * .8) return go(SHIELD, 1);   // under fire
  },
  moves(b, dt) {                               // Q and E: shake off a canister if they notice in time, shove whoever is beside a heavy car, now and then dodge something slow and big
    const m = b.mind, T = b.T, t = now(), side = () => Math.random() < .5 ? 1 : -1; if (on(b, 'safe')) return; const can = Hazard.cans.find(c => c.O === b); if (can && m.can !== can) { m.can = can; m.canAt = Math.random() < .3 + .6 * B$.botSkill ? t + .45 + Math.random() * .9 : 1e9; } if (!Move.ready(b)) return; if (can && t > m.canAt) { Move.go(b, side()); return; }
    const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); if (b.V.move === 'shove') for (const O of Battle.fighters()) { if (O === b || O.dead || on(O, 'safe')) continue; const dx = O.T.x - T.x, dz = O.T.z - T.z, l = dx * cs - dz * sn, f = dx * sn + dz * cs; if (Math.abs(l) < 6 && Math.abs(l) > 1.5 && Math.abs(f) < b.V.hl + .5 && Math.random() < dt * 8 * B$.botSkill) { Move.go(b, Math.sign(l)); return; } }
    for (const q of Guns.shots) { if (q.F === b || q.G.damage < 12 || q.seen?.has(b)) continue; const rx = T.x - q.x, rz = T.z - q.z, vx = Math.sin(q.w) * q.v - T.vx, vz = Math.cos(q.w) * q.v - T.vz, tc = (rx * vx + rz * vz) / (vx * vx + vz * vz || 1); if (tc < .1 || tc > .5) continue; const mx = rx - vx * tc, mz = rz - vz * tc; if (Math.hypot(mx, mz) > b.V.hw + 1.2 + q.G.radius * .4) continue; (q.seen ??= new Set()).add(b); if (Math.random() > B$.botSkill * .6) continue; Move.go(b, Math.sign(mx * cs - mz * sn) || 1); return; }
  },
  move(b, h) {
    const T = b.T, V = b.V, m = b.mind, t = now(); T.fighter = b; const g = m.goal || [0, 0], sin = Math.sin(T.yaw), cos = Math.cos(T.yaw), far = Math.hypot(g[0] - T.x, g[1] - T.z), a = wrapPi(Math.atan2(g[0] - T.x, g[1] - T.z) - T.yaw), rev = t < m.back; let steer = clamp(a * 2.4, -1, 1), thr = Math.abs(a) > 1.2 ? .45 : 1; for (const f of Hazard.fires) { if (f.F === b) continue; const dx = f.x - T.x, dz = f.z - T.z, q = dx * sin + dz * cos, l = dx * cos - dz * sin; if (q > 1 && q < 15 && Math.abs(l) < f.G.pool + V.hw + .5) { steer = l > 0 ? -1 : 1; break; } } if (b.blind) steer = Math.sin(t * 2.3 + b.bot) * .8; if (rev) { steer = m.side; thr = -1; }
    let vF = T.vx * sin + T.vz * cos; if (!rev && vF > (m.cap ?? 99)) thr = vF > m.cap * 1.12 ? -1 : 0; let  vL = T.vx * cos - T.vz * sin; const s = T.surface = surfaceAt(T, T.x, T.z, T.y), sup = on(b, 'super'), want = sup || !on(b, 'jam') && T.boost > 0 && (t < (m.push || 0) || (T.boost > .5 && (far > 120 || Race.on && m.cap > 60) && Math.abs(a) < .25)), was = T.boosting;
    T.steer += clamp(steer - T.steer, -h * 5, h * 5); T.throttle = Math.max(thr, 0); T.gas = thr > 0; T.braking = T.hand = false;
    if (T.grounded) { T.boosting = !!want; if (T.boosting) { if (!was) T.boostAt = t; if (!sup) T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds); } const top = (T.boosting ? V.boost * (sup ? B$.superSpeed : 1) : V.top) / 3.6 * s.speed * lerp(.78, .96, B$.botSkill) * (Race.on ? m.pace || 1 : 1) * slowed(T) + momentum(T, V, h, thr > .9, vF) * slowed(T); if (thr > 0) { if (vF < top) vF += V.engine * (sup ? 3.5 : T.boosting ? 1.8 : 1) * thr * (1 - Math.pow(Math.max(vF, 0) / top, 2.2)) * h; else vF += (top - vF) * damp(1.6, h); } else if (vF > -8) vF -= V.engine * h; vF *= Math.exp(-(s.drag + T.depth * 1.1) * h); vL -= vL * damp(s.grip * V.grip, h); T.yawRate += (T.steer * lerp(2, 1.1, clamp(Math.abs(vF) / 36, 0, 1)) * V.turn * clamp(vF / 7, -1, 1) - T.yawRate) * damp(6, h); } else T.boosting = false;
    T.yaw += T.yawRate * h; T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin; const out = smooth(1, 2.6, T.depth) * 26; if (out) { const r = Math.hypot(T.x, T.z) || 1; T.vx -= T.x / r * out * h; T.vz -= T.z / r * out * h; } T.x += T.vx * h; T.z += T.vz * h;
    { const c = car, k = cam.shake; car = V; collide(T); car = c; cam.shake = k; } rails(T, V); ram(b); if (b.dead) return;
    const S = (o, q) => supportAt(T.x + sin * o + cos * q, T.z + cos * o - sin * q, T.y), f = S(V.wb, 0), r = S(-V.wb, 0), l = S(0, V.tw), q = S(0, -V.tw), gy = (f + r) / 2, gv = clamp((gy - (T.groundY ?? gy)) / h, -30, Math.min(19, 1 + T.speed * .75)); T.groundY = gy; T.vy -= CONFIG.truck.gravity * h; T.fly += T.vy * h; if (T.fly <= gy) { T.fly = gy; T.vy = gv; } { const was = T.grounded; T.grounded = T.fly - gy <= .12; if (T.hop) HOP.turn(T, h); if (T.grounded && !was) HOP.land(T); if (T.grounded && !T.hop) T.flip = T.barrel = 0; } T.y = T.grounded ? gy : T.fly - .12;
    const k = damp(T.grounded ? 12 : 1.2, h); T.pitch += (Math.atan((f - r) / (2 * V.wb)) * (T.grounded ? 1 : .3) - T.pitch) * k; T.roll += (Math.atan((l - q) / (2 * V.tw)) * (T.grounded ? 1 : 0) - T.roll) * k; T.lean += (clamp(T.yawRate * T.speed * .0035, -.12, .12) - T.lean) * damp(5, h); T.vF = vF; T.vL = vL; T.speed = Math.hypot(T.vx, T.vz); if (!Number.isFinite(T.x + T.y + T.z)) Battle.place(b);
  },
};

/* ---- what you see: match banner, health, slots, warnings ---- */
const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
/* ---- guns: one on every roof, each with its own character. Whoever shoots decides what was hit ---- */
const G$ = CONFIG.guns, GUN_ICON = ['M2 9h11v2h9v1.500h-9v1h9V15h-9v2H9l-1 4H4l1-4H2z'].map(d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 30 30"><circle cx="12" cy="12" r="15" fill="#4a4048"/><path fill="#fff5e1" d="${d}"/></svg>`));
const Guns = {
  mouse: [0, 0], seen: false, grab: false, ctrl: false, lockOn: null, shots: [], hitAt: -9, V: new V3(),
  // --- where the player points: the ground under the mouse, or the car close to it ---
  aimMe() {
    const T = truck, touch = document.body.classList.contains('touch') && !this.seen, foes = Battle.fighters().filter(O => O !== Me && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')); let O = null, bd = 1e9;
    if (touch || !this.seen) { for (const F of foes) { const d = Math.hypot(F.T.x - T.x, F.T.z - T.z); if (touch && d < 85 && d < bd) { bd = d; O = F; } } this.lockOn = O; const [x, z] = O ? [O.T.x, O.T.z] : [T.x + Math.sin(T.yaw) * 60, T.z + Math.cos(T.yaw) * 60]; this.point(Me, x, z); return; }
    const w = innerWidth, h = innerHeight, [mx, my] = this.mouse, V = this.V; for (const F of foes) { V.set(F.T.x, F.T.y + 1, F.T.z).project(camera); if (V.z > 1) continue; const d = Math.hypot((V.x + 1) / 2 * w - mx, (1 - V.y) / 2 * h - my); if (d < (cam.view ? 46 : 80) && d < bd) { bd = d; O = F; } } this.lockOn = O; if (O) { this.point(Me, O.T.x, O.T.z); return; }
    V.set(mx / w * 2 - 1, 1 - my / h * 2, .5).unproject(camera).sub(camera.position).normalize(); const c = camera.position; let s = 200; if (V.y < -.015) { let y = T.y; for (let i = 0; i < 7; i++) { s = clamp((y - c.y) / V.y, 1, 320); y = groundAt(c.x + V.x * s, c.z + V.z * s); } } this.point(Me, c.x + V.x * s, c.z + V.z * s);
  },
  lead(F, O) { const g = F.V.gun, d = Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z), t = g.kind === 'lob' ? .7 + d / 75 : d / g.speed; return [O.T.x + O.T.vx * t, O.T.z + O.T.vz * t]; },   // where to aim at a moving car
  auto(g) { return g.rate >= 6; },             // guns that keep firing are only announced as "firing", the slow ones send every shot
  point(F, x, z) { F.aimYaw = Math.atan2(x - F.T.x, z - F.T.z); F.aimD = Math.hypot(x - F.T.x, z - F.T.z); },
  // --- one car, every frame ---
  step(F, dt) {
    const t = now(), me = F.me, T = F.T, G = F.V?.gun; if (!G) return; const auto = this.auto(G), R = me ? rig : F.rig; F.shot[0] *= Math.exp(-(G.damage > 20 ? 5 : 16) * dt);
    // the turret turns toward the aim, big guns slowly
    { const z = R?.turretZ || 0, bx = T.x + Math.sin(T.yaw) * z, bz = T.z + Math.cos(T.yaw) * z, w = F.aimYaw ?? T.yaw, D = Math.max(F.aimD || 60, 6), [x, y] = me && this.lockOn ? this.lead(F, this.lockOn) : [T.x + Math.sin(w) * D, T.z + Math.cos(w) * D]; F.gd = Math.hypot(x - bx, y - bz); const goal = F.gd > 3 ? Math.atan2(x - bx, y - bz) : w; F.gy = wrapPi((F.gy ?? goal) + clamp(wrapPi(goal - (F.gy ?? goal)), -G.swing * dt, G.swing * dt)); }
    if (F.local) {
      const live = !F.dead && !on(F, 'safe') && !on(F, 'jam') && M.ph !== 'end' && !Battle.held() && !Race.done(F), free = me && !BigMap.open && game.mode === 'play';
      const want = me ? free && (act('gun') || held.has('tFire')) : !!F.trigger, fire = want && live && !F.lock[0];
      if (F.lock[0]) { if (F.lock[0] <= t) { F.lock[0] = 0; F.heat[0] = 0; if (me) { Sound.play('clank', .4, undefined, 0, { rate: .7 }); Sound.play('clank', .3, undefined, 0, { rate: .95, delay: .11 }); Hud.t = 0; } } } else if (t - (F.firedAt[0] ?? -9) > Math.max(.8, 1.3 / G.rate)) F.heat[0] = Math.max(0, F.heat[0] - dt / G.cool);
      F.firing = fire && auto;
      if (fire) {
        if (F.next[0] < t - dt * 2) F.next[0] = t;
        for (let n = 0; n < 4 && F.next[0] <= t && !F.lock[0]; n++) { F.next[0] += 1 / G.rate; this.fire(F, true); for (let b = 1; b < G.burst; b++) F.queue.push(t + b * .06); if ((F.heat[0] += 1 / G.shots) > .9999) { F.heat[0] = 1; F.lock[0] = t + G.cool; F.firing = false; if (me) Sound.play('hiss', .45); } }
      } else if (me && want && F.lock[0] && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
      if (!live) F.queue.length = 0; if (F.hits && t > (F.flushAt || 0)) { F.flushAt = t + (auto ? .28 : .1); for (const id in F.hits) this.damage(F, Battle.byId(id), F.hits[id]); F.hits = null; }
    } else if (F.firing && !F.dead) { F.next[0] = Math.max(F.next[0], t - .1); while (F.next[0] <= t) { F.next[0] += 1 / G.rate; this.fire(F, false); } }
    while (F.queue.length && F.queue[0] <= t) { F.queue.shift(); this.fire(F, F.local, true); }
    if (!R || !R.turret) return; R.turret.rotation.y = wrapPi(F.gy - T.yaw); R.gun3.position.z = -F.shot[0] * (G.kind === 'shell' ? .55 : G.kick ? .3 : .08);
    F.turn = lerp(F.turn || 0, F.firing ? 34 : R.saw ? 5 : 0, damp(F.firing ? 9 : 2.5, dt)); F.spin = R.saw || G.kind === 'oil' ? 0 : F.turn; if (R.saw) R.barrels.rotation.y += F.turn * dt; else R.barrels.rotation.z += F.turn * dt;
    if (F.heat[0] > .75 && Math.random() < dt * 30 || F.lock[0] && Math.random() < dt * 20) { const m = this.muzzle(F); Dust.puff(m[0], m[1], m[2], 0, 2.4, 0, .45, [.85, .83, .8]); }
  },
  muzzle(F) { const R = F.me ? rig : F.rig, k = R?.gunScale || 1, l = (R?.gunLen || 1.5) * k, a = F.gy || 0, s = Math.sin(a), c = Math.cos(a), z = R?.turretZ || 0, side = (F.V.gun.twin || 0) * (F.side || 1) * k; return [F.T.x + Math.sin(F.T.yaw) * z + s * l + c * side, F.T.y + (R?.turretY || 2) + (R?.gunY || .6) * k, F.T.z + Math.cos(F.T.yaw) * z + c * l - s * side]; },
  solids(x, z, r, fn) { for (let i = Math.floor((x - r) / CHUNK); i <= Math.floor((x + r) / CHUNK); i++) for (let j = Math.floor((z - r) / CHUNK); j <= Math.floor((z + r) / CHUNK); j++) { const c = loaded.get(ckey(i, j)); if (c) for (const s of c.solids) fn(s); } },
  // --- pull the trigger once. real: this browser decides what is hit. The slow guns tell the others about every shot, so everyone sees the same shells ---
  fire(F, real, burst) {
    const G = F.V.gun; if (G.twin) F.side = -(F.side || 1); const [x, y, z] = this.muzzle(F), R = F.me ? rig : F.rig, d = clamp((F.gd || 60) - (R?.gunLen || 1.5) * (R?.gunScale || 1), 6, 400), O = F.me ? this.lockOn : F.trigger, w = F.gy + (F.bot >= 0 && real ? (Math.random() + Math.random() - 1) * .045 * (1.4 - B$.botSkill) : 0);
    const e = [x, y, z, w, d, (O ? O.T.y : groundAt(x + Math.sin(w) * d, z + Math.cos(w) * d)) + FLY].map(v => Math.round(v * 1000) / 1000), seed = Math.floor(Math.random() * 1e6); if (real && !burst && !this.auto(G)) Net.cast('q', [F.id, ...e, seed]); this.shoot(F, e, seed, real);
  },
  shoot(F, [x, y, z, w, d, ty], seed, real) {
    const G = F.V.gun, me = F.me, far = Math.hypot(x - truck.x, z - truck.z), sn = Math.sin(w), cs = Math.cos(w); F.shot[0] = 1; F.firedAt[0] = now(); if (F.local && G.kick) { F.T.vx -= sn * G.kick; F.T.vz -= cs * G.kick; } if (!real && far > 280) return;
    const r = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; seed = seed * 2 + 1; r(); for (let i = 0; i < G.count; i++) this.shot(F, G, x, y, z, w + (G.fan || 0) * (i - (G.count - 1) / 2) + (r() + r() - 1) * G.spread, d, ty, i, r() * TAU, real);
    if (far > 280) return; if (me && G.kick) cam.shake = Math.max(cam.shake, Math.min(.45, G.kick * .08)); const [name, vol, rate] = G.sound; if (G.kind !== 'oil') Sound.play(name, me ? vol : vol * .85, x, z, { rate, reach: 240 }); else if (now() > (F.hissAt || 0)) { F.hissAt = now() + .18; Sound.play(name, vol, x, z, { rate, reach: 160 }); }
    if (G.kind === 'oil') return; const big = G.kind === 'shell' ? 1.3 : G.count > 1 ? .7 : G.damage > 20 ? .7 : .2 + G.size; Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .05 + big * .04, m => { m.position.set(...this.muzzle(F)); m.scale.setScalar(big * (.8 + Math.random() * .4)); }); if (big > .6) for (let i = 0; i < 8; i++) Dust.puff(x, y, z, sn * 7 + (Math.random() - .5) * 5, 1.5, cs * 7 + (Math.random() - .5) * 5, .5 + big * .4, [.8, .76, .72]);
  },
  arcs(G) { return G.kind === 'lob' || G.kind === 'can' || G.kind === 'oil'; },   // thrown in an arc
  shot(F, G, x, y, z, w, d, ty, i, ph, real) {   // straight shots come down from the gun to FLY above the line between the two cars and stay there
    const q = { F, G, real, w, w0: w, x, y, z, v: G.speed, vy: 0, base: F.T.y, high: y - F.T.y, to: ty - FLY, d, down: Math.min(d * .6, 18), run: 0, age: 0, left: G.range, bounce: G.bounce || 0, ph, mesh: null, tick: 0 };
    if (this.arcs(G)) { const lob = G.kind === 'lob', l = lob ? clamp(d, 14, G.range) + (i - 1) * 3.5 : clamp(d, 5, G.range), time = lob ? .7 + l / 75 : l / G.speed; q.v = l / time; q.vy = (ty - .7 - y + 13 * time * time) / time; q.left = 1e9; }
    const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = new THREE.Mesh(G.kind === 'bullet' || G.kind === 'rocket' ? SHOT_BOX : G.kind === 'blade' ? SHOT_DISC : G.kind === 'can' ? G_CAN : G.look === 'rocket' ? G_ROCKET : SHOT_BALL, G.look === 'rocket' ? M_ROCKET : shotMat(c)), s = G.size * (G.kind === 'blade' ? 1.5 : 1); q.color = tmpC.set(c).toArray(); m.scale.set(s, s, G.kind === 'bullet' ? 2 + G.speed * .012 : G.kind === 'rocket' ? 1.1 : s); m.position.set(x, y, z); m.rotation.y = w; scene.add(m);
    this.shots.push(q);
  },
  wipe() { for (const q of this.shots) if (q.mesh) scene.remove(q.mesh); this.shots.length = 0; Hazard.wipe(); },
  sparks(x, y, z, n) { for (let i = 0; i < n; i++) Dust.emit(x, y, z, (Math.random() - .5) * 10, 2 + Math.random() * 5, (Math.random() - .5) * 10, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); },
  update(dt) {
    if (Me.live && !Me.dead) this.aimMe(); for (const F of Battle.fighters()) this.step(F, dt); Hazard.update(dt); if (!this.shots.length) return;
    const L = Battle.fighters().filter(O => !O.dead && !O.paused && !on(O, 'safe') && O.V); this.shots = this.shots.filter(q => { if (this.fly(q, dt, L)) return true; if (q.mesh) scene.remove(q.mesh); return false; });
  },
  fly(q, dt, L) {                              // moves one shot; false when it is over
    const G = q.G, arc = this.arcs(G); q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12; const run = q.v * dt, y0 = q.y; let nx = q.x + Math.sin(q.w) * run, nz = q.z + Math.cos(q.w) * run, end = false, D = null, S = null, u = 1, wall = false; const floor = groundAt(nx, nz), close = q.run < 4; q.run += run;
    if (arc) { q.vy -= 26 * dt; q.y += q.vy * dt; if (q.y < floor + .2) { q.y = floor + .2; end = true; } }
    else { const y = q.run < q.d ? q.base + (q.to - q.base) * q.run / q.d + lerp(q.high, FLY, Math.min(1, q.run / q.down)) : q.y - 9 * dt, rise = floor + .8 - Math.max(y, q.y); q.y = Math.max(y, floor + .8); if (rise > .4 + run * .7) end = true; }   // it follows the dunes, but not up a steep slope
    const lx = nx - q.x, lz = nz - q.z, l2 = lx * lx + lz * lz || 1e-6, at = (x, z, r) => { const cx = x - q.x, cz = z - q.z, k = clamp((cx * lx + cz * lz) / l2, 0, 1); return k < u && Math.hypot(cx - lx * k, cz - lz * k) < r ? k : -1; }, A = [q.x, y0, q.z], B = [nx, q.y, nz];
    for (const O of L) { if (O === q.F) continue; const k = hitCar(O, A, B, G.size * .5, close && G.kind !== 'lob'); if (k <= 1 && (!D || k < u)) { D = O; u = k; } }   // right at the muzzle the height does not count
    if (!arc || q.vy < 0) this.solids((q.x + nx) / 2, (q.z + nz) / 2, run / 2 + 6, s => { if (s.top < q.y - .4 || s.t < .25 && G.radius) return; const k = at(s.x, s.z, Math.min(s.r, 4) + G.size * .5); if (k >= 0 && !(q.age < .06 && k === 0)) { S = s; D = null; u = k; } });
    if (Pit.on && (Pit.hits(nx, q.y, nz) || Pit.column(nx, q.y, nz))) { wall = true; }
    if (D || S) { nx = q.x + lx * u; nz = q.z + lz * u; q.y = y0 + (q.y - y0) * u; } if ((S || wall) && !D) {
      const sn = Math.sin(q.w), cs = Math.cos(q.w); if (S && q.real && !G.radius && S.t < (G.damage > 10 ? 2 : 1) && (G.damage > 10 || Math.random() < .35)) { Smash.burst(S, sn, cs, 9); Net.broke(S.id, sn, cs, 9); }
      let a = S ? nx - S.x : PIT.X - nx, b = S ? nz - S.z : PIT.Z - nz; const l = Math.hypot(a, b) || 1, n = (sn * a + cs * b) / l; if (q.bounce > 0 && n < -.05) { q.bounce--; a /= l; b /= l; q.w = q.w0 = Math.atan2(sn - 2 * n * a, cs - 2 * n * b); nx = q.x; nz = q.z; q.run = q.d; this.sparks(nx, q.y, nz, 5); Sound.play('clank', .4, nx, nz, { rate: 1.5, reach: 120 }); } else end = true;   // saw blades bounce off
    }
    q.x = nx; q.z = nz; if ((q.left -= q.v * dt) <= 0) end = true; const near = Math.hypot(nx - truck.x, nz - truck.z) < 260, out = q.left <= 0;
    q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind === 'blade' ? q.age * 30 : q.w; if (near && G.kind !== 'bullet' && (q.tick += dt * 45) > 1) { q.tick = 0; if (G.kind === 'rocket') Dust.emit(nx, q.y, nz, 0, .5, 0, { life: .45, size: .45, grow: -.5, alpha: 1, gravity: 2, drag: 1, color: q.color }); else if (G.kind === 'oil' || G.look === 'rocket') { spark(nx, q.y, nz, G.kind === 'oil' ? .9 : 1.3); if (G.look) Dust.puff(nx, q.y, nz, 0, .4, 0, .6, [.7, .66, .62]); } else if (G.kind === 'blade') Dust.puff(nx, q.y - .3, nz, 0, .3, 0, .3, [.45, .24, .12]); else Dust.puff(nx, q.y, nz, 0, .4, 0, .5, [.8, .76, .72]); }
    if (!D && !end) return true;
    if (G.kind === 'can') { if (q.real) Hazard.land(q, D, nx, Math.max(q.y, floor + .3), nz); return false; }
    if (G.kind === 'oil') { if (D) this.score(q, D, G.damage, 0, 0, true); else if (q.real && !wall) Hazard.pour(q.F, nx, nz, true); return false; }
    if (G.radius) {                            // it blows up: most damage in the middle
      Battle.blast(nx, nz, G.radius, 0, q.F.id, '', Math.max(groundAt(nx, nz), q.y - 1)); if (q.real) for (const O of L) { if (O === q.F || O.dead || Math.abs(O.T.y - q.y) > G.radius + 2) continue; const d = farFrom(O, nx, q.y, nz) / G.radius; if (d >= 1) continue; const x = O.T.x - nx, z = O.T.z - nz, l = Math.hypot(x, z) || 1; this.score(q, O, G.damage * (1 - .6 * d), x / l * (1 - .6 * d), z / l * (1 - .6 * d)); }
    } else if (D) { this.sparks(nx, q.y, nz, G.damage > 10 ? 9 : 2); this.score(q, D, G.damage, Math.sin(q.w), Math.cos(q.w)); if (q.F.me) Sound.play('clank', G.damage > 10 ? .5 : .14, undefined, 0, { rate: 1.25 }); }
    else if (near && (!out || Math.random() < .5)) Dust.puff(nx, q.y, nz, 0, 2, 0, .45); return false;
  },
  // --- hits are collected for a moment and then sent to whoever owns the car that was hit ---
  score(q, O, d, x, z, fire) { if (!q.real) return; const F = q.F, p = q.G.push * Math.min(1.5, 3 / O.V.weight), h = (F.hits ??= {})[O.id] ??= [0, 0, 0, 0]; if (fire) h[3] = 1; h[0] += d * (F.bot >= 0 ? G$.botDamage : 1); h[1] += x * p; h[2] += z * p; if (F.me) this.hitAt = now(); },
  damage(F, O, h) { if (!O || O.dead) return; if (O.local) this.take(O, F, ...h); else Net.cast('f', [O.id, F.id, ...h.map(v => Math.round(v * 10) / 10)]); },
  take(O, F, d, x, z, fire) { if (on(O, 'safe')) return; if (fire && F.V.gun.burnFor) Hazard.ignite(O, F, F.V.gun.burnFor); { if (on(O, 'guard')) { x *= CONFIG.moves.shove.through; z *= CONFIG.moves.shove.through; } O.T.vx += x; O.T.vz += z; const p = Math.hypot(x, z); if (p > 1) O.T.yawRate += (Math.random() - .5) * Math.min(p, 6) * .5; } Battle.hurt(O, d, F.id, d > 10 ? 'rocket' : 'gun'); },
  onHit(p, d) { if (!Array.isArray(d)) return; const O = Battle.byId(d[0]), F = Battle.byId(d[1]), G = F?.V?.gun, n = num(d[2], 0, 999), x = num(d[3], -40, 40), z = num(d[4], -40, 40); if (O && O.local && G && n && x !== null && z !== null && (F === p || (isBot(d[1]) && !F.local && p.id === Battle.host)) && Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z) < 280) this.take(O, F, Math.min(n, 1.4 * G.damage * Math.max(G.count * G.burst, G.rate * .4)), x, z, !!d[5]); },
  onShot(p, d) { if (!Array.isArray(d) || d.length < 8) return; const F = Battle.byId(d[0]), R = HALF * 2, e = [num(d[1], -R, R), num(d[2], -50, 200), num(d[3], -R, R), num(d[4], -7, 7), num(d[5], 1, 400), num(d[6], -50, 200)], s = num(d[7], 0, 1e6), G = F?.V?.gun; if (!G || F.local || s === null || e.includes(null) || !(F === p || (isBot(d[0]) && p.id === Battle.host)) || game.mode !== 'play' || this.shots.length > 400) return; F.gy = e[3]; this.shoot(F, e, Math.floor(s), false); for (let b = 1; b < G.burst; b++) F.queue.push(now() + b * .06); },
  // --- computer drivers: they aim ahead, and only shoot at what their gun can reach ---
  bot(b, dt) {
    const m = b.mind, T = b.T, G = b.V.gun, reach = Math.min(G.range * .92, 110); b.trigger = null; if ((m.look = (m.look || 0) - dt) < 0) { m.look = .4 + Math.random() * .4; const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')).map(O => [Math.hypot(O.T.x - T.x, O.T.z - T.z), O]).filter(q => q[0] < Math.max(reach, 50)).sort((p, q) => p[0] - q[0]); m.foe = L[0]?.[1] || null; }
    const O = m.foe; if (!O || O.dead || b.blind) { b.aimYaw = (b.aimYaw ?? T.yaw) + wrapPi(T.yaw - (b.aimYaw ?? T.yaw)) * damp(3, dt); return; }
    const [x, z] = this.lead(b, O), w = Math.atan2(x - T.x, z - T.z), e = wrapPi(w - (b.aimYaw ?? T.yaw)); b.aimYaw = wrapPi((b.aimYaw ?? T.yaw) + clamp(e, -2.6 * dt, 2.6 * dt)); b.aimD = Math.hypot(x - T.x, z - T.z);
    if ((m.burst = (m.burst ?? 1) - dt) < -1.1) m.burst = .7 + Math.random() * 1.1 * B$.botSkill; if ((m.burst > 0 || !this.auto(G)) && Math.abs(e) < .14 && Math.abs(wrapPi(b.aimYaw - (b.gy ?? 9))) < .12 && b.aimD < reach && !(G.kind === 'lob' && b.aimD < 13)) b.trigger = O;
  },
};
const SHOT_MAT = {}, shotMat = c => SHOT_MAT[c] ??= new THREE.MeshBasicMaterial({ color: c }), SHOT_BOX = new THREE.BoxGeometry(1, 1, 1), SHOT_BALL = new THREE.IcosahedronGeometry(1, 1), SHOT_DISC = new THREE.CylinderGeometry(1, 1, .14, 9), FIREWORK = ['#ff5a3c', '#ffc23e', '#4fd0c4', '#fff3d6', '#6ea8ff'];
const this_ = id => Battle.byId(id);

/* ---- canisters that stick, burning oil on the ground and cars on fire ----
   The browser of whoever shoots says where a canister sticks and where oil lands. What it does to a car is worked out by the browser that owns the car,
   so a canister you shook off in time never hurts you */
const G_CAN = new THREE.CylinderGeometry(.5, .5, 1.7, 10), M_EDGE = flash('#e2301c', { opacity: .85 }), M_FIRE = flash('#ff7a1c', { opacity: .9 }), M_OIL = flash('#2a1a12', { opacity: .75, polygonOffset: true, polygonOffsetFactor: -3 });
const G_ROCKET = (() => { const b = new Builder(); b.cyl(1, 1, 5, 10, '#efe2c6', { r: FWD, ink: false }).cyl(.05, 1, 2, 10, '#c8321f', { p: [0, 0, 3.5], r: FWD, ink: false }).cyl(1.05, 1.05, .6, 10, '#c8321f', { p: [0, 0, 1], r: FWD, ink: false }); for (const r of [.78, .78 + Math.PI / 2]) b.box(4.4, .25, 1.4, '#8f2a18', { p: [0, 0, -2], r: [0, 0, r], ink: false }); return b.build(); })(), M_ROCKET = new THREE.MeshBasicMaterial({ vertexColors: true });
function hoop(seg) {                           // a thin ring that follows the ground; shape(x, z, R) places it
  const n = seg + 1, pos = new Float32Array(n * 6), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i < seg; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix);
  g.shape = (x, z, R) => { for (let i = 0; i < n; i++) { const a = i / seg * TAU, s = Math.sin(a) * R, c = Math.cos(a) * R, y = groundAt(x + s, z + c) + .18; pos.set([s, y, c, s * .96, y, c * .96], i * 6); } g.attributes.position.needsUpdate = true; }; return g;
}
const spark = (x, y, z, s) => { const c = Math.random(); Dust.emit(x, y, z, (Math.random() - .5) * 1.5, 2 + Math.random() * 3, (Math.random() - .5) * 1.5, { life: .3 + Math.random() * .25, size: s, grow: -.6, alpha: .95, gravity: -2, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); };   // one small flame
const Hazard = {
  cans: [], fires: [], spare: { hoop: [], oil: [] },
  part(n) { const m = this.spare[n].pop() || new THREE.Mesh(n === 'oil' ? drape(1, 18, 2) : hoop(48), M_FIRE); m.frustumCulled = false; m.visible = true; m.renderOrder = 1; scene.add(m); return m; },
  free(n, m) { scene.remove(m); this.spare[n].push(m); },
  wipe() { for (const c of this.cans) this.lose(c); for (const f of this.fires) this.out(f); this.cans.length = this.fires.length = 0; },
  lose(c) { scene.remove(c.m); this.free('hoop', c.ring); }, out(f) { this.free('oil', f.oil); this.free('hoop', f.edge); },
  share(F) { return F.bot >= 0 ? G$.botDamage : 1; },
  // --- canisters: on a car they ride along, on the ground they wait. O: the car it sticks to, a, b, c: the place on the car, or in the world ---
  stick(F, O, a, b, c) {
    if (this.cans.length > 60) return; const G = F.V.gun, m = new THREE.Mesh(G_CAN, shotMat(G.color)), q = { F, G, O, free: !O, l: a, up: b, f: c, x: O ? O.T.x : a, y: O ? O.T.y : b, z: O ? O.T.z : c, vx: 0, vy: 0, vz: 0, at: now() + G.fuse, beep: 0, m, ring: this.part('hoop'), rx: 1e9, rz: 0 }; q.ring.material = M_EDGE; m.scale.setScalar(G.size); scene.add(m); this.cans.push(q); Sound.play('clank', .5, q.x, q.z, { rate: .8, reach: 200 });
  },
  land(q, D, x, y, z) {                        // your canister, or one of a computer driver, has come down
    const r = v => Math.round(v * 100) / 100, e = D ? (() => { const p = inCar(D.T, x, y, z), R = D.V.box.rect; return [clamp(p[0], -R[2], R[2]), clamp(p[1], .6, D.V.box.top + .1), clamp(p[2], R[0], R[1])]; })() : [x, y, z]; Net.cast('c', [q.F.id, D ? D.id : '', ...e.map(r)]); this.stick(q.F, D, ...e);
  },
  onStick(p, d) { if (!Array.isArray(d)) return; const F = this.who(p, d[0]), R = HALF * 2, e = [num(d[2], -R, R), num(d[3], -50, 200), num(d[4], -R, R)], O = typeof d[1] === 'string' && d[1] ? Battle.byId(d[1]) : null; if (F && F.V.gun.kind === 'can' && !e.includes(null) && !(d[1] && !O)) this.stick(F, O, ...e); },
  who(p, id) { const F = typeof id === 'string' && Battle.byId(id); return F && !F.local && F.V && game.mode === 'play' && (F === p || isBot(id) && p.id === Battle.host) ? F : null; },
  shake(O, side) {                             // a roll or a shove throws every canister off, to the other side. It still bursts, just not on you
    let n = 0; for (const c of this.cans) if (c.O === O) { const sn = Math.sin(O.T.yaw), cs = Math.cos(O.T.yaw); c.O = null; c.free = true; c.vx = O.T.vx * .3 - cs * side * 13; c.vz = O.T.vz * .3 + sn * side * 13; c.vy = 6; c.at = Math.max(c.at, now() + .45); n++; } return n;
  },
  onShake(p, d) { const O = Array.isArray(d) && this.who(p, d[0]); if (O) this.shake(O, d[1] === -1 ? -1 : 1); },
  burst(c) {
    const G = c.G, R = G.radius; Battle.blast(c.x, c.z, R, 0, c.F.id, '', Math.max(groundAt(c.x, c.z), c.y - 1));
    for (const O of Battle.locals()) { if (O === c.F || on(O, 'safe')) continue; const d = farFrom(O, c.x, c.y, c.z) / R; if (d >= 1) continue; const x = O.T.x - c.x, z = O.T.z - c.z, l = Math.hypot(x, z) || 1, k = 1 - .6 * d; Guns.take(O, c.F, G.damage * k * this.share(c.F), x / l * G.push * k * Math.min(1.5, 3 / O.V.weight), z / l * G.push * k * Math.min(1.5, 3 / O.V.weight)); }
  },
  // --- burning oil. New oil on an old puddle only keeps it burning ---
  pour(F, x, z, tell) {
    const G = F.V.gun, t = now(); let f = this.fires.find(f => f.F === F && Math.hypot(f.x - x, f.z - z) < G.pool * .7); if (f) f.to = t + G.poolFor; else { if (this.fires.length > 70) this.out(this.fires.shift()); f = { F, G, x, z, to: t + G.poolFor, tick: 0, told: -9, oil: this.part('oil'), edge: this.part('hoop') }; f.oil.material = M_OIL; f.edge.material = M_FIRE; f.oil.geometry.shape(x, z, .15, G.pool); f.oil.position.set(x, 0, z); f.edge.geometry.shape(x, z, G.pool); f.edge.position.set(x, 0, z); this.fires.push(f); }
    if (tell && t - f.told > 1.5) { f.told = t; Net.cast('o', [F.id, Math.round(x * 100) / 100, Math.round(z * 100) / 100]); }
  },
  onPour(p, d) { if (!Array.isArray(d)) return; const F = this.who(p, d[0]), x = num(d[1], -HALF * 2, HALF * 2), z = num(d[2], -HALF * 2, HALF * 2); if (F && F.V.gun.kind === 'oil' && x !== null && z !== null) this.pour(F, x, z); },
  ignite(O, F, sec) { const to = now() + sec; if (O.fx.burn > to) return; O.fx.burn = to; O.burnBy = F; if (!O.burnNext) O.burnNext = now() + .5; },
  update(dt) {
    const t = now(), L = Battle.locals();
    this.cans = this.cans.filter(c => {
      if (c.O && (c.O.dead || !c.O.live)) { c.O = null; c.free = true; }
      if (c.O) { const T = c.O.T, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); c.x = T.x + sn * c.f + cs * c.l; c.z = T.z + cs * c.f - sn * c.l; c.y = T.y + c.up; }
      else { c.vy -= 26 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; if (Pit.on) { const a = c.x - PIT.X, b = c.z - PIT.Z, d = Math.hypot(a, b); if (d > PIT.R - 1 && d < PIT.R + 12) { c.x = PIT.X + a / d * (PIT.R - 1); c.z = PIT.Z + b / d * (PIT.R - 1); } } const g = groundAt(c.x, c.z) + .35; if (c.y < g) { c.y = g; c.vx = c.vy = c.vz = 0; } }
      const left = c.at - t, blink = Math.sin(t * (left < .7 ? 45 : 20)) > 0; if (left <= 0) { this.lose(c); this.burst(c); return false; }
      const far = Math.hypot(c.x - truck.x, c.z - truck.z), show = far < 280; c.m.visible = show; c.ring.visible = show && (left < 1.2 || blink); if (!show) return true; c.m.position.set(c.x, c.y, c.z); c.m.material = shotMat(blink ? '#fff3c4' : c.G.color); if (Math.hypot(c.x - c.rx, c.z - c.rz) > .15) { c.rx = c.x; c.rz = c.z; c.ring.geometry.shape(c.x, c.z, c.G.radius); c.ring.position.set(c.x, 0, c.z); }
      if (t > c.beep) { c.beep = t + (left < .7 ? .1 : .28); const near = c.O === Me ? 1 : clamp(1 - far / 70, 0, 1); if (near) Sound.blip('square', 1150, 1150, .04, .12 * near); } return true;
    });
    this.fires = this.fires.filter(f => {
      if (t > f.to) { this.out(f); return false; } const r = f.G.pool, show = Math.hypot(f.x - truck.x, f.z - truck.z) < 220; f.oil.visible = f.edge.visible = show; if (show && (f.tick += dt * 34) > 1) { f.tick = 0; const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r * .85, x = f.x + Math.sin(a) * d, z = f.z + Math.cos(a) * d; spark(x, groundAt(x, z) + .3, z, 1.5 + Math.random()); }
      for (const O of L) if (O !== f.F && !O.dead && !on(O, 'safe') && Math.abs(O.T.x - f.x) < 12 && Math.abs(O.T.z - f.z) < 12 && O.T.y < groundAt(O.T.x, O.T.z) + 1 && overCar(O, f.x, f.z) < r - .3) this.ignite(O, f.F, 1); return true;
    });
    for (const O of L) { if (!on(O, 'burn')) { O.burnNext = 0; continue; } const G = O.burnBy?.V?.gun; if (G?.burn && t >= O.burnNext) { O.burnNext += .5; Battle.hurt(O, G.burn * .5 * this.share(O.burnBy), O.burnBy.id, 'gun'); } }
    for (const O of Battle.fighters()) if (!O.dead && on(O, 'burn') && Math.random() < dt * 22 && Math.hypot(O.T.x - truck.x, O.T.z - truck.z) < 220) spark(O.T.x + (Math.random() - .5) * 2, O.T.y + 1.2 + Math.random(), O.T.z + (Math.random() - .5) * 2, 1.1);
  },
};
/* ---- what your shots did, also when the car is out of sight: a cross and the damage at the pointer. The arrow at the edge of the screen is the car's own label ---- */
const Mark = {
  sum: 0, at: -9, dead: false, shield: false, beep: 0,
  hit(F, d, dead, shield) {
    const t = now(); if (F && !dead) { F.lost = t - (F.lostAt ?? -9) < 1.2 ? F.lost + d : d; } if (F) F.lostAt = t; if (this.dead && !dead && t - this.at < .9) return; this.sum = t - this.at < .8 && !this.dead ? this.sum + d : d; this.at = t; this.dead = dead; this.shield = shield; if (t < this.beep && !dead) return; this.beep = t + .09;
    if (dead) { Sound.blip('square', 520, 520, .09, .16); Sound.blip('square', 780, 780, .16, .16, .09); } else { const k = clamp(d / 40, 0, 1); Sound.blip('square', 1500 - k * 700, 1100 - k * 600, .045 + k * .05, .07 + k * .09); }
  },
  draw() {
    const e = $('mark'), age = now() - this.at, life = this.dead ? 1.3 : .8, show = age < life && game.mode === 'play' && !BigMap.open; if (e.hidden === show) e.hidden = !show; if (!show) return; const [x, y] = Guns.seen ? Guns.mouse : [innerWidth / 2, innerHeight * .4], big = (this.dead ? 1.5 : 1) * (1 + .45 * Math.max(0, 1 - age / .12));
    e.className = this.dead ? 'dead' : this.shield ? 'shield' : ''; e.style.opacity = clamp((life - age) / .3, 0, 1); e.style.transform = `translate(${x}px, ${y}px)`; e.firstChild.style.transform = `translate(-50%, -50%) scale(${big.toFixed(2)})`; setText(e.lastChild, this.dead ? 'Wrecked' : '-' + Math.max(1, Math.round(this.sum)));
  },
};


const Hud = {
  t: 0, hit: 0, beep: 0,
  cross() {                                    // the crosshair: ring = heat, red = on a car, flash = hit
    const show = game.mode === 'play' && Guns.seen && !BigMap.open && !Me.dead, e = $('cross'); if (e.hidden === show) { e.hidden = !show; document.body.classList.toggle('aiming', show); } if (!show) return; const t = now(), hot = Me.lock[0] > t, k = hot ? (Me.lock[0] - t) / Me.V.gun.cool : Me.heat[0];
    e.style.transform = `translate(${Guns.mouse[0]}px, ${Guns.mouse[1]}px)`; e.style.setProperty('--k', (k * 360).toFixed(0) + 'deg'); e.className = (hot ? 'hot ' : '') + (Guns.lockOn ? 'lock ' : '') + (t - Guns.hitAt < .12 ? 'hit' : '');
  },
  update(dt) {
    if (game.mode !== 'play') return; const t = now(); this.hit *= Math.exp(-5 * dt); $('hurt').style.opacity = (Math.max(this.hit * .8, Me.hp < Me.max * .3 && !Me.dead ? .22 + .12 * Math.sin(t * 6) : 0)).toFixed(2); this.sand = (this.sand || 0) + ((Me.blind && !Me.dead ? 1 : 0) - (this.sand || 0)) * damp(6, dt); $('sand').style.opacity = (this.sand * .96).toFixed(2);
    const lost = Race.on && M.ph === 'race' && !Me.dead && !Race.done(Me), offT = lost && Me.off > .8 ? Math.max(0, R$.offSeconds - Me.off) : -1, wrong = lost && offT < 0 && Me.wrong > 1.2, inc = Me.dead || offT >= 0 || wrong ? null : Battle.missiles.filter(m => m.to === Me.id).sort((a, b) => a.d - b.d)[0]; const can = !Me.dead && offT < 0 && !wrong && Hazard.cans.some(c => c.O === Me); if (can) { setText($('warn'), `Canister on you! ${[BINDS.rollL, BINDS.rollR].map(b => keyName(b[0] || b[1])).filter(Boolean).join(' or ')}`); $('warn').classList.add('now'); } $('warn').hidden = !can && !inc && offT < 0 && !wrong; if (offT >= 0 || wrong) { $('warn').classList.toggle('now', offT === 0); setText($('warn'), wrong ? 'Wrong way' : `${Me.cut ? 'You cut the track, go back' : 'Back on the track'}${offT > 0 ? ': ' + Math.ceil(offT) : '!'}`); if (offT >= 0 && (this.beep -= dt) < 0) { this.beep = offT > 0 ? .5 : .16; Sound.blip('square', offT > 0 ? 900 : 1500, 800, .05, .11); } } if (inc && !can) { const close = !inc.sky && inc.d < B$.missileSpeed * .8; setText($('warn'), close ? 'Nitro now!' : 'Missile incoming'); $('warn').classList.toggle('now', close); if ((this.beep -= dt) < 0) { this.beep = clamp(inc.d / 170, .07, .6); Sound.blip('square', close ? 1500 : 1050, 1000, .05, .13); } }
    if ((this.t -= dt) > 0) return; this.t = .1; const inside = Battle.inZone(Me), z = `Zone ${M.i + 1} of ${B$.zones}`, left = Math.ceil(M.t); let a = '', hot = inside;
    if (M.ph === 'start') { a = Pit.on ? 'The arena opens in' : Race.on ? 'The race starts in' : 'Race to zone 1 starts in'; if (left !== this.count && left <= 3 && left > 0) { this.count = left; toast(String(left), 1); Sound.blip('square', 520, 500, .12, .14); } } else if (M.ph === 'end') { const w = Battle.byId(M.w); a = M.w === Me.id ? 'You win!' : w ? `${w.name} wins` : 'Match over'; } else if (Race.on) { const p = M.r[Me.id], W = Me.wait && Race.order()[0] || Me; hot = false; a = p ? `Finished ${ord(p)}` : Object.keys(M.r).length ? `Lap ${Race.lap(W)} of ${R$.laps}. Race ends in` : `Lap ${Race.lap(W)} of ${R$.laps}`; } else if (Pit.on) { const L = Battle.table()[0]; hot = M.t < 30; a = !L || !Battle.kills(L.id) ? 'Wreck everyone' : L === Me ? 'You lead' : `${L.name} leads with ${Battle.kills(L.id)}`; } else a = Me.dead ? z : z + ': ' + (Me.losing ? 'losing points, get back in' : inside ? 'wreck them' : M.ph === 'race' && !M.r[Me.id] ? 'get there first' : 'get in the zone');
    setText($('mTitle'), a); setText($('mTime'), mmss(Race.on && M.ph === 'race' ? Race.clock() : M.t + .99)); $('guns').classList.toggle('locked', on(Me, 'safe') && !Me.dead && M.ph !== 'start'); $('match').classList.toggle('hot', hot); $('match').classList.toggle('lose', !!Me.losing); $('score').classList.toggle('lose', !!Me.losing); this.board(); { const H = M.h && M.ph !== 'end' && Battle.byId(M.h), e = $('bty'); e.hidden = !H || Pit.on; if (H && !Pit.on) { setText(e.firstChild, H === Me ? 'Bounty on you' : `Bounty on ${H.name}`); setText(e.lastChild, '+' + Battle.bounty()); e.classList.toggle('me', H === Me); } }
    { const o = ord(Battle.rank(Me.id)), R = $('rank').children, k = Battle.kills(Me.id), P = $('pips'); setText(R[0], o.slice(0, -2)); setText(R[1], o.slice(-2)); setText(R[2], '/' + (Race.on ? Race.order() : Battle.fighters()).length); setText($('best'), Race.on || Pit.on ? Race.tally(Me) : `${k} wreck${k === 1 ? '' : 's'}`); document.body.classList.toggle('lap', Race.on || Pit.on); const steps = Pit.on ? 0 : Race.on ? R$.laps : B$.zones, step = Race.on ? M.r[Me.id] ? 9 : Race.lap(Me) - 1 : M.i; while (P.children.length > steps) P.lastChild.remove(); while (P.children.length < steps) P.append(document.createElement('i')); [...P.children].forEach((e, i) => { const c = M.ph === 'end' || i < step ? 'done' : i === step && M.ph !== 'start' ? 'now' : ''; if (e.className !== c) e.className = c; }); } $('hp').style.transform = `scaleX(${clamp(Me.hp / Me.max, 0, 1).toFixed(3)})`; $('hp').style.background = Me.hp < Me.max * .3 ? '#d8412f' : Me.hp < Me.max * .6 ? '#e0a01e' : '#57b66b'; { const sh = on(Me, 'shield') ? Me.sh : 0; setText($('hpn'), String(Math.ceil(Math.max(0, Me.hp))) + (sh ? ` +${Math.ceil(sh)}` : '')); $('shp').style.transform = `scaleX(${clamp(sh / (Me.max * B$.shieldShare), 0, 1).toFixed(3)})`; $('hpbar').classList.toggle('shielded', sh > 0); }
    const S = $('slots').children, cd = B$.cooldown ? clamp((Me.cool - t) / B$.cooldown, 0, 1) : 0; for (let i = 0; i < S.length; i++) { const e = S[i], k = Me.slots[i]; if (e.k !== k) { e.k = k; e.firstChild.src = icon(k); } e.classList.toggle('has', !!k); e.lastChild.style.transform = `scaleY(${k ? cd.toFixed(2) : 0})`; } [...$('guns').children].forEach((e, i) => { const q = Me.V.gun, hot = Me.lock[i] > t; e.classList.toggle('on', t - (Me.firedAt[i] ?? -9) < .25); e.classList.toggle('hot', hot); setText(e.children[1], hot ? (Me.lock[i] - t).toFixed(1) : String(Math.round((1 - Me.heat[i]) * q.shots))); e.children[2].style.transform = `scaleX(${(hot ? 1 - (Me.lock[i] - t) / q.cool : 1 - Me.heat[i]).toFixed(3)})`; });
    setText($('pName'), Me.dead ? '' : on(Me, 'jam') ? 'Lights out!' : Me.lock[0] > t ? `${Me.V.gun.name} overheated` : t < this.tipTo ? this.tip : M.ph !== 'start' && on(Me, 'safe') && !Race.done(Me) ? `Ghost: ${Math.max(1, Math.ceil(Me.fx.safe - t))}` : on(Me, 'shield') ? `Shield: ${Math.max(1, Math.ceil(Me.fx.shield - t))}` : on(Me, 'burn') ? 'On fire' : Me.slots[0] && !Race.done(Me) && load('shielded', 0) < 4 ? `${keyName(BINDS.shield[0] || BINDS.shield[1])}: shield for ${B$.shieldSeconds} seconds` : '');
    document.body.classList.toggle('dead', Me.dead); document.body.classList.toggle('over', M.ph === 'end'); const e = $('dead'); e.hidden = !Me.dead || M.ph === 'end'; if (Me.dead) { const S = Battle.watching && Battle.byId(Battle.watching), n = Me.wait ? `You join ${Lobby.when()}` : `Back in ${Math.max(0, Math.ceil(Me.wake - t))}`; e.classList.toggle('tv', !!S); setText($('deadA'), S ? `Watching ${S.name}` : Me.wait ? 'Waiting' : 'Wrecked'); setText($('deadB'), S ? `${n}. ${document.body.classList.contains('touch') ? 'Tap' : 'Click'} for the next driver` : n); }
    for (const id of ['speedo', 'mine']) $(id).style.visibility = Me.dead ? 'hidden' : '';
  },
  board() {                                    // final standings
    const e = $('board'), show = M.ph === 'end'; if (e.hidden === show) e.hidden = !show; if (!show) return; const L = Battle.table().filter(F => !(F === Me && Me.wait) && !(Race.on && !M.r[F.id])).slice(0, 8), ol = e.lastChild, w = Battle.byId(M.w); setText(e.firstChild, M.w === Me.id ? 'You win!' : w ? `${w.name} wins` : 'Match over'); while (ol.children.length > L.length) ol.lastChild.remove();
    L.forEach((F, i) => { let r = ol.children[i]; if (!r) { r = document.createElement('li'); for (const t of ['span', 'i', 'b', 'small', 'em']) r.append(document.createElement(t)); ol.append(r); } const [n, dot, nm, kl, p] = r.children; setText(n, ord(i + 1)); dot.style.background = PAINTS[F.paint]; setText(nm, F === Me ? 'You' : F.name); setText(kl, Race.on || Pit.on ? Race.tally(F) : `${Battle.kills(F.id)} wreck${Battle.kills(F.id) === 1 ? '' : 's'}`); setText(p, Race.on || Pit.on ? '' : String(Battle.points(F.id))); r.className = F === Me ? 'me' : ''; });
  },
  pointer() {                                  // the way to the zone while you are outside it
    const e = $('goal'), race = Race.on, lost = race && M.ph === 'race' && Me.off > .8 && !Race.done(Me) && Me.prog !== null, at = race ? lost ? Me.spot || lapAt(Me.prog + 12) : null : M.f, far = race ? lost ? Math.hypot(at[0] - truck.x, at[1] - truck.z) : 0 : Battle.toZone(truck), show = game.mode === 'play' && !BigMap.open && !Me.dead && !!at && M.ph !== 'end' && far > 0; e.hidden = !show; if (!show) return;
    const [x, z] = at, w = innerWidth, h = innerHeight; tmpP.set(x, groundAt(x, z) + 7, z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const back = tmpS.z > -1; tmpP.project(camera); let a = tmpP.x, b = tmpP.y; if (back) { a = -a * 5; b = -Math.abs(b) * 5 - 2; }
    const m = Math.max(Math.abs(a) / (1 - Math.min(620 / w, .5)), Math.abs(b) / (1 - Math.min(330 / h, .62))), off = m > 1; if (off) { a /= m; b /= m; } e.firstChild.style.transform = `rotate(${(off ? Math.atan2(a * w, b * h) : Math.PI).toFixed(2)}rad)`; e.style.background = Me.losing || race ? '#b3301f' : '#d9791a'; setText(e.lastChild, race ? `Track, ${fmtD(far)}` : `Zone ${M.i + 1}, ${fmtD(far)}`); e.style.transform = `translate(${((a + 1) / 2 * w).toFixed(1)}px, ${((1 - b) / 2 * h).toFixed(1)}px) translate(-50%, -50%)`;
  },
  labels() {   this.pointer(); Mark.draw();                                 // health and speech over every car
    for (const F of [...Net.players.values(), ...Battle.bots.values(), Me]) { const L = F.label, q = L?.children; if (!q || L.hidden) continue; const [, , hp, sl, say] = q, talk = F.lineTo > now() ? F.line : ''; if (say.textContent !== talk) say.textContent = talk; say.hidden = !talk; if (F.me) continue; L.classList.toggle('mine', F.shownTo > now()); const sh = on(F, 'shield') && F.sh > 0, w = `scaleX(${clamp(sh ? F.sh / (F.max * B$.shieldShare) : F.hp / F.max, 0, 1).toFixed(2)})`, col = sh ? '#5fc0ff' : F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90'; if (hp.w !== w + col) { hp.w = w + col; hp.firstChild.style.transform = w; hp.firstChild.style.background = col; } const k = F.gun || 0; if (sl.k !== k) { sl.k = k; sl.className = ''; sl.firstChild.src = GUN_ICON[k]; } }
  },
};

/* ===== 16. MAIN LOOP ================================================================ */
const perf = { n: 0, sum: 0 };
let last = performance.now(), acc = 0;
const STEP = 1 / 120;                          // physics runs at a fixed rate, whatever the display does
function advance(dt) {                         // one frame of game time
  uTime.value += dt; if (game.mode === 'title') { input.throttle = input.steer = 0; input.brake = 0; input.hand = true; input.boost = false; } else { readInput(); Move.mine(); }
  acc += dt; while (acc >= STEP) { if (!Me.dead && !Battle.held()) { Nitro.step(STEP); Move.before(Me, STEP); stepTruck(STEP, input); Move.after(Me, STEP); } acc -= STEP; }
  if (!Me.dead) { poseTruck(truck, rig, dt); Dust.fromTruck(truck, dt); } Net.update(dt); if (game.mode === 'play') Battle.update(dt); else { M.t -= dt; Fx.update(dt); Lobby.update(dt); } Track.update(dt, uTime.value); Pit.update(dt, uTime.value); Smash.update(dt); Dust.update(dt); if (!Me.dead) Tracks.update(truck); Birds.update(dt, uTime.value);
  if (game.mode === 'play') { if (!Me.dead) updateScore(dt); updateHUD(); }
  updateChunks(false); updateCamera(dt, uTime.value); Sound.update(dt, game.mode === 'play' && !Me.dead);
}
let fps = load('fps', CONFIG.frameRate), idle = false; if (![30, 60, 0].includes(fps)) fps = CONFIG.frameRate;   // 0 = as fast as the screen
addEventListener('blur', () => { idle = true; }); addEventListener('focus', () => { idle = false; });
function frame(now) {
  requestAnimationFrame(frame);
  const cap = game.mode === 'pause' ? 12 : game.mode === 'title' || idle ? 30 : fps; if (cap && now - last < 1000 / cap - 5.7) return;   // skip screen refreshes that aren't needed. The margin copes with uneven timing and 75 and 90 Hz screens
  const raw = (now - last) / 1000; last = now;
  if (game.mode !== 'pause') {
    advance(clamp(raw, 0, 0.05));
    if (CONFIG.autoResolution && game.mode === 'play' && !idle && raw < .25 && ++perf.n > 60) {   // skip the first second, then judge 90-frame averages
      perf.sum += raw; if (perf.n >= 150) { if (perf.sum / 90 > (cap === 30 ? 1 / 24 : 1 / 42) && resScale > .55) { resScale *= .85; resize(); } perf.n = 60; perf.sum = 0; }
    }
  }
  else Net.update(clamp(raw, 0, .05));          // friends keep moving while you are paused
  Net.placeLabels(); Hud.cross(); cullItems(); renderer.render(scene, camera);
}

Birds.init(); Dust.init(); Tracks.init(); Smash.init(); Battle.init(); Track.init(); LapArt.init(); Pit.init();
cam.view = viewOf();
const HOME = (c => [...fromCamp(c, ...CONFIG.world.titleSpot), c.yaw + .6])(SITES[0]); Object.assign(truck, { x: HOME[0], z: HOME[1], yaw: HOME[2] });   // the start screen is a garage in the open
setQuality(quality); thumbs(); updateChunks(true); setTruck(truck.x, truck.z, truck.yaw); Sound.mute(!!load('mute', 0));

$('bResume').onclick = resume;
$('bQuit').onclick = () => Lobby.leave();
cam.mouse = load('mousecam', 1); CONFIG.steering.help = load('help', 1);
$('bPause').onclick = pause; [...$('guns').children].forEach((b, i) => { b.firstChild.src = GUN_ICON[i]; }); Net.bindUI(); $('map').onclick = () => BigMap.show(true); $('bMapClose').onclick = () => BigMap.show(false); 
$('bMute').onclick = e => { Sound.mute(!Sound.muted); e.currentTarget.blur(); };
if (game.best.score) $('bestStart').textContent = `Best stunt score: ${fmt(game.best.score)}`;
$('bPublic').disabled = false; Menu.start(); Lobby.bind();
window.GAME = { Hazard, Move, Nitro, Mark, BOX, hitCar, farFrom, touchCars, Pit, PIT, P$, SPOTS,  Help, Controls, BINDS, Full, MAC, act, ACTIONS, Track, cutAt, lapMain, lapCut, LAP, lapAt, lapNear, Race, R$, Lobby, cull: () => { cullAll(); cullItems(); }, frame, Guns, G$, Net, Battle, M, Me, Bot, Hud, Pick, SPOTS, SITES, OBST, lying, Sound, Waves, now, POWERS, on, CONFIG, truck, game, cam, input, keys, renderer, advance, chunks, loaded, scene, camera, travelTo, CAMPS, BIOMES, RAMPS, ROADS, PROPS, BigMap, Smash, Stunts, groundAt, inland, heightFn, campAt, roadNear, fromCamp, VEH, car: () => car, HALF };   // handy in the browser console
requestAnimationFrame(frame); Net.start();
