# retouches à la main : fonds ternes -> vifs, peau d'elfe noir, dernières lettres, taches d'encre isolées
import cv2,numpy as np,os
from PIL import Image
S='/mnt/user-data/uploads/output/wb_%s_00001_.png';O='comfy/duo/finies/';os.makedirs(O,exist_ok=True)
def ouvre(n):return np.array(Image.open(S%n).convert('RGB')).astype(np.float32)
def fond(a,neuf,tol=70):
    v=a[:40].reshape(-1,3);u,k=np.unique((v//8).astype(int),axis=0,return_counts=True);c=u[k.argmax()]*8+4.
    d=np.abs(a-c).sum(2);t=np.clip((tol-d)/(tol*.5),0,1)
    m=(t>0).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(m);ok=np.isin(l,[i for i in set(l[2,:])|set(l[:480,2])|set(l[:480,-3]) if i]);t=t*ok
    return a+(np.array(neuf)-c)*t[...,None]
def taches(a,neuf,maxi=1500,prot=()):
    neuf=np.array(neuf,float);f=np.abs(a-neuf).sum(2)<60;n,l,st,_=cv2.connectedComponentsWithStats((~f).astype(np.uint8))
    for i in range(1,n):
        x,y,w,h,s=st[i]
        if s<maxi and not any(p[0]<=x<=p[2] and p[1]<=y<=p[3] for p in prot):a[cv2.dilate((l==i).astype(np.uint8),np.ones((5,5)))>0]=neuf
    return a
def coul(a):
    v=a[:40].reshape(-1,3);u,k=np.unique((v//4).astype(int),axis=0,return_counts=True);b=u[k.argmax()];return np.median(v[((v//4).astype(int)==b).all(1)],axis=0)
def peau(a,b,vers=(122,115,124)):
    x0,y0,x1,y1=b;z=a[y0:y1,x0:x1];r,g,bl=z[...,0],z[...,1],z[...,2];m=(r>150)&(g>75)&(r-g<110)&(r-g>25)&(np.abs(g-bl)<40);L=z.mean(2)/125.
    z[m]=(np.array(vers)*L[m][:,None]).clip(0,255);return a
def plat(a,b,c,s=90):
    x0,y0,x1,y1=b;z=a[y0:y1,x0:x1];t=np.abs(z-np.array(c,float)).sum(2)>s;t=cv2.dilate(t.astype(np.uint8),np.ones((5,5)))>0;z[t]=c;return a
def sauve(a,n):Image.fromarray(a.clip(0,255).astype(np.uint8)).save(O+n+'.png')
a=ouvre('rt1a_maina');sauve(taches(a,coul(a),900,[(630,250,740,420)]),'main')
a=ouvre('rt1a_chopesb');sauve(taches(a,coul(a),700,[(440,280,800,420)]),'chopes')
a=ouvre('rt1a_dosa');sauve(taches(a,coul(a),900),'dos')
a=ouvre('rt1a_ballonb');sauve(taches(a,coul(a),1500),'ballon')
a=fond(ouvre('rt1a_complotb'),(150,190,35),85);sauve(taches(a,(150,190,35),2500,[(600,200,1344,700)]),'complot')
a=peau(ouvre('rt1a_defia'),(800,600,1250,896));sauve(a,'defi')
sauve(ouvre('rt1a_poinga'),'poing')
sauve(fond(ouvre('sc2a_potionb'),(240,120,30),60),'potion')
sauve(ouvre('sc2a_cartesc'),'cartes');a=ouvre('sc2a_orquesa');sauve(taches(a,coul(a),500),'orques')
a=ouvre('rt1a_maina') if 0 else ouvre('gr1a_una');sauve(taches(a,coul(a),900),'photo_jaune')
a=ouvre('gr1a_deuxb');sauve(a,'photo_rouge')
