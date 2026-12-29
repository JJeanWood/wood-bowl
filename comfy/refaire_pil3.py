# 29/12 : 296 et 377 retenus (n4 sans lettres, n2) -> versions jeune et vétéran, même tête en départ
import sys,json;sys.path.insert(0,'comfy')
import retro_base as r
from PIL import Image,ImageDraw
U='/mnt/user-data/uploads/output/wb_rpB_%s_00001_.png'
c=Image.open(U%'296n4').convert('RGB');b=c.resize((4096,4096),Image.LANCZOS);d=ImageDraw.Draw(b)
def q(P):return[(1600+x,480+y) for x,y in P]
d.polygon(q([(186,166),(240,146),(330,136),(700,136),(800,146),(845,184),(845,300),(800,338),(520,318),(222,342),(180,296)]),fill=(160,162,170))
d.polygon(q([(200,176),(330,150),(700,150),(826,180),(826,204),(700,178),(330,178),(200,204)]),fill=(206,208,214))
for x in(250,780):d.ellipse(q([(x-26,222),(x+26,274)]),fill=(96,98,108),outline=(14,12,14),width=9)
A=b.resize((1024,1024),Image.LANCZOS);A.save('comfy/age/wb_dep_c296.jpg',quality=95)
B=Image.open(U%'377n2').convert('RGB');B.save('comfy/age/wb_dep_c377.jpg',quality=95)
N=r.N0+"mushroom, hat, weapon, club, holding, hands, full body, tiny head, human, 1girl, female, eyelashes, long hair, beard, black splatter, ink splash, text on helmet, logo, "+r.N1
P={'296':("masterpiece, best quality, solo, male focus, (anthro fat toad:1.3), amphibian, non-human, (green skin:1.3), massive bulky body, enormous wide shoulders, ","huge wide toad head, bulging golden eyes, wide mouth with two small fangs, yellow american football helmet with steel face guard, huge yellow football shoulder pads, yellow football jersey",'bright red',"(blue skin:1.4), "),
'377':("masterpiece, best quality, solo, 1boy, male focus, bara, (fat ogre:1.3), monster, (lime green skin:1.2), massive bulky body, enormous wide shoulders, ","bald head with topknot, one small horn, pointed ear, heavy jaw, fangs, laughing open mouth, orange leather and iron football shoulder pad, purple football jersey with white collar and laces",'emerald green',"")}
G={'j':("(young:1.3), youthful smooth face, clean smooth skin, bright eyes, eager cocky expression, brand new shiny equipment, ","wrinkles, old, scar, grey hair, warts, "),
'v':("(old veteran:1.35), elderly, (deep wrinkles:1.3), saggy eye bags, scar across the face, grey hair, white eyebrows, tired mean eyes, worn scratched dented equipment, ","young, smooth skin, cute, ")}
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}}}
for k,(a,t,f,n) in P.items():
    g['i'+k]={"class_type":"LoadImage","inputs":{"image":"wb_dep_c%s.jpg"%k}};g['l'+k]={"class_type":"VAEEncode","inputs":{"pixels":["i"+k,0],"vae":["1",2]}}
    for s,(x,y) in G.items():
        z=k+s
        g['p'+z]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":a+x+t+r.ST%f}};g['n'+z]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":N+n+y}}
        for i,dn in enumerate((.5,.58,.66,.62)):
            o=z+str(i)
            g['k'+o]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":["p"+z,0],"negative":["n"+z,0],"latent_image":["l"+k,0],"seed":29800+i*13+ord(s),"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":dn}}
            g['d'+o]={"class_type":"VAEDecode","inputs":{"samples":['k'+o,0],"vae":["1",2]}};g['s'+o]={"class_type":"SaveImage","inputs":{"images":['d'+o,0],"filename_prefix":"wb_rpC_"+o}}
json.dump(g,open('comfy/rpC.json','w'))
