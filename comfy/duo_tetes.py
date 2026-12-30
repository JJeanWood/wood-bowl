# 31/12 : les six copains avec une autre EXPRESSION (portrait du jeu en départ, denoise .5 / .62). Sert de têtes aux scènes à deux.
import json,sys;sys.path.insert(0,'comfy')
from PIL import Image
from duo_base import P,ST,NEG,Q
D='/home/claude/wood-bowl/img/amis/';F={'jambe':'la_jambe','hugo':'hugo_delire','toy':'toy_toy','corbak':'citybird_orque','grex':'greg_chaos','vael':'v2m_elfenoir'}
E={'jambe':"big friendly smile, laughing eyes",'hugo':"warm confident smile showing teeth, raised eyebrow, looking at viewer",'toy':"big happy laughing grin, joyful, looking at viewer",'corbak':"amused smirk, happy grin, looking at viewer",'grex':"gleeful mischievous grin, friendly, looking at viewer",'vael':"charming amused smile, raised eyebrow, looking at viewer"}
FO={'jambe':'golden yellow','hugo':'bright orange','toy':'bright orange','corbak':'pale cream','grex':'bright orange','vael':'dark navy blue'}
S=Image.new('RGB',(3072,2048))
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"2":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NEG+", angry, frown, sad"}},"3":{"class_type":"LoadImage","inputs":{"image":"duo_tetes.png"}}}
for i,(k,f) in enumerate(F.items()):
    x,y=i%3*1024,i//3*1024;S.paste(Image.open(D+f+'.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS),(x,y));b=str(100*(i+1))
    g[b+'c']={"class_type":"ImageCrop","inputs":{"image":["3",0],"width":1024,"height":1024,"x":x,"y":y}}
    g[b+'l']={"class_type":"VAEEncode","inputs":{"pixels":[b+'c',0],"vae":["1",2]}}
    g[b+'p']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":Q+"solo, 1boy, male focus, masculine, "+P[k]+", "+E[k]+", upper body portrait"+ST%FO[k]}}
    for j,(d,s) in enumerate([(.5,11),(.62,12),(.62,13)]):
        g[b+'k%d'%j]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'p',0],"negative":["2",0],"latent_image":[b+'l',0],"seed":3100*(i+1)+s,"steps":30,"cfg":6,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":d}}
        g[b+'v%d'%j]={"class_type":"VAEDecode","inputs":{"samples":[b+'k%d'%j,0],"vae":["1",2]}}
        g[b+'s%d'%j]={"class_type":"SaveImage","inputs":{"images":[b+'v%d'%j,0],"filename_prefix":"wb_tete_%s%s"%(k,'abc'[j])}}
S.save('comfy/duo_tetes.png');json.dump(g,open('comfy/duo_tetes.json','w'))
