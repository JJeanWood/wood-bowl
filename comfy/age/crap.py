import cv2,numpy as np
I='/home/claude/wood-bowl/img/pilier_crapaud'
def pose(n,src,out,box,bas):
    a=cv2.resize(cv2.imread(I+n+'.jpg'),(480,480));t=cv2.imread('/tmp/age/pilier_crapaud%s_%s.png'%(n,src))
    x0,y0,x1,y1=box;m=np.full((480,480),cv2.GC_BGD,np.uint8);m[y0:y1,x0:x1]=cv2.GC_PR_FGD
    cx=(x0+x1)//2;m[y0+8:y1-8,cx-20:cx+20]=cv2.GC_FGD
    cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8);k,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    # efface l'ancien petit casque de la version vieillie
    X0,Y0,X1,Y1=bas;e=np.zeros((480,480),np.uint8);e[Y0:Y1,X0:X1]=255;t=cv2.inpaint(t,e,5,cv2.INPAINT_TELEA)
    w=cv2.GaussianBlur(f.astype(np.float32),(0,0),.8)[...,None];cv2.imwrite('/tmp/age/pilier_crapaud%s_%s.png'%(n,out),(t*(1-w)+a*w).astype(np.uint8))
if __name__=='__main__':
    pose('1','ja','jz',(195,8,312,128),(188,4,316,118))
    pose('2','ja','jz',(172,0,290,86),(170,0,300,66));pose('2','va','vz',(172,0,290,86),(170,0,300,66))
    cv2.imwrite('/tmp/pl/crap.jpg',np.hstack([cv2.resize(cv2.imread(I+n+'.jpg'),(480,480)) if not v else cv2.imread('/tmp/age/pilier_crapaud%s_%s.png'%(n,v)) for n,v in(('1',''),('1','jz'),('2',''),('2','jz'),('2','vz'))]))
