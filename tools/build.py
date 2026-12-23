import json,numpy as np,sys
from scipy.ndimage import gaussian_filter1d,median_filter,minimum_filter1d,maximum_filter1d
from scipy.spatial import cKDTree
R=json.load(open('roads.json'));raw=json.load(open('raw.json'));NEAR=np.fromfile('near.f32',np.float32).reshape(481,801)
def hAt(x,z):
    fx=np.clip((np.asarray(x)+11500)/31.25,0,799.99);fz=np.clip((np.asarray(z)+7500)/31.25,0,479.99);i=fx.astype(int);j=fz.astype(int);u=fx-i;v=fz-j
    A,B,C,E=NEAR[j,i],NEAR[j,i+1],NEAR[j+1,i],NEAR[j+1,i+1]
    return np.where(u+v<=1,A+(B-A)*u+(C-A)*v,E+(C-E)*(1-u)+(B-E)*(1-v))
# 평행 도로 탐색용: 선분 표본
sp=[]
for c,v in R:
    k=c&7
    if k>3 or c&32:continue
    p=np.array(v).reshape(-1,3)
    for a,b in zip(p[:-1],p[1:]):
        d=(b-a)[[0,2]];L=np.hypot(*d)
        if L<.1:continue
        n=max(1,int(L/6))
        for q in range(n):sp.append([*(a[[0,2]]+d*(q+.5)/n),*(d/L),k,1 if c&8 else 0])
sp=np.array(sp);ST=cKDTree(sp[:,:2])
def resample(p,ds):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))];keep=np.r_[True,np.diff(s)>1e-6];p=p[keep];s=s[keep];n=max(2,int(round(s[-1]/ds)));t=np.linspace(0,s[-1],n+1);return np.column_stack([np.interp(t,s,p[:,k]) for k in range(p.shape[1])])
def tang(p,loop=False):
    d=(np.roll(p,-1,0)-np.roll(p,1,0)) if loop else np.gradient(p,axis=0);return d/np.maximum(1e-9,np.hypot(*d.T))[:,None]
def center(p,k0):  # p: Nx2 → 양방향 도로의 가운데로 옮긴다
    t=tang(p);off=np.zeros(len(p));wid=np.full(len(p),np.nan)
    for i,(q,d) in enumerate(zip(p,t)):
        ii=ST.query_ball_point(q,48);
        if not ii:continue
        S=sp[ii];r=S[:,:2]-q;al=r@d;la=r@np.array([-d[1],d[0]]);cs=S[:,2]*d[0]+S[:,3]*d[1]
        m=(np.abs(al)<14)&(np.abs(cs)>.94)&(S[:,5]>0)&(S[:,4]<=max(2,k0))
        L=np.r_[la[m],0];lo,hi=L.min(),L.max()
        if 5<hi-lo<46:off[i]=(lo+hi)/2;wid[i]=hi-lo
    return off,wid,t
def smooth_curv(p,Rmin,ds,loop,it=4000):
    p=p.copy();N=len(p)
    for k in range(it):
        a=np.roll(p,1,0) if loop else np.vstack([2*p[0]-p[1],p[:-1]]);b=np.roll(p,-1,0) if loop else np.vstack([p[1:],2*p[-1]-p[-2]])
        lap=(a+b)/2-p;c=2*np.hypot(*lap.T)/ds**2
        w=(c>1/Rmin).astype(float)
        if w.max()==0 and k>20:break
        w=maximum_filter1d(w,9,mode='wrap' if loop else 'nearest');w=gaussian_filter1d(w,3,mode='wrap' if loop else 'nearest')
        p+=lap*np.minimum(1,w*1.4)[:,None]*.9
        if k%15==14:
            q=resample(np.vstack([p,p[:1]]) if loop else p,ds);p=q[:-1] if loop else q
    return p,k
def hermite(a,ta,b,tb,ds):
    L=np.hypot(*(b-a));n=int(L/ds);u=np.linspace(0,1,n+1)[1:-1,None];return (2*u**3-3*u**2+1)*a+(u**3-2*u**2+u)*L*ta+(-2*u**3+3*u**2)*b+(u**3-u**2)*L*tb
DS=4.0
def make(name,parts,loop=False,Rmin=48,two=True,hw=(10.5,13.5),sig=10,ysig=9,bw=None):
    P2=[];K=[];Y=[];W=[]
    for part in parts:
        if part=='TUNNEL':P2.append(None);continue
        r,cl=raw[part];p=np.array(r);k0=2
        q=resample(np.column_stack([p,np.array([c&7 for c in cl])]),DS);xy=q[:,:2]
        br=np.array([ (c&16)>0 for c in cl]);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))];sq=np.linspace(0,s[-1],len(q));idx=np.clip(np.searchsorted(s,sq),0,len(cl)-1);isbr=br[idx]
        yb=np.interp(sq,s,np.where(p[:,2]>0,p[:,2],np.nan_to_num(hAt(p[:,0],p[:,1]))))
        if two:
            o,w,t=center(xy,k0);bad=np.isnan(w);w=np.interp(np.arange(len(w)),np.flatnonzero(~bad),w[~bad]) if (~bad).any() else np.zeros(len(w))
            o=median_filter(o,41,mode='nearest');o=gaussian_filter1d(o,8,mode='nearest');w=gaussian_filter1d(median_filter(w,41,mode='nearest'),12);xy=xy+np.column_stack([-t[:,1],t[:,0]])*o[:,None]
        else:w=np.zeros(len(xy))
        ip=parts.index(part);J=9;J=9 if name!='F' else 2;a=J if (loop or (ip>0 and parts[ip-1]!='TUNNEL')) else 0;b=J if (loop or (ip<len(parts)-1 and parts[ip+1]!='TUNNEL')) else 0;sl=slice(a,len(xy)-b)
        P2.append([xy[sl],isbr[sl],yb[sl],w[sl]])
    X=[];BR=[];YB=[];WD=[];TN=[]
    for i,q in enumerate(P2):
        if q is None:
            a,b=P2[i-1][0],P2[i+1][0];m=hermite(a[-1],a[-1]-a[-6] if 0 else tang(a)[-3],b[0],tang(b)[3],DS);n=len(m)
            X.append(m);BR.append(np.zeros(n,bool));YB.append(np.linspace(P2[i-1][2][-1],P2[i+1][2][0],n));WD.append(np.zeros(n));TN.append(np.ones(n,bool))
        else:X.append(q[0]);BR.append(q[1]);YB.append(q[2]);WD.append(q[3]);TN.append(np.zeros(len(q[0]),bool))
    X=np.vstack(X);BR=np.concatenate(BR);YB=np.concatenate(YB);WD=np.concatenate(WD);TN=np.concatenate(TN)
    A=np.column_stack([X,BR,YB,WD,TN]).astype(float)
    if loop:A=np.vstack([A,A[:1]])
    A=resample(A,DS);
    if loop:A=A[:-1]
    md='wrap' if loop else 'nearest'
    if name=='B':A=A[:int(CUT/DS)]
    p=np.column_stack([gaussian_filter1d(A[:,0],sig/DS,mode=md),gaussian_filter1d(A[:,1],sig/DS,mode=md)])
    p,it=smooth_curv(p,Rmin*1.06,DS,loop)
    q=resample(np.vstack([p,p[:1]]) if loop else p,DS);p=q[:-1] if loop else q
    # 속성은 원래 진행 비율로 다시 얹는다
    T0=cKDTree(A[:,:2]);_,ni=T0.query(p);A=A[ni];N=len(p)
    br=gaussian_filter1d(A[:,2],1,mode=md)>.5;tn=A[:,5]>.5
    g=hAt(p[:,0],p[:,1])+.3;y=np.where(br,A[:,3]+.4,g)
    if tn.any():
        i0,i1=np.flatnonzero(tn)[[0,-1]];y[i0:i1+1]=np.linspace(y[max(0,i0-6)],y[min(N-1,i1+6)],i1-i0+1)
    y=median_filter(y,15,mode=md);
    # 경사 한도
    y=gaussian_filter1d(y,ysig,mode=md)
    gm=.095 if name!='D' else .11;M_=140
    for _ in range(3):
        lo=y.copy();hi=y.copy()
        for q in range(1,M_):
            for sg in(1,-1):
                yy=np.roll(y,sg*q)
                if not loop:
                    if sg>0:yy[:q]=np.inf
                    else:yy[-q:]=np.inf
                lo=np.minimum(lo,yy+gm*DS*q);yy=np.where(np.isinf(yy),-np.inf,yy);hi=np.maximum(hi,yy-gm*DS*q)
        y=(lo+hi)/2
    y=gaussian_filter1d(y,ysig*.7,mode=md)
    real=A[:,4]+13.0
    if two:
        h=np.clip(real/2,*hw);h=np.where(tn,6.6,np.where(br,np.minimum(h,10.8),h));h=gaussian_filter1d(minimum_filter1d(h,7,mode=md),6,mode=md)
    else:h=np.full(N,hw[0]*1.)
    kind=np.where(tn,3,np.where(br,2,0 if two else 1))
    t=tang(p,loop);d2=(np.roll(t,-1,0)-np.roll(t,1,0))/(2*DS)
    if not loop:d2[[0,-1]]=0
    k=t[:,0]*d2[:,1]-t[:,1]*d2[:,0]
    print(name,'len',N*DS,'it',it,'minR',round(1/np.abs(k).max(),1),'y',y.min().round(1),y.max().round(1),'grade',np.abs(np.diff(y)/DS).max().round(3),'bridge',(kind==2).sum()*DS,'tunnel',(kind==3).sum()*DS,'hw',h.min().round(1),h.max().round(1))
    return dict(n=name,loop=loop,two=two,ds=DS,x=p[:,0],z=p[:,1],y=y,h=h,k=kind,kap=k,real=real,g=g-.3,t=t)
CUT=13230
CS=[make('A',['A1','TUNNEL','A2'],ysig=8),make('B',['B'],two=False,hw=(8.4,8.4),Rmin=170,sig=30,ysig=20),make('C',['C1','C2','C3','C4'],loop=True,hw=(11.5,14),Rmin=46),make('D',['D'],hw=(6.9,8.5),Rmin=30,sig=9,ysig=7),make('E',['E'],two=False,hw=(8.4,8.4),Rmin=170,sig=30,ysig=20),make('F',['F1','F2'],loop=True,hw=(8.4,10.5),Rmin=60,sig=14,ysig=12),make('G',['G1','G2','G3','G4','G5'],loop=True,hw=(10.5,13.5),Rmin=46)]
# 건물 충돌
BL=json.load(open('blds.json'));cen=np.array([np.array(b[3]).reshape(-1,2).mean(0) for b in BL]);BT=cKDTree(cen)
def segd(P,q,loop):
    pass
out=[]
for C in CS:
    p=np.column_stack([C['x'],C['z']]);pt=cKDTree(p);N=len(p);n=np.column_stack([-C['t'][:,1],C['t'][:,0]])  # n: 진행 방향 오른쪽(+x→+z)
    cand=set();[cand.update(l) for l in BT.query_ball_point(p[::5],170)]
    kill=[];fl=np.full(N,40.);fr=np.full(N,40.);bhl=np.zeros(N);bhr=np.zeros(N);cut=0
    for bi in cand:
        i,H,mh,v=BL[bi];v=np.array(v).reshape(-1,2);w=np.vstack([v,v[:1]]);L=np.hypot(*np.diff(w,axis=0).T);q=np.vstack([a+(b-a)*np.linspace(0,1,max(2,int(l/3)+1))[:-1,None] for a,b,l in zip(w[:-1],w[1:],L)])
        d,j=pt.query(q)
        if d.min()>45:continue
        jj=j;la=((q-p[jj])*n[jj]).sum(1);e=np.abs(la)-C['h'][jj];on=np.abs(((q-p[jj])*C['t'][jj]).sum(1))<6
        kd=C['k'][jj]
        if (kd==3).all():continue
        if mh>0 and (g0:=hAt(*v.mean(0))+mh)>C['y'][jj].max()+5.5:continue
        if (kd==2).all() and hAt(*v.mean(0))+H<C['y'][jj].min()-1:continue
        # 도로를 넘어 양쪽에 걸친 건물 포함
        if (e[on]<2.2).any() if on.any() else False:kill.append(i);cut+=H>30;continue
        for a,b,c in zip(jj[on],la[on],e[on]):
            if b>0:
                if c<fr[a]:fr[a]=c;bhr[a]=H
            elif c<fl[a]:fl[a]=c;bhl[a]=H
    print(C['n'],'near',len(cand),'removed',len(kill),'tall',cut,'free L',np.percentile(fl,[5,25,50]).round(1),'R',np.percentile(fr,[5,25,50]).round(1))
    jn=[]
    if C['two']:
        X=set()
        for a in range(len(p)):
            if C['k'][a]!=0:continue
            ii=ST.query_ball_point(p[a],4.2)
            if any(abs(sp[q,2]*C['t'][a,0]+sp[q,3]*C['t'][a,1])<.72 for q in ii):X.add(a)
        X=sorted(X);grp=[]
        for a in X:
            if grp and a-grp[-1][-1]<=9:grp[-1].append(a)
            else:grp.append([a])
        for g_ in grp:
            c_=int(np.mean(g_));w_=max(3.,(g_[-1]-g_[0])*4/2+6);jn.append([c_,round(float(w_),1)])
        print('  junctions',len(jn))
    md='wrap' if C['loop'] else 'nearest'
    sm=lambda f:gaussian_filter1d(minimum_filter1d(np.clip(f-.4,1.8,7),5,mode=md),3,mode=md)
    r=lambda a,q=2:np.round(np.asarray(a,float),q).tolist()
    out.append(dict(id=C['n'],loop=C['loop'],two=C['two'],ds=float(np.hypot(*np.diff(p,axis=0).T).mean()),x=r(C['x']),y=r(C['y']),z=r(C['z']),h=r(C['h']),k=C['k'].tolist(),fl=r(np.clip(fl,0,40),1),fr=r(np.clip(fr,0,40),1),bl=np.minimum(bhl,99).astype(int).tolist(),br=np.minimum(bhr,99).astype(int).tolist(),wl=r(sm(fl),1),wr=r(sm(fr),1),kill=kill,jn=jn))
json.dump(out,open('courses.json','w'),separators=(',',':'))
np.savez('prof.npz',**{C['n']+q:C[q] for C in CS for q in('x','y','z','h','k','kap','real','g')})

import map as M
for C,o in zip(CS,out):
    print(C['n'],'len',round(o['ds']*len(o['x'])),'corners R:',sorted([round(1/v) for v in np.sort(np.abs(C['kap']))[::-1][:400:40]]))
M.draw(-3300,-4500,9000,6000,1900,'c_all.png',2,[(np.column_stack([C['x'],C['z']]),(255,0,255)) for C in CS],1000)
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(7,1,figsize=(15,17))
for a,C in zip(ax,CS):
    s=np.arange(len(C['x']))*DS;a.plot(s,C['g'],lw=.6,label='terrain');a.plot(s,C['y'],label='road');a.plot(s,np.array(C['k'])*5-10);a.set_title(C['n']);a.legend()
plt.tight_layout();plt.savefig('prof.png',dpi=70)
