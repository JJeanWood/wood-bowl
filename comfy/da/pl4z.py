# pl4z.py sortie n:lot ... : actuel, puis a b c d de zéro
import sys,os
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
out,*N=sys.argv[1:];S=300;H=S+30
im=Image.new('RGB',(S*5+24,H*len(N)),'#f1e9d2');d=ImageDraw.Draw(im)
for i,k in enumerate(N):
    k,l=k.split(':');p=f'/home/claude/outils-comfy/comfy/da/retro/{k}.jpg'
    if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((S,S)),(0,i*H+30))
    d.text((8,i*H+4),f'{k} maintenant',font=F,fill='#1d1b18')
    for j,v in enumerate('abcd'):
        x=S+24+j*S;p=f'/mnt/user-data/uploads/output/wb_{l}_{k}{v}_00001_.png'
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS),(x,i*H+30))
        d.text((x+8,i*H+4),f'{k} {v.upper()}',font=F,fill='#b3261e')
im.save(out,quality=88)
