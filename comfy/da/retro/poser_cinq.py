# les cinq dernières (28/12, choix de Juju) : x, y, côté sur 500
from PIL import Image
C={'leg/L37':('rs2_349b',10,0,480),'amis/adrien_tortue':('rs2_352a',20,25,470),'amis/albert_elfe':('rs2_353b',5,0,480),'amis/nathan_gobelin':('rs1_358b',20,5,460),'amis/thomas_nain':('rs1_359a',30,10,460)}
im=Image.new('RGB',(2000,400))
for i,(d,(f,x,y,c)) in enumerate(C.items()):
    k=1024/500;a=Image.open('/mnt/user-data/uploads/output/wb_%s_00001_.png'%f).convert('RGB').crop([round(v*k) for v in (x,y,x+c,y+c)]).resize((480,480),Image.LANCZOS)
    a.save('/home/claude/wood-bowl/img/%s.jpg'%d,quality=90);im.paste(a.resize((400,400)),(i*400,0))
im.save('/tmp/envoi/cinq.jpg')
