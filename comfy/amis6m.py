# 27/12, 11h14 : Corbak, défenses vers le haut. (gabarit : Hugo : rouflaquettes, moustache et barbichette SÉPARÉES (peau rasée entre les trois), yeux marron. Retouche de l'image retenue.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
FIN=" Do not change anything else: same face, same beard, same mohawk, same pose, same clothes, same ink lines, same flat colors, same background, same framing. No text."
A="Redraw only the mouth of this orc. Erase the two long fangs which hang down from his upper teeth: his upper teeth become normal, short and even. Add two SMALL short tusks which grow from his LOWER jaw at the two corners of his mouth and point UP, just covering a little of his upper lip, no higher than the bottom of his nose. They are small, thick and conical, not long, not curved like horns. Clenched teeth, furious snarl."
B="Make the two huge ivory tusks of this orc much smaller: they become two SMALL short conical tusks which grow from the lower jaw at the corners of the mouth, inside the outline of the face, point UP and stop at the level of the upper lip. Remove the long fangs which hang down from the upper teeth: the upper teeth are normal, short and even. The face behind the old tusks is green skin and black beard. Clenched teeth."
V=[("corbak22",A,1),("corbak22",A,2),("corbak34",B,3)]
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
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":40000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami12_corbak_{k}"}}
for x in w.values():
    if x["class_type"].startswith("LoadIm"): assert x["inputs"]["folder"].startswith("D:"),x
json.dump(w,open("comfy/amis6m.json","w"),ensure_ascii=False,indent=1)
