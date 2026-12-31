from PIL import Image
K='Pickup Rig Brute Camper Bus Interceptor Scrapper Rally Hotrod Hearse Buggy'.split()
m=Image.new('RGB',(1920,1680))
for i,k in enumerate(K): m.paste(Image.open(f'/tmp/w/l2_{k}.png').convert('RGB'),(i%3*640,i//3*420))
m.save('/tmp/w/l2_all.png')
