import sys,cv2,numpy as np;sys.path.insert(0,'comfy')
import duo4 as q
from fete_monter import titre
from PIL import Image,ImageFilter
Z=3;im=Image.open(q.U+'duo4_a_00001_.png').convert('RGB');a=np.array(im.resize((q.W*Z,q.H*Z),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,60,2))).astype(np.float32)
for n in('jojo','jambe'):
    c,v,g=q.carte(n,Z);k=cv2.erode(g,np.ones((5,5))) if n=='jojo' else np.maximum(g,cv2.GaussianBlur(cv2.erode((v>.75).astype(np.float32),np.ones((9,9))),(0,0),3)*np.fromfunction(lambda y,x:(y<300*Z),v.shape))
    k=np.clip(k,0,1)[...,None];a=a*(1-k)+c*k
b=a.clip(0,255).astype(np.uint8);k=np.zeros(b.shape[:2],np.uint8)
for P in([(1285,175),(1412,175),(1397,222),(1362,262),(1335,296),(1285,310)],[(1850,185),(1918,185),(1918,256),(1880,262),(1850,240)],[(1905,690),(1975,690),(1975,775),(1905,775)]):cv2.fillPoly(k,[np.array(P,np.int32)],1)
k&=(b.max(2)>70).astype(np.uint8)|(b.max(2)<22).astype(np.uint8);b=cv2.inpaint(b,cv2.dilate(k,np.ones((7,7),np.uint8)),5,cv2.INPAINT_TELEA);im=Image.fromarray(b);titre(im,'BONNE ANNÉE 2027 !',q.W*Z//2,int(884*Z),440,(255,226,90),(214,52,58),arc=-36,ang=-4)
im.save('/tmp/fe/duo.png');im.resize((2600,int(2600*im.height/im.width)),Image.LANCZOS).save('/home/claude/bonne-annee-2027-la-jambe-et-jojo.jpg',quality=92)
P=Image.new('RGB',(2000,1000));P.paste(im.crop((1120,80,2120,1080)),(0,0));P.paste(im.crop((1800,250,2800,1250)),(1000,0));P.save('/tmp/fe/c1.jpg')
