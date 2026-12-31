import re,json,subprocess,io
from PIL import Image as PI
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XI
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
h=open('/tmp/w/v24/final.html').read(); a=h.index("const CONFIG = {"); z=h.index("\n};",a)+3
open('cfg.mjs','w').write(h[a:z]+"\nconsole.log(JSON.stringify(CONFIG))"); V=json.loads(subprocess.check_output(['node','cfg.mjs']))['vehicles']
NM={'Rig':'War Rig','Hotrod':'Hot Rod'}
# second gun: name, how it works, gap it fills, against it, mount and look, other idea, work, numbers(damage,count,rate,shots,cool,range,radius,effect secs), effect
S={
'Pickup':("Sawn-off shotgun","A wide blast of eight pellets. Strong up close, almost nothing beyond 22 m.","The machine gun is steady but has no punch when somebody is right on you.","Stay more than 22 m away.","Two short barrels bolted to the roll bar, hazard tape on the grip.","Pipe bomb that rolls and bursts","Small",(1.5,8,.8,5,2,22,0,0),"None, plain damage"),
'Rig':("Tail gunner","A light gun on the back of the tank, quick to aim in every direction.","The rocket is slow. Small cars circle it while it reloads.","It is weak. Keep moving and wait for the rocket to miss.","Small sandbag nest with a rusty gun at the rear ladder.","Oil slick poured out behind","Small",(1.3,1,7,35,2,55,0,0),"None, plain damage"),
'Brute':("Rivet gun","Fast single rivets that fly straight and far.","The canister reaches only 55 m and can be shaken off.","Light damage. Move sideways or take cover.","Compressor and air hose behind the cab, one thick barrel over the door.","Wrecking ball swung on a chain","Small",(3,1,3,18,2,80,0,0),"None, plain damage"),
'Interceptor':("Harpoon","A hit slows the target for a moment, so the hunter catches up.","It catches fast cars but they slip away by rolling and turning.","A roll or shove tears it out at once.","Harpoon and cable drum in the bonnet scoop.","Road flares that mark a car for everyone","Larger",(8,1,.5,3,3,45,0,1.5),"Target is 25% slower"),
'Scrapper':("Crane magnet","Pulls the car in front of it closer, ready to be rammed.","Its ram is strong, but quicker cars never let it get near.","Stay beyond 22 m, or roll as soon as you feel the pull.","A round scrapyard magnet on a short arm, sparks around it.","Shower of scrap metal","Larger",(4,1,.3,2,3.5,22,0,1),"Target is pulled towards the Scrapper"),
'Rally':("Caltrops","Spikes dropped behind it. A car that drives over them loses grip.","It is light and hates being chased and rammed.","Look at the ground behind it, drive around the spikes.","Spike box under the rear spoiler with a small flap.","Dust cannon that blinds the car behind","Medium",(7,1,.5,3,3,0,2.5,1.2),"Target has 40% less grip"),
'Hotrod':("Flare pistol","One glowing flare that flies far. On a burning car the fire lasts 2 seconds longer.","The oil reaches only 50 m, beyond that it can do nothing.","The flare is bright and slow. Step aside.","Old brass flare pistol next to the exhaust pipes.","Backfire: a flame jet out of the exhausts","Small",(10,1,.7,4,2.5,95,0,2),"Longer burning, only on a car already on fire"),
'Hearse':("Coffin mine","Drops a coffin that bursts when a car comes close. It stays 10 seconds, at most two at once.","A sniper that turns slowly has no answer to a car behind it.","You can see it. Drive around it or shoot it.","The rear door opens and a small coffin slides out.","Funeral fog to hide in","Medium",(28,1,.3,2,4,0,4.5,0),"Small blast"),
'Camper':("Smoke bomb","A coloured cloud. Nobody can lock onto a car inside it.","A trickster needs a trick. Now it can escape or confuse a group.","Wait outside the cloud, it is gone after 3.5 seconds.","Kitchen pot launcher through the roof hatch.","Garden gnome decoy","Medium",(0,1,.3,2,4,40,7,3.5),"No locking onto cars inside the cloud"),
'Bus':("Steam vents","Hot steam on both sides pushes nearby cars away.","The mortar cannot hit anything closer than 14 m.","Getting beside it still works, go in while the vents cool.","Boiler pipes along both sides, a white puff and a hiss.","Passengers throwing stones from the windows","Medium",(5,1,1,4,3,10,10,0),"Target is pushed away"),
'Buggy':("Shock prod","A short spark that takes nitro away from the target.","Its bullets are weak and it cannot stop a bigger car.","It must come within 14 m. That is your chance to ram it.","Two long antennas with a blue spark between them.","Sticky firecracker","Medium",(3,1,1,5,2,14,0,0),"Target loses 15% of its nitro per hit"),
}
R={'Pickup':'Close','Rig':'All around','Brute':'Far','Interceptor':'Middle','Scrapper':'Close','Rally':'Behind it','Hotrod':'Far','Hearse':'Behind it','Camper':'Middle','Bus':'Close','Buggy':'Close'}
K=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy']
F=lambda **k:Font(name='Arial',size=k.pop('size',10),**k); fill=lambda c:PatternFill('solid',fgColor=c)
HEAD=fill('3A2A22');INP=fill('FFF6E3');YEL=fill('FFFF00');SEC=fill('F6E4DA');B=Border(bottom=Side(style='thin',color='DDD2C8'))
wb=Workbook()
def start(ws,t,sub,note=None):
    ws['A1']=t;ws['A1'].font=F(bold=True,size=14);ws['A2']=sub;ws['A2'].font=F(color='6B5B4D')
    if note: ws['A3']=note;ws['A3'].font=F(color='6B5B4D')
    ws.sheet_view.showGridLines=False;ws.page_setup.orientation='landscape';ws.page_setup.fitToHeight=0;ws.sheet_properties.pageSetUpPr.fitToPage=True
def cell(ws,r,c,v,fmt=None,center=False,fl=None,**f):
    q=ws.cell(r,c,v);q.font=F(**f);q.border=B;q.alignment=Alignment(wrap_text=True,vertical='center',horizontal='center' if center else 'left')
    if fmt:q.number_format=fmt
    if fl:q.fill=fl
    return q
def heads(ws,r,hs,ht):
    for i,(t,w) in enumerate(hs,1):
        q=cell(ws,r,i,t,bold=True,color='FFFFFF',fl=HEAD);ws.column_dimensions[L(i)].width=w
    ws.row_dimensions[r].height=ht
# --- Ideas
ws=wb.active;ws.title='Ideas'
start(ws,'Second gun for every vehicle: ideas','Nothing is in the game yet. The first gun stays the main weapon. The second one covers what the first cannot do.','Write in the yellow column to change anything.')
heads(ws,5,[('Vehicle',14),('Picture',24),('First gun (as today)',20),('Second gun (idea)',19),('What it does',36),('Why this vehicle needs it',34),('Works best',12),('What to do against it',32),('Where it sits and how it looks',32),('Other idea',24),('Work to build',11),('Your change',26)],32)
for i,k in enumerate(K):
    r=6+i;s=S[k];n=NM.get(k,k)
    for c,v in enumerate([n+'\n'+V[k]['note'],None,V[k]['gun']['name'],s[0],s[1],s[2],R[k],s[3],s[4],s[5],s[6],None],1):
        cell(ws,r,c,v,bold=c in(1,4),color='B0532F' if c==4 else '000000',fl=YEL if c==12 else SEC if c==4 else None)
    ws.row_dimensions[r].height=84
    im=PI.open(f'/tmp/w/v24_c_{k}_qf.png').convert('RGB');w,hh=im.size;im=im.crop((w//8,0,w-w//8,hh))
    im.thumbnail((480,320));b=io.BytesIO();im.save(b,'JPEG',quality=85);b.seek(0);x=XI(b);f=min(164/im.width,106/im.height);x.width=int(im.width*f);x.height=int(im.height*f);ws.add_image(x,f'B{r}')
ws.freeze_panes='B6'
# --- Rules first for refs
wr=wb.create_sheet('Numbers');w2=wb.create_sheet('Rules and choices')
start(w2,'Rules and choices','What I suggest, and what I need from you before building.','Write in the yellow column. An empty cell means my suggestion is fine.')
heads(w2,5,[('Question',30),('My suggestion',52),('Why',56),('Your choice',30)],22)
for i,row in enumerate([
('Which button fires the second gun?','Right click. The shield moves from right click to F.','Both guns stay on the mouse, where you aim. F is free now.'),
('Can both guns fire at the same moment?','No. Firing one pauses the other for a short moment.','It becomes a choice instead of simply more damage, and fights stay about as long as today.'),
('Do they share heat?','No, each gun has its own heat and cooldown.','While the big gun cools, the small one keeps you in the fight.'),
('How strong is it?','A plain-damage second gun does about a third of what a normal first gun does. The ones with a special effect do less.','The first gun stays the main weapon and keeps the character of the vehicle.'),
('How long does it cool?','1.5 to 4 seconds, the same limits you gave for the first guns.','Same rule for everybody, easy to learn.'),
('Do the weak spots stay?','Yes. Every "what to do against it" tip still works.','Everybody needs a fair chance and must know what they are up against.'),
('Can special effects be piled up?','No. After a slow, pull, push or grip loss, that car is safe from the same effect for 3 seconds.','Being held by several cars at once would be no fun.'),
('What does the screen show?','One small second heat bar beside the first gun. Nothing else.','You wanted the screen as empty as possible.'),
('Do computer drivers use it?','Yes, each in its own way, for example mines only when somebody is behind.','Otherwise people would have a big advantage over them.'),
('How do we get it fair?','Simulate many fights before it goes live and correct the numbers. Every vehicle should win about equally often.','The numbers here are a first guess and have not been tested.'),
('In which order do we build?','One simple gun and one special one first, for you to try. My picks: the Hearse coffin mine and the Brute rivet gun.','You can feel it before all eleven are built.')],6):
    for c,v in enumerate(row,1): cell(w2,i,c,v,bold=c==1)
    cell(w2,i,4,None,fl=YEL);w2.row_dimensions[i].height=46
r=19;cell(w2,r,1,'Limits used in the Numbers tab',bold=True,color='B0532F')
lim=[('Health of the car being shot at',410,'0','The Pickup today. The range is 370 (Buggy) to 530 (Bus)'),('Most damage per second, second gun',10,'0.0','About a third of a normal first gun (Pickup 27)'),('Shortest cooldown, seconds',1.5,'0.0','Your limit from today'),('Longest cooldown, seconds',4,'0.0','Your limit from today')]
for i,(t,v,f,n) in enumerate(lim,20):
    cell(w2,i,1,t);cell(w2,i,2,v,f,color='0000FF',fl=INP);cell(w2,i,3,n);w2.row_dimensions[i].height=30
w2.freeze_panes='A6'
RC="'Rules and choices'!"
# --- Numbers
ws=wr
start(ws,'Numbers: first gun as today, second gun as a first guess','Blue numbers can be changed, black ones are calculated. First gun values come from the live game. Second gun values are my guess and are not tested.','All damage assumes that every shot hits and nobody dodges, so slow guns look stronger here than they are in a real fight.')
hs=[('Vehicle',14),
('Gun',20),('Damage per hit',9),('Hits per shot',8),('Shots per second',9),('Shots until too hot',9),('Cools for (s)',8),('Reach (m)',8),('Damage per second',10),('Damage until too hot',10),
('Gun',18),('Damage per hit',9),('Hits per shot',8),('Shots per second',9),('Shots until too hot',9),('Cools for (s)',8),('Reach (m)',8),('Area (m)',8),('Effect lasts (s)',8),('Special effect',30),('Damage per second',10),('Damage until too hot',10),('Seconds to wreck a car, second gun only',13),
('Damage per second over a long fight, first gun only',14),('Same, second gun used while the first cools',14),('Extra damage',10),('Within the limits?',11)]
heads(ws,6,hs,82)
for c,t in ((2,'FIRST GUN (live today)'),(11,'SECOND GUN (idea)'),(24,'BOTH TOGETHER')): ws.cell(5,c,t).font=F(bold=True,color='B0532F',size=11)
for i,k in enumerate(K):
    r=7+i;g=V[k]['gun'];n=S[k][7];oil=g['kind']=='oil'
    # oil: burning damage counts per second, the drops themselves 1 each
    cell(ws,r,1,NM.get(k,k),bold=True);cell(ws,r,2,g['name'])
    for c,v,f in((3,g['damage'],'0.0#'),(4,g['count']*g['burst'],'0'),(5,g['rate'],'0.0#'),(6,g['shots'],'0'),(7,g['cool'],'0.0'),(8,g['range'],'0')): cell(ws,r,c,v,f,True,color='0000FF')
    bn=f"+{RC}$B$24" if oil else ''
    cell(ws,r,9,f'=C{r}*D{r}*E{r}{bn}','0.0',True);cell(ws,r,10,f'=I{r}*F{r}/E{r}','0',True)
    cell(ws,r,11,S[k][0],bold=True,fl=SEC)
    d,ct,ra,sh,co,rg,ar,ef=n
    for c,v,f in((12,d,'0.0#;;"-"'),(13,ct,'0'),(14,ra,'0.0#'),(15,sh,'0'),(16,co,'0.0'),(17,rg,'0;;"behind"'),(18,ar,'0.0;;"-"'),(19,ef,'0.0;;"-"')): cell(ws,r,c,v,f,True,color='0000FF',fl=INP)
    cell(ws,r,20,S[k][8])
    cell(ws,r,21,f'=L{r}*M{r}*N{r}','0.0;;"-"',True);cell(ws,r,22,f'=L{r}*M{r}*O{r}','0;;"-"',True)
    # wreck time: hot cycles
    cell(ws,r,23,f'=IF(U{r}=0,"no damage",{RC}$B$20/U{r}+(ROUNDUP({RC}$B$20/V{r},0)-1)*P{r})','0',True)
    cell(ws,r,24,f'=J{r}/(F{r}/E{r}+G{r})','0.0',True)
    cell(ws,r,25,f'=(J{r}+U{r}*MIN(G{r},O{r}/N{r}))/(F{r}/E{r}+G{r})','0.0',True)
    cell(ws,r,26,f'=Y{r}/X{r}-1','0%',True)
    cell(ws,r,27,f'=IF(AND(ROUND(U{r},1)<={RC}$B$21,P{r}>={RC}$B$22,P{r}<={RC}$B$23),"Yes","Check")',None,True)
    ws.row_dimensions[r].height=32
r=18;cell(ws,r,1,'Average',bold=True)
for c in range(2,28):cell(ws,r,c,None)
for c,f in((9,'0.0'),(21,'0.0'),(24,'0.0'),(25,'0.0')):cell(ws,r,c,f'=AVERAGE({L(c)}7:{L(c)}17)',f,True,bold=True)
cell(ws,r,26,'=Y18/X18-1','0%',True,bold=True)
for i,t in enumerate(['Brute: the canister looks far too strong here because a roll or shove shakes it off. Computer drivers shook off about 7 of 10 in my earlier simulations.',
'Hot Rod: the damage per second includes the burning (see Rules and choices, B24). A car burns for 4 seconds after a hit.',
'Bus, Camper and Rally: "hits per shot" counts all bombs, rockets or bullets of one shot.',
'Rally and Hearse drop their second weapon behind them, so it has no reach. "Area" is how close you must come.'],20): ws.cell(i,1,t).font=F(color='6B5B4D')
ws.freeze_panes='B7'
cell(w2,24,1,'Hot Rod burning, damage per second');cell(w2,24,2,V['Hotrod']['gun']['burn'],'0.0',color='0000FF',fl=INP);cell(w2,24,3,'From the live game');w2.row_dimensions[24].height=30;w2.page_setup.fitToHeight=1
ws.page_setup.fitToWidth=1
wb.save('double-guns.xlsx')
