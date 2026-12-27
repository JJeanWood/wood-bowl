import cv2,numpy as np,glob,sys
def g(p):
    a=cv2.cvtColor(cv2.resize(cv2.imread(p),(512,512),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)
    r=np.abs(a-cv2.GaussianBlur(a,(0,0),1.5));s=cv2.blur(cv2.absdiff(cv2.dilate(a,np.ones((9,9))),cv2.erode(a,np.ones((9,9)))),(3,3));f=s<14
    return r[f].mean()
for q in sorted(glob.glob(f'/mnt/user-data/uploads/output/wb_{sys.argv[1]}_*')): print(q.split('_')[2],'%.2f'%g(q),end='  ')
