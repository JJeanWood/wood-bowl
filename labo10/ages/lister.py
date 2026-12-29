# 29/12 : lit img/age/ et écrit la liste des âges dessinés (TETES_AGE) dans moteur.js. Puis : node multijoueur/empreinte.js --ecrire
import os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');D={}
for f in sorted(os.listdir(R+'/img/age')) if os.path.isdir(R+'/img/age') else []:
    m=re.match(r'(.+)_([jmv])\.jpg$',f)
    if m:
        k=re.sub('^chaos-','chaos/',m[1]);assert os.path.exists(R+'/img/'+k+'.jpg'),k;D[k]=D.get(k,'')+m[2]
p=R+'/moteur.js';s=open(p,encoding='utf8').read()
s2=re.sub(r'const TETES_AGE=\{[^}]*\}',lambda _:'const TETES_AGE={'+','.join("'%s':'%s'"%x for x in D.items())+'}',s,count=1)
assert 'const TETES_AGE={' in s2;open(p,'w',encoding='utf8').write(s2);print(len(D),'personnages,',sum(map(len,D.values())),'portraits')
