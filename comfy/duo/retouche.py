# 31/12 : enlever les fausses lettres et les numéros des maillots. Boîtes en pixels de l'image (1344 x 896) ; lissage OpenCV puis petit redessin.
import sys,json,cv2,numpy as np
from PIL import Image,ImageFilter
sys.path.insert(0,'comfy');from duo_base import ST,NEG,Q
W,H=1344,896;E='/mnt/user-data/uploads/output/wb_%s_00001_.png'
def lot(R,sortie,n=2,seed=0,den=.66):
    A=Image.new('RGBA',(W,H*len(R)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"2":T(NEG+", jersey number, digits, sports lettering, team name, badge, emblem, kanji"),"3":{"class_type":"LoadImage","inputs":{"image":sortie+".png"}}}
    for i,(nom,src,B,txt) in enumerate(R):
        a=np.array(Image.open(E%src).convert('RGB'));m=np.zeros((H,W),np.uint8)
        s=a.copy()
        # B = [(x0,y0,x1,y1,couleur voulue,couleurs à ne pas toucher)] ; seuls les pixels qui ne sont ni du tissu ni protégés changent
        for x0,y0,x1,y1,c0,gard in B:
            x0,y0=max(0,x0),max(0,y0);z=a[y0:y1,x0:x1].astype(int);dc=np.abs(z-np.array(c0)).sum(2)
            pr=z[dc<110];c=np.median(pr,axis=0) if len(pr)>50 else np.array(c0)
            t=np.abs(z-c).sum(2)>60
            for g0 in gard:
                p=(np.abs(z-np.array(g0)).sum(2)<95).astype(np.uint8);p=cv2.morphologyEx(p,cv2.MORPH_OPEN,np.ones((7,7)));p=cv2.dilate(p,np.ones((11,11)));t&=p==0
            t=cv2.dilate(t.astype(np.uint8),np.ones((5,5)))>0
            s[y0:y1,x0:x1][t]=c;m[y0:y1,x0:x1][t]=255
        m=cv2.dilate(m,np.ones((5,5)))
        k=Image.fromarray(255-m).filter(ImageFilter.GaussianBlur(9));z=Image.fromarray(s.astype(np.uint8)).convert('RGBA');z.putalpha(k);A.paste(z,(0,H*i));p='%d'%(100*(i+1))
        g[p+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":W,"height":H,"x":0,"y":H*i}};g[p+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":W,"height":H,"x":0,"y":H*i}}
        g[p+'l']={"class_type":"VAEEncode","inputs":{"pixels":[p+'i',0],"vae":["1",2]}};g[p+'n']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[p+'l',0],"mask":[p+'m',0]}}
        g[p+'a']=T(Q+"2boys, male focus, "+txt+", plain blank jersey, solid color cloth, fabric folds"+ST%"solid")
        for j in range(n):
            g[p+'k%d'%j]={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[p+'a',0],"negative":["2",0],"latent_image":[p+'n',0],"seed":seed+i*100+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":den}}
            g[p+'v%d'%j]={"class_type":"VAEDecode","inputs":{"samples":[p+'k%d'%j,0],"vae":["1",2]}}
            g[p+'s%d'%j]={"class_type":"SaveImage","inputs":{"images":[p+'v%d'%j,0],"filename_prefix":"wb_%s_%s%s"%(sortie,nom,'abcdef'[j])}}
    A.save('comfy/duo/%s.png'%sortie);json.dump(g,open('comfy/duo/%s.json'%sortie,'w'));A.convert('RGB').resize((W//3,H*len(R)//3)).save('/tmp/duo/%s_depart.jpg'%sortie);print(sortie,len(R)*n)
