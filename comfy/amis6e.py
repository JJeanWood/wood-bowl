# Version finale de la 4e méthode (série 1 seulement)
# 4e méthode : le portrait du jeu est le SEUL modèle de dessin. Série 1 : retouche par le texte (une référence). Série 2 : + petite vignette aplatie du personnage (sans hachures : la ressemblance sans le style).
import json,cv2,numpy as np
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
for k in ("hugo","lajambe","toytoy","corbak","grexouille"):
  a=cv2.imread(f'comfy/ref/ch_{k}.jpg');a=cv2.resize(a,(300,300),interpolation=cv2.INTER_AREA);a=cv2.medianBlur(a,7);a=cv2.pyrMeanShiftFiltering(a,12,38)
  a=cv2.medianBlur(a,5);c=np.full((1024,1024,3),235,np.uint8);a=cv2.resize(a,(520,520),interpolation=cv2.INTER_CUBIC);c[252:772,252:772]=a;cv2.imwrite(f'comfy/ref/pl_{k}.jpg',c)
FIN=" Do not change the drawing: same hand-inked 1980s anime brush lines, same big solid black shadows on the face and neck, a few small black ink stains on the armor (no white splashes, no cracks, no stars), same flat colors, same halftone background, same framing. No text, no letters."
D={"hugo":"Remove his helmet completely: he has a thick, bushy, shaggy mop of pure black curly-wavy hair, stopping at the nape above the collar, very messy with unruly locks sticking out on every side and falling on his forehead; the hair is solid black with only a few thin light highlights (not an afro, not a round ball). He is a white European man with light skin and blue eyes. Give him a thick black mustache, no beard, thin round wire glasses, very raised eyebrows, wide open crazy eyes and a big joyful open-mouthed laugh. Recolor his jersey dark teal with a golden yellow collar, and his shoulder pads dark teal with small spikes.",
"lajambe":"He is a young clean-shaven man with a straight nose, blue eyes and brown messy hair locks coming out of the helmet. Give him a calm, sly, closed half smile. Repaint his helmet dark red with one yellow stripe between two black stripes, with a golden metal face guard. Recolor his jersey dark red.",
"toytoy":"Remove his helmet completely: he has very short black hair, a heavy frowning brow and pointed ears. Keep his big jaw and his two white tusks pointing up, with a fierce toothy grin. Turn his jersey into red and black vertical stripes. Give him worn golden shoulder pads with leather straps and one white bone tied on each of them.",
"corbak":"Remove his helmet completely: he has a thick black mohawk with shaved sides, a black beard along his jaw, a heavy frowning brow and pointed ears. He has two eyes, no eye patch. Keep his mouth and his teeth exactly as they are drawn: his two tusks grow from the lower jaw and point UP. Furious look. Recolor his jersey red. Give him black steel shoulder pads with long spikes.",
"grexouille":"He is a clean-shaven man with pale skin, a long thin face, glowing orange eyes and a very wide wicked grin. Give him a black steel barbarian helmet with a nose plate and two long curved black horns pointing up. Recolor his jersey dark purple. Give him black shoulder pads with spikes."}
V=[("hugo","humain_s6",0),("corbak","orque1",0),("grexouille","humain_s3",0)]
def mk(L,out):
  w=json.loads(json.dumps(W))
  for i in L:
    n,r,p=V[i];a=str(900+i);c=str(950+i);l=str(800+i);b=str(20+i)
    w[a]=ld("st_"+r);w[l]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    im={"clip":["2",0],"vae":["3",0],"image1":[a,0]};t=D[n]+FIN
    if p: w[c]=ld("pl_"+n);im["image2"]=[c,0];t="Edit picture 1. Give him the facial features and the hairstyle of the character shown in the small rough color sketch of picture 2. "+t+" The drawing style comes only from picture 1, never from picture 2."
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt=t)}
    w[b+"2"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="")}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":[b+"1",0],"negative":[b+"2",0],"latent_image":[l,0],"seed":33010+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami5_{n}"}}
  json.dump(w,open("comfy/"+out,"w"),ensure_ascii=False,indent=1);print(out,len(w))
mk(range(3),"amis6e.json")
