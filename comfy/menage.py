# 28/12, 13h36 (Juju : « faire un grand ménage ») : les portraits signalés, redessinés DE ZÉRO. Trois versions chacun.
# Portés dans la ligue = même personnage, sans le défaut ; les autres (sosies) = un personnage vraiment différent.
exec(open('comfy/genres.py').read())
CA="spare helmet, extra helmet, holding helmet, helmet on shoulder, ball on shoulder, two helmets, antenna, mecha, robot, "
for k in G: G[k]=(G[k][0],CA+G[k][1])
G['ov']=("masterpiece, best quality, solo, old female orc, tough veteran, rough ugly face, wide jaw, wrinkles, ",CA+SO+M+N0+"beard, moustache, young, child, cute, pretty, bishoujo, big eyes, long eyelashes, human skin, cleavage, sexy, makeup, "+N1)
G['vv']=("masterpiece, best quality, solo, 1boy, male focus, bara, old man, wrinkles, veteran, rugged face, square jaw, thick eyebrows, thick neck, ",CA+SO+M+V+"child, young, "+N0+N1)
U="fantasy american football player, wearing full football uniform with big rounded shoulder pads, "
C=lambda c:U+c+" football helmet, metal face guard, "
O="orc, colored skin, green skin, large tusks, pointed ears, big flat nose, "
E_="elf, fair skin, long pointed ears, "
D="dark elf, colored skin, dark grey skin, long pointed ears, red eyes, "
Z="goblin, colored skin, green skin, (long hooked crooked nose:1.3), huge pointed ears, sharp chin, "
W="stocky dwarf, very short, wide square jaw, wide round face, double chin, big bulbous nose, very thick eyebrows, thick neck, clean-shaven, "
N="dwarf, very stocky, wide face, big bulbous nose, thick eyebrows, thick neck, "
LIGUE=[
(59,'ol',O+"long black hair, one side braid, dried blood over one eye, closed mouth, cold glare, "+C('brown')+"teal jersey, teal shoulder pads",'bright orange'),
(60,'ol',O+"two black braids, black war paint stripes on cheek, thin scar, serious stare, "+C('silver')+"blue jersey with orange trim, blue shoulder pads",'bright yellow'),
(67,'ol',O+"messy long bright orange hair, bangs, freckles, cheeky lopsided grin, "+U+"teal jersey, teal shoulder pads with silver edge",'purple'),
(125,'mv',E_+"short dark teal hair, stubble, black war paint across eyes, mean grin, "+C('spiked grey')+"teal jersey with orange stripes, dark steel shoulder pads",'bright orange'),
(138,'mv',D+"white mohawk, scar over one eye, clenched teeth, sneer, "+C('black')+"red jersey with teal trim, dark purple shoulder pads",'sky blue'),
(147,'br',D+"long white hair in high bun, bangs, sly smile, small scars on cheek, "+U+"teal jersey with orange trim, cracked teal shoulder pads",'bright yellow'),
(148,'br',D+"very long loose white hair, scar on forehead, cold murderous glare, black lips, "+U+"teal jersey, dark blue shoulder pads",'bright red'),
(149,'br',D+"short choppy white hair, undercut, ear rings, crooked nose, wicked laugh, teeth, "+U+"teal jersey with yellow trim, dark teal shoulder pads",'hot pink'),
(171,'mv',D+"black mohawk, black war paint across eyes, bandaged neck, wide mad grin, "+U+"studded black leather football helmet, teal jersey, black shoulder pads",'bright orange'),
(172,'mv',D+"short black mohawk, white skull face paint, snarling, bared teeth, "+C('dark brown leather')+"teal jersey with orange trim, bone shoulder pads",'emerald green'),
(173,'mv',D+"spiky black mohawk, thick black war paint stripe over eyes, white eyes, huge laugh, "+U+"steel football helmet, blue jersey, steel shoulder pads with leather straps",'bright yellow'),
(193,'nz',W+"long bright red hair, one thick braid, freckles, scar on nose, cheeky grin, "+C('dented iron')+"teal jersey, teal shoulder pads with iron edge",'sky blue'),
(252,'gb',Z+"young, short black hair, big happy grin, "+C('dark blue with white stripes')+"dark blue jersey, blue shoulder pads",'bright yellow'),
(253,'gb',Z+"young, spiky dark hair, sly grin, one eyebrow raised, "+C('grey')+"blue jersey, grey shoulder pads",'hot pink'),
(260,'gb',Z+"bald, scars, grim scowl, closed mouth, "+C('black')+"teal jersey with white collar, dented steel shoulder pads",'bright red'),
(261,'gb',Z+"red eyes, bandage on nose, mean toothy grin, "+U+"spiked black and silver football helmet with small horns, blue jersey, black shoulder pads",'bright orange'),
(263,'gb',Z+"yellow eyes, black war paint across eyes, mischievous grin, "+C('spiked grey')+"blue and white jersey, grey spiked shoulder pads",'turquoise'),
(293,'el',"stag head, brown fur, large antlers, thick neck fur, calm noble stare, no headgear, "+U+"white jersey with green trim, green steel shoulder pads",'emerald green'),
(105,'ef',E_+"tanned skin, short wavy blonde hair, blue eyes, scar on nose, stern look, "+C('grey with black stripe')+"teal jersey, teal shoulder pads",'hot pink'),
(116,'fv',E_+"short grey hair, sly smile, high cheekbones, holding football ball, "+U+"dark green jersey, brown leather shoulder pads",'bright orange'),
(364,'ef',"elf, dark brown skin, long pointed ears, long dark dreadlocks, golden face paint, golden eyes, proud look, "+U+"blue jersey with golden trim, flat layered golden shoulder pads",'turquoise'),
(235,'fg',Z+"young, short messy teal hair, freckles, gap teeth, huge happy grin, "+C('blue')+"purple jersey, silver shoulder pads",'bright yellow'),
]
HUM=[
(11,'f',"short curly dark teal hair, freckles, scar on cheek, hard stare, "+C('black')+"teal jersey, teal shoulder pads",'bright yellow'),
(18,'f',"short black bob hair, green eyes, bored tough look, chewing gum, "+C('dark green')+"black jersey with white trim, dark green shoulder pads",'hot pink'),
(20,'fv',"long grey braid, black eyepatch, missing tooth, big laugh, "+C('brown leather')+"red jersey, brown leather shoulder pads",'turquoise'),
(21,'fv',"very short white hair, dark skin, crooked nose, stern glare, "+C('white')+"purple jersey, white shoulder pads",'bright orange'),
(22,'fv',"curly grey afro, dark brown skin, round glasses, confident smirk, "+U+"golden yellow jersey, black shoulder pads",'purple'),
(24,'jm',"19 years old, short spiky blond hair, broken nose with bandage, cocky grin, "+C('silver')+"dark blue jersey, silver shoulder pads",'emerald green'),
(25,'jm',"18 years old, curly brown hair, freckles, nervous smile, "+C('white with blue stripe')+"white jersey with blue trim, white shoulder pads",'bright orange'),
(26,'jm',"20 years old, east asian, black undercut hair, calm smirk, "+C('black')+"black jersey with green trim, black shoulder pads",'bright red'),
(27,'jm',"19 years old, dark skin, short black afro, wide joyful grin, "+C('red')+"red jersey, white shoulder pads",'sky blue'),
(29,'hm',"messy brown hair, stubble, scars on cheek, tired confident half smile, no headgear, "+U+"red jersey with green trim, red shoulder pads",'turquoise'),
(36,'hm',"shaved head, black war paint across eyes, stubble, huge crazy grin, "+C('black spiked')+"dark teal jersey, spiked black shoulder pads",'bright orange'),
(37,'hm',"thick blond viking beard, blue war paint, roaring, open mouth, "+U+"black football helmet with big horns, orange jersey, iron shoulder pads",'sky blue'),
(44,'vv',"bald, huge white walrus moustache, monocle scar, grumpy frown, "+U+"brown leather football helmet, green jersey, brown leather shoulder pads",'bright yellow'),
(45,'vv',"long grey ponytail, black eyepatch, short grey beard, pirate smirk, "+U+"dark red jersey, black shoulder pads",'turquoise'),
(46,'vv',"dark skin, white beard, white hair, warm wise smile, fur collar, "+C('brown leather')+"dark blue jersey, brown shoulder pads",'bright orange'),
]
ORQ=[
(53,'hm',O+"red mohawk, red war paint around eyes, thick chain necklace, savage snarl, "+C('steel')+"black jersey, black spiked shoulder pads",'bright red'),
(61,'ol',O+"shaved head with topknot, nose ring, black tears war paint, disdainful look, "+U+"turquoise jersey, bone shoulder pads",'purple'),
(69,'ov',O+"short grey hair with black streak, broken tusk, big hearty laugh, "+U+"dark blue jersey, brown leather shoulder pads",'bright orange'),
(70,'ov',O+"long white dreadlocks, bone earrings, one white blind eye, grim scowl, "+C('rusty iron')+"dark red jersey, iron shoulder pads",'emerald green'),
(71,'jm',O+"19 years old, short black hair, happy confident grin, "+C('silver')+"lime green jersey, silver shoulder pads",'purple'),
(72,'jm',O+"18 years old, blond mohawk, piercings, defiant smirk, "+C('white and blue')+"white jersey with blue trim, blue shoulder pads",'hot pink'),
(73,'jm',O+"20 years old, long brown hair tied back, scar on lip, angry shout, "+U+"brown jersey, fur trimmed shoulder pads",'bright yellow'),
(84,'hm',O+"iron jaw plate, bald, scars, evil grin, "+U+"grey horned football helmet, blue jersey, iron shoulder pads",'bright orange'),
(86,'hm',O+"black war paint, wide neck, crooked broken nose, laughing, "+U+"black football helmet with long bull horns, orange jersey with black trim, heavy black spiked shoulder pads",'sky blue'),
(87,'hm',O+"long purple hair, scar on cheek, massive jaw, furious scowl, "+C('teal spiked')+"purple jersey, teal shoulder pads",'bright yellow'),
(89,'vv',O+"grey moustache, black eyepatch with white cross, grumpy, clenched teeth, "+C('dark green')+"dark green jersey, dark green shoulder pads",'bright orange'),
(90,'vv',O+"long braided grey beard, tattoos on face, proud stern look, "+U+"wolf fur on shoulders, dark red jersey, bone shoulder pads",'turquoise'),
(91,'vv',O+"bald, huge grey sideburns, round glasses, toothless happy smile, "+U+"brown leather football helmet, yellow jersey, brown leather shoulder pads",'purple'),
(92,'vv',O+"messy black and grey hair, sunken eyes, weary scowl, cracked tusk, "+C('battered steel')+"green jersey, battered steel shoulder pads",'bright red'),
(93,'vv',O+"long grey hair, red nose, one closed eye, grouchy frown, "+C('blue with white stripe')+"brown jersey, brown fur shoulder pads",'emerald green'),
]
ELF=[
(102,'ef',E_+"19 years old, short orange hair in two buns, brown eyes, freckles, playful smirk, "+C('green')+"black jersey with green trim, green shoulder pads",'bright yellow'),
(106,'ef',E_+"long straight white hair, black war paint over eyes, icy glare, "+C('dark teal')+"dark teal jersey, silver shoulder pads",'hot pink'),
(107,'ef',E_+"short mint green hair, side shave, ear cuffs, scar on lip, fearless grin, "+U+"dark blue jersey, dark blue shoulder pads",'bright orange'),
(114,'fv',E_+"long silver hair in crown braid, blue eyes, kind but tough smile, "+U+"dark blue jersey, golden shoulder pads",'emerald green'),
(115,'fv',E_+"dark brown skin, short white curly hair, amber eyes, proud smirk, "+C('brown leather')+"orange jersey, dark brown shoulder pads",'turquoise'),
(117,'jm',E_+"19 years old, short light green hair, freckles, friendly grin, "+C('navy blue')+"dark blue jersey, navy blue shoulder pads",'bright yellow'),
(118,'jm',E_+"18 years old, long dark brown hair, leaf in hair, dreamy smile, "+U+"olive green jersey, leather shoulder pads with leaves",'bright orange'),
(119,'jm',"elf, brown skin, long pointed ears, 20 years old, white short hair, golden eyes, cocky smirk, "+C('silver')+"red jersey, silver shoulder pads",'sky blue'),
(123,'mv',E_+"green mohawk, stubble, black war paint, wild grin, "+C('spiked black')+"dark green jersey with white stripes, black spiked shoulder pads",'purple'),
(124,'mv',E_+"long black hair, bone necklace, red face paint, silent menacing stare, "+U+"dark red jersey, bone shoulder pads",'emerald green'),
(126,'mv',E_+"short auburn hair, bandage around head over one eye, stubble, bold laugh, "+U+"green jersey with orange trim, black shoulder pads",'sky blue'),
(130,'mv',E_+"slicked back orange hair, ginger stubble, thick eyebrows, furious glare, "+U+"dark blue jersey with yellow trim, blue shoulder pads",'bright yellow'),
(132,'vv',E_+"long white beard, bushy white eyebrows, cheerful grin, "+C('brown leather')+"dark grey jersey with orange trim, brown leather shoulder pads",'turquoise'),
(133,'vv',E_+"bald, thin white goatee, blue tattoos on face, serene stern look, "+U+"white jersey with golden trim, golden shoulder pads",'purple'),
(134,'vv',E_+"very long white hair in two braids, clean-shaven, mocking smile, "+C('green')+"green jersey, green shoulder pads",'bright orange'),
(135,'vv',"elf, dark brown skin, long pointed ears, grey dreadlocks, grey beard, scar over eye, fierce scowl, "+U+"orange jersey, wooden shoulder pads",'emerald green'),
]
NOI=[
(137,'mv',D+"long white braid, short white goatee, savage grin, bared teeth, "+C('steel')+"black jersey with yellow trim, steel spiked shoulder pads",'bright yellow'),
(155,'fv',D+"white hair in topknot, scar on forehead, wicked smile, "+U+"emerald green jersey, brown leather shoulder pads with metal edge",'bright orange'),
(156,'fv',D+"long grey dreadlocks, silver nose ring, haughty glare, "+C('dark purple')+"purple jersey, black shoulder pads",'bright yellow'),
(158,'fv',D+"short slicked white hair, black eyepatch, thin sarcastic smile, "+U+"dark red jersey, black shoulder pads with spikes",'turquoise'),
(170,'mv',D+"wild black mane of hair, pale blue eyes, scar across nose, huge fanged grin, "+U+"spiked black football helmet, blue jersey with orange trim, black shoulder pads",'hot pink'),
(177,'vv',D+"short white hair, black eyepatch, stubble, sly side smile, "+C('brown leather')+"blue and white jersey, brown leather shoulder pads",'emerald green'),
]
NAI=[
(184,'nn',N+"short black beard, thick black moustache, big joyful laugh, "+C('brown leather')+"yellow jersey with blue trim, brown shoulder pads",'sky blue'),
(186,'nn',N+"long black beard with two braids, frowning, "+C('dark teal')+"brown jersey, dark teal shoulder pads",'bright yellow'),
(187,'nn',N+"long white beard, black eyepatch, laughing, "+U+"black football helmet with bull horns, red jersey, black iron shoulder pads",'sky blue'),
(188,'nz',W+"young, short messy red hair, freckles, gap between teeth, proud grin, "+C('dark blue')+"dark blue jersey, blue shoulder pads",'bright yellow'),
(189,'nz',W+"young, blonde twin braids, rosy cheeks, determined pout, "+C('white')+"green jersey, white shoulder pads",'purple'),
(192,'nz',W+"long red braid, war paint on cheeks, broken nose, angry glare, "+U+"iron football helmet, teal jersey with yellow trim, iron shoulder pads",'bright orange'),
(199,'nz',W+"old woman, wrinkles, grey hair, one red braid, jolly laugh, "+C('brown leather')+"teal jersey, brown leather shoulder pads",'emerald green'),
(200,'nz',W+"old woman, wrinkles, dark skin, white hair bun, grumpy squint, "+U+"dark red jersey, copper shoulder pads",'sky blue'),
(204,'nn',N+"short brown stubble beard, shaggy brown hair, eager grin, "+C('silver')+"blue jersey, silver shoulder pads",'bright orange'),
(205,'nn',N+"short blond beard, blond mohawk, cocky smirk, "+U+"black jersey with yellow trim, black shoulder pads",'emerald green'),
(206,'nn',N+"dark skin, short black curly beard, bright smile, "+C('orange')+"white jersey with orange trim, orange shoulder pads",'turquoise'),
(207,'nn',N+"ginger mutton chops, no moustache, freckles, puzzled frown, "+C('green')+"green jersey, wooden shoulder pads",'hot pink'),
(210,'nn',N+"long brown beard, facial tattoos, dark glare, "+U+"horned black and white football helmet, cream jersey, fur shoulder pads",'bright red'),
(214,'nn',N+"grey streaked black beard with iron rings, crooked nose, sneer, "+U+"teal football helmet with small horns, teal jersey, stone shoulder pads",'bright yellow'),
(215,'nn',N+"bald, huge blond forked beard, blue war paint, war cry, open mouth, "+U+"white jersey with blue trim, white shoulder pads",'bright orange'),
(216,'nn',N+"massive red beard, scars, clenched teeth, furious, "+U+"brown horned football helmet, dark blue jersey, iron spiked shoulder pads",'turquoise'),
(217,'nn',N+"orange beard in three braids, black eyepatch, sly grin, "+C('bronze')+"purple jersey, bronze shoulder pads",'emerald green'),
(218,'nn',N+"black beard, shaved head with rune tattoos, calm murderous stare, "+U+"red jersey with black trim, black spiked shoulder pads",'purple'),
(219,'nn',N+"short white moustache and red beard, goggles on forehead, laughing, "+U+"leather aviator football helmet, orange jersey, copper shoulder pads",'sky blue'),
(220,'nn',N+"huge brown bushy beard, sad surprised look, "+C('teal')+"teal jersey, teal shoulder pads",'bright yellow'),
(222,'vv',N+"long grey beard, long grey hair, wide smile, "+C('brown leather')+"black jersey with orange trim, brown leather shoulder pads",'turquoise'),
(223,'vv',N+"white beard tied in one huge braid, round spectacles, scholarly frown, "+U+"dark green jersey, golden shoulder pads",'bright orange'),
(224,'vv',N+"bald, enormous grey moustache, no beard, smoking pipe, smug look, "+U+"dark red jersey, brown fur shoulder pads",'purple'),
(225,'vv',N+"dark skin, long white beard with golden beads, gentle wise eyes, "+C('golden')+"blue jersey, golden shoulder pads",'emerald green'),
]
GOB=[
(236,'fg',Z+"young, long white hair, golden eyes, wide sneaky grin, "+C('teal')+"orange jersey with teal trim, teal shoulder pads",'hot pink'),
(240,'fg',Z+"purple messy hair, round glasses, buck teeth, crazy laugh, "+U+"yellow jersey, purple shoulder pads",'emerald green'),
(241,'fg',Z+"shaved head, big golden earrings, green eyes, suspicious squint, "+C('rusty')+"dark red jersey, rusty iron shoulder pads",'bright yellow'),
(248,'fg',Z+"old, wrinkles, curly grey hair, warts, cackling, missing teeth, "+U+"turquoise jersey, brown leather shoulder pads",'bright orange'),
(249,'fg',Z+"old, wrinkles, long thin white hair, one eye closed, sneer, "+C('brown leather')+"dark green jersey, brown shoulder pads",'purple'),
(250,'fg',Z+"old, wrinkles, grey hair with headscarf, golden tooth, greedy smile, "+U+"dark red jersey, copper shoulder pads",'sky blue'),
(251,'gb',Z+"young, blue spiky hair, excited grin, "+C('silver')+"blue jersey, silver shoulder pads",'emerald green'),
(258,'gb',Z+"long black braids, broad smug grin, "+C('golden bronze')+"yellow jersey with blue trim, flat layered bronze shoulder pads",'turquoise'),
(259,'gb',Z+"black goatee, scar over eye, disgusted frown, "+C('black and silver')+"dark blue jersey, silver shoulder pads",'bright orange'),
(262,'gb',Z+"iron teeth, bloodshot eyes, evil laugh, "+U+"tall spiked black football helmet, black jersey with red trim, black spiked shoulder pads",'bright red'),
(268,'gb',Z+"old, wrinkles, long grey hair, blue eyes, clenched teeth, angry, "+C('blue')+"sky blue jersey with purple trim, blue shoulder pads",'hot pink'),
]
PIL=[
(291,'mo',"treant, (face made of rough brown bark:1.3), wooden face, green moss beard, branches on head, glowing green eyes, grumpy, "+U+"dark green jersey, wooden shoulder pads with vines",'bright yellow'),
(292,'mo',"treant, (face made of dark red wood:1.3), wooden face, red maple leaves crown, hollow glowing eyes, wide crooked mouth, "+U+"red jersey, tree trunk shoulder pads",'sky blue'),
(294,'el',"stag head, dark grey fur, huge white antlers with hanging moss, blue eyes, snorting, "+U+"blue jersey with white trim, silver shoulder pads",'bright orange'),
(296,'mo',"toad man, dark green warty skin, huge wide mouth, yellow eyes, fat, no neck, hungry grin, tongue out, "+U+"yellow jersey, yellow shoulder pads",'bright red'),
(297,'mo',"gargoyle, (dark grey stone skin:1.3), cracks, horns, bat wings behind, glowing purple eyes, fanged grin, "+U+"purple jersey, black stone shoulder pads",'hot pink'),
(299,'gt',"wild brown hair, thick brown beard, missing tooth, friendly huge grin, "+C('blue')+"blue jersey, wooden barrel shoulder pads",'bright yellow'),
(300,'gt',"messy red hair, ginger stubble, broken nose, simple happy smile, green wool hat, "+U+"green jersey, wooden log shoulder pads with ropes",'bright orange'),
(301,'mo',"golem, body made of dark basalt rock, cracked rock face, glowing orange lava cracks, orange eyes, roaring, "+U+"brown jersey, rock shoulder pads",'turquoise'),
(302,'mo',"golem, body made of grey granite blocks, square stone head, runes glowing yellow, stern, "+U+"blue jersey, granite shoulder pads",'bright yellow'),
(304,'el',"minotaur, black bull head, golden nose ring, huge horns, steam from nostrils, furious, "+U+"black jersey with golden trim, golden shoulder pads",'bright red'),
(305,'mo',"ogre, colored skin, grey skin, bald, small eyes, huge lower jaw, two tusks, drooling, stupid grin, "+U+"red jersey, red shoulder pads",'bright yellow'),
(308,'el',"brown bear head, thick brown fur, scar on muzzle, growling, fangs, "+C('brown leather')+"green jersey, leather shoulder pads",'bright orange'),
(309,'el',"wild boar head, pig snout, dark brown bristly fur, big curved tusks, angry squeal, open mouth, "+C('green')+"dark green jersey, spiked green shoulder pads",'hot pink'),
(310,'el',"wild boar head, pig snout, reddish fur, broken tusk, scar over eye, stubborn glare, "+U+"brown jersey, spiked iron shoulder pads",'turquoise'),
]
LEG=[
(367,'nn',N+"old, long white braided beard, small round glasses, winking, jolly smile, pointed ears, wearing patched brown leather coat over yellow shirt, brown leather football helmet, holding clipboard, coach",'turquoise'),
(361,'mv',D+"long straight black hair, sly fanged grin, "+C('black with red stripe')+"dark red jersey, dark red shoulder pads",'dark blue'),
(313,'hm',"noble knight, short grey hair, blue eyes, square jaw, proud calm look, "+U+"steel knight football helmet, blue jersey, polished blue steel shoulder pads",'bright yellow'),
(321,'hm',O+"green hair, (huge curled ram horns:1.2), scar, head lowered charging, furious snarl, "+U+"teal football helmet, teal jersey with orange trim, thick shoulder pads",'bright yellow'),
(323,'hm',O+"long dark blue hair, black eyepatch, wicked grin, holding football ball shaped like a skull, "+U+"blue jersey, blue shoulder pads",'bright yellow'),
(340,'mv',D+"short white hair, crescent moon tattoo on forehead, glowing eyes, calm mysterious smirk, black hooded cape, "+U+"black jersey with silver trim, black shoulder pads, moon eclipse behind",'purple'),
(342,'mv',D+"white swept back hair, silver tiara with green gem, spider tattoo on cheek, spider web, condescending smirk, "+U+"dark green jersey with golden trim, green and golden shoulder pads",'bright yellow'),
]
if __name__=='__main__':
    ALL=[('mn1',LIGUE)];r=HUM+ORQ+ELF+NOI+NAI+GOB+PIL+LEG;assert len({p[0] for p in LIGUE+r})==len(LIGUE+r)
    V=[int(x) for x in "11 18 20 21 22 24 25 26 27 29 36 37 44 45 46 53 59 60 61 67 69 70 71 72 73 84 86 87 89 90 91 92 93 102 105 106 107 114 115 116 117 118 119 123 124 125 126 132 133 134 135 130 364 137 138 147 148 149 155 156 158 170 171 172 173 177 184 186 187 188 189 192 193 199 200 204 205 206 207 210 214 215 216 217 218 219 220 222 223 224 225 235 236 240 241 248 249 250 251 252 253 258 259 260 261 262 263 268 293 294 291 292 296 297 299 300 301 302 304 305 308 309 310 367 361 313 321 323 340 342".split()]
    print('manquent',set(V)-{p[0] for p in LIGUE+r},'en trop',{p[0] for p in LIGUE+r}-set(V))
    for i,(k,L) in enumerate([('mn1',LIGUE),('mn2',HUM+ORQ),('mn3',ELF+NOI),('mn4',NAI),('mn5',GOB+PIL),('mn6',LEG)]):
        lot([('%d%s'%(n,v),140000+n*10+j,g,t,f) for n,g,t,f in L for j,v in enumerate('abc')],k)
