# Recette d'origine des préférés de Juju (24-26/11, illustdipity_v10), rejouée avec un autre modèle SDXL
import json,sys
CKPT=sys.argv[1] if len(sys.argv)>1 else 'mopPro_v21.safetensors'
TAG=sys.argv[2] if len(sys.argv)>2 else 'mop'
ST=", upper body portrait, three-quarter view, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, plain flat %s background"
M="masterpiece, best quality, solo, 1boy, male focus, "
NEG="lowres, blurry, bad anatomy, extra limbs, deformed, watermark, text, letters, numbers, logo, signature, border, frame, card, badge, 1girl, female, woman, feminine, androgynous, bishounen, child, long eyelashes, breasts, makeup, nsfw, photo, 3d, realistic, smooth, glossy, gradient, stadium, detailed background"
P=[
('orque1',3100,M+"bara, mature male, masculine, male orc, green skin, large tusks, one broken tusk, black eyepatch, huge muscular, thick neck, fantasy american football player, black football helmet with face mask, spiked iron shoulder pads, black and yellow football jersey, mean grin"+ST%'teal'),
('orquejeune',7501,M+"young adult male orc, 21 years old, rookie, green skin, smooth youthful face, small tusks, short messy black hair, athletic, thick neck, fantasy american football player, slightly oversized shiny leather football helmet with face mask, clean new shoulder pads, orange football jersey, eager cocky grin"+ST%'mustard yellow'),
('gobelin7',4397,M+"male goblin, small scrawny body, bright green skin, huge pointed ears, long nose, freckles, sharp teeth, hugging a stolen football, fantasy american football player, oversized leather football helmet with face mask, cloth shoulder pads, red football jersey, mischievous laugh"+ST%'mustard yellow'),
('humain',2212,M+"bara, 40 year old man, mature male, masculine, human, thick brown mustache, broad square jaw, cleft chin, thick neck, broad shoulders, wrinkles, tough, fantasy american football player, silver football helmet with blue stripe and face mask, steel knight plate shoulder pads, royal blue football jersey, confident smirk"+ST%'pale orange'),
]
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":CKPT}},
"2":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NEG}},
"3":{"class_type":"EmptyLatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}}}
for i,(n,s,t) in enumerate(P):
    b=str(10*(i+1))
    g[b+'1']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g[b+'2']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'1',0],"negative":["2",0],"latent_image":["3",0],"seed":s,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
    g[b+'3']={"class_type":"VAEDecode","inputs":{"samples":[b+'2',0],"vae":["1",2]}}
    g[b+'4']={"class_type":"SaveImage","inputs":{"images":[b+'3',0],"filename_prefix":"wb_retro_%s_%s"%(TAG,n)}}
json.dump(g,open('comfy/retro1_%s.json'%TAG,'w'))
