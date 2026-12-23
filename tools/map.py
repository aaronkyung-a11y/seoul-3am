import json,cv2,numpy as np,sys
R=json.load(open('roads.json'));mask=cv2.imread('/home/claude/p73/data/mask.webp')
def draw(x0,z0,x1,z1,W,fn,cls=6,course=None,grid=500):
    s=W/(x1-x0);H=int((z1-z0)*s);im=np.full((H,W,3),18,np.uint8)
    a=[int((x0+11500)/5),int((z0+7500)/5),int((x1+11500)/5),int((z1+7500)/5)]
    m=cv2.resize(mask[max(0,a[1]):a[3],max(0,a[0]):a[2]],(W,H));im[m[:,:,0]>127]=(90,50,20);im[(m[:,:,1]>127)]=(25,45,25)
    C=[(80,80,255),(60,170,255),(0,230,230),(120,200,120),(110,110,110),(70,70,70),(60,60,60),(150,60,150)]
    for pas in (1,0):
      for c,v in R:
        k=c&7
        if k>cls or (k>=4)!=(pas==1): continue
        p=np.array(v).reshape(-1,3)[:,[0,2]]
        if p[:,0].max()<x0 or p[:,0].min()>x1 or p[:,1].max()<z0 or p[:,1].min()>z1: continue
        q=((p-[x0,z0])*s*8).astype(np.int32);col=C[k]
        if c&16: col=(255,255,255)
        cv2.polylines(im,[q],False,col,1 if k>=4 or c&32 else 2,cv2.LINE_AA,3)
    if course is not None:
        for q,col in course: cv2.polylines(im,[((np.array(q)-[x0,z0])*s*8).astype(np.int32)],False,col,2,cv2.LINE_AA,3)
    g=grid
    for x in range(int(np.ceil(x0/g)*g),int(x1),g): cv2.line(im,(int((x-x0)*s),0),(int((x-x0)*s),H),(60,60,60),1);cv2.putText(im,str(x),(int((x-x0)*s)+2,12),0,.4,(200,200,200),1,cv2.LINE_AA)
    for z in range(int(np.ceil(z0/g)*g),int(z1),g): cv2.line(im,(0,int((z-z0)*s)),(W,int((z-z0)*s)),(60,60,60),1);cv2.putText(im,str(z),(2,int((z-z0)*s)-2),0,.4,(200,200,200),1,cv2.LINE_AA)
    cv2.imwrite(fn,im)
if __name__=="__main__":
    draw(-3200,-4800,3000,-300,1900,'m_city.png',4);draw(1800,-400,9000,6000,1900,'m_gn.png',3);draw(-8000,-1500,8000,5500,1900,'m_all.png',2,grid=1000)
