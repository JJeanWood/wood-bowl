# 28/12, 16h37 (Juju) : 192 « pas bouffie, plutôt bien taillée » ; 248 « super, mais l'air d'avoir peur » -> même look, sûre d'elle
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['nt']=("masterpiece, best quality, solo, adult woman, fantasy dwarf woman, short and stocky, athletic, muscular, broad shoulders, strong square jaw, dramatic shading, ",CA+SO+M+N0+"(fat, chubby, plump, double chin, round face, puffy cheeks:1.4), 1boy, male, beard, moustache, facial hair, pointed ears, elf, child, loli, cute, bishoujo, slim, long neck, lipstick, makeup, cleavage, sexy, "+N1)
W2="dwarf, big nose, thick eyebrows, thick neck, high cheekbones, defined jaw, "
A=W2+"long bright red hair, one thick side braid, black war paint on cheeks, scar across broken nose, angry glare, clenched teeth, "+U+"iron football helmet, metal face guard, teal jersey with yellow trim, iron shoulder pads"
B=Z+"old, wrinkles, curly grey hair, warts, %s"+U+"turquoise jersey, brown leather shoulder pads"
EX=["(confident evil smirk:1.2), narrowed eyes, one eyebrow raised, ","(confident evil smirk:1.2), narrowed eyes, one eyebrow raised, ","(wicked cackling laugh:1.2), missing teeth, narrowed eyes, ","(wicked cackling laugh:1.2), missing teeth, narrowed eyes, ","mean toothy grin, fierce glare, ","mean toothy grin, fierce glare, "]
SG=[142480,142483,142480,142484,142480,142485]
lot([('192'+v,192192+j*7,'nt',A,'bright orange') for j,v in enumerate('defghi')]+[('248'+v,SG[j],'fg',B%EX[j],'bright orange') for j,v in enumerate('defghi')],'mn12')
