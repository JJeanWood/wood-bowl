# Dernières cartes, de zéro (l'une est une surprise pour Juju : ne pas la nommer)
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

FE="(1girl, female, woman, feminine:1.4), (breasts:1.4), eyelashes, eyeshadow, makeup, pretty, cute, hair, bangs, white hair, "
G['el']=("masterpiece, best quality, solo, male focus, bara, no humans, furry male, anthro, animal head, huge massive muscular body, flat broad chest, very wide shoulders, ",FE+M+N0+X+"human face, human skin, two heads, "+N1)
G['to']=("masterpiece, best quality, solo, male focus, bara, no humans, reptile, anthro, animal head, huge massive body, very wide shoulders, ",FE+"cow, bull, horse, mammal, fur, snout, nostrils, animal ears, ears, weapon, bone, "+M+N0+X+"human face, human skin, two heads, "+N1)
G['ez']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, (handsome masculine adult face:1.3), square jaw, strong chin, long nose, small eyes, thick neck, ",FE.replace("hair, bangs, white hair, ","bangs, ")+M+"child, young, round face, big eyes, small nose, bishounen, shota, "+N0+N1)
P=[
(349,'el',"(elephant:1.3), pink elephant man, pink skin, long trunk raised up, big floppy elephant ears, big tusks, deep wrinkles, small fierce eyes, heavy brow, "+F+"dark blue football helmet with pink stripe, metal grille face guard, white jersey with pink trim",'bright yellow'),
(352,'to',"(tortoise:1.4), old turtle man, bald turtle head, beak mouth, wrinkled green scaly neck, big turtle shell on back, stern look, yellow eyes, "+F+"green football helmet with two small horns on top, metal grille face guard, green jersey with brown trim",'bright orange'),
(353,'ez',"elf man, fair skin, long pointed ears, very long silver hair blowing in the wind, blue eyes, confident smirk, floating white feathers, "+F+"light blue football helmet with white stripe, small white wings on helmet, light blue jersey",'bright yellow'),
]
lot([('%d%s'%(n,v),98000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abcd')],'rs2')
