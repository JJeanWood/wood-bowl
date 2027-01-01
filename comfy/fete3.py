# Étape 2 : le corps entier autour de la VRAIE tête. Mannequin à gros traits + tête de la carte, puis illustDipity + DifferentialDiffusion (alpha = ce qu'on garde).
import json,sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
W,HH=896,1344;R='/home/claude/wood-bowl/img/';ou='comfy/fete/'
ST=", full body, head to toe, standing, slightly from below, looking at viewer, smile, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, plain flat %s background, simple background"
N="lowres, blurry, bad anatomy, bad hands, extra fingers, fused fingers, extra arms, extra legs, extra limbs, deformed, watermark, text, letters, numbers, jersey number, logo, signature, border, multiple views, cropped, weapon, ball, nsfw, photo, 3d, realistic, detailed background, scenery, ink splatter, "
H=("masterpiece, best quality, solo, 1boy, male focus, masculine, ",N+"1girl, female, breasts, makeup")
F=("masterpiece, best quality, solo, 1girl, tough female athlete, broad shoulders, ",N+"1boy, male, cleavage, bare midriff, revealing clothes, sexy")
B=", plain white football pants with knee pads, black cleats, "
VP=(140,165,80);PO=(236,165,125)
# nom: genre, texte, fond(nom,rgb), tête (x,y,rx,ry en /400), peau, maillot, épaulières, pose, hauteur des pieds, largeur
C={
'jambe':(H,"athletic young man, brown hair, dark red football helmet with gold face guard, dark red football jersey, big dark red shoulder pads"+B+"holding a big green champagne bottle with gold foil neck in both hands, diagonal bottle, champagne popping, big white foam spray",("light blue",(120,190,225)),(225,140,165,150),PO,(165,35,45),(130,25,35),'bouteille',1290,1.0),
'frida':(F,"stout muscular dwarf woman, short legs, wide body, long bright red braids, pink football helmet, pink football jersey, big pink shoulder pads, muscular arms"+B+"one fist raised, other hand on hip",("light green",(150,205,160)),(235,150,125,155),PO,(225,80,130),(235,110,155),'un',1130,1.25),
'evandra':(F,"slim athletic elf woman, short dark hair, teal football jersey with dark red collar"+B+"hands on own hips",("yellow",(245,205,80)),(250,112,140,125),PO,(45,110,115),(45,110,115),'hanches',1290,.9),
'steph':(H,"athletic elf man, black football helmet, teal football jersey, big brown shoulder pads"+B+"both fists raised in the air, cheering",("orange",(245,150,60)),(215,132,175,150),PO,(40,125,120),(110,70,50),'deux',1290,1.0),
'petard':(H,"small skinny goblin, green skin, big pointed ears, spiked grey metal helmet, white football jersey with blue sleeves"+B+"one fist raised, other hand on hip, green hands",("orange",(245,150,60)),(200,150,205,150),VP,(230,225,210),(50,85,120),'un',1090,.9),
'lily':(F,"athletic elf woman, wavy black hair, bright teal football helmet, teal football jersey, big teal and purple shoulder pads"+B+"both fists raised in the air, cheering",("light yellow",(240,225,140)),(220,145,195,160),PO,(25,150,150),(70,75,130),'deux',1290,.95),
'urzha':(F,"tall muscular orc woman, green skin, long black braids, silver helmet, black mohawk crest, white football jersey, big white and gold shoulder pads"+B+"arms crossed, green arms",("light blue",(120,190,225)),(230,150,195,172),VP,(230,225,215),(225,215,195),'croises',1300,1.1),
'gilou':(H,"stout dwarf man, short legs, wide body, huge red beard, long red braid, black football helmet, dark green football jersey, big black shoulder pads"+B+"hands on own hips",("light blue",(120,190,225)),(200,165,130,185),PO,(50,80,75),(35,38,42),'hanches',1110,1.3),
'laeia':(F,"slim athletic elf woman, long flowing white hair, dark green and gold football helmet, dark green football jersey, green and gold shoulder pads"+B+"one fist raised, other hand on hip",("pink",(245,120,165)),(210,140,195,170),PO,(45,90,55),(60,110,65),'un',1290,.92),
'jojo':(F,"athletic tomboy, short teal hair, teal football helmet, teal football jersey, big teal and white shoulder pads"+B+"hands on own hips",("light yellow",(240,225,140)),(205,150,165,160),PO,(30,125,135),(40,140,150),'hanches',1270,1.0),
'nakka':(F,"small goblin woman, green skin, big pointed ears, green hair, blue baseball cap, big gold hoop earrings, purple football jersey, purple gloves"+B+"one fist raised, other hand on hip",("yellow",(245,205,80)),(210,170,205,172),(145,185,70),(80,70,150),(60,55,120),'un',1090,.9),
'mathieu':(H,"athletic adult man, big black moustache, blue football helmet, blue football jersey, big black and blue shoulder pads"+B+"both fists raised in the air, cheering",("orange",(245,150,60)),(195,140,155,152),PO,(30,110,170),(25,60,100),'deux',1300,1.1),
'gorbag':(H,"huge hulking muscular orc, green skin, black football helmet, blue football jersey, big brown spiked shoulder pads, massive arms"+B+"one fist raised, other hand on hip, green hands",("light yellow",(240,225,140)),(205,145,130,150),VP,(50,115,135),(110,70,50),'un',1310,1.35),
'lirian':(H,"tall old elf man, long white hair, long white beard, golden laurel crown, green and gold football jersey, big green shoulder pads"+B+"arms crossed",("orange",(245,150,60)),(275,150,160,178),PO,(40,120,60),(35,100,50),'croises',1300,1.0)}
FI={'jambe':'amis/la_jambe','frida':'nain_fs3','evandra':'elfe_fs7','steph':'elfe_s3','petard':'gobelin_s6','lily':'elfe_fs5','urzha':'leg/L10','gilou':'nain0','laeia':'elfe_fj1','jojo':'humain_fs3','nakka':'leg/L34','mathieu':'humain5','gorbag':'orque_s2','lirian':'leg/L24'}
PT=440 # taille de la carte dans le dessin
PTS={'jambe':380,'lily':365,'nakka':360,'urzha':370,'steph':400,'laeia':370,'petard':390,'evandra':420}
def tete(n):
    f=ou+n+'.png';im=Image.open(f if os.path.exists(f) else R+FI[n]+'.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS);return im
def isnet(im):
    global SE
    import onnxruntime as o
    if 'SE' not in globals():SE=o.InferenceSession('/tmp/fd/isnet.onnx')
    a=np.array(im.resize((1024,1024))).astype(np.float32)/255-np.array([.485,.456,.406],np.float32);m=SE.run(None,{SE.get_inputs()[0].name:a.transpose(2,0,1)[None]})[0][0,0];return np.clip((m-m.min())/(m.max()-m.min()),0,1)
def garde(n):
    im=tete(n);m=isnet(im);x,y,rx,ry=[v*2.56 for v in C[n][3]];yy,xx=np.mgrid[0:1024,0:1024];r=np.hypot((xx-x)/rx,(yy-y)/ry)
    e=np.clip((1.06-r)/.1,0,1);b=np.minimum.reduce([xx,1023-xx,yy+30,1023-yy]);e*=np.clip((b-14)/22,0,1);return im,m,e
def depart(n):
    K,t,(fn,fc),(tx,ty,rx,ry),pe,ma,ep,pose,pied,la=C[n];PT=PTS.get(n,440);im=Image.new('RGB',(W,HH),fc);d=ImageDraw.Draw(im);N0=(14,14,16)
    cx=448;hy=330 # centre de la tête
    bas=hy+(ry)*PT/400;ys=int(bas-22);yh=int(ys+(pied-ys)*.44);w=int(165*la)
    def L(p,l,c):
        for cc,li in ((N0,l+12),(c,l)):
            for a,b in zip(p,p[1:]):d.line((a,b),fill=cc,width=int(li))
            for q in p:d.ellipse((q[0]-li/2,q[1]-li/2,q[0]+li/2,q[1]+li/2),fill=cc)
    bl=(228,222,210);lj=104*la
    for s in(-1,1):
        L([(cx+s*w*.45,yh),(cx+s*w*.62,(yh+pied)//2),(cx+s*w*.78,pied-55)],lj,bl);L([(cx+s*w*.78,pied-35),(cx+s*w*1.1,pied-28)],52,(30,30,34))
    d.polygon([(cx-w,ys+10),(cx+w,ys+10),(cx+w*.78,yh+20),(cx-w*.78,yh+20)],fill=ma,outline=N0)
    lb=70*la**.8;S=lambda s:(cx+s*(w+12),ys+40)
    def bras(s,co,ma_):
        a=S(s);L([a,co,ma_],lb,pe);m=((a[0]*.45+co[0]*.55),(a[1]*.45+co[1]*.55));L([a,m],lb*1.15,ma);d.ellipse((ma_[0]-lb*.62,ma_[1]-lb*.62,ma_[0]+lb*.62,ma_[1]+lb*.62),fill=pe,outline=N0,width=6)
    up=lambda s:bras(s,(cx+s*(w+115),ys-20),(cx+s*(w+100),ys-235));hip=lambda s:bras(s,(cx+s*(w+88),ys+165),(cx+s*(w*.72),yh-10))
    if pose=='deux':up(-1);up(1)
    if pose=='un':up(1);hip(-1)
    if pose=='hanches':hip(-1);hip(1)
    if pose=='croises':
        bras(-1,(cx-w-25,ys+165),(cx+w*.55,ys+150));bras(1,(cx+w+25,ys+170),(cx-w*.55,ys+185))
    if pose=='bouteille':
        b0,b1,b2=(cx-10,ys+300),(cx+150,ys+120),(cx+222,ys+40)
        L([b2,(cx+300,ys-60),(cx+350,ys-230)],70,(250,250,246));L([(cx+300,ys-60),(cx+400,ys-90)],44,(250,250,246));d.ellipse((cx+300,ys-330,cx+420,ys-200),fill=(250,250,246),outline=N0,width=6)
        L([b0,b1],104,(35,110,60));L([b1,b2],40,(215,170,60));L([(cx+45,ys+238),(cx+88,ys+190)],92,(240,232,205))
        bras(-1,(cx-w-60,ys+215),(cx-25,ys+285));bras(1,(cx+w+75,ys+230),(cx+135,ys+150))
    for s in(-1,1):
        x,y=S(s);d.ellipse((x-80*la,y-70,x+80*la,y+52),fill=ep,outline=N0,width=7)
    a,m,g=garde(n);q=lambda z:Image.fromarray((z*255).astype(np.uint8)).resize((PT,PT),Image.LANCZOS);px,py=int(cx-tx*PT/400),int(hy-ty*PT/400)
    im.paste(a.resize((PT,PT),Image.LANCZOS),(px,py),q(np.maximum(m*np.clip(g*2,0,1),0)))
    k=Image.new('L',(W,HH),0);k.paste(q(m*g),(px,py));k=k.filter(ImageFilter.GaussianBlur(3));im.putalpha(k);return im,(px,py)
def lot(noms,sortie,seed,den=(.82,.9,.96),par=1):
    A=Image.new('RGBA',(W,HH*len(noms)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}}}
    for i,n in enumerate(noms):
        im,_=depart(n);A.paste(im,(0,HH*i));k=str(100*(i+1));c=C[n]
        g[k+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":W,"height":HH,"x":0,"y":HH*i}};g[k+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":W,"height":HH,"x":0,"y":HH*i}}
        g[k+'l']={"class_type":"VAEEncode","inputs":{"pixels":[k+'i',0],"vae":["1",2]}};g[k+'z']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[k+'l',0],"mask":[k+'m',0]}}
        g[k+'p']=T(c[0][0]+c[1]+ST%c[2][0]);g[k+'n']=T(c[0][1])
        for j in range(len(den)*par):
            a=k+'_%d'%j
            g[a+'k']={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[k+'p',0],"negative":[k+'n',0],"latent_image":[k+'z',0],"seed":seed+100*i+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":den[j%len(den)]}}
            g[a+'v']={"class_type":"VAEDecode","inputs":{"samples":[a+'k',0],"vae":["1",2]}};g[a+'s']={"class_type":"SaveImage","inputs":{"images":[a+'v',0],"filename_prefix":"wb_%s_%s%s"%(sortie,n,'abcdefghijkl'[j])}}
    A.save('comfy/%s.png'%sortie);json.dump(g,open('comfy/%s.json'%sortie,'w'));return A
if __name__=='__main__':
    P=Image.new('RGB',(7*300,900))
    for i,n in enumerate(C):
        im,_=depart(n);P.paste(im.convert('RGB').resize((300,450)),(i%7*300,i//7*450))
    P.save('/tmp/fe/dep.jpg')
