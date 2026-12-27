import sys;sys.path.insert(0,'comfy/da')
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
R={161:('rz10_161gris',0,0,490),178:('rz11_178d',15,0,475),179:('rz11_179c',5,0,480),180:('rz11_180b' if 0 else 'rz11_180f',15,5,475),236:('rz10_236f',15,5,475),243:('rz10_243f',0,0,500),265:('rz10_265a',10,20,470),266:('rz10_266d',10,0,475),269:('rz10_269f',0,0,500)}
S=390;H=S+40;im=Image.new('RGB',(4*S+40,(len(R)+1)//2*H),'#f1e9d2');d=ImageDraw.Draw(im)
for i,(n,(f,x0,y0,c)) in enumerate(R.items()):
    x=(i%2)*(2*S+40);y=i//2*H
    a=Image.open('/mnt/user-data/uploads/output/wb_%s_00001_.png'%f).convert('RGB');k=a.width/500
    im.paste(Image.open(f'comfy/da/retro/{n}.jpg').resize((S,S)),(x,y+40));im.paste(a.crop([int(v*k) for v in (x0,y0,x0+c,y0+c)]).resize((S,S),Image.LANCZOS),(x+S,y+40))
    d.text((x+8,y+5),f'{n} avant',font=F,fill='#1d1b18');d.text((x+S+8,y+5),f'{n} nouveau',font=F,fill='#b3261e')
im.save('/tmp/envoi/les-neuf-derniers.jpg',quality=90)
