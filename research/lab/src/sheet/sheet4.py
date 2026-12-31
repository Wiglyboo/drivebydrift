import json,subprocess,re
from PIL import Image as PI
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XI
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.utils import get_column_letter as L
h=open('../v21/index.html').read(); a=h.index("const CONFIG = {"); z=h.index("\n};",a)+3
open('cfg.mjs','w').write(h[a:z]+"\nconsole.log(JSON.stringify(CONFIG))"); G=json.loads(subprocess.check_output(['node','cfg.mjs'])); V=G['vehicles']; T=G['truck']; BT=G['battle']; ST=G['steering']
C=json.load(open('../lab/cars.json'))
for k in V: V[k].update(hp=C[k]['hp'],ram=C[k]['ram'])
geo=json.load(open('geo.json')); D={**json.load(open('driveA.json')),**json.load(open('driveB.json'))}; AR=json.load(open('area.json'))
C['Buggy']['plus']='Quickest start, sharpest turns, fast, smallest target'; O=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy']; N=lambda k:{'Rig':'War Rig','Hotrod':'Hot Rod'}.get(k,k); R0=6; RN=R0+len(O)-1
F=lambda **k:Font(name='Arial',size=k.pop('size',10),**k); fill=lambda c:PatternFill('solid',fgColor=c); HEAD=fill('3A2A22'); INP=fill('FFF6E3'); MEAS=fill('EEF3F5'); B=Border(bottom=Side(style='thin',color='D9CDB8'))
wb=Workbook(); wb.remove(wb.active)
def sheet(name,title,sub,cols,rows,height=30,freeze='B6'):
    """cols: (group, header, width, kind, format); kind i=setting f=formula m=measured t=text n=notes"""
    ws=wb.create_sheet(name); ws['A1']=title; ws['A1'].font=F(bold=True,size=14); ws['A2']=sub; ws['A2'].font=F(italic=True,color='6B5B4D'); last=None
    for i,(g,hd,w,k,f) in enumerate(cols,1):
        if g!=last and g: q=ws.cell(4,i,g); q.font=F(bold=True,color='B0532F',size=11)
        last=g or last; q=ws.cell(5,i,hd); q.font=F(bold=True,color='FFFFFF'); q.fill=HEAD; q.alignment=Alignment(wrap_text=True,vertical='center',horizontal='left' if k in 'tn' else 'center'); ws.column_dimensions[L(i)].width=w
        for r,row in enumerate(rows,R0):
            x=row[i-1]; c=ws.cell(r,i,x); c.font=F(bold=i==1,color='0000FF' if k=='i' else '000000'); c.border=B; c.alignment=Alignment(wrap_text=True,vertical='center',horizontal='left' if k in 'tn' else 'center')
            if k in 'in': c.fill=INP
            if k=='m': c.fill=MEAS
            if f: c.number_format=f
    ws.row_dimensions[5].height=62
    for r in range(R0,R0+len(rows)): ws.row_dimensions[r].height=height
    ws.freeze_panes=freeze; ws.sheet_view.showGridLines=False; ws.page_setup.orientation='landscape'; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True; return ws
def pic(ws,cell,k,v,w):
    im=PI.open(f'img/{k}_{v}.png').convert('RGB'); p=f'img/s_{k}_{v}.png'; im.resize((600,420),PI.LANCZOS).quantize(128).save(p,optimize=True); x=XI(p); x.width=w; x.height=int(w*.7); ws.add_image(x,cell)
W="Driving!$B{r}"
rg=lambda s,c:f"{s}!${c}${R0}:${c}${RN}"
# ---- shared settings first in memory, placed last
S=[('Base engine',T['engine'],'m/s², before weight'),('Acceleration factor',T['acceleration'],'multiplies every engine'),('Weight effect on acceleration',T['weightAccel'],'0 = weight does not matter'),('Reference weight',2.2,'t, the Pickup'),
('Momentum',T['momentum'],'km/h of extra top speed for the heaviest car after a long run-up, almost nothing for light ones'),('Lightest weight for momentum',.9,'t'),('Heaviest weight for momentum',9.5,'t'),('Base brakes',T['brake'],'m/s²'),
('Slow turning rate',ST['slowTurn'],'rad/s at low speed'),('Cornering force',ST['sideForce'],'m/s². At high speed the turning rate is this divided by the speed'),('Nitro bar',G['boost']['seconds'],'seconds of nitro in a full bar'),
('Ramming damage per m/s',BT['ramDamage'],'above the lowest speed'),('Ramming starts at',BT['ramFrom'],'m/s closing speed'),('Most damage in one ram',BT['ramMax'],'before ram power'),('Ramming by computer cars',BT['botRam'],'share of the damage'),('Gun damage by computer cars',G['guns']['botDamage'],'share of the damage'),
('Homing missile damage',BT['missileDamage'],'the same for every car, picked up on the ground'),('Damage at the edge of a blast',.4,'share of full damage. In the middle it is 100%'),('Gravity',T['gravity'],'m/s², higher = shorter jumps')]
sh={n:f"'Shared settings'!$B${i}" for i,(n,_,_) in enumerate(S,R0)}
hv=lambda r:f"MAX(0,MIN(1,LN(Driving!B{r}/{sh['Lightest weight for momentum']})/LN({sh['Heaviest weight for momentum']}/{sh['Lightest weight for momentum']})))"
# ---- 1 overview
rows=[]
for r,k in enumerate(O,R0):
    q=C[k]; rows.append([N(k),None,q['role'],q['plus'],q['minus'],f"=Driving!B{r}",f"=Fighting!B{r}",f"=Fighting!C{r}",f"=Driving!K{r}",f"=Driving!L{r}",f"=Driving!N{r}",f"=Size!B{r}",f"=Size!C{r}",f"=Size!E{r}",q['gun']['name'],f"=Weapons!D{r}",f"=Weapons!S{r}",f"=Weapons!U{r}",f"=Weapons!I{r}"])
ov=sheet('Overview','All 11 cars at a glance','Numbers of the test page on 30 December 2026: new weapons, 300 health added to each car and fitted hit boxes. The live game still has the older ones. The other tabs hold the details. Change blue numbers there and this tab follows.',
 [('','Car',13,'t',None),('','Picture',36,'t',None),('Character','Role',16,'t',None),('','Strong at',27,'t',None),('','Weak at',27,'t',None),('Key numbers','Weight (t)',9,'f','0.0'),('','Health',9,'f','0'),('','Ram power',9,'f','0.00'),('','Top speed (km/h)',10,'f','0'),('','Top speed with nitro (km/h)',11,'f','0'),('','0 to 100 km/h (s)',10,'f','0.0'),('Size','Length (m)',9,'f','0.0'),('','Width (m)',9,'f','0.0'),('','Height with gun (m)',10,'f','0.0'),('Weapon','Gun',18,'t',None),('','Damage per hit',9,'f','0.0'),('','Damage per trigger press',10,'f','0.0'),('','Damage per second, no overheating',12,'f','0'),('','Range (m)',9,'f','0')],rows,132,'C6')
for r,k in enumerate(O,R0): pic(ov,f'B{r}',k,'hero',246)
# ---- 2 size
HT0=json.load(open('hit.json'))
rows=[]
for r,k in enumerate(O,R0):
    v=V[k];g=geo[k];d=lambda b,i:round(g[b]['hi'][i]-g[b]['lo'][i],2); fr=v.get('wrF',v['wr'])
    rows.append([N(k),d('low',2),d('low',0),round(g['roof'],2),round(max(g['gun']['hi'][1],g['roof']),2),round(g['nogun']['hi'][1],2),f'=B{r}*C{r}',f'=G{r}/$G${R0}',AR[k]['side'],AR[k]['front'],AR[k]['top'],round(g['body']['lo'][1],2),
     g['wheels'],round(2*v['wb'],2),round(2*v['tw'],2),round(2*fr,2),round(2*v['wr'],2),round(v['tyre']*(.7 if 'wrF' in v else 1),2),v['tyre'],round(HT0[k]['length'],2),round(HT0[k]['width'],2),HT0[k]['n']+HT0[k]['ng'],d('gun',2),d('gun',0),d('gun',1),round(g['tz'],2),f'=W{r}/B{r}',g['all']['tri'],g['gun']['tri'],v['view']])
sheet('Size','Size and shape','Grey cells are measured on the 3D model. Length includes ploughs, spikes and fuel cans. The gun points forward.',
 [('','Car',13,'t',None)]+[('Body',x,11,'m','0.0') for x in ['Length (m)','Width (m)','Roof height (m)','Height with gun (m)','Height with aerial (m)']]+[('Space taken','Ground covered (m²)',11,'f','0.0'),('','Compared with Pickup',11,'f','0%')]+[('Target seen by others',x,11,'m','0.0') for x in ['From the side (m²)','From the front (m²)','From above (m²)']]+[('Wheels and clearance','Lowest body part above ground (m)',12,'m','0.00'),('','Wheels',8,'m','0')]+[('',x,11,'i','0.00') for x in ['Distance front to rear axle (m)','Distance left to right wheel (m)','Front wheel diameter (m)','Rear wheel diameter (m)','Front tyre width (m)','Rear tyre width (m)']]+[('Collision and hit shape','Length (m)',10,'i','0.0'),('','Width (m)',10,'i','0.0'),('','Made of boxes (car and gun)',10,'i','0')]+[('Gun on the roof',x,10,'m','0.0') for x in ['Length (m)','Width (m)','Height (m)']]+[('','Position from the middle of the car (m, + = front)',13,'i','0.00'),('','Gun length compared with car',11,'f','0%'),('3D model','Triangles, whole car',11,'m','#,##0'),('','Triangles, gun',10,'m','#,##0'),('Camera','Camera distance (1 = Pickup)',11,'i','0.00')],rows)
# ---- 3 driving
rows=[]
for r,k in enumerate(O,R0):
    v=V[k];d=D[k]
    rows.append([N(k),v['weight'],v['top'],v['boost'],v['grip'],v['turn'],v['quick'],v['stop'],v['air'],v['pitch'],f"=C{r}+{hv(r)}*{sh['Momentum']}",f"=D{r}+{hv(r)}*{sh['Momentum']}",f"={sh['Base engine']}*{sh['Acceleration factor']}*({sh['Reference weight']}/B{r})^{sh['Weight effect on acceleration']}",round(d['t100'],2),round(d['n100'],2),round(d['d3'],0),f"={sh['Base brakes']}*H{r}",round(d['stop'],2),round(d['stopd'],1),round(d['turn'],1),round(d['turnW'],0),round(d['slide'],1),round(d['slideW'],0)])
sheet('Driving','How each car drives','Blue = settings in the game, 1 = like the Pickup. White = calculated from the settings. Grey = measured by driving the car on flat, firm ground in the live game, without help from terrain.',
 [('','Car',13,'t',None),('Settings','Weight (t)',10,'i','0.0'),('','Top speed setting (km/h)',10,'i','0'),('','Nitro speed setting (km/h)',10,'i','0'),('','Grip',9,'i','0.00'),('','Steering',9,'i','0.00'),('','Steering quickness',10,'i','0.00'),('','Brakes',9,'i','0.00'),('','Spin and flip in the air',10,'i','0.00'),('','Engine sound (higher = higher tone)',12,'i','0.00'),('Speed','Top speed after a long run (km/h)',11,'f','0'),('','Top speed with nitro (km/h)',11,'f','0'),('','Acceleration at the start (m/s²)',12,'f','0.0'),('','0 to 100 km/h (s)',10,'m','0.0'),('','0 to 100 km/h with nitro (s)',11,'m','0.0'),('','Distance after 3 s (m)',10,'m','0'),('Braking','Brake power (m/s²)',10,'f','0.0'),('','Stop from 80 km/h (s)',10,'m','0.0'),('','Stop from 80 km/h (m)',10,'m','0.0'),('Turning round, full steering and full gas from 60 km/h','Half turn (s)',10,'m','0.0'),('','Space needed (m)',10,'m','0'),('','Half turn with the brake slide (s)',11,'m','0.0'),('','Space needed with the slide (m)',11,'m','0')],rows)
# ---- 4 weapons
KIND={'bullet':'Bullets','shell':'Exploding shell','rocket':'Exploding rockets','lob':'Bombs in a high arc','blade':'Bouncing blades','can':'Sticky canister','oil':'Burning oil'}
rows=[]
for r,k in enumerate(O,R0):
    g=C[k]['gun']; bu=g.get('burn',0); two='=0.7+50/75' if g['kind']=='lob' else f'=50/J{r}'
    rows.append([N(k),g['name'],KIND[g['kind']]+'. '+g['text'],g['damage'],g['count'],g['burst'],g['rate'],f'=60*E{r}*F{r}*G{r}',g['range'],g['speed'],g['radius'],g['spread'],g['shots'],g['cool'],g['swing'],g['kick'],g['push'],g.get('bounce',0),
     f'=D{r}*E{r}*F{r}',f'=IF(K{r}>0,D{r}*{sh["Damage at the edge of a blast"]},0)',f'=S{r}*G{r}+AB{r}',f'=M{r}/G{r}',f'=S{r}*M{r}',f'=W{r}/((M{r}-1)/G{r}+N{r})+AB{r}',two,f'=PI()/O{r}',f'=Q{r}*MIN(1.5,3/{sh["Reference weight"]})*3.6',bu,g.get('burnFor',0),g.get('poolFor',0),2*g.get('pool',0),g.get('fuse',0)])
sheet('Weapons','One gun per car','Blue = settings in the game. White = calculated, and assumes that every shot hits. Computer cars do 40% of this damage.',
 [('','Car',13,'t',None),('Gun','Name',18,'t',None),('','How it works',42,'t',None)]+[('Settings' if i==0 else '',x,w,'i',f) for i,(x,w,f) in enumerate([('Damage per hit',9,'0.0'),('Pieces per shot',9,'0'),('Shots per trigger press',10,'0'),('Trigger presses per second',10,'0.00')])]+[('','Pieces per minute',10,'f','#,##0')]+[('',x,w,'i',f) for x,w,f in [('Range (m)',9,'0'),('Shot speed (m/s)',9,'0'),('Blast radius (m)',9,'0.0;;"-"'),('Spread (0 = exact)',9,'0.000'),('Presses until too hot',10,'0'),('Cooling time (s)',9,'0.0'),('Turret speed (rad/s)',9,'0.0'),('Recoil on own car (m/s)',10,'0.0;;"-"'),('Push on the target (setting)',10,'0.00;;"-"'),('Bounces off walls',9,'0;;"-"')]]+[('Results' if i==0 else '',x,w,'f',f) for i,(x,w,f) in enumerate([('Damage per trigger press',10,'0.0'),('Damage at the edge of the blast',11,'0.0;;"-"'),('Damage per second, no overheating',12,'0.0'),('Fires this long until too hot (s)',11,'0.0'),('Damage until too hot',10,'0'),('Damage per second, with cooling breaks',12,'0.0'),('Time for a shot to fly 50 m (s)',11,'0.00'),('Turret half turn (s)',9,'0.0'),('Push on a Pickup per hit (km/h)',11,'0.0;;"-"')])]+[('After the hit' if i==0 else '',x,w,'i',f) for i,(x,w,f) in enumerate([('Burn damage per second',10,'0.0;;"-"'),('Car burns for (s)',9,'0;;"-"'),('Oil on the ground burns for (s)',10,'0;;"-"'),('Width of a burning puddle (m)',10,'0.0;;"-"'),('Seconds until it bursts',10,'0;;"-"')])],rows,34,'C6')
# ---- 5 fighting
rows=[]
for r,k in enumerate(O,R0):
    v=V[k]; ram=lambda kmh:f"=MIN({sh['Most damage in one ram']},MAX(0,{kmh}/3.6-{sh['Ramming starts at']})*{sh['Ramming damage per m/s']})*C{r}"
    row=[N(k),v['hp'],v['ram'],ram(50),ram(100),ram(150),f"=CEILING({rg('Fighting','B').split('!')[0]}!B{r}/{sh['Homing missile damage']},1)"]
    for j,o in enumerate(O): 
        n=f"(ROUNDUP($B${R0+j}/Weapons!$S{r},0)-1)"; row.append(f"=$B${R0+j}/Weapons!$X{r}" if k=='Hotrod' else f"=Weapons!$AF{r}+({n}-INT({n}/Weapons!$M{r}))/Weapons!$G{r}+INT({n}/Weapons!$M{r})*Weapons!$N{r}")
    row.append(f"=AVERAGE(H{r}:{L(7+len(O))}{r})"); rows.append(row)
fi=sheet('Fighting','Health, ramming, and who wrecks whom how fast','Seconds of firing until the other car is wrecked, if every shot hits, cooling breaks included. The Brute includes the 2 seconds until its canister bursts, and nobody shakes it off. Read across: the car in the row shoots at the car in the column.',
 [('','Car',13,'t',None),('Settings','Health',9,'i','0'),('','Ram power (1 = Pickup)',10,'i','0.00'),('Damage when ramming a standing car','at 50 km/h',10,'f','0'),('','at 100 km/h',10,'f','0'),('','at 150 km/h',10,'f','0'),('','Homing missiles until wrecked',11,'f','0')]+[('Seconds to wreck this car' if i==0 else '',N(o),10.5,'f','0.0') for i,o in enumerate(O)]+[('','Average',9,'f','0.0')],rows)
fi.conditional_formatting.add(f'H{R0}:{L(7+len(O))}{RN}',ColorScaleRule(start_type='min',start_color='F2A488',mid_type='percentile',mid_value=50,mid_color='FFF6E3',end_type='max',end_color='BFD8D2'))
# ---- 6 design
DS={
'Pickup':('Classic pickup with an open bed and roll bar','Pipe frame bumper, four roof lamps on a bar, cut-out bonnet with an air scoop','Spare tyre, wooden crate and rusty barrel in the bed','Olive ammo box and a cream shield plate around a five-barrel rotating gun','Looks like the plain starter car, which fits. The gun shield is its only signature.'),
'Rig':('Long-nosed six-wheel tanker','Spiked plough, big skull on the grille, two tall chrome exhausts, sun visor','Banded round tank with a walkway on top, red flag at the back','Huge cannon with a wide muzzle, red rings, two cream pressure tanks and a small skull','Strongest silhouette of all. The cannon hides the cab from the front.'),
'Brute':('Monster truck on very large wheels','Skull on the nose, engine block through the bonnet, short bumper spikes','Short open bed with roll bar, gold shock absorbers','Two wide shotgun barrels side by side on four gold springs','Clear at once from the wheels. The body itself is close to the Pickup.'),
'Camper':('Boxy two-tone camper van, no bonnet','Spare wheel on the nose, wide front window, chrome side strip','Roof rack with suitcases, crate and a yellow surfboard','Wooden crate with five coloured firework rockets and a tall yellow plank as a fin','Most colourful. Lots of small things on the roof compete with the gun.'),
'Bus':('Old school bus with a short nose','Spiked plough, big skull, rows of spikes along both sides','Roof rack with crate, two barrels and a tyre, plates over some windows','Three thick black mortar tubes pointing up in a painted box','Strong and big. Plough and skull are the same as on the War Rig.'),
'Interceptor':('Low, wide muscle car','Chrome blower with a red scoop through the bonnet, wide dark grille','Two rusty nitro bottles, small rear wing, four side exhausts','Low wedge turret with two long chrome barrels and a red stripe','Lowest car, reads as fast. The gun sits well in the lines of the body.'),
'Scrapper':('Rusty saloon covered in odd plates','Spiked plough, bars over the windscreen, rust-coloured wings','Wooden roof platform with tyre and box, two upright exhausts','Spinning saw blade between two rusty rails on a tyre as base','The blade is hard to see from the side because the rails cover it.'),
'Rally':('Small hatchback with a large rear wing','Row of four round lamps, red centre stripe, front bar','Roof scoop, cream number panels on the doors, one exhaust','Slim long rifle with a scope, grey muzzle and red stripe','The turret looks close to the Interceptor from far away.'),
'Hotrod':('Chopped hot rod with open engine','Upright grille with skull, bare engine with red intake, eight slanted exhaust pipes','Fat rear wheels, small front wheels, long side pipes, yellow door stripe','Two white fuel bottles, chrome nozzle with a small pilot flame and a skull','Good shape. The flame bottles could be bigger to warn others.'),
'Hearse':('Very long, low funeral car','Skull on the bonnet, chrome bumpers and side strip','Coffin with a gold cross on the roof rack, many window posts','Second coffin as the gun body, very long dark barrel with chrome muzzle and gold scope','The best theme. Two coffins behind each other partly merge into one.'),
'Buggy':('Open tube-frame buggy','Skull on the nose, two roof lamps, bare tubes','Driver visible inside, open engine, two raised exhausts','Tiny four-barrel rotating gun in a small tube cage','Lightest look, fits its role. The gun nearly disappears between the tubes.')}
DS['Rig']=DS['Rig'][:3]+('Fat green rocket tube with a large red-tipped rocket looking out, flared back end, sight, two spare rockets with fins','New: reads as a rocket launcher from every side. It still hides the cab from the front.')
DS['Brute']=DS['Brute'][:3]+('Short wide tube with a gold rim, a drum full of red and gold canisters on top, two red canisters at the sides','New: the red canisters on the car look like the ones it throws.')
DS['Scrapper']=DS['Scrapper'][:3]+('Dark rusty brown saw blade with big teeth between two low rails, on a tyre as base','New: the blade is darker than the sand, larger, and no longer covered by the rails.')
DS['Hotrod']=DS['Hotrod'][:3]+('Two black oil drums with orange rings, wide dark nozzle with a pilot flame, small skull','New: black and orange stand for burning oil, the same colours as the puddles.')
CIRC={'Rig':'Spiked plough, tank','Bus':'Spiked plough'}
rows=[]
for r,k in enumerate(O,R0):
    a_=DS[k]; bonnet=k not in('Hotrod','Camper'); rows.append([N(k),None,a_[0],a_[1],a_[2],a_[3],'Left door plate, hazard stripes',('Bonnet plate, red fuel can' if bonnet else 'Red fuel can'),'Right door plate, green fuel can','Roof plate',a_[4],C[k]['beat'],None])
ds=sheet('Design','How each car and gun looks today','Descriptions of the live models. The yellow column is for you: write what should change on each car, for example "bigger plough, no skull, green tank", and send the file back.',
 [('','Car',13,'t',None),('','Picture',36,'t',None),('Body','Basic shape',24,'t',None),('','Front',30,'t',None),('','Middle, roof and back',30,'t',None),('Gun','Look of the gun',32,'t',None),('Parts that fall off','at 30% damage',17,'t',None),('','at 48% damage',17,'t',None),('','at 66% damage',17,'t',None),('','at 82% damage',14,'t',None),('Notes','My remark (opinion)',32,'t',None),('Against it','How others beat this car',34,'t',None),('Notes','Your design changes',44,'n',None)],rows,132,'C6')
for r,k in enumerate(O,R0): pic(ds,f'B{r}',k,'hero',246)
r=RN+2; ds.cell(r,1,'The same on every car').font=F(bold=True,color='B0532F',size=11)
for i,(x,y) in enumerate([('Paint','The player picks one of 8 colours: White, Rust, Teal, Mustard, Blue, Olive, Bone, Black. The pictures show White.'),('Scrap look','Mismatched door plates with rivets, spikes along the sills, roof plate, war paint stripes in red, fuel cans, rolled tarp, whip aerial with rags, slack chain and hazard stripes at the nose.'),('War paint','Red, or cream on a Rust car.'),('Window bars','On all cars except the Buggy and the Camper.'),('Wheels','One design in different sizes: dark tyre with blocks, tan rim, cream centre.'),('Damage look','Dents, more rust, soot, bullet holes and cracked glass grow with the damage.'),('Style','Flat cartoon shading with a dark outline.')],r+1):
    ds.cell(i,1,x).font=F(bold=True); ds.cell(i,2,y).font=F(); ds.cell(i,2).alignment=Alignment(vertical='center')
# ---- 7 pictures
VW=[('hero','Angled view'),('side','Side'),('front','Front'),('back','Back'),('top','From above')]
pc=sheet('Pictures','Every car from five sides','Side, front, back and above are all at the same scale, so sizes can be compared directly. Paint: White.',[('','Car',13,'t',None)]+[('',n,43,'t',None) for _,n in VW],[[N(k)]+[None]*5 for k in O],160)
for r,k in enumerate(O,R0):
    for i,(v,_) in enumerate(VW,2): pic(pc,f'{L(i)}{r}',k,v,298)
# ---- hit boxes
HT=json.load(open('hit.json')); rows=[]; NOTE={'Brute':'The space under the body between the wheels counts from 0.9 m up, so level shots cannot slip through under it.','Rig':'Spike tips on the plough do not count.','Bus':'Spikes along the sides do not count.','Buggy':'Shots through the open frame count as hits.'}
for r,k in enumerate(O,R0):
    t=HT[k]; rows.append([N(k),None,None,t['length'],t['width'],t['body'],t['top'],t['n'],t['ng'],f'=Size!B{r}',f'=Size!C{r}',f'=D{r}-J{r}',f'=E{r}-K{r}',t['level']/100,t['levelx']/100,t['above']/100,t['abovex']/100,NOTE.get(k,'')])
hx=sheet('Hit boxes','Where each car can be hit','Boxes fitted to the model: blue = car, red = gun, which turns with the turret. Used by shots, blasts, fire and rams. Aerial, rags and spike tips do not count, so the box is a little smaller than the model length and width. Press H on the test page to see them.',
 [('','Car',13,'t',None),('Pictures','From above',43,'t',None),('','From the side',43,'t',None),('Hit box','Length (m)',9,'m','0.00'),('','Width (m)',9,'m','0.00'),('','Height of the car (m)',10,'m','0.00'),('','Height with gun (m)',10,'m','0.00'),('','Boxes for the car',9,'m','0'),('','Boxes for the gun',9,'m','0'),('Model with spikes','Length (m)',9,'f','0.00'),('','Width (m)',9,'f','0.00'),('Hit box minus model','Length (m)',10,'f','0.00'),('','Width (m)',10,'f','0.00'),
  ('Test: level shots from 24 sides','Shots that touch the car and count',12,'m','0.0%'),('','Shots that pass close by and still count',12,'m','0.0%'),('Test: shots from above','Shots that touch the car and count',12,'m','0.0%'),('','Shots that pass close by and still count',12,'m','0.0%'),('','Remark',36,'t',None)],rows,160)
for r,k in enumerate(O,R0): pic(hx,f'B{r}',k,'hittop',298); pic(hx,f'C{r}',k,'hitside',298)
# ---- 8 shared
g=sheet('Shared settings','Settings shared by all cars','Blue numbers feed the calculations on the other tabs.',[('','Setting',34,'t',None),('','Value',12,'i','General'),('','Unit and meaning',90,'t',None)],S,20)
for ws in wb:
    ws.sheet_properties.tabColor={'Overview':'B0532F','Design':'E0A238','Pictures':'E0A238','Hit boxes':'2F8FC4'}.get(ws.title,'3A2A22')
wb._sheets=[wb[n] for n in ['Overview','Design','Pictures','Size','Driving','Weapons','Hit boxes','Fighting','Shared settings']]; wb.active=0
wb.save('car-details.xlsx')
