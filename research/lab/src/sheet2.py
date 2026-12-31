import json,subprocess
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
subprocess.check_call(['python3','cfg.py']); d=json.loads(subprocess.check_output(['node','cfg.mjs'])); C=json.load(open('cars.json')); V=d['v'];t=d['t']; order=[k for k in d['o']]
N=lambda k:{'Rig':'War Rig','Hotrod':'Hot Rod'}.get(k,k)
wb=Workbook(); c=wb.active; c.title='Cars'; w=wb.create_sheet('Guns'); g=wb.create_sheet('Shared settings')
F=lambda **k:Font(name='Arial',size=k.pop('size',10),**k); head=PatternFill('solid',fgColor='3A2A22'); inp=PatternFill('solid',fgColor='FFF6E3'); blue='0000FF'; B=Border(bottom=Side(style='thin',color='D9CDB8'))
def title(ws,a,b): ws['A1']=a; ws['A1'].font=F(bold=True,size=14); ws['A2']=b; ws['A2'].font=F(italic=True,color='6B5B4D')
def header(ws,H,left):
    for i,h in enumerate(H,1):
        x=ws.cell(4,i,h); x.font=F(bold=True,color='FFFFFF'); x.fill=head; x.alignment=Alignment(wrap_text=True,vertical='center',horizontal='left' if i in left else 'center')
def put(ws,r,row,fm,inputs,left):
    for i,x in enumerate(row,1):
        q=ws.cell(r,i,x); q.font=F(bold=i==1,color=blue if i in inputs else '000000'); q.border=B; q.alignment=Alignment(horizontal='left' if i in left else 'center',vertical='center',wrap_text=i in left)
        if i in inputs: q.fill=inp
        if fm.get(i): q.number_format=fm[i]
S=[('Speed factor',t['pace'],'Every speed setting is multiplied by this'),('Engine',t['engine'],'Base acceleration in m/s²'),('Acceleration factor',t['acceleration'],'Multiplies the engine of every car'),('Weight effect on acceleration',t['weightAccel'],'0 = weight does not matter. Higher = light cars pull away faster than heavy ones'),('Reference weight',2.2,'Weight in tonnes at which a car gets exactly the base acceleration (the Pickup)'),('Momentum',t['momentum'],'km/h the heaviest car gains by keeping its foot down'),('Lightest weight for momentum',.9,'Tonnes. At or below this a car gains no momentum'),('Heaviest weight for momentum',9.5,'Tonnes. At or above this a car gains all of it'),('Turn rate',d['s']['slowTurn'],'Rad/s at low speed, for a car with steering 1.00'),('Brake',t['brake'],'m/s², for a car with brakes 1.00'),('Ram damage',2.1,'Damage per m/s of impact, for a car with ram power 1.00'),('Ram damage starts at',3.4,'m/s. Softer bumps do nothing'),('Ram damage limit',45,'Most one hit can do, before ram power is applied'),('Impact speed for the comparison',80,'km/h. Used only for the ram damage column on the Cars sheet')]
title(g,'Settings shared by all cars','Source: the control lab with all sliders at 100%.'); header(g,['Setting','Value','What it does'],{1,3}); R={}
for i,(n,v,x) in enumerate(S,5): R[n]=f"'Shared settings'!$B${i}"; put(g,i,[n,v,x],{2:'0.00'},{2},{1,3})
for k,x in zip('ABC',(34,12,80)): g.column_dimensions[k].width=x
title(c,'Cars: what each one is good and bad at','Blue numbers are the settings: change them and send the file back. Black numbers are calculated and show the result in the control lab.')
H=['Car','Role','Plus','Minus','Weight (t)','Health','Ram power (1 = Pickup)','Speed setting (km/h)','Nitro speed setting (km/h)','Grip (1 = Pickup)','Steering (1 = Pickup)','Steering quickness (1 = Pickup)','Brakes (1 = Pickup)','Wait between Q/E moves (s)','Length (m)','Width (m)','Space taken (m²)','Space compared with Pickup','Top speed at full momentum (km/h)','Top speed with nitro (km/h)','Acceleration (m/s²)','Turn rate at low speed (°/s)','Ram damage at 80 km/h','Q and E','Shove damage','Gun']
header(c,H,{1,2,3,4,26}); c['E3']='Settings'; c['O3']='Space'; c['S3']='How it drives'
for a in ('E3','O3','S3'): c[a].font=F(bold=True,color='B0532F',size=11)
pk=5+order.index('Pickup')
for r,k in enumerate(order,5):
    q=C[k];v=V[k]; hv=f"MAX(0,MIN(1,LN(E{r}/{R['Lightest weight for momentum']})/LN({R['Heaviest weight for momentum']}/{R['Lightest weight for momentum']})))*{R['Momentum']}"
    row=[N(k),q['role'],q['plus'],q['minus'],q['weight'],q['hp'],q['ram'],q['top'],q['boost'],q['grip'],q['turn'],q['quick'],q['brake'],q['roll'],round(max(v['hull'])-min(v['hull'])+2*v['rad'],2),round(2*v['rad'],2),f'=O{r}*P{r}',f'=Q{r}/$Q${pk}',f"=H{r}*{R['Speed factor']}+{hv}",f"=I{r}*{R['Speed factor']}+{hv}",f"={R['Engine']}*{R['Acceleration factor']}*({R['Reference weight']}/E{r})^{R['Weight effect on acceleration']}",f"=DEGREES({R['Turn rate']}*K{r})",f"=MIN({R['Ram damage limit']},MAX(0,{R['Impact speed for the comparison']}/3.6-{R['Ram damage starts at']})*{R['Ram damage']})*G{r}",'Shoulder shove' if q['move']=='shove' else 'Roll',f"=IF(X{r}=\"Shoulder shove\",12*G{r}*1.5,0)",q['gun']['name']]
    put(c,r,row,{5:'0.0',6:'0',7:'0.00',8:'0',9:'0',10:'0.00',11:'0.00',12:'0.00',13:'0.00',14:'0.0',15:'0.0',16:'0.0',17:'0.0',18:'0%',19:'0',20:'0',21:'0.0',22:'0',23:'0',25:'0;;"-"'},set(range(5,15)),{1,2,3,4,26}); c.row_dimensions[r].height=42
for i,x in enumerate([13,17,30,30]+[11.5]*19+[15,11.5,18],1): c.column_dimensions[L(i)].width=x
c.row_dimensions[4].height=58; c.freeze_panes='C5'
title(w,'Guns: one per car','Blue numbers are the settings. The wreck times assume every shot hits and include the wait when the gun overheats.')
H=['Car','Gun','Character','Damage per hit','Hits per shot','Shots per trigger press','Trigger presses per second','Range (m)','Shot speed (m/s)','Blast radius (m)','Spread (0 = exact)','Presses until too hot','Cooling time (s)','Turret speed (rad/s)','Push on the target','Damage per press','Damage per second','Damage before too hot','Damage per second with cooling','Seconds to wreck a Pickup','Seconds to wreck a War Rig','Seconds to wreck a Buggy']
header(w,H,{1,2,3}); w['D3']='Settings'; w['P3']='Result'
for a in ('D3','P3'): w[a].font=F(bold=True,color='B0532F',size=11)
last=4+len(order); hp=lambda n:f"INDEX(Cars!$F$5:$F${last},MATCH(\"{n}\",Cars!$A$5:$A${last},0))"
for r,k in enumerate(order,5):
    q=C[k]['gun']; T=lambda n:f"=(ROUNDUP({hp(n)}/P{r},0)-1)/G{r}+INT((ROUNDUP({hp(n)}/P{r},0)-1)/L{r})*M{r}"
    row=[N(k),q['name'],q['text'],q['damage'],q['count'],q['burst'],q['rate'],q['range'],q['speed'],q['radius'],q['spread'],q['shots'],q['cool'],q['swing'],q['push'],f'=D{r}*E{r}*F{r}',f'=P{r}*G{r}',f'=P{r}*L{r}',f'=R{r}/(L{r}/G{r}+M{r})',T('Pickup'),T('War Rig'),T('Buggy')]
    put(w,r,row,{4:'0.0',5:'0',6:'0',7:'0.00',8:'0',9:'0',10:'0.0;;"-"',11:'0.000',12:'0',13:'0.0',14:'0.0',15:'0.0',16:'0.0',17:'0.0',18:'0',19:'0.0',20:'0.0',21:'0.0',22:'0.0'},set(range(4,16)),{1,2,3}); w.row_dimensions[r].height=30
for i,x in enumerate([13,19,46]+[11.5]*19,1): w.column_dimensions[L(i)].width=x
w.row_dimensions[4].height=58; w.freeze_panes='C5'; g.freeze_panes='A5'
for ws in wb: ws.sheet_view.showGridLines=False; ws.page_setup.orientation='landscape'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True
wb.save('car-specs.xlsx')
