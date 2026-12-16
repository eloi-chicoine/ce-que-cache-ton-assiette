import numpy as np
from PIL import Image
im=Image.open('/tmp/pb/src.png').convert('RGB'); a=np.array(im).astype(int); al=np.load('/tmp/pb/alpha.npy')
lum=a.sum(2)/3; H,W=al.shape
x0,x1,y0,y1=170,910,50,1422
yb=np.full(W,-1)
for x in range(W):
    col=np.nonzero(lum[440:720,x]<100)[0]
    if len(col) and al[600,x]>128: yb[x]=440+col.max()
xsv=np.nonzero(yb>0)[0]; print('opening cols',xsv.min(),xsv.max(), 'yb center',yb[W//2], 'yb edges',yb[xsv.min()+5],yb[xsv.max()-5])
# extend to all columns
for x in range(W):
    if yb[x]<0: yb[x]=yb[xsv.min()] if x<xsv.min() else yb[xsv.max()]
L=(a.sum(2)/3)[...,None]/255.
gb=np.array([.95,.99,1.06]); gd=np.array([1.04,1.18,1.29])
t=np.clip((L-.3)/.4,0,1)
a=np.clip(a*(gd*(1-t)+gb*t),0,255)
Lm=a.sum(2)/3
Yg=np.arange(H)[:,None]
al=np.where((Yg>1330)&(Lm>175),0,al)
rgba=np.dstack([a,al]).astype('uint8')
back=rgba.copy(); front=rgba.copy()
Y=np.arange(H)[:,None]
isfront=Y>(yb[None,:]+1)
front[...,3]=np.where(isfront,front[...,3],0)
Image.fromarray(back[y0:y1,x0:x1]).save('/home/user/site-copie/assets/img/poubelle-ouverte.webp','WEBP',quality=88)
Image.fromarray(front[y0:y1,x0:x1]).save('/home/user/site-copie/assets/img/poubelle-ouverte-avant.webp','WEBP',quality=88)
w=x1-x0; h=y1-y0
s=328/597
left=1196-(534.5-x0)*s; top=583-(1405-y0)*s
print('display', 'x',round(left,1),'y',round(top,1),'w',round(w*s,1),'h',round(h*s,1))
print('rim target in bin-open coords: x frac',(534.5-x0)/w,'y frac',(yb[W//2]-60-y0)/h, 'yb frac',(yb[W//2]-y0)/h)
