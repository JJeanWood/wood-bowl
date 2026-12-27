# méthode 2 : on part d'une légende déjà dans le bon style (image 1) et on n'en garde QUE le dessin ; une seule image de référence
import json
exec(open('comfy/amis_s2.py').read().split('def mk')[0].split('W={')[0])
src=open('comfy/amis_s2.py').read();exec('W={'+src.split('W={')[1].split('def mk')[0])
P=("Replace the character with a completely different person: a young man in his twenties, clean-shaven, with messy medium-length chestnut brown hair and blue eyes, human ears. He wears a glossy dark red american football helmet with one yellow stripe on top and an open face, a dark red jersey and red shoulder pads with golden trim. "
"Keep exactly the same 1980s Japanese anime cel drawing style as the original picture: same thin ink lines, same flat two-tone shading, same anime eyes and nose, same white highlights, same radiating yellow background. No text, no letters, no logo, no border. ")
V=[("L03","He smiles with confidence and holds an american football up near his shoulder, ready to throw."),
("L03","He taps his temple with one finger, with a sly knowing smile, as if he already has a plan."),
("L05","He throws the football toward the viewer, the ball huge in the foreground, mouth open in a battle cry."),
("L30","No helmet on his head: he holds the red helmet under his arm, hair blowing in the wind, calm heroic look."),
("L01","Arms crossed, seen from slightly below, stern proud look, a torn dark cape floating behind his shoulders."),
("L30","Side profile looking to the right, intense eye, sweat drops, he runs with the ball under his arm."),
("L28","He grins and points a finger straight at the viewer."),
("L03","He holds a white chess knight between two fingers in front of his smiling face, eyes half in the shadow of the helmet."),
("L01","A veteran look: small scar on the cheek, bandage on the nose, black paint under the eyes, fierce determined grin."),
("L05","He winks and raises two fingers in a victory sign next to his face, big joyful smile.")]
def mk(L,out):
  w=json.loads(json.dumps(W));w["13"]={"class_type":"EmptySD3LatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}}
  for i in L:
    st,t=V[i];w["9"+st[1:]]=ld("style_"+st);b=str(20+i);im={"clip":["2",0],"vae":["3",0],"image1":["9"+st[1:],0]}
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt=P+t)}
    w[b+"2"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="")}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":[b+"1",0],"negative":[b+"2",0],"latent_image":["13",0],"seed":9900+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_s2b_lajambe_{i+1:02d}"}}
  for k,n in w.items():
    for v in n["inputs"].values():
      if isinstance(v,list): assert v[0] in w
  json.dump(w,open("comfy/"+out,"w"),ensure_ascii=False,indent=1)
mk(range(10),"s2b_lajambe.json")
