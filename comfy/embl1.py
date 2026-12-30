# 30/12, 16h04 (Juju : « Ok ») : essais d'emblèmes des plans dans la recette des cartes (illustDipity, de zéro). o = l'objet, p = le personnage qui incarne le plan
import json
ST=", simple bold emblem, centered composition, 1980s vintage sports illustration, retro comic art, very bold thick black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, plain flat %s background"
N="lowres, blurry, watermark, text, letters, numbers, logo, signature, border, frame, card, photo, 3d, realistic, smooth, glossy, gradient, detailed background, multiple views, tiny, far away, ink stains, splatter, nsfw, "
NO=N+"1boy, 1girl, person, human, face, hands, "
NP=N+"1girl, female, feminine, child, chibi, bad anatomy, extra limbs, full body, small head, "
O="masterpiece, best quality, no humans, still life, single object, close-up, "
P="masterpiece, best quality, solo, male focus, close-up portrait, huge head filling the frame, face focus, "
S={
'equilibre':('teal',O+"antique golden balance scales with two pans, one brown american football in each pan, perfectly level",P+"1boy, mature human, calm face, moustache, football helmet with metal face guard, balancing an american football on the tip of one finger, colored skin, teal jersey"),
'sol':('grass green',O+"brown american football rolling on green grass, clods of dirt flying, speed lines, low angle",P+"minotaur, bull head, horns, nose ring, charging head down, steam from nostrils, green football helmet, green shoulder pads, dirt flying, no humans"),
'contre':('royal blue',O+"steel bear trap with sharp teeth snapping shut on a brown american football, impact lines",P+"1boy, human, sly smirk, one eyebrow raised, looking back over shoulder, blue football helmet, speed lines, lightning, blue shoulder pads, colored skin"),
'pressing':('bright red',O+"big iron spiked mace ball smashing down, impact burst, cracks, speed lines",P+"orc, green skin, colored skin, tusks, roaring, open mouth, angry eyes, red football helmet with metal face guard, red spiked shoulder pads, lunging toward viewer"),
'aerien':('golden yellow',O+"brown american football with two big white feathered wings, flying upward, motion lines",P+"elf, long pointed ears, blond hair, eyes looking up, arm raised throwing an american football, yellow football helmet, yellow shoulder pads, colored skin, 1boy"),
'mur':('steel blue',O+"massive stone brick wall with iron bands, thick, sturdy, a brown american football bouncing off it, impact star",P+"golem, stone face, cracked rock skin, stern frown, tiny glowing eyes, steel football helmet, massive stone shoulders, no humans, monster"),
}
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"2o":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NO}},"2p":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NP}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}},
"G0":{"class_type":"EmptyImage","inputs":{"width":6*384,"height":6*384,"batch_size":1,"color":0}}}
i=0
for l,(k,(f,o,p)) in enumerate(S.items()):
    for c,(ty,t) in enumerate([('o',o)]*3+[('p',p)]*3):
        i+=1;b='i%d'%i
        g[b+'a']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t+ST%f}}
        g[b+'b']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'a',0],"negative":["2"+ty,0],"latent_image":["3",0],"seed":930000+i*13,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
        g[b+'c']={"class_type":"VAEDecode","inputs":{"samples":[b+'b',0],"vae":["1",2]}}
        g[b+'d']={"class_type":"SaveImage","inputs":{"images":[b+'c',0],"filename_prefix":"wb_embl1_%s_%s%d"%(k,ty,c%3+1)}}
        g[b+'e']={"class_type":"ImageScale","inputs":{"image":[b+'c',0],"upscale_method":"area","width":384,"height":384,"crop":"disabled"}}
        g['G%d'%i]={"class_type":"ImageCompositeMasked","inputs":{"destination":['G%d'%(i-1),0],"source":[b+'e',0],"x":c*384,"y":l*384,"resize_source":False}}
g['GS']={"class_type":"SaveImage","inputs":{"images":['G%d'%i,0],"filename_prefix":"wb_embl1_planche"}}
json.dump(g,open('comfy/embl1.json','w'));print(i)
