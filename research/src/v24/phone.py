from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',46)
def im(n,box=None):
    i=Image.open(f'/tmp/w/v24_{n}.png').convert('RGB'); W,H=i.size
    if box: i=i.crop([int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)])
    return i.resize((1440,round(1440*i.height/i.width)),Image.LANCZOS)
def stack(out,L):
    R=[(im(n,b),t) for n,t,b in L]; h=sum(i.height+12 for i,_ in R)-12; S=Image.new('RGB',(1440,h),'#1b1614'); y=0
    for i,t in R:
        S.paste(i,(0,y)); d=ImageDraw.Draw(S); w=d.textlength(t,font=F); d.rectangle([0,y,w+48,y+76],fill='#1b1614'); d.text((24,y+10),t,font=F,fill='#f3e3c4'); y+=i.height+12
    S.save('/mnt/project-files/game/visuals/'+out,quality=90)
c=(.1,0,.82,.95)
stack('sample-car.jpg',[('old_front','Now',c),('new_front','New',c),('old_back','Now',c),('new_back','New',c),('new_gun','New: the gun',(0,.1,.9,1))])
stack('sample-people.jpg',[('old_fans','Now',None),('new_fans','New',None),('new_fans3','New: up close',None),('new_chase','New: while driving',None)])
