# 28/12 : homme-arbre sorti en humain, géants sortis en jolis garçons, gobeline au 2e casque
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['ge']=("masterpiece, best quality, solo, 1boy, male focus, bara, (ugly giant:1.3), ogre-like, huge massive body, tiny head, enormous jaw, huge bulbous nose, tiny eyes, thick brow, very wide shoulders, fat, dramatic shading, ",CA+SO+"(1girl:1.4), bishounen, handsome, pretty boy, young, eyelashes, slim, small nose, big eyes, green skin, "+M+N0+N1)
G['tr']=("masterpiece, best quality, solo, no humans, monster, (treant:1.4), living tree, trunk face carved in bark, massive body, dramatic shading, ",CA+SO+FE+"(human:1.4), 1boy, human face, human skin, hair, beard, stubble, handsome, crown, "+M+N0+N1)
P=[(291,'tr',"(tree monster:1.3), wooden face with deep knots, thick brown bark texture, hollow glowing green eyes, crooked mouth carved in wood, long branch nose, moss and leaves on top, branches as antlers, grumpy, "+U+"dark green jersey, wooden shoulder pads",'bright yellow'),
(299,'ge',"messy brown hair, bushy brown beard, missing teeth, huge friendly grin, "+C('small blue')+"blue jersey, wooden barrel shoulder pads",'bright yellow'),
(300,'ge',"red hair, ginger stubble, broken nose, simple happy smile, tiny green wool hat, "+U+"green jersey, wooden log shoulder pads tied with ropes",'bright orange'),
(241,'fg',Z+"(bald, shaved head:1.2), big golden earrings, green eyes, suspicious squint, arms down, no headgear, "+U+"dark red jersey, rusty iron shoulder pads",'bright yellow'),
]
lot([('%d%s'%(n,v),190000+n*10+j,g,t,f) for n,g,t,f in P for j,v in enumerate('abcd')],'mn11')
