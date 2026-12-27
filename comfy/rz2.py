# Reprises de rz1 : plus de masque en tissu, plus de cadre, orques moins mignonnes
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
P=[
(10,'fj',"dark skin, short dark blue hair, brown eyes, confident grin, teeth, "+F+"purple football helmet with teal stripe, metal face guard, purple jersey, purple shoulder pads",'dark grey'),
(28,'hj',B+"young man, 19 years old, dark skin, long dark dreadlocks, serious, frown, closed mouth, "+F+"dark green football helmet with orange stripe, metal face guard, green jersey",'red'),
(33,'h',B+"bandage on nose, stubble, stern stare, closed mouth, "+F+"hot pink football helmet with orange stripe, metal face guard, pink jersey with orange trim",'cream'),
(34,'h',B+"old man, big grey horseshoe moustache, grey eyebrows, eye black, wrinkles, veteran, grim, clenched teeth, "+F+"dark green football helmet with grey stripe, metal face guard, green jersey",'mustard yellow'),
(40,'h',B+"long brown dreadlocks, black eyepatch over one eye, stubble, stern, closed mouth, "+F+"dark teal football helmet with brown stripe, metal face guard, dark teal jersey",'mauve'),
(56,'ol',"orc, colored skin, green skin, two grey braids, large tusks, pointed ears, small green eyes, thick eyebrows, big flat nose, mean smirk, "+F+"golden yellow football helmet, metal face guard, yellow jersey",'sky blue'),
(57,'ol',"orc, colored skin, green skin, pink mohawk, pink war paint stripes on cheeks, large tusks, pointed ears, small angry eyes, thick eyebrows, big flat nose, screaming, furious war cry, "+F+"black and yellow football helmet, metal face guard, black shoulder pads, yellow jersey",'sky blue'),
]
lot([('%d%s'%(n,v),93000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abcd')],'rz2')
