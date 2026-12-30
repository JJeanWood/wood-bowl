# 30/12 : 42 A (tr2_42i) et 82 B (tr1_82d) retenus par Juju -> pose, et versions jeune / vétéran à partir du nouveau dessin
import json,cv2,numpy as np
exec(open('comfy/genres.py').read())
from PIL import Image
U='/mnt/user-data/uploads/output/wb_%s_00001_.png';D='/home/claude/wood-bowl/img/'
P={'42':('tr2_42i','humain_s9',(0,0,1024,1024)),'82':('tr1_82d','orque_s3',(60,0,1024,964))}
A=[]
for k,(e,t,b) in P.items():
    a=Image.open(U%e).convert('RGB').crop(b);a.resize((480,480),Image.LANCZOS).save(D+t+'.jpg',quality=88)
    x=np.array(a.resize((1024,1024),Image.LANCZOS));x=cv2.bilateralFilter(x,7,40,7);Image.fromarray(x).save('comfy/age/wb_dep_tr3_%s.jpg'%k,quality=95)
v=cv2.imread('/tmp/h_coul.png');cv2.imwrite(D+'humain_v0.jpg',cv2.resize(v,(480,480),interpolation=cv2.INTER_AREA),[1,88])
N=NC if 'NC' in globals() else N0+N1
T={'42':("masterpiece, best quality, solo, 1boy, male focus, dark skin, very long black dreadlocks, gold bead necklace, pink american football helmet with steel face guard, large pink football shoulder pads, pink football jersey, ",'golden yellow'),
'82':("masterpiece, best quality, solo, 1boy, male focus, orc, colored skin, green skin, pointed ears, two tusks, black american football helmet with chin guard, large black football shoulder pads, black football jersey, ",'orange')}
G={'j':("(young man, fresh young face:1.25), smooth skin, bright eager eyes, clean-shaven, brand new shiny gear, ","old, wrinkles, grey hair, scars, beard, "),
'v':("(middle-aged man, veteran:1.3), (wrinkles:1.2), tired hard eyes, eye bags, scars, (greying hair:1.1), grey stubble beard, worn scratched dented gear, ","young, smooth skin, child, cute, ")}
S="upper body portrait, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, vivid flat colors, plain flat vivid %s background"
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}}}
for k,(t,f) in T.items():
    g['i'+k]={"class_type":"LoadImage","inputs":{"image":"wb_dep_tr3_%s.jpg"%k}};g['l'+k]={"class_type":"VAEEncode","inputs":{"pixels":["i"+k,0],"vae":["1",2]}}
    for s,(x,y) in G.items():
        z=k+s;g['p'+z]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t+x+S%f}};g['n'+z]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":N+", 1girl, female, eyelashes, lipstick, ink splash, black splatter, text on helmet, logo, dripping, "+y}}
        for i,dn in enumerate((.5,.58,.66)):
            o=z+str(i);g['k'+o]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":["p"+z,0],"negative":["n"+z,0],"latent_image":["l"+k,0],"seed":30120+i*13+ord(s),"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":dn}}
            g['d'+o]={"class_type":"VAEDecode","inputs":{"samples":['k'+o,0],"vae":["1",2]}};g['s'+o]={"class_type":"SaveImage","inputs":{"images":['d'+o,0],"filename_prefix":"wb_tr3_"+o}}
json.dump(g,open('comfy/tr3.json','w'))
