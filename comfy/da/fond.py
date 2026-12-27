# Fond pâle -> fond de couleur (demande de Juju, 27/12) : multiplie, donc trames et contours à l'encre restent. fond(entrée, sortie, couleur)
import numpy as np,cv2
U='/mnt/user-data/uploads/output/wb_%s_00001_.png'
T={'orange':(248,140,60),'jaune':(250,196,30),'vert':(72,190,140),'rose':(250,130,170),'turquoise':(60,170,190),'violet':(128,98,190),'rouge':(226,42,42),'bleu':(70,160,220)}
def fond(e,s,coul,poches=()):  # poches : cadres (x0,y0,x1,y1 sur 1024) où les trous entre les mèches sont du fond
    a=cv2.imread(U%e);f=a.astype(np.int16)
    b=np.concatenate([a[4:300,4:60].reshape(-1,3),a[4:300,-60:-4].reshape(-1,3)])
    q,n=np.unique(b//4,axis=0,return_counts=True);c=q[n.argmax()]*4+2
    m=(np.abs(f-c).max(2)<16).astype(np.uint8)
    k,l,st,ce=cv2.connectedComponentsWithStats(m,connectivity=4)
    bord=set(np.unique(np.concatenate([l[0],l[:540,0],l[:540,-1]])))-{0}
    P={i for i in range(1,k) for x0,y0,x1,y1 in poches if st[i,4]>12 and x0<ce[i][0]<x1 and y0<ce[i][1]<y1}
    ok=np.array([i>0 and ((i in bord and st[i,4]>40) or i in P) for i in range(k)])
    r=ok[l].astype(np.uint8)
    # points de trame enfermés dans le fond
    k2,l2,s2,_=cv2.connectedComponentsWithStats(1-r,connectivity=4)
    r|=((s2[:,4]<260)[l2]&(l2>0)).astype(np.uint8)
    r=cv2.dilate(r,np.ones((3,3),np.uint8))[...,None]
    t=np.array(T[coul][::-1],np.float32)
    n=np.clip(a.astype(np.float32)/c*t,0,255).astype(np.uint8)
    cv2.imwrite(U%s,np.where(r>0,n,a))
F={'rz1_9b':('turquoise',[(105,540,270,770),(775,560,930,770)]),
'rz2_10b':('jaune',[(690,560,880,730),(845,420,885,520)]),
'rz2_28a':('rouge',[(220,0,350,180),(800,40,940,760),(170,630,300,790)]),
'rz2_33d':('bleu',[(300,530,372,640),(640,540,745,682)]),
'rz2_40c':('orange',[(85,640,185,745),(755,640,970,768)]),
'rz1b_78d':('violet',[(560,0,920,230)]),
'rz3_23c':('orange',[]),'rz4_131a':('turquoise',[(870,150,960,340),(690,510,760,620)]),'rz4_161d':('jaune',[]),'rz6_211d':('jaune',[(160,480,280,540),(680,540,800,720)]),'rz7_269b':('turquoise',[])}
if __name__=='__main__':
    for e,(c,p) in F.items(): fond(e,e+'f',c,p)
