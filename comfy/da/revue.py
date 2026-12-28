# numérote les nouveaux visages (362 et suivants) et fait des planches de contrôle 4 x 3 en grand
import json,glob,os
from PIL import Image,ImageDraw,ImageFont
O='/home/claude/outils-comfy/comfy/da/numeros.json';J='/home/claude/wood-bowl/'
d=json.load(open(O));vu=set(d.values())
neufs=sorted(glob.glob(J+'img/*.jpg'));k=max(map(int,d))
for f in neufs:
    r=f[len(J):]
    if r in vu or 'amis_reserve' in r or r.endswith('barnabus.jpg'):continue
    k+=1;d[str(k)]=r
json.dump(d,open(O,'w'),ensure_ascii=False,indent=0)
N=[int(n) for n in d if int(n) not in (350,351)];print(len(N),k,[ (n,d[str(n)]) for n in N if n>361])
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30);S=370
for p in range(0,len(N),12):
    W=Image.new('RGB',(4*S,3*S));D=ImageDraw.Draw(W)
    for i,n in enumerate(N[p:p+12]):
        W.paste(Image.open(J+d[str(n)]).convert('RGB').resize((S,S),Image.LANCZOS),(i%4*S,i//4*S));D.text((i%4*S+6,i//4*S+4),str(n),font=F,fill='white',stroke_width=4,stroke_fill='black')
    W.save(f'/tmp/rev/{p//12+1:02d}.jpg',quality=88)
