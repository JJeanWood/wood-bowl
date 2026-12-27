# 27/12, 12h49 (Juju) : Hugo 36, barbichette et pattes un peu plus marquées, toujours séparées de la moustache.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" The cheeks, the jaw line and the skin between the mustache, the goatee and the sideburns stay clean-shaven bare skin: three separate pieces of facial hair which never touch each other, no beard. Do not change anything else: same face, same eyes, same glasses, same expression, same hair, same mustache, same clothes, same ink lines, same flat colors, same background, same framing. No text."
A="Redraw only the facial hair of this man. Make his goatee bigger and more visible: a thick solid black pointed goatee on the chin, twice as wide and longer, ending in a sharp point below the chin. Make his sideburns longer and thicker: bold bushy solid black sideburns in front of the ears, going down to the bottom of the earlobes and widening at the end."
B="Add thick black sideburns to this man: wide black sideburns coming down from his hair in front of each ear to the middle of his cheek, cut square. Enlarge the little black goatee under his lower lip into a full thick black goatee covering the chin, pointed at the bottom."
V=[(A,61),(B,62)]
w=json.loads(json.dumps(W));w["900"]=ld("hugo36");w["800"]={"class_type":"VAEEncode","inputs":{"pixels":["900",0],"vae":["3",0]}}
for i,(t,g) in enumerate(V):
    w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":["900",0],"prompt":t+FIN}}
w["700"]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":["201",0],"conditioning_from":["211",0],"conditioning_to_strength":1.0}}
for i,(t,g) in enumerate(V):
    b=str(20+i);pos=["700",0] if i==0 else ["211",0]
    w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":["800",0],"seed":60000+g,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami13_hugo_{i+1}"}}
assert w["900"]["inputs"]["folder"].startswith("D:")
json.dump(w,open("comfy/hugo_n.json","w"),ensure_ascii=False,indent=1)
