src=open('mk.py').read(); exec(src[:src.index("# second gun: name")])          # reads the live numbers, same imports
exec(src[src.index("K=['Pickup'"):src.index("# --- Ideas")])
# light: name, how it feels, (damage, count, rate, shots, cool, range) | heavy: name, what it does, new?, (damage,count,rate,shots,cool,range,blast) | pair, against, mounts
S={
'Pickup':("Machine gun","Steady, good at every distance",(1.4,1,10,60,2,85),"Grenade launcher","Grenades that bounce once and burst. Easy to use, good against two cars close together",1,(36,1,.5,3,3.5,65,5),"Never the best, never bad. A gun for every moment","Keep moving sideways. Grenades fly slowly","Machine gun stays on the roll bar, a short fat tube beside it"),
'Rig':("Cab machine gun","Slow, heavy bullets from the roof of the cab",(2.2,1,6,40,2,70),"Rocket launcher","One big rocket with a wide blast. Slow to aim",0,(36.3,1,.3,2,4,120,8),"The small gun keeps nimble cars busy until the rocket is ready","Dodge the slow rocket, then attack while it reloads","Small gun on the cab, launcher stays on the tank"),
'Brute':("Chain gun","Loud and rough, for close and middle distance",(1.7,1,8,48,2,60),"Canister toss","A canister that sticks and bursts after a second",0,(117,1,.5,2,4,55,7),"Charge in with the chain gun, then stick a canister on","Stay beyond 60 m. Roll or shove to shake the canister off","Chain gun on the bonnet, canister barrel stays on the roof"),
'Camper':("Rattle gun","Sprays wildly, some bullets always hit",(1.1,1,12,60,1.5,65),"Firework rockets","Five wobbling rockets in a fan",0,(13.8,5,.4,3,4,75,3.5),"Chaos. Best against groups, weak against one far car","Keep your distance or change direction","Pots and pipes gun at the roof hatch, fireworks behind it"),
'Bus':("Window guns","Two slow guns, one out of each side",(1.8,1,7,49,2,75),"Triple mortar","Three bombs in a high arc, over walls and cars",0,(37.5,3,.25,2,4,100,6),"The mortar is for far away, the window guns for what is near","Get right beside it. The bombs cannot land closer than 14 m","One gun on each side of the roof, mortar stays in the middle"),
'Interceptor':("Twin autocannon","Accurate, long reach, made for chasing",(1.7,1,8,48,2,100),"Dart rocket","One fast, straight rocket with a small blast. It does not follow the target",1,(34,1,.5,3,3.5,110,3),"Wear the runner down with the cannon, finish with the dart","Get close and block it. It slides in tight turns","Cannons stay, one thin rocket rail on the roof"),
'Scrapper':("Nail gun","Short reach, a stream of rusty nails",(1.5,1,9,54,2,65),"Saw launcher","Saw blades that bounce off walls up to three times",0,(14.3,1,1.1,6,3,150,0),"Nails in the open, blades near walls","Stay away from walls, the blades are slow","Nail gun on the door side, saw launcher stays on top"),
'Rally':("Precision minigun","Few bullets go astray, rewards good aim",(1.35,1,10,60,1.5,105),"Rail spike","One very fast, thin spike. No blast, it has to hit",1,(32,1,.5,3,3.5,130,0),"For drivers who aim well. Both guns are weak if you miss","Ram it. It is light and needs exact aim","Slim gun on the roof, the spike rail beside it"),
'Hotrod':("Blower minigun","Driven by the engine, spins very fast",(.9,1,16,80,2,60),"Burning oil thrower","Sets a car on fire for 4 seconds, oil on the ground burns for 5",0,(1,1,8,16,4,50,2.8),"Rush in, burn, keep shooting while it burns, rush out","Fight it from more than 60 m, do not drive through the flames","Minigun on the engine block, oil thrower stays"),
'Hearse':("Hush gun","Quiet and quick, only for close range",(1.3,1,10,50,1.5,50),"Undertaker rifle","One heavy bullet across the whole field",0,(45.5,1,.4,2,4,175,0),"The rifle decides the fight, the small gun is for emergencies","Never drive straight at it. Get beside it, it turns slowly","Small gun behind the windscreen, rifle stays on the roof"),
'Buggy':("Needle gun","Tiny bullets, very many, aims instantly",(.65,1,22,88,1.5,65),"Dynamite","A thrown stick that bursts after a second. Short reach, strong",1,(38,1,.6,2,3.5,35,5),"Dart in, drop the dynamite, be gone before it bursts","Block its way and ram it. It must come close for the dynamite","Needle gun stays, a box of dynamite at the roll cage"),
}
RL="'Rules and choices'!"
wb=Workbook();ws=wb.active;ws.title='Guns'
start(ws,'Two guns for every vehicle: light first gun, heavy second gun','Nothing is in the game yet. Left button: a light, minigun-like gun. Right button: the heavy gun that gives the vehicle its character.','Write in the yellow column to change anything.')
heads(ws,5,[('Vehicle',14),('Picture',24),('First gun (light)',18),('How it feels',28),('Second gun (heavy)',18),('What it does',36),('Heavy gun is',12),('How the two work together',36),('What to do against it',34),('Where they sit',34),('Your change',26)],32)
for i,k in enumerate(K):
    r=6+i;s=S[k]
    for c,v in enumerate([NM.get(k,k)+'\n'+V[k]['note'],None,s[0],s[1],s[3],s[4],'New' if s[5] else "Today's gun",s[7],s[8],s[9],None],1):
        cell(ws,r,c,v,bold=c in(1,3,5),color='B0532F' if c==5 else '000000',fl=YEL if c==11 else SEC if c==5 else None)
    ws.row_dimensions[r].height=84
    im=PI.open(f'/tmp/w/v24_c_{k}_qf.png').convert('RGB');w,hh=im.size;im=im.crop((w//8,0,w-w//8,hh));im.thumbnail((480,320));b=io.BytesIO();im.save(b,'JPEG',quality=85);b.seek(0);x=XI(b);f=min(164/im.width,104/im.height);x.width=int(im.width*f);x.height=int(im.height*f);ws.add_image(x,f'B{r}')
ws.freeze_panes='B6'
wr=wb.create_sheet('Numbers');wa=wb.create_sheet('Shooting angle');w2=wb.create_sheet('Rules and choices')
# --- angle
start(wa,'How far can a gun turn?','Today every gun can turn all the way around, for people and for computer drivers. A computer driver sees behind itself, a person mostly looks ahead.','Shares measured in 3 simulated matches of 4 minutes each, today\'s game, computer drivers only.')
heads(wa,5,[('Option',26),('Blind area behind the car',18),('Computer shots that would stop',18),('What it means',62),('My view',40),('Your choice',24)],34)
tot=1877+1868+1928; back=408+378+365; side=877+781+771
rows=[('Full circle, 360° (today)',0,0,'Computer drivers shoot backwards while driving away.','Unfair for people'),
('270° for both guns',90,back/tot,'Nobody can hit a car right behind them. Being behind somebody becomes a real advantage.','Good and simple'),
('270° light gun, 180° heavy gun',90,None,'The light gun still covers the sides. For the heavy gun you must turn the car towards the target.','My suggestion: driving well matters most'),
('180° for both guns',180,side/tot,'Only cars in front and beside you can be hit.','Too strict for the slow War Rig and Bus')]
for i,(a_,bl,sh,m_,v_) in enumerate(rows,6):
    for c,v in enumerate([a_,bl,sh if sh is not None else 'between 20% and 43%',m_,v_,None],1): cell(wa,i,c,v,{2:'0"°"',3:'0%'}.get(c),c in(2,3),bold=c==1 or i==8,fl=YEL if c==6 else SEC if i==8 and c<6 else None)
    wa.row_dimensions[i].height=40
cell(wa,11,1,'To make it fair, together with the angle',bold=True,color='B0532F')
for i,(a_,m_) in enumerate([('Same rule for everybody','People and computer drivers get exactly the same angle and the same turning speed.'),('Computer drivers get eyes','They only pick a target inside their own shooting angle. For a car behind them they must turn around, like you.'),('Computer drivers react slower','About 0.4 seconds before they start shooting at a new target, instead of at once.'),('You can see the limit','The gun stops at the edge and the crosshair turns grey, so you know why it does not fire.')],12):
    cell(wa,i,1,a_,bold=True);wa.merge_cells(start_row=i,start_column=2,end_row=i,end_column=5);cell(wa,i,2,m_);wa.row_dimensions[i].height=26
# --- rules
start(w2,'Rules and choices','What I suggest, and what I need from you before building.','Write in the yellow column. An empty cell means my suggestion is fine.')
heads(w2,5,[('Question',30),('My suggestion',52),('Why',56),('Your choice',30)],22)
R2=[('Which buttons?','Left button light gun, right button heavy gun. The shield moves to F.','Both guns stay on the mouse, where you aim. F is free now.'),
('Can both fire at the same moment?','Yes. Hold the light gun and click the heavy one in between.','It feels good, and both guns are already made weaker to allow it.'),
('Why is the light gun weaker than today\'s machine gun?','It does about half of what the Pickup machine gun does today.','Everybody has one now. With full strength everybody would be wrecked twice as fast.'),
('Is a heavy hit as strong as today?','Yes, for the seven guns that stay. They fire less often and get hot sooner.','A heavy gun should feel heavy. Each shot counts.'),
('Do they share heat?','No, each gun has its own heat and cooldown.','One gun covers the pause of the other.'),
('How long do they cool?','Light 1.5 to 2 seconds, heavy 3 to 4 seconds.','Inside the limits you gave: small at least 1.5, big at most 4.'),
('Do the light guns differ?','Yes, in reach, spread and speed, but their total strength is nearly the same.','Same start for everybody, the heavy gun makes the character.'),
('What does the screen show?','A second small heat bar beside the first. Nothing else.','You wanted the screen as empty as possible.'),
('How do we get it fair?','Simulate many fights before it goes live, until every vehicle wins about equally often.','The new numbers are my first guess and are not tested.')]
for i,row in enumerate(R2,6):
    for c,v in enumerate(row,1): cell(w2,i,c,v,bold=c==1)
    cell(w2,i,4,None,fl=YEL);w2.row_dimensions[i].height=46
cell(w2,17,1,'Values used in the Numbers tab',bold=True,color='B0532F')
for i,(t,v,n) in enumerate([('Shortest cooldown, seconds',1.5,'Your limit'),('Longest cooldown, seconds',4,'Your limit'),('Hot Rod burning, damage per second',V['Hotrod']['gun']['burn'],'From the live game')],18):
    cell(w2,i,1,t);cell(w2,i,2,v,'0.0',color='0000FF',fl=INP);cell(w2,i,3,n);w2.row_dimensions[i].height=30
# --- numbers
ws=wr
start(ws,'Numbers: a first guess, not tested','Blue numbers can be changed, black ones are calculated. "Today" values come from the live game.','"Long fight" includes the cooling pauses and assumes that every shot hits. Real fights are lower, above all for slow shots.')
heads(ws,6,[('Vehicle',14),('Gun',19),('Damage per hit',9),('Shots per second',9),('Shots until too hot',9),('Cools for (s)',8),('Reach (m)',8),('Damage per second',10),('Seconds until too hot',10),('Long fight, damage per second',11),
('Gun',19),('Damage per hit',9),('Hits per shot',8),('Shots per second',9),('Shots until too hot',9),('Cools for (s)',8),('Reach (m)',8),('Blast (m)',8),('Damage of one shot',10),('Long fight, damage per second',11),
("Gun",19),('Damage of one shot',10),('Shots per second',9),('Shots until too hot',9),('Cools for (s)',8),('Long fight, damage per second',11),
('Heavy gun compared with today\'s gun',12),('Light gun compared with today\'s Pickup',12),('Both together, today = 100%',12),('Cooling inside your limits?',11)],84)
for c,t in ((2,'FIRST GUN, LIGHT (idea)'),(11,'SECOND GUN, HEAVY (idea)'),(21,'THE ONE GUN OF TODAY'),(27,'COMPARED')): ws.cell(5,c,t).font=F(bold=True,color='B0532F',size=11)
for i,k in enumerate(K):
    r=7+i;s=S[k];l=s[2];h_=s[6];g=V[k]['gun'];oil=f"+{RL}$B$20" if k=='Hotrod' else ''
    cell(ws,r,1,NM.get(k,k),bold=True);cell(ws,r,2,s[0],bold=True)
    for c,v,f in((3,l[0],'0.0#'),(4,l[2],'0'),(5,l[3],'0'),(6,l[4],'0.0'),(7,l[5],'0')):cell(ws,r,c,v,f,True,color='0000FF',fl=INP)
    cell(ws,r,8,f'=C{r}*D{r}','0.0',True);cell(ws,r,9,f'=E{r}/D{r}','0.0',True);cell(ws,r,10,f'=H{r}*I{r}/(I{r}+F{r})','0.0',True)
    cell(ws,r,11,s[3],bold=True,fl=SEC)
    for c,v,f in((12,h_[0],'0.0'),(13,h_[1],'0'),(14,h_[2],'0.0#'),(15,h_[3],'0'),(16,h_[4],'0.0'),(17,h_[5],'0'),(18,h_[6],'0.0;;"-"')):cell(ws,r,c,v,f,True,color='0000FF',fl=INP)
    cell(ws,r,19,f'=L{r}*M{r}','0.0',True);cell(ws,r,20,f'=(S{r}*N{r}{oil})*(O{r}/N{r})/(O{r}/N{r}+P{r})','0.0',True)
    cell(ws,r,21,g['name']);cell(ws,r,22,g['damage']*g['count']*g['burst'],'0.0',True,color='0000FF')
    for c,v,f in((23,g['rate'],'0.0#'),(24,g['shots'],'0'),(25,g['cool'],'0.0')):cell(ws,r,c,v,f,True,color='0000FF')
    cell(ws,r,26,f'=(V{r}*W{r}{oil})*(X{r}/W{r})/(X{r}/W{r}+Y{r})','0.0',True)
    cell(ws,r,27,f'=T{r}/Z{r}','0%',True);cell(ws,r,28,f'=J{r}/$Z$7','0%',True);cell(ws,r,29,f'=AA{r}+AB{r}','0%',True,bold=True)
    cell(ws,r,30,f'=IF(AND(MIN(F{r},P{r})>={RL}$B$18,MAX(F{r},P{r})<={RL}$B$19),"Yes","Check")',None,True);ws.row_dimensions[r].height=30
cell(ws,18,1,'Average',bold=True)
for c in range(2,31):cell(ws,18,c,None)
for c,f in((8,'0.0'),(10,'0.0'),(27,'0%'),(28,'0%'),(29,'0%')):cell(ws,18,c,f'=AVERAGE({L(c)}7:{L(c)}17)',f,True,bold=True)
for i,t in enumerate(["Why compare with today: today's guns were balanced by simulated fights, so an equal share of today's gun is the fairest starting point.",
"Brute and Bus look strong per shot, but canisters get shaken off and bombs are easy to dodge.","Hot Rod: burning counts on top of the oil. A car burns on for 4 seconds after a hit, so its real value is higher than shown.","The Bus mortar and Camper fireworks count as if all bombs or rockets hit."],20): ws.cell(i,1,t).font=F(color='6B5B4D')
ws.freeze_panes='B7';w2.page_setup.fitToHeight=1
wb.save('double-guns-2.xlsx')
