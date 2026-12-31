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
      beat: "A canister on you? Roll or shove with Q or E within a second. On the ground? Drive on",
      gun: { name: "Canister toss", text: "A canister that sticks. It bursts after 1 second on a car, 2 seconds on the ground. A roll or shove shakes it off", kind: "can", damage: 117, count: 1, burst: 1, rate: 0.8, spread: 0.02, speed: 38, range: 55, radius: 7, fuse: 2, fuseCar: 1, shots: 4, cool: 3.5, swing: 4.5, kick: 1, push: 8, size: 0.42, color: "#c8321f", sound: ["launch", 0.6, 0.8] } },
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
    trail: { name: 'Packed trail',  grip: 7.4, drag: 0.00, speed: 1.00, dust: 0.75, color: [.84, .65, .47] },
    ramp:  { name: 'Ramp',          grip: 6.6, drag: 0.00, speed: 1.00, dust: 0.00, color: [.8, .7, .6] },
    sand:  { name: 'Loose sand',    grip: 3.1, drag: 0.06, speed: 0.90, dust: 1.00, color: [.88, .68, .49] },
    pan:   { name: 'Hard pan',      grip: 5.2, drag: 0.00, speed: 1.05, dust: 0.60, color: [.90, .71, .52] },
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
  // fuse, fuseCar = seconds until a canister bursts on the ground and on a car, burn, burnFor = damage per second and seconds on fire, pool, poolFor = size and seconds of burning oil on the ground
  guns: {
    botDamage: 1,           // share of the damage computer drivers do with guns
  },
  battle: {
    zones: 5,               // zones in a match
    startSeconds: 3,        // countdown on the starting grid. The guns are live from the first second
    raceSeconds: 70, fightSeconds: 50, endSeconds: 15,   // time to reach a zone, time to fight in it, final standings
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
    pickupSeconds: 25, pickupGap: 62,                    // seconds until something new lies there, metres between them in the open
    fixShare: .25, superSeconds: 3, superSpeed: 1.2,     // repair: share of the full health. Boost pads: this many times the normal nitro speed
    ramDamage: 1.35, ramFrom: 5, ramMax: 45, botRam: 1, // health per m/s of impact above ramFrom, most one hit can take (both times the ram power of the car), share for computer drivers
    missileDamage: 38, drumDamage: 34, missileRadius: 10, missileSpeed: 66, missileTurn: 2.6,
    // a shield is a second layer of health for shieldSeconds, this share of the car's full health. Everything hits the shield first
    ghostSeconds: 5, pushRadius: 25, pushTo: 50, pushSlow: 2, mushRadius: 5, mushSeconds: 5, hookRange: 55,
    shieldSeconds: 5, shieldShare: .5, jamRadius: 30, jamSeconds: 3, cloudRadius: 17, cloudSeconds: 6, drumSeconds: 40,
  },
  camera: {
    zoom: 1.0,              // LOWER = CLOSER (0.7 is close, 1.4 is far)
    views: [                // chosen in Settings (metres)
      { name: '3rd person',    back: 17, height: 7.6, lookAhead: 13, fov: 62, turn: 20, shift: 0, lag: 5.5, lead: .22, rise: .3 },   // turn, shift: how much the pointer moves it; lag: higher = follows quicker; lead: looks into the bend; rise: how much it climbs over buildings
      { name: 'Drone',    back: 17, height: 25, lookAhead: 5 },
      { name: 'Top down', back: 6,  height: 44, lookAhead: 5 },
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
  look: {                   // the realistic look
    sun: 5.6, sky: 1.35,    // strength of the sun and of the soft light from the sky
    mirror: .38,            // how strongly metal, glass and paint mirror the sky
    haze: .0032,            // dust hanging in the air, more = hazier in the distance
    texture: 512,           // size of the two textures drawn at the start
    markSeconds: 45,        // how long craters stay in the sand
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
    High:   { shadows: 2048, particles: 1500, pixelRatio: 1.7, range: 5, ink: false },
    Medium: { shadows: 1024, particles: 700,  pixelRatio: 1.25, range: 4, ink: false },
    Low:    { shadows: 0,    particles: 260,  pixelRatio: 1.0, range: 3, ink: false },
  },
  modes: ['pit'],           // the game modes players can choose, the first one is standard: pit = Arena, lap = Death race, zone = Zone battle
  arena: {                  // Arena: everyone against everyone in a colosseum, most points win
    at: [-690, 400], radius: 138,                        // where it stands, metres from the middle to the wall
    killPoints: 100,                                     // points for a kill. Damage gives 1 point for each health taken, shields included
    seconds: 240, endSeconds: 15, cars: 8,               // length of a match, final standings, cars on the sand
    mound: 4.2, rim: 2.6,                                // height of the hill in the middle, and of the bank along the wall
    old: { fastTurn: 1.02, trail: 5.6, turn: 75, shift: 9 },   // the earlier controls, used here only: turn rate at top speed (rad/s), grip, how far the pointer turns (degrees) and slides (metres) the drone view
    pillars: 8, lateSeconds: 20,                         // broken columns to hide behind; nobody can join in the last seconds
  },
  race: {                   // Death race: laps of the track round the Scrap Arena
    laps: 3, width: 44,     // metres from edge to edge
    offSeconds: 5,          // seconds off the track before homing missiles come down on you
    skyEvery: 2.5, skyDamage: 0.35,                      // seconds between them, share of your full health each one takes
    pace: [.12, .22, 260],  // computer drivers far ahead slow down this much, far behind they speed up this much; metres for the full effect
    maxSeconds: 580, lastSeconds: 60, endSeconds: 15,    // longest race, time the others get after the first car is home, final standings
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
console.log(JSON.stringify(CONFIG))