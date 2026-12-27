# Recrutables, lot 5 (humains ; les _j et _fj vraiment jeunes) : chaque créature repart de son portrait d'origine (planche unique découpée par ImageCrop)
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
(9,'fj',"curly brown hair, green eyes, dental braces, big smile, "+F+"brown football helmet with green stripe and face mask, brown jersey",'cream'),
(10,'fj',"dark skin, short dark blue hair, brown eyes, confident smile, "+F+"plum football helmet with teal stripe and face mask, plum jersey",'dark grey'),
(23,'fv',"old woman, 60 years old, messy grey hair, wrinkles, bandage on nose, stern stare, no helmet on head, holding a blue football helmet, "+F+"blue jersey",'teal'),
(28,'hj',"young man, 19 years old, tan skin, long dark dreadlocks, serious, "+F+"dark green football helmet with orange stripe and face mask, green jersey",'red'),
(29,'hj',"young man, 19 years old, messy brown hair, scratches on cheek, charming half smile, no helmet on head, holding a red and green football helmet, "+F+"red jersey",'teal'),
(30,'hj',"young man, 19 years old, brown hair, shouting, open mouth, "+F+"dark teal football helmet with purple stripe and face mask, teal jersey",'pink'),
(33,'h',"bandage on nose, stubble, stern stare, "+F+"hot pink football helmet with orange stripe and face mask, pink jersey with orange trim",'cream'),
(34,'h',"bald, big grey horseshoe moustache, black eye paint, wrinkles, veteran, grim, "+F+"dark green football helmet with grey stripe and face mask, green jersey",'mustard yellow'),
(41,'h',"slicked back dark hair, short beard, mouthguard, wrinkles on forehead, smug, no helmet on head, holding an orange and blue football helmet, "+F+"brown jersey",'mustard yellow'),
(55,'oj',"orc girl, colored skin, green skin, short spiky dark blue hair, small tusks, pointed ears, nasty smirk, no helmet on head, holding a black football helmet, "+F+"black jersey",'mint green'),
]
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
W=Image.new('RGB',(5*480,960))
for i,p in enumerate(P): W.paste(Image.open('/tmp/orig/%d.jpg'%p[0]).convert('RGB').resize((480,480)),(i%5*480,i//5*480))
W.save('comfy/da/depart/wb_dep_r5.jpg',quality=95)
D=[('a',.45),('b',.52),('c',.6)]
for q,(nom,S) in enumerate((('rc5',P[:5]),('rc5b',P[5:]))):
    lot([('%d%s'%(n,v),74000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_r5.jpg"}}
    for j,p in enumerate(S):
        g['90%d8'%j]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":480,"height":480,"x":j*480,"y":q*480}}
        g['90%d7'%j]={"class_type":"ImageScale","inputs":{"image":['90%d8'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
        g['90%d6'%j]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%j,0],"vae":["1",2]}}
        for v,d in D:
            k=g[str(10*(i+1))+'2']["inputs"];k["latent_image"]=['90%d6'%j,0];k["denoise"]=d;i+=1
    for x in g.values():
        if x["class_type"]=="CLIPTextEncode": x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view","front view")
    json.dump(g,open('comfy/%s.json'%nom,'w'))
