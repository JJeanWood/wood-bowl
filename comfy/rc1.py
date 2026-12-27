# Recrutables, lots 1 et 2 : chaque créature repart de son portrait d'origine (planche unique découpée par ImageCrop)
exec(open('comfy/retro_base.py').read())
from PIL import Image
X="1girl, bishounen, slim, thin, small, cute, child, weapon, choker, kemonomimi, halo, "
G['an']=("masterpiece, best quality, solo, no humans, animal head, huge massive body, ",N0+X+"human face, human skin, bangs, "+N1)
G['ar']=("masterpiece, best quality, solo, monster, huge massive body, ",N0+X+"smooth skin, pale skin, orange skin, "+N1)
G['ho']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, giant, huge massive body, ",N0+X+N1)
G['go']=("masterpiece, best quality, solo, monster, rough ugly face, ",N0+"1girl, pretty, beautiful, cute, bishoujo, child, long eyelashes, lipstick, makeup, small nose, "+N1)
F="fantasy american football player, very wide shoulders, thick neck, bulky, "
P=[
(292,'ar',"ent, old man face carved in brown wood, wooden skin with wood grain lines, cracked bark, closed mouth, glowing green eyes, thick green moss beard, twigs and leaves, "+F+"wooden football helmet with red stripe and face mask, wooden shoulder pads with vines, red jersey, stern",'blue'),
(294,'an',"stag, deer head, long wide muzzle, brown fur, small dark brown eyes, huge antlers, bull neck, thick white throat fur, "+F+"dark blue football helmet on top of head, engraved silver shoulder pads, white and blue jersey, stern",'blue'),
(297,'ar',"gargoyle, dark grey stone skin, glowing purple eyes, pointed ears, sharp fangs, evil grin, bat wings behind, "+F+"black spiked football helmet with horns and face mask, black spiked shoulder pads, purple jersey",'purple'),
(299,'ho',"wild messy brown hair, big brown beard, big toothy grin, wrinkles, jolly, "+F+"dark blue football helmet, wooden barrel shoulder pads with ropes, blue jersey",'light blue'),
(301,'ar',"stone golem, face made of grey rock, cracks, glowing orange eyes, square jaw, "+F+"grey stone football helmet with runes and face mask, grey stone shoulder pads, brown jersey, stern",'teal'),
(302,'ar',"stone golem, face made of cracked grey rock, glowing orange eyes, glowing orange runes on forehead, square jaw, "+F+"dark grey stone football helmet with orange runes and face mask, stone shoulder pads, dark blue jersey, stern",'yellow'),
(304,'an',"bull, minotaur, black brown fur, big horns, golden nose ring, nose steam, "+F+"black football helmet with gold stripe, black shoulder pads, black jersey with gold trim, furious",'grey'),
(305,'ho',"ogre, colored skin, pinkish grey skin, bald, pig nose, pointed ears, big lower jaw with small tusks, wrinkles, fat, "+F+"tiny brown football helmet on top of head, red shoulder pads, red jersey, grumpy",'yellow'),
(307,'an',"brown bear, bear head, bear ears, thick fur, big black nose, sleepy eyes, "+F+"brown football helmet, brown leather shoulder pads, brown jersey, calm",'cream'),
(308,'an',"brown bear, bear head, bear ears, thick fur, big black nose, teeth, "+F+"brown football helmet with face mask, leather shoulder pads, green jersey, stern",'orange'),
(309,'an',"wild boar, boar head, dark brown fur, big pink snout, large curved tusks, open mouth, pointed ears, "+F+"dark green football helmet with face mask, spiked green shoulder pads, green jersey, furious",'orange'),
(310,'an',"wild boar, boar head, dark brown fur, big pink snout, large curved tusks, open mouth, pointed ears, "+F+"black football helmet with face mask, spiked black shoulder pads, brown jersey, furious",'light blue'),
(312,'ho',"troll, colored skin, grey green skin, big nose, pointed hairy ears, green beard, crooked teeth, scars, crossed arms, "+F+"small dark football helmet, patched red jersey, grimace",'cream'),
(243,'go',"goblin hag, bright green skin, huge pointed ears, very long hooked yellowish nose, long white hair, sharp chin, wicked grin, old, fantasy american football player, golden football helmet with red stripe, yellow jersey",'mustard yellow'),
]
W=Image.new('RGB',(7*480,960))
for i,p in enumerate(P): W.paste(Image.open('/tmp/orig/%d.jpg'%p[0]).convert('RGB').resize((480,480)),(i%7*480,i//7*480))
W.save('comfy/da/depart/wb_dep_rc.jpg',quality=95)
D=[('a',.42),('b',.49),('c',.56)]
for q,(nom,S) in enumerate((('rc1',P[:7]),('rc2',P[7:]))):
    lot([('%d%s'%(n,v),70000+n*10+i,k,t,f) for n,k,t,f in S for i,(v,_) in enumerate(D)],nom)
    g=json.load(open('comfy/%s.json'%nom));i=0
    g['9009']={"class_type":"LoadImage","inputs":{"image":"wb_dep_rc.jpg"}}
    for j,p in enumerate(S):
        g['90%d8'%j]={"class_type":"ImageCrop","inputs":{"image":['9009',0],"width":480,"height":480,"x":j*480,"y":q*480}}
        g['90%d7'%j]={"class_type":"ImageScale","inputs":{"image":['90%d8'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
        g['90%d6'%j]={"class_type":"VAEEncode","inputs":{"pixels":['90%d7'%j,0],"vae":["1",2]}}
        for v,d in D:
            k=g[str(10*(i+1))+'2']["inputs"];k["latent_image"]=['90%d6'%j,0];k["denoise"]=d;i+=1
    for x in g.values():
        if x["class_type"]=="CLIPTextEncode": x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view","front view")
    json.dump(g,open('comfy/%s.json'%nom,'w'))
