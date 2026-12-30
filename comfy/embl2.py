# second tour : sans le mot « emblem » (il posait des écussons, des croix, des drapeaux) ; balance et mur partent de l'emblème actuel agrandi
import json
from PIL import Image,ImageFilter
import numpy as np
def depart(k,fond):
    a=np.asarray(Image.open('/home/claude/wood-bowl/img/embl/%s.webp'%k).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(int)
    y,x=np.mgrid[:1024,:1024];r=np.hypot(x-512,y-512);b=a[...,2]-a[...,0]
    m=(r>345)|((b>12)&(a.sum(2)<330));o=a.copy();o[m]=fond
    im=Image.fromarray(o.astype('uint8')).filter(ImageFilter.MedianFilter(9));z=im.crop((130,130,894,894)).resize((1024,1024),Image.LANCZOS);return z
c=Image.new('RGB',(2048,1024));c.paste(depart('equilibre',(38,150,150)),(0,0));c.paste(depart('mur',(70,130,180)),(1024,0));c.save('comfy/embl2_depart.png')
ST=", 1980s vintage sports illustration, retro comic art, very bold thick black ink outlines, halftone dots, screentone shading, grainy offset print, muted retro color palette, centered, plain flat %s background"
N="lowres, blurry, watermark, text, letters, numbers, logo, signature, border, frame, white border, card, photo, 3d, realistic, smooth, glossy, gradient, detailed background, multiple views, emblem, crest, badge, patch, insignia, cross, iron cross, flag, eagle, star, ink stains, splatter, paint drips, nsfw, "
NO=N+"1boy, 1girl, person, human, face, hands, "
NP=N+"1girl, female, feminine, child, chibi, bad anatomy, extra limbs, full body, blue skin, "
O="masterpiece, best quality, no humans, close-up, "
P="masterpiece, best quality, solo, 1boy, male focus, mature male, close-up portrait, huge head filling the frame, face focus, "
S=[('equilibre','o','teal',O+"golden balance scales, weighing scale, two hanging pans on chains, one brown american football in each pan, symmetrical",[('b0',.6),('b0',.72),('b0',.82)]),
('mur','o','steel blue',O+"thick stone brick wall, big grey stone blocks, sturdy, cracks",[('b1',.6),('b1',.72),('b1',.82)]),
('sol','o','lime green',O+"plain brown leather american football with white laces rolling on grass, clods of dirt flying, speed lines, low angle",[0,0]),
('contre','o','royal blue',O+"king cobra snake, coiled, hood open, mouth open with fangs, striking toward viewer, animal focus",[0,0,0]),
('pressing','o','bright red',O+"plain black iron spiked ball smashing the ground, cracks, impact burst, speed lines",[0,0]),
('aerien','o','golden yellow',O+"plain brown leather american football with white laces, two big white feathered wings spread on both sides, flying upward, motion lines",[0,0,0]),
('equilibre','p','bright teal',P+"human, calm confident face, grey moustache, old coach, arms crossed, plain teal football helmet with metal face guard, teal jersey, white background removed",[0,0]),
('contre','p','royal blue',P+"rogue, sly smirk, short black hair, stubble, scar, looking sideways at viewer, plain blue football helmet, blue shoulder pads, speed lines",[0,0]),
('aerien','p','golden yellow',P+"male elf, long pointed ears, short blond hair, peach skin, sharp jaw, eyes looking up, arm raised holding an american football, plain yellow football helmet, yellow shoulder pads",[0,0,0]),
('pressing','p','bright red',P+"orc, green skin, tusks, roaring, angry eyes, very short hair, plain red football helmet with metal face guard, red spiked shoulder pads",[0,0]),
('mur','p','steel blue',P+"stone golem, face made of cracked grey rock, square jaw, stern frown, glowing eyes, plain steel football helmet, massive stone shoulders",[0,0])]
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"2o":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NO}},"2p":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NP}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}},"D":{"class_type":"LoadImage","inputs":{"image":"wb_embl2_depart.png"}},"G0":{"class_type":"EmptyImage","inputs":{"width":6*384,"height":5*384,"batch_size":1,"color":0}}}
for j in (0,1):
    g['c%d'%j]={"class_type":"ImageCrop","inputs":{"image":["D",0],"width":1024,"height":1024,"x":1024*j,"y":0}};g['b%d'%j]={"class_type":"VAEEncode","inputs":{"pixels":['c%d'%j,0],"vae":["1",2]}}
i=0
for k,ty,f,t,V in S:
    g[k+ty]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t.replace(", white background removed","")+ST%f}}
    for n,v in enumerate(V):
        i+=1;b='i%d'%i;L,d=(["3",0],1.0) if not v else ([v[0],0],v[1])
        g[b+'b']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[k+ty,0],"negative":["2"+ty,0],"latent_image":L,"seed":941000+i*13,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":d}}
        g[b+'c']={"class_type":"VAEDecode","inputs":{"samples":[b+'b',0],"vae":["1",2]}}
        g[b+'d']={"class_type":"SaveImage","inputs":{"images":[b+'c',0],"filename_prefix":"wb_embl2_%s_%s%d"%(k,ty,n+1)}}
        g[b+'e']={"class_type":"ImageScale","inputs":{"image":[b+'c',0],"upscale_method":"area","width":384,"height":384,"crop":"disabled"}}
        g['G%d'%i]={"class_type":"ImageCompositeMasked","inputs":{"destination":['G%d'%(i-1),0],"source":[b+'e',0],"x":(i-1)%6*384,"y":(i-1)//6*384,"resize_source":False}}
g['GS']={"class_type":"SaveImage","inputs":{"images":['G%d'%i,0],"filename_prefix":"wb_embl2_planche"}}
json.dump(g,open('comfy/embl2.json','w'));print(i)
