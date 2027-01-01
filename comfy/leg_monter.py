# Montage : Jojo devant, les quatre légendaires autour, La Jambe une main dans son dos.
import sys,math,random,numpy as np,cv2;sys.path.insert(0,'comfy')
import leg1 as g,fete3 as f
from fete_monter import titre,nuit
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
U='/mnt/user-data/uploads/output/wb_'
SRC={'jambe':('leg1_jambea','clin1_jambeb'),'urzha':('leg1_urzhad','clin1_urzhab'),'lirian':('leg1_liriand','clin1_lirianb'),'nakka':('leg2_nakkaa','clin1_nakkab'),'jojo':('leg1_jojoa',None)}
def decoupe(n,src,clin):
    im=Image.open(U+src+'_00001_.png').convert('RGB');a=np.array(im).astype(np.float32);H,W=a.shape[:2];iso=cv2.resize(f.isnet(im),(W,H))
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u,v=xx/W,yy/H;B=np.stack([np.ones_like(u),u,v,u*u,v*v,u*v],-1)
    lab=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);s=iso<.05
    for _ in range(4):
        co=np.linalg.lstsq(B[s][::7],lab[s][::7],rcond=None)[0];F=B@co;D=np.sqrt(((lab-F)**2).sum(2));s=(D<10)&(iso<.3)
    fo=(D<15).astype(np.uint8);nb,L,st,_=cv2.connectedComponentsWithStats(fo,connectivity=4);bg=np.zeros((H,W),bool)
    for i in range(1,nb):
        x,y,w,h,s_=st[i]
        if s_>6000 and (x==0 or y==0 or x+w==W or y+h==H):bg|=L==i
        elif n in('urzha','nakka','lirian') and s_>40:bg|=L==i
        elif s_>160 and iso[L==i].mean()<.5:bg|=L==i
    m=~bg
    if n=='nakka':
        k=W/560;r=np.hypot((xx/k-262)/108,(yy/k-122)/96);an=(r>.78)&(r<1.16)&~((xx/k>183)&(yy/k>146))&~((xx/k>226)&(yy/k>128));m&=~(an&(yy/k<215)&(xx/k<400)&~((xx/k>372)))
        m&=~((xx/k<178)&(yy/k<190));z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[(np.array([(336,126),(349,148),(358,166),(364,182),(377,184),(377,90),(336,90)])*k).astype(np.int32)],1);m&=z==0
    if n=='lirian':m&=~((yy<236)&(xx>850))
    nb,L,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8);big=1+np.argmax(st[1:,4]);k=np.zeros((H,W),bool)
    for i in range(1,nb):
        x,y,w,h,s_=st[i]
        if i==big or (n=='jambe' and x<W*.33 and y<H*.5 and s_>25):k|=L==i
    return im,k.astype(np.float32)
# zones (x0,y0,x1,y1), True = tout ce qui n'est pas du tissu (écusson), False = lettres et chiffres (couleurs claires ou dorées, puis leur contour)
TX={'jojo':([[88,174,168],[80,174,176]],[(462,660,650,866,False),(646,606,728,700,True)]),
'jambe':([[198,86,78],[114,70,78]],[(590,808,752,984,False),(712,752,774,832,True)]),
'lirian':([[90,98,88]],[(512,676,763,778,False),(620,764,735,930,False),(700,628,741,690,False)]),
'nakka':([[76,42,102],[64,91,162]],[(530,726,717,812,False),(618,800,714,942,False),(658,684,716,742,True)]),
'urzha':([[252,234,222]],[(455,775,672,1008,True),(628,700,696,780,True)])}
def maillot(n,im):
    a=np.array(im);H,W=a.shape[:2];pal,Z=TX[n];t=a.astype(int);d=np.min([np.abs(t-np.array(c)).sum(2) for c in pal],0);tissu=d<34;M=np.zeros((H,W),np.uint8)
    for x0,y0,x1,y1,tout in Z:
        r=t[y0:y1,x0:x1]
        if tout:k=(d[y0:y1,x0:x1]>34)
        else:k=((r[...,0]-r[...,2]>48)|(r.min(2)>170))&(d[y0:y1,x0:x1]>60)&(r.sum(2)>260)
        k=cv2.dilate(k.astype(np.uint8),np.ones((15,15),np.uint8) if not tout else np.ones((5,5),np.uint8));M[y0:y1,x0:x1]|=k
    ok=tissu&(M==0);_,lab=cv2.distanceTransformWithLabels((~ok).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(ok);tab=np.zeros((lab.max()+1,3),np.uint8);tab[lab[ys,xs]]=a[ys,xs];f_=tab[lab];f_=cv2.medianBlur(f_,9)
    if n in('lirian','jojo'):w=cv2.GaussianBlur(ok.astype(np.float32),(0,0),22)+1e-5;f_=(cv2.GaussianBlur(a.astype(np.float32)*ok[...,None],(0,0),22)/w[...,None]).clip(0,255).astype(np.uint8)
    a[M>0]=f_[M>0];return Image.fromarray(a)
def perso(n,Z=3):
    src,cl=SRC[n];im,m=decoupe(n,src,cl);im=maillot(n,im);W,H=im.size;b=im.resize((W*Z,H*Z),Image.LANCZOS)
    # le visage de la carte, en haute définition (avec son clin d'oeil)
    T,px,py=g.C[n][3];c=Image.open(U+cl+'_00001_.png').convert('RGB') if cl else g.carte(n)
    K=np.array(g.depart(n)[0].split()[3]).astype(np.float32)/255;K=cv2.erode(K,np.ones((9,9)));K=np.clip((K-.55)/.4,0,1)
    if n=='nakka':
        yy,xx=np.mgrid[0:H,0:W];K=np.maximum(K,np.clip((1.05-np.hypot((xx-px-T*.415)/(T*.11),(yy-py-T*.49)/(T*.085)))/.15,0,1))
    k=Image.fromarray((K*255).astype(np.uint8)).resize((W*Z,H*Z),Image.BICUBIC);C=Image.new('RGB',(W*Z,H*Z));C.paste(c.resize((T*Z,T*Z),Image.LANCZOS),(px*Z,py*Z))
    b=Image.composite(C,b,k)
    al=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)).resize((W*Z,H*Z),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v:max(0,min(255,int((v-150)*3))))
    b.putalpha(al);return b
if __name__=='__main__':
    import pickle
    D={n:perso(n) for n in SRC};pickle.dump(D,open('/tmp/fe/leg.pkl','wb'))
    W,H=3600,2760;im,d,feu=nuit(W,H)
    for x,y,r,c in((1250,330,330,(255,205,70)),(1750,420,230,(120,225,235)),(3330,330,330,(255,110,120)),(2960,330,190,(190,240,110)),(300,1250,230,(240,130,220))):feu(x,y,r,c)
    R=random.Random(27)
    def conf(nb,ev=()):
        d=ImageDraw.Draw(im)
        for _ in range(nb):
            x,y=R.randrange(W),R.randrange(H);z=R.randrange(18,38);a=R.random()*3;c=R.choice([(255,208,70),(255,92,110),(110,220,235),(190,240,110),(255,255,245),(240,130,220)])
            if any(np.hypot(x-u,y-v)<r for u,v,r in ev):continue
            d.polygon([(x+math.cos(a+b)*z*k,y+math.sin(a+b)*z*k*.75) for b,k in((.5,1),(2.6,1),(3.6,1),(5.8,1))],fill=c,outline=(16,10,34))
    conf(150)
    L=[('urzha',570,2270,-70,1.8),('lirian',570,2880,235,1.85),('jambe',600,1010,160,1.85),('jojo',576,1740,470,2.05),('nakka',570,640,930,1.62)]
    for n,cx,X,Y,e in L:
        q=D[n]
        if n=='jambe':q=q.copy();z=q.split()[3];ImageDraw.Draw(z).rectangle((980*3,0,q.width,q.height),fill=0);q.putalpha(z)
        q=q.resize((int(1152*e),int(1152*e)),Image.LANCZOS);px=int(X-cx*e);M=Image.new('L',(W,H),0);M.paste(q.split()[3],(px,Y))
        k=M.resize((W//2,H//2)).filter(ImageFilter.MaxFilter(7)).resize((W,H),Image.BICUBIC);o=Image.new('L',(W,H),0);o.paste(k.filter(ImageFilter.GaussianBlur(26)),(18,26));im.paste((16,8,40),(0,0),o.point(lambda v:int(v*.55)));im.paste((14,10,22),(0,0),k)
        if n in('urzha','lirian'):r=Image.blend(q.convert('RGB'),Image.new('RGB',q.size,(50,25,90)),.08);r.putalpha(q.split()[3]);q=r
        im.paste(q,(px,Y),q)
        if n=='jojo':
            F=ImageFont.truetype('/tmp/fo/graduate.ttf',430);d=ImageDraw.Draw(im);x,y=px+560*e,Y+765*e;d.text((x,y),'27',font=F,fill=(246,240,222),anchor='mm',stroke_width=15,stroke_fill=(16,22,30));d.text((x,y),'27',font=F,fill=(246,240,222),anchor='mm',stroke_width=5,stroke_fill=(246,240,222))
    conf(70,[(1740,960,520),(1010,950,480),(2270,600,420),(2880,900,480),(640,1750,420),(330,1000,330),(3500,900,330)])
    titre(im,'BONNE ANNÉE 2027 !',W//2,2485,430,(255,226,90),(214,52,58),arc=-40,ang=-4)
    im.save('/tmp/fe/leg.png');im.resize((1800,1380),Image.LANCZOS).save('/tmp/fe/leg.jpg',quality=92)
