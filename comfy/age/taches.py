# 29/12 (Juju) : efface les taches d'encre (polygones en 480 px, dessinés à l'œil), sans toucher au personnage. python3 taches.py <sortie>
import cv2,numpy as np,sys,os
W=os.environ.get('SRC','/home/claude/wood-bowl/img/');O=sys.argv[1];os.makedirs(O+'/age',exist_ok=True)
bx=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
# 'F' : tout ce qui n'est pas du fond ; 'D' : seulement le sombre (garde les trames claires) ; 'R' : sombre sur le maillot, rebouché avec la couleur autour
T={
'humain_j6':[('F',[(0,105),(66,105),(74,150),(83,200),(92,230),(95,254),(60,258),(30,268),(0,285)]),('F',bx(405,165,480,222)),('C',[(322,62),(352,66),(372,96),(376,128),(352,138),(330,112)]),('C',bx(374,374,428,424))],
'age/humain_j6_m':[('D',[(0,90),(60,90),(74,150),(80,190),(92,225),(97,248),(60,262),(0,290)])],
'age/humain_j6_v':[('F',[(0,80),(48,80),(66,135),(70,170),(77,200),(90,236),(98,252),(62,262),(30,262),(26,278),(12,298),(0,312)]),('F',bx(420,175,470,205)),('F',[(424,204),(466,204),(478,238),(446,241),(424,246)])],
'orque0':[('F',[(373,70),(480,70),(480,186),(440,202),(400,222),(358,236),(354,214),(359,194),(373,170)]),('C',bx(36,284,88,330)),('C',bx(64,238,92,258)),('C',bx(376,384,414,428))],
'age/orque0_j':[('F',[(374,110),(450,110),(450,232),(362,232),(358,200),(374,140)]),('C',bx(58,236,92,256)),('C',bx(80,255,93,272)),('C',bx(378,386,414,424))],
'age/orque0_v':[('F',bx(368,118,450,214))],
'elfe_s2':[('F',[(18,16),(104,16),(108,60),(104,172),(18,172)]),('F',bx(340,20,412,121)),('F',[(408,118),(474,118),(474,268),(386,268),(366,222),(366,170),(392,148)])],
'age/elfe_s2_j':[('F',[(16,40),(104,40),(100,162),(16,162)]),('F',bx(346,44,410,114)),('F',[(396,142),(458,130),(462,262),(376,262),(366,190)])],
'age/elfe_s2_v':[('F',bx(28,30,106,156)),('F',bx(344,22,408,119)),('F',[(412,116),(448,116),(448,252),(372,252),(366,190),(400,150)])],
'elfe_s8':[('F',[(0,0),(120,0),(116,60),(98,84),(84,82),(82,110),(86,150),(80,202),(0,206)])],
'age/elfe_s8_j':[('F',[(0,0),(120,0),(116,60),(98,86),(84,84),(82,110),(86,150),(80,196),(0,202)])],
'age/elfe_s8_v':[('F',[(0,0),(118,0),(114,60),(98,84),(84,82),(82,110),(86,150),(80,196),(24,212),(0,216)])],
'age/elfenoir_v3_m':[('F',bx(56,258,110,316))],
'elfenoir_v3':[('F',[(50,205),(98,205),(103,232),(116,250),(116,340),(108,390),(50,390)]),('F',bx(438,238,479,292))],
'age/gobelin_v2_j':[('F',[(0,0),(110,0),(110,150),(80,144),(60,140.5),(40,138.3),(23,137.5),(0,137.5)]),('F',[(0,137),(22,138),(23,142),(33,155),(50,174.5),(62,189.5),(74,203),(74,216),(0,216)]),('F',bx(42,246,74,282)),('F',bx(380,210,446,286)),('L',[(23,138),(40,138.7),(60,141),(80,144.5),(100,148.5),(112,151)]),('L',[(23,139),(33,153.5),(50,173),(62,188),(76,203)])],
'age/gobelin_v2_m':[('F',[(0,0),(134,0),(134,50),(118,85),(118,147),(100,144.5),(80,141.5),(60,139.5),(40,138.3),(10,139),(0,139)]),('F',[(0,138),(8,140),(9,144),(20,156.5),(40,174.5),(60,189.5),(72,197),(72,250),(0,250)]),('D',bx(38,248,55,288)),('L',[(10,140),(40,139),(60,140.2),(80,142.2),(100,145.2),(118,148)]),('L',[(10,141),(20,155),(40,173),(60,188),(73,194.5)])],
'gobelin_v2':[('F',[(0,0),(118,0),(118,154),(100,151),(80,146.5),(60,142.5),(40,139.7),(8,139.7),(0,139.7)]),('F',[(0,139),(7,140),(8,144),(20,156.5),(40,175),(55,188.5),(70,202.5),(74,226),(60,250),(56,280),(0,280)]),('F',bx(392,214,444,266)),('L',[(8,140.2),(40,140.2),(60,143),(80,147),(100,151.3),(119,154.6)]),('L',[(8,141.5),(20,155),(40,173.5),(55,187),(71,202)])],
}
def go(k,L):
    a=cv2.imread(W+k+'.jpg');r=a.astype(np.float32);g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(int);n=g.shape[0]
    for t,p in L:
        if t=='L':
            lw=np.zeros((n*8,n*8),np.uint8);cv2.polylines(lw,[np.round(np.array(p)*n/60).astype(np.int32)],False,255,int(20*n/480));lw=cv2.resize(lw,(n,n),interpolation=cv2.INTER_AREA)[...,None]/255.;r=r*(1-lw)+np.array([16,14,14])*lw;continue
        P=np.zeros(g.shape,np.uint8);cv2.fillPoly(P,[np.round(np.array(p)*n/480).astype(np.int32)],1);z=P>0
        if t=='R':
            m=((g<85)&z).astype(np.uint8);m=cv2.dilate(m,np.ones((5,5),np.uint8));r=cv2.inpaint(r.astype(np.uint8),m,4,cv2.INPAINT_TELEA).astype(np.float32);continue
        # couleur du fond : la plus fréquente des couleurs claires de la zone
        q=(a[z]//8).astype(int);c=q[:,0]*4096+q[:,1]*64+q[:,2];c=c[g[z]>75];u,ct=np.unique(c,return_counts=True);b=u[ct.argmax()]
        px=a[z][(np.abs(q-[b//4096,b//64%64,b%64]).max(1)<=1)];fd=np.median(px,0)
        if t=='C':
            m=cv2.dilate((z&(g<fd.mean()*.8)).astype(np.uint8),np.ones((5,5),np.uint8))&P;w=cv2.GaussianBlur(m.astype(np.float32),(0,0),.7)[...,None];r=r*(1-w)+fd*w;continue
        # dégradé vertical : médiane par bande
        F=np.tile(fd,(n,1)).astype(np.float32);d=np.abs(a.astype(int)-fd).max(2)
        for y in range(n):
            s=z[max(0,y-12):y+13]&(d[max(0,y-12):y+13]<26);e=a[max(0,y-12):y+13][s]
            if len(e)>25:F[y]=np.median(e,0)
        F=cv2.GaussianBlur(F.reshape(n,1,3),(1,31),0).reshape(n,3);d=np.abs(a.astype(np.float32)-F[:,None]).max(2)
        m=(z&(d>(9 if t in 'FH' else 9))) if t!='D' else z&(cv2.erode(g.astype(np.uint8),np.ones((3,3),np.uint8))<118)
        m=cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8))&P
        w=cv2.GaussianBlur(m.astype(np.float32),(0,0),.6)[...,None];w=np.where(m[...,None]>0,np.maximum(w,.98),w*(P[...,None]>0))
        G=F[:,None]+(np.random.RandomState(1).randn(n,n,1)*1.2)
        r=r*(1-w)+G*w
    cv2.imwrite('%s/%s.jpg'%(O,k),np.clip(r,0,255).astype(np.uint8),[1,93])
for k,L in T.items():go(k,L)
K=list(T);S=[]
for i in range(0,len(K),3):
    R=[cv2.resize(cv2.imread(O+'/'+k+'.jpg'),(640,640),interpolation=cv2.INTER_LANCZOS4) for k in K[i:i+3]]
    while len(R)<3:R.append(np.full((640,640,3),255,np.uint8))
    S.append(np.hstack(R))
for j in range(0,len(S),2):cv2.imwrite('/tmp/pl/tac%d.jpg'%(j//2),np.vstack(S[j:j+2]),[1,88])
