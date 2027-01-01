# Photo des quatre légendaires : on garde TOUT le buste de la carte (tête, cou, épaulières), le modèle dessine la suite du corps à la bonne échelle, jusqu'aux cuisses.
import sys,json,math,numpy as np;sys.path.insert(0,'comfy')
import fete3 as f
from PIL import Image,ImageDraw,ImageFilter
W,HH=1152,1152;N0=(14,14,16)
ST=", upper body, waist up, standing, realistic body proportions, detailed uniform, fabric folds, dramatic shading, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, muted retro color palette, plain flat %s background, simple background"
NE=f.N+"halo, ring behind head, sparkles, motion lines, chibi, big head, small body, short arms, doll, toy, thin arms, ball, football, full body, feet, "
H=("masterpiece, best quality, solo, 1boy, male focus, masculine, ",NE+"1girl, female, breasts, makeup")
F=("masterpiece, best quality, solo, 1girl, tough female athlete, broad shoulders, ",NE+"1boy, male, cleavage, bare midriff, revealing clothes, sexy")
B=", black belt, white football pants"
VO=(122,160,84);VN=(150,190,80);PE=(240,172,128)
# genre, texte, fond, carte (taille,x,y), zones gardées exclues (cercles /400), peau, maillot, épaulière, manche
C={
'jambe':(H,"athletic muscular young man, brown hair, dark red football helmet with gold face guard, dark red football jersey, huge dark red shoulder pads, muscular forearms"+B+", one arm raised holding a green champagne bottle up, gold foil neck, champagne popping, white foam spray burst, other arm stretched out to the side",("light blue",(120,190,225)),(490,355,290),[],PE,(170,40,48),(150,32,42),(120,28,36)),
'urzha':(F,"tall muscular orc woman, green skin, long black braids, silver helmet with black mohawk crest, white football jersey, huge white and gold shoulder pads, very muscular green arms"+B+", one fist raised in the air, other hand on hip, cheering, smile",("pink",(240,130,170)),(470,330,230),[],VO,(232,226,214),(235,228,214),(225,215,195)),
'lirian':(H,"tall strong old elf man, long white hair, long white beard, golden laurel crown, dark green and gold football jersey, huge dark green shoulder pads with gold trim, muscular forearms"+B+", raising a champagne flute glass in one hand, other hand on hip, laughing",("orange",(245,150,60)),(480,330,250),[(345,350,150),(255,380,70)],PE,(45,120,62),(40,110,55),(36,95,50)),
'nakka':(F,"short goblin woman, green skin, big pointed ears, green hair, blue baseball cap, big gold hoop earrings, purple football jersey, small purple shoulder pads, purple gloves, toned green arms"+B+", one fist raised in the air, other hand on hip, smirk",("pink",(240,130,170)),(440,370,270),[(385,345,68),(398,290,34),(36,312,44),(318,318,30),(30,372,45),(345,375,52)],VN,(92,80,165),(84,72,150),(75,65,140)),
'jojo':(F,"athletic tomboy football player, short teal hair, teal football helmet, teal football jersey, big teal and white shoulder pads, toned arms"+B+", hands on own hips, proud, confident",("light yellow",(240,225,140)),(490,331,150),[],PE,(36,135,140),(40,140,150),(30,110,115))}
def carte(n):
    im=f.tete(n) if n in('urzha','lirian','jojo') else Image.open(f.R+f.FI[n]+'.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)
    return im
def depart(n,la=1.0):
    K,t,(fn,fc),(T,px,py),exc,pe,ma,ep,mc=C[n];im=Image.new('RGB',(W,HH),fc);d=ImageDraw.Draw(im)
    c=carte(n);m=f.isnet(c);yy,xx=np.mgrid[0:1024,0:1024];e=np.clip((np.minimum.reduce([xx,1023-xx,yy+20,1023-yy])-8)/70.,0,1)
    if n=='nakka':
        a=np.array(c).astype(int);j=(a[...,0]>205)&(a[...,1]>95)&(a[...,2]<115)&(a[...,0]-a[...,1]>-5);j&=~((xx<170)&(yy>670)&(yy<940))&~((xx>700)&(xx<835)&(yy>720)&(yy<920))&~((xx>400)&(xx<680)&(yy>600)&(yy<830))
        j|=((xx<290)&(yy<330)&(a[...,0]>120)&(a[...,2]<90)&(a[...,0]>a[...,1]+5))
        j=np.array(Image.fromarray((j*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2)))/255.;e=e*(1-j);m=m*(1-j)
    for x,y,r in exc:m=m*(np.hypot(xx-x*2.56,yy-y*2.56)>r*2.56) if n=='nakka' else m;e*=np.clip((np.hypot(xx-x*2.56,yy-y*2.56)/2.56-r)/14,0,1)
    cx=px+{'jambe':.50,'urzha':.52,'lirian':.50,'nakka':.44,'jojo':.5}[n]*T;ys=py+T*.86;w={'jambe':235,'urzha':235,'lirian':240,'nakka':170,'jojo':205}[n];h=ys+{'nakka':400}.get(n,455);lw=w*.68
    def limb(p,r,col):
        for g,cc in((7,N0),(0,col)):
            for (a,b),(r0,r1) in zip(zip(p,p[1:]),zip(r,r[1:])):
                for k in range(41):
                    u=k/40;x=a[0]+(b[0]-a[0])*u;y=a[1]+(b[1]-a[1])*u;q=r0+(r1-r0)*u+g;d.ellipse((x-q,y-q,x+q,y+q),fill=cc)
    for s in(-1,1):limb([(cx+s*lw*.52,h+40),(cx+s*lw*.72,HH+60)],[lw*.50,lw*.44],(232,224,208))
    d.polygon([(cx-w*.92,ys-60),(cx+w*.92,ys-60),(cx+w*.86,ys+150),(cx+lw,h),(cx-lw,h),(cx-w*.86,ys+150)],fill=ma,outline=N0,width=7)
    for s in(-1,0,1):d.line((cx+s*60,ys+230,cx+s*85,h-30),fill=tuple(int(v*.6) for v in ma),width=6)
    d.rectangle((cx-lw,h-6,cx+lw,h+34),fill=(26,26,30));d.rectangle((cx-28,h-10,cx+28,h+38),fill=(205,165,80),outline=N0,width=5)
    k=.74 if n=='nakka' else 1
    def bras(s,co,ma_,main=None):
        a=(cx+s*w*.98,ys+10);limb([a,co],[66*k,52*k],pe);limb([a,((a[0]+co[0])/2,(a[1]+co[1])/2)],[74*k,64*k],mc);limb([co,ma_],[52*k,34*k],pe);r=44*k;d.rounded_rectangle((ma_[0]-r,ma_[1]-r,ma_[0]+r,ma_[1]+r),18,fill=main or pe,outline=N0,width=7)
        for i in(-1,0,1):d.line((ma_[0]+i*r*.45,ma_[1]-r*.8,ma_[0]+i*r*.45,ma_[1]-r*.1),fill=N0,width=4)
    if n=='jambe':
        bras(1,(cx+w+190,ys+75),(cx+w+420,ys+70))
        limb([(118,330),(95,190),(150,80)],[30,80,72],(252,252,248));limb([(118,330),(215,190)],[28,66],(252,252,248));limb([(95,190),(40,110)],[60,44],(252,252,248))
        m_=(232,ys-190);bras(-1,(cx-w-110,ys+70),(m_[0]-4,m_[1]+40))
        limb([(282,ys-85),(196,ys-250)],[58,56],(38,112,62));limb([(196,ys-250),(166,ys-308),(128,ys-378)],[54,26,21],(38,112,62));limb([(160,ys-320),(128,ys-378)],[26,23],(216,172,62));limb([(262,ys-122),(224,ys-196)],[53,53],(240,230,202))
        x,y=m_;d.rounded_rectangle((x-46,y-30,x+60,y+52),20,fill=pe,outline=N0,width=7)
        for i in(0,1,2):d.line((x-44,y-8+i*20,x+30,y-14+i*20),fill=N0,width=5)
    elif n=='jojo':
        for s in(-1,1):bras(s,(cx+s*(w+125),ys+235),(cx+s*lw*1.0,h-20))
    else:
        g=(95,70,140) if n=='nakka' else None;s=1 if n!='lirian' else 1
        bras(-1,(cx-w-95*k,ys+225*k),(cx-lw*.95,h-20),g);ec=70 if n=='nakka' else 0;m_=(cx+w+105*k+ec,ys-250*k);bras(1,(cx+w+125*k+ec,ys+30*k),m_,g)
        if n=='lirian':
            x,y=m_;d.line((x,y-30,x,y-120),fill=N0,width=14);d.polygon([(x-38,y-240),(x+38,y-240),(x+22,y-128),(x-22,y-128)],fill=(250,215,110),outline=N0,width=7)
    q=lambda z:Image.fromarray((np.clip(z,0,1)*255).astype(np.uint8)).resize((T,T),Image.LANCZOS)
    im.paste(c.resize((T,T),Image.LANCZOS),(px,py),q(m*np.clip(e*3,0,1)))
    if n=='nakka':
        for bx,by in((37,312),(314,316)):x,y=px+bx*T/400,py+by*T/400;d.ellipse((x-26,y-36,x+26,y+44),outline=N0,width=18);d.ellipse((x-21,y-31,x+21,y+39),outline=(225,175,60),width=9)
    k=Image.new('L',(W,HH),0);k.paste(q(m*e),(px,py));im.putalpha(k.filter(ImageFilter.GaussianBlur(3)));return im,(px,py,T)
def lot(noms,sortie,seed,den=(.8,.8,.88,.88)):
    A=Image.new('RGBA',(W,HH*len(noms)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}}}
    for i,n in enumerate(noms):
        A.paste(depart(n)[0],(0,HH*i));k=str(100*(i+1));c=C[n]
        g[k+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":W,"height":HH,"x":0,"y":HH*i}};g[k+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":W,"height":HH,"x":0,"y":HH*i}}
        g[k+'l']={"class_type":"VAEEncode","inputs":{"pixels":[k+'i',0],"vae":["1",2]}};g[k+'z']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[k+'l',0],"mask":[k+'m',0]}}
        g[k+'p']=T(c[0][0]+c[1]+ST%c[2][0]);g[k+'n']=T(c[0][1])
        for j,de in enumerate(den):
            a=k+'_%d'%j
            g[a+'k']={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[k+'p',0],"negative":[k+'n',0],"latent_image":[k+'z',0],"seed":seed+100*i+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":de}}
            g[a+'v']={"class_type":"VAEDecode","inputs":{"samples":[a+'k',0],"vae":["1",2]}};g[a+'s']={"class_type":"SaveImage","inputs":{"images":[a+'v',0],"filename_prefix":"wb_%s_%s%s"%(sortie,n,'abcdefghijkl'[j])}}
    A.save('comfy/%s.png'%sortie);json.dump(g,open('comfy/%s.json'%sortie,'w'))
# clins d'oeil : un oeil refermé à gros traits, puis redessiné
OE={'jambe':(305,181,34,24,-.05),'urzha':(252,252,36,30,.1),'lirian':(322,167,34,22,.12),'nakka':(203,247,40,28,.1)}
def clin():
    L=list(OE);A=Image.new('RGBA',(1024,4096));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"3":{"class_type":"LoadImage","inputs":{"image":"clin1.png"}}}
    P=Image.new('RGB',(2048,512))
    for i,n in enumerate(L):
        im=carte(n);x,y,rx,ry,an=OE[n];q=2.048;x,y,rx,ry=x*q,y*q,rx*q,ry*q;a=np.array(im);pe=np.median(a[int(y+ry*1.5):int(y+ry*2.1),int(x-rx*.4):int(x+rx*.4)].reshape(-1,3),0).astype(int)
        S=Image.new('RGB',(1024,1024),tuple(int(v) for v in pe));k=Image.new('L',(1024,1024),0);ImageDraw.Draw(k).ellipse((x-rx*.95,y-ry*.8,x+rx*.95,y+ry*.95),fill=255);im.paste(S,(0,0),k.filter(ImageFilter.GaussianBlur(5)));d=ImageDraw.Draw(im)
        pts=[(x+u*rx*.85,y+ry*.25-(1-u*u)*ry*.55+u*rx*an) for u in np.linspace(-1,1,30)];d.line(pts,fill=(16,12,16),width=13,joint='curve')
        for u in(-1,-.8):d.line((x+u*rx*.85,y+ry*.2,x+(u-.22)*rx*.9,y+ry*.45),fill=(16,12,16),width=7)
        m=Image.new('L',(1024,1024),255);ImageDraw.Draw(m).ellipse((x-rx*1.25,y-ry*1.15,x+rx*1.25,y+ry*1.3),fill=0);im.putalpha(m.filter(ImageFilter.GaussianBlur(9)));A.paste(im,(0,1024*i));P.paste(im.convert('RGB').resize((512,512)),(512*i,0))
        K=C[n][0];z=str(100*(i+1))
        g[z+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":1024,"height":1024,"x":0,"y":1024*i}};g[z+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":1024,"height":1024,"x":0,"y":1024*i}}
        g[z+'l']={"class_type":"VAEEncode","inputs":{"pixels":[z+'i',0],"vae":["1",2]}};g[z+'z']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[z+'l',0],"mask":[z+'m',0]}}
        g[z+'p']=T("masterpiece, best quality, solo, portrait, wink, one eye closed, winking, smile, clean eyelid, "+C[n][1].split(', holding')[0]+", 1980s vintage sports illustration, retro comic art, bold black ink outlines");g[z+'n']=T(f.N+"both eyes open, both eyes closed, tears, scar, eyepatch")
        for j,de in enumerate((.5,.6,.7)):
            b=z+'_%d'%j;g[b+'k']={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[z+'p',0],"negative":[z+'n',0],"latent_image":[z+'z',0],"seed":8500+10*i+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":de}}
            g[b+'v']={"class_type":"VAEDecode","inputs":{"samples":[b+'k',0],"vae":["1",2]}};g[b+'s']={"class_type":"SaveImage","inputs":{"images":[b+'v',0],"filename_prefix":"wb_clin1_%s%s"%(n,'abc'[j])}}
    A.save('comfy/clin1.png');json.dump(g,open('comfy/clin1.json','w'));P.save('/tmp/fe/cl.jpg')
if __name__=='__main__':
    P=Image.new('RGB',(5*400,400))
    for i,n in enumerate(C):P.paste(depart(n)[0].convert('RGB').resize((400,400)),(i*400,0))
    P.save('/tmp/fe/dep.jpg')
    if len(sys.argv)>1:lot(['nakka'],'leg2',8300,(.8,.8,.86,.9))
