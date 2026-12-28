exec(open('fd/m.py').read().split("if __name__")[0])
D={296:'rouge',305:'jaune',306:'turquoise',307:'bleu',312:'orange'};L=[]
for n in D:
    a=cv2.imread(f'fd/avant/{n}.jpg');m=masque(a)
    A=cv2.resize(a,(P,P),interpolation=cv2.INTER_CUBIC)
    h=cv2.cvtColor(A,cv2.COLOR_BGR2HSV).astype(np.float32);h[...,1]=np.clip(h[...,1]*1.22,0,255);v=h[...,2]/255;h[...,2]=np.clip(v**.88*1.05,0,1)*255
    A=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    t=(m<.6).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(t)
    for i in range(1,k):
        if s[i,4]<900: m[l==i]=1
    t=(m>.35).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(t)
    for i in range(1,k):
        if s[i,4]<2500: m[l==i]=0
    m=cv2.erode(m,np.ones((3,3)));m=np.clip((m-.35)/.4,0,1)[...,None]
    r=np.clip(A*m+trame(D[n],n)*(1-m),0,255).astype(np.uint8);r=cv2.resize(r,(480,480),interpolation=cv2.INTER_AREA);cv2.imwrite(f'fd/o/{n}.png',r)
    L.append(np.vstack([cv2.resize(a,(480,480)),r]))
cv2.imwrite('fd/p3.jpg',np.hstack(L))
