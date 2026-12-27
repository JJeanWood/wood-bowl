# Dernières reprises, DE ZÉRO : 197 (vraie naine) et 284 (possédé vraiment spécial)
exec(open('comfy/retro_base.py').read())
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
G['nz']=("masterpiece, best quality, solo, fantasy dwarf, stout, plump, rough ugly face, ",N0+"1girl, pretty, beautiful, bishoujo, bishounen, elf, pointed ears, slim, long face, narrow face, long neck, young, child, long eyelashes, lipstick, makeup, small nose, pointed chin, beard, mustache, stubble, cleavage, mouth mask, covered mouth, clown, red nose, fangs, antenna, "+N1)
G['po']=("masterpiece, best quality, solo, 1boy, male focus, bara, mature male, monster, possessed, ",N0+"1girl, female, feminine, bishounen, child, mouth mask, covered face, covered forehead, antenna, "+N1)
NA="very wide round chubby face, fat cheeks, double chin, huge round potato nose, very thick white eyebrows, short thick neck, tanned skin, wrinkles, scar on cheek, two huge thick white braids with golden rings, white hair, small deep-set eyes, "
A=[NA+"grumpy frown, "+F+"black football helmet with purple stripe, black jersey with purple trim",
   NA+"menacing smirk, broken tooth, "+F+"black football helmet with purple stripe and face mask, black jersey with purple trim",
   NA+"angry shouting, "+F+"no helmet on head, holding a black football helmet with purple stripe, black jersey with purple trim"]
PO="(huge third eye open in the middle of forehead:1.4), glowing purple eyes, (glowing purple runes carved all over face:1.3), purple veins, pale lilac skin, colored skin, purple energy aura, "
B=[PO+"bald, insane wide grin, "+F+"no helmet on head, holding a dark purple football helmet, purple jersey with spiral emblem",
   PO+"messy black hair, unsettling smile, "+F+"no helmet on head, purple jersey with spiral emblem, dark shoulder pads",
   PO+"insane wide grin, "+F+"dark purple football helmet pushed back, purple jersey with spiral emblem"]
P=[]
for i,t in enumerate(A): P+=[('197%s'%'abcdef'[2*i+j],90100+i*10+j,'nz',t,'red') for j in (0,1)]
for i,t in enumerate(B): P+=[('284%s'%'abcdef'[2*i+j],90200+i*10+j,'po',t,'lime green') for j in (0,1)]
lot(P,'rf1')
