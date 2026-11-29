import json,random,os
random.seed(2911)
STYLE="Full bleed comic book illustration in the style of 1980s trading card art, no border, no frame, no margin, bold black ink, thick outlines, flat colors, halftone dot shading. "
NEG="border, frame, white margin, card edge, photo, realistic, 3d render, blurry, gradient, text, letters, words, watermark, signature, logo, multiple characters, full body, chibi"
RACE={
 'humain':{'m':"a human man",'f':"a human woman",'peau':["fair skin","tanned skin","dark brown skin","olive skin","freckled pale skin","black skin"]},
 'orque':{'m':"a muscular orc man with green skin and small tusks",'f':"a muscular orc woman with green skin and small tusks",'peau':["olive green skin","dark green skin","grey-green skin","pale green skin","moss green skin"]},
 'nain':{'m':"a stocky dwarf man with a long thick braided beard",'f':"a stocky dwarf woman, broad shoulders, strong jaw, thick braided hair",'peau':["ruddy skin","fair skin","tanned skin","weathered skin","dark brown skin"]},
 'elfe':{'m':"a slender elf man with long pointed ears and fine features",'f':"a slender elf woman with long pointed ears and fine features",'peau':["pale skin","golden skin","fair skin","light brown skin"]},
 'elfenoir':{'m':"a dark elf man with ash-grey skin, long pointed ears and red eyes",'f':"a dark elf woman with ash-grey skin, long pointed ears and red eyes",'peau':["ash grey skin","dark slate skin","blue-grey skin","charcoal skin"]},
 'gobelin':{'m':"a skinny goblin man with green skin, huge pointed ears and a long nose",'f':"a skinny goblin woman with green skin, huge pointed ears and a long nose",'peau':["yellow-green skin","olive skin","lime green skin","grey-green skin"]},
}
AGE={'s':"",'j':"very young rookie, barely adult, eager, ",'v':"old veteran in his sixties, grey hair, deep wrinkles, scars, "}
AGEF={'s':"",'j':"very young rookie, barely adult, eager, ",'v':"old veteran in her sixties, grey hair, wrinkles, scars, "}
CHEV_M=["short black hair","shaved head","red mohawk","long blond hair","curly brown hair","white ponytail","spiky orange hair","bald with tattoos","long black braids","messy auburn hair","topknot","dreadlocks"]
CHEV_F=["long red braid","short black bob","blonde ponytail","silver braids","curly brown hair","shaved sides with a crest","twin black braids","wild orange hair","long white hair","short spiky blue hair","dark curls","auburn bun"]
EXPR=["confident grin","fierce shout","cold stare","cocky smirk","determined frown","wild laugh","sly wink","calm focus","angry snarl","proud smile"]
DETAIL=["scar across the cheek","black eye paint","bandaged nose","missing tooth","nose ring","war paint stripes","earrings","bruised eye","tattoo on the neck","chipped helmet","mouthguard","eye patch"]
COUL=["red","royal blue","teal","orange","purple","black","white","green","gold","maroon","navy","pink","brown","sky blue"]
FOND=["mustard yellow","teal","orange","pale pink","sky blue","mint green","cream","bright red","lavender","dark grey","coral","ochre"]
def prompt(race,sexe,age):
    R=RACE[race];g='f' if sexe=='f' else 'm'
    a=(AGEF if g=='f' else AGE)[age]
    chev=random.choice(CHEV_F if g=='f' else CHEV_M)
    if race=='nain' and g=='m':chev=random.choice(["red","black","brown","blond","grey","white"])+" beard and hair"
    if age=='v':chev=random.choice(["grey","white","silver"])+" "+chev.split()[-1] if race!='nain' else chev
    c1,c2=random.sample(COUL,2)
    hl="helmet" if random.random()<.75 else "helmet held under the arm"
    return STYLE+"Bust portrait of "+a+R[g]+", "+random.choice(R['peau'])+", "+chev+", "+random.choice(DETAIL)+", "+random.choice(EXPR)+", american football player wearing a "+c1+" and "+c2+" football "+hl+" and shoulder pads, "+c1+" jersey, plain "+random.choice(FOND)+" background with halftone dots. Square format, centered, looking at viewer."
def graphe(pos,seed,prefix):
    return {"1":{"class_type":"UnetLoaderGGUF","inputs":{"unet_name":"qwen-image-2512-Q4_K_M.gguf"}},
     "2":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_2.5_vl_7b_fp8_scaled.safetensors","type":"qwen_image","device":"default"}},
     "3":{"class_type":"VAELoader","inputs":{"vae_name":"qwen_image_vae.safetensors"}},
     "4":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["1",0],"lora_name":"Qwen-Image-2512-Lightning-4steps-V1.0-fp32.safetensors","strength_model":1.0}},
     "5":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["4",0],"shift":3.1}},
     "6":{"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":pos}},
     "7":{"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":NEG}},
     "8":{"class_type":"EmptySD3LatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}},
     "9":{"class_type":"KSampler","inputs":{"model":["5",0],"positive":["6",0],"negative":["7",0],"latent_image":["8",0],"seed":seed,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}},
     "10":{"class_type":"VAEDecode","inputs":{"samples":["9",0],"vae":["3",0]}},
     "11":{"class_type":"SaveImage","inputs":{"images":["10",0],"filename_prefix":prefix}}}
# combien en ajouter : femmes (std, jeune, vétéran) puis hommes
F={'orque':(9,2,2),'humain':(9,2,1),'nain':(11,1,3),'elfe':(9,2,1),'elfenoir':(9,2,1),'gobelin':(9,1,1)}
H={'orque':(4,1,0),'humain':(6,3,1),'nain':(4,1,1),'elfe':(8,2,1),'elfenoir':(4,5,4),'gobelin':(5,1,4)}
liste=[];k=0
# on alterne les peuples pour que chaque peuple progresse en même temps si on arrête en route
taches=[]
for sexe,T in (('f',F),('m',H)):
    for race,(s,j,v) in T.items():
        for age,n in (('s',s),('j',j),('v',v)):
            for i in range(n):taches.append((i,race,sexe,age))
taches.sort(key=lambda t:(t[0],t[2]!='f'))
for i,race,sexe,age in taches:
    k+=1;nom='wb_%s_%s%s_%02d'%(race,'f' if sexe=='f' else '',age,i)
    json.dump(graphe(prompt(race,sexe,age),77000+k*31,nom),open('/mnt/user-data/outputs/portraits/%s.json'%nom,'w'),ensure_ascii=False)
    liste.append(nom)
open('/tmp/labo/portraits_liste.txt','w').write('\n'.join(liste))
print(k,liste[:8])
print(json.load(open('/mnt/user-data/outputs/portraits/%s.json'%liste[0]))['6']['inputs']['text'])
