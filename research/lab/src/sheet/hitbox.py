# picture of the hit boxes: boxes.json drawn over the model, same scale for all
import json,subprocess
from PIL import Image,ImageDraw,ImageFont
B=json.load(open('../lab/boxes.json')); O=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy']; N=lambda k:{'Rig':'War Rig','Hotrod':'Hot Rod'}.get(k,k); s=420/3.7
acc={l.split()[0]:l for l in open('../hb/acc.txt') if 'level' in l}
fp=subprocess.check_output(['fc-match','-f','%{file}','Liberation Sans:bold']).decode(); f1=ImageFont.truetype(fp,40); f2=ImageFont.truetype(fp.replace('-Bold','-Regular'),27)
S=Image.new('RGB',(3720,2610),'#e9e2d3'); D=ImageDraw.Draw(S); D.text((40,30),'New hit boxes: blue = car, red = gun (turns with the turret). Left from above, right from the side. Same scale for all.',font=f1,fill='#3a2a22'); res={}
for i,k in enumerate(O):
    q=B[k]; R=q['rect']; g=[[a+q['tz'],b+q['tz'],w,c+q['ty'],d+q['ty']] for a,b,w,c,d in q['gun']]; T=[]
    for v in ('top','side'):
        im=Image.open(f'img/{k}_{v}.png').convert('RGBA'); w,h=im.size
        for L,c in ((q['body'],(0,110,235)),(g,(225,45,25))):
            m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
            r=[[w/2+a*s,h/2-W*s,w/2+b*s,h/2+W*s] if v=='top' else [w/2-b*s,h/2-(y1-2.9)*s,w/2-a*s,h/2-(y0-2.9)*s] for a,b,W,y0,y1 in L]
            for x in r: d.rectangle(x,fill=255)
            e=m.resize(m.size); from PIL import ImageFilter; e=Image.composite(Image.new('L',m.size,255),Image.new('L',m.size,0),m).filter(ImageFilter.MinFilter(7)); from PIL import ImageChops; line=ImageChops.subtract(m,e)
            im.paste(Image.new('RGBA',im.size,c+(255,)),(0,0),m.point(lambda p:70 if p else 0)); im.paste(Image.new('RGBA',im.size,c+(255,)),(0,0),line)
        t=im.convert('RGB'); t.save(f'img/{k}_hit{v}.png'); T.append(t)
    X,Y=i%3*1240,130+i//3*620; [S.paste(t.resize((600,420),Image.LANCZOS),(X+20+600*j,Y+120)) for j,t in enumerate(T)]; top=max([b[4] for b in q['body']+g])
    a=acc[k].replace('|',' ').split(); p=[float(x[:-1]) for x in a if x.endswith('%')]; res[k]=dict(length=round(R[1]-R[0],2),width=round(2*R[2],2),body=q['top'],top=round(top,2),n=len(q['body']),ng=len(q['gun']),level=p[0],levelx=p[1],above=p[2],abovex=p[3])
    D.text((X+40,Y+20),N(k),font=f1,fill='#3a2a22'); D.text((X+40,Y+70),f"{res[k]['length']:.1f} m long, {res[k]['width']:.1f} m wide, {q['top']:.1f} m high ({top:.1f} m with gun)",font=f2,fill='#3a2a22')
S.save('hit-boxes.png',optimize=True); json.dump(res,open('hit.json','w'),indent=1); [print(k,x) for k,x in res.items()]; S.resize((1860,1305)).save('c.png')
