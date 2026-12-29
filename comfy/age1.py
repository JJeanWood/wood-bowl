# 29/12 : ESSAI « les joueurs vieillissent » (idée de Juju). Départ = le portrait ACTUEL (lissé), même personnage, trois forces (denoise)
exec(open('comfy/genres.py').read())
import cv2,numpy as np
W='/home/claude/wood-bowl/img/'
V="old veteran athlete, 40 years old, (wrinkles:1.2), crow's feet, deep facial lines, (scars on face:1.1), tired wise eyes, small eyes, weathered skin, "
M_="mature adult athlete, 28 years old, strong jaw, sharp confident eyes, small eyes, small scar on cheek, broad shoulders, "
def neg(k,plus='',moins=()):
    a,n=G[k]
    for m in moins:n=n.replace(m+', ','')
    return a,plus+n
G['mfa']=("masterpiece, best quality, solo, 1girl, mature female, tough, ",M+"1boy, beard, moustache, child, loli, teenager, cute, big eyes, blush, cleavage, sexy, makeup, "+N0+N1)
G['vfa']=("masterpiece, best quality, solo, 1girl, mature female, old woman, tough, ",M+"1boy, beard, moustache, child, loli, teenager, young, cute, big eyes, blush, cleavage, sexy, makeup, "+N0+N1)
G['mga']=("masterpiece, best quality, solo, goblin, 1boy, male focus, adult, rough face, ",M+"1girl, child, cute, blush, big eyes, long hair, long eyelashes, makeup, human skin, "+N0+N1)
G['vga']=("masterpiece, best quality, solo, goblin, 1boy, male focus, old man, rough ugly face, ",M+"1girl, child, young, cute, blush, big eyes, long eyelashes, makeup, human skin, "+N0+N1)
EN="dark elf, colored skin, dark grey skin, long pointed ears, pink eyes, very long straight white hair, bangs, "
P=[
('aline','elfenoir_fj0','turquoise',[('m','mfa',M_+EN+"toothy grin, black football helmet with silver plate, black metal shoulder pads, dark collar"),('v','vfa',V+EN+"thin white hair, crooked grin, scratched dented black football helmet with silver plate, worn black metal shoulder pads, dark collar")]),
('adelaide','humain_fj0','blue',[('m','mfa',M_+"messy cream blonde hair, teal eyes, dirt on cheeks, bold grin, teal and white football helmet, metal face guard, teal jersey with white shoulder pads"),('v','vfa',V+"messy grey blonde hair, grey streaks, teal eyes, dirt on cheeks, bold grin, scratched dented teal and white football helmet, metal face guard, worn teal jersey with white shoulder pads")]),
('innocent','gobelin_j1','mustard yellow',[('m','mga',M_+"colored skin, green skin, huge pointed ears, big nose, short black hair, thick black eyebrows, wide toothy grin, sharp teeth, stubble, dark blue football helmet, dark blue jersey"),('v','vga',V+"colored skin, green skin, huge pointed ears with a notch, big warty nose, grey hair, thick grey eyebrows, wide grin with missing teeth, white stubble, scratched dented dark blue football helmet, worn dark blue jersey")]),
('minotaure','pilier_minotaure1','bright red',[('j','an',"young bull, minotaur, smooth short brown fur, small short horns, golden nose ring, cocky smirk, bright eyes, "+F+"shiny red and white football helmet with face mask, red jersey, white shoulder pads"),('v','an',"old bull, minotaur, (grey fur on muzzle:1.2), greying brown fur, one broken horn, chipped horns, scars on snout, golden nose ring, nose steam, tired heavy eyes, "+F+"scratched dented red and white football helmet with face mask, worn red jersey, dented white shoulder pads")]),
]
pl=np.zeros((1024,4096,3),np.uint8)
for i,p in enumerate(P):
    a=cv2.resize(cv2.imread(W+p[1]+'.jpg'),(1024,1024),interpolation=cv2.INTER_LANCZOS4);pl[:,i*1024:i*1024+1024]=cv2.medianBlur(cv2.bilateralFilter(a,9,40,7),5)
cv2.imwrite('comfy/da/depart/wb_dep_age1.jpg',pl,[1,95])
D=[('a',.5),('b',.6),('c',.7)]
L=[];S=[]
for i,(n,_,fo,ag) in enumerate(P):
    for a,k,t in ag:
        for v,d in D:L.append((n+'_'+a+v,290100+i*10,k,t,fo));S.append((i,d))
lot(L,'age1');g=json.load(open('comfy/age1.json'))
g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_age1.jpg"}}
for i in range(4):
    g['90%d7'%i]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":1024,"height":1024,"x":i*1024,"y":0}}
    g['90%d6'%i]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%i,0],"vae":["1",2]}}
for j,(i,d) in enumerate(S):
    k=g[str(10*(j+1))+'2']["inputs"];k["latent_image"]=['90%d6'%i,0];k["denoise"]=d
for x in g.values():
    if x["class_type"]=="CLIPTextEncode":x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view, ","")
json.dump(g,open('comfy/age1.json','w'))
