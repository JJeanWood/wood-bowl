# Lot 7 (elfes noirs + une jeune naine), méthode propre (a = lissé .68, b = lissé .78, c = de zéro)
exec(open('comfy/retro_base.py').read())
from PIL import Image
X="1girl, bishounen, slim, thin, small, cute, child, weapon, choker, kemonomimi, halo, "
G['an']=("masterpiece, best quality, solo, no humans, animal head, huge massive body, ",N0+X+"human face, human skin, bangs, "+N1)
G['ar']=("masterpiece, best quality, solo, monster, huge massive body, ",N0+X+"smooth skin, pale skin, orange skin, "+N1)
G['ho']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, giant, huge massive body, ",N0+X+N1)
G['go']=("masterpiece, best quality, solo, monster, rough ugly face, ",N0+"1girl, pretty, beautiful, cute, bishoujo, child, long eyelashes, lipstick, makeup, small nose, "+N1)
F="fantasy american football player, very wide shoulders, thick neck, bulky, "
Y="1boy, male, man, beard, moustache, old, wrinkles, child, loli, nude, cleavage, revealing clothes, sexy, makeup, "
G['fj']=("masterpiece, best quality, solo, 1girl, 19 years old, young athlete, tough, ",N0+Y+N1)
G['oj']=("masterpiece, best quality, solo, young female orc, 19 years old, tough, ",N0+"beard, moustache, old, wrinkles, child, cute, human skin, nude, cleavage, sexy, makeup, "+N1)
G['gm']=("masterpiece, best quality, solo, monster, male focus, rough ugly face, old, ",N0+"1girl, pretty, beautiful, cute, bishounen, child, long eyelashes, makeup, small nose, "+N1)
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
DE='dark elf, colored skin, dark grey skin, long pointed ears, red eyes, '
NA='dwarf, very stocky short body, round wide face, big round nose, thick eyebrows, thick neck, '
P=[
(145,'fj',DE+"messy short blue hair, neck tattoo, playful smirk, "+F+"dark red football helmet with light blue stripe and light blue face mask, dark red jersey",'pink'),
(154,'f',DE+"long wavy orange hair, lip ring, snarling, clenched teeth, "+F+"blue football helmet with purple stripe and face mask, blue jersey",'teal'),
(159,'fv',DE+"long messy grey hair, snarling, clenched teeth, hateful stare, "+F+"hot pink football helmet with orange stripe and face mask, hot pink jersey",'orange'),
(162,'hj',"young "+DE+"19 years old, black dreadlocks, bandage on nose, aggressive clenched teeth, "+F+"red football helmet with white stripe and face mask, red jersey",'cream'),
(167,'h',DE+"curly dark brown hair, black eye paint, screaming, angry war cry, "+F+"dark blue football helmet with red stripe and face mask, dark blue jersey",'teal'),
(168,'h',DE+"long black dreadlocks, lip ring, cold stern stare, no helmet on head, holding a hot pink football helmet, "+F+"hot pink jersey with orange numbers",'dark grey'),
(178,'h',"old "+DE+"grey hair, two grey braids, short grey beard, wrinkles, screaming, "+F+"battered dark blue football helmet with green stripe and face mask, dark blue jersey",'sky blue'),
(179,'h',"old "+DE+"swept back grey hair, deep wrinkles, lip ring, weary cold stare, no helmet on head, holding a purple football helmet, "+F+"purple jersey",'dark grey'),
(180,'h',"old "+DE+"short grey hair, grey stubble, deep wrinkles, scars, calm menacing stare, "+F+"dark red football helmet with black stripe and face mask, dark red jersey",'mauve'),
(190,'fj',NA+"freckles, chubby cheeks, two long thick ginger braids, proud smile, no helmet on head, holding a red football helmet, "+F+"brown leather shoulder pads, dark red jersey",'mint green'),
]
G['br']=("masterpiece, best quality, solo, adult woman, tough, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, human skin, cleavage, sexy, makeup, "+N1)
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
G['bn']=("masterpiece, best quality, solo, adult woman, tough, stocky, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, slim, thin neck, cleavage, sexy, makeup, "+N1)
import cv2,numpy as np
W=np.zeros((960,5*480,3),np.uint8)
for i,p in enumerate(P):
    q=cv2.resize(cv2.imread('/tmp/orig/%d.jpg'%p[0]),(480,480))
    for _ in range(4): q=cv2.bilateralFilter(q,9,45,7)
    W[i//5*480:i//5*480+480,i%5*480:i%5*480+480]=cv2.medianBlur(q,5)
cv2.imwrite('comfy/da/depart/wb_dep_rd7.jpg',W,[cv2.IMWRITE_JPEG_QUALITY,96])
D=[('a',.68),('b',.78),('c',1)]
for q,(nom,S) in enumerate((('rd7',P[:5]),('rd7b',P[5:]))):
    lot([('%d%s'%(n,v),83000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rd7.jpg"}}
    for j,p in enumerate(S):
        g['90%d8'%j]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":480,"height":480,"x":j*480,"y":q*480}}
        g['90%d7'%j]={"class_type":"ImageScale","inputs":{"image":['90%d8'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
        g['90%d6'%j]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%j,0],"vae":["1",2]}}
        for v,d in D:
            b=str(10*(i+1));i+=1
            if d<1:
                k=g[b+'2']["inputs"];k["latent_image"]=['90%d6'%j,0];k["denoise"]=d
                g[b+'1']["inputs"]["text"]=g[b+'1']["inputs"]["text"].replace("three-quarter view","front view")
    json.dump(g,open('comfy/%s.json'%nom,'w'))
