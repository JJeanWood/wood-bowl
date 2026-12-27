# Les 45 autres « à redessiner » du tri, DE ZÉRO, 4 graines, fonds de couleur vive ; cinq fichiers rz3 à rz7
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
P=[
(18,'f',"short black bob hair, green eyes, mouthguard, confident, "+F+"black football helmet with green stripe and face mask, black jersey",'mint green'),
(23,'fv',"old woman, 60 years old, messy grey hair, wrinkles, bandage on nose, stern stare, no helmet on head, holding a blue football helmet, "+F+"blue jersey",'teal'),
(41,'h',"slicked back dark hair, short beard, mouthguard, wrinkles on forehead, smug, no helmet on head, holding an orange and blue football helmet, "+F+"brown jersey",'mustard yellow'),
(63,'br',"female orc, long wavy white hair, colored skin, pale green skin, small tusks, pointed ears, black eye bruise, cold stare, no helmet on head, holding a purple football helmet, "+F+"purple jersey",'pink'),
(88,'h',"orc, colored skin, green skin, large tusks, reddish hair, wrinkles, pointed ears, disgusted grimace, "+F+"brown football helmet with purple stripe and face mask, brown jersey",'dark grey'),
(102,'fj',"elf, long pointed ears, auburn hair in messy bun, brown eyes, serious stare, no helmet on head, holding a white football helmet, "+F+"white and black jersey",'dark grey'),
(103,'fj',"elf, long pointed ears, long red braid, freckles, stubborn pout, no helmet on head, holding a dark teal football helmet with red stripe, "+F+"dark teal jersey",'orange'),
(112,'f',"elf, long pointed ears, two long grey braids, golden tan skin, neck tattoo, calm, "+F+"dark orange football helmet with yellow stripe and face mask, orange jersey",'pink'),
(120,'hj',"young elf, 19 years old, long pointed ears, long blonde hair, confident smile, "+F+"black and blue open football helmet, blue jersey",'dark grey'),
(121,'hj',"young elf, 19 years old, long pointed ears, long light brown hair, winking, one eye closed, cheeky smile, "+F+"yellow and blue football helmet, yellow jersey",'pink'),
(128,'h',"elf, long pointed ears, red mohawk crest on helmet, long red hair, serious stare, "+F+"dark teal football helmet, dark teal jersey with orange trim",'dark grey'),
(129,'h',"elf, long pointed ears, long light brown hair, screaming, angry war cry, neck tattoo, "+F+"white football helmet with dark stripe and face mask, white jersey",'dark grey'),
(130,'h',"elf, long pointed ears, spiky ginger hair, stubble, wrinkles, weary tough stare, no helmet on head, holding a dark blue football helmet, "+F+"dark blue jersey with orange numbers",'red'),
(131,'h',"elf, long pointed ears, short dark hair, smug raised eyebrow, "+F+"orange football helmet with white stripe and face mask, orange jersey with black trim",'teal'),
(145,'fj',DE+"messy short blue hair, neck tattoo, playful smirk, "+F+"dark red football helmet with light blue stripe and light blue face mask, dark red jersey",'pink'),
(152,'f',"dark elf, colored skin, blue grey skin, messy dark blue hair, red eyes, nose ring, long pointed ears, wicked smirk, no helmet, "+F+"dark blue shoulder pads, brown jersey",'mustard yellow'),
(159,'fv',DE+"long messy grey hair, snarling, clenched teeth, hateful stare, "+F+"hot pink football helmet with orange stripe and face mask, hot pink jersey",'orange'),
(161,'hj',"young dark elf, 19 years old, colored skin, blue grey skin, red mohawk and red hair, red eyes, long pointed ears, cocky smirk, "+F+"light blue football helmet with black stripe and face mask, light blue jersey",'dark grey'),
(162,'hj',"young "+DE+"19 years old, black dreadlocks, bandage on nose, aggressive clenched teeth, "+F+"red football helmet with white stripe and face mask, red jersey",'cream'),
(167,'h',DE+"curly dark brown hair, black eye paint, screaming, angry war cry, "+F+"dark blue football helmet with red stripe and face mask, dark blue jersey",'teal'),
(168,'h',DE+"long black dreadlocks, lip ring, cold stern stare, no helmet on head, holding a hot pink football helmet, "+F+"hot pink jersey with orange numbers",'dark grey'),
(176,'h',"dark elf, colored skin, blue grey skin, black slicked back hair, red eyes, long pointed ears, neck tattoo, charming smirk, no helmet on head, holding a dark blue football helmet, "+F+"dark blue jersey",'teal'),
(178,'h',"old "+DE+"grey hair, two grey braids, short grey beard, wrinkles, screaming, "+F+"battered dark blue football helmet with green stripe and face mask, dark blue jersey",'sky blue'),
(179,'h',"old "+DE+"swept back grey hair, deep wrinkles, lip ring, weary cold stare, no helmet on head, holding a purple football helmet, "+F+"purple jersey",'dark grey'),
(180,'h',"old "+DE+"short grey hair, grey stubble, deep wrinkles, scars, calm menacing stare, "+F+"dark red football helmet with black stripe and face mask, dark red jersey",'mauve'),
(190,'fj',NA+"freckles, chubby cheeks, two long thick ginger braids, proud smile, no helmet on head, holding a red football helmet, "+F+"brown leather shoulder pads, dark red jersey",'mint green'),
(191,'fj',"dwarf, stocky, round wide face, big round nose with bandage, freckles, thick eyebrows, two black braids, thick neck, grumpy, "+F+"dark blue football helmet with orange stripe and face mask, dark blue jersey with orange trim",'yellow'),
(196,'bn',NA+"two brown braids, mocking smile, "+F+"dark blue football helmet with purple stripe and face mask, dark blue jersey",'mustard yellow'),
(198,'na',"stocky dwarf, very short, wide square jaw, wide round face, big bulbous nose, very thick brown eyebrows, thick neck, freckles, scars, two long thick brown braids, clean-shaven, earrings, furious snarl, clenched teeth, "+F+"battered golden yellow football helmet with teal stripe and face mask, yellow jersey with green trim",'mint green'),
(202,'fv',NA+"two long grey braids, dark circles under eyes, amused smile, "+F+"black football helmet with white stripe and face mask, dark blue jersey",'red'),
(203,'fv',NA+"black bangs, two grey braids, black eye bruise, disgusted grimace, "+F+"orange football helmet with pink stripe, orange jersey",'coral orange'),
(208,'hj',NA+"young dwarf man, 20 years old, short red beard, bandage on nose, big friendly grin, "+F+"dark red football helmet with purple stripe, red jersey",'cream'),
(211,'h',NA+"long thick brown beard, brown braids, shouting, "+F+"red orange football helmet with blue stripe, teal shoulder pads, orange jersey",'coral orange'),
(212,'h',"old "+NA+"very long braided white beard, blue eyes, calm serious stare, "+F+"orange football helmet with white and blue stripe, blue and orange jersey",'orange'),
(213,'h',NA+"long brown beard, two brown braids, grim stare, "+F+"battered green football helmet with white stripe and face mask, green jersey",'dark grey'),
(221,'h',NA+"huge braided red beard, moustache, screaming, "+F+"hot pink football helmet with white stripe, hot pink jersey",'orange'),
(226,'h',"old "+NA+"grey slicked back hair, long braided red beard, wrinkles, scars, grumpy stare, no helmet on head, holding a purple football helmet with white stripe, "+F+"dark shoulder pads, purple jersey",'mustard yellow'),
(236,'fg',GO+"young, long white hair, war paint on cheeks, sly toothy grin, "+F+"orange football helmet with blue stripe, orange jersey with blue trim",'red'),
(243,'go',"goblin hag, bright green skin, huge pointed ears, very long hooked yellowish nose, long white hair, sharp chin, wicked grin, old, fantasy american football player, golden football helmet with red stripe, yellow jersey",'mustard yellow'),
(246,'fg',GO+"short black hair, scars on cheek, sly smile, "+F+"grey football helmet with orange stripe, white jersey with brown trim",'orange'),
(258,'gm',"goblin, green skin, very long hooked nose, huge pointed ears, black braids, crooked teeth, mean grin, wrinkles, "+F+"golden football helmet with blue stripe and face mask, yellow jersey",'mint green'),
(265,'gm',"goblin, green skin, very long hooked nose, huge pointed ears, black braids, gloomy frown, wrinkles, "+F+"golden football helmet with teal stripe and face mask, yellow jersey",'pink'),
(266,'gm',GO+"short black hair, earrings, big evil toothy grin, no helmet on head, holding a dark green football helmet, "+F+"dark blue jersey",'cream'),
(268,'gm',GO+"grey hair, warts, wrinkles, grumpy, crooked teeth, "+F+"light blue football helmet with purple stripe and face mask, light blue jersey",'mauve'),
(269,'gm',GO+"grey braids, scars, wrinkles, screaming, crooked teeth, "+F+"brown football helmet with pink stripe and face mask, brown jersey",'dark grey'),
]
def vif(i,f,t):
    if f not in PALE: return f
    for j in range(8):
        c=VIF[(i+j)%8]
        if c.split()[-1] not in t: return c
P=[(n,k,B+t.replace('and face mask','and metal grille face guard').replace('blue face mask','blue metal grille face guard'),vif(i,f,t)) for i,(n,k,t,f) in enumerate(P)]
for q in range(5):
    lot([('%d%s'%(n,v),94000+n*10+i,k,t,f) for n,k,t,f in P[q*9:q*9+9] for i,v in enumerate('abcd')],'rz%d'%(q+3))
