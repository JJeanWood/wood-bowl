# 31/12 : construire une scène autour des vraies têtes. Atlas RGBA (alpha = ce qu'on GARDE), bras dessinés à gros traits, puis illustDipity + DifferentialDiffusion.
import json,sys,os,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,'comfy');from duo_base import P as TX,ST,NEG,Q
W,H=1344,896;D='comfy/duo/tetes/'
def masque(n):
    c='/tmp/duo/m_%s.npy'%n
    if os.path.exists(c):return np.load(c)
    import onnxruntime as o
    se=o.InferenceSession('/tmp/fd/isnet.onnx');a=np.array(Image.open(D+n+'.png').convert('RGB')).astype(np.float32)/255-np.array([.485,.456,.406],np.float32)
    m=se.run(None,{se.get_inputs()[0].name:a.transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min());np.save(c,m);return m
TE={'hugo':(500,330,300,340),'jambe':(580,390,350,400),'toy':(500,310,260,320),'corbak':(560,350,300,370),'grex':(490,380,420,440),'vael':(600,440,320,400)} # centre et rayons de la tête (1024)
PEAU={'hugo':(236,160,120),'jambe':(236,160,120),'toy':(140,165,70),'corbak':(160,170,65),'grex':(175,165,185),'vael':(95,85,98)}
MAN={'hugo':(38,120,112),'jambe':(196,38,44),'toy':(140,165,70),'corbak':(160,170,65),'grex':(96,60,120),'vael':(170,40,52)}
class Scene:
    def __init__(s,fond):s.im=Image.new('RGB',(W,H),fond);s.k=np.zeros((H,W),np.float32)
    def buste(s,n,cx,y,t,mir=False,garde=.45):
        a=Image.open(D+n+'.png').convert('RGB');m=Image.fromarray((masque(n)*255).astype(np.uint8));e=TE[n]
        yy,xx=np.mgrid[0:1024,0:1024];r=np.hypot((xx-e[0])/e[2],(yy-e[1])/e[3]);tete=np.clip((1.12-r)/.14,0,1)
        g=Image.fromarray((np.maximum(tete,garde)*np.array(m)).astype(np.uint8))
        if mir:a,m,g=[z.transpose(Image.FLIP_LEFT_RIGHT) for z in (a,m,g)]
        a,m,g=a.resize((t,t),Image.LANCZOS),m.resize((t,t)),g.resize((t,t));x=cx-t//2
        # le maillot se prolonge vers le bas
        d=ImageDraw.Draw(s.im);d.rectangle((x+int(.12*t),y+t-4,x+int(.88*t),max(H,y+t)),fill=(30,28,30) if n=='toy' else MAN[n] if n!='corbak' else (196,38,44))
        s.im.paste(a,(x,y),m);full=Image.new('L',(W,H),0);full.paste(g,(x,y));full=np.array(full)/255.;am=Image.new('L',(W,H),0);am.paste(m,(x,y));am=np.array(am)/255.
        s.k=np.where(am>.5,full,s.k)
    def bras(s,n,pts,l=84,manche=.55):
        d=ImageDraw.Draw(s.im)
        for col,li in ((12,12,14),l+12),(PEAU[n],l):
            for a,b in zip(pts,pts[1:]):d.line((a,b),fill=col,width=int(li))
            for p in pts:d.ellipse((p[0]-li/2,p[1]-li/2,p[0]+li/2,p[1]+li/2),fill=col)
        if MAN[n]!=PEAU[n]:
            a,b=pts[0],pts[1];c=(a[0]+(b[0]-a[0])*manche,a[1]+(b[1]-a[1])*manche);d.line((a,c),fill=MAN[n],width=int(l*1.1))
        s.zone(pts,l)
    def zone(s,pts,l):
        t=Image.new('L',(W,H),0);q=ImageDraw.Draw(t)
        for a,b in zip(pts,pts[1:]):q.line((a,b),fill=255,width=int(l+26))
        for p in pts:q.ellipse((p[0]-l*.75,p[1]-l*.75,p[0]+l*.75,p[1]+l*.75),fill=255)
        s.k=np.where(np.array(t)>0,0,s.k)
    def forme(s,f,**kw):getattr(ImageDraw.Draw(s.im),f)(**kw)
    def rgba(s):
        k=Image.fromarray((np.clip(s.k,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7));z=s.im.convert('RGBA');z.putalpha(k);return z
def lot(L,sortie,n=3,seed=0,den=.92):
    """L : [(nom, Scene, gauche, droite, action, ajout g, ajout d, fond)]"""
    A=Image.new('RGBA',(W,H*len(L)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"2":T(NEG+", third person, crowd, floating hands, jersey number, sports lettering, team name, ink drips, multiple views, panels"),"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}}}
    for i,(nom,sc,a,b,act,xa,xb,fond) in enumerate(L):
        A.paste(sc.rgba(),(0,H*i));k='%d'%(100*(i+1))
        g[k+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":W,"height":H,"x":0,"y":H*i}}
        g[k+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":W,"height":H,"x":0,"y":H*i}}
        g[k+'l']={"class_type":"VAEEncode","inputs":{"pixels":[k+'i',0],"vae":["1",2]}}
        g[k+'n']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[k+'l',0],"mask":[k+'m',0]}}
        g[k+'a']=T(Q+"2boys, male focus, masculine, muscular, "+act+", upper body"+ST%fond)
        for c,q,x,o in (('b',a,xa,0),('c',b,xb,.5)):
            g[k+c]=T(Q+"1boy, male focus, "+TX[q]+", "+x+ST%fond)
            g[k+c+'s']={"class_type":"ConditioningSetAreaPercentage","inputs":{"conditioning":[k+c,0],"width":.5,"height":1.0,"x":o,"y":0,"strength":.8}}
        g[k+'d']={"class_type":"ConditioningCombine","inputs":{"conditioning_1":[k+'bs',0],"conditioning_2":[k+'cs',0]}}
        g[k+'e']={"class_type":"ConditioningCombine","inputs":{"conditioning_1":[k+'a',0],"conditioning_2":[k+'d',0]}}
        for j in range(n):
            dj=den[j%len(den)] if isinstance(den,(list,tuple)) else den
            g[k+'k%d'%j]={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[k+'e',0],"negative":["2",0],"latent_image":[k+'n',0],"seed":seed+i*100+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":dj}}
            g[k+'v%d'%j]={"class_type":"VAEDecode","inputs":{"samples":[k+'k%d'%j,0],"vae":["1",2]}}
            g[k+'s%d'%j]={"class_type":"SaveImage","inputs":{"images":[k+'v%d'%j,0],"filename_prefix":"wb_%s_%s%s"%(sortie,nom,'abcdef'[j])}}
    A.save('comfy/duo/%s.png'%sortie);json.dump(g,open('comfy/duo/%s.json'%sortie,'w'));A.convert('RGB').resize((W//3,H*len(L)//3)).save('/tmp/duo/%s_depart.jpg'%sortie);print(sortie,len(L)*n)
