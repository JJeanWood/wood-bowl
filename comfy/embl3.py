# 30/12, 17h33 (Juju : « on va dire A ») : les 22 variantes, l'objet, fond à la couleur de la famille. s = part de l'emblème actuel agrandi, z = de zéro
import json
from PIL import Image,ImageFilter
import numpy as np
exec(open('comfy/embl2.py').read().split("S=[(")[0].split("c=Image.new")[0]);src=open('comfy/embl2.py').read()
exec('ST='+src.split('\nST=')[1].split('\nP=')[0])
F={'sol':('lime green',(196,206,44)),'contre':('royal blue',(60,70,170)),'pressing':('bright red',(226,56,52)),'aerien':('golden yellow',(250,186,58)),'mur':('steel blue',(62,120,165)),'neutre':('teal',(66,150,146))}
S={ # clé : famille, [(mode, texte)]
'ballet':[('z',"white swan, elegant curved neck, wings spread, animal focus")]*3,
'curee':[('z',"snarling grey wolf head, bared fangs, fierce yellow eyes, animal focus")]*3,
'verrou':[('s',"big iron padlock closed with heavy chains, rivets"),('s2',"big iron padlock closed with heavy chains, rivets"),('z',"big old iron padlock, keyhole, wrapped in heavy chains")],
'septieme':[('s',"wooden beer mug overflowing with foam, splashing"),('s2',"wooden beer mug overflowing with foam, splashing"),('z',"huge wooden beer mug overflowing with white foam, splashing")],
'ombres':[('z',"curved black dagger with purple poison dripping from the blade, diagonal"),('z',"curved black dagger with purple poison dripping from the blade, diagonal"),('z',"black raven head, glowing red eye, dagger in beak, animal focus")],
'nuee':[('z',"round black cartoon bomb with burning fuse, sparks")]*3,
'belier':[('z',"ram head charging forward, huge curled horns, angry eyes, animal focus")]*3,
'commando':[('z',"hawk diving toward viewer, talons forward, open beak, spread wings, speed lines, animal focus"),('z',"hawk diving toward viewer, talons forward, open beak, spread wings, speed lines, animal focus"),('z',"angry giant hornet, stinger, wings, animal focus")],
'academie':[('z',"cute yellow chick hatching from a cracked egg, determined face, eggshell on head, animal focus")]*3,
'lecture':[('z',"owl face, huge round golden eyes, staring at viewer, animal focus"),('z',"owl face, huge round golden eyes, staring at viewer, animal focus"),('s',"single giant eye, golden iris, black pupil, thick eyelids")],
'vieillegarde':[('s',"old golden trophy cup, cracked, dented, worn"),('s2',"old golden trophy cup, cracked, dented, worn"),('z',"very old tortoise, wrinkled neck, scarred shell, wise tired eyes, animal focus")],
'pacte':[('s',"two hands shaking on a gold coin"),('s2',"two hands shaking on a gold coin"),('z',"sly rat with a gold coin between its teeth, evil grin, animal focus")],
'troupeau':[('z',"massive rhinoceros charging toward viewer, big horn, dust clouds, animal focus")]*3,
'chaos':[('s',"red twenty sided dice on fire, flames"),('s2',"red twenty sided dice on fire, flames"),('z',"two big red dice in flames flying in the air")],
'orchestre':[('s',"brown american football with two crossed wooden batons"),('z',"shiny golden trumpet, brass instrument, musical notes"),('z',"shiny golden trumpet, brass instrument, musical notes")],
'cousins':[('s',"two crossed swords"),('s2',"two crossed swords"),('z',"two crossed swords clashing, sparks, one white blade, one black blade")],
'pelote':[('s',"american football wrapped in red yarn, ball of yarn, loose thread"),('z',"orange tabby cat paw playing with a big red ball of yarn, mischievous cat face, animal focus"),('z',"big red ball of yarn with loose thread")],
'feinte':[('z',"sly red fox head, smirk, half closed eyes, looking at viewer, animal focus")]*3,
'capitaine':[('z',"roaring lion head, big mane, fangs, animal focus")]*3,
'banc':[('s',"wooden bench, golden musical notes above"),('s2',"wooden bench, golden musical notes above"),('z',"three fat green frogs sitting side by side on a wooden bench singing loudly, mouths open, animal focus")],
'catapulte':[('s',"wooden siege catapult throwing an american football"),('s2',"wooden siege catapult throwing an american football"),('z',"wooden medieval siege catapult, throwing arm raised")],
'bouclier':[('s',"round wooden viking shield with iron rim and iron boss"),('s2',"round wooden viking shield with iron rim and iron boss"),('z',"round wooden viking shield, iron rim, iron boss in the center, arrows stuck in it")]}
import re
J=open('/home/claude/wood-bowl/moteur.js').read()+open('/home/claude/wood-bowl/jeu-plateau.js').read()
FAM={k:'mur' for k in S};mm=re.search(r'const FAMILLE=\{(.*?)\};',J,re.S)
FV=json.loads(open('/tmp/fam.json').read())
starts=sorted({k for k,L in S.items() if any(m[0]=='s' for m,_ in L)});W=6
D=Image.new('RGB',(W*1024,((len(starts)-1)//W+1)*1024))
for n,k in enumerate(starts):D.paste(depart(k,F[FV[k]][1]),(n%W*1024,n//W*1024))
D.save('comfy/embl3_depart.png');D.resize((D.width//6,D.height//6)).save('/tmp/dep.png')
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"2":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NO+"american helmet, "}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}},"D":{"class_type":"LoadImage","inputs":{"image":"wb_embl3_depart.png"}},"G0":{"class_type":"EmptyImage","inputs":{"width":6*384,"height":11*384,"batch_size":1,"color":0}}}
for n,k in enumerate(starts):
    g['c'+k]={"class_type":"ImageCrop","inputs":{"image":["D",0],"width":1024,"height":1024,"x":n%W*1024,"y":n//W*1024}};g['b'+k]={"class_type":"VAEEncode","inputs":{"pixels":['c'+k,0],"vae":["1",2]}}
i=0
for k,L in S.items():
    for v,(m,t) in enumerate(L):
        b='i%d'%i
        g[b+'a']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":O+t+ST%F[FV[k]][0]}}
        g[b+'b']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'a',0],"negative":["2",0],"latent_image":["3",0] if m=='z' else ['b'+k,0],"seed":953000+i*13,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":{'z':1.0,'s':.6,'s2':.72}[m]}}
        g[b+'c']={"class_type":"VAEDecode","inputs":{"samples":[b+'b',0],"vae":["1",2]}}
        g[b+'d']={"class_type":"SaveImage","inputs":{"images":[b+'c',0],"filename_prefix":"wb_embl3_%s_%d"%(k,v+1)}}
        g[b+'e']={"class_type":"ImageScale","inputs":{"image":[b+'c',0],"upscale_method":"area","width":384,"height":384,"crop":"disabled"}}
        g['G%d'%(i+1)]={"class_type":"ImageCompositeMasked","inputs":{"destination":['G%d'%i,0],"source":[b+'e',0],"x":i%6*384,"y":i//6*384,"resize_source":False}};i+=1
g['GS']={"class_type":"SaveImage","inputs":{"images":['G%d'%i,0],"filename_prefix":"wb_embl3_planche"}}
json.dump(g,open('comfy/embl3.json','w'));print(i,starts)
