# 자유 주행 구역의 도로를 그려 본다: netmap.py x0 z0 x1 z1 배율
import json,sys,cv2,numpy as np
x0,z0,x1,z1,sc=map(float,sys.argv[1:6]);R=json.load(open('roads.json'));W=int((x1-x0)*sc);H=int((z1-z0)*sc);im=np.full((H,W,3),250,np.uint8)
C=[(40,40,220),(30,120,240),(20,170,220),(60,160,60),(170,170,170),(210,210,210),(200,120,200),(230,230,180)]
for pas in (1,0):
    for c,v in R:
        k=c&7
        if (k>3)!=bool(pas):continue
        p=np.array(v).reshape(-1,3)[:,[0,2]]
        if (p[:,0].max()<x0 or p[:,0].min()>x1 or p[:,1].max()<z0 or p[:,1].min()>z1):continue
        q=((p-[x0,z0])*sc).astype(int);cv2.polylines(im,[q.reshape(-1,1,2)],False,C[k],1 if pas else (3 if not c&8 else 2),cv2.LINE_AA)
for x in range(int(np.ceil(x0/250)*250),int(x1),250):cv2.line(im,(int((x-x0)*sc),0),(int((x-x0)*sc),H),(235,215,200),1);cv2.putText(im,str(x),(int((x-x0)*sc)+2,10),0,.35,(120,60,0),1,cv2.LINE_AA)
for z in range(int(np.ceil(z0/250)*250),int(z1),250):cv2.line(im,(0,int((z-z0)*sc)),(W,int((z-z0)*sc)),(235,215,200),1);cv2.putText(im,str(z),(2,int((z-z0)*sc)-2),0,.35,(120,60,0),1,cv2.LINE_AA)
cv2.imwrite('../shots/nm.png',im)
