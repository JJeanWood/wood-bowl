from PIL import Image
k=1024/500;x,y,c=10,0,480
Image.open('/mnt/user-data/uploads/output/wb_rs3_L24d_00001_.png').convert('RGB').crop([round(v*k) for v in (x,y,x+c,y+c)]).resize((480,480),Image.LANCZOS).save('/home/claude/wood-bowl/img/leg/L24.jpg',quality=90)
