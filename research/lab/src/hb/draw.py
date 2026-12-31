import json,numpy as np
from PIL import Image,ImageDraw
O=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy'];s=420/3.7;Sx=Image.new('RGB',(3*1200,4*840//1+0),'#e9e2d3')
C=['#0090ff','#ff3c3c','#00a050','#b000ff','#ff9000','#00b0b0','#c06000']
for i,k in enumerate(O):
    d=json.load(open(k+'_fit.json'));ty,tz,sc=d['t']
    for j,v in enumerate(('top','side')):
        im=Image.open(f'../sheet/img/{k}_{v}.png').convert('RGB');D=ImageDraw.Draw(im);w,h=im.size
        for n,(z0,z1,W,y0,y1) in enumerate(d['body']+[[a+tz,b+tz,c,e+ty,f+ty] for a,b,c,e,f in d['gun']]):
            c='#222' if n>=len(d['body']) else C[n%7]
            if v=='top':D.rectangle([w/2+z0*s,h/2-W*s,w/2+z1*s,h/2+W*s],outline=c,width=6)
            else:D.rectangle([w/2-z1*s,h/2-(y1-2.9)*s,w/2-z0*s,h/2-(y0-2.9)*s],outline=c,width=6)
        im=im.crop((0,0,w,h)) ;Sx.paste(im.resize((600,420)),(i%3*1200+j*600,i//3*840//2))
Sx.crop((0,0,3600,1680)).resize((1800,840)).save('d.png')
