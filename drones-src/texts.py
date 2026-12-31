T={
'Pickup':("It hauled water for the farms until the wells ran dry. When the roads were gone too, the owner bolted fans into its own four tyres and lifted off. The gun comes off a crashed helicopter. It knew the way up.","Old faithful, plus four fan motors","Rust, held together by paint","Wheels, radio and licence plates"),
'Rig':("One of ten fuel tankers in the last convoy. Raiders burned the other nine and blew up the road. The crew cut six oil drums in half, put a fan in each, and the tenth one flew home over their heads.","Two diesels, six fans","Tank patched with ship steel","The road, and nine trucks"),
'Brute':("Built to crush cars at fairs. When there was nobody left to drive over, the crew turned its giant tyres flat and put blades inside. Now it can fall on people from any height.","Show engine, no silencer","Dents from 212 crushed cars","An audience"),
'Camper':("A family drove it to the coast to watch the fireworks on New Year’s Eve. The world ended on the 30th. They flew it out on four farm windmills, and they still have all of the fireworks.","Small, tired, likes the wind","Two coats of holiday paint","A holiday"),
'Bus':("It was on its way to school when the sirens started and the bridge fell. A second bus gave its roof, a fairground gave its chrome, and the driver flew every child home. It still keeps to the timetable.","Slow to lift, hard to kill","Two buses, one and a half roofs","Homework"),
'Interceptor':("The last patrol car on the highway. When the gang it was hunting took to the air, it followed. The ducts are bent from bumpers of cars it caught. Nobody knows who flies it now.","Police special, overdue for service","Nose straightened twice","Siren"),
'Scrapper':("It guarded a scrapyard and was mended with the losers. The rotors are the yard’s own saw blades, laid flat. Nobody has explained how that can fly. It gets angry when you ask.","Parts from eleven cars","More weld than metal","One matching panel"),
'Rally':("It was leading the last desert rally when the sky turned red. Nobody waved the finish flag, so it never stopped racing. The dunes kept getting higher. One day it simply did not come down.","Tuned every single night","Light, scratched, still straight","The finish line"),
'Hotrod':("Two brothers built it for one perfect quarter mile. With no straight road left, they turned the quarter mile upward. It drinks two drums of old oil a day and spits out the rest, burning.","Huge, thirsty, a little on fire","Cut down to save weight","A fuel gauge, and one brother"),
'Hearse':("It drove a whole town to the graveyard, one by one. When only the undertaker was left, he gave it golden fans. He said that everyone else had gone up as well. It has never been late.","Quiet. Too quiet","Polished every Sunday","The last passenger"),
'Buggy':("Two kids made it from a lawn mower, a bed frame, a sewing machine and the ceiling fans of an empty hotel. The sewing machine shoots needles. It is the only one here that was never a proper car.","Lawn mower, twice as fast as it should be","Bed frame, some of the springs","Doors, roof, common sense")}
for k,(a,e,b,m) in T.items():
    S,n=re.subn(r"  "+k+r": \['.*?', (\[[^\]]*\]), '.*?'\],\n",lambda x:"  %s: ['%s', %s, '%s', '%s', '%s'],\n"%(k,a,x.group(1),e,b,m),S,count=1); assert n==1,k
sub("Everyone against everyone in a colosseum for 4 minutes.","Everyone against everyone for 4 minutes, in drones built from old cars, inside a steel dome.")
sub(" In the tall grass you have no name tag and no mark on the map, until someone is within 16 m or you shoot or get hit."," The gun on the roof follows the mouse pointer, and the drone turns after it. Heavy drones turn slower. Fly through a ring of tyres for speed and nitro, and over a big fan for a free lift.")
sub("Drive over a power-up to take it","Fly through a power-up to take it"); sub("you can drive, but not shoot","you can fly, but not shoot")
sub("'Drive'], [k('gun'), 'Gun. Every vehicle has its own, the mouse aims']","'Fly to the pointer, back and sideways'], [k('brake', 'down'), 'Climb and sink'], ['<kbd>Mouse</kbd>', 'The gun follows the pointer, the drone turns after it. Esc gives the mouse back'], [k('gun'), 'Gun. Every drone has its own']")
sub("[k('brake'), 'Brake. With the wheel turned: slide. In the air: flip or roll'], [k('reset'), 'Put the car upright'], ","")
sub("<small>3rd person sits behind the car. Drone and Top down show more of the arena.</small>","<small>From the nose is what a drone camera sees.</small>")
sub("<span>Mouse camera</span><div id=\"oCam\"></div><small>The view follows the pointer while you drive.</small>","<span>Mouse speed</span><div id=\"oCam\"></div><small>How fast the pointer moves and the drone turns.</small></div>\n  <div class=\"opt\"><span>Mouse up and down</span><div id=\"oFlip\"></div><small>Reversed: pull back to climb, like a plane.</small>")
i=S.index("this.pick('oCam'"); j=S.index(");",i); print(S[i:j+220])
sub(S[i:S.index("});",i)+3],"this.pick('oCam', [['Slow', .6], ['Normal', 1], ['Fast', 1.6]], LOOK.sens, v => { LOOK.sens = v; store('sens', v); }); this.pick('oFlip', [['Normal', 0], ['Reversed', 1]], LOOK.flip ? 1 : 0, v => { LOOK.flip = v; store('flipY', v); });")
# the map shows who is above or below you
sub("ring(c, x, y, col, 15); marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, p.bot === undefined ? 14 : 11);","ring(c, x, y, col, 15); marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, p.bot === undefined ? 14 : 11); { const up = p.T.y - truck.y; if (Math.abs(up) > 8) { const s = up > 0 ? -1 : 1; c.beginPath(); c.moveTo(x + 21, y + s * 9); c.lineTo(x + 14, y - s * 2); c.lineTo(x + 28, y - s * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2c2430'; c.stroke(); } }")
sub("view = Pit.on ? 330 : 760","view = Pit.on ? 215 : 760")
for a in ["AI drivers"]: S=S.replace("<span>AI drivers</span>","<span>AI pilots</span>").replace(">Driver name<",">Pilot name<")

for a,b in [("A canister that sticks to a car, also to one that drives into its small circle on the ground. The big circle is the blast. A roll or shove shakes it off","A canister that sticks to drones, walls and wrecks. Whoever comes into its small ball gets it on the hull. The big ball is the blast. A roll or shove shakes it off"),
 ("A hit sets the car on fire for 4 seconds, and oil on the ground burns for 5","A hit sets the drone on fire for 4 seconds. The jet falls in an arc"),
 ("Three bombs in a high arc, over walls and cars. Not closer than 14 m","Three bombs that fall in an arc. Best from above"),
 ("On the ground? Stay out of the yellow circle, then out of the red one","Hanging somewhere? Stay out of the yellow ball, then out of the red one"),
 ("Get close and block it. It slides in tight turns","Get close and block it. Its armour is thin"),
 ("Do not drive through the flames, and fight it from more than 50 m","Do not fly through the flames, and fight it from above or from more than 50 m"),
 ("Never drive straight toward it","Never fly straight toward it"),
 ("Get right beside it. The bombs cannot land closer than 14 m","Get above it. Its bombs fall, so they hardly reach up"),
 ("They bounce off walls up to three times","They bounce off the dome and everything in it, up to three times")]: sub(a,b)
import re
S=S.replace("AI drivers","AI pilots").replace("} drivers ready","} pilots ready").replace("|| 'Driver ' +","|| 'Pilot ' +").replace("<span>Driver</span><span>Damage","<span>Pilot</span><span>Damage")
sub("bar('Speed', q => q.top + heavy(q) * CONFIG.truck.momentum)","bar('Speed', q => flightOf(q).top)",2); sub("bar('Acceleration', q => q.engine)","bar('Acceleration', q => flightOf(q).acc)",2); sub("${bar('Grip', q => q.grip)}","",2); sub("bar('Turning', q => q.turn * q.quick)","bar('Turning', q => flightOf(q).turn)",2)
# these two are needed by the first drawing of the start screen
a=S.index("const FLIGHT = {"); b=S.index("\n",S.index("const flightOf =",a)); D=S[a:b]; S=S[:a]+S[b+1:]; sub("const heavy = V =>",D.split("\n")[0]+"\nconst heavy = V =>"); S=S.replace("\nconst FLIGHT","\n"+D.split("\n")[1]+"\nconst FLIGHT",1)
