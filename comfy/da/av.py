import json,sys
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
C=[(9,'rz1_9bf'),(10,'rz2_10bf'),(28,'rz2_28af'),(30,'rz1_30d'),(33,'rz2_33df'),(34,'rz2_34c'),(40,'rz2_40cf'),(56,'rz2_56a'),(57,'rz2_57b'),(78,'rz1b_78df')]
S=390;H=S+40;im=Image.new('RGB',(4*S+40,5*H),'#f1e9d2');d=ImageDraw.Draw(im)
for i,(n,f) in enumerate(C):
    x=(i%2)*(2*S+40);y=i//2*H
    im.paste(Image.open(f'comfy/da/retro/{n}.jpg').resize((S,S)),(x,y+40));im.paste(Image.open('/mnt/user-data/uploads/output/wb_%s_00001_.png'%f).convert('RGB').resize((S,S),Image.LANCZOS),(x+S,y+40))
    d.text((x+8,y+5),f'{n} avant',font=F,fill='#1d1b18');d.text((x+S+8,y+5),f'{n} nouveau',font=F,fill='#b3261e')
im.save('/tmp/envoi/tes-dix-avant-apres.jpg',quality=90)
