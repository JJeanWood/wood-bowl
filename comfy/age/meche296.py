# efface la mèche noire sous le casque du crapaud 296
import numpy as np
from PIL import Image
def meche(p):
    a=np.array(Image.open(p).convert('RGB')).astype(int);v=np.median(a[400:420,440:620].reshape(-1,3),0);v=a[262,480]
    z=a[241:292,490:585];z[z.sum(2)<460]=v
    z[(abs(z-v).sum(2)>40)]=v
    Image.fromarray(a.astype('uint8')).save(p,quality=96)
if __name__=='__main__':import sys;meche(sys.argv[1])
