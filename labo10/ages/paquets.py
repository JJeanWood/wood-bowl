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
s=open(R+'/jeu-base.js').read()+"""
/* COPIE DU LABO seulement : portraits des trois âges, chargés après l'écran titre */
window.AGES_D={};window.AGE_IMG=t=>window.AGES_D[t]||'img/'+teteBase(t)+'.jpg';
addEventListener('load',()=>{let n=4;for(let i=1;i<5;i++){const e=document.createElement('script');e.src='ages-'+i+'.js';e.onload=()=>{if(!--n)try{rendre()}catch(x){}};document.head.appendChild(e)}});
"""
open(O+'/jeu-base.js','w').write(s)
