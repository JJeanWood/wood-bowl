# 176 : peau turquoise -> gris mauve des elfes noirs (celle du 168)
import cv2,numpy as np
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
a=cv2.imread(U%'rz8_176a');h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);H,S,V=h[...,0],h[...,1],h[...,2]
print(h[480,850],h[660,590],h[300,840])
w=np.clip(1-np.maximum(np.abs(H-94)-8,0)/4,0,1)*np.clip((S-70)/40,0,1)
w=cv2.GaussianBlur(w,(3,3),0)[...,None]
g=(V/235)[...,None]*np.array([140,126,136],np.float32)
o=(a*(1-w)+g*w).clip(0,255).astype(np.uint8)
# ombres violettes du visage et du cou -> gris plus foncé (le maillot et les cheveux ne bougent pas)
z=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(z,[np.array([(320,130),(600,120),(880,230),(900,480),(800,620),(690,780),(560,800),(370,560)],np.int32)],255)
m=((H>112)&(H<128)&(S>75)&(V>115)&(z>0)).astype(np.float32);m=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(3,3),0)[...,None]
gs=np.clip(V/165,0,1.05)[...,None]*np.array([98,84,92],np.float32)
o=(o*(1-m)+gs*m).clip(0,255).astype(np.uint8)
cv2.imwrite(U%'rz8_176gris',o);cv2.imwrite('/tmp/envoi/p176.jpg',np.hstack([a,o,cv2.imread(U%'rz8_168a')])[::2,::2])
