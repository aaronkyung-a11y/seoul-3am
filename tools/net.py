# 자유 주행 구역(광화문 ~ 동대문)의 도로망 → site/data/net.json
import json,numpy as np,heapq
from scipy.ndimage import gaussian_filter1d,median_filter,minimum_filter1d,gaussian_filter
from scipy.spatial import cKDTree
R=json.load(open('roads.json'));NEAR=np.fromfile('near.f32',np.float32).reshape(481,801)
# 부드럽게 고른 땅: 모든 길이 같은 높이판 위에 놓이므로 교차로에서 어긋나지 않는다
GX,GZ=np.meshgrid(np.arange(-1700,2300,10.),np.arange(-4700,-2300,10.))
def tri(A0,x,z,ox,oz,s):
    fx=np.clip((np.asarray(x)-ox)/s,0,A0.shape[1]-1.01);fz=np.clip((np.asarray(z)-oz)/s,0,A0.shape[0]-1.01);i=fx.astype(int);j=fz.astype(int);u=fx-i;v=fz-j
    A,B,C,E=A0[j,i],A0[j,i+1],A0[j+1,i],A0[j+1,i+1];return np.where(u+v<=1,A+(B-A)*u+(C-A)*v,E+(C-E)*(1-u)+(B-E)*(1-v))
hAt=lambda x,z:tri(NEAR,x,z,-11500,-7500,31.25)
SM=gaussian_filter(hAt(GX,GZ),4.5,mode='nearest')
def hS(x,z):
    fx=(np.asarray(x)+1700)/10;fz=(np.asarray(z)+4700)/10;i=np.clip(fx.astype(int),0,SM.shape[1]-2);j=np.clip(fz.astype(int),0,SM.shape[0]-2);u=fx-i;v=fz-j
    return SM[j,i]*(1-u)*(1-v)+SM[j,i+1]*u*(1-v)+SM[j+1,i]*(1-u)*v+SM[j+1,i+1]*u*v
# 길 찾기 그래프와 평행 도로 표본
V={};E={};sp=[]
def nid(p):
    k=(round(p[0]*2),round(p[1]*2));
    if k not in V:V[k]=p
    return k
for c,v in R:
    k=c&7;p=np.array(v).reshape(-1,3)[:,[0,2]]
    if p[:,0].max()<-1900 or p[:,0].min()>2300 or p[:,1].max()<-4900 or p[:,1].min()>-2300:continue
    if k<=3:
        for a,b in zip(p[:-1],p[1:]):
            L=float(np.hypot(*(b-a)));
            if L<.05:continue
            i,j=nid(tuple(a)),nid(tuple(b));w=L*(3 if c&32 else 1);E.setdefault(i,[]).append((j,w));E.setdefault(j,[]).append((i,w))
            if not c&32:
                n=max(1,int(L/6))
                for q in range(n):sp.append([*(a+(b-a)*(q+.5)/n),*((b-a)/L),k,1 if c&8 else 0])
sp=np.array(sp);ST=cKDTree(sp[:,:2]);VK=list(V);VT=cKDTree(np.array([V[k] for k in VK]))
def path(a,b):
    s=VK[VT.query(a)[1]];t=VK[VT.query(b)[1]];D={s:0};P={};H=[(0,s)]
    while H:
        d,u=heapq.heappop(H)
        if u==t:break
        if d>D[u]:continue
        for v,w in E[u]:
            if d+w<D.get(v,1e18):D[v]=d+w;P[v]=u;heapq.heappush(H,(d+w,v))
    o=[t]
    while o[-1]!=s:o.append(P[o[-1]])
    return np.array([V[k] for k in o[::-1]]),D[t]
def resample(p,ds):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];k=np.r_[True,np.diff(s)>1e-6];p=p[k];s=s[k];n=max(2,int(round(s[-1]/ds)));t=np.linspace(0,s[-1],n+1);return np.column_stack([np.interp(t,s,p[:,q]) for q in (0,1)])
def tang(p):
    d=np.gradient(p,axis=0);return d/np.maximum(1e-9,np.hypot(*d.T))[:,None]
def center(p):
    t=tang(p);off=np.zeros(len(p));wid=np.full(len(p),np.nan)
    for i,(q,d) in enumerate(zip(p,t)):
        ii=ST.query_ball_point(q,42)
        if not ii:continue
        S=sp[ii];r=S[:,:2]-q;al=r@d;la=r@np.array([-d[1],d[0]]);cs=S[:,2]*d[0]+S[:,3]*d[1];m=(np.abs(al)<14)&(np.abs(cs)>.94)&(S[:,5]>0);L=np.r_[la[m],0];lo,hi=L.min(),L.max()
        if 5<hi-lo<40:off[i]=(lo+hi)/2;wid[i]=hi-lo
    return off,wid,t
# 이름, 지나는 곳, 반폭 범위. 끝점은 다른 길의 이름으로 적으면 그 길의 가운데에 붙인다
N=[('세종대로',[(-1140,-3900),(-1140,-3350),(-1140,-2770)],(12.5,15)),
   ('종로',[(-1142,-3350),(-640,-3360),(200,-3380),(700,-3420),(1055,-3440),(1690,-3462)],(12.5,14)),
   ('을지로',[(-1140,-2768),(-1022,-2766),(-985,-2880),(-645,-2890),(0,-2912),(715,-2955),(1085,-2985),(1590,-2900)],(11.5,13)),
   ('율곡로',[(-1140,-3895),(-900,-3975),(-625,-3945),(-340,-4085),(-230,-4143),(10,-4148)],(11,13)),
   ('이화로',[(640,-3985),(1070,-4018),(1280,-3985),(1480,-3750),(1690,-3480)],(10.5,12.5)),
   ('우정국로',[(-628,-3945),(-625,-3880),(-616,-3560),(-617,-3430),(-633,-3290),(-641,-3200),(-645,-2990),(-650,-2893)],(10.5,12.5),1),
   ('삼일대로',[(-212,-3360),(-216,-2905)],(11,13)),
   ('돈화문로',[(10,-4145),(190,-3385)],(8.2,9)),
   ('창경궁로',[(640,-3985),(662,-3730),(680,-3480),(693,-3390),(700,-3190),(706,-2990),(712,-2958)],(9.2,10.5),1),
   ('대학로',[(1075,-4015),(1055,-3445),(1085,-2985)],(10.5,12.5)),
   ('장충단로',[(1700,-3470),(1740,-3300),(1735,-3190),(1600,-2905)],(10.5,12.5))]
DS=4.0;RD=[]
for name,wp,hw,*di in N:
    P=[];tot=0
    for a,b in zip(wp[:-1],wp[1:]):
        q,L=(np.array([a,b],float),np.hypot(a[0]-b[0],a[1]-b[1])) if di else path(a,b);tot+=L;P.append(q if not P else q[1:])
    p=resample(np.vstack(P),DS)
    if di:p=resample(np.column_stack([gaussian_filter1d(p[:,k],6,mode='nearest') for k in(0,1)]),DS)
    for it in range(2):
        o,w,t=center(p);o=gaussian_filter1d(median_filter(o,31,mode='nearest'),7,mode='nearest');p=p+np.column_stack([-t[:,1],t[:,0]])*o[:,None];p=np.column_stack([gaussian_filter1d(median_filter(p[:,k],5,mode='nearest'),5,mode='nearest') for k in(0,1)]);p=resample(p,DS)
    o,w,t=center(p);bad=np.isnan(w);w=np.interp(np.arange(len(w)),np.flatnonzero(~bad),w[~bad]) if (~bad).any() else np.zeros(len(w))
    h=np.clip((gaussian_filter1d(median_filter(w,31,mode='nearest'),10)+13)/2,*hw);RD.append([name,p,float(np.median(h))]);print(name,'길이',round(len(p)*DS),'경로',round(tot),'반폭',round(float(np.median(h)),1))
# 끝점을 만나는 길의 가운데에 붙인다
ENDS=[(0,0,3,0),(0,1,2,0),(1,0,0,None),(1,1,4,1),(2,1,10,1),(3,1,7,0),(4,0,8,0),(5,0,3,None),(5,1,2,None),(6,0,1,None),(6,1,2,None),(7,1,1,None),(8,1,2,None),(9,0,4,None),(9,1,2,None),(10,0,1,1)]
def snap(r,e,tgt,L=16):
    p=RD[r][1];i=0 if e==0 else -1;d=tgt-p[i];n=len(p);s=np.arange(n) if e==0 else n-1-np.arange(n);w=np.clip(1-s/L,0,1);w=w*w*(3-2*w);RD[r][1]=p+d*w[:,None]
for r,e,q,k in ENDS:
    if k is None:
        T=RD[q][1];p=RD[r][1];i=0 if e==0 else -1;j=np.argmin(np.hypot(*(T-p[i]).T));d=np.hypot(*(T[j]-p[i]))
        if j<8:j=0
        if j>len(T)-9:j=len(T)-1
        snap(r,e,T[j]);print(RD[r][0],'끝',e,'→',RD[q][0],round(float(d),1),'m 옮김',(j,len(T)))
    else:
        a=RD[r][1][0 if e==0 else -1];b=RD[q][1][0 if k==0 else -1];m=(a+b)/2;print(RD[r][0],'끝',e,'↔',RD[q][0],round(float(np.hypot(*(a-b))),1),'m 벌어짐');snap(r,e,m);snap(q,k,m)
for r in RD:r[1]=resample(r[1],DS)
json.dump([[n,p.round(2).tolist(),h] for n,p,h in RD],open('/tmp/net0.json','w'))

# ---------- 만나는 곳
NM={frozenset((0,3)):'광화문',frozenset((0,1)):'세종로사거리',frozenset((0,2)):'시청',frozenset((3,5)):'안국역',frozenset((3,7)):'창덕궁',frozenset((1,5)):'종각역',frozenset((1,6)):'종로2가',frozenset((1,7)):'종로3가',frozenset((1,8)):'종로4가',frozenset((1,9)):'종로5가',frozenset((1,4,10)):'동대문',frozenset((2,5)):'을지로입구',frozenset((2,6)):'을지로2가',frozenset((2,8)):'을지로4가',frozenset((2,9)):'을지로5가',frozenset((2,10)):'동대문역사문화공원',frozenset((4,8)):'원남동',frozenset((4,9)):'이화사거리'}
T=[cKDTree(p) for _,p,_ in RD];ND=[]
for a in range(len(RD)):
    for b in range(a+1,len(RD)):
        d,j=T[b].query(RD[a][1]);i=int(np.argmin(d))
        if d[i]>6:continue
        c=(RD[a][1][i]+RD[b][1][j[i]])/2;g=[n for n in ND if np.hypot(*(n['p']-c))<30]
        if g:g[0]['r'].update({a:i,b:int(j[i])})
        else:ND.append(dict(p=c,r={a:i,b:int(j[i])}))
TG=[tang(p) for _,p,_ in RD]
for n in ND:
    n['n']=NM[frozenset(n['r'])];n['R']=round(1.36*max(RD[r][2] for r in n['r']),1);n['w']={}
    for r,i in n['r'].items():
        t=TG[r][i];w=0
        for q,j in n['r'].items():
            if q!=r:
                u=TG[q][j];sn=abs(t[0]*u[1]-t[1]*u[0]);w=max(w,RD[q][2]/max(.5,sn)+3.0)
        n['w'][r]=round(float(max(w,n['R']*.82)),1)
    print(n['n'],n['p'].round(),n['r'],n['R'],n['w'])
# ---------- 높이, 건물, 앞마당
BL=json.load(open('blds.json'));cen=np.array([np.array(b[3][:2]) for b in BL]);BT=cKDTree(cen);AP=np.vstack([p for _,p,_ in RD]);AH=np.concatenate([np.full(len(p),h) for _,p,h in RD]);ART=cKDTree(AP);cand=set();[cand.update(l) for l in BT.query_ball_point(AP[::6],170)];kill=[];tall=0
FR=[[np.full(len(p),40.),np.full(len(p),40.),np.zeros(len(p)),np.zeros(len(p))] for _,p,_ in RD]
for bi in cand:
    i,H,mh,v=BL[bi];v=np.array(v).reshape(-1,2);w=np.vstack([v,v[:1]]);L=np.hypot(*np.diff(w,axis=0).T);q=np.vstack([a+(b-a)*np.linspace(0,1,max(2,int(l/3)+1))[:-1,None] for a,b,l in zip(w[:-1],w[1:],L)]);d0=ART.query(q)[0]
    if d0.min()>45:continue
    if mh>0 and mh>7:continue
    dead=any((np.hypot(*(q-n['p']).T)<n['R']+1.5).any() for n in ND);pend=[]
    if not dead:
        for r,(_,p,h) in enumerate(RD):
            d,j=T[r].query(q)
            if d.min()>45:continue
            nn=np.column_stack([-TG[r][:,1],TG[r][:,0]]);rel=q-p[j];la=(rel*nn[j]).sum(1);al=(rel*TG[r][j]).sum(1);on=np.abs(al)<6;e=np.abs(la)-h
            if on.any() and (e[on]<2.2).any():dead=True;break
            for a,b,c in zip(j[on],la[on],e[on]):pend.append((r,a,b,c))
    if dead:kill.append(int(i));tall+=H>30;continue
    for r,a,b,c in pend:
        k=1 if b>0 else 0
        if c<FR[r][k][a]:FR[r][k][a]=c;FR[r][k+2][a]=H
print('건물',len(cand),'지운 것',len(kill),'30 m 넘는 것',tall)
rd=lambda a,q=2:np.round(np.asarray(a,float),q).tolist();sm=lambda f:gaussian_filter1d(minimum_filter1d(np.clip(f-.4,1.8,7),5,mode='nearest'),3,mode='nearest');out=[]
SH=dict(이화로='율곡로')
for r,(name,p,h) in enumerate(RD):
    y=hS(p[:,0],p[:,1])+.3;n=np.column_stack([-TG[r][:,1],TG[r][:,0]]);cut=[]
    for sd in(-1,1):
        q=p+n*sd*(h+1.2);c=np.zeros(len(p),bool)
        for N_ in ND:c|=np.hypot(*(q-N_['p']).T)<N_['R']+1.0
        for o,(_,po,ho) in enumerate(RD):
            if o!=r:c|=T[o].query(q)[0]<ho+1.0
        cut.append(c.astype(int).tolist())
    jn=[[n_['r'][r],n_['w'][r]] for n_ in ND if r in n_['r']];ds=float(np.hypot(*np.diff(p,axis=0).T).mean());g=np.abs(np.diff(y)/ds).max();print(name,len(p),'경사',round(float(g),3),'높이',y.min().round(1),y.max().round(1),'최소 반지름',round(1/max(1e-6,np.abs(np.gradient(np.unwrap(np.arctan2(TG[r][:,1],TG[r][:,0])))/ds)[6:-6].max())))
    out.append(dict(n=SH.get(name,name),ds=ds,x=rd(p[:,0]),y=rd(y),z=rd(p[:,1]),h=h,fl=rd(np.clip(FR[r][0],0,40),1),fr=rd(np.clip(FR[r][1],0,40),1),bl=np.minimum(FR[r][2],99).astype(int).tolist(),br=np.minimum(FR[r][3],99).astype(int).tolist(),wl=rd(sm(FR[r][0]),1),wr=rd(sm(FR[r][1]),1),cl=cut[0],cr=cut[1],jn=jn))
json.dump(dict(roads=out,nodes=[dict(n=n['n'],x=round(float(n['p'][0]),1),z=round(float(n['p'][1]),1),y=round(float(hS(*n['p']))+.3,2),R=n['R'],r=[[int(k),int(v)] for k,v in n['r'].items()]) for n in ND],kill=kill),open('../site/data/net.json','w'),separators=(',',':'),ensure_ascii=False)
import os;print(os.path.getsize('../site/data/net.json'))
import cv2
im=cv2.imread('../shots/nm.png');C=[(255,0,255),(0,0,0),(255,120,0),(0,0,255),(120,0,120),(0,120,0),(255,0,0),(0,90,160),(80,80,0),(200,0,120),(0,160,160)]
for (n,p,h),c in zip(RD,C):cv2.polylines(im,[((p-[-1700,-4900])*.5).astype(int).reshape(-1,1,2)],False,c,2,cv2.LINE_AA)
cv2.imwrite('../shots/nm2.png',im[250:1250,200:1800])
