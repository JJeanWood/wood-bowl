exec(open('fd/m.py').read().split("if __name__")[0])
def garde(m,z,ok,mini=60):   # dans la zone z, rend au personnage les pixels ok reliés à lui
    x0,y0,x1,y1=z;b=np.zeros(m.shape,np.uint8);b[y0:y1,x0:x1]=ok[y0:y1,x0:x1]
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((5,5)))
    t=((m>.5)|(b>0)).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(t);g=1+s[1:,4].argmax()
    b=((l==g)&(b>0)).astype(np.float32)
    return np.maximum(m,cv2.GaussianBlur(cv2.dilate(b,np.ones((5,5))),(0,0),1))
def repare(n,A,m):
    M=A.max(2)
    if n in(150,58):   # fond uni : tout ce qui n'est pas ce bleu nuit relié au bord est le personnage
        c=np.median(A[300:420,960:1015].reshape(-1,3),0);f=(np.abs(A-c).max(2)<14).astype(np.uint8)
        k,l,s,_=cv2.connectedComponentsWithStats(f);bd=set(np.unique(l[0]))|set(np.unique(l[:650,-1]))|set(np.unique(l[:180,0]))|set(np.unique(l[250:640,0]));bd-={0}
        g=np.isin(l,[i for i in bd if s[i,4]>300]) 
        b=(~g).astype(np.float32);b[:686 if n==150 else 640]=0;b=cv2.GaussianBlur(b,(0,0),1);z=np.zeros_like(m);z[:,760 if n==150 else 830:]=1
        m=np.maximum(m,b*z)
    if n==169: m=garde(m,(640,0,900,420),(M>120).astype(np.uint8))
    if n==35: m=garde(m,(640,470,740,620),(M<30).astype(np.uint8))
    if n==257: m=garde(m,(690,470,775,640),(M<30).astype(np.uint8));m=garde(m,(225,470,320,640),(M<30).astype(np.uint8))
    return m
def go():
    L=[]
    for n in list(C)+LG:
        a=cv2.imread(f'fd/avant/{n}.jpg');m=cv2.imread(f'fd/o/{n}m.png',0).astype(np.float32)/255
        A=cv2.resize(a,(P,P),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        if n in(256,257): # oreilles claires sur fond sombre
            sat=(A.max(2)-A.min(2)>45)&(A.max(2)>95)
            sat=cv2.morphologyEx(sat.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)));sat=cv2.dilate(sat,np.ones((9,9)))
            m=np.maximum(m,cv2.GaussianBlur(sat.astype(np.float32),(0,0),1.2))
        # petits trous dans le personnage : bouchés
        t=(m<.6).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(t)
        for i in range(1,k):
            if s[i,4]<(900 if n in LG else 500): m[l==i]=1
        # poussières hors du personnage : enlevées
        t=(m>.35).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(t)
        for i in range(1,k):
            if s[i,4]<2500: m[l==i]=0
        if n==35:
            z=m[365:560,270:385];z[z>.12]=1;
        if n==77: z=m[690:,900:];z[z>.12]=1
        if n==257: z=m[480:570,700:750];z[z<.9]=0
        if n==35: m[:, 1008:]=0; m[1004:]=0
        m=repare(n,A,m)
        m=cv2.erode(m,np.ones((3,3)));m=np.clip((m-.35)/.4,0,1)[...,None]
        f=trame(C[n],n) if n in C else rayons(n)
        r=np.clip(A*m+f*(1-m),0,255).astype(np.uint8)
        if n==35: r=cv2.resize(r[24:1000,24:1000],(P,P),interpolation=cv2.INTER_CUBIC)
        r=cv2.resize(r,(480,480),interpolation=cv2.INTER_AREA);cv2.imwrite(f'fd/o/{n}.png',r);L.append((n,r))
    return dict(L)
R=go()
cv2.imwrite('fd/z.jpg',np.vstack([np.hstack([cv2.resize(R[n],(640,640)) for n in r]) for r in ([35,77,256],[257,323,349])]))
