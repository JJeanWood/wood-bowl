# 28/12, 1h (Juju : « que des têtes différentes ») : nouvelles elfes et nouvelles creatures piliers
exec(open('comfy/retro_base.py').read())
from PIL import Image
X="1girl, bishounen, slim, thin, small, cute, child, weapon, choker, kemonomimi, halo, "
G['an']=("masterpiece, best quality, solo, no humans, animal head, huge massive body, ",N0+X+"human face, human skin, bangs, "+N1)
G['ar']=("masterpiece, best quality, solo, monster, huge massive body, ",N0+X+"smooth skin, pale skin, orange skin, "+N1)
G['ho']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, giant, huge massive body, ",N0+X+N1)
G['go']=("masterpiece, best quality, solo, monster, rough ugly face, ",N0+"1girl, pretty, beautiful, cute, bishoujo, child, long eyelashes, lipstick, makeup, small nose, "+N1)
F="fantasy american football player, very wide shoulders, thick neck, bulky, "
Y="1boy, male, man, beard, moustache, old, wrinkles, child, loli, nude, cleavage, revealing clothes, sexy, makeup, "
G['fj']=("masterpiece, best quality, solo, 1girl, 19 years old, young athlete, tough, ",N0+Y+N1)
G['oj']=("masterpiece, best quality, solo, young female orc, 19 years old, tough, ",N0+"beard, moustache, old, wrinkles, child, cute, human skin, nude, cleavage, sexy, makeup, "+N1)
G['gm']=("masterpiece, best quality, solo, monster, male focus, rough ugly face, old, ",N0+"1girl, pretty, beautiful, cute, bishounen, child, long eyelashes, makeup, small nose, "+N1)
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
DE='dark elf, colored skin, dark grey skin, long pointed ears, red eyes, '
NA='dwarf, very stocky short body, round wide face, big round nose, thick eyebrows, thick neck, '
G['br']=("masterpiece, best quality, solo, adult woman, tough, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, human skin, cleavage, sexy, makeup, "+N1)
G['fv']=("masterpiece, best quality, solo, old woman, tough veteran athlete, wrinkles, ",N0+"1boy, male, man, beard, moustache, young, child, pretty, bishoujo, makeup, sexy, cleavage, "+N1)
G['bn']=("masterpiece, best quality, solo, adult woman, tough, stocky, ",N0+"1boy, male, man, beard, moustache, child, cute, bishoujo, slim, thin neck, cleavage, sexy, makeup, "+N1)
G['hj']=(G['hj'][0],G['hj'][1].replace('beard, ',''))
G['na']=("masterpiece, best quality, solo, bara, mature, rough ugly face, ",N0+X+"1girl, pretty, beautiful, bishoujo, bishounen, young, child, long eyelashes, lipstick, makeup, slim, small nose, beard, mustache, stubble, breasts, mouth mask, black mask, covered mouth, clown, red nose, fangs, antenna, "+N1)
G['bn']=(G['bn'][0],G['bn'][1]+', mouth mask, black mask, covered mouth, red nose, clown, fangs, open mouth')
M="mouth mask, black mask, cloth mask, bandana, covered mouth, gas mask, inset border, "
for k in ('h','hj','fj','oj'): G[k]=(G[k][0],M+G[k][1])
G['ol']=("masterpiece, best quality, solo, young female orc, rough ugly face, brutish, wide jaw, tough, ",M+N0+"beard, moustache, old, wrinkles, child, cute, pretty, beautiful, bishoujo, big eyes, long eyelashes, blush, small face, human skin, nude, cleavage, sexy, makeup, "+N1)
B="bare face, visible mouth, "
G['fg']=("masterpiece, best quality, solo, goblin, monster girl, rough ugly face, ",N0+"1boy, beard, child, cute, bishoujo, small nose, human skin, cleavage, sexy, makeup, "+N1)
GO='goblin, colored skin, green skin, very long hooked nose, huge pointed ears, '
for k in ('f','fv','br','bn','na','go','gm','fg'): G[k]=(G[k][0],M+G[k][1])
B="visible mouth, "
VIF=['bright orange','turquoise','bright yellow','hot pink','purple','emerald green','bright red','sky blue']
PALE=('cream','dark grey','mauve','coral orange')

V="(1girl:1.3), female, woman, feminine, androgynous, bishounen, bangs, big eyes, round eyes, small nose, slim, pretty, long eyelashes, lipstick, makeup, breasts, "
G['hm']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, (rugged masculine face:1.2), square jaw, big nose, thick eyebrows, small eyes, thick neck, ",M+V+"child, young, "+N0+N1)
G['jm']=("masterpiece, best quality, solo, 1boy, male focus, bara, young man, (masculine face:1.2), square jaw, thick eyebrows, thick neck, ",M+V+"child, old, wrinkles, beard, "+N0+N1)
G['nz']=("masterpiece, best quality, solo, fantasy dwarf, stout, plump, rough ugly face, ",M+N0+"1girl, pretty, beautiful, bishoujo, bishounen, elf, pointed ears, slim, long face, narrow face, long neck, young, child, long eyelashes, lipstick, makeup, small nose, pointed chin, (beard:1.4), mustache, stubble, facial hair, cleavage, clown, fangs, antenna, "+N1)
D="dark elf, colored skin, dark grey skin, long pointed ears, red eyes, "
W="stocky dwarf, very short, wide square jaw, wide round face, double chin, big bulbous nose, very thick eyebrows, thick neck, clean-shaven, "
Z="goblin, colored skin, green skin, (very long hooked crooked nose:1.4), huge pointed ears, wrinkled ugly face, sharp chin, yellow eyes, "
G['gb']=("masterpiece, best quality, solo, monster, goblin, rough ugly face, ",M+N0+"(1girl:1.3), pretty, beautiful, cute, bishoujo, bishounen, bangs, big eyes, small nose, round face, long eyelashes, lipstick, makeup, human, beard, child, "+N1)

G['xa']=("masterpiece, best quality, solo, no humans, furry, anthro, animal head, huge massive body, very wide shoulders, ",N0+X+"human face, human skin, two heads, "+N1)
G['nn']=("masterpiece, best quality, solo, 1boy, male focus, bara, fantasy dwarf, stocky, (rugged ugly face:1.2), ",M+V+"child, young, pointed ears, elf, "+N0+N1)

SO="multiple people, two people, second face, face on helmet, reflection, "
G['mv']=("masterpiece, best quality, solo, 1boy, male focus, bara, adult man, (rugged masculine face:1.2), square jaw, sharp cheekbones, thick neck, ",SO+M+V+"child, old, beard, "+N0+N1)
G['ef']=("masterpiece, best quality, solo, 1girl, 21 years old, athlete, fierce, strong neck, dynamic angle, dramatic shading, detailed armor, ",SO+M+N0+"1boy, male, beard, moustache, old, child, loli, cute, blush, round face, huge eyes, flat color, plain clothes, nude, cleavage, sexy, makeup, lipstick, "+N1)

FE="(1girl, female, woman, feminine:1.4), (breasts:1.4), eyelashes, makeup, pretty, cute, hair, bangs, "
G['el']=("masterpiece, best quality, solo, male focus, bara, no humans, furry male, anthro, animal head, huge massive muscular body, very wide shoulders, dramatic shading, detailed armor, ",SO+FE+M+N0+X+"human face, human skin, two heads, "+N1)
G['mo']=("masterpiece, best quality, solo, male focus, bara, monster, no humans, huge massive muscular body, very wide shoulders, dramatic shading, detailed armor, ",SO+FE+M+N0+X+"human skin, smooth skin, two heads, "+N1)
G['gt']=("masterpiece, best quality, solo, 1boy, male focus, bara, giant, huge massive body, (rugged masculine face:1.2), thick neck, very wide shoulders, dramatic shading, ",SO+FE.replace("hair, bangs, ","")+M+N0+N1)
A="elf, fair skin, long pointed ears, "
P=[
('E1','ef',A+"long black hair in high ponytail, green eyes, sharp eyebrows, cocky smirk, "+F+"purple jersey with silver trim, silver shoulder pads",'bright yellow'),
('E2','ef',"elf, dark brown skin, long pointed ears, long white dreadlocks, golden eyes, golden face paint, determined look, "+F+"golden shoulder pads, dark blue jersey",'turquoise'),
('E3','ef',A+"short messy pink hair, undercut, ear piercings, grey eyes, tongue out, daring grin, "+F+"black football helmet with pink stripe, black jersey",'emerald green'),
('E4','ef',A+"very long wavy red hair, green eyes, leaf crown, calm stern look, holding football ball, "+F+"wooden shoulder pads with leaves, dark green jersey",'bright orange'),
('E5','ef',"elf, tanned skin, long pointed ears, two brown braids with feathers, amber eyes, red war paint, fierce scowl, "+F+"leather football helmet with feathers, brown jersey with red trim",'sky blue'),
('E6','ef',A+"short blue hair, big round goggles on forehead, freckles, playful grin, holding football ball, "+F+"white jersey with blue trim, white shoulder pads",'bright red'),
('E7','ef',A+"platinum blonde hair in a bun, violet eyes, scar across nose, icy glare, "+F+"white football helmet with golden wings, white jersey with golden trim",'purple'),
('E8','ef',"elf, olive skin, long pointed ears, curly dark brown hair, brown eyes, laughing, missing tooth, "+F+"yellow football helmet with black stripe, yellow jersey",'hot pink'),
('minotaure3','el',"minotaur, white bull head, white fur, blue eyes, golden nose ring, huge curved horns, stern look, "+F+"golden shoulder pads, dark blue jersey",'bright orange'),
('minotaure4','el',"minotaur, highland cow head, long shaggy ginger fur, fringe over eyes, wide horns, snorting, "+F+"brown leather football helmet, green jersey",'bright yellow'),
('minotaure5','el',"minotaur, grey bull head, one broken horn, scars, one eye closed, angry, open mouth, "+F+"rusty iron shoulder pads with spikes, purple jersey",'emerald green'),
('gargouille3','mo',"gargoyle, (light grey stone skin:1.3), cracks, moss, lion face, stone mane, glowing green eyes, small stone wings, "+F+"dark green jersey, stone shoulder pads",'bright orange'),
('gargouille4','mo',"gargoyle, (reddish brown stone skin:1.2), long beak face, ram horns, glowing yellow eyes, bat wings behind, grin, "+F+"bronze shoulder pads, black jersey",'turquoise'),
('cerf3','el',"moose head, dark brown fur, huge wide palmate antlers, big droopy muzzle, sleepy confident look, "+F+"red football helmet, red jersey with white trim",'bright yellow'),
('crapaud3','mo',"toad man, orange warty skin, wide mouth, huge golden eyes, black spots, grumpy, no neck, fat, "+F+"tiny blue football helmet on top of head, blue jersey",'emerald green'),
('troll3','mo',"troll, colored skin, blue skin, very long drooping nose, orange mohawk, big lower fangs, long pointed ears, goofy grin, "+F+"bone shoulder pads, brown jersey",'bright yellow'),
('ours3','el',"polar bear head, white fur, black nose, small dark eyes, scar over eye, roaring, open mouth, fangs, "+F+"ice blue football helmet, dark blue jersey",'bright orange'),
('sanglier3','el',"warthog head, pig snout, grey skin, ginger mane, four huge curved tusks, one eye patch, mean grin, "+F+"iron shoulder pads, orange jersey",'turquoise'),
('ogre3','mo',"ogre, colored skin, yellow ochre skin, bald, huge lower jaw, two fangs, big belly, single topknot, laughing, "+F+"wooden plank shoulder pads, purple jersey",'emerald green'),
('golem3','mo',"golem, body made of red clay bricks, brick face, square head, glowing blue eyes, stern, "+F+"stone shoulder pads with moss, white jersey",'bright yellow'),
('geant3','gt',"bald head, long braided blonde moustache, scar, tattoo on scalp, small eyes, stern scowl, "+F+"iron bucket football helmet, brown fur collar, red jersey",'turquoise'),
('arbre3','mo',"treant, (face made of white birch bark:1.3), wooden face, orange autumn leaves growing on head, glowing amber eyes, mushrooms on shoulders, grumpy, "+F+"dark blue jersey",'sky blue'),
('ours4','el',"giant panda head, black and white fur, black eye patches, bored tough look, bamboo in mouth, "+F+"black shoulder pads, red jersey",'bright yellow'),
]
lot([('%s%s'%(n,v),99700+i*11+j,k,t,f) for i,(n,k,t,f) in enumerate(P) for j,v in enumerate('ab')],'rs5')
