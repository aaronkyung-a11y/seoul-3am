# 사진 여러 장을 한 장으로: mont.py <한 줄 수> <너비> 이름...
import cv2,numpy as np,sys
c=int(sys.argv[1]);w=int(sys.argv[2]);R='/home/claude/run3/shots/';A=[cv2.imread(R+n) for n in sys.argv[3:]];h=int(w*A[0].shape[0]/A[0].shape[1]);A=[cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) for a in A]
while len(A)%c:A.append(A[0]*0)
cv2.imwrite(R+'g.jpg',np.vstack([np.hstack(A[i:i+c]) for i in range(0,len(A),c)]))
