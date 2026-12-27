# LA recette des préférés de Juju (illustDipity v1.0, SDXL). lot([(nom, graine, genre, traits, fond)], sortie)
import json
ST=", upper body portrait, three-quarter view, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, plain flat %s background"
N0="lowres, blurry, bad anatomy, extra limbs, deformed, watermark, text, letters, numbers, logo, signature, border, frame, card, badge, "
N1="nsfw, photo, 3d, realistic, smooth, glossy, gradient, stadium, detailed background"
G={
 'h':("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, masculine, ",N0+"1girl, female, woman, feminine, androgynous, bishounen, child, young, teenager, long eyelashes, breasts, makeup, "+N1),
 'hj':("masterpiece, best quality, solo, 1boy, male focus, masculine, ",N0+"1girl, female, woman, feminine, androgynous, bishounen, child, old, wrinkles, beard, long eyelashes, breasts, makeup, "+N1),
 'g':("masterpiece, best quality, solo, 1boy, male focus, ",N0+"1girl, female, woman, feminine, child, long eyelashes, "+N1+", muscular, tall"),
 'f':("masterpiece, best quality, solo, 1girl, adult woman, tough female athlete, broad shoulders, strong, ",N0+"1boy, male, man, beard, moustache, child, loli, teenager, nude, cleavage, revealing clothes, sexy, lingerie, makeup, "+N1),
 'c':("masterpiece, best quality, solo, male focus, ",N0+"1girl, female, woman, human, human face, child, "+N1),
}
def lot(P,sortie,ckpt="illustdipity_v10.safetensors"):
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":ckpt}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":1024,"height":1024,"batch_size":1}}}
    for k,(a,n) in G.items():
        if any(p[2]==k for p in P): g["2"+k]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":n}}
    for i,(nom,s,k,t,fond) in enumerate(P):
        b=str(10*(i+1))
        g[b+'1']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":G[k][0]+t+ST%fond}}
        g[b+'2']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'1',0],"negative":["2"+k,0],"latent_image":["3",0],"seed":s,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
        g[b+'3']={"class_type":"VAEDecode","inputs":{"samples":[b+'2',0],"vae":["1",2]}}
        g[b+'4']={"class_type":"SaveImage","inputs":{"images":[b+'3',0],"filename_prefix":"wb_%s_%s"%(sortie,nom)}}
    json.dump(g,open('comfy/%s.json'%sortie,'w'));print(sortie,len(P))
