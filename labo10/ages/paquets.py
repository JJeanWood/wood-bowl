# copie du Labo : les portraits de img/age en 4 fichiers + jeu-base.js qui les charge. python3 labo10/ages/paquets.py <dossier de sortie>
import os,sys,io,json,base64
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');O=sys.argv[1];os.makedirs(O,exist_ok=True)
L=sorted(os.listdir(R+'/img/age'));n=(len(L)+3)//4
for i in range(4):
    D={}
    for f in L[i*n:i*n+n]:
        b=io.BytesIO();Image.open(R+'/img/age/'+f).convert('RGB').resize((288,288),Image.LANCZOS).save(b,'JPEG',quality=74,optimize=True)
        D['age/'+f[:-4]]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
    open('%s/ages-%d.js'%(O,i+1),'w').write('Object.assign(window.AGES_D,'+json.dumps(D,separators=(',',':'))+');')
# 02/01/2027 : les portraits absents de l'artefact (limité à 512 fichiers) : halfelins, rats, Chaos… Une vieille partie peut encore avoir ces joueurs (« Petit-Jean Croque-Pomme » s'affichait en image cassée)
A=set(json.load(open(sys.argv[2]))) if len(sys.argv)>2 else None;X={}
if A:
    for d,_,fs in os.walk(R+'/img'):
        for f in fs:
            p=os.path.relpath(os.path.join(d,f),R)
            if f.endswith('.jpg') and p not in A and not p.startswith('img/age/'):
                b=io.BytesIO();Image.open(os.path.join(R,p)).convert('RGB').resize((256,256),Image.LANCZOS).save(b,'JPEG',quality=72,optimize=True);X[p[4:-4]]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
    open(O+'/ages-4.js','a').write('Object.assign(window.AGES_D,'+json.dumps(X,separators=(',',':'))+');')
VIDE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
s=open(R+'/jeu-base.js').read()+"""
/* COPIE DU LABO seulement : portraits des trois âges, chargés après l'écran titre */
window.AGES_D={};window.AGES_X=new Set(__X__);window.AGES_B={};window.AGES_BLOB=false;
/* 02/01/2027 (fluidité) : une adresse courte par portrait (blob:) au lieu de recopier 30 Ko d'image dans la page à chaque dessin ; essayé d'abord, abandonné si la page le refuse */
const ageBlob=t=>{const d=window.AGES_D[t];if(!window.AGES_BLOB||!d)return d;let b=window.AGES_B[t];if(!b){const s=atob(d.slice(d.indexOf(',')+1)),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=window.AGES_B[t]=URL.createObjectURL(new Blob([u],{type:'image/jpeg'}))}return b};
window.AGE_IMG=t=>ageBlob(t)||(window.AGES_X.has(t)?'__VIDE__':'img/'+(t.startsWith('age/')?teteBase(t):t)+'.jpg');
addEventListener('load',()=>{let n=4;for(let i=1;i<5;i++){const e=document.createElement('script');e.src='ages-'+i+'.js';e.onload=()=>{if(--n)return;const fin=()=>{try{rendre()}catch(x){}};try{const k=Object.keys(window.AGES_D)[0];window.AGES_BLOB=true;const u=ageBlob(k),m=new Image();window.AGES_BLOB=false;m.onload=()=>{window.AGES_BLOB=true;fin()};m.onerror=()=>{window.AGES_B={};fin()};m.src=u}catch(x){window.AGES_BLOB=false;fin()}};document.head.appendChild(e)}});
"""
open(O+'/jeu-base.js','w').write(s.replace('__X__',json.dumps(sorted(X))).replace('__VIDE__',VIDE))
