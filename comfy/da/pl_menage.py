# pl_menage.py sortie titre "59c 60b 138d ..." : une ligne par personnage : actuel, A, B, C (D = l'image actuelle corrigée à la main) ; mon choix encadré de vert
import sys,os,json,glob,re
from PIL import Image,ImageDraw,ImageFont
D='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';f=lambda s:ImageFont.truetype(D,s);S=300;B=44;d=json.load(open('comfy/da/numeros.json'))
U='/mnt/user-data/uploads/output/'
try:nom={int(k):v[0] for k,v in json.load(open('/tmp/usage.json'))['clubs'].items()}
except Exception:nom={}
MAIN={138,263,313,361,184,220,137,323}
def src(n,v):
    if v=='d' and n in MAIN:return f'/tmp/ret/{n}.jpg'
    for l in ('mn12','mn8','mn11','mn10','mn9','mn8','mn7','mn1','mn2','mn3','mn4','mn5','mn6'):
        for t in ('f',''):
            p=U+f'wb_{l}_{n}{v}{t}_00001_.png'
            if os.path.exists(p):return p
if __name__=='__main__':
    P=[(int(x[:-1]),x[-1]) for x in sys.argv[3].split()];LT=[[v for v in 'abcdefghij' if src(n,v) and os.path.exists(src(n,v)) and not(n==321 and v in 'aci')] for n,_ in P];C=1+max(map(len,LT))
    W=Image.new('RGB',(C*(S+8)+8,64+len(P)*(S+B+10)),'#f1e9d2');q=ImageDraw.Draw(W);q.text((10,12),sys.argv[2],font=f(34),fill='#1d1b18')
    for i,(n,c) in enumerate(P):
        y=64+i*(S+B+10);t=f'{n}'+(f' · {nom[n][0]} ({nom[n][1]})' if n in nom else '');q.text((10,y+8),t,font=f(24),fill='#1d1b18')
        W.paste(Image.open('/home/claude/wood-bowl/'+d[str(n)]).convert('RGB').resize((S,S),Image.LANCZOS),(8,y+B));q.text((16,y+B+4),'actuel',font=f(22),fill='white',stroke_width=3,stroke_fill='black')
        for j,v in enumerate(LT[i]):
            p=src(n,v);x=8+(j+1)*(S+8)
            if not p or not os.path.exists(p):continue
            W.paste(Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS),(x,y+B))
            if v==c:q.rectangle((x-2,y+B-2,x+S+1,y+B+S+1),outline='#1f9d4d',width=9)
            q.text((x+12,y+B+6),v.upper(),font=f(34),fill='#7dffb0' if v==c else 'white',stroke_width=4,stroke_fill='black')
    W.save(sys.argv[1],quality=86);print(W.size)
