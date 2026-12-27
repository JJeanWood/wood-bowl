# 27/12, 10h43 : Hugo : rouflaquettes, moustache et barbichette SÉPARÉES (peau rasée entre les trois), yeux marron. Retouche de l'image retenue.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Change his eye color to dark brown. Do not change anything else: same face, same laugh, same mustache, same glasses, same hair, same pointing finger, same clothes, same ink lines, same flat colors, same background, same framing."
A="Add two facial hair details to this man. First: short black sideburns in front of his ears, which stop at the level of the earlobe. Second: a small isolated black goatee tuft on the tip of his chin only. The cheeks, the jawline, the corners of the mouth and the area between the mustache and the goatee stay completely clean-shaven bare skin. The sideburns, the mustache and the goatee are three separate things which never touch each other."
B="Shave this man's beard: remove all the hair on his cheeks, along his jawline and around his mouth, and show clean bare skin there. Keep only three separate things which never touch each other: short black sideburns in front of his ears stopping at the earlobe, the mustache, and a small isolated goatee tuft on the tip of the chin. There is bare skin between the mustache and the goatee, and bare skin between the sideburns and the goatee."
V=[("hugo_sans",A,1),("hugo_sans",A,2),("hugo_barbe",B,3),("hugo_barbe",B,4)]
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
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":36000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami8_hugo_{k}"}}
json.dump(w,open("comfy/amis6h.json","w"),ensure_ascii=False,indent=1)
