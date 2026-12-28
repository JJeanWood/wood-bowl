# 28/12, 1h (Juju : « que des têtes différentes ») : nouvelles elfes et nouveaux piliers
import sys;sys.path.insert(0,'comfy/da')
from PIL import Image
from fond import fond
fond('rs5_E2b','rs5_E2bf','turquoise',[(0,0,330,760),(690,40,1024,620)]);fond('rs5_sanglier3b','rs5_sanglier3bf','turquoise')
C={'elfe_fs10':('rs5_E1a',20,10,470),'elfe_fs11':('rs5_E2bf',10,10,480),'elfe_fs12':('rs5_E4a',5,0,490),'elfe_fj4':('rs5_E3b',20,0,480),
'pilier_minotaure3':('rs5_minotaure3b',30,30,440),'pilier_minotaure4':('rs5_minotaure4a',15,5,480),'pilier_minotaure5':('rs5_minotaure5a',10,0,480),
'pilier_gargouille3':('rs5_gargouille3a',30,0,440),'pilier_gargouille4':('rs5_gargouille4a',30,10,440),'pilier_troll3':('rs5_troll3b',20,0,470),
'pilier_ours3':('rs5_ours3a',15,15,470),'pilier_ours4':('rs5_ours4a',5,0,480),'pilier_sanglier3':('rs5_sanglier3bf',20,0,470),'pilier_golem3':('rs5_golem3a',5,0,480),'pilier_ogre3':('rs5_ogre3a',25,10,460),'pilier_cerf3':('rs6_cerf3a',10,0,480),'pilier_crapaud3':('rs6_crapaud3b',30,0,470)}
k=1024/500
for d,(f,x,y,c) in C.items():
    Image.open('/mnt/user-data/uploads/output/wb_%s_00001_.png'%f).convert('RGB').crop([round(v*k) for v in (x,y,x+c,y+c)]).resize((480,480),Image.LANCZOS).save('/home/claude/wood-bowl/img/%s.jpg'%d,quality=90)
if __name__=='__main__':
    im=Image.new('RGB',(6*300,3*370),'#eee')
    for i,d in enumerate(C):
        a=Image.open('/home/claude/wood-bowl/img/%s.jpg'%d);X,Y=i%6*300,i//6*370
        im.paste(a.resize((294,294)),(X+3,Y+3));im.paste(a.resize((60,60),Image.LANCZOS),(X+120,Y+302))
    im.save('/tmp/envoi/diff.jpg',quality=88)
