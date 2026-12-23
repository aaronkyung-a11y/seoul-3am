import json,numpy as np,heapq,sys
from scipy.spatial import cKDTree
R=json.load(open('roads.json'))
# 꼭짓점 스냅
P=[];seg=[]
for i,(c,v) in enumerate(R):
    p=np.array(v).reshape(-1,3);k=c&7
    if k in(6,7): continue
    b=len(P)
    for q in p:P.append(q)
    seg.append((c,b,len(p)))
P=np.array(P);T=cKDTree(P[:,[0,2]])
par=np.arange(len(P))
def f(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
pairs=T.query_pairs(0.8,output_type='ndarray')
for a,b in pairs:
    if abs((P[a,1] if P[a,1]>0 else 0)-(P[b,1] if P[b,1]>0 else 0))<6 or P[a,1]<0 or P[b,1]<0:
        x,y=f(a),f(b)
        if x!=y:par[x]=y
root=np.array([f(i) for i in range(len(P))])
adj={}
CW=[.8,.9,1.1,1.4,2.2,3.5]
OWP=[1.15]
def add(a,b,w,c,o=0): adj.setdefault(a,[]).append((b,w,c,o))
for c,b,n in seg:
    k=c&7;pen=CW[k]*(1.35 if c&32 else 1)
    for j in range(b,b+n-1):
        L=np.hypot(P[j,0]-P[j+1,0],P[j,2]-P[j+1,2]);a,d=root[j],root[j+1]
        add(a,d,(L+.01)*pen,c);add(d,a,(L+.01)*pen,c,1 if c&8 else 0)
def near(x,z,cls=None,ang=None):
    d,i=T.query([x,z],k=60)
    best=None
    for dd,ii in zip(d,i):
        r=root[ii]
        if any(True for _ in adj.get(r,[])): 
            ks=[(c,o,b) for b,w,c,o in adj[r] if (c&7) in (cls or range(8)) and not c&32]
            if ang is not None:
                ks=[(c,o,b) for c,o,b in ks if o==0 and ((P[b,0]-P[r,0])*ang[0]+(P[b,2]-P[r,2])*ang[1])/(np.hypot(P[b,0]-P[r,0],P[b,2]-P[r,2])+1e-6)>.6]
            if not ks: continue
            return r
    return root[i[0]]
def path(a,b,cls=None,strict=False):
    D={a:0};pr={};h=[(0,a)]
    while h:
        d,u=heapq.heappop(h)
        if u==b:break
        if d>D[u]:continue
        for v,w,c,o in adj.get(u,[]):
            if cls and (c&7) not in cls: continue
            nd=d+w*((400 if strict else 1.15) if o else 1)
            if nd<D.get(v,1e18):D[v]=nd;pr[v]=(u,c);heapq.heappush(h,(nd,v))
    if b not in D:return None
    o=[b];cs=[]
    while o[-1]!=a:u,c=pr[o[-1]];o.append(u);cs.append(c)
    return o[::-1],cs[::-1]
def route(wp,cls=(0,1,2,3),strict=False):
    """wp: [(x,z)|(x,z,'T')] T=직선(터널)로 앞 점과 잇는다"""
    out=[];cl=[];prev=None
    for iw,w in enumerate(wp):
        q0=wp[max(0,iw-1)];q1=wp[min(len(wp)-1,iw+1)];g=np.array([q1[0]-q0[0],q1[1]-q0[1]],float);g/=np.hypot(*g)
        r=near(w[0],w[1],cls,g if strict else None)
        if prev is not None:
            if len(w)>2 and w[2]=='T':
                a,b=P[prev],P[r];n=int(np.hypot(*(b-a)[[0,2]])/12)
                for q in range(1,n+1):out.append([*(a[[0,2]]+(b-a)[[0,2]]*q/n),-2]);cl.append(-1)
            else:
                res=path(prev,r,cls,strict)
                if res is None:print('NO PATH',w);sys.exit(1)
                for u,c in zip(res[0][1:],res[1]):out.append([P[u,0],P[u,2],P[u,1] if c&16 else -1]);cl.append(c)
        else:out.append([P[r,0],P[r,2],P[r,1]]);cl.append(1)
        prev=r
    return np.array(out),cl
if __name__=='__main__':
    import map as M
    WP={
     'A':[(-1150,-3860),(-1160,-3400),(-1140,-2790),(-1020,-2750),(-720,-2300),(-610,-1730),(-140,-520,'T'),(-285,450),(-150,700),(100,1200),(250,1800),(330,2230),(760,3300),(950,3900),(1160,4320),(1330,5000),(1560,5500)],
     'B':[(-2400,2060),(-600,2660),(400,2230),(1100,1700),(1800,1150),(2500,0),(3200,-390),(4600,150),(6200,700),(8000,1390)],
     'C':[(3400,4640),(5000,4060),(6460,3490),(6100,2600),(5740,1680),(5000,1760),(4340,1870),(2660,2630),(2950,3400),(3330,4660)],
     'D':[(-1160,-1760),(-900,-1370),(-560,-1100),(-440,-700),(100,-400),(560,-130),(980,-330),(1090,-560),(1120,-800),(1100,-1500),(1390,-2100),(1560,-2700),(1740,-3200),(1680,-3480)],
    }
    out={}
    for k,w in WP.items():
        p,c=route(w,(0,) if k=='B' else (1,2,3),k=='B');L=np.hypot(*np.diff(p[:,:2],axis=0).T).sum();print(k,len(p),round(L));out[k]=[p.tolist(),c]
    json.dump(out,open('raw.json','w'))
    M.draw(-3000,-4500,8500,6000,1900,'c_all.png',2,[(np.array(out[k][0])[:,:2],c) for k,c in zip('ABCD',[(255,255,0),(255,0,255),(0,255,0),(255,120,255)])],1000)
