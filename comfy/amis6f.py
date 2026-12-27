# 3e tour (27/12, 9h56) : Hugo regarde le lecteur, Grexouille a une pose, Toy Toy lève le poing. Même méthode (un portrait du jeu, retouche par le texte).
# VITESSE : tous les textes sont encodés AVANT le premier dessin (chaîne ConditioningAverage à force 1), le modèle n'est chargé qu'une fois.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Do not change the drawing style: same hand-inked 1980s anime brush lines, same big solid black shadows on the face and neck, a few small black ink stains on the armor (no white splashes, no cracks), same flat colors, same grainy halftone background. Only one person. No text, no letters, no logo."
HU="Remove his helmet completely: he has a thick, bushy, shaggy mop of pure black curly-wavy hair, medium length, stopping above the shoulders, very messy with unruly locks sticking out on every side and falling on his forehead (not an afro, not a round ball). He is a white European man with light skin and blue eyes. Thick black mustache, no beard, thin round wire glasses, raised eyebrows, wide open sparkling eyes looking straight at the viewer, big joyful open-mouthed laugh. His jersey is dark teal with a golden yellow collar, his shoulder pads are dark teal with small spikes."
GR="He is a human man with light skin and normal small round human ears, clean-shaven, with sharp handsome features, messy black hair locks falling on his forehead, glowing orange eyes looking straight at the viewer, and a very wide wicked grin showing his teeth. His helmet is black steel with two long curved black horns pointing up. His jersey is dark purple, his shoulder pads are black with long steel spikes."
V=[("grexouille","elfenoir0",GR+" Keep his tilted head and the high angle view exactly. The face is fully visible, no face mask, no bars. Dark purple background with orange halftone dots."),
("hugo","humain5",HU+" He points his index finger straight at the viewer, his gloveless hand big in the foreground at the bottom right."),
("toytoy","orque0","Remove his helmet completely: he has very short black hair, pointed ears, a heavy frowning brow and a small gold ring in one ear. Two big white tusks point up from his lower jaw, fierce toothy grin, eyes looking straight at the viewer. His hand becomes a huge clenched fist raised in front of his chest, with a wide brown leather wristband with buckles. Turn his jersey into red and black vertical stripes. Give him worn golden shoulder pads with leather straps and one white bone tied on each of them."),
("grexouille","orque6",GR+" Not black skin: light human skin, with one half of the face in deep black shadow. No bars in front of the face. Keep the big round moon behind him but make it bright orange, the rest of the background very dark purple. Keep the steel chain around his neck. Remove the number on the helmet."),
("grexouille","elfe_s3",GR+" Keep his tilted head and his sly look exactly. No mask on the face. Remove the letter on the helmet. A burning football with orange flames is held up in his hand next to his face."),
("hugo","nain3",HU+" He is a tall man with a normal nose, not a dwarf, not a clown. Keep the same close-up framing and the same lively pose leaning toward the viewer.")]
w=json.loads(json.dumps(W));n=len(V)
for i,(nom,r,t) in enumerate(V):
    a=str(900+i);b=str(20+i)
    w[a]=ld("st_"+r);w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+FIN}}
prev=[f"{20+n-1}1",0]
for i in range(n-2,-1,-1):
    k=str(700+i);w[k]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":[f"{20+i}1",0],"conditioning_from":prev,"conditioning_to_strength":1.0}};prev=[k,0]
for i,(nom,r,t) in enumerate(V):
    b=str(20+i);pos=[str(700+i),0] if i<n-1 else [b+"1",0]
    w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":34020+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami6_{nom}_{r}"}}
json.dump(w,open("comfy/amis6f.json","w"),ensure_ascii=False,indent=1);print(len(w))
