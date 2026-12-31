# Design notes

## Principles

- Everybody gets a fair chance to win, but has to know what they play with and against.
- Every vehicle has a clear plus and minus, and a gun that fits its character.
- Laptop and desktop only. Good picture quality, but the laptop must stay cool.
- Very little on the screen while driving. No trick log, no messages over the car, no voices.
- Handling like Rocket League without the flying: manoeuvres before top speed.

## The live game (`9a622ef`)

- Arena only; Death race and Zone battle are switched off with `CONFIG.modes`. 4 minutes, 8 cars, 276 m across.
- 1 point per damage and 100 per kill; most points win.
- Pick-ups: repair and shield (a second layer of health for 5 seconds). No missile power.
- Big guns cool down for at most 4 seconds, small guns for at least 1.5. Heat follows the power of each shot.
- Light vehicles roll with Q and E. War Rig, Bus and Brute shove with the shoulder.
- Hit boxes follow each vehicle's model: 98.5 to 100% of the shots that touch a car count.

## Balance simulation

- 100 fights of 5 minutes between computer drivers, all 11 vehicles at once. An even share of wins would be 9%.
- After the last balancing in the lab, every vehicle won 5 to 15%, with about 29 seconds per life.
- Not simulated again since: the refitted hit boxes of the detailed cars, the 1 second fuse of the Brute's canister, the bigger arena and the second guns. In four live-rule matches the Brute made 9, 7, 4 and 9 wrecks, so it may be too strong.
- Limits: an open pad and computer drivers, not people.

## Doorway arena (test)

- Six doorways, at most six cars. A wrecked car comes back in a random doorway, waits at most 4 seconds and jumps in. It cannot go back.
- The jump lands 37 to 69 m inside, depending on the vehicle.
- The wall is a bend of 16 m radius up to 68 degrees, 10 m high. All 11 vehicles can ride it near the top at about 115 to 145 km/h.
- Near the wall the camera moves the car off centre to show more of the arena.
- 13 patches of tall grass hide a car from name tags, the map, automatic aim and computer drivers. It shows again within 16 m, or for 1.6 seconds after a shot or a hit.
- Open: number of patches, the 16 m distance, computer drivers using the wall, going live.

## Two guns (test)

- Primary: a light gun like a minigun. Secondary: the heavy gun that fits the vehicle.
- Computer drivers put 20% of their shots into the rear 90 degrees, which people cannot do. Suggestion: 270 degrees for the light gun, 180 for the heavy one, the same for everybody.
- Open: the numbers, balance, sending the second gun to other players.

## Never tested

- Speed and heat on a real laptop, measured. All measurements used software rendering.
- The doorway arena and the two guns online.
