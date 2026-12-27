# 3e méthode : DEUX références. Image 1 = un portrait du jeu (style, cadrage, fond) ; image 2 = le visage du personnage de départ (ressemblance).
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0])
ST=" Picture 1 gives the drawing style. Keep exactly the style of picture 1: hand-inked 1980s Japanese anime drawing, uneven brush lines, large solid black shadows on the face, neck and clothes, chipped worn paint with black ink stains and white scratches on the helmet and shoulder pads, flat colors, grainy halftone dots in the plain background. Same framing and same background as picture 1. No glossy airbrush, no sun rays, no text, no letters, no logo."
def P(q,d):return "Replace the player of picture 1 with "+q+" of picture 2, so that he is clearly recognizable: same face, same features. "+d+ST
JA="Messy brown hair, blue eyes, clean-shaven, calm sly half smile. His helmet is dark red with one yellow stripe, with a metal face guard. Dark red jersey."
HU="He is a white European man with light skin and blue eyes, a long face and a big nose. His hair is messy, wavy and tousled black hair with loose locks falling on his forehead and ears, NOT an afro, not round. Thick black mustache, thin round wire glasses, raised eyebrows, crazy joyful open-mouthed laugh. No helmet. Dark teal jersey with golden yellow collar, dark teal shoulder pads with small spikes."
TO="Massive green orc with very short black hair, pointed ears, heavy brow, wide jaw, two tusks pointing up, fierce grin. No helmet. Red and black vertical striped jersey, worn golden shoulder pads with a white bone tied on them."
CO="Brutal green orc with a thick black mohawk, black beard along his jaw, pointed ears, heavy brow, big tusks pointing up, furious snarl with clenched teeth. No helmet, no eye patch. Red jersey, dark steel shoulder pads with long spikes."
GR="Pale-skinned clean-shaven man, orange glowing eyes, thin wicked wide grin. His black steel helmet has two big curved horns pointing up and a pointed nose plate. Dark purple jersey, black spiked shoulder pads."
V=[("hugo","humain_s6","the man",HU),("lajambe","humain2","the man",JA),("toytoy","orque_s4","the orc",TO),("corbak","orque_v4","the orc",CO),("grexouille","orque5","the man",GR+" He is human, not green."),
("hugo","humain5","the man",HU),("lajambe","humain6","the man",JA+" No bandage."),("toytoy","orque0","the orc",TO),("corbak","orque1","the orc",CO),("grexouille","humain_s3","the man",GR)]
def mk(L,out):
  w=json.loads(json.dumps(W))
  for i in L:
    n,r,q,d=V[i];a=str(900+i);c=str(950+i);l=str(800+i);b=str(20+i)
    w[a]=ld("st_"+r);w[c]=ld("ch_"+n);w[l]={"class_type":"VAEEncode","inputs":{"pixels":[a,0],"vae":["3",0]}}
    im={"clip":["2",0],"vae":["3",0],"image1":[a,0],"image2":[c,0]}
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt=P(q,d))}
    w[b+"2"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="")}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":[b+"1",0],"negative":[b+"2",0],"latent_image":[l,0],"seed":31000+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_ami3_{n}_{i//5+1}"}}
  json.dump(w,open("comfy/"+out,"w"),ensure_ascii=False,indent=1);print(out,len(w))
mk(range(5),"amis6c_a.json");mk(range(5,10),"amis6c_b.json")
