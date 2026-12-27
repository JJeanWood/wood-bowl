# 27/12, 13h19 (Juju) : lot 1 → 64 bouche plus petite (« on dirait un vampire »), garder la GRILLE du casque sur tous ceux qui en avaient une ; idem lot 2.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Do not change anything else: same character, same face, same expression, same hair, same clothes, same colors, same ink lines, same background, same framing. No text."
def G(c,p=""):return f"Add a real american football face mask to this helmet: a cage of thick {c} metal bars fixed to both sides of the helmet, passing in front of the cheeks, the mouth and the chin, two horizontal bars and three vertical bars, drawn with bold black ink outlines, and a white chin cup with its strap under the chin. The eyes stay fully visible above the bars and the face stays visible between the bars."+p
V=[(1,64,"Make the open mouth of this orc woman much smaller, about half as tall: she growls between her teeth, jaw only slightly open, no tongue visible. Remove the long pointed vampire fangs of her upper jaw: her upper teeth are short and even. She only has two short thick orc tusks growing up from her LOWER jaw at the corners of her mouth."),
(1,16,"Make the white bandage on her face much smaller: just a small narrow strip of white tape across the bridge of her nose. Her cheeks are bare skin."),
(1,101,G("dark blue")),(1,166,G("dark steel grey")),(1,195,G("light steel grey")),(1,255,G("black")),
(2,111,G("burgundy red")),(2,144,G("dark grey"," Add big red football shoulder pads under her red jersey with short sleeves.")),(2,153,G("royal blue")),(2,163,G("black")),
(2,244,"Give this goblin woman a typical goblin nose: very long, big, hooked and crooked, with a pink tip, pointing down over her mouth. Add wrinkles on her forehead and around her mouth, thicker black eyebrows, a sly mocking look.")]
w=json.loads(json.dumps(W));n=len(V)
for i,(l,c,t) in enumerate(V):
    a=str(900+i);w[a]={"class_type":"LoadImage","inputs":{"image":f"wb_da{l}_{c}_00001_.png [output]"}}
    w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+FIN}}
prev=[f"{19+n}1",0]
for i in range(n-2,-1,-1):
    w[str(700+i)]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":[f"{20+i}1",0],"conditioning_from":prev,"conditioning_to_strength":1.0}};prev=[str(700+i),0]
for i,(l,c,t) in enumerate(V):
    b=str(20+i);pos=[str(700+i),0] if i<n-1 else [b+"1",0]
    w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":52000+c,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_dar1_{c}"}}
json.dump(w,open("comfy/da_r1.json","w"),ensure_ascii=False,indent=1);print(n)
