# 152 : peau bleu ardoise -> gris foncé des elfes noirs ; cheveux, yeux et armure ne bougent pas
import cv2,numpy as np
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
a=cv2.imread(U%'rz4_152a');h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);H,S,V=h[...,0],h[...,1],h[...,2]
m=((H>93)&(H<126)&(S>22)&(S<108)&(V>128)&(V<215)).astype(np.uint8);m[890:]=0;m[790:,:400]=0;m[790:,730:]=0
k,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=8);m=(s[:,4]>60)[l]&(m>0)
w=cv2.GaussianBlur(cv2.dilate(m.astype(np.float32),np.ones((3,3))),(3,3),0)[...,None]
g=np.clip((V-V.min())/186,0,1.08)[...,None]**1.5*np.array([138,125,134],np.float32)
o=(a*(1-w)+g*w).clip(0,255).astype(np.uint8)
cv2.imwrite(U%'rz4_152gris',o);cv2.imwrite('/tmp/envoi/p152.jpg',np.hstack([a,o])[::1,::1][:900])
