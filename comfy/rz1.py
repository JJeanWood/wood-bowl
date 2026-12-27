# Les dix que Juju trouve « pas dans l'esprit », DE ZÉRO, 4 graines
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
P=[
(9,'fj',"curly brown hair, green eyes, dental braces, big smile, "+F+"brown football helmet with green stripe and face mask, brown jersey",'cream'),
(10,'fj',"dark skin, short dark blue hair, brown eyes, confident smile, "+F+"plum football helmet with teal stripe and face mask, plum jersey",'dark grey'),
(28,'hj',"young man, 19 years old, tan skin, long dark dreadlocks, serious, "+F+"dark green football helmet with orange stripe and face mask, green jersey",'red'),
(30,'hj',"young man, 19 years old, brown hair, shouting, open mouth, "+F+"dark teal football helmet with purple stripe and face mask, teal jersey",'pink'),
(33,'h',"bandage on nose, stubble, stern stare, "+F+"hot pink football helmet with orange stripe and face mask, pink jersey with orange trim",'cream'),
(34,'h',"bald, big grey horseshoe moustache, black eye paint, wrinkles, veteran, grim, "+F+"dark green football helmet with grey stripe and face mask, green jersey",'mustard yellow'),
(40,'h',"brown dreadlocks, black eyepatch, stubble, stern, "+F+"dark teal football helmet with brown stripe and face mask, dark teal jersey",'mauve'),
(56,'oj',"orc girl, colored skin, green skin, two grey braids, small tusks, pointed ears, green eyes, "+F+"golden yellow football helmet with face mask, yellow jersey, smirk",'sky blue'),
(57,'oj',"orc girl, colored skin, green skin, pink mohawk, war paint stripes on cheeks, tusks, pointed ears, war cry, open mouth, "+F+"black and yellow football helmet with face mask, black shoulder pads, yellow jersey",'sky blue'),
(78,'h',"old orc, colored skin, olive green skin, large tusks, long orange hair, orange beard, wrinkles, scars, pointed ears, furious, "+F+"green football helmet with purple stripe and face mask, green jersey with orange trim",'mauve'),
]
for q,S in (('rz1',P[:5]),('rz1b',P[5:])):
    lot([('%d%s'%(n,v),91000+n*10+i,k,t,f) for n,k,t,f in S for i,v in enumerate('abcd')],q)
