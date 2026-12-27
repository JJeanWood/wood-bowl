# ligue, lot 2 : elfes noirs, Frida, gobelins
exec(open('comfy/retro_base.py').read())
X="prison, jail, bars, fence, cage, choker, dog collar, visor cap, cute, "
for k in G: G[k]=(G[k][0],X+G[k][1])
G['f']=(G['f'][0].replace('strong, ','strong, muscular, thick neck, square jaw, '),G['f'][1])
G['gf']=("masterpiece, best quality, solo, 1girl, adult woman, ",G['f'][1]+", tall, muscular, human skin")
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
Y="young, early twenties, "
P=[
(144,'f',"female dark elf, mature female, colored skin, dark grey skin, long pointed ears, red eyes, short black hair, scar, "+F+"battered red football helmet with white stripe, red jersey, sly smirk",'orange'),
(153,'f',"female dark elf, mature female, colored skin, dark grey skin, long pointed ears, red eyes, long black hair, "+F+"battered blue football helmet with light blue stripe and face mask, blue jersey, cold stare",'orange'),
(160,'hj',Y+"male dark elf, colored skin, dark grey skin, long pointed ears, red eyes, short black hair, face tattoos, neck tattoos, "+F+"light blue football helmet with face mask, light blue jersey, angry clenched teeth",'grey'),
(163,'hj',Y+"male dark elf, colored skin, dark grey skin, long pointed ears, red eyes, long straight white hair, "+F+"battered black football helmet with red stripe, black shoulder pads, black jersey with red trim, arrogant smirk",'teal'),
(166,'hj',Y+"male dark elf, colored skin, dark grey skin, long pointed ears, black eyepatch, red eye, wild spiky orange hair, "+F+"battered golden yellow football helmet with black stripes, golden yellow jersey, fierce toothy grin",'coral orange'),
(195,'f',"stocky dwarf woman, mature female, very short stocky body, wide round face, big round nose, thick eyebrows, two thick red braids, scars on cheek, "+F+"battered pink football helmet with white stripe and face mask, pink jersey, small tough smirk, about to charge",'sky blue'),
(244,'gf',"female goblin, small scrawny body, bright green skin, huge pointed ears, long pointed nose, curly dark brown hair, earrings, sharp teeth, no helmet, holding a football helmet, "+F+"orange jersey, mischievous smile",'coral orange'),
(245,'gf',"female goblin, small scrawny body, bright green skin, huge pointed ears, long nose, two long thin grey braids, sharp teeth, "+F+"battered black football helmet with red stripe and holes, purple jersey, crazy wide grin",'teal'),
(255,'g',"male goblin, small scrawny body, green skin, huge pointed ears, long hooked nose, long grey ponytail, wrinkles, "+F+"battered black football helmet with brown stripe, black shoulder pads, black jersey, cunning smile",'mint green'),
]
lot([('%d%s'%(n,v),62000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abc')],'rl3')
