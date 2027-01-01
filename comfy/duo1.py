# La Jambe en mentor de Jojo : portrait à deux, bustes des cartes gardés. Jojo est un GARÇON : carte d'origine, seule la bouche (et un peu le regard) change.
import sys,json,cv2,numpy as np;sys.path.insert(0,'comfy')
import fete3 as f
from PIL import Image,ImageDraw,ImageFilter
W,HH=1344,1088;N0=(14,14,16);PE=(240,172,128)
J=lambda:Image.open(f.R+'humain_fs3.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)
A_=lambda:Image.open('/mnt/user-data/uploads/output/wb_clin1_jambeb_00001_.png').convert('RGB')
PA=(560,110,90);PJ=(540,620,190)
def masque(c,ex=()):
    m=f.isnet(c);yy,xx=np.mgrid[0:1024,0:1024];e=np.clip((np.minimum.reduce([xx,1023-xx,yy+20,1023-yy])-8)/70.,0,1)
    return m,e
def depart():
    im=Image.new('RGB',(W,HH),(120,190,225));d=ImageDraw.Draw(im);K=Image.new('L',(W,HH),0)
    def limb(p,r,col):
        for g,cc in((7,N0),(0,col)):
            for (a,b),(r0,r1) in zip(zip(p,p[1:]),zip(r,r[1:])):
                for k in range(41):
                    u=k/40;x=a[0]+(b[0]-a[0])*u;y=a[1]+(b[1]-a[1])*u;q=r0+(r1-r0)*u+g;d.ellipse((x-q,y-q,x+q,y+q),fill=cc)
    def colle(c,P):
        T,px,py=P;m,e=masque(c)
        if P is PA:
            yy,xx=np.mgrid[0:1024,0:1024];a=np.array(c).astype(int);j=((a[...,0]>190)&(a[...,1]>140)&(a[...,2]<110)&((xx<260)|((xx>560)&(yy>765)&(yy<810))))|((xx<165)&(yy<625))|((xx<270)&(yy>560)&(yy<640)&(a.sum(2)<1000)&(a[...,0]-a[...,2]<90)&(xx<215))
            j=cv2.morphologyEx(j.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));j=cv2.GaussianBlur(j.astype(np.float32),(0,0),3);m=m*(1-j)
        q=lambda z:Image.fromarray((np.clip(z,0,1)*255).astype(np.uint8)).resize((T,T),Image.LANCZOS)
        im.paste(c.resize((T,T),Image.LANCZOS),(px,py),q(m*np.clip(e*3,0,1)));K.paste(0,(px,py),q(m));K.paste(q(m*e),(px,py),q(m))
    RO,RF=(170,40,48),(120,28,36);TE,TF=(36,135,140),(28,105,112)
    # La Jambe
    limb([(620,610),(900,600)],[80,70],RF)
    d.polygon([(150,560),(660,560),(640,800),(600,HH+20),(220,HH+20),(190,800)],fill=RO,outline=N0,width=7)
    limb([(165,620),(120,880)],[84,62],RF);colle(A_(),PA)
    # Jojo devant
    d.polygon([(672,650),(1115,650),(1095,850),(1060,HH+20),(730,HH+20),(695,850)],fill=TE,outline=N0,width=7)
    limb([(1120,690),(1215,900)],[72,56],TF);limb([(1200,870),(1215,905),(1080,1080)],[50,52,38],PE);limb([(668,690),(640,900)],[66,54],TF);limb([(645,870),(640,900),(720,1085)],[48,50,38],PE)
    colle(J(),PJ)
    # la main de La Jambe sur l'épaule de Jojo, puis la coupe tendue vers nous
    for i in range(4):limb([(1172-i*4,610+i*30),(1092-i*3,622+i*30)],[19,17],PE)
    k=ImageDraw.Draw(K);k.rounded_rectangle((1060,575,1215,745),30,fill=0)
    limb([(122,870),(125,905),(330,915)],[56,58,50],PE)
    d.polygon([(288,560),(392,560),(366,760),(314,760)],fill=(250,215,120),outline=N0,width=7);d.polygon([(288,560),(392,560),(387,610),(293,610)],fill=(235,240,240),outline=N0,width=5);d.line((340,760,340,980),fill=N0,width=18);d.line((340,760,340,980),fill=(225,235,240),width=8);d.ellipse((275,965,405,1005),fill=(225,235,240),outline=N0,width=6)
    d.rounded_rectangle((285,800,410,945),34,fill=PE,outline=N0,width=7)
    for i in range(1,4):d.line((300,800+i*36,395,796+i*36),fill=N0,width=5)
    k.polygon([(255,530),(425,530),(440,1020),(240,1020)],fill=0)
    im.putalpha(K.filter(ImageFilter.GaussianBlur(3)));return im
POS="masterpiece, best quality, 2boys, male focus, masculine, muscular veteran football player in dark red football helmet with gold face guard, dark red jersey and dark red shoulder pads, arm around the shoulders of his young male teammate, hand on his shoulder, mentor and rookie, friendly, holding one champagne flute glass toward viewer, toast, foreshortening, young male athlete with short teal hair, teal football helmet, teal jersey, teal and white shoulder pads, flat chest, upper body, realistic body proportions, detailed uniform, fabric folds, dramatic shading, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, muted retro color palette, plain flat light blue background, simple background"
NEG=f.N+"1girl, female, breasts, makeup, lipstick, chibi, big head, small body, doll, halo, sparkles, two glasses, bottle, 3boys, yaoi, kiss, blush"
def noeuds(sortie,pos,neg,hh,ww,graines,den,cles):
    T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}},"p":T(pos),"n":T(neg)}
    for i in range(hh[1]):
        g["i%d"%i]={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":ww,"height":hh[0],"x":0,"y":hh[0]*i}};g["m%d"%i]={"class_type":"CropMask","inputs":{"mask":["3",1],"width":ww,"height":hh[0],"x":0,"y":hh[0]*i}}
        g["l%d"%i]={"class_type":"VAEEncode","inputs":{"pixels":["i%d"%i,0],"vae":["1",2]}};g["z%d"%i]={"class_type":"SetLatentNoiseMask","inputs":{"samples":["l%d"%i,0],"mask":["m%d"%i,0]}}
    for j,(i,de) in enumerate(den):
        g["k%d"%j]={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":["p",0],"negative":["n",0],"latent_image":["z%d"%i,0],"seed":graines+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":de}}
        g["v%d"%j]={"class_type":"VAEDecode","inputs":{"samples":["k%d"%j,0],"vae":["1",2]}};g["s%d"%j]={"class_type":"SaveImage","inputs":{"images":["v%d"%j,0],"filename_prefix":"wb_%s_%s"%(sortie,cles[j])}}
    json.dump(g,open('comfy/%s.json'%sortie,'w'))
def sourire():
    O=Image.new('RGBA',(1024,2048))
    for i in(0,1):
        c=J();d=ImageDraw.Draw(c);pe=(248,190,160);q=1024/768;k=Image.new('L',(1024,1024),0);ImageDraw.Draw(k).ellipse((325*q,350*q,485*q,425*q),fill=255);c.paste(pe,(0,0,1024,1024),k.filter(ImageFilter.GaussianBlur(6)))
        P=[(350,368),(380,378),(405,380),(430,378),(462,364),(448,392),(428,408),(404,412),(378,406),(360,390)];P=[(x*q,y*q) for x,y in P];d.polygon(P,fill=(250,246,236));d.line(P+[P[0]],fill=(16,12,16),width=8,joint='curve');d.line((385*q,426*q,425*q,425*q),fill=(16,12,16),width=6)
        m=Image.new('L',(1024,1024),255);z=ImageDraw.Draw(m);z.ellipse((318*q,335*q,492*q,445*q),fill=0)
        if i:z.rectangle((262*q,150*q,548*q,255*q),fill=110)
        c.putalpha(m.filter(ImageFilter.GaussianBlur(10)));O.paste(c,(0,1024*i))
    O.save('comfy/duos.png');noeuds('duos',"masterpiece, best quality, solo, 1boy, male focus, masculine young male athlete, teal football helmet, short teal hair, freckles, confident grin, toothy smile, thick eyebrows, strong jaw, 1980s vintage sports illustration, retro comic art, bold black ink outlines",f.N+"1girl, female, feminine, lipstick, red lips, makeup, long eyelashes, fangs, blush",(1024,2),1024,8700,[(0,.5),(0,.62),(0,.72),(1,.6),(1,.7)],'abcde')
if __name__=='__main__':
    im=depart();im.save('comfy/duo1.png');noeuds('duo1',POS,NEG,(HH,1),W,8800,[(0,.76),(0,.76),(0,.8),(0,.8),(0,.84),(0,.84)],'abcdef');sourire()
    P=Image.new('RGB',(1750,700));P.paste(im.convert('RGB').resize((865,700)),(0,0));P.paste(Image.open('comfy/duos.png').convert('RGB').crop((0,0,1024,1024)).resize((700,700)),(900,0));P.save('/tmp/fe/v.jpg')
