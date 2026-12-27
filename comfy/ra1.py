# Essai : les six légendes des copains (portraits actuels) redessinées par illustDipity à partir de leur image
exec(open('comfy/retro_base.py').read())
G['m']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, masculine, ",N0+"1girl, female, woman, feminine, androgynous, bishounen, child, long eyelashes, breasts, makeup, visor cap, choker, halo, "+N1)
G['mh']=("masterpiece, best quality, solo, 1boy, male focus, mature male, masculine, ",N0+"1girl, female, woman, feminine, androgynous, child, long eyelashes, makeup, helmet, full beard, stubble, blue eyes, green eyes, sunglasses, choker, "+N1)
F="fantasy american football player, "
P=[
('jambe','la_jambe','m',"young man, messy brown hair sticking out of helmet, blue eyes, freckles, confident smirk, looking to the side, "+F+"dark red football helmet with yellow stripe and golden face mask, dark red jersey",'yellow'),
('hugo','hugo_delire','mh',"man, thick curly black hair, long sideburns, round glasses, brown eyes, black moustache, small pointed goatee on chin, bare cheeks, thick neck, muscular, charismatic, intense stare, raised eyebrow, "+F+"dark teal spiked shoulder pads, teal jersey with yellow trim",'orange'),
('toytoy','toy_toy','m',"orc, colored skin, green skin, short black hair, big tusks, pointed ears, huge muscular, thick neck, broad shoulders, clenched teeth, furious, "+F+"no helmet, red and black striped jersey, leather straps with bone buckles",'orange'),
('grex','greg_chaos','m',"demon, monster, colored skin, grey cracked skin with glowing lava cracks, glowing orange eyes, mouth full of sharp teeth, huge evil grin, pointed ears, large curved black horns, black spiked iron helmet, "+F+"black spiked shoulder pads, torn purple jersey, purple smoke",'orange'),
('corbak','citybird_orque','m',"orc, colored skin, green skin, black mohawk, shaved sides, short black beard, two small tusks, pointed ears, thick neck, scowl, "+F+"no helmet, black spiked shoulder pads, red jersey with black trim",'cream'),
('vael','v2m_elfenoir','m',"dark elf, colored skin, blue skin, red eyes, long black hair, long pointed ears, cruel grin, "+F+"black football helmet with red stripe and face mask, dark red jersey",'dark navy blue'),
]
D=[('a',.42),('b',.5),('c',.58)]
lot([(n+v,69000+j*10+i,k,t,f) for j,(n,_,k,t,f) in enumerate(P) for i,(v,_) in enumerate(D)],'ra1')
g=json.load(open('comfy/ra1.json'));i=0
for j,(n,im,*_) in enumerate(P):
    g['9%d9'%j]={"class_type":"LoadImage","inputs":{"image":"wb_ami_%s.jpg"%im}}
    g['8%d9'%j]={"class_type":"ImageScale","inputs":{"image":['9%d9'%j,0],"upscale_method":"lanczos","width":1024,"height":1024,"crop":"disabled"}}
    g['7%d9'%j]={"class_type":"VAEEncode","inputs":{"pixels":['8%d9'%j,0],"vae":["1",2]}}
    for v,d in D:
        k=g[str(10*(i+1))+'2']["inputs"];k["latent_image"]=['7%d9'%j,0];k["denoise"]=d;i+=1
for x in g.values():
    if x["class_type"]=="CLIPTextEncode": x["inputs"]["text"]=x["inputs"]["text"].replace("three-quarter view, looking at viewer, ","")
json.dump(g,open('comfy/ra1.json','w'))
