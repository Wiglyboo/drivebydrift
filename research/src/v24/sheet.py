import sys
from PIL import Image
L=sys.argv[1:]; im=[Image.open(f'/tmp/w/v24_{n}.png').resize((960,540)) for n in L]
c=Image.new('RGB',(1920,540*((len(im)+1)//2)))
for i,m in enumerate(im): c.paste(m,(i%2*960,i//2*540))
c.save('/tmp/w/v24_sheet.png')
