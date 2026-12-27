# 27/12, 12h45 (Juju : « je te laisse gérer, par lot, tranquillement ») : portraits hors DA refaits. Un portrait DU JEU en modèle, traits du joueur par le texte.
import json,shutil,os,sys
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
N={int(k):v for k,v in json.load(open('comfy/da/numeros.json')).items()}
FIN=" Do not change the drawing style: same hand-inked 1980s anime brush lines, same big solid black shadows, same flat colors, same worn chipped paint and scratches on the helmet and pads, same grainy halftone background, same framing. Only one character. No text, no letters, no logo."
def lot(V,sortie):  # V : (n° à refaire, n° du modèle, texte)
    w=json.loads(json.dumps(W));n=len(V);os.makedirs('comfy/ref/da',exist_ok=True)
    for i,(c,m,t) in enumerate(V):
        a=str(900+i);w[a]=ld(f"da_{m}");shutil.copy('/home/claude/wood-bowl/'+N[m],f'comfy/ref/da/da_{m}.jpg')
        w[str(800+i)]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
        w[f"{20+i}1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"vae":["3",0],"image1":[a,0],"prompt":t+FIN}}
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
        if x["class_type"].startswith("LoadIm"): assert x["inputs"]["folder"].startswith("D:"),x
    json.dump(w,open(f"comfy/{sortie}.json","w"),ensure_ascii=False,indent=1);print(sortie,sorted({m for _,m,_ in V}))
if __name__=='__main__':
  lot([
  (16,13,"Change this character into another human woman: long straight white-blonde hair falling on both shoulders (no braid), grey eyes, a white bandage across the bridge of her nose, a stern determined look, closed mouth. Her helmet is golden yellow with a dark red stripe and a steel face guard. Her jersey is golden yellow. Plain coral red background."),
  (64,68,"Change this character into a ferocious orc woman roaring with her mouth wide open, showing her tusks, thick wild bushy ginger orange hair sticking out on every side, no helmet on her head. Green skin, angry yellow eyes. Her jersey is dark navy blue. She holds a dark navy blue football helmet instead of the ball. Plain bright red background."),
  (101,108,"Change this character into another elf woman: long straight silver white hair falling on her shoulders, green eyes, a confident sly smile. Same long pointed ears. Her helmet is dark green with a light blue stripe and a steel face guard. Her jersey is green. Plain pink background."),
  (166,138,"Change this character into another dark elf man: dark grey skin, wild spiky ginger orange hair coming out of the back of the helmet, a black eyepatch on one eye, the other eye red, a fierce grin showing clenched teeth. His helmet is golden yellow with one black stripe. His jersey is golden yellow. Plain orange red background."),
  (195,193,"Change this character into another dwarf woman: stocky, broad face and round cheeks, two long thick dark red braids falling on each side of her chest, brown eyes, freckles, a smirk of defiance. Her helmet is hot pink with one white stripe. Her jersey is hot pink. Plain sky blue background."),
  (255,227,"Change this character into an old sly goblin man: green skin, very long crooked pointed nose, wrinkles, long white hair tied behind falling on his shoulder, a crafty smile with one missing tooth, yellow eyes. His helmet is black with one brown leather stripe. His jersey is black. Plain mint green background."),
  (271,48,"Change this character into a champion of chaos, a beastman with the head of a black bull: black fur, bovine muzzle with a steel ring in the nostrils, white steam blowing out of the nostrils, small red glowing eyes. His helmet is black with one red stripe and two big curved bull horns. His jersey is red, his shoulder pads are black steel with spikes. Plain light grey background."),
  (295,47,"Replace this character by a huge fat toad, an amphibian creature: wide flat green toad head with warts, very wide closed mouth, big round golden yellow eyes on top of the head, swollen pale yellow throat, no nose, no ears, no hand. A ridiculously small purple football helmet sits on top of his head like a little hat. His jersey is purple. Plain lime green background."),
  ],'da1')
