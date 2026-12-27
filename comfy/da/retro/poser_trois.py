# 28/12, 0h54 (Juju) : 174 A, 101 A, 111 B ; 111 D = nouveau visage elfe_fs9 (Mirelle)
from PIL import Image
C={'elfenoir_s7':('174a',10,0,480),'elfe_fj1':('101a',15,0,475),'elfe_fs7':('111b',5,0,495),'elfe_fs9':('111d',10,0,480)}
k=1024/500;im=Image.new('RGB',(1600,480))
for i,(d,(f,x,y,c)) in enumerate(C.items()):
    a=Image.open('/mnt/user-data/uploads/output/wb_rs4_%s_00001_.png'%f).convert('RGB').crop([round(v*k) for v in (x,y,x+c,y+c)]).resize((480,480),Image.LANCZOS)
    a.save('/home/claude/wood-bowl/img/%s.jpg'%d,quality=90);im.paste(a.resize((400,400)),(i*400,0));im.paste(a.resize((64,64),Image.LANCZOS),(i*400+168,410))
im.save('/tmp/envoi/trois.jpg')
