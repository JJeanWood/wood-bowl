# Lot 10 (chaos 1) : trois lissés .6 .7 .8, pour garder cornes et mutations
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
GO='goblin, colored skin, green skin, very long hooked nose, huge pointed ears, '
CH=', spiral emblem on jersey'
P=[
(270,'an',"white goat, goat head, white beard, small horns, goat ears, calm haughty stare, "+F+"white football helmet with purple stripe, purple jersey",'yellow'),
(272,'an',"brown goat, goat head, long curved horns, crazy eyes, mad toothy grin, big clawed hand raised, chain necklace, fantasy american football player, brown leather shoulder pads, black jersey with yellow star",'teal'),
(273,'an',"ram, brown ram head, huge curled horns, shaggy fur, open mouth, "+F+"brown football helmet with red stripe, brown jersey"+CH,'sky blue'),
(274,'fc',"demon, colored skin, red skin, curved horns, glowing yellow eyes, flames, long dark hair, wicked grin, "+F+"dark red football helmet with golden stripe and face mask, dark red jersey"+CH,'mint green'),
(275,'fc',"demon, colored skin, magenta skin, purple horns, one broken horn, pointed ears, clenched teeth, "+F+"black football helmet with lime green stripe and face mask, lime green jersey"+CH,'pale yellow'),
(276,'mc',"demon, colored skin, red skin, huge curled ram horns, spikes, glowing yellow eyes, toothy grin, "+F+"black spiked football helmet with red stripe and face mask, black spiked shoulder pads, red jersey with star",'lime green'),
(277,'mc',"demon, colored skin, dark red skin, black horns, glowing yellow eyes, clenched teeth, smoke, "+F+"black football helmet with orange stripe and face mask, black shoulder pads, orange jersey"+CH,'sky blue'),
(278,'fc',"mutant, colored skin, blue scales, long pink hair, blue scaled hand with giant claw raised, mocking smile, "+F+"hot pink football helmet with black stripe and face mask, hot pink jersey"+CH,'teal'),
(280,'h',"mutant, crazy bulging eyes, mad toothy grin, enormous muscular arms, crossed arms, veins, "+F+"green football helmet with orange stripe and face mask, green jersey"+CH,'pink'),
]
G['br']=("masterpiece, best quality, solo, adult woman, tough, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, human skin, cleavage, sexy, makeup, "+N1)
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
G['bn']=("masterpiece, best quality, solo, adult woman, tough, stocky, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, slim, thin neck, cleavage, sexy, makeup, "+N1)
G['fc']=("masterpiece, best quality, solo, monster girl, adult woman, tough, broad shoulders, ",N0+"1boy, male, beard, child, cute, human skin, cleavage, sexy, nude, "+N1)
G['mc']=("masterpiece, best quality, solo, monster, male focus, bara, muscular, ",N0+"1girl, female, breasts, bishounen, child, cute, human skin, "+N1)
G['fg']=("masterpiece, best quality, solo, goblin, monster girl, rough ugly face, ",N0+"1boy, beard, child, cute, bishoujo, small nose, human skin, cleavage, sexy, makeup, "+N1)
import cv2,numpy as np
W=np.zeros((960,5*480,3),np.uint8)
for i,p in enumerate(P):
    q=cv2.resize(cv2.imread('/tmp/orig/%d.jpg'%p[0]),(480,480))
    for _ in range(4): q=cv2.bilateralFilter(q,9,45,7)
    W[i//5*480:i//5*480+480,i%5*480:i%5*480+480]=cv2.medianBlur(q,5)
cv2.imwrite('comfy/da/depart/wb_dep_rd10.jpg',W,[cv2.IMWRITE_JPEG_QUALITY,96])
D=[('a',.6),('b',.7),('c',.8)]
for q,(nom,S) in enumerate((('rd10',P[:5]),('rd10b',P[5:]))):
    lot([('%d%s'%(n,v),86000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rd10.jpg"}}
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
