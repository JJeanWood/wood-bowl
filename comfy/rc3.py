# Recrutables, lots 3 et 4 (joueurs ; les _j et _fj vraiment jeunes) : chaque créature repart de son portrait d'origine (planche unique découpée par ImageCrop)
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
(18,'f',"short black bob hair, green eyes, mouthguard, confident, "+F+"black football helmet with green stripe and face mask, black jersey",'mint green'),
(40,'h',"brown dreadlocks, black eyepatch, stubble, stern, "+F+"dark teal football helmet with brown stripe and face mask, dark teal jersey",'mauve'),
(56,'oj',"orc girl, colored skin, green skin, two grey braids, small tusks, pointed ears, green eyes, "+F+"golden yellow football helmet with face mask, yellow jersey, smirk",'sky blue'),
(57,'oj',"orc girl, colored skin, green skin, pink mohawk, war paint stripes on cheeks, tusks, pointed ears, war cry, open mouth, "+F+"black and yellow football helmet with face mask, black shoulder pads, yellow jersey",'sky blue'),
(102,'fj',"elf, long pointed ears, auburn hair in messy bun, brown eyes, serious stare, no helmet on head, holding a white football helmet, "+F+"white and black jersey",'dark grey'),
(110,'f',"elf, long pointed ears, long curly brown hair, green eyes, bright smile, "+F+"blue football helmet with teal stripe and face mask, blue jersey",'red'),
(112,'f',"elf, long pointed ears, two long grey braids, golden tan skin, neck tattoo, calm, "+F+"dark orange football helmet with yellow stripe and face mask, orange jersey",'pink'),
(146,'fj',"dark elf, colored skin, grey skin, long white ponytail, red eyes, black lips, long pointed ears, cold smirk, "+F+"purple football helmet with silver stripe and face mask, purple jersey",'hot pink'),
(152,'f',"dark elf, colored skin, blue grey skin, messy dark blue hair, red eyes, nose ring, long pointed ears, wicked smirk, no helmet, "+F+"dark blue shoulder pads, brown jersey",'mustard yellow'),
(161,'hj',"young dark elf, 19 years old, colored skin, blue grey skin, red mohawk and red hair, red eyes, long pointed ears, cocky smirk, "+F+"light blue football helmet with black stripe and face mask, light blue jersey",'dark grey'),
(176,'h',"dark elf, colored skin, blue grey skin, black slicked back hair, red eyes, long pointed ears, neck tattoo, charming smirk, no helmet on head, holding a dark blue football helmet, "+F+"dark blue jersey",'teal'),
(191,'fj',"dwarf, stocky, round wide face, big round nose with bandage, freckles, thick eyebrows, two black braids, thick neck, grumpy, "+F+"dark blue football helmet with orange stripe and face mask, dark blue jersey with orange trim",'yellow'),
(258,'gm',"goblin, green skin, very long hooked nose, huge pointed ears, black braids, crooked teeth, mean grin, wrinkles, "+F+"golden football helmet with blue stripe and face mask, yellow jersey",'mint green'),
(265,'gm',"goblin, green skin, very long hooked nose, huge pointed ears, black braids, gloomy frown, wrinkles, "+F+"golden football helmet with teal stripe and face mask, yellow jersey",'pink'),
]
W=Image.new('RGB',(7*480,960))
for i,p in enumerate(P): W.paste(Image.open('/tmp/orig/%d.jpg'%p[0]).convert('RGB').resize((480,480)),(i%7*480,i//7*480))
W.save('comfy/da/depart/wb_dep_rh.jpg',quality=95)
D=[('a',.45),('b',.52),('c',.6)]
for q,(nom,S) in enumerate((('rc3',P[:7]),('rc4',P[7:]))):
    lot([('%d%s'%(n,v),72000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rh.jpg"}}
    for j,p in enumerate(S):
        g['90%d8'%j]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":480,"height":480,"x":j*480,"y":q*480}}
        g['90%d7'%j]={"class_type":"ImageScale","inputs":{"image":['90%d8'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
        g['90%d6'%j]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%j,0],"vae":["1",2]}}
        for v,d in D:
            k=g[str(10*(i+1))+'2']["inputs"];k["latent_image"]=['90%d6'%j,0];k["denoise"]=d;i+=1
    for x in g.values():
        if x["class_type"]=="CLIPTextEncode": x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view","front view")
    json.dump(g,open('comfy/%s.json'%nom,'w'))
