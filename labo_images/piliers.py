import json
STYLE="Full bleed comic book illustration in the style of 1980s trading card art, no border, no frame, no margin, bold black ink, thick outlines, flat colors, halftone dot shading, ink splatters. "
FIN=" Low angle shot looking up at him, he looks gigantic and heavy, much bigger and wider than a normal football player, shoulders and body overflowing the square frame, only head and massive shoulders visible. Square format, centered, looking at viewer."
NEG="border, frame, white margin, card edge, photo, realistic, 3d render, blurry, soft shading, gradient, text, letters, words, numbers, watermark, signature, logo, multiple characters, full body, small character, cute, chibi, thin, skinny"
C={
 'ogre':("a colossal monstrous ogre american football player, grey-brown leathery skin, bald lumpy head, tiny piggy eyes, flat wide nose, tiny helmet too small for his enormous head, huge cracked shoulder pads, small dull eyes, underbite with broken tusks, warts, neck as thick as his head, grumpy and stupid expression.",[("dark red","mustard yellow"),("dirty orange","teal")]),
 'sanglier':("a huge wereboar american football player, boar head with long curved tusks, bristly dark fur, wet snout, furious little eyes, open-face football helmet strapped under the jaw, massive spiked shoulder pads, snorting with rage.",[("dark green","orange"),("brown","pale blue")]),
 'troll':("a giant hulking troll american football player, long drooping nose, big pointed ears, mossy grey-green skin with half healed scars, huge long arms, dented football helmet worn crooked, patched shoulder pads, sly toothy grin.",[("dirty blue","pale green"),("rust red","sand beige")]),
 'crapaud':("an enormous giant toad american football player, wide flat head, bulging yellow eyes, huge mouth, warty olive skin, swollen throat, tiny football helmet perched on top of his head, shoulder pads stretched over a round obese body, blank satisfied expression.",[("purple","swamp green"),("yellow","dark red")]),
 'golem':("a massive stone golem american football player, body made of cracked granite blocks, glowing orange eyes in deep sockets, ancient runes carved on the forehead, iron football helmet riveted to the stone, shoulder pads made of forged steel plates, expressionless.",[("bronze","dark teal"),("dark blue","ochre")]),
 'ours':("a gigantic cave bear american football player, thick shaggy brown fur, scarred muzzle, small sleepy eyes, one torn ear, leather football helmet, heavy riveted shoulder pads, drowsy and dangerous.",[("brown and cream","cream with a large pale circle"),("forest green","burnt orange")]),
 'minotaure':("a towering minotaur american football player, bull head with wide horns piercing through the football helmet, brass nose ring, steam from the nostrils, dark brown fur, bulging neck muscles, huge shoulder pads, furious glare.",[("white and red","bright red"),("black and gold","grey")]),
 'geant':("a hill giant american football player, ruddy weathered skin, enormous brutish head with a heavy brow, broken nose, missing teeth, messy hair sticking out of a football helmet far too small, shoulder pads made from wooden barrels and rope, friendly dumb smile.",[("faded blue","sky blue"),("green","pink")]),
 'arbre':("a huge treant american football player, face carved in old oak bark, deep green glowing eyes, beard of moss, small leafy branches growing through the holes of his football helmet, shoulder pads made of thick bark and vines, slow and solemn.",[("brown and leaf green","golden yellow"),("autumn red","dark blue")]),
 'cerf':("a giant ancient stag american football player, massive noble deer head with immense antlers leaving the frame, thick silver fur, broad muscular neck, calm dark eyes, open football helmet shaped around the antlers, heavy ornate shoulder pads with leaf patterns, proud and calm.",[("white and forest green","deep green"),("silver and blue","midnight blue")]),
 'gargouille':("a hulking gargoyle american football player, dark grey stone-like skin, bat ears, short horns, fangs, glowing violet eyes, folded bat wings rising behind the shoulders and leaving the frame, black spiked football helmet, jagged black shoulder pads, cruel smile.",[("black and purple","dark violet"),("black and orange","dark red")]),
}
def graphe(nom,v,seed):
    desc,cols=C[nom];maillot,fond=cols[v]
    neg=NEG+('' if nom=='geant' else ', human face, human skin')
    pos=STYLE+"Bust portrait of "+desc+" "+maillot.capitalize()+" jersey, plain "+fond+" background with halftone dots."+FIN
    return {
     "1":{"class_type":"UnetLoaderGGUF","inputs":{"unet_name":"qwen-image-2512-Q4_K_M.gguf"}},
     "2":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_2.5_vl_7b_fp8_scaled.safetensors","type":"qwen_image","device":"default"}},
     "3":{"class_type":"VAELoader","inputs":{"vae_name":"qwen_image_vae.safetensors"}},
     "4":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["1",0],"lora_name":"Qwen-Image-2512-Lightning-4steps-V1.0-fp32.safetensors","strength_model":1.0}},
     "5":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["4",0],"shift":3.1}},
     "6":{"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":pos}},
     "7":{"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":neg}},
     "8":{"class_type":"EmptySD3LatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}},
     "9":{"class_type":"KSampler","inputs":{"model":["5",0],"positive":["6",0],"negative":["7",0],"latent_image":["8",0],"seed":seed,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}},
     "10":{"class_type":"VAEDecode","inputs":{"samples":["9",0],"vae":["3",0]}},
     "11":{"class_type":"SaveImage","inputs":{"images":["10",0],"filename_prefix":"pilier_%s%d"%(nom,v+1)}}}
k=0
for nom in C:
    for v in range(2):
        k+=1;json.dump(graphe(nom,v,4200+k*17),open('/mnt/user-data/outputs/piliers/pilier_%s%d.json'%(nom,v+1),'w'),ensure_ascii=False,indent=1)
print(k)
