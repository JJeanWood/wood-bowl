# planches numérotées de TOUS les personnages, par peuple, avec mes remarques (rouge) et ses préférés (étoile)
import json,os
from PIL import Image,ImageDraw,ImageFont
B='/home/claude/outils-comfy/comfy/da/';J='/home/claude/wood-bowl/'
d={int(k):v for k,v in json.load(open(B+'numeros.json')).items()}
R={}
def m(t,*N):
    for n in N:R[n]=t if n not in R else R[n]+', '+t
m('épaule = casque',18,147,186,210,258,364);m('épaule = ballon',249,250);m('casque = ballon',69,70,155,156,158,248)
m('ballon + casque',67);m('ballon posé là',115,200,236);m('2e casque collé',102,293,294)
m('sans épaulières',24,25,26,27,36,37,44,45,46,71,72,73,84,86,89,90,91,117,118,119,123,124,125,132,133,134,135,170,171,172,173,177,187,204,205,206,207,216,217,218,219,222,223,224,225,251,252,253,261,262,263)
def j(*g):
    for n in g[1:]:m(f'sosie du {g[0]}',n)
j(19,20,21,22);j(24,25,26,27);j(43,44,45,46);j(58,59,60,61);j(68,69,70);j(89,90,91);j(104,105,107);j(113,114,115,116);j(117,118,119)
j(123,124,126);j(132,133,134,135);j(147,148,149);j(155,156,158);j(170,171,173);j(188,189);j(199,200);j(204,205,206,207);j(209,210,214,215)
j(216,217,218,219);j(222,223,224,225);j(234,235);j(239,240,241);j(247,248,249,250);j(257,259,260);j(36,37);j(83,84)
m('peau rose',106);m('peau violette',138);m('peau bleue',137,361);m('peau 2 couleurs',268);m("ce n'est plus un orque",53)
m('nez de clown',184,220,263,313);m('ne fait pas naine',188,189,192,193,199);m('cornes mal placées',125,253);m('bandeau mal placé',177)
m('autre style',87,92,93,367);m('lettres coupées',87,92,323);m('gros cadre',11,60,105,186,260)
m('visage raté',321);m('un humain, pas un elfe noir',340);m('2e tête en trop',342);m("n'est plus utilisé",29)
FAV=set([1,2,3,4,6,7,8,13,14,42,43,47,48,50,51,54,62,68,74,81,83,136,139,140,151,181,185,194,227,228,229,230,232,233,234,238,239,242,254,267,295]+list(range(94,101)))
assert not FAV&set(R),FAV&set(R)
json.dump({str(k):R[k] for k in sorted(R)},open(B+'remarques.json','w'),ensure_ascii=False,indent=0)
P=[('humains','Humains',lambda f:f.startswith('img/humain')),('orques','Orques',lambda f:f.startswith('img/orque')),('elfes','Elfes',lambda f:f.startswith('img/elfe') and 'noir' not in f),('elfes-noirs','Elfes noirs',lambda f:f.startswith('img/elfenoir')),('nains','Nains',lambda f:f.startswith('img/nain')),('gobelins','Gobelins',lambda f:f.startswith('img/gobelin')),('piliers','Piliers',lambda f:f.startswith('img/pilier')),('legendes','Légendes',lambda f:f.startswith('img/leg/')),('amis','Légendes des copains et Barnabus',lambda f:'img/amis/' in f or 'barnabus' in f)]
D='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FN=ImageFont.truetype(D,30);FT=ImageFont.truetype(D,40);S=300;H=S+66;G=12;C=5;L=5;T=70
os.makedirs('/tmp/envoi/tous',exist_ok=True);reste=dict(d);tot=0
def fit(D_,t,w):
    for s in range(21,10,-1):
        f=ImageFont.truetype(D,s)
        if D_.textlength(t,font=f)<=w:return f
    return f
for cle,titre,ok in P+[('chaos','Chaos (peuple en pause)',lambda f:True)]:
    N=[n for n in sorted(reste) if n not in(350,351) and ok(reste[n])]
    for n in N:reste.pop(n)
    tot+=len(N);nb=(len(N)+C*L-1)//(C*L)
    for p in range(nb):
        q=N[p*C*L:(p+1)*C*L];W=Image.new('RGB',(C*(S+G)+G,T+((len(q)+C-1)//C)*(H+G)+G),'#f1e9d2');D_=ImageDraw.Draw(W)
        D_.text((G,12),titre+(f'  {p+1}/{nb}' if nb>1 else ''),font=FT,fill='#1d1b18')
        for i,n in enumerate(q):
            x=G+i%C*(S+G);y=T+i//C*(H+G);r=R.get(n)
            D_.rectangle((x-4,y-4,x+S+3,y+H-1),fill='#b3261e' if r else '#fffaf0')
            W.paste(Image.open(J+d[n]).convert('RGB').resize((S,S),Image.LANCZOS),(x,y));c='white' if r else '#1d1b18'
            D_.text((x+6,y+S+1),str(n)+('  ★' if n in FAV else ''),font=FN,fill=c)
            if r:
                a=r.split(', ');a=[a[0],', '.join(a[1:])] if len(a)>1 else ['',a[0]]
                D_.text((x+72,y+S+8),a[0],font=fit(D_,a[0],S-78),fill=c);D_.text((x+6,y+S+38),a[1],font=fit(D_,a[1],S-10),fill=c)
        W.save(f'/tmp/envoi/tous/{cle}{"-"+str(p+1) if nb>1 else ""}.jpg',quality=87)
print(tot,len(R),reste)
