# ligue, lot 3 : Chaos et créatures, + le vieil orque 79
exec(open('comfy/retro_base.py').read())
X="prison, jail, bars, fence, cage, choker, dog collar, visor cap, cute, "
for k in G: G[k]=(G[k][0],X+G[k][1])
G['f']=(G['f'][0].replace('strong, ','strong, muscular, thick neck, square jaw, '),G['f'][1])
G['cf']=("masterpiece, best quality, solo, ",G['c'][1].replace('1girl, female, woman, ',''))
F="fantasy american football player, wearing full football uniform with big shoulder pads, "
P=[
(271,'cf',"anthro black bull, minotaur, bull head, black fur, big curved horns, nose steam, angry eyes, muscular, "+F+"black football helmet with red stripe, black iron shoulder pads, red jersey, snarl",'light grey'),
(279,'f',"leopard woman, feline beast woman, colored skin, orange fur with black leopard spots all over face and neck, cat eyes, cat nose, black hair, fangs, "+F+"battered orange football helmet with white stripe, orange jersey, black iron shoulder pads, wild fierce grin",'cream'),
(285,'h',"human man possessed by chaos, olive skin, stern face, third eye glowing yellow on forehead, glowing yellow eyes, tribal face tattoos, "+F+"battered teal football helmet with orange stripe and face mask, teal jersey, intense stare",'pink'),
(291,'c',"treant, tree man, face made of bark and wood, moss beard, leaves and branches growing on head, glowing green eyes, huge, "+F+"wooden football helmet with green stripe, mossy wooden shoulder pads, brown jersey, grumpy frown",'mustard yellow'),
(293,'c',"anthro deer, stag head, brown fur, long muzzle, big antlers, thick neck fur, calm proud eyes, huge muscular, "+F+"dark green football helmet between antlers, engraved iron shoulder pads, white and green jersey",'dark green'),
(296,'c',"anthro fat toad, giant toad head, wide mouth, warts, olive green skin, golden eyes, huge throat, very fat, "+F+"tiny yellow football helmet on top of head, yellow jersey, sulky bored look",'dark red'),
(298,'h',"male gargoyle demon, colored skin, blue grey stone skin, purple glowing eyes, pointed ears, sharp fangs, horns, bat wings behind, muscular, "+F+"black spiked football helmet with horns, black spiked shoulder pads, black jersey with orange trim, evil wide grin",'red'),
(303,'c',"anthro brown bull, minotaur, bull head, brown fur, big horns, golden nose ring, nose steam, huge muscular, "+F+"black football helmet with red stripe, white and red jersey, furious stare",'red'),
(311,'h',"male troll, green skin, big round nose, pointed hairy ears, crooked teeth, scruffy green beard, wrinkles, huge muscular hairy arms, crossed arms, "+F+"battered rusty blue football helmet, patched blue jersey, stupid nasty grin",'pale green'),
(79,'h',"old male orc, dark green skin, very large tusks, long white ponytail, pointed ears with earrings, wrinkles, huge muscular, thick neck, "+F+"battered dark teal football helmet with gold stripe, dark teal jersey with gold trim, grim stare",'cream'),
]
lot([('%d%s'%(n,v),63000+n*10+i,k,t,f) for n,k,t,f in P for i,v in enumerate('abc')],'rl4')
