const CONFIG = {
  truck: {
    topSpeed: 132,          // km/h on packed sand
    boostSpeed: 178,        // km/h with boost held
    reverseSpeed: 46,       // km/h
    engine: 13,             // acceleration, m/s^2
    boostEngine: 13,        // extra acceleration while boosting
    pace: 0.62,             // top speeds of every vehicle times this. The table below keeps their differences
    acceleration: 1.6,      // multiplies the engine of every vehicle (1 = calm, 2 = violent)
    weightAccel: 0.38,      // how much a vehicle's weight changes its acceleration: light ones launch, heavy ones crawl (0 = all the same)
    brake: 40,              // m/s^2
    momentum: 26,           // km/h that the heaviest vehicle adds to its top speed by keeping its foot down; light ones add almost nothing
    coastDrag: 0.6,        // how quickly it slows when you lift off
    gravity: 22,            // higher = heavier, shorter jumps
    bounce: 0.3,            // rebound off things that don't break
  },
  steering: {
    slowTurn: 3.1,          // turn rate at low speed, rad/s
    sideForce: 54,          // hardest cornering, m/s2: the faster you go, the calmer the wheel
    help: 1,                // steering help in a Death race: follows the bend a little and holds you in at the edges (0 = none). Players can switch it off
    response: 17,           // how quickly the truck answers the wheel
    wheelAngle: 0.52,       // visible front wheel angle
    selfAlign: 1.15,        // pulls the nose back to the direction of travel (higher = more forgiving)
  },
  drift: {
    grip: 1.7,             // sideways grip while sliding. LOWER = LOOSER, longer drifts
    handbrakeTurn: 1.75,    // extra turn rate with the handbrake on
    carry: 0.85,            // sideways speed turned back into forward speed (0..1)
    minAngle: 0.25,         // slide angle that counts as a drift, rad
    points: 1.6,            // score for sliding
  },
  // Pick one on the start or pause screen. top and boost in km/h, weight in tonnes (heavier accelerates slower, rams and smashes
  // and shoves better), grip and turn multiply the road holding and steering, air = how fast it spins and flips.
  // wb, tw, wr, tyre: half wheelbase, half track, wheel radius, tyre width. hull, rad: collision circles. view: camera distance
  vehicles: {
    Pickup:      { type: 'Truck', note: 'Good at everything',              top: 132, boost: 178, weight: 2.2, grip: 1.00, turn: 1.00, air: 1.00, wb: 1.55, tw: 0.95, wr: 0.50, tyre: 0.36, hull: [1.35, -1.35], rad: 1.08, pitch: 1.0, view: 1.0 },
    Rig:         { type: 'Truck', note: 'Slow to turn, hard to stop',      top: 118, boost: 156, weight: 8.0, grip: 1.05, turn: 0.72, air: 0.70, wb: 2.75, tw: 1.02, wr: 0.62, tyre: 0.46, hull: [3.0, 1.0, -1.0, -3.0], rad: 1.3, pitch: 0.62, view: 1.38, six: true },
    Brute:       { type: 'Truck', note: 'Rolls over rocks and fences',     top: 120, boost: 160, weight: 4.2, grip: 0.95, turn: 1.00, air: 0.95, wb: 1.60, tw: 1.18, wr: 0.88, tyre: 0.72, hull: [1.4, -1.4], rad: 1.4, pitch: 0.78, view: 1.12, crush: 0.45 },
    Interceptor: { type: 'Car',   note: 'Fastest, loves to slide',         top: 158, boost: 214, weight: 1.6, grip: 0.86, turn: 1.05, air: 1.05, wb: 1.45, tw: 0.90, wr: 0.44, tyre: 0.38, hull: [1.3, -1.3], rad: 1.02, pitch: 0.9, view: 0.95 },
    Scrapper:    { type: 'Car',   note: 'Armoured, built for ramming',     top: 138, boost: 184, weight: 3.0, grip: 1.10, turn: 1.02, air: 0.95, wb: 1.45, tw: 0.88, wr: 0.44, tyre: 0.32, hull: [1.4, -1.3], rad: 1.08, pitch: 1.1, view: 0.97 },
    Rally:       { type: 'Car',   note: 'Sticks to the sand, turns fast',  top: 146, boost: 194, weight: 1.4, grip: 1.32, turn: 1.14, air: 1.10, wb: 1.35, tw: 0.90, wr: 0.47, tyre: 0.32, hull: [1.2, -1.2], rad: 1.04, pitch: 1.25, view: 0.93 },
    Hotrod:      { type: 'Car',   note: 'Rockets off the line, slippery',  top: 150, boost: 206, weight: 1.3, grip: 0.78, turn: 1.00, air: 1.10, wb: 1.65, tw: 0.95, wr: 0.58, wrF: 0.42, tyre: 0.52, hull: [1.4, -1.3], rad: 1.02, pitch: 0.8, view: 0.96 },
    Hearse:      { type: 'Car',   note: 'Long, calm, carries a coffin',    top: 136, boost: 190, weight: 2.6, grip: 0.98, turn: 0.90, air: 0.90, wb: 1.78, tw: 0.90, wr: 0.46, tyre: 0.34, hull: [1.9, 0, -1.9], rad: 1.06, pitch: 0.75, view: 1.05 },
    Camper:      { type: 'Truck', note: 'Tall holiday van, soft and bouncy', top: 124, boost: 168, weight: 2.8, grip: 0.95, turn: 1.04, air: 1.15, wb: 1.35, tw: 0.90, wr: 0.48, tyre: 0.34, hull: [1.25, -1.25], rad: 1.12, pitch: 1.4, view: 1.04 },
    Bus:         { type: 'Truck', note: 'Huge and tough, corners like a house', top: 112, boost: 150, weight: 9.5, grip: 1.00, turn: 0.66, air: 0.60, wb: 2.45, tw: 1.06, wr: 0.60, tyre: 0.42, hull: [3.1, 1.0, -1.0, -3.1], rad: 1.38, pitch: 0.55, view: 1.42 },
    Buggy:       { type: 'Car',   note: 'Light, spins and flips fastest',  top: 140, boost: 186, weight: 0.9, grip: 1.12, turn: 1.18, air: 1.38, wb: 1.35, tw: 0.98, wr: 0.54, wrF: 0.42, tyre: 0.44, hull: [1.0, -1.0], rad: 1.05, pitch: 1.35, view: 0.9 },
  },
  hop: {                    // the dodge: one key and a direction. A short hop with a roll or a flip, no flying
    up: 6.4, side: 13, ahead: 10, back: 12, straight: 7.2,   // m/s: upwards, sideways, forward, backward, upwards without a direction
    seconds: .46, rest: 1.3, // length of the roll, time after landing until the next one
    evade: .7,              // a homing missile loses you this many seconds after a dodge
  },
  air: {                    // tricks while airborne
    spin: 4.2,              // steer: turning speed, rad/s
    flip: 7.6,              // Space: front flip (hold brake for a back flip)
    roll: 7.6,              // Space + steer: barrel roll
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
    easy: .8, tough: 2.3,  // m/s needed to break something = easy + tough x square root of its weight
    slow: 1.0,              // speed lost to heavy things (0 = none, 2 = twice as heavy)
    fling: 1.0,             // how far light things fly
    respawnSeconds: 90,     // smashed things come back when nobody is near
  },
  // grip = sideways grip, drag = slowdown, speed = share of top speed, color = dust
  surfaces: {
    trail: { name: 'Packed trail',  grip: 12, drag: 0.00, speed: 1.00, dust: 0.75, color: [.97, .85, .65] },
    ramp:  { name: 'Ramp',          grip: 11, drag: 0.00, speed: 1.00, dust: 0.00, color: [.8, .7, .6] },
    sand:  { name: 'Loose sand',    grip: 8.5, drag: 0.03, speed: 0.95, dust: 1.00, color: [.98, .88, .69] },
    pan:   { name: 'Hard pan',      grip: 11, drag: 0.00, speed: 1.05, dust: 0.60, color: [.99, .91, .75] },
    wet:   { name: 'Wet sand',      grip: 7.8, drag: 0.00, speed: 1.00, dust: 0.05, color: [.8, .7, .55] },
    water: { name: 'Shallow water', grip: 4.2, drag: 0.55, speed: 0.62, dust: 0.00, color: [1, 1, 1] },
  },
  boost: { seconds: 4 },    // a full nitro bar lasts this long. It only fills from fighting, drifting and stunts
  guns: {                   // left mouse button: minigun, right button: missiles. shots = how many until it overheats
    minigun:  { shots: 100, rate: 14, cooldown: 6, damage: 1.2, range: 95, spread: .02, breaks: 1.0 },   // rate = shots per second, breaks = heaviest thing bullets can smash, tonnes
    launcher: { shots: 5, rate: 1.7, cooldown: 6, damage: 17, range: 130, speed: 72, radius: 6 },
    coolDelay: 1.2, coolSeconds: 5,                      // not firing for coolDelay seconds starts to cool a gun; a hot one needs this long
    botDamage: 0.4,         // share of the damage computer drivers do with guns
  },
  battle: {
    zones: 5,               // zones in a match
    startSeconds: 8,        // countdown on the starting grid
    raceSeconds: 70, fightSeconds: 50, endSeconds: 16,   // time to reach a zone, time to fight in it, final standings
    zoneRadius: 240, travel: 1500,                       // metres; how far one battleground is from the next
    arrive: [100, 60, 40, 25, 15],                       // points for the 1st, 2nd, 3rd... car in the zone
    killZone: 50, killRoad: 20,                          // points for wrecking a car: in the zone, on the way there
    bounty: 50, bountyStep: 25, bountyMax: 200, bountyFrom: 2,   // extra points for wrecking the driver with the most wrecks: to start with, more for each wreck since they were last wrecked, at most; wrecks needed to get one
    drain: 2,               // points lost per second outside the zone
    outGrace: 1.5, spawnGrace: 12,                       // seconds before that starts: after sliding out, after coming back from a wreck
    respawnSeconds: 1.5, afterSeconds: 3,                 // wrecked cars come back after this, and are ghosts for this long: they drive, but cannot shoot, be shot or be rammed
    lockSeconds: .8, lockRange: 200, carry: 2,           // homing missile: hold the button this long, metres, how many you can carry
    cooldown: 0,            // seconds between two powers
    fillTo: 6,              // computer drivers fill the island up to this many cars (0 = none)
    botSkill: 0.6,          // 0 = harmless, 1 = nasty
    nitroStart: 0.33, nitroGain: 1.0, dodgeWindow: 1.0,  // hit nitro this many seconds before a missile lands to dodge it
    pickupSeconds: 8, pickupGap: 62,                     // seconds until something new lies there, metres between them in the open
    fixShare: .4, superSeconds: 3, superSpeed: 1.2,                    // Super nitro: this many times the normal nitro speed
    health: { Pickup: 100, Rig: 160, Brute: 130, Interceptor: 85, Scrapper: 125, Buggy: 80, Rally: 90, Hotrod: 85, Hearse: 115, Camper: 115, Bus: 180 },
    ramDamage: 2.1, ramFrom: 3.4, ramMax: 45, botRam: 0.6, // health per m/s of impact above ramFrom, most one hit can take, share for computer drivers
    missileDamage: 38, drumDamage: 34, missileRadius: 10, missileSpeed: 50, missileTurn: 2.1,
    ghostSeconds: 5, pushRadius: 25, pushTo: 50, pushSlow: 2, mushRadius: 5, mushSeconds: 5, hookRange: 55,
    shieldSeconds: 6, jamRadius: 30, jamSeconds: 3, cloudRadius: 17, cloudSeconds: 6, drumSeconds: 40,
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
  last: {                   // Last man standing: a few lives each in one big stretch of desert, whoever is left at the end wins
    lives: 3, cars: 8,
    seconds: 420, endSeconds: 14, lateSeconds: 15,       // longest match, final standings, how long you can still drop in
    alone: 30,              // seconds the computer drivers get to finish once every person is out
    ring: .6,               // where the cars start, share of the way from the middle to the edge
  },
  race: {                   // Death race: laps of the track round the Scrap Arena
    laps: 3, width: 44,     // metres from edge to edge
    offSeconds: 5,          // seconds off the track before homing missiles come down on you
    skyEvery: 2.5, skyDamage: 0.35,                      // seconds between them, share of your full health each one takes
    gunsAt: .25,            // guns go live when the first car has done this share of a lap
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
const V=CONFIG.vehicles;console.log(JSON.stringify({v:V,o:Object.keys(V).sort((a,b)=>(V[a].type==='Car')-(V[b].type==='Car')),t:CONFIG.truck,s:CONFIG.steering,h:CONFIG.battle.health,hop:CONFIG.hop}))