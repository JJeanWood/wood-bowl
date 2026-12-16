import json,sys,os
RAW='https://raw.githubusercontent.com/jjeanwood/wood-bowl/main/img/'
REF={'cogneur_m':'humain_s4.jpg','coureur_m':'humain_s1.jpg','passeur_m':'humain_s8.jpg','pilier_m':'pilier_troll1.jpg',
     'cogneur_f':'humain_fs0.jpg','coureur_f':'humain_fs2.jpg','passeur_f':'humain_fs6.jpg','pilier_f':'orque_fs4.jpg'}
POSTE={'cogneur':'a menacing brawler, keep the aggressive look and any spikes on the helmet or shoulder pads',
 'coureur':'a lean, fast runner, slim and agile',
 'passeur':'the team quarterback; if a football is visible keep it, held by bony skeletal fingers',
 'pilier':'a huge, hulking, massive lineman: keep the body exactly as big, wide and heavy as the original, enormous bony shoulders and thick bones'}
tour=int(sys.argv[1]) if len(sys.argv)>1 else 1
def prompt(k):
  p,s=k.split('_');f=s=='f'
  who='her' if f else 'his'
  t=(f"Transform this American football player into an undead skeleton player. Replace {who} face and head with a bare bone skull with glowing green eye sockets and grinning teeth, inside the same helmet. "
     f"{who.capitalize()} neck, arms and hands become bare yellowed bones: no skin and no flesh anywhere. The jersey is the same but slightly torn and dirty. The player is {POSTE[p]}. ")
  if f: t+="Keep her hair, braids and feminine silhouette so she is clearly a woman. "
  t+=("Keep exactly the same art style as the original image: the same fine ink line work, the same subtle shading, the same muted vintage color palette, the same background, framing and pose, "
      "the same helmet design and the same shoulder pads. 1980s trading card illustration. No text, no border, no frame.")
  if tour>=2: t+=(" Important: keep exactly the same close-up head-and-shoulders framing, the same camera distance and the same composition as the original: do not zoom out and do not show more of the body."
                 " Every visible part of the body is bare bone: skull, bony neck vertebrae and collarbones; if hands or arms are visible they are skeletal bones with bony fingers. No skin anywhere."
                 " The picture stays full bleed to the very edges exactly like the original: no border, no frame, no margin, no card edge.")
  return t
for k,img in REF.items():
  W={
   "1":{"class_type":"UnetLoaderGGUF","inputs":{"unet_name":"qwen-image-edit-2511-Q4_K_M.gguf"}},
   "2":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_2.5_vl_7b_fp8_scaled.safetensors","type":"qwen_image","device":"default"}},
   "3":{"class_type":"VAELoader","inputs":{"vae_name":"qwen_image_vae.safetensors"}},
   "4":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["1",0],"lora_name":"Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors","strength_model":1.0}},
   "5":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["4",0],"shift":3.1}},
   "21":{"class_type":"LoadImagesFromFolderKJ","inputs":{"folder":"D:\\Comfy-Desktop\\ComfyUI-Installs\\ComfyUI\\ComfyUI\\models\\wb_ref\\"+k,"width":1024,"height":1024,"keep_aspect_ratio":"crop","image_load_cap":1,"start_index":0,"include_subfolders":False}},
   "6":{"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"prompt":prompt(k),"vae":["3",0],"image1":["21",0]}},
   "7":{"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"prompt":"","vae":["3",0],"image1":["21",0]}},
   "8":{"class_type":"VAEEncode","inputs":{"pixels":["21",0],"vae":["3",0]}},
   "12":{"class_type":"RepeatLatentBatch","inputs":{"samples":["8",0],"amount":2}},
   "9":{"class_type":"KSampler","inputs":{"model":["5",0],"positive":["6",0],"negative":["7",0],"latent_image":["12",0],"seed":31000+tour*100+list(REF).index(k),"steps":4,"cfg":1.0,"sampler_name":"euler","scheduler":"simple","denoise":(0.85 if tour==4 else 1.0)}},
   "10":{"class_type":"VAEDecode","inputs":{"samples":["9",0],"vae":["3",0]}},
   "11":{"class_type":"SaveImage","inputs":{"images":["10",0],"filename_prefix":f"wb_squelette2_{k}" + ("" if tour==1 else f"_t{tour}")}}}
  json.dump(W,open(f'squelette_t{tour}_{k}.json','w'),ensure_ascii=False,indent=1)
