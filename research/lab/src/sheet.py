import json,subprocess
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
d=json.loads(subprocess.check_output(['node','cfg.mjs'])); V=d['v'];t=d['t']
wb=Workbook(); c=wb.active; c.title='Cars'; z=wb.create_sheet('Sizes'); g=wb.create_sheet('Shared settings')
F=lambda **k:Font(name='Arial',size=k.pop('size',10),**k); head=PatternFill('solid',fgColor='3A2A22'); inp=PatternFill('solid',fgColor='FFF6E3'); blue='0000FF'; thin=Side(style='thin',color='D9CDB8'); B=Border(bottom=thin)
def header(ws,r,H):
    for i,h in enumerate(H,1):
        x=ws.cell(r,i,h); x.font=F(bold=True,color='FFFFFF'); x.fill=head; x.alignment=Alignment(wrap_text=True,vertical='center',horizontal='left' if i<4 else 'center')
# shared settings
S=[('Speed factor',t['pace'],'Every speed setting is multiplied by this. The main game uses 1.00'),('Engine',t['engine'],'Base acceleration in m/s²'),('Acceleration factor',t['acceleration'],'Multiplies the engine of every car'),('Weight effect on acceleration',t['weightAccel'],'0 = weight does not matter. Higher = light cars pull away faster than heavy ones'),('Reference weight',2.2,'Weight in tonnes at which a car gets exactly the base acceleration (the Pickup)'),('Extra nitro push',t['boostEngine'],'Added acceleration with nitro in m/s², before the weight effect'),('Momentum',t['momentum'],'km/h the heaviest car gains by keeping its foot down. Light cars gain almost nothing'),('Lightest weight for momentum',.9,'Tonnes. At or below this a car gains no momentum'),('Heaviest weight for momentum',9.5,'Tonnes. At or above this a car gains all of it'),('Steering difference kept',.7,'Share of the steering difference between cars that is used. 0 = all cars steer the same'),('Turn rate',d['s']['slowTurn'],'Rad/s at low speed, for a car with steering 1.00'),('Roll speed',d['hop']['side'],'Sideways speed of a Q or E roll in m/s, for the lightest car'),('Brake',t['brake'],'m/s², the same for every car'),('Reverse speed',t['reverseSpeed'],'km/h, the same for every car')]
g['A1']='Settings shared by all cars'; g['A1'].font=F(bold=True,size=14); g['A2']='Source: the last man standing version (v20) and the control lab at 100%.'; g['A2'].font=F(italic=True,color='6B5B4D')
header(g,4,['Setting','Value','What it does'])
R={}
for i,(n,v,w) in enumerate(S,5):
    R[n]=f"'Shared settings'!$B${i}"; g.cell(i,1,n).font=F(); x=g.cell(i,2,v); x.font=F(color=blue); x.fill=inp; x.number_format='0.00'; x.alignment=Alignment(horizontal='center'); y=g.cell(i,3,w); y.font=F(); y.alignment=Alignment(wrap_text=True,vertical='center')
    for k in (1,2,3): g.cell(i,k).border=B
for k,w in zip('ABC',(32,12,86)): g.column_dimensions[k].width=w
g.cell(4,2).alignment=Alignment(horizontal='center',vertical='center')
# cars
c['A1']='Car specs'; c['A1'].font=F(bold=True,size=14)
c['A2']='Blue numbers are the settings: change them and send the file back. Black numbers are calculated from them and show how the car drives now, on the packed sand of the fight zone and the lab.'; c['A2'].font=F(italic=True,color='6B5B4D')
H=['Car','Type','Character','Weight (t)','Speed setting (km/h)','Nitro speed setting (km/h)','Grip (1 = normal)','Steering (1 = normal)','Spin in the air (1 = normal)','Health','Top speed (km/h)','Top speed at full momentum (km/h)','Top speed with nitro and momentum (km/h)','Acceleration (m/s²)','Acceleration with nitro (m/s²)','Turn rate at low speed (°/s)','Roll speed sideways (m/s)','Ram damage against a Pickup (1 = Pickup)']
c['D3']='Settings'; c['K3']='How it drives now'
for a in ('D3','K3'): c[a].font=F(bold=True,color='B0532F',size=11)
header(c,4,H); lab={'Rig':'War Rig','Hotrod':'Hot Rod'}
for r,k in enumerate(d['o'],5):
    v=V[k]; row=[lab.get(k,k),v['type'],v['note'],v['weight'],v['top'],v['boost'],v['grip'],v['turn'],v['air'],d['h'][k]]
    hv=f"MAX(0,MIN(1,LN(D{r}/{R['Lightest weight for momentum']})/LN({R['Heaviest weight for momentum']}/{R['Lightest weight for momentum']})))"
    pw=f"({R['Reference weight']}/D{r})^{R['Weight effect on acceleration']}*{R['Acceleration factor']}"
    row+=[f"=E{r}*{R['Speed factor']}",f"=K{r}+{hv}*{R['Momentum']}",f"=F{r}*{R['Speed factor']}+{hv}*{R['Momentum']}",f"={R['Engine']}*{pw}",f"=N{r}+{R['Extra nitro push']}*{pw}",f"=DEGREES({R['Turn rate']}*(1+(H{r}-1)*{R['Steering difference kept']}))",f"={R['Roll speed']}/SQRT(1+1.2*{hv})",f"=MAX(0.55,MIN(1.9,SQRT(D{r}/{R['Reference weight']})))"]
    fm=[None]*3+['0.0','0','0','0.00','0.00','0.00','0','0','0','0','0.0','0.0','0','0.0','0.00']
    for i,x in enumerate(row,1):
        q=c.cell(r,i,x); q.font=F(bold=i==1,color=blue if 4<=i<=10 else '000000'); q.border=B; q.alignment=Alignment(horizontal='left' if i<4 else 'center',vertical='center')
        if 4<=i<=10: q.fill=inp
        if fm[i-1]: q.number_format=fm[i-1]
    c.row_dimensions[r].height=20
for i,w in enumerate([14,9,37]+[12]*15,1): c.column_dimensions[L(i)].width=w
c.row_dimensions[4].height=68; c.freeze_panes='D5'
# sizes
z['A1']='Sizes'; z['A1'].font=F(bold=True,size=14); z['A2']='In metres. Camera distance and engine pitch are relative to 1 = normal.'; z['A2'].font=F(italic=True,color='6B5B4D')
header(z,4,['Car','Type','Wheels','Wheelbase','Track width','Rear wheel radius','Front wheel radius','Tyre width','Length for collisions','Width for collisions','Camera distance','Engine pitch'])
for r,k in enumerate(d['o'],5):
    v=V[k]; row=[lab.get(k,k),v['type'],6 if v.get('six') else 4,2*v['wb'],2*v['tw'],v['wr'],v.get('wrF',v['wr']),v['tyre'],max(v['hull'])-min(v['hull'])+2*v['rad'],2*v['rad'],v['view'],v['pitch']]
    for i,x in enumerate(row,1):
        q=z.cell(r,i,x); q.font=F(bold=i==1); q.border=B; q.alignment=Alignment(horizontal='left' if i<3 else 'center')
        if i>3: q.number_format='0.00'

for i,w in enumerate([14,9,9]+[13]*9,1): z.column_dimensions[L(i)].width=w
z.row_dimensions[4].height=36; z.freeze_panes='B5'; g.freeze_panes='A5'
for ws in wb: ws.sheet_view.showGridLines=False; ws.page_setup.orientation='landscape'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True
wb.save('car-specs.xlsx')
