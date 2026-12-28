# 28/12, 17h52 (Juju : « refais tout en autonomie ») : les grandes scènes des plans de jeu dans la recette des cartes (illustDipity, de zéro). + les portraits trop ombrés.
exec(open('comfy/menage.py').read().split("if __name__")[0])
import json
SF=", (dynamic action scene:1.2), full body, wide shot, foreshortening, dramatic shading, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, speed lines, rough ink texture, grainy offset print, muted retro color palette, flat colors, simple graphic %s background"
SN="lowres, blurry, bad anatomy, bad hands, extra limbs, extra arms, fused bodies, deformed, watermark, text, letters, logo, signature, border, frame, photo, 3d, realistic, smooth, glossy, painting, nsfw, nude, cleavage, sexy, revealing clothes, child, loli, chibi, close-up, portrait, gun, blood, mecha, "
FU="fantasy american football players, football uniforms, big rounded shoulder pads, football helmets, "
S={
'ballet':("2boys, 1girl, three elf athletes, long pointed ears, long blond hair, leaping gracefully together in the air, passing a football between them, "+FU+"sky blue jerseys",'sky blue'),
'curee':("4boys, pack of orcs, green skin, tusks, roaring, charging toward viewer, hunting, "+FU+"red jerseys, spiked shoulder pads",'bright red'),
'verrou':("3boys, three stocky bearded dwarves, side by side, arms locked together like a wall, big round wooden shields, stubborn frown, "+FU+"steel blue jerseys",'steel blue'),
'septieme':("1boy, human football player from behind, both fists raised, helmet under stadium lights, huge cheering crowd silhouettes in the stands, flags, confetti, "+FU+"golden jersey",'golden yellow'),
'ombres':("1boy, male focus, dark elf, dark grey skin, white hair, red eyes, crouching in the shadows on a rooftop, dagger, evil smirk, huge full moon, football helmet, black shoulder pads, purple jersey",'dark purple'),
'nuee':("4boys, gang of goblins, green skin, long noses, huge pointed ears, laughing, running toward viewer, one goblin holding a round black bomb with lit fuse, smoke, "+FU+"mismatched jerseys",'lime green'),
'belier':("1boy, male focus, huge muscular horned minotaur, bull head, charging head down with shoulder first, smashing through a wooden wall, flying planks and debris, "+FU+"brown jersey",'bright orange'),
'commando':("3boys, three lean runners sprinting at full speed in a line, lightning bolts, dust, football tucked under arm, fierce, "+FU+"orange jerseys",'orange'),
'academie':("2boys, 1girl, three young rookies, 19 years old, smiling, running together, energetic, clean uniforms, "+FU+"green jerseys",'emerald green'),
'lecture':("1boy, male focus, human quarterback, pointing finger forward, one eye glowing, thinking, chalk arrows and circles tactical diagram behind him, holding football, "+FU+"teal jersey",'teal'),
'vieillegarde':("3boys, three old veterans, white beards, wrinkles, scars, eyepatch, walking slowly toward viewer side by side, calm and menacing, hourglass, "+FU+"worn brown jerseys",'beige orange'),
'pacte':("2boys, a small goblin and a huge orc shaking hands, green skin, sly grins, whispering conspirators, goblin with long nose hiding a club behind back, "+FU+"olive jerseys",'mustard yellow'),
'troupeau':("2boys, two gigantic beasts charging side by side, a horned minotaur and a huge troll, ground cracking under feet, dust clouds, "+FU+"brown jerseys",'warm brown orange'),
'chaos':("3boys, wild brawl, orc and goblin and human tumbling in a big cartoon fight cloud, two giant dice flying in the air, stars, crazy grins, "+FU+"mismatched jerseys",'hot pink and purple'),
'orchestre':("1boy, male focus, human quarterback as orchestra conductor, arms wide open, holding conductor baton, football spinning in the air, musical notes swirling, "+FU+"golden jersey",'golden yellow'),
'pelote':("4boys, players standing in a circle passing a football around, exhausted opponent in the middle on his knees tongue out, "+FU+"green jerseys",'grass green'),
'feinte':("2boys, one lean runner dodging sideways with a sly smile, big opponent falling flat on his face missing the tackle, afterimage, "+FU+"blue jersey",'royal blue'),
'capitaine':("1boy, male focus, heroic captain, armband with star, standing tall, fist raised, shouting, teammates behind him in silhouette, waving flag, "+FU+"red jersey",'bright red'),
'banc':("4boys, substitutes sitting on a long wooden bench, singing loudly, mouths open, beer mugs, banging on the bench, scarf, happy, musical notes, "+FU+"orange jerseys",'coral orange'),
'catapulte':("2boys, a huge orc throwing a small goblin through the air like a ball, goblin flying with arms forward screaming, green skin, motion lines, "+FU+"yellow jerseys",'bright yellow'),
'bouclier':("2boys, two huge armored ogres standing side by side protecting a small player behind them, giant steel shields, impact sparks, grey skin, "+FU+"steel jerseys",'steel blue grey'),
'cousins':("2boys, a blond elf in white and a dark elf with white hair and dark grey skin, back to back, glaring at each other over shoulder, rivals, both holding footballs, long pointed ears, "+FU+"one blue jersey one purple jersey",'split blue and purple'),
}
def scenes(cles,vs,sortie,g0):
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"3":{"class_type":"EmptyLatentImage","inputs":{"width":1152,"height":896,"batch_size":1}},"2":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":SN}}}
    i=0
    for k in cles:
        t,f=S[k]
        for v in vs:
            i+=1;b=str(10*i)
            g[b+'1']={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":"masterpiece, best quality, "+t+SF%f}}
            g[b+'2']={"class_type":"KSampler","inputs":{"model":["1",0],"positive":[b+'1',0],"negative":["2",0],"latent_image":["3",0],"seed":g0+i*17,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":1.0}}
            g[b+'3']={"class_type":"VAEDecode","inputs":{"samples":[b+'2',0],"vae":["1",2]}}
            g[b+'4']={"class_type":"SaveImage","inputs":{"images":[b+'3',0],"filename_prefix":"wb_%s_%s%s"%(sortie,k,v)}}
    json.dump(g,open('comfy/%s.json'%sortie,'w'));print(sortie,i)
if __name__=='__main__':
    scenes(list(S),'abc','sc1',812000)
    T="holding nothing, light and shadow in two flat tones, clean flat colors, "
    P=[(146,'f',"dark elf, colored skin, dark grey skin, long white ponytail, red eyes, black lips, long pointed ears, cold smirk, "+C("purple")+"purple jersey, purple shoulder pads",'hot pink'),
    (305,'mo',"ogre, colored skin, brownish grey skin, bald, pig nose, pointed ears, huge lower jaw with two short tusks, grumpy frown, tiny dark red football helmet on top of head, "+U+"dark red jersey",'bright yellow'),
    (306,'mo',"ogre, colored skin, grey skin, bald, tiny orange football helmet on top of head, huge jaw, lower tusks, pointed ears, scars, dumb grumpy frown, "+U+"orange jersey, orange shoulder pads",'turquoise'),
    (307,'el',"brown bear head, bear ears, thick brown fur, light muzzle, big black nose, small grumpy eyes, closed mouth, dark brown football helmet, "+U+"brown jersey, brown leather shoulder pads",'sky blue'),
    (312,'mo',"old troll, colored skin, grey green skin, big bumpy nose, long pointed ears, moss green beard, thick eyebrows, crooked teeth, cunning grimace, small dark football helmet, crossed arms, "+U+"patched brick red jersey",'bright orange'),
    (296,'mo',"giant toad, bullfrog, very wide mouth turned down, bulging golden eyes on top of head, warts, olive green skin, huge pale throat, obese, sulky, tiny yellow football helmet on top of head, "+U+"yellow jersey, yellow shoulder pads",'bright red')]
    lot([('%d%s'%(n,v),296000+n*10+j,g,T+t,f) for n,g,t,f in P for j,v in enumerate('abcd')],'sc1p')
