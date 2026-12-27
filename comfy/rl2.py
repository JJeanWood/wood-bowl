# ligue, lot 1 corrigé : « with face mask » (comme les originaux), jamais « cage bars » (barreaux de prison) ni « collar » (collier de chien) ; femmes plus dures
exec(open('comfy/retro_base.py').read())
X="prison, jail, bars, fence, cage, choker, dog collar, coral, visor cap, cute, "
for k in G: G[k]=(G[k][0],X+G[k][1])
G['f']=(G['f'][0].replace('strong, ','strong, muscular, thick neck, square jaw, '),G['f'][1])
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
Y="young, early twenties, "
P=[
(16,'f',"human woman, mature female, long loose silver white hair, white bandage on nose, scars, "+F+"battered golden yellow football helmet with orange stripe, golden yellow jersey, determined frown",'orange'),
(17,'f',Y+"human woman, dark brown skin, two long grey braids, "+F+"battered purple football helmet with face mask, purple jersey, big confident grin, teeth",'pink'),
(64,'f',Y+"female orc, green skin, tusks, pointed ears, very messy spiky long dark auburn hair, black face paint around eyes, earrings, "+F+"navy blue jersey with red trim, shouting, open mouth, fangs, furious, veins",'red'),
(65,'f',Y+"female orc, green skin, big tusks, pointed ears, two dark red braids, scar, "+F+"battered navy blue football helmet with green stripe and face mask, navy blue jersey with green trim, angry snarl",'grey'),
(66,'f',"huge female orc, mature female, green skin, big tusks, wide flat nose, pointed ears, black hair, scars, massive body, "+F+"battered black football helmet with gold stripe, golden yellow jersey, grumpy frown",'cream'),
(80,'h',"male orc, green skin, large tusks, nose ring, shaggy reddish brown hair, huge muscular, thick neck, "+F+"rusty brown football helmet with face mask, brown leather shoulder pads, brown jersey, mean scowl",'grey'),
(101,'f',Y+"female elf, long pointed ears, long white hair, freckles, "+F+"green football helmet with light blue stripe and face mask, green shoulder pads, green jersey, big cheerful grin, teeth",'pale pink'),
(109,'f',Y+"female elf, long pointed ears, long curly black hair, neck tattoo, wearing helmet, "+F+"battered black football helmet with light blue stripes, sky blue jersey, screaming, wide open mouth, teeth, furious, battle cry",'mint green'),
(111,'f',"female elf, mature female, long pointed ears, short black bob hair, green war paint, wearing helmet, "+F+"battered dark green football helmet with burgundy stripe, dark green jersey with burgundy trim, sly cold smirk",'orange'),
]
lot([('%d%s'%(n,v),61000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abc')],'rl2')
