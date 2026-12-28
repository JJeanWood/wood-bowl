import json,cv2,numpy as np,onnxruntime as o,os
N=json.load(open('/home/claude/outils-comfy/comfy/da/numeros.json'));G='/home/claude/wood-bowl/'
se=o.InferenceSession('fd/isnet.onnx');inp=se.get_inputs()[0].name
def masque(a):
    b=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_CUBIC)[...,::-1].astype(np.float32)
    b=b/255-np.array([.485,.456,.406],np.float32)
    m=se.run(None,{inp:b.transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min());return m
T={'orange':(248,140,60),'jaune':(250,196,30),'vert':(72,190,140),'rose':(250,130,170),'turquoise':(60,170,190),'violet':(150,110,205),'rouge':(226,52,46),'bleu':(70,160,220)}
P=1024
yy,xx=np.mgrid[0:P,0:P].astype(np.float32)
def trame(c,seed):
    c=np.array(T[c][::-1],np.float32);f=np.ones((P,P,3),np.float32)*c
    # points de trame qui grossissent vers le bas d'un coin
    a=np.deg2rad(45);s=17.;u=(xx*np.cos(a)+yy*np.sin(a))/s;v=(-xx*np.sin(a)+yy*np.cos(a))/s
    d=np.hypot(u-np.round(u),v-np.round(v))*s
    r=np.clip((np.hypot(xx-512,(yy-430))-330)/420,0,1)*7.5
    k=np.clip(r-d+.5,0,1)[...,None]
    return f*(1-k)+c*.72*k
def rayons(seed,cx=512,cy=520):
    g=np.random.RandomState(seed);an=np.arctan2(yy-cy,xx-cx);R=np.hypot(xx-cx,yy-cy)
    f=np.ones((P,P,3),np.float32)*np.array((40,200,252),np.float32)
    bl=np.zeros((P,P),np.float32)
    for i in range(64):
        t=-np.pi+2*np.pi*(i+g.uniform(-.3,.3))/64;w=g.uniform(.012,.034);r0=g.uniform(250,430)
        d=np.abs((an-t+np.pi)%(2*np.pi)-np.pi)
        bl=np.maximum(bl,np.clip((w*np.clip((R-r0)/330,0,1.6)-d)*R+.5,0,1))
    cr=np.array((225,248,255),np.float32)
    f=f*(1-bl[...,None])+cr*bl[...,None]
    a=np.deg2rad(45);s=16.;u=(xx*np.cos(a)+yy*np.sin(a))/s;v=(-xx*np.sin(a)+yy*np.cos(a))/s
    d=np.hypot(u-np.round(u),v-np.round(v))*s;k=np.clip(np.clip((R-430)/330,0,1)*6.5-d+.5,0,1)[...,None]
    return f*(1-k)+np.array((40,140,245),np.float32)*k
C={31:'orange',32:'bleu',35:'jaune',58:'rose',76:'rouge',77:'jaune',82:'turquoise',150:'violet',169:'orange',175:'rouge',256:'bleu',257:'violet'}
LG=[321,323,336,342,349]
if __name__=='__main__':
    os.makedirs('fd/o',exist_ok=True);L=[]
    for n in list(C)+LG:
        a=cv2.imread(G+N[str(n)]);m=masque(a);cv2.imwrite(f'fd/o/{n}m.png',(m*255).astype(np.uint8))
        A=cv2.resize(a,(P,P),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        m=cv2.erode(m,np.ones((3,3)));m=np.clip((m-.35)/.4,0,1)[...,None]
        f=trame(C[n],n) if n in C else rayons(n)
        r=np.clip(A*m+f*(1-m),0,255).astype(np.uint8);r=cv2.resize(r,(480,480),interpolation=cv2.INTER_AREA);cv2.imwrite(f'fd/o/{n}.png',r)
        L.append(r)
    while len(L)%6:L.append(L[0]*0)
    cv2.imwrite('fd/o.jpg',np.vstack([np.hstack(L[i:i+6]) for i in range(0,len(L),6)]))
