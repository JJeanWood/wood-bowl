# 174 Morvain, 101 Aelira, 111 Evandra, de zero : plus de relief et d'attitude (28/12, Juju)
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
MO="dark elf, colored skin, dark grey skin, long pointed ears, glowing red eyes, evil eye, scar over one eye, white hair in topknot, shaved sides, dramatic shading, "+F+"battered steel shoulder pads with spikes, dark purple jersey, orange scarf, "
AE="elf, fair skin, long pointed ears, (messy wild white hair:1.2), one rebellious lock across face, blue eyes, freckles, dynamic angle, "+F+"dark green football helmet with golden stripe, ornate golden leaf trim on shoulder pads, dark green jersey with golden trim, "
EV="elf, fair skin, long pointed ears, dark teal bob hair, blue eyes, black war paint stripes under eyes, small bandage on nose, "+F+"battered olive football helmet with burgundy stripe, dented metal shoulder pads, olive jersey with burgundy trim, "
P=[('174a','mv',MO+"cruel smirk, holding football ball",'bright orange'),('174b','mv',MO+"cruel smirk, holding football ball",'bright yellow'),('174c','mv',MO+"menacing glare, arm raised throwing football ball",'turquoise'),('174d','mv',MO+"menacing glare, no helmet",'bright orange'),
('101a','ef',AE+"daring grin, holding football ball",'hot pink'),('101b','ef',AE+"daring grin, holding football ball",'bright yellow'),('101c','ef',AE+"determined look, arm raised throwing football ball",'bright orange'),('101d','ef',AE+"confident smirk, chin up",'purple'),
('111a','ef',EV+"determined scowl, holding football ball",'bright orange'),('111b','ef',EV+"defiant smirk, holding football ball",'bright yellow'),('111c','ef',EV+"battle cry, open mouth, clenched fist",'turquoise'),('111d','ef',EV+"defiant smirk, looking over shoulder",'hot pink')]
lot([(n,99500+i*7,k,t,f) for i,(n,k,t,f) in enumerate(P)],'rs4')
