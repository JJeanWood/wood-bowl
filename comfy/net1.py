# Essai « plus propre » : a = image de départ lissée (denoise .68), b = lissée (.78), c = de zéro (la recette du début)
exec(open('comfy/retro_base.py').read())
X="1girl, bishounen, slim, thin, small, cute, child, weapon, choker, kemonomimi, halo, "
G['an']=("masterpiece, best quality, solo, no humans, animal head, huge massive body, ",N0+X+"human face, human skin, bangs, "+N1)
G['ar']=("masterpiece, best quality, solo, monster, huge massive body, ",N0+X+"smooth skin, pale skin, orange skin, "+N1)
G['ho']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, giant, huge massive body, ",N0+X+N1)
G['go']=("masterpiece, best quality, solo, monster, rough ugly face, ",N0+"1girl, pretty, beautiful, cute, bishoujo, child, long eyelashes, lipstick, makeup, small nose, "+N1)
F="fantasy american football player, very wide shoulders, thick neck, bulky, "
P=[
(18,'f',"short black bob hair, green eyes, mouthguard, confident, "+F+"black football helmet with green stripe and face mask, black jersey",'mint green'),
(161,'hj',"young dark elf, 19 years old, colored skin, blue grey skin, red mohawk and red hair, red eyes, long pointed ears, cocky smirk, "+F+"light blue football helmet with black stripe and face mask, light blue jersey",'dark grey'),
(33,'h',"bandage on nose, stubble, stern stare, "+F+"hot pink football helmet with orange stripe and face mask, pink jersey with orange trim",'cream'),
]
F="fantasy american football player, very wide shoulders, thick neck, bulky, "
P+=[
(308,'an',"brown bear, bear head, bear ears, thick fur, big black nose, teeth, "+F+"brown football helmet with face mask, leather shoulder pads, green jersey, stern",'orange'),
]
D=[('a',.68),('b',.78),('c',1)]
lot([('%d%s'%(n,v),80000+n*10+i,k,t,f) for n,k,t,f in P for i,(v,_) in enumerate(D)],'net1')
g=json.load(open('comfy/net1.json'));i=0
g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_net.jpg"}}
for j,p in enumerate(P):
    g['90%d8'%j]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":480,"height":480,"x":j*480,"y":0}}
    g['90%d7'%j]={"class_type":"ImageScale","inputs":{"image":['90%d8'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
    g['90%d6'%j]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%j,0],"vae":["1",2]}}
    for v,d in D:
        k=g[str(10*(i+1))+'2']["inputs"];i+=1
        if d<1: k["latent_image"]=['90%d6'%j,0];k["denoise"]=d
json.dump(g,open('comfy/net1.json','w'))
