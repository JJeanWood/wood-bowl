# 27/12, 12h45 (Juju : « je te laisse gérer, par lot, tranquillement ») : portraits hors DA refaits. Un portrait DU JEU en modèle, traits du joueur par le texte.
import json,shutil,os,sys
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
N={int(k):v for k,v in json.load(open('comfy/da/numeros.json')).items()}
FIN=" Do not change the drawing style: same hand-inked 1980s anime brush lines, same big solid black shadows, same flat colors, same worn chipped paint and scratches on the helmet and pads, same grainy halftone background, same framing. Only one character. No text, no letters, no logo."
def lot(V,sortie):  # V : (n° à refaire, n° du modèle, texte)
    w=json.loads(json.dumps(W));n=len(V);os.makedirs('comfy/ref/da',exist_ok=True)
    for i,(c,m,t) in enumerate(V):
        a=str(900+i)
        if isinstance(m,str): w[a]={"class_type":"LoadImage","inputs":{"image":m+"_00001_.png [output]"}}
        else: w[a]=ld(f"da_{m}");shutil.copy('/home/claude/wood-bowl/'+N[m],f'comfy/ref/da/da_{m}.jpg')
        w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
        w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+(SEUL if isinstance(m,str) else FIN)}}
    prev=[f"{19+n}1",0]
    for i in range(n-2,-1,-1):
        w[str(700+i)]={"class_type":"ConditioningAverage","inputs":{"conditioning_to":[f"{20+i}1",0],"conditioning_from":prev,"conditioning_to_strength":1.0}};prev=[str(700+i),0]
    for i,(c,m,t) in enumerate(V):
        b=str(20+i);pos=[str(700+i),0] if i<n-1 else [b+"1",0]
        w[b+"2"]={"class_type":"ConditioningZeroOut","inputs":{"conditioning":pos}}
        w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":pos,"negative":[b+"2",0],"latent_image":[str(800+i),0],"seed":50000+c,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
        w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
        w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_{sortie}_{c}"}}
    for x in w.values():
        if x["class_type"].startswith("LoadImagesFrom"): assert x["inputs"]["folder"].startswith("D:"),x
    json.dump(w,open(f"comfy/{sortie}.json","w"),ensure_ascii=False,indent=1);print(sortie,sorted({m for _,m,_ in V if not isinstance(m,str)}))

FIN=" Do not change the drawing style: same hand-inked 1980s anime brush lines, big solid black ink shadows on the face, the neck and the clothes, flat colors, many scratches, chipped paint and black ink stains on the helmet and the pads, visible grainy halftone dots in the background, same framing. Only one character. No text, no letters, no logo."
SEUL=" Do not change anything else: same character, same hair, same clothes, same colors, same ink lines, same background, same framing. No text."
def GR(c):return f" The helmet has a real american football face mask: a thin {c} metal cage of two horizontal bars and two vertical bars in front of the mouth and the chin, eyes, nose and mouth fully visible, and a white chin strap."
