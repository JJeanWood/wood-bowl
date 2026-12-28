# 28/12, 16h37 (Juju) : 220 nez normal ; 302 plus de R sur le front (écrit wb_…f : pris en priorité par pl_menage.src)
import cv2,numpy as np
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
a=cv2.imread(U%'mn4_220b');x0,y0,x1,y1=452,362,596,462;z=a[y0:y1,x0:x1];H=cv2.cvtColor(z,cv2.COLOR_BGR2HSV)
joue=np.median(a[400:425,395:440].reshape(-1,3),0);print('joue',joue)
v=H[...,2].astype(float);m=((H[...,1]>120)&(v>120)&((H[...,0]<12)|(H[...,0]>165))).astype(np.uint8)
yy,xx=np.mgrid[y0:y1,x0:x1];m*=((((xx-524)/62.)**2+((yy-414)/46.)**2)<1).astype(np.uint8)
t=np.clip(v/np.percentile(v[m>0],70),.0,1.1)[...,None]*np.array((150,178,240.));w=cv2.GaussianBlur(m.astype(np.float32),(3,3),0)[...,None]
a[y0:y1,x0:x1]=np.clip(z*(1-w)+t*w,0,255).astype(np.uint8);cv2.imwrite(U%'mn4_220bf',a)
b=cv2.imread(U%'mn5_302b');x0,y0,x1,y1=498,96,560,154;z=b[y0:y1,x0:x1];p=np.median(z.reshape(-1,3)[z.reshape(-1,3).min(1)>170],0);print('front',p)
d=cv2.dilate((z.min(2)<205).astype(np.uint8),np.ones((3,3),np.uint8))[...,None];b[y0:y1,x0:x1]=np.where(d>0,p,z).astype(np.uint8);cv2.imwrite(U%'mn5_302bf',b)
