from PIL import Image
m=Image.new('RGB',(1920,1080+420))
for i,k in enumerate(['Buggy','Rally','Interceptor','Hotrod']): m.paste(Image.open(f'/tmp/w/lab_{k}.png').convert('RGB').resize((960,540)),(i%2*960,i//2*540))
for i,k in enumerate(['Pickup','Bus','Camper']): m.paste(Image.open(f'/tmp/w/l2_{k}.png').convert('RGB'),(i*640,1080))
m.save('/tmp/w/lab_mix.png')
