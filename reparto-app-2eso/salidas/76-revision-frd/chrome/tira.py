import sys
from PIL import Image
files=sys.argv[2:]; ims=[Image.open('capturas2/'+f).convert('RGB') for f in files]
h=1600; ims=[i.crop((0,0,i.width,min(i.height,h))) for i in ims]
ims=[i.resize((i.width//2,i.height//2)) for i in ims]
W=sum(i.width for i in ims)+10*(len(ims)-1); H=max(i.height for i in ims)
out=Image.new('RGB',(W,H),'black'); x=0
for i in ims: out.paste(i,(x,0)); x+=i.width+10
out.save(sys.argv[1])
