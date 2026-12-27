# 27/12, 10h43 : Hugo : rouflaquettes, moustache et barbichette SÉPARÉES (peau rasée entre les trois), yeux marron. Retouche de l'image retenue.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Change his eye color to dark brown. Do not change anything else: same face, same laugh, same mustache, same glasses, same hair, same pointing finger, same clothes, same ink lines, same flat colors, same background, same framing."
A="Add two facial hair details to this man. First: short black sideburns in front of his ears, which stop at the level of the earlobe. Second: a small isolated black goatee tuft on the tip of his chin only. The cheeks, the jawline, the corners of the mouth and the area between the mustache and the goatee stay completely clean-shaven bare skin. The sideburns, the mustache and the goatee are three separate things which never touch each other."
BARBE="Shave this man's beard: remove all the hair on his cheeks, along his jawline and around his mouth, and show clean bare skin there. Keep only three separate things which never touch each other: short black sideburns in front of his ears stopping at the earlobe, the mustache, and a small isolated goatee tuft on the tip of the chin. There is bare skin between the mustache and the goatee, and bare skin between the sideburns and the goatee."
STY=" Do not change the drawing style: same hand-inked 1980s anime brush lines, same big solid black shadows on the face and neck, same chipped worn paint with black ink stains on the metal, same flat colors, same grainy halftone background, same framing. Only one person. No text, no letters, no logo."
CH="Turn him into a creature of chaos, clearly not human and not an elf: ghostly ash-white skin split by thin jagged cracks glowing orange like embers, sunken black eye sockets with blazing orange eyes without pupils, a much too wide wicked grin full of sharp uneven fangs, black jagged war paint, no pointed ears. His helmet is warped blackened steel with crooked spikes and two huge twisted black horns of different sizes, one of them broken at the tip with orange embers. Dark purple torn jersey, black shoulder pads with long crooked spikes. Purple smoke rises behind him."
TO="Make this orc much stronger and more massive: enormous thick neck as wide as his head, huge bulging trapezius and shoulder muscles, very broad chest which fills the whole width of the picture, small head compared to the body, heavy square jaw, veins on the muscles, one small scar on the cheek."
TB=" Remove his helmet completely: he has very short black hair, pointed ears with a small gold ring, a heavy frowning brow, two big white tusks pointing up, a fierce toothy grin. He wears a sleeveless jersey with red and black vertical stripes, stretched by his chest, and worn golden shoulder pads with leather straps and one white bone tied on each of them."
V=[("hugo_sans",A,1),("hugo_sans",A,2),("hugo_barbe",BARBE,3),("hugo_barbe",BARBE,4),
("st_elfenoir_s3",CH,"g1"),("st_elfenoir1",CH+" No beard, no braid.","g2"),("st_orque5",CH+" His skin is not green.","g3"),("toy_poing",TO+" Keep the same face, the same raised fist and the same clothes.","t1"),("st_orque_s8",TO+TB,"t2"),("st_orque_s7",TO+TB+" No black mask on his face.","t3")]
w=json.loads(json.dumps(W));n=len(V)
for i,(r,t,k) in enumerate(V):
    a=str(900+i);w[a]=ld(r);w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+(FIN if i<4 else STY)}}
prev=[f"{19+n}1",0]
for i in range(n-2,-1,-1):
    w[str(700+i)]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":[f"{20+i}1",0],"conditioning_from":prev,"conditioning_to_strength":1.0}};prev=[str(700+i),0]
for i,(r,t,k) in enumerate(V):
    b=str(20+i);pos=[str(700+i),0] if i<n-1 else [b+"1",0]
    w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":36000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami8_{k}"}}
json.dump(w,open("comfy/amis6i.json","w"),ensure_ascii=False,indent=1)
