# 28/12, 14h30 (Juju : « on dirait plutôt des gobelins de sexe féminin… il a les cheveux courts ») : gobelins GARÇONS, cheveux courts ; 321 jeune, sans barbe, pose d'origine
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['gg']=("masterpiece, best quality, solo, 1boy, male focus, goblin boy, monster, (masculine goblin face:1.2), (very short hair:1.3), flat chest, thick neck, ",CA+SO+M+"(long hair:1.5), hair strands, sidelocks, ponytail, braid, (1girl:1.5), female, woman, feminine, pretty, cute, bangs, big eyes, eyelashes, lipstick, makeup, breasts, human skin, human, beard, "+N0+N1)
Q="goblin, colored skin, green skin, (long hooked crooked nose:1.3), huge pointed ears, strong jaw, thick eyebrows, small eyes, "
G['oy']=("masterpiece, best quality, solo, 1boy, male focus, bara, young male orc, (masculine face:1.2), square jaw, big jaw, thick neck, clean-shaven, ",CA+SO+M+"(beard:1.4), facial hair, stubble, goatee, 1girl, female, feminine, eyelashes, makeup, breasts, old, wrinkles, human skin, "+N0+N1)
OY="orc, colored skin, green skin, big lower tusks, pointed ears, short messy dark green hair, (teal football helmet with huge curled ram horns:1.2), orange trim, teal jersey with orange trim, big rounded shoulder pads, fantasy american football player, "
P=[
(252,'gg',Q+"young, 19 years old, short black hair under helmet, big happy grin, "+C('dark blue with white stripes')+"dark blue jersey, blue shoulder pads",'bright yellow'),
(253,'gg',Q+"young, 19 years old, spiky short black hair, sly grin, one eyebrow raised, "+C('grey')+"blue jersey, grey shoulder pads",'hot pink'),
(261,'gg',Q+"red eyes, bandage on nose, buzz cut, mean toothy grin, "+U+"black and silver football helmet with small horns and spikes, blue jersey, black shoulder pads",'bright orange'),
(251,'gg',Q+"young, 19 years old, short blue spiky hair, excited grin, "+C('silver')+"blue jersey, silver shoulder pads",'emerald green'),
(259,'gg',Q+"bald, scar over eye, disgusted frown, closed mouth, "+C('black and silver')+"dark blue jersey, silver shoulder pads",'bright orange'),
(262,'gg',Q+"bald, iron teeth, bloodshot eyes, evil laugh, "+U+"tall spiked black football helmet, black jersey with red trim, black spiked shoulder pads",'bright red'),
(268,'gg',Q+"old, wrinkles, short grey hair, blue eyes, clenched teeth, angry, "+C('blue')+"sky blue jersey with purple trim, blue shoulder pads",'hot pink'),
]
L=[('%d%s'%(n,v),160000+n*10+j,g,t,f) for n,g,t,f in P for j,v in enumerate('abcd')]
L+=[('321'+v,163210+j,'oy',("(profile, from side:1.3), head turned, looking up, determined, closed mouth, " if v in 'efg' else "head lowered, ready to charge, daring grin, " if v in 'hi' else "looking over shoulder, confident smirk, ")+OY,'bright yellow') for j,v in enumerate('efghij')]
lot(L,'mn8')
