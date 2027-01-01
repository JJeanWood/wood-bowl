# Étape 4 : photo de groupe. Découpe, maillots nettoyés, numéros 2-0-2-7 au premier rang, nuit de feux d'artifice, titre.
import sys,math,random,numpy as np,cv2;sys.path.insert(0,'comfy')
import fete3 as f
from fete_decoupe import U
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
Z=2.24
SRC={'jambe':'fe3c_jambea','frida':'fe3a_fridaa','gorbag':'fe3a_gorbaga','lirian':'fe3a_liriana','gilou':'fe3b_gilouc','mathieu':'fe3b_mathieuc','jojo':'fe3b_jojob','steph':'fe3b_stepha','lily':'fe3d_lilyb','nakka':'fe3d_nakkaa','urzha':'fe3d_urzhab','evandra':'fe3e_evandrab','laeia':'fe3e_laeiab','petard':'fe3e_petarda'}
PTG={'lirian':440,'gilou':440,'mathieu':440,'jojo':440,'steph':440,'frida':440,'gorbag':440}
BOX={'frida':[(168,226,266,296)],'gorbag':[(158,228,242,300),(228,205,252,232)],'lirian':[(160,243,232,277)],'gilou':[(150,229,250,296)],'mathieu':[(165,244,250,312),(230,220,254,248)],
'jojo':[(155,232,242,266),(165,262,230,316),(220,224,252,256),(232,342,258,360)],'steph':[(172,246,228,318),(220,218,248,248),(226,342,256,374)],'lily':[(170,240,234,296),(212,216,244,244),(226,348,252,368)],
'nakka':[(168,238,234,294)],'evandra':[(168,222,232,290),(152,208,182,226),(218,208,248,240)],'laeia':[(160,232,230,294)],'petard':[(166,208,242,230),(180,226,228,272)],'urzha':[(160,222,236,248)],'jambe':[(230,224,246,238)]}
NUM={'petard':('2',(203,262),(40,70,110),(245,240,225)),'gilou':('0',(200,266),(244,236,212),(20,26,24)),'frida':('2',(214,268),(250,242,225),(120,20,60)),'nakka':('7',(201,272),(246,238,214),(35,28,80))}
POLY={'gilou':[[(345,534),(366,509),(397,511),(450,548),(474,545),(502,514),(514,507),(546,513),(572,538),(547,553),(572,566),(562,645),(355,645),(345,562),(370,551)]],
'lirian':[[(371,553),(384,548),(428,560),(440,532),(525,532),(525,599),(497,604),(425,619),(376,619)]],
'urzha':[[(348,497),(540,497),(545,546),(525,561),(511,584),(450,581),(432,570),(400,561),(356,578)]],
'jojo':[[(355,523),(540,523),(540,589),(355,589)],[(380,582),(508,582),(508,703),(380,703)],[(494,506),(558,506),(558,564),(494,564)],[(526,768),(574,768),(574,804),(526,804)]],
'laeia':[[(375,521),(508,521),(508,662),(375,662)]],'gorbag':[[(364,510),(536,510),(536,662),(364,662)],[(517,462),(562,462),(562,513),(517,513)]]}
def joueur(n):
    im=Image.open(U+SRC[n]+'_00001_.png').convert('RGB');a=np.array(im);H,W=a.shape[:2]
    c=np.median(np.concatenate([a[:60,:60].reshape(-1,3),a[:60,-60:].reshape(-1,3),a[400:700,:12].reshape(-1,3)]),0)
    lab=cv2.cvtColor(a,cv2.COLOR_RGB2LAB).astype(np.float32);cl=cv2.cvtColor(np.uint8([[c]]),cv2.COLOR_RGB2LAB).astype(np.float32)[0,0]
    dist=np.sqrt(((lab-cl)**2).sum(2));fond=(dist<19).astype(np.uint8);iso=cv2.resize(f.isnet(im),(W,H))
    nb,L,st,_=cv2.connectedComponentsWithStats(fond,connectivity=4);bg=np.zeros((H,W),bool)
    for i in range(1,nb):
        x,y,w,h,s=st[i]
        if x==0 or y==0 or x+w==W or y+h==H:bg|=L==i
        elif s>350 and iso[L==i].mean()<.4:bg|=L==i
        elif n=='urzha' and s>40:bg|=L==i
    if n=='steph': # fond et peau de la même couleur : visage tracé à la main
        t=np.zeros((H,W),np.uint8);cv2.fillPoly(t,[np.array([(330,245),(350,215),(372,197),(400,183),(430,175),(462,174),(495,181),(528,192),(555,207),(574,226),(590,240),(630,330),(628,345),(590,350),(562,385),(560,430),(540,470),(500,490),(450,540),(400,500),(335,480)],np.int32)],1);bg&=t==0;h=np.zeros((H,W),np.uint8);cv2.fillPoly(h,[np.array([(280,100),(620,100),(584,222),(574,222),(555,202),(528,188),(495,177),(462,170),(430,171),(400,179),(370,193),(348,211),(326,241),(280,241)],np.int32)],1);bg|=h>0
    fg=(~bg).astype(np.uint8)
    # traits de sol et petits éclats : ouverture, puis le plus gros morceau
    bas=np.where(fg.any(1))[0].max();z=max(0,bas-46);o=cv2.morphologyEx(fg[z:],cv2.MORPH_OPEN,np.ones((13,13),np.uint8));fg[z:]=fg[z:]&cv2.dilate(o,np.ones((5,5),np.uint8))
    nb,L,st,_=cv2.connectedComponentsWithStats(fg,connectivity=8);m=(L==1+np.argmax(st[1:,4]))
    if n=='lirian': # les feuilles flottantes du fond
        k=cv2.morphologyEx(m[:460].astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        yy,xx=np.mgrid[0:H,0:W];m&=~(((xx<250)&(yy<345)&(xx<250-(yy-200)*.05))|((xx>562)&(yy<425)))
        nb,L,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8);m=(L==1+np.argmax(st[1:,4]))
    if n=='laeia': m&=True
    # maillots : on efface lettres, chiffres et écussons inventés
    L0=POLY.get(n) or [[(int(x0*Z),int(y0*Z)),(int(x1*Z),int(y0*Z)),(int(x1*Z),int(y1*Z)),(int(x0*Z),int(y1*Z))] for x0,y0,x1,y1 in BOX.get(n,[])]
    for P in L0:
        pm=np.zeros((H,W),np.uint8);cv2.fillPoly(pm,[np.array(P,np.int32)],1)
        an=(cv2.dilate(pm,np.ones((13,13),np.uint8))>0)&(pm==0);v,ct=np.unique(a[an]//14,axis=0,return_counts=True);col=v[ct.argmax()]*14+7
        if n=='lirian':col=np.array([np.int64(126), np.int64(161), np.int64(100)])
        if n=='urzha':col=np.array([246,232,220])
        if n=='gilou':col=np.array([106,146,119])
        ai=a.astype(int);dj=np.abs(ai-col).sum(2);mai=dj<45;tx=(dj>30)&(pm>0)
        mx,mn=ai.max(2),ai.min(2)
        if n in('lirian','laeia'):tx&=~((mx-mn<38)&(mx>95))&~((ai[...,2]>135))
        if n=='frida':tx=(cv2.dilate(((mn>150)&(pm>0)).astype(np.uint8),np.ones((15,15),np.uint8))>0)&(pm>0)&~((ai[...,0]-ai[...,1]>115)&(ai[...,2]<120))&~(ai[...,0]-ai[...,2]>95)
        if n=='petard':tx&=~((ai[...,1]-ai[...,2]>25)&(ai[...,1]>ai[...,0]))
        tx=(cv2.dilate(tx.astype(np.uint8),np.ones((5,5),np.uint8))>0)&(pm>0);mai&=~tx
        # couleur du tissu prolongée en douceur : ni fantôme de chiffre, ni bord de rectangle
        w=cv2.GaussianBlur(mai.astype(np.float32),(0,0),14)+1e-6;lo=cv2.GaussianBlur(a.astype(np.float32)*mai[...,None],(0,0),14)/w[...,None]
        if n=='lirian':lo=np.tile(col.astype(np.float32),(H,W,1))
        lo=np.where((w<1e-3)[...,None],col,lo);a=np.where(tx[...,None],lo,a).clip(0,255).astype(np.uint8)
    for Q in {'gilou':[[(396,510),(452,547),(474,544),(501,514)]],'lirian':[[(378,620),(425,619),(460,611),(497,604),(525,599)]],'urzha':[[(354,579),(376,568),(400,561)],[(432,571),(450,581),(480,584),(511,584)],[(508,584),(516,570),(530,558),(547,546)]]}.get(n,[]):cv2.polylines(a,[np.array(Q,np.int32)],False,(8,8,12),4,cv2.LINE_AA)
    if n=='petard':cv2.ellipse(a,(int(203*Z),int(200*Z)),(int(34*Z),int(13*Z)),0,15,165,(24,30,44),6,cv2.LINE_AA)
    big=Image.fromarray(a).resize((W*2,H*2),Image.LANCZOS)
    # tête de la carte en haute définition
    PT=f.PTS.get(n,440);PT=PTG.get(n,PT);tx,ty=f.C[n][3][:2]
    al=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).resize((W*2,H*2),Image.LANCZOS).filter(ImageFilter.MinFilter(3))
    if n in NUM:
        t,(x,y),c1,c2=NUM[n];F=ImageFont.truetype('/tmp/fo/graduate.ttf',310);ImageDraw.Draw(big).text((x*Z*2,y*Z*2),t,font=F,fill=c1,anchor='mm',stroke_width=13,stroke_fill=c2)
        d=ImageDraw.Draw(big);d.text((x*Z*2,y*Z*2),t,font=F,fill=c1,anchor='mm',stroke_width=3,stroke_fill=c1)
    big.putalpha(al);bb=al.point(lambda v:255 if v>90 else 0).getbbox();return big.crop(bb)
def nuit(W,H):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);t=np.clip(yy/(H*.86),0,1)[...,None]
    a=np.array([20,16,62.])*(1-t)+np.array([122,42,118.])*t;b=np.clip((yy/H-.45)/.45,0,1)[...,None]**1.6;a=a*(1-b)+np.array([246,120,70.])*b
    # rayons derrière le groupe
    an=np.arctan2(yy-H*.62,xx-W*.5);ra=((np.sin(an*22)>0)*1.)[...,None];a=a+ra*np.array([16,12,26.])
    # trame
    p=22;g=(np.hypot((xx+((yy//p)%2)*p/2)%p-p/2,yy%p-p/2)<(p*.16+p*.24*np.clip(1-yy/(H*.55),0,1)));a=a-g[...,None]*16
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im);R=random.Random(7)
    for _ in range(150):
        x,y=R.randrange(W),R.randrange(int(H*.5));r=R.choice([2,3,3,5]);d.ellipse((x-r,y-r,x+r,y+r),fill=(255,244,214))
    def feu(x,y,r,c,n=26):
        for k in range(n):
            q=2*math.pi*k/n+.1;l=r*(1 if k%2 else .68)
            x0,y0=x+math.cos(q)*r*.2,y+math.sin(q)*r*.2;x1,y1=x+math.cos(q)*l,y+math.sin(q)*l
            for cc,w in((16,12,40),22),(c,11):
                d.line((x0,y0,x1,y1),fill=cc,width=w);z=w*.95;d.ellipse((x1-z,y1-z,x1+z,y1+z),fill=cc)
            x2,y2=x+math.cos(q)*l*1.17,y+math.sin(q)*l*1.17;d.ellipse((x2-8,y2-8,x2+8,y2+8),fill=(255,246,220))
    return im,d,feu
W,H=4300,3500
# rangs : nom, x des pieds, y des pieds, échelle
S=.80
R3=[('gorbag',2110,2730,.92),('mathieu',600,2700,.88),('urzha',1390,2690,.93),('lirian',3110,2740,.92),('steph',3740,2630,.88)]
R2=[('lily',310,3010,.84),('evandra',1000,3040,.82),('jojo',3400,3040,.84),('laeia',4020,3080,.84)]
R1=[('petard',690,3330,.86),('gilou',1390,3350,.84),('frida',2860,3350,.84),('nakka',3640,3330,.86),('jambe',2110,3410,1.04)]
def pose(im,n,x,y,e,D,voile):
    q=D[n];q=q.resize((int(q.width*e),int(q.height*e)),Image.LANCZOS)
    al=np.array(q.split()[3]);h=q.height;pi=np.where(al[int(h*.9):].max(0)>100)[0];cx=(pi.min()+pi.max())//2;px,py=int(x-cx),int(y-h)
    # contour clair d'autocollant puis ombre portée
    M=Image.new('L',(W,H),0);M.paste(q.split()[3],(px,py));k=M.resize((W//2,H//2)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2)).resize((W,H))
    om=ImageChops.offset(k.filter(ImageFilter.GaussianBlur(16)),14,20).point(lambda v:int(v*.5));im.paste((14,8,34),(0,0),om)
    im.paste((14,10,26),(0,0),k)
    if voile:
        v=Image.new('RGBA',q.size,(40,20,80,255));r=Image.blend(q.convert('RGB'),v.convert('RGB'),voile);r.putalpha(q.split()[3]);q=r
    im.paste(q,(px,py),q);return px,py,q
def titre(im,t,cx,cy,taille,c1,c2,arc=0,ang=0):
    F=ImageFont.truetype('/tmp/fo/bangers.ttf',taille);L=[F.getlength(c) for c in t];tot=sum(L);x=cx-tot/2
    C=Image.new('RGBA',im.size,(0,0,0,0))
    for st,co,de in((46,(16,10,34),(14,18)),(46,(16,10,34),(0,0)),(24,c2,(0,0)),(0,c1,(0,0))):
        x=cx-tot/2
        for c,l in zip(t,L):
            u=(x+l/2-cx)/(tot/2);b=Image.new('RGBA',(int(l)+200,int(taille*1.6)),(0,0,0,0));ImageDraw.Draw(b).text((b.width/2,b.height/2),c,font=F,fill=co,anchor='mm',stroke_width=st,stroke_fill=co)
            b=b.rotate(-u*ang,resample=Image.BICUBIC,expand=False);C.alpha_composite(b,(max(0,int(x+l/2-b.width/2+de[0])),max(0,int(cy+arc*u*u-b.height/2+de[1]))));x+=l
    im.paste(C,(0,0),C)
if __name__=='__main__':
    import pickle,os
    if '-v' not in sys.argv:D={n:joueur(n) for n in SRC};pickle.dump(D,open('/tmp/fe/j.pkl','wb'))
    D=pickle.load(open('/tmp/fe/j.pkl','rb'))
    im,d,feu=nuit(W,H)
    for x,y,r,c in((330,1000,330,(255,205,70)),(3960,980,350,(255,110,120)),(1080,860,250,(120,225,235)),(3330,880,250,(190,240,110)),(2480,900,260,(255,170,60)),(130,1560,190,(240,130,220)),(4190,1560,180,(120,225,235))):feu(x,y,r,c)
    # pelouse, horizon bas (téléphone posé près du sol)
    d.polygon([(0,2590),(W,2590),(W,H),(0,H)],fill=(38,92,58))
    for k in range(-9,10):
        if k%2:d.polygon([(W/2+k*190,2590),(W/2+(k+1)*190,2590),(W/2+(k+1)*560,H),(W/2+k*560,H)],fill=(48,108,66))
    d.rectangle((0,2578,W,2596),fill=(16,12,34))
    R=random.Random(27);TT=[]
    def conf(nb,y0,y1,evite):
        d=ImageDraw.Draw(im)
        for _ in range(nb):
            x,y=R.randrange(W),R.randrange(y0,y1);s=R.randrange(15,32);a=R.random()*3;c=R.choice([(255,208,70),(255,92,110),(110,220,235),(190,240,110),(255,255,245),(240,130,220)])
            if evite and any(t[0]-30<x<t[2]+30 and t[1]-30<y<t[3]+30 for t in TT):continue
            d.polygon([(x+math.cos(a+b)*s*k,y+math.sin(a+b)*s*k*.75) for b,k in((.5,1),(2.6,1),(3.6,1),(5.8,1))],fill=c,outline=(16,10,34))
    def tete_(z):
        px,py,q=z;TT.append((px,py,px+q.width,py+int(q.height*.48)))
    conf(260,620,2500,False)
    for r in(R3,R2,R1):
        for n,x,y,e in r:
            o=Image.new('L',(W,H),0);ImageDraw.Draw(o).ellipse((x-330*e,y-46,x+330*e,y+40),fill=150);im.paste((12,26,30),(0,0),o.filter(ImageFilter.GaussianBlur(14)))
        for n,x,y,e in r:tete_(pose(im,n,x,y,e,D,{id(R3):.10,id(R2):.05}.get(id(r),0)))
    conf(260,1700,H,True)
    titre(im,'BONNE ANNÉE 2027 !',W//2,300,480,(255,226,90),(214,52,58),arc=70,ang=7)
    im.save('/tmp/fe/photo.png');im.resize((1720,1400),Image.LANCZOS).save('/tmp/fe/photo.jpg',quality=90)
