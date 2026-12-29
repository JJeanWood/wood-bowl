# 29/12 : 2e tour, 296 plus vert (casque à sa taille, pas de champignon) ; 377 = le même ogre, serré, sans gourdin (départ repeint)
import sys,json;sys.path.insert(0,'comfy')
import retro_base as r
from PIL import Image,ImageDraw
a=Image.open('/mnt/user-data/uploads/output/wb_rs5_ogre3a_00001_.png').convert('RGB');d=ImageDraw.Draw(a)
Y=(250,206,62);P=(146,80,156);K=(16,14,16);S=(168,172,186)
d.polygon([(676,284),(700,262),(1024,140),(1024,330),(860,330),(800,296),(745,318),(704,346),(684,330)],fill=Y)
d.polygon([(228,396),(330,352),(432,340),(440,372),(452,442),(410,462),(330,500),(230,560)],fill=P)
d.line([(262,470),(300,410),(352,378),(432,366)],fill=K,width=30);d.line([(262,466),(300,404),(352,372),(430,360)],fill=S,width=20)
d.polygon([(120,370),(300,372),(262,470),(240,600),(120,600)],fill=P)
d.rectangle((330,215,398,300),fill=Y)
c=a.crop((292,44,852,604)).resize((1024,1024),Image.LANCZOS);c.save('comfy/age/wb_dep_og.jpg',quality=95);c.save('/tmp/pl/dep_og.jpg')
NX=r.N0+"mushroom, hat, weapon, club, wooden stick, holding, hands, full body, tiny head, human, 1girl, female, eyelashes, long hair, black splatter, ink splash, backpack, straps, shirtless, bare chest, naked, "+r.N1
r.G['gr']=("masterpiece, best quality, solo, male focus, (anthro fat toad:1.3), amphibian, non-human, (dark green skin:1.4), warts, massive bulky body, enormous wide shoulders, ",NX+"(blue skin:1.4), teal skin, camouflage")
r.G['og']=("masterpiece, best quality, solo, 1boy, male focus, bara, (fat ogre:1.3), monster, (lime green skin:1.2), massive bulky body, enormous wide shoulders, ",NX)
T=("huge wide toad head, bulging golden eyes, wide grumpy mouth turned down with two small fangs, big pale yellow throat, yellow american football helmet with steel face guard, huge yellow football shoulder pads, yellow football jersey, mean glare")
O=("bald head with dark red topknot, one small horn, pointed ear, huge heavy lower jaw, fangs, double chin, loud laughing open mouth, mean eyes, thick eyebrows, orange leather and iron football shoulder pad, purple football jersey with white collar and laces")
r.lot([('296n%d'%i,29620+i*7,'gr',T,'bright red') for i in range(8)],'rpB');g=json.load(open('comfy/rpB.json'))
E=g['101']['class_type']
g['og0']={"class_type":"LoadImage","inputs":{"image":"wb_dep_og.jpg"}};g['ogL']={"class_type":"VAEEncode","inputs":{"pixels":["og0",0],"vae":["1",2]}}
g['ogp']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":r.G['og'][0]+O+r.ST%'emerald green'+", yellow comic burst"}};g['ogn']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":r.G['og'][1]}}
for i,f in enumerate((.42,.5,.55,.6,.66,.72)):
    b='og%d_'%i
    g[b+'k']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":["ogp",0],"negative":["ogn",0],"latent_image":["ogL",0],"seed":29700+i,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":f}}
    g[b+'d']={"class_type":"VAEDecode","inputs":{"samples":[b+'k',0],"vae":["1",2]}};g[b+'s']={"class_type":"SaveImage","inputs":{"images":[b+'d',0],"filename_prefix":"wb_rpB_377n%d"%i}}
json.dump(g,open('comfy/rpB.json','w'))
