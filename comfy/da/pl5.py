# pl5.py sortie n:lot:lotz ... : avant, A B C (ancien lissé), D E (de zéro)
import sys,os
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
out,*N=sys.argv[1:];S=270;H=S+30
im=Image.new('RGB',(S*6+24,H*len(N)),'#f1e9d2');d=ImageDraw.Draw(im)
for i,k in enumerate(N):
    k,l,z=k.split(':');im.paste(Image.open(f'/tmp/orig/{k}.jpg').convert('RGB').resize((S,S)),(0,i*H+30));d.text((8,i*H+4),f'{k} avant',font=F,fill='#1d1b18')
    for j,v in enumerate('abcde'):
        x=S+24+j*S;p=f'/mnt/user-data/uploads/output/wb_{l if j<3 else z}_{k}{v}_00001_.png'
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS),(x,i*H+30))
        d.text((x+8,i*H+4),f'{k} {v.upper()}',font=F,fill='#b3261e')
im.save(out,quality=88)
