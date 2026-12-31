from PIL import Image,ImageDraw,ImageFont
F=[f for f in __import__('subprocess').run('fc-list : file',shell=1,capture_output=1,text=1).stdout.replace(':','').split('\n') if 'Bold' in f and 'DejaVuSans' in f and 'Mono' not in f][0].strip()
N=[('photo_jaune','La photo des six'),('main','La Jambe et Hugo, la poignée de main'),('defi','Corbak contre Vaelmorn, le défi'),('chopes','Corbak et Hugo trinquent'),('orques','Toy Toy et Corbak, entre brutes'),('ballon','La Jambe et Vaelmorn, à qui le ballon ?'),
('photo_rouge','La photo des six, autre rangée'),('potion','Grexouille fait goûter sa potion à Hugo'),('dos','Toy Toy et Hugo, bras croisés'),('complot','Vaelmorn et Grexouille mijotent un coup'),('poing','La Jambe contre Grexouille, le face-à-face'),('cartes','Hugo et Vaelmorn jouent aux cartes')]
f=ImageFont.truetype(F,30);w,h=960,640
for p in(0,1):
    P=Image.new('RGB',(2*w+30,3*(h+62)+10),(16,22,26));d=ImageDraw.Draw(P)
    for i,(n,t) in enumerate(N[p*6:p*6+6]):
        x,y=10+i%2*(w+10),10+i//2*(h+62);P.paste(Image.open('comfy/duo/finies/%s.png'%n).resize((w,h),Image.LANCZOS),(x,y));d.text((x+8,y+h+10),'%d. %s'%(p*6+i+1,t),font=f,fill=(255,216,74))
    P.save('/tmp/duo/legendes-ensemble-%d.jpg'%(p+1),quality=90)
