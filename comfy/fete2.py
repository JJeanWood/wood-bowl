# Étape 1 : des têtes qui SOURIENT et regardent le lecteur, à partir des vraies cartes du jeu (visage repris, casque et cheveux gardés).
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
import sys;sys.path.insert(0,'comfy')
R='/home/claude/wood-bowl/img/';S=1024;K=S/400
ST=", upper body portrait, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, plain flat %s background"
N="lowres, blurry, bad anatomy, deformed, watermark, text, letters, logo, signature, border, angry, frown, sad, serious, closed mouth, looking away, crossed eyes, nsfw, photo, 3d, realistic, "
H="masterpiece, best quality, solo, 1boy, male focus, ";F="masterpiece, best quality, solo, 1girl, tough female athlete, "
V=[('jambe','amis/la_jambe',(245,205,92,98),H+"young man, brown hair, blue eyes, freckles, dark red football helmet with gold metal face guard, big happy open smile, teeth",'yellow'),
('urzha','leg/L10',(252,228,88,112),F+"orc woman, green skin, orange eyes, small tusks, red stripe on cheek, silver helmet, big happy smile, teeth",'yellow'),
('gilou','nain0',(205,215,92,100),H+"dwarf man, red beard, big red moustache, big nose, black football helmet, laughing, big happy smile, teeth, joyful eyes",'light blue'),
('jojo','humain_fs3',(203,172,72,90),F+"young athlete, teal hair, teal eyes, freckles, teal football helmet, big happy smile, teeth",'red'),
('gorbag','orque_s2',(205,188,74,76),H+"muscular orc, green skin, big lower tusks, black football helmet, big happy grin, teeth, friendly",'cream'),
('lirian','leg/L24',(272,190,80,112),H+"old elf man, long white hair, white beard, golden laurel crown, big happy smile, laughing, teeth, kind eyes",'yellow'),
('lily','elfe_fs5',(262,200,90,105),F+"elf woman, black hair, bright teal football helmet, big happy smile, teeth, joyful eyes",'light green')]
A=Image.new('RGBA',(S,S*len(V)));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"1d":{"class_type":"DifferentialDiffusion","inputs":{"model":["1",0]}},"3":{"class_type":"LoadImage","inputs":{"image":"fe2.png"}}}
for i,(n,f,(x,y,rx,ry),t,fo) in enumerate(V):
    im=Image.open(R+f+'.jpg').convert('RGB').resize((S,S),Image.LANCZOS);m=Image.new('L',(S,S),255);ImageDraw.Draw(m).ellipse([(x-rx)*K,(y-ry)*K,(x+rx)*K,(y+ry)*K],fill=0)
    im.putalpha(m.filter(ImageFilter.GaussianBlur(22)));A.paste(im,(0,S*i));k=str(100*(i+1))
    g[k+'i']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":S,"height":S,"x":0,"y":S*i}};g[k+'m']={"class_type":"CropMask","inputs":{"mask":["3",1],"width":S,"height":S,"x":0,"y":S*i}}
    g[k+'l']={"class_type":"VAEEncode","inputs":{"pixels":[k+'i',0],"vae":["1",2]}};g[k+'z']={"class_type":"SetLatentNoiseMask","inputs":{"samples":[k+'l',0],"mask":[k+'m',0]}}
    g[k+'p']=T(t+ST%fo);g[k+'n']=T(N+("1girl, female, child" if t[:60]==H[:60] and False else ""))
    for j,d in enumerate([.6,.7,.8,.9]):
        a=k+'_%d'%j
        g[a+'k']={"class_type":"KSampler","inputs":{"model":["1d",0],"positive":[k+'p',0],"negative":[k+'n',0],"latent_image":[k+'z',0],"seed":2027+100*i+j,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":d}}
        g[a+'v']={"class_type":"VAEDecode","inputs":{"samples":[a+'k',0],"vae":["1",2]}};g[a+'s']={"class_type":"SaveImage","inputs":{"images":[a+'v',0],"filename_prefix":"wb_fe2_%s%s"%(n,'abcd'[j])}}
A.save('comfy/fe2.png');json.dump(g,open('comfy/fe2.json','w'))
