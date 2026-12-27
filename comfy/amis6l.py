# 27/12, 11h37 : Hugo charismatique, vrai cogneur (ni gentil, ni dément). (gabarit : Hugo : rouflaquettes, moustache et barbichette SÉPARÉES (peau rasée entre les trois), yeux marron. Retouche de l'image retenue.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Keep exactly the drawing style of the picture: hand-inked 1980s anime, uneven brush lines, big solid black shadows on the face and neck, chipped worn paint with black ink stains on the shoulder pads, flat colors, grainy halftone background, same framing. Only one person. No text, no letters, no logo."
H="Remove his helmet completely: he has a thick bushy shaggy mop of pure black curly-wavy hair, medium length, wild, with locks falling on his forehead (not an afro, not a round ball). White European man, light skin, dark brown eyes looking straight at the viewer, thin round wire glasses. Thick black mustache, short black sideburns which stop at the earlobe, and a small isolated pointed black goatee on the tip of the chin: three separate things, with clean-shaven bare skin on the cheeks, on the jawline and between the mustache and the goatee, never a beard."
K=" He is a star brawler, a leader, tough and charismatic: thick muscular neck, wide powerful shoulders, strong square jaw, frowning thick eyebrows, hard determined eyes. His jersey is dark teal with a golden yellow collar; his shoulder pads are massive battered dark teal steel plates with rivets, dents and thick steel spikes."
C=" Keep his calm confident smirk, his expression and his gaze exactly as they are drawn: proud, sure of himself, ready to fight. Not laughing, not crazy."
V=[("st_humain5",H+K+C,1),
("st_humain0",H+K+C+" He is about thirty years old, his hair and his mustache are black, not grey.",2),
("st_humain_s2",H+K+" A light crooked smile of defiance, closed mouth, ready to fight. A small scar on his cheekbone. Orange background with halftone dots.",3),
("st_humain3",H+K+" No mask, no eye patch: he has two eyes. The low angle view from below makes him impressive. A light crooked smile of defiance, ready to fight.",4),
("st_humain5",H+K+C+" He cracks his knuckles: his two big fists wrapped in tape are pressed together in front of his chest.",5),
("hugo29","Redraw this same man, clearly recognizable, as a tough charismatic star brawler: he no longer laughs, his mouth is closed in a proud crooked smirk, his thick eyebrows frown, his brown eyes are hard and determined, his jaw is wider and stronger, his neck is thick and muscular, his shoulders are much wider."+K+" His sideburns, mustache and goatee stay three separate things. Strong black shadows on one side of his face.",6)]
w=json.loads(json.dumps(W));n=len(V)
for i,(r,t,k) in enumerate(V):
    a=str(900+i);w[a]=ld(r);w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+FIN}}
prev=[f"{19+n}1",0]
for i in range(n-2,-1,-1):
    w[str(700+i)]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":[f"{20+i}1",0],"conditioning_from":prev,"conditioning_to_strength":1.0}};prev=[str(700+i),0]
for i,(r,t,k) in enumerate(V):
    b=str(20+i);pos=[str(700+i),0] if i<n-1 else [b+"1",0]
    w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":39000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami11_hugo_{k}"}}
json.dump(w,open("comfy/amis6l.json","w"),ensure_ascii=False,indent=1)
