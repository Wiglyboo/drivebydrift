from PIL import Image
m=Image.new('RGB',(1280,1440))
for i,n in enumerate(['v0','dr2']): m.paste(Image.open(f'/tmp/w/{n}.png').convert('RGB'),(0,i*720))
m.crop((250,0,1280,1440)).save('/mnt/project-files/game/arena/doorways.jpg',quality=88)
