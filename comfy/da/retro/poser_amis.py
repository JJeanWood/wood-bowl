# Légendes des copains : choix de Juju du 27/12 au soir (Grexouille : portrait actuel gardé) ; yeux d'Hugo rouges -> marron
import numpy as np,cv2
from PIL import Image
U='/mnt/user-data/uploads/output/wb_ra1_%s_00001_.png';J='/home/claude/wood-bowl/img/amis/'
a=cv2.imread(U%'hugoc')
for x0,y0,x1,y1 in((458,262,506,300),(636,296,682,338)):
    z=a[y0:y1,x0:x1];h=cv2.cvtColor(z,cv2.COLOR_BGR2HSV).astype(np.float32)
    m=((h[...,0]>160)|(h[...,0]<5))&(h[...,1]>130)
    h[...,0][m]=11;h[...,1][m]*=.8;h[...,2][m]*=.62
    a[y0:y1,x0:x1]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR)
cv2.imwrite(U%'hugonet',a)
for f,n in {'jambeb':'la_jambe','toytoya':'toy_toy','corbaka':'citybird_orque','vaela':'v2m_elfenoir','hugonet':'hugo_delire'}.items():
    Image.open(U%f).convert('RGB').resize((512,512),Image.LANCZOS).save(J+n+'.jpg',quality=90)
Image.open(U%'hugonet').convert('RGB').crop((280,200,800,720)).save('/tmp/da/hz.jpg')
W=Image.new('RGB',(3*450,900))
for i,n in enumerate(['la_jambe','hugo_delire','toy_toy','greg_chaos','citybird_orque','v2m_elfenoir']):W.paste(Image.open(J+n+'.jpg').resize((450,450)),(i%3*450,i//3*450))
W.save('/tmp/envoi/les-six-legendes.jpg',quality=90)
