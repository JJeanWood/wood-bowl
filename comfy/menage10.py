# 28/12 : 177 (peau sortie orange au lieu de gris foncé) et 115 (casque-ballon) repris
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['dv']=(G['vv'][0].replace('old man, wrinkles, ','older man, '),"orange skin, brown skin, tan, human skin, pale skin, "+G['vv'][1])
G['ev']=(G['fv'][0],"football ball, holding object, brown hair, two-tone hair, "+CA+G['fv'][1])
P=[(177,'dv',"dark elf, colored skin, (dark grey skin:1.4), grey face, long pointed ears, red eye, short messy white hair, black eyepatch with white cross, stubble, sly side smile, "+C('black')+"blue and white jersey, black shoulder pads",'bright yellow'),
(115,'ev',"elf, (dark brown skin:1.2), long pointed ears, (short curly white hair:1.3), amber eyes, high cheekbones, proud smirk, golden earrings, arms down, "+U+"orange jersey, dark brown shoulder pads",'turquoise')]
lot([('%d%s'%(n,v),180000+n*10+j,g,t,f) for n,g,t,f in P for j,v in enumerate('abcd')],'mn10')
