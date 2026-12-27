# les neuf derniers : fonds et peau du 161
import sys;sys.path.insert(0,'comfy/da')
import cv2,numpy as np
from fond import fond,U,T
fond('rz10_236c','rz10_236f','rose',[(40,390,175,750),(100,390,240,560),(860,370,1010,570)])
fond('rz10_269a','rz10_269f','turquoise',[(0,130,230,350),(950,630,1024,770),(740,570,810,640)])
def sombre(e,s,coul,tol=20):   # fond sombre -> couleur vive, encre gardée
    a=cv2.imread(U%e);f=a.astype(np.int16)
    b=np.concatenate([a[4:300,4:60].reshape(-1,3),a[4:300,-60:-4].reshape(-1,3)])
    q,n=np.unique(b//4,axis=0,return_counts=True);c=q[n.argmax()]*4+2
    m=(np.abs(f-c).max(2)<tol).astype(np.uint8)
    k,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)
    bord=set(np.unique(np.concatenate([l[0],l[:540,0],l[:540,-1]])))-{0}
    r=np.isin(l,[i for i in bord if st[i,4]>40]).astype(np.uint8)
    k2,l2,s2,_=cv2.connectedComponentsWithStats(1-r,connectivity=4)
    pt=(s2[:,4]<700)[l2]&(l2>0)          # trames et taches enfermées dans le fond
    r=cv2.dilate(r,np.ones((3,3),np.uint8))
    v=np.clip(f.mean(2)/c.mean(),0,1);v[v>.8]=1
    n=(v[...,None]*np.array(T[coul][::-1],np.float32))
    n[pt]=np.array(T[coul][::-1])*.8
    cv2.imwrite(U%s,np.where((r>0)[...,None]|pt[...,None],n,a).clip(0,255).astype(np.uint8))
sombre('rz10_243d','rz10_243f','violet')
sombre('rz11_180b','rz11_180f','turquoise')
a=cv2.imread(U%'rz10_161c');h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);H,S,V=h[...,0],h[...,1],h[...,2]
z=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(z,[np.array([(100,440),(240,330),(285,265),(560,225),(830,185),(850,240),(700,440),(650,480),(745,610),(480,860),(420,700),(330,640)],np.int32)],255)
m=((H>86)&(H<130)&(S>45)&(S<200)&(V>105)&(z>0)).astype(np.uint8)
k,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);m=(st[:,4]>60)[l]&(m>0)
w=cv2.GaussianBlur(cv2.dilate(m.astype(np.float32),np.ones((3,3))),(3,3),0)[...,None]
g=np.where((H>104)[...,None],np.array([104,92,100],np.float32),np.array([140,126,136],np.float32))*np.clip(V/np.where(H>104,175,234),0,1.1)[...,None]
cv2.imwrite(U%'rz10_161gris',(a*(1-w)+g*w).clip(0,255).astype(np.uint8))
