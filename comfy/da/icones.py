# icones.py sortie n... : cartes posées, numérotées, avec la petite icône à côté
import sys
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
out,*N=sys.argv[1:];S=250;c=5;W=S+70
im=Image.new('RGB',(c*W,(len(N)+c-1)//c*(S+34)),'#f1e9d2');d=ImageDraw.Draw(im)
for i,n in enumerate(N):
    a=Image.open(f'comfy/da/retro/{n}.jpg').convert('RGB');x=i%c*W;y=i//c*(S+34)
    im.paste(a.resize((S,S),Image.LANCZOS),(x,y+30));im.paste(a.resize((56,56),Image.LANCZOS),(x+S+4,y+30));d.text((x+6,y+3),n,font=F,fill='#b3261e')
im.save(out,quality=90)
