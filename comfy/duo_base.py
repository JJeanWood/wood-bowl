# 31/12 : scènes à DEUX légendes des copains. Un texte par moitié d'image (ConditioningSetAreaPercentage) + un texte commun. illustDipity, 1216 x 832.
import json
ST=", 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, rough ink texture, grainy offset print, muted retro color palette, dramatic shading, plain flat %s background"
NEG="lowres, blurry, bad anatomy, bad hands, extra fingers, fused fingers, extra arms, extra limbs, deformed, watermark, text, letters, numbers, logo, signature, border, frame, speech bubble, 1girl, female, woman, feminine, bishounen, child, breasts, makeup, kiss, romantic, nsfw, photo, 3d, realistic, glossy, detailed background, stadium, flag"
Q="masterpiece, best quality, "
P={
'jambe':"young athletic man, messy dark brown hair, blue eyes, freckles, wearing red and gold football helmet with gold metal face guard, red football jersey, black shoulder pads, charismatic smirk",
'hugo':"burly mature man, big messy curly black hair, no helmet, round wire glasses, black moustache, small black goatee, long sideburns, brown eyes, teal football jersey with orange collar, big dark spiked shoulder pads, confident smile",
'toy':"huge muscular green orc, green skin, short black hair, no helmet, big lower tusks, scarred bare shoulders, red and black striped sleeveless football jersey, brown leather shoulder straps",
'corbak':"huge muscular green orc, green skin, tall black mohawk, shaved tattooed sides of head, black beard, small tusks, red laced football jersey, big black spiked shoulder pads",
'grex':"chaos demon, pale grey cracked skin with glowing orange cracks, glowing orange eyes, huge black curved horns, black spiked helmet, wide sharp toothed grin, ragged purple football jersey, black spiked shoulder pads",
'vael':"dark elf man, dark grey skin, long pointed ears, long straight black hair, red eyes, black football helmet with red stripe and black metal face guard, dark red football jersey, sly smile",
}
def lot(S,sortie,w=1216,h=832,n=3,seed=0):
    """S : [(nom, gauche, droite, action commune, ajout gauche, ajout droite, fond)]"""
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":w,"height":h,"batch_size":1}},"2":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NEG}}}
    for i,(nom,a,b,act,xa,xb,fond) in enumerate(S):
        k='%d'%(100*(i+1));T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
        g[k+'a']=T(Q+"2boys, male focus, bara, "+act+", upper body, looking at viewer"+ST%fond)
        for c,q,x,o in (('b',a,xa,0),('c',b,xb,.48)):
            g[k+c]=T(Q+P[q]+", "+x+ST%fond)
            g[k+c+'s']={"class_type":"ConditioningSetAreaPercentage","inputs":{"conditioning":[k+c,0],"width":.52,"height":1.0,"x":o,"y":0,"strength":1.0}}
        g[k+'d']={"class_type":"ConditioningCombine","inputs":{"conditioning_1":[k+'bs',0],"conditioning_2":[k+'cs',0]}}
        g[k+'e']={"class_type":"ConditioningCombine","inputs":{"conditioning_1":[k+'a',0],"conditioning_2":[k+'d',0]}}
        for j in range(n):
            g[k+'k%d'%j]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[k+'e',0],"negative":["2",0],"latent_image":["3",0],"seed":seed+i*100+j,"steps":30,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
            g[k+'v%d'%j]={"class_type":"VAEDecode","inputs":{"samples":[k+'k%d'%j,0],"vae":["1",2]}}
            g[k+'s%d'%j]={"class_type":"SaveImage","inputs":{"images":[k+'v%d'%j,0],"filename_prefix":"wb_%s_%s%s"%(sortie,nom,'abcdef'[j])}}
    json.dump(g,open('comfy/%s.json'%sortie,'w'));print(sortie,len(S)*n)
