from PIL import Image,ImageDraw,ImageFont
import os
E1=Image.open('/tmp/e1.png');E2=Image.open('/tmp/e2.png');R='/home/claude/wood-bowl/'
c1=lambda l,c:E1.crop((c*384,l*384,c*384+384,l*384+384))
c2=lambda i:E2.crop(((i-1)%6*384,(i-1)//6*384,(i-1)%6*384+384,(i-1)//6*384+384))
def cad(im,x,y,s):return im.crop((x,y,x+s,y+s)).resize((384,384),Image.LANCZOS)
A={'equilibre':cad(c2(1),12,12,360),'sol':c2(7),'contre':c2(10),'pressing':cad(c2(13),45,45,300),'aerien':c2(14),'mur':cad(c2(4),32,32,320)}
B={'equilibre':cad(c2(18),40,20,325),'sol':cad(c1(1,5),20,0,350),'contre':cad(c2(20),0,30,350),'pressing':cad(c2(24),30,30,324),'aerien':c2(22),'mur':cad(c1(5,5),10,0,370)}
for n,D in(('A',A),('B',B)):
    os.makedirs(n,exist_ok=True)
    for k,i in D.items():i.resize((256,256),Image.LANCZOS).save(f'{n}/{k}.webp',quality=88)
NOM=[('equilibre','Équilibré'),('sol','Jeu au sol'),('contre','Contre-attaque'),('pressing','Pressing'),('aerien','Jeu aérien'),('mur','Mur')]
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def rond(im,t):
    im=im.convert('RGB').resize((t*3,t*3),Image.LANCZOS);m=Image.new('L',(t*3,t*3));ImageDraw.Draw(m).ellipse((0,0,t*3-1,t*3-1),fill=255);o=Image.new('RGB',(t*3,t*3),(18,38,46));o.paste(im,(0,0),m);return o.resize((t,t),Image.LANCZOS)
W=1180;H=130+6*250;P=Image.new('RGB',(W,H),(18,38,46));d=ImageDraw.Draw(P)
for x,t in((330,'AUJOURD\'HUI'),(640,'A : L\'OBJET'),(960,'B : LE JOUEUR')):d.text((x,60),t,font=F(28),fill='#f5c518',anchor='mm')
for r,(k,n) in enumerate(NOM):
    y=120+r*250;d.text((20,y+115),n,font=F(22),fill='white',anchor='lm')
    for x,im in((330,Image.open(R+f'img/embl/{k}.webp')),(640,A[k]),(960,B[k])):P.paste(rond(im,230),(x-115,y))
P.save('essai-emblemes.png')
