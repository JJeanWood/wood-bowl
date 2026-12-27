import json,sys
B="D:\\Comfy-Desktop\\ComfyUI-Installs\\ComfyUI\\ComfyUI\\models\\wb_ref\\"
STYLE=("Redraw the character of picture 1 as a hand-painted 1980s Japanese anime cel, exactly in the drawing style of picture 2: clean thin ink lines, flat cel shading with only two tones, "
"big expressive anime eyes, sharp anime nose and chin, thick shiny hair locks, white highlights on the helmet, radiating yellow and orange speed lines behind him. "
"Do not copy the person of picture 2, only the drawing style. Not an american comic, no hatching, no realistic skin. No text, no letters, no border. Bust portrait, square format. ")
WHO="He is a young man, a quarterback with messy brown hair, blue eyes, a dark red football helmet with a yellow stripe and a dark red jersey. "
V=[("L05","He holds the football up, ready to throw, with a confident half smile."),
("L03","He looks at the viewer in three-quarter view with a sly knowing smile, tapping his temple with one finger, as if he already has a plan."),
("L05","He throws the ball toward the viewer, the ball huge in the foreground, mouth open in a battle cry, strong perspective."),
("L03","He has taken his helmet off and holds it under his arm, his hair blowing in the wind, calm heroic look into the distance."),
("L05","Seen from below, dramatic low angle, arms crossed, torn cape floating behind his shoulder pads, stern look."),
("L03","Side profile, looking to the right, intense eye, sweat drops, motion lines, running with the ball under his arm."),
("L05","He grins and points a finger straight at the viewer, the other hand holding the ball on his hip."),
("L03","He holds a white chess knight between two fingers in front of his smiling face, eyes in the shadow of the helmet, mysterious strategist."),
("L05","Now a veteran: a small scar on the cheek, a bandage on the nose, black paint under the eyes, fierce determined grin, golden trim on his shoulder pads."),
("L03","He winks and raises two fingers in a victory sign next to his face, big joyful smile, sparkles around him.")]
W={"1":{"class_type":"UnetLoaderGGUF","inputs":{"unet_name":"qwen-image-edit-2511-Q4_K_M.gguf"}},
"2":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_2.5_vl_7b_fp8_scaled.safetensors","type":"qwen_image","device":"default"}},
"3":{"class_type":"VAELoader","inputs":{"vae_name":"qwen_image_vae.safetensors"}},
"4":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["1",0],"lora_name":"Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors","strength_model":1.0}},
"5":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["4",0],"shift":3.1}}}
def ld(f):return{"class_type":"LoadImagesFromFolderKJ","inputs":{"folder":B+f,"width":1024,"height":1024,"keep_aspect_ratio":"crop","image_load_cap":1,"start_index":0,"include_subfolders":False}}
def mk(L,out):
  w=json.loads(json.dumps(W));w["10"]=ld("lajambe")
  for st in{V[i][0]for i in L}:w["1"+st[1:]]=ld("style_"+st)
  w["13"]={"class_type":"EmptySD3LatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}}
  for i in L:
    st,t=V[i];b=str(100+i*10)[:-1]
    im={"clip":["2",0],"vae":["3",0],"image1":["10",0],"image2":["1"+st[1:],0]}
    w[b+"1"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt=STYLE+WHO+t)}
    w[b+"2"]={"class_type":"TextEncodeQwenImageEditPlus","inputs":dict(im,prompt="")}
    w[b+"3"]={"class_type":"KSampler","inputs":{"model":["5",0],"positive":[b+"1",0],"negative":[b+"2",0],"latent_image":["13",0],"seed":8800+i,"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":1.0}}
    w[b+"4"]={"class_type":"VAEDecode","inputs":{"samples":[b+"3",0],"vae":["3",0]}}
    w[b+"5"]={"class_type":"SaveImage","inputs":{"images":[b+"4",0],"filename_prefix":f"wb_s2_lajambe_{i+1:02d}"}}
  json.dump(w,open("comfy/"+out,"w"),ensure_ascii=False,indent=1)
mk([0,1],"amis_s2_lajambe_a.json");mk(list(range(2,10)),"amis_s2_lajambe_b.json")
