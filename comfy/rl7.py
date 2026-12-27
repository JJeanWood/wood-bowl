# reprises : visages de brute (sans « 1girl », qui embellit) et vraies têtes d'animaux (« no humans, animal head »)
exec(open('comfy/retro_base.py').read())
X="prison, jail, cage, choker, visor cap, cute, "
G['br']=("masterpiece, best quality, solo, bara, mature, rough ugly face, ",N0+X+"1girl, pretty, beautiful, bishoujo, bishounen, young, child, long eyelashes, lipstick, makeup, slim, small nose, beard, mustache, stubble, breasts, "+N1)
G['an']=("masterpiece, best quality, solo, no humans, furry, anthro, animal head, ",N0+X+"1girl, 1boy, human, human face, human nose, human skin, hair, bangs, eyelashes, kemonomimi, child, mask, weapon, "+N1)
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
P=[
(195,'br',"stocky dwarf, wide square jaw, big bulbous nose, very thick red eyebrows, thick neck, wrinkles, scars, two long thick red braids, clean-shaven, earrings, "+F+"battered pink football helmet with white stripe and face mask, pink jersey, menacing smirk",'sky blue'),
(244,'br',"goblin hag, scrawny, bright green skin, huge pointed ears, very long hooked nose with wart, wrinkles, sharp crooked teeth, long messy curly dark brown hair, hoop earrings, no helmet, holding a football helmet, "+F+"orange jersey, nasty scheming grin",'orange'),
(291,'c',"ent, living tree monster, face carved in tree trunk, brown bark skin, wooden face, cracks in wood, mouth made of wood, moss beard, leaves and twigs growing from head, glowing green eyes, no human skin, "+F+"old green football helmet covered in moss, wooden shoulder pads, brown jersey, grumpy",'mustard yellow'),
(293,'an',"stag, realistic deer head, long brown muzzle, black wet nose, dark deer eyes on the side, big antlers, deer ears, white throat fur, thick neck, "+F+"green football helmet, iron shoulder pads, white and green jersey, proud",'green'),
(296,'an',"giant toad, bullfrog, wide flat toad head, very wide closed mouth turned down, bulging golden eyes on top of head, warts, olive green slimy skin, huge pale throat, obese, "+F+"tiny yellow football helmet on top of head, yellow jersey, sulky bored",'dark red'),
(311,'br',"troll, colored skin, green skin, dark green skin, huge round nose, big lower jaw, crooked teeth, pointed hairy ears, warts, very wide shoulders, huge muscular, "+F+"battered blue football helmet with face mask, blue jersey with patches, stupid nasty grin",'cream'),
]
lot([('%d%s'%(n,v),66000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abc')],'rl7')
