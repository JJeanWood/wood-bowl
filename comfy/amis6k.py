# 27/12, 11h24 : Hugo effrayant et plus travaillé. (gabarit : Hugo : rouflaquettes, moustache et barbichette SÉPARÉES (peau rasée entre les trois), yeux marron. Retouche de l'image retenue.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Keep unchanged: his identity, his messy curly black hair, his thin round glasses, his dark brown eyes, his pointing finger toward the viewer, his dark teal jersey with the golden yellow collar. Very important: his short sideburns, his curled mustache and his small pointed goatee stay three separate things, with clean-shaven bare skin on the cheeks, on the jawline and between the mustache and the goatee, never a beard. Same hand-inked 1980s anime drawing style: thick uneven brush lines, big solid black shadows, flat colors, grainy halftone dots. No text, no letters."
A="Make this man look frightening and completely insane, a dangerous mad brawler. "
V=[("hugo29",A+"His eyes are bulging wide open with tiny pupils, one eyebrow raised much higher than the other, his grin is huge and maniacal with clenched big teeth, a vein on his forehead. Half of his face falls into deep black shadow. A long scar crosses his cheek. His shoulder pads become big battered dark steel plates with rivets, dents, chipped teal paint, black ink stains and long sharp spikes. Dark red background with black ink splatters.",1),
("hugo29",A+"He bursts into a wild demented laugh, mouth wide open, showing big teeth and one broken tooth, his eyes are bulging with tiny pupils and dark circles under them. Strong black shadows under his eyebrows, his nose and his cheekbones. A scar crosses his eyebrow and a strip of bandage is on his nose. His shoulder pads become big battered dark steel plates with rivets, dents, chipped teal paint and long sharp spikes. His pointing hand is wrapped in dirty bandages. Orange background with black ink splatters.",2),
("hugo29",A+"He lowers his head and looks up at the viewer from under his eyebrows, with a menacing crooked grin full of big teeth, burning mad stare with tiny pupils, light reflected on one lens of his glasses. Deep black shadows on the eyes and under the cheekbones, scars on his cheek and chin. His shoulder pads become big battered dark steel plates with rivets, dents, chipped teal paint, black ink stains and long sharp spikes. Dark yellow background with black ink splatters.",3)]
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
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":38000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami10_hugo_{k}"}}
json.dump(w,open("comfy/amis6k.json","w"),ensure_ascii=False,indent=1)
