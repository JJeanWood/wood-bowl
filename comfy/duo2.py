# Scène entière dessinée d'un coup, sans gabarit ; les visages viennent après.
import json,sys
ST=", upper body, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, muted retro color palette, detailed uniforms, fabric folds, dramatic shading, dynamic angle, from slightly below, night sky with fireworks background, confetti"
A="masterpiece, best quality, 2boys, male focus, masculine, "
P=[A+"two american football players side by side, on the left a muscular veteran with brown hair in a dark red football helmet with gold face guard, dark red jersey, huge dark red shoulder pads, his arm around the shoulders of his teammate, holding a champagne flute glass toward viewer in his other hand, outstretched arm, foreshortening, toast, proud grin, on the right a younger male rookie with short teal hair in a teal football helmet with white face guard, teal jersey, teal and white shoulder pads, confident grin, mentor and rookie",
A+"veteran football player presenting his young male teammate to the viewer, hand on his shoulder, raising a champagne flute toward viewer, left player: dark red and gold football helmet, dark red jersey and shoulder pads, brown hair, wink, right player: teal and white football helmet, teal jersey and shoulder pads, teal hair, freckles, arms crossed, smile, brothers in arms, celebration"]
N="lowres, blurry, bad anatomy, bad hands, extra fingers, fused fingers, extra arms, extra limbs, deformed, watermark, text, letters, logo, signature, border, multiple views, weapon, nsfw, photo, 3d, realistic, 1girl, female, breasts, makeup, lipstick, chibi, big head, yaoi, kiss, blush, hug from behind, 3boys, crowd, two glasses, mask, closed helmet, ink splatter, same color uniforms"
g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"n":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":N}},"e":{"class_type":"EmptyLatentImage","inputs":{"width":1216,"height":960,"batch_size":1}}}
for i,t in enumerate(P):
    g["p%d"%i]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t+ST}}
    for j in range(6):
        k="%d%d"%(i,j);g["k"+k]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":["p%d"%i,0],"negative":["n",0],"latent_image":["e",0],"seed":9100+20*i+j,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1}}
        g["v"+k]={"class_type":"VAEDecode","inputs":{"samples":["k"+k,0],"vae":["1",2]}};g["s"+k]={"class_type":"SaveImage","inputs":{"images":["v"+k,0],"filename_prefix":"wb_duo2_%s%d"%("xy"[i],j)}}
json.dump(g,open('comfy/duo2.json','w'))
