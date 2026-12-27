# 195 : signes japonais effacés ; 298 : l'image B avec la peau bleu-gris de la A
import numpy as np,cv2
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
a=cv2.imread(U%'rl7_195c')
L=[(10,160),(430,80),(525,80),(525,210),(495,370),(410,405),(365,480),(370,590),(250,700),(170,700),(10,330)]
R=[(1003,222),(998,190),(998,110),(1110,65),(1240,90),(1240,200),(1275,340),(1275,470),(1160,645),(975,645),(1000,480),(955,380),(985,250)]
m=np.zeros(a.shape[:2],np.uint8)
cv2.fillPoly(m,[np.array([(x/2,y/2+100) for x,y in L],np.int32),np.array([((x-760)/2+760,y/2+300) for x,y in R],np.int32)],255)
a[m>0]=(182,139,3)[:3]
cv2.imwrite(U%'rl7_195net',a)
b=cv2.imread(U%'rl4_298b');h=cv2.cvtColor(b,cv2.COLOR_BGR2HSV).astype(np.float32)
H,S,V=h[...,0],h[...,1],h[...,2]
w=np.clip(1-np.maximum(np.abs(H-95)-9,0)/4,0,1)*np.clip((S-90)/40,0,1)
w=cv2.GaussianBlur(w,(3,3),0)
n=h.copy();n[...,0]=99;n[...,1]=S*.43;n[...,2]=V*.80
n=cv2.cvtColor(np.clip(n,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
cv2.imwrite(U%'rl4_298peau',(b*(1-w[...,None])+n*w[...,None]).astype(np.uint8))
# 79 : le cadre noir du fond remplacé par le fond jaune
a=cv2.imread(U%'rl4_79c');v=a.max(2).astype(int)
m=((v>=20)&(v<=60)&(np.ptp(a.astype(int),axis=2)<16)).astype(np.uint8)
z=np.zeros_like(m);z[:76]=1;z[:640,940:]=1;m&=z
q,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)
k=l==(1+np.argmax(st[1:,4]))
k=cv2.dilate(k.astype(np.uint8),np.ones((5,5)))
k[640:]=0
# coins et bavures d'encre du cadre
k[64:78,:370]=1;k[64:78,570:]=1;k[:600,938:958]=1
pom=np.zeros_like(k);pom[:76,372:566]=((v[:76,372:566]<20)|(v[:76,372:566]>100)).astype(np.uint8)
pom=cv2.morphologyEx(pom,cv2.MORPH_OPEN,np.ones((2,2)));k[pom>0]=0
f=np.zeros_like(a);src=a[:,90:180];f[:]=np.tile(src,(1,12,1))[:,:1024];f[:80]=a[90,120]
a=np.where(k[...,None]>0,f,a)
cv2.imwrite(U%'rl4_79fond',a)
