import sys;sys.path.insert(0,'comfy/duo')
from scene import *
L=[]
def photo(ordre,fond,g=.75):
    s=Scene(fond)
    for n,x,y,t,m in ordre:s.buste(n,x,y,t,m,g)
    return s
A=[('toy',230,6,520,False),('grex',690,-18,540,False),('corbak',1120,0,520,True),('jambe',250,372,540,False),('vael',1085,372,540,True),('hugo',670,400,540,False)]
B=[('corbak',250,0,520,False),('toy',680,-6,540,False),('grex',1110,-14,530,False),('vael',250,378,540,False),('hugo',1085,384,540,True),('jambe',670,392,540,False)]
def lot6(L,sortie,n,seed,den):
    Z=Image.new('RGBA',(W,H*len(L)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"2":T(NEG+", jersey number, digits, sports lettering, text, extra head, floating head, extra hands"),"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}}}
    for i,(nom,s,txt,fond) in enumerate(L):
        Z.paste(s.rgba(),(0,H*i));k='%d'%(100*(i+1))
        g[k+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":W,"height":H,"x":0,"y":H*i}};g[k+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":W,"height":H,"x":0,"y":H*i}}
        g[k+'l']={"class_type":"VAEEncode","inputs":{"pixels":[k+'i',0],"vae":["1",2]}};g[k+'n']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[k+'l',0],"mask":[k+'m',0]}}
        g[k+'a']=T(Q+txt+ST%fond)
        for j in range(n):
            g[k+'k%d'%j]={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[k+'a',0],"negative":["2",0],"latent_image":[k+'n',0],"seed":seed+i*100+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":den[j%len(den)]}}
            g[k+'v%d'%j]={"class_type":"VAEDecode","inputs":{"samples":[k+'k%d'%j,0],"vae":["1",2]}};g[k+'s%d'%j]={"class_type":"SaveImage","inputs":{"images":[k+'v%d'%j,0],"filename_prefix":"wb_%s_%s%s"%(sortie,nom,'abcdef'[j])}}
    Z.save('comfy/duo/%s.png'%sortie);json.dump(g,open('comfy/duo/%s.json'%sortie,'w'));Z.convert('RGB').resize((W//2,H*len(L)//2)).save('/tmp/duo/%s_depart.jpg'%sortie)
t="6boys, multiple boys, male focus, team group photo, two rows, shoulder to shoulder, arms around shoulders, fantasy american football teammates, orcs, dark elf, horned warrior, humans, plain jerseys, shoulder pads, smiling at viewer"
lot6([('un',photo(A,(245,190,30)),t,'golden yellow'),('deux',photo(B,(230,70,40)),t,'bright red orange')],'gr1a',3,81000,[.6,.75,.88])
