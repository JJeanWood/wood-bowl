# 28/12, 17h15 (second essai, plus serré) (Juju) : 293 « fait vraiment pas pilier, le refaire plus costaud »
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['cm']=("masterpiece, best quality, solo, male focus, bara, no humans, animal head, (close-up, head and shoulders portrait, big head:1.3), massive heavyset body, (very broad shoulders, thick bull neck:1.25), looking at viewer, filling the frame, dramatic shading, detailed armor, ","(bodybuilder, bare chest, pectorals, abs, text, logo, full torso:1.3), (slender, slim, skinny, long neck, thin neck, cute, elegant, doe, fawn, bambi:1.4), lion, mane, feline, cat, dog, "+G['el'][1])
C=U+"white jersey with green trim, (gigantic dented green steel shoulder pads with rivets:1.3)"
T=["(deer head, elk stag:1.35), broad heavy deer muzzle, black nose, reddish brown fur, thick shaggy neck fur, large thick branching antlers, scar across muzzle, heavy brow, angry glare, "+C,
"(moose-like deer head, giant elk:1.35), wide heavy muzzle, flaring nostrils, snorting steam, dark brown fur, shaggy chest fur, huge thick antlers, one broken antler tip, fierce glare, clenched teeth, "+C]
print(G['el'][0])
lot([('293'+v,293500+j*13,'cm',T[j%2],'emerald green') for j,v in enumerate('lmnopqrs')],'mn14')
