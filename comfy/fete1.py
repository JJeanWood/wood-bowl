# 01/01/2027 : la photo de la bonne année des Guiboles. Chaque joueur EN ENTIER, seul sur fond uni, vu un peu d'en dessous ; on découpe et on assemble ensuite (fete_monter.py).
import json,sys
ST=", full body, head to toe, standing, slightly from below, low angle, looking at viewer, happy smile, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone shading, flat colors, plain flat %s background, simple background"
BAS=", white football pants, black cleats, "
N="lowres, blurry, bad anatomy, bad hands, extra fingers, extra arms, extra legs, extra limbs, deformed, watermark, text, letters, numbers, logo, signature, border, frame, speech bubble, multiple views, reference sheet, cropped, cropped legs, out of frame, weapon, sword, shield, nsfw, photo, 3d, realistic, detailed background, stadium, scenery, ink splatter, "
H=("masterpiece, best quality, solo, 1boy, male focus, ",N+"1girl, female, woman, breasts, makeup, child")
F=("masterpiece, best quality, solo, 1girl, tough female athlete, ",N+"1boy, male, beard, cleavage, bare midriff, revealing clothes, sexy, child, loli")
HA="hands on own hips"; UP="one fist raised high in celebration, other hand on hip"; X="arms crossed"; V="both fists raised in the air, cheering, open mouth smile"
P={
'jambe':(H,"young athletic man, messy dark brown hair, blue eyes, freckles, open dark red and gold football helmet, dark red football jersey, dark red shoulder pads"+BAS+"holding a green champagne bottle with both hands in front of chest, champagne bottle popping open, cork flying, white foam spraying upward, laughing","light blue",6),
'frida':(F,"stout muscular dwarf woman, short and wide, broad face, big nose, long bright red braids, pink football helmet with white visor, pink football jersey, big pink shoulder pads"+BAS+UP+", big toothy grin","light green",3),
'evandra':(F,"elf woman, pointed ears, short dark grey bob hair, blue eyes, no helmet, small bandage on cheek, teal football jersey with dark red collar"+BAS+HA,"yellow",3),
'steph':(H,"elf man, pointed ears, messy dark teal hair, stubble, black football helmet with brown stripe, teal football jersey, brown shoulder pads"+BAS+V,"orange",3),
'petard':(H,"small skinny goblin, green skin, big pointed ears, long nose, black eyepatch, spiked grey metal helmet, white football jersey with blue sleeves"+BAS+UP+", wide mischievous grin, short stature","orange",4),
'lily':(F,"elf woman, pointed ears, wavy black hair, bright teal football helmet, teal football jersey, teal and purple shoulder pads"+BAS+V,"pink",3),
'urzha':(F,"tall muscular orc woman, green skin, orange eyes, small tusks, long black braids, silver helmet with tall black feather crest, red stripe on cheek, white and gold shoulder pads, white football jersey"+BAS+X,"light blue",3),
'gilou':(H,"stout dwarf man, short and wide, huge braided red beard, red moustache, big nose, black football helmet with white stripe, dark green football jersey, black shoulder pads"+BAS+HA+", short stature","light blue",3),
'laeia':(F,"elf woman, pointed ears, long flowing white hair, blue eyes, freckles, dark green and gold football helmet, dark green football jersey, green and gold shoulder pads"+BAS+UP,"pink",3),
'jojo':(F,"young athlete, short teal hair, teal eyes, freckles, tomboy, teal football helmet with white stripes, teal football jersey with long sleeves and high collar, teal shoulder pads"+BAS+HA,"light yellow",3),
'nakka':(F,"small goblin woman, green skin, big pointed ears, green hair, red eyes, big gold hoop earrings, blue baseball cap, purple headphones around neck, purple football jersey"+BAS+"one fist raised high, other hand on hip, grin, short stature","yellow",4),
'mathieu':(H,"adult man, big black handlebar moustache, black hair, blue football helmet with white stripe, blue football jersey, black and blue shoulder pads"+BAS+V,"orange",3),
'gorbag':(H,"huge muscular orc, green skin, big lower tusks, black football helmet with small horns, blue football jersey, brown shoulder pads"+BAS+UP+", toothy grin, giant","light yellow",3),
'lirian':(H,"old elf man, pointed ears, long white hair, long white beard, golden laurel crown with red gem, green and gold football jersey, green shoulder pads"+BAS+X+", kind smile","orange",3)}
def graphe(noms,sortie,seed,mult=1):
    T=lambda t:{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}}
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":832,"height":1216,"batch_size":1}}}
    c=0
    for i,n in enumerate(noms):
        K,t,fond,nb=P[n];k=str(100*(i+1));g[k+'p']=T(K[0]+t+ST%fond);g[k+'n']=T(K[1])
        for s in range(nb*mult):
            a=k+'_%d'%s;c+=1
            g[a+'k']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[k+'p',0],"negative":[k+'n',0],"latent_image":["3",0],"seed":seed+100*i+s,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
            g[a+'v']={"class_type":"VAEDecode","inputs":{"samples":[a+'k',0],"vae":["1",2]}}
            g[a+'s']={"class_type":"SaveImage","inputs":{"images":[a+'v',0],"filename_prefix":"wb_%s_%s%s"%(sortie,n,'abcdefghijkl'[s])}}
    json.dump(g,open('comfy/%s.json'%sortie,'w'));print(sortie,c)
if __name__=='__main__':
    L=list(P);graphe(L[:5],'fe1a',20270,1);graphe(L[5:],'fe1b',30270,1)
