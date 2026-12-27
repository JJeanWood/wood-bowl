# Lot 8 (nains), méthode propre (a = lissé .68, b = lissé .78, c = de zéro)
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
(196,'bn',NA+"two brown braids, mocking smile, "+F+"dark blue football helmet with purple stripe and face mask, dark blue jersey",'mustard yellow'),
(197,'bn',NA+"two thick white braids, tanned skin, cold stern stare, "+F+"black football helmet with purple stripe and face mask, black jersey with purple trim",'red'),
(198,'bn',NA+"two brown braids, spiky dark hair, snarling, clenched teeth, "+F+"golden yellow football helmet with teal stripe and face mask, yellow jersey with green trim",'mint green'),
(201,'fv',NA+"grey hair in a top bun, two braids, screaming, angry war cry, no helmet, "+F+"blue jersey",'mauve'),
(202,'fv',NA+"two long grey braids, dark circles under eyes, amused smile, "+F+"black football helmet with white stripe and face mask, dark blue jersey",'red'),
(203,'fv',NA+"black bangs, two grey braids, black eye bruise, disgusted grimace, "+F+"orange football helmet with pink stripe, orange jersey",'coral orange'),
(208,'hj',NA+"young dwarf man, 20 years old, short red beard, bandage on nose, big friendly grin, "+F+"dark red football helmet with purple stripe, red jersey",'cream'),
(211,'h',NA+"long thick brown beard, brown braids, shouting, "+F+"red orange football helmet with blue stripe, teal shoulder pads, orange jersey",'coral orange'),
(212,'h',"old "+NA+"very long braided white beard, blue eyes, calm serious stare, "+F+"orange football helmet with white and blue stripe, blue and orange jersey",'orange'),
(213,'h',NA+"long brown beard, two brown braids, grim stare, "+F+"battered green football helmet with white stripe and face mask, green jersey",'dark grey'),
]
G['br']=("masterpiece, best quality, solo, adult woman, tough, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, human skin, cleavage, sexy, makeup, "+N1)
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
G['bn']=("masterpiece, best quality, solo, adult woman, tough, stocky, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, slim, thin neck, cleavage, sexy, makeup, "+N1)
G['hj']=(G['hj'][0],G['hj'][1].replace('beard, ',''))
import cv2,numpy as np
W=np.zeros((960,5*480,3),np.uint8)
for i,p in enumerate(P):
    q=cv2.resize(cv2.imread('/tmp/orig/%d.jpg'%p[0]),(480,480))
    for _ in range(4): q=cv2.bilateralFilter(q,9,45,7)
    W[i//5*480:i//5*480+480,i%5*480:i%5*480+480]=cv2.medianBlur(q,5)
cv2.imwrite('comfy/da/depart/wb_dep_rd8.jpg',W,[cv2.IMWRITE_JPEG_QUALITY,96])
D=[('a',.68),('b',.78),('c',1)]
for q,(nom,S) in enumerate((('rd8',P[:5]),('rd8b',P[5:]))):
    lot([('%d%s'%(n,v),84000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rd8.jpg"}}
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
