# 27/12 : les 6 légendes données, dans la DA de la majorité des portraits. On part d'un portrait DU JEU (une seule référence) et on change le personnage.
import json,sys
src=open('comfy/amis_s2.py').read();B=src.split('B="')[1].split('"\n')[0].replace('\\\\','\\')
exec('W={'+src.split('W={')[1].split('def ld')[0])
DOSSIER_REF=B
def ld(f):return{"class_type":"LoadImagesFromFolderKJ","inputs":{"folder":DOSSIER_REF+f,"width":1024,"height":1024,"keep_aspect_ratio":"crop","image_load_cap":1,"start_index":0,"include_subfolders":False}}
GARDE=" Keep exactly the same retro 1980s anime drawing style as the original: same ink brush lines, same flat colors, same black ink shadows and ink splatters, same worn chipped paint and scratches on the helmet and pads, same halftone dots, same framing. No text, no letters, no border."
QUI={
"lajambe":"a young human quarterback with messy brown hair, blue eyes and a clean-shaven square jaw, a dark red helmet with one yellow stripe, a dark red jersey",
"hugo":"a joyful crazy human man with big curly black hair, thick black mustache, round glasses and wide open eyes, mouth wide open in a huge laugh, no helmet on his head, a dark green jersey with yellow trim and spiked black shoulder pads",
"toytoy":"a massive green orc with short black hair, small tusks and a proud fierce grin, no helmet on his head, a red and black vertically striped jersey, golden shoulder pads decorated with a bone",
"corbak":"a furious punk green orc with a tall black mohawk, big tusks, snarling, no helmet on his head, black shoulder pads with long steel spikes, a torn red jersey",
"grexouille":"a mischievous human champion of chaos with glowing orange eyes and a wicked grin, a black helmet with two long curved black horns, a dark purple jersey, black spiked shoulder pads",
"v2m":"a cold elegant dark elf man with dark blue-grey skin, red eyes, long pointed ears and long straight black hair, a black helmet with one red stripe, a dark red jersey and black shoulder pads"}
V=[ # nom, portrait de départ, geste
("lajambe","humain4","He looks at the viewer with a sly confident smile."),
("hugo","humain5","He points a finger at the viewer."),
("toytoy","orque0","He raises a clenched fist in front of him."),
("corbak","orque1","He shows his clenched fists."),
("grexouille","humain_s6","He holds an american football on fire in his hand."),
("v2m","elfenoir2","He raises one hand, thin puppet strings hang from his fingers."),
("lajambe","humain_j3","He taps his temple with one finger, as if he already has a plan."),
("hugo","humain_s6","He laughs like a madman, head slightly tilted back."),
("toytoy","orque_s6","He holds a black and red football helmet under his arm."),
("corbak","orque_v3","He screams in rage, veins on his neck."),
("grexouille","elfenoir_s3","He is human, with human ears and pale skin, purple smoke around him."),
("v2m","elfenoir_s7","Thin puppet strings hang from his raised fingers, he smiles slightly."),
("lajambe","humain6","He holds an american football up near his shoulder, ready to throw, half smile."),
("hugo","humain0","He winks and raises his thumb."),
("toytoy","orque_s5","He crosses his big arms and grins."),
("corbak","orque3","He sticks out his tongue in provocation, safety pin in his ear."),
("grexouille","orque5","He is human with pale skin, he laughs, holding a football wrapped in purple flames."),
("v2m","elfenoir1","He holds a small wooden puppet by its strings.")]
def mk(L,out):
  w=json.loads(json.dumps(W));refs={}
  for i in L:
    n,r,g=V[i]
    if r not in refs:
      k=str(900+len(refs));refs[r]=k;w[k]=ld("st_"+r);w[str(800+len(refs))]={"class_type":"VAEEncode","inputs":{"pixels":[k,0],"vae":["3",0]}};refs[r+"_l"]=str(800+len(refs))if False else None
      refs[r+"_l"]=[x for x in w if w[x]["class_type"]=="VAEEncode"and w[x]["inputs"]["pixels"]==[k,0]][0]
    b=str(20+i);im={"clip":["2",0],"vae":["3",0],"image1":[refs[r],0]}
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="Change the character into "+QUI[n]+". "+g+GARDE)}
    w[b+"2"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="")}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":[b+"1",0],"negative":[b+"2",0],"latent_image":[refs[r+"_l"],0],"seed":27000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami_{n}_{i//6+1}"}}
  for k,n in w.items():
    for v in n["inputs"].values():
      if isinstance(v,list): assert v[0] in w,(k,v)
  json.dump(w,open("comfy/"+out,"w"),ensure_ascii=False,indent=1);print(out,len(w),[r for r in refs if not r.endswith('_l')])
mk(range(6),"amis6_a.json");mk(range(6,12),"amis6_b.json");mk(range(12,18),"amis6_c.json")
