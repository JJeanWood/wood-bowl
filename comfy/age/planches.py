# planches des trois âges : numéros habituels (comfy/da/numeros.json)
import json,os,re,sys
from PIL import Image,ImageDraw,ImageFont
W='/home/claude/wood-bowl/img/';C='/home/claude/outils-comfy/comfy/'
sys.path.insert(0,C);src=open(C+'age2.py').read().split("if __name__=='__main__'")[0];os.chdir('/home/claude/outils-comfy');exec(src);C='/home/claude/outils-comfy/comfy/';W='/home/claude/wood-bowl/img/';F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
N=json.load(open(C+'da/numeros.json'));N={v:k for k,v in N.items()} if not isinstance(next(iter(N.values())),(int,)) and str(next(iter(N))).isdigit() else N
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def num(k):return N.get(k,N.get(k+'.jpg',N.get('img/'+k+'.jpg','?')))
def im(k,a):
    if natif(k)==a:return W+k.replace('chaos-','chaos/')+'.jpg'
    p=W+'age/%s_%s.jpg'%(k,a);return p if os.path.exists(p) else None
def planche(nom,titre,L,noms={}):
    s=200;col=3;w=col*(3*s+22)+10;H=s+34;h=70+((len(L)+col-1)//col)*H+6
    S=Image.new('RGB',(w,h),'#f4ecd8');d=ImageDraw.Draw(S);d.text((14,10),titre,font=F(30),fill='#2b2118');d.text((14,46),"Chaque joueur : jeune (23 ans et moins), force de l'âge (24 à 29), vétéran (30 et plus). Cadre rouge = l'image d'aujourd'hui.",font=F(15),fill='#6b5a45')
    for i,k in enumerate(L):
        x=10+i%col*(3*s+22);y=70+i//col*H
        d.text((x,y+4),str(num(k))+('  '+noms[k] if k in noms else ''),font=F(19),fill='#a31d1d')
        for j,a in enumerate('jmv'):
            p=im(k,a);X=x+j*s
            if p:S.paste(Image.open(p).convert('RGB').resize((s-4,s-4),Image.LANCZOS),(X,y+28))
            else:d.text((X+40,y+110),'à refaire',font=F(18),fill='#999')
            if natif(k)==a:d.rectangle((X,y+28,X+s-5,y+28+s-5),outline='#d11',width=5)
    p='/mnt/user-data/outputs/%s.jpg'%nom;S.save(p,quality=86);print(p,S.size,len(L));return p
if __name__=='__main__':
    N={v[4:-4].replace('chaos/','chaos-'):int(k) for k,v in json.load(open(C+'da/numeros.json')).items()}
    E=json.load(open('/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json'))['etat'];nm={};L=[]
    for T in E['teams'][:6]:
        for p in T['joueurs']:
            k=str(p['tete']).replace('chaos/','chaos-')
            if (k in FI or k in PI):nm[k]='%s, %d ans'%(p['nom'],p['age']);L.append(k)
    L=list(dict.fromkeys(L))
    for i in range(0,len(L),21):planche('ages-01-vos-joueurs-%d'%(i//21+1),'Les joueurs de la ligue (%d)'%(i//21+1),L[i:i+21],nm)
    n=2;T={}
    for k in sorted(list(FI)+list(PI),key=lambda k:N.get(k,999)):T.setdefault(re.match('[a-z]+',k)[0],[]).append(k)
    for r,t in dict(humain='Humains',orque='Orques',elfe='Elfes',elfenoir='Elfes noirs',nain='Nains',gobelin='Gobelins',pilier='Piliers',chaos='Peuple du Chaos (en pause)').items():
        K=[k for k in T[r] if k not in nm]
        for i in range(0,len(K),24):planche('ages-%02d-%s-%d'%(n,r,i//24+1),'%s (%d)'%(t,i//24+1),K[i:i+24])
        n+=1
