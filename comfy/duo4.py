# Les vrais visages sur la scène choisie (duo3_x5), et 20 + 27 sur les maillots.
import sys,json,math,cv2,numpy as np;sys.path.insert(0,'comfy')
import fete3 as f
from PIL import Image,ImageDraw,ImageFilter,ImageFont
U='/mnt/user-data/uploads/output/wb_';W,H=1216,960
# carte, taille, centre de la tête dans la carte (0-1), centre voulu, rotation, polygone gardé (0-1)
TE={'jojo':('duos_c',376,(.53,.34),(778,250),9,[(.10,-.1),(.95,-.1),(.95,.50),(.84,.60),(.80,.665),(.68,.70),(.60,.72),(.45,.72),(.35,.68),(.25,.64),(.15,.5)]),
'jambe':('clin1_jambeb',384,(.58,.36),(532,203),0,[(.12,-.1),(1.1,-.1),(1.1,.5),(.86,.6),(.80,.72),(.72,.755),(.58,.74),(.46,.64),(.34,.60),(.12,.62)])}
def carte(n,Z=1):
    src,T,(cx,cy),(tx,ty),r,po=TE[n];c=Image.open(U+src+'_00001_.png').convert('RGB');m=f.isnet(c)
    if n=='jambe':
        a=np.array(c).astype(int);yy,xx=np.mgrid[0:1024,0:1024];j=((a[...,0]>190)&(a[...,1]>140)&(a[...,2]<110)&((xx<260)|((xx>560)&(yy>765))))|((xx<165)&(yy<625));m=m*(1-cv2.GaussianBlur(cv2.morphologyEx(j.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)).astype(np.float32),(0,0),3))
    p=Image.new('L',(1024,1024),0);ImageDraw.Draw(p).polygon([(x*1024,y*1024) for x,y in po],fill=255);p=np.array(p.filter(ImageFilter.GaussianBlur(7)))/255.
    yy,xx=np.mgrid[0:1024,0:1024];bo=np.clip((np.minimum.reduce([xx,1023-xx,yy])-6)/40.,0,1)
    vis=np.clip(m*1.1,0,1)*p;gar=cv2.erode((vis>.8).astype(np.float32),np.ones((25,25)));gar=cv2.GaussianBlur(gar,(0,0),8)*bo
    s=T/1024*Z;M=cv2.getRotationMatrix2D((cx*1024,cy*1024),r,s);M[0,2]+=tx*Z-cx*1024;M[1,2]+=ty*Z-cy*1024
    w=lambda z:cv2.warpAffine(z,M,(W*Z,H*Z),flags=cv2.INTER_AREA if s<.7 else cv2.INTER_CUBIC)
    return w(np.array(c)),w(vis.astype(np.float32)),w(gar.astype(np.float32))
NU=[('2',(497,560),-15,(232,170,40)),('0',(590,600),-15,(232,170,40)),('2',(716,640),11,(16,22,30)),('7',(800,612),11,(16,22,30))]
def chiffres(im,K):
    d=ImageDraw.Draw(im);B=[((435,452,640,700),(218,42,52)),((672,530,838,745),(34,172,168))]
    a=np.array(im).astype(int);N=np.zeros((H,W),np.uint8)
    for (x0,y0,x1,y1),c in B:
        r=a[y0:y1,x0:x1];cl=(r.min(2)>150)|((r[...,0]>170)&(r[...,1]>110)&(r[...,2]<110));k=cv2.dilate(cv2.morphologyEx(cl.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),np.ones((13,13),np.uint8));r[k>0]=c;a[y0:y1,x0:x1]=r;N[y0:y1,x0:x1]|=k
    # logo et écusson
    for (x0,y0,x1,y1),c in (((408,404,452,442),(218,42,52)),((808,450,874,532),(34,172,168))):a[y0:y1,x0:x1]=c;N[y0:y1,x0:x1]=1
    im=Image.fromarray(a.astype(np.uint8));F=ImageFont.truetype('/tmp/fo/graduate.ttf',205)
    for t,(x,y),r,co in NU:
        b=Image.new('RGBA',(400,400),(0,0,0,0));q=ImageDraw.Draw(b)
        for st,c in((15,(14,14,18)),(11,co),(5,(14,14,18)),(3,(246,242,232))):q.text((200,200),t,font=F,fill=c,anchor='mm',stroke_width=st,stroke_fill=c)
        b=b.resize((330,400),Image.LANCZOS).rotate(r,resample=Image.BICUBIC);im.paste(b,(x-165,y-200),b);z=Image.new('L',(W,H),0);z.paste(b.split()[3],(x-165,y-200));N|=(np.array(z)>40).astype(np.uint8)
    K=K*(1-cv2.GaussianBlur(cv2.dilate(N,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),3)*.5);return im,K
def depart():
    im=Image.open(U+'duo3_x5_00001_.png').convert('RGB');K=np.ones((H,W),np.float32);im,K=chiffres(im,K);a=np.array(im).astype(np.float32)
    O=np.zeros((H,W),np.uint8);cv2.ellipse(O,(528,205),(146,160),0,0,360,1,-1);cv2.ellipse(O,(776,245),(152,172),0,0,360,1,-1);O[250:400,868:1100]=0
    K*=1-cv2.GaussianBlur(O.astype(np.float32),(0,0),6)
    b=a.astype(np.uint8).copy();ce,ax=(781,176),(118,88)
    cv2.ellipse(b,ce,ax,-9,0,360,(12,16,20),-1,cv2.LINE_AA);cv2.ellipse(b,ce,(ax[0]-6,ax[1]-6),-9,0,360,(16,128,132),-1,cv2.LINE_AA)
    for u in(-26,16):cv2.line(b,(773+u,108),(776+u,150),(244,240,230),13,cv2.LINE_AA)
    cv2.ellipse(b,(740,128),(16,7),-35,0,360,(150,215,215),-1,cv2.LINE_AA);a=b.astype(np.float32)
    for n in('jojo','jambe'):
        c,v,g=carte(n);a=a*(1-v[...,None])+c*v[...,None];K=K*(1-v)+g*v
    im=Image.fromarray(a.clip(0,255).astype(np.uint8));im.putalpha(Image.fromarray((np.clip(K,0,1)*255).astype(np.uint8)));return im
if __name__=='__main__':
    import duo1
    duo1.HH,duo1.W=H,W;im=depart();im.save('comfy/duo4.png')
    pos="masterpiece, best quality, 2boys, male focus, masculine, muscular veteran football player in dark red football helmet with gold face guard, dark red jersey, holding champagne flute toward viewer, arm around younger male teammate with teal football helmet, white face guard, short teal hair, teal jersey, thick neck, grin, upper body, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, muted retro color palette, night sky with fireworks background"
    duo1.noeuds('duo4',pos,duo1.NEG+", extra head",(H,1),W,9500,[(0,.55),(0,.62),(0,.62),(0,.7),(0,.7),(0,.78)],'abcdef')
    im.convert('RGB').save('/tmp/fe/v.jpg',quality=92)
