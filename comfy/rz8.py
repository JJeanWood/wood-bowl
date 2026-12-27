# Reprises du tri des 45 : hommes vraiment masculins, vraies naines sans barbe, orque pas mignonne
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
P=[
(63,'ol',"orc, colored skin, pale green skin, long wavy white hair, large tusks, pointed ears, black eye bruise, scars, small eyes, thick eyebrows, big flat nose, cold murderous stare, "+F+"purple football helmet, metal grille face guard, purple jersey",'hot pink'),
(120,'jm',"elf, long pointed ears, long blonde hair, blue eyes, confident smirk, "+F+"blue and black football helmet, metal grille face guard, blue jersey",'bright orange'),
(121,'jm',"elf, long pointed ears, light brown hair, winking, one eye closed, cheeky grin, teeth, "+F+"yellow and blue football helmet, metal grille face guard, yellow jersey",'hot pink'),
(130,'hm',"elf, long pointed ears, spiky ginger hair, ginger stubble, wrinkles, weary tough stare, no helmet, "+F+"dark blue jersey with orange numbers",'bright yellow'),
(162,'jm',D+"black dreadlocks, bandage on nose, clenched teeth, furious, "+F+"red football helmet with white stripe, metal grille face guard, red jersey",'bright yellow'),
(168,'hm',D+"long black dreadlocks, lip ring, cold stern stare, no helmet, "+F+"hot pink jersey with orange numbers, hot pink shoulder pads",'turquoise'),
(176,'hm',"dark elf, colored skin, blue skin, long pointed ears, red eyes, black slicked back hair, short goatee, neck tattoo, charming smirk, no helmet, "+F+"dark blue jersey",'bright orange'),
(178,'hm',"old man, "+D+"grey braids, grey beard, deep wrinkles, screaming, open mouth, "+F+"dark blue football helmet with green stripe, metal grille face guard, dark blue jersey",'emerald green'),
(179,'hm',"old man, "+D+"swept back grey hair, short grey beard, deep wrinkles, weary cold stare, no helmet, "+F+"purple jersey, purple shoulder pads",'bright yellow'),
(180,'hm',"old man, "+D+"short grey hair, grey stubble, deep wrinkles, scars, calm menacing stare, "+F+"dark red football helmet with black stripe, metal grille face guard, dark red jersey",'turquoise'),
(190,'nz',W+"freckles, chubby cheeks, two long thick ginger braids, big proud grin, "+F+"red football helmet, brown leather shoulder pads, dark red jersey",'emerald green'),
(191,'nz',W+"freckles, bandage on nose, two long black braids, grumpy pout, "+F+"dark blue football helmet with orange stripe, metal grille face guard, dark blue jersey with orange trim",'bright yellow'),
(196,'nz',W+"two long brown braids, mocking grin, teeth, "+F+"dark blue football helmet with purple stripe, metal grille face guard, dark blue jersey",'bright orange'),
(203,'nz',W+"old woman, wrinkles, two long grey braids, black eye bruise, disgusted grimace, "+F+"orange football helmet with pink stripe, orange jersey",'purple'),
]
P=[(n,k,(B if n not in (178,162) else '')+t,f) for n,k,t,f in P]
for q in range(2):
    lot([('%d%s'%(n,v),95000+n*10+i,k,t,f) for n,k,t,f in P[q*7:q*7+7] for i,v in enumerate('abcd')],'rz%d'%(q+8))
