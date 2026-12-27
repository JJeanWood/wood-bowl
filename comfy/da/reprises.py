import sys;sys.path.insert(0,'comfy/da')
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
R={63:('rz8_63b',20,2,465),120:('rz8_120b',15,2,460),121:('rz8_121b',25,2,450),130:('rz8_130c',0,0,500),162:('rz8_162d',25,0,475),168:('rz8_168a',45,8,450),176:('rz8_176gris',25,0,475),190:('rz9_190d',0,0,480),191:('rz9_191d',0,0,500),196:('rz9_196c',10,10,480),203:('rz9_203net',0,0,500)}
S=390;H=S+40;im=Image.new('RGB',(4*S+40,(len(R)+1)//2*H),'#f1e9d2');d=ImageDraw.Draw(im)
for i,(n,(f,x0,y0,c)) in enumerate(R.items()):
    x=(i%2)*(2*S+40);y=i//2*H
    a=Image.open('/mnt/user-data/uploads/output/wb_%s_00001_.png'%f).convert('RGB');k=a.width/500
    im.paste(Image.open(f'comfy/da/retro/{n}.jpg').resize((S,S)),(x,y+40));im.paste(a.crop([int(v*k) for v in (x0,y0,x0+c,y0+c)]).resize((S,S),Image.LANCZOS),(x+S,y+40))
    d.text((x+8,y+5),f'{n} avant',font=F,fill='#1d1b18');d.text((x+S+8,y+5),f'{n} nouveau',font=F,fill='#b3261e')
im.save('/tmp/envoi/reprises-1.jpg',quality=90)
