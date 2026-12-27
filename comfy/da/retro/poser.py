# choix de Juju : n° -> (fichier ComfyUI, cadre x,y,côté sur 500) ; écrit le portrait dans le jeu (480 px, nom gardé)
import json,sys
from PIL import Image
U='/mnt/user-data/uploads/output/wb_%s_00001_.png';J='/home/claude/wood-bowl/'
C={16:('rl2_16c',25,2,435),17:('rl2_17c',10,0,480),64:('rl2_64a',10,5,480),65:('rl2_65a',25,8,450),66:('rl2_66b',30,29,436),67:('rl1_67c',0,0,500),80:('rl2_80a',10,5,480),101:('rl2_101c',0,0,500),109:('rl2_109b',5,0,485),111:('rl2_111a',10,5,480),144:('rl3_144grille',20,5,470),153:('rl3_153c',8,3,480),160:('rl3_160c',10,0,480),163:('rl3_163b',35,0,440),166:('rl3_166a',10,0,480),245:('rl3_245b',10,3,480),195:('rl7_195net',15,3,470),244:('rl7_244a',0,0,500),255:('rl5_255b',5,3,485),271:('rl4_271a',10,0,480),279:('rl4_279a',10,0,480),285:('rl4_285c',20,0,480),
305:('rc2_305net',0,0,500),307:('rc2_307c',0,0,500),308:('rc2_308a',0,0,500),309:('rc2_309b',0,0,500),310:('rc2_310a',0,0,500),312:('rc2_312a',0,0,500),243:('rc2_243a',10,0,480),
292:('rc1_292a',0,0,500),294:('rc1_294b',0,0,500),297:('rc1_297a',45,0,410),299:('rc1_299b',0,0,500),301:('rc1_301a',0,0,500),302:('rc1_302a',0,0,500),304:('rc1_304a',0,0,500),
291:('rl9_291a',0,0,500),293:('rl9_293b',0,0,500),296:('rl8_296a',0,0,500),
298:('rl4_298a',70,5,390),303:('rl4_303a',20,0,480),311:('rl7_311a',10,3,480),79:('rl4_79fond',35,0,460),75:('retro3_orquejeune2',10,0,480)}
n=json.load(open('comfy/da/numeros.json'))
if __name__=='__main__':
    P=Image.new('RGB',(4*360,((len(C)+3)//4)*360))
    for i,(k,(f,x,y,c)) in enumerate(C.items()):
        a=Image.open(U%f).convert('RGB');s=a.width/500
        a=a.crop(tuple(int(v*s) for v in (x,y,x+c,y+c))).resize((480,480),Image.LANCZOS)
        a.save(J+n[str(k)],quality=88);a.save('comfy/da/retro/%d.jpg'%k,quality=92)
        P.paste(a.resize((360,360)),(i%4*360,i//4*360))
    P.save('/tmp/da/poses.jpg',quality=85)
