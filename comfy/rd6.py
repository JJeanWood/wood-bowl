# Lot 6 (orques, elfes), méthode PROPRE : a = ancien portrait lissé .68, b = lissé .78, c = de zéro (recette du début)
# Recrutables, lot 6 (orques et elfes ; les _j et _fj vraiment jeunes) : chaque créature repart de son portrait d'origine (planche unique découpée par ImageCrop)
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
P=[
(63,'br',"female orc, long wavy white hair, colored skin, pale green skin, small tusks, pointed ears, black eye bruise, cold stare, no helmet on head, holding a purple football helmet, "+F+"purple jersey",'pink'),
(78,'h',"old orc, colored skin, olive green skin, large tusks, long orange hair, orange beard, wrinkles, scars, pointed ears, furious, "+F+"green football helmet with purple stripe and face mask, green jersey with orange trim",'mauve'),
(88,'h',"orc, colored skin, green skin, large tusks, reddish hair, wrinkles, pointed ears, disgusted grimace, "+F+"brown football helmet with purple stripe and face mask, brown jersey",'dark grey'),
(103,'fj',"elf, long pointed ears, long red braid, freckles, stubborn pout, no helmet on head, holding a dark teal football helmet with red stripe, "+F+"dark teal jersey",'orange'),
(120,'hj',"young elf, 19 years old, long pointed ears, long blonde hair, confident smile, "+F+"black and blue open football helmet, blue jersey",'dark grey'),
(121,'hj',"young elf, 19 years old, long pointed ears, long light brown hair, winking, one eye closed, cheeky smile, "+F+"yellow and blue football helmet, yellow jersey",'pink'),
(128,'h',"elf, long pointed ears, red mohawk crest on helmet, long red hair, serious stare, "+F+"dark teal football helmet, dark teal jersey with orange trim",'dark grey'),
(129,'h',"elf, long pointed ears, long light brown hair, screaming, angry war cry, neck tattoo, "+F+"white football helmet with dark stripe and face mask, white jersey",'dark grey'),
(130,'h',"elf, long pointed ears, spiky ginger hair, stubble, wrinkles, weary tough stare, no helmet on head, holding a dark blue football helmet, "+F+"dark blue jersey with orange numbers",'red'),
(131,'h',"elf, long pointed ears, short dark hair, smug raised eyebrow, "+F+"orange football helmet with white stripe and face mask, orange jersey with black trim",'teal'),
]
G['br']=("masterpiece, best quality, solo, adult woman, tough, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, human skin, cleavage, sexy, makeup, "+N1)
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
import cv2,numpy as np
W=np.zeros((960,5*480,3),np.uint8)
for i,p in enumerate(P):
    q=cv2.resize(cv2.imread('/tmp/orig/%d.jpg'%p[0]),(480,480))
    for _ in range(4): q=cv2.bilateralFilter(q,9,45,7)
    W[i//5*480:i//5*480+480,i%5*480:i%5*480+480]=cv2.medianBlur(q,5)
cv2.imwrite('comfy/da/depart/wb_dep_rd6.jpg',W,[cv2.IMWRITE_JPEG_QUALITY,96])
D=[('a',.68),('b',.78),('c',1)]
for q,(nom,S) in enumerate((('rd6',P[:5]),('rd6b',P[5:]))):
    lot([('%d%s'%(n,v),82000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rd6.jpg"}}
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
