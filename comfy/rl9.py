# Les piliers costauds : on repart du portrait d'origine (Juju : « j'aime bien ceux qui étaient déjà là »), redessiné par illustDipity
exec(open('comfy/retro_base.py').read())
X="1girl, open mouth, teeth, orange skin, eyelashes, green eyes, bishounen, slim, thin, small, cute, child, weapon, sword, choker, kemonomimi, halo, "
G['an']=("masterpiece, best quality, solo, no humans, animal head, huge massive body, ",N0+X+"human face, human skin, hair, bangs, "+N1)
G['ar']=("masterpiece, best quality, solo, monster, huge massive body, ",N0+X+"human skin, smooth skin, pale skin, "+N1)
F="fantasy american football player, very wide shoulders, thick neck, muscular, bulky, "
P=[
(291,'ar',"ent, living tree monster, old man face carved in brown wood, wooden skin with wood grain lines, cracked bark, closed mouth, small glowing green eyes, thick green moss beard, twigs and leaves growing from helmet, "+F+"mossy football helmet with green stripe and face mask, wooden shoulder pads with vines, brown jersey with green trim, stern",'mustard yellow'),
(293,'an',"stag, deer head, long wide muzzle, brown fur, small dark brown eyes, huge antlers, bull neck, deer ears, thick white throat fur, "+F+"green football helmet on top of head, engraved iron shoulder pads, white and green jersey, stern",'dark green'),
#(296,'an',"giant toad, bullfrog, very wide mouth turned down, bulging golden eyes, warts, olive green skin, huge pale throat, obese, enormous, "+F+"tiny yellow football helmet on top of head, yellow jersey stretched over big belly, grumpy",'dark red'),
]
D=[('a',.42),('b',.48),('c',.53),('d',.6)]
lot([('%d%s'%(n,v),68000+n*10+i,k,t,f) for n,k,t,f in P for i,(v,_) in enumerate(D)],'rl9')
g=json.load(open('comfy/rl9.json'));i=0
for n,*_ in P:
    g['9%d'%n]={"class_type":"LoadImage","inputs":{"image":{291:"wb_dep_291.jpg",293:"wb_dep_293l.jpg"}[n]}}
    g['8%d'%n]={"class_type":"ImageScale","inputs":{"image":['9%d'%n,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
    g['7%d'%n]={"class_type":"VAEEncode","inputs":{"pixels":['8%d'%n,0],"vae":["1",2]}}
    for v,d in D:
        k=g[str(10*(i+1))+'2']["inputs"];k["latent_image"]=['7%d'%n,0];k["denoise"]=d
        k["positive"] and None
        i+=1
for x in g.values():
    if x["class_type"]=="CLIPTextEncode": x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view","front view")
json.dump(g,open('comfy/rl9.json','w'))
