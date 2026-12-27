# reprises : Frida (vraie naine, plus vénère) et Glub (gobelin de 30 ans au long nez)
exec(open('comfy/retro_base.py').read())
X="prison, jail, bars, cage, choker, visor cap, cute, mouth mask, covered mouth, "
for k in G: G[k]=(G[k][0],X+G[k][1])
G['nf']=("masterpiece, best quality, solo, 1girl, mature female, bara, ",G['f'][1]+", young, slim, thin, small face, pointed chin")
G['gv']=("masterpiece, best quality, solo, 1boy, male focus, mature male, ",G['g'][1]+", young, bishounen, pretty, androgynous, small nose")
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
A="stocky dwarf woman, chubby wide square face, big bulbous nose, very thick eyebrows, double chin, very thick neck, plump and muscular, two thick red braids, scars, 40 years old, "+F+"battered pink football helmet with white stripe, pink jersey, "
B="ugly male goblin, small scrawny body, dark green skin, huge pointed ears, very long big hooked nose, wrinkles, bags under eyes, long thin grey ponytail, crooked sharp teeth, "+F+"battered black football helmet with brown stripe, black shoulder pads, black jersey, "
lot([('195%s'%v,64000+i,'nf',A+e,'sky blue') for i,(v,e) in enumerate(zip('abc',("menacing smirk","fierce scowl with small smirk","evil confident grin, teeth")))]+
    [('255%s'%v,64100+i,'gv',B+"cunning toothy grin",'mint green') for i,v in enumerate('abc')],'rl5')
