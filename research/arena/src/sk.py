import math
W,H=1600,1230
o=[]
a=o.append
BG,INK,DIM,OR,GR,BL='#f4efe6','#2b2622','#8b8177','#d9571e','#cfc4b2','#2f6f9f'
def t(x,y,s,sz=20,c=INK,w=500,an='start'): a(f'<text x="{x}" y="{y}" font-size="{sz}" fill="{c}" font-weight="{w}" text-anchor="{an}">{s}</text>')
def ln(x1,y1,x2,y2,c=INK,w=2,d='',m=''): a(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" {f"stroke-dasharray={chr(34)}{d}{chr(34)}" if d else ""} {f"marker-end={chr(34)}url(#{m}){chr(34)}" if m else ""}/>')
def car(x,y,r=0,s=1,c=OR): a(f'<g transform="translate({x},{y}) rotate({r}) scale({s})"><path d="M-34,-8 L-32,-20 L-12,-22 L-4,-36 L16,-36 L22,-21 L34,-18 L35,-8 Z" fill="{c}" stroke="{INK}" stroke-width="2.5"/><circle cx="-19" cy="-8" r="9" fill="{INK}"/><circle cx="20" cy="-8" r="9" fill="{INK}"/></g>')
def top(x,y,r,c=OR): a(f'<g transform="translate({x},{y}) rotate({r})"><rect x="-8" y="-14" width="16" height="28" rx="4" fill="{c}" stroke="{INK}" stroke-width="2"/><rect x="-5" y="2" width="10" height="6" fill="{INK}"/></g>')
a(f'<rect width="{W}" height="{H}" fill="{BG}"/><defs>')
for n,c in (('o',OR),('k',INK),('d',DIM)): a(f'<marker id="{n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{c}"/></marker>')
a('</defs>')
# 1 plan
t(50,58,'1. From above',28,w=700)
cx,cy,R=360,370,225
a(f'<circle cx="{cx}" cy="{cy}" r="{R+48}" fill="#bdb09c"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="#a89a86"/><circle cx="{cx}" cy="{cy}" r="{R-26}" fill="#e6dccb" stroke="{DIM}" stroke-dasharray="4 5"/>')
for i in range(6):
    g=i*-60; r=math.radians(g); sx,sy=math.sin(r),-math.cos(r)
    a(f'<g transform="translate({cx+sx*(R+26)},{cy+sy*(R+26)}) rotate({g})"><rect x="-27" y="-28" width="54" height="55" fill="#fff" stroke="{INK}" stroke-width="2.5"/></g>')
    t(cx+sx*(R+28),cy+sy*(R+28)+7,f'D{i+1}',20,w=700,an='middle')
    ln(cx+sx*(R-6),cy+sy*(R-6),cx+sx*(R-68),cy+sy*(R-68),OR,4,m='o')
t(cx,cy-6,'Arena floor',22,w=700,an='middle'); t(cx,cy+22,'6 cars at most',18,DIM,an='middle')
t(cx,cy+R+88,'Dark ring: curved wall. Outer ring: seating.',18,DIM,an='middle')
# 2 respawn
t(790,58,'2. After a wreck',28,w=700)
st=[('Your car is wrecked','anywhere in the arena'),('You wait in a random doorway','out of reach, nobody can hit you'),('You drive out and jump in','no ghost mode'),('You are in the fight','the doorway is closed to you')]
for i,(p,q) in enumerate(st):
    y=100+i*132; a(f'<rect x="790" y="{y}" width="760" height="100" rx="8" fill="#fff" stroke="{GR}" stroke-width="2"/><circle cx="840" cy="{y+50}" r="23" fill="{OR}"/>'); t(840,y+58,str(i+1),23,'#fff',700,'middle'); t(888,y+45,p,23,w=700); t(888,y+74,q,19,DIM)
    if i<3: ln(840,y+102,840,y+128,INK,3,m='k')
    x=1455; b=y+80
    if i==0:
        car(x,b,-8,1,'#8b8177'); 
        for dx,dy,rr in((-8,-50,13),(10,-58,10),(22,-44,8)): a(f'<circle cx="{x+dx}" cy="{b+dy+4}" r="{rr}" fill="#5d554e" opacity=".55"/>')
    elif i==1: a(f'<path d="M{x-58},{b} V{b-62} H{x+58} V{b}" fill="none" stroke="{INK}" stroke-width="5"/>'); ln(x-66,b,x+66,b,INK,5); car(x,b,0,1)
    elif i==2: a(f'<path d="M{x-85},{b-16} H{x-30} V{b}" fill="none" stroke="{INK}" stroke-width="5"/>'); car(x+18,b-24,8,.95)
    else: ln(x-80,b,x+75,b,INK,5); car(x+20,b,0,1); ln(x-20,b-22,x-62,b-22,DIM,3); a(f'<path d="M{x-72},{b-34} l20,24 m0,-24 l-20,24" stroke="#b3261e" stroke-width="5"/>')
# 3 section
t(50,738,'3. From the side, cut through D3 and D6',28,w=700); t(1550,738,'Not to scale',18,DIM,an='end')
g=1140; L,Rr=330,1270; d=1000; r=85
for s,x,n in((1,L,'D3'),(-1,Rr,'D6')):
    X=lambda v:x-s*v
    a(f'<polygon points="{X(0)},{d-86} {X(150)},{d-196} {X(196)},{d-196} {X(196)},{d-86}" fill="#bdb09c" stroke="{INK}" stroke-width="2.5"/>')
    for k in range(4): a(f'<circle cx="{X(28+k*38)}" cy="{d-116-k*28}" r="7" fill="{INK}"/><rect x="{X(28+k*38)-7}" y="{d-109-k*28}" width="14" height="14" fill="{INK}"/>')
    a(f'<rect x="{min(X(0),X(196))}" y="{d-86}" width="196" height="86" fill="#fff" stroke="{INK}" stroke-width="3"/>')
    t(X(170),d-54,n,22,w=700,an='middle')
    a(f'<path d="M{X(196)},{d} H{X(0)} V{g-r} Q{X(0)},{g} {X(-r)},{g} H800" fill="none" stroke="{INK}" stroke-width="9"/>')
t(L-98,d-212,'Seating',19,DIM,an='middle'); t(Rr+98,d-212,'Seating',19,DIM,an='middle')
car(L-75,d-5,0,1.05); car(L+130,d-22,6,1.05)
a(f'<path d="M{L-20},{d-52} Q{L+190},{d-90} {L+330},{g-22}" fill="none" stroke="{OR}" stroke-width="4" stroke-dasharray="10 8" marker-end="url(#o)"/>')
t(L+235,d-52,'Jump in',22,OR,700)
t(800,g+36,'Arena floor (flat)',20,w=700,an='middle')
# no return
car(Rr-120,g-6,0,1.05,BL); 
a(f'<path d="M{Rr-75},{g-34} Q{Rr-22},{g-40} {Rr-22},{g-88}" fill="none" stroke="{BL}" stroke-width="4" marker-end="url(#k)"/><path d="M{Rr-36},{g-126} l28,28 m0,-28 l-28,28" stroke="#b3261e" stroke-width="6"/>')
t(Rr-50,d-36,'No way back up',22,'#b3261e',700,'end')
ln(L-24,d+10,L-24,g,DIM,2,m='d'); ln(L-24,g,L-24,d+10,DIM,2,m='d'); t(L-36,1076,'about 6 m',19,DIM,an='end'); t(L-36,1100,'(my suggestion)',17,DIM,an='end')
ln(Rr+14,g-22,Rr+60,g-8,DIM,2); t(Rr+66,g-2,'Curved wall',19,DIM)
open('sk.html','w').write(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="Liberation Sans,Arial,sans-serif">'+''.join(o)+'</svg>')
