exec(open('fd/m.py').read().split("if __name__")[0])
def go():
    L=[]
    for n in list(C)+LG:
        a=cv2.imread(G+N[str(n)]);m=cv2.imread(f'fd/o/{n}m.png',0).astype(np.float32)/255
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
            z=m[365:560,270:385];z[z>.12]=1;z=m[500:600,650:700];z[z<.97]=0
        if n==77: z=m[690:,900:];z[z>.12]=1
        if n==257: z=m[480:570,700:750];z[z<.9]=0
        if n==35: m[:, 1008:]=0; m[1004:]=0
        m=cv2.erode(m,np.ones((3,3)));m=np.clip((m-.35)/.4,0,1)[...,None]
        f=trame(C[n],n) if n in C else rayons(n)
        r=np.clip(A*m+f*(1-m),0,255).astype(np.uint8)
        if n==35: r=cv2.resize(r[24:1000,24:1000],(P,P),interpolation=cv2.INTER_CUBIC)
        r=cv2.resize(r,(480,480),interpolation=cv2.INTER_AREA);cv2.imwrite(f'fd/o/{n}.png',r);L.append((n,r))
    return dict(L)
R=go()
cv2.imwrite('fd/z.jpg',np.vstack([np.hstack([cv2.resize(R[n],(640,640)) for n in r]) for r in ([35,77,256],[257,323,349])]))
