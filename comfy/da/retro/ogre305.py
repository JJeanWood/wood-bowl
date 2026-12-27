# 305 A : la coulure noire du front est effacée
import numpy as np,cv2
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
a=cv2.imread(U%'rc2_305a');T=lambda L:np.array([(x/3+240,y/3+60) for x,y in L])
P=[(905,100),(985,103),(1100,112),(1165,128),(1150,150),(1112,230),(1108,300),(1108,350),(1092,470),(1092,560),(1118,600),(1110,668),(1086,688),(1072,570),(1030,535),(1030,470),(1012,340),(1012,250),(985,250),(978,190),(905,130)]
m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(T(P)).astype(np.int32)],255)
ref=a[int(60+230/3):int(60+290/3),int(240+780/3):int(240+960/3)].reshape(-1,3).astype(float)
c=np.median(ref,0);r=np.random.default_rng(1);g=cv2.GaussianBlur(r.normal(0,3.5,a.shape[:2]).astype(np.float32),(3,3),0)
f=np.clip(c+g[...,None],0,255);k=cv2.GaussianBlur(m,(3,3),0)[...,None]/255
a=(a*(1-k)+f*k).astype(np.uint8)
def trait(L,e):
    q=np.round(T(L)*16).astype(np.int32);cv2.polylines(a,[q],False,(18,14,16),e,cv2.LINE_AA,4)
trait([(890,94),(980,100),(1080,109),(1180,126)],6)
trait([(1005,343),(1060,338),(1125,341)],1)
trait([(1030,404),(1075,398)],1)
cv2.imwrite(U%'rc2_305net',a);cv2.imwrite('/tmp/da/z305.png',a[40:420,200:800])
