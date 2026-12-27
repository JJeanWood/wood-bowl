# planches de TOUTES les cartes redessinées, telles qu'elles sont dans le Labo
import re,json,sys
sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
s=open('comfy/da/retro/poser.py').read();N=sorted({int(x) for x in re.findall(r"(\d+):\('",s)}|{144})
d=json.load(open('comfy/da/numeros.json'));N=[n for n in N if str(n) in d]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26);S=300;K=30
L=[(n,'/home/claude/wood-bowl/'+d[str(n)]) for n in N];print(len(L))
for p in range(0,len(L),K):
    q=L[p:p+K];W=Image.new('RGB',(5*S,((len(q)+4)//5)*S),'#f1e9d2');D=ImageDraw.Draw(W)
    for i,(n,f) in enumerate(q):
        W.paste(Image.open(f).convert('RGB').resize((S,S),Image.LANCZOS),(i%5*S,i//5*S));D.text((i%5*S+8,i//5*S+6),str(n),font=F,fill='white',stroke_width=4,stroke_fill='black')
    W.save(f'/tmp/envoi/tout-{p//K+1}.jpg',quality=86);print(p//K+1,q[0][0],q[-1][0])
