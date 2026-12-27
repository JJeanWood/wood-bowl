# pl.py lot sortie n1 n2 ... : colonne « avant », puis a b c
import sys,os
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
lot,out,*N=sys.argv[1:];S=330;H=S+34
im=Image.new('RGB',(S*4+30,H*len(N)),'#f1e9d2');d=ImageDraw.Draw(im)
for i,k in enumerate(N):
    nom=''
    if ':' in k:k,nom=k.split(':')
    im.paste(Image.open(f'/tmp/orig/{k}.jpg').resize((S,S)),(0,i*H+34));d.text((8,i*H+5),f'{k} avant · {nom}',font=F,fill='#1d1b18')
    for j,v in enumerate('abc'):
        p=f'/mnt/user-data/uploads/output/wb_{lot}_{k}{v}_00001_.png';x=S+30+j*S
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS),(x,i*H+34))
        d.text((x+8,i*H+5),f'{k} {v.upper()}',font=F,fill='#b3261e')
im.save(out,quality=88)
