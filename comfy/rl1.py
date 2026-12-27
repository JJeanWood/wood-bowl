# 27/12 18h20 : ligue, lot 1 (style validé par Juju). 3 versions par joueur.
exec(open('comfy/retro_base.py').read())
F="fantasy american football player, wearing full football uniform with shoulder pads, "
Y="young, early twenties, "
P=[
(16,'f',"human woman, 29 years old, long loose silver white hair, white bandage tape across the nose, "+F+"golden yellow football helmet with orange stripe and metal cage bars, golden yellow jersey, calm determined look",'coral orange'),
(17,'f',Y+"human woman, brown skin, dark skin, two long grey braids, "+F+"purple football helmet with metal cage bars, purple jersey, warm confident smile",'coral pink'),
(64,'f',Y+"female orc, green skin, small tusks, pointed ears, wild messy long dark auburn red hair, no helmet, black eye paint, "+F+"navy blue jersey with red collar, angry shout, fangs",'red'),
(65,'f',Y+"female orc, green skin, small tusks, pointed ears, two dark red braids, "+F+"navy blue football helmet with green stripe and metal cage bars, navy blue jersey, tough scowl",'dark grey'),
(66,'f',"female orc, green skin, big tusks, pointed ears, shoulder length black hair, huge strong, "+F+"black football helmet with gold stripe, golden yellow jersey, grumpy stare",'cream'),
(67,'f',"female orc, green skin, small tusks, pointed ears, wild messy long orange hair, no helmet, scratches on cheek, holding a football helmet, "+F+"sky blue jersey with mud stains, fierce toothy grin",'orange'),
(80,'h',"male orc, green skin, large tusks, nose ring, shaggy reddish brown hair, huge muscular, thick neck, "+F+"brown leather football helmet with metal cage bars, brown leather shoulder pads, brown jersey, mean stare",'dark grey'),
(101,'f',Y+"female elf, long pointed ears, long white hair, "+F+"green football helmet with sky blue stripe and sky blue metal cage bars, green jersey, bright friendly smile",'pale pink'),
(109,'f',Y+"female elf, long pointed ears, long curly black hair, neck tattoo, "+F+"black football helmet with sky blue stripes and metal cage bars, sky blue jersey, war cry, open mouth, furious",'mint green'),
(111,'f',"female elf, long pointed ears, short black bob hair, green war paint stripes on cheeks, "+F+"dark green football helmet with burgundy stripe and burgundy metal cage bars, dark green jersey, cold serious look",'coral orange'),
]
lot([('%d%s'%(n,v),60000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abc')],'rl1')
