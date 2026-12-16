import sys
import numpy as np
from PIL import Image, ImageFilter
src=Image.open(sys.argv[1]).convert('RGBA'); W,H=src.size; E=int(sys.argv[3])
a=np.array(src).astype(np.float32); al=a[:,:,3]
x0=np.array([(np.nonzero(al[y]>200)[0][0] if (al[y]>200).any() else W) for y in range(H)],float)
k=25; x0s=np.convolve(np.pad(x0,(k,k),mode='edge'),np.ones(2*k+1)/(2*k+1),mode='valid')
C=np.zeros((H,3),np.float32)
for y in range(H):
    yc=min(y,H-10); xe=int(min(x0s[yc]+25,W-35)); C[y]=a[yc,xe:xe+30,:3].mean(0)
Cm=C.copy(); r=9
for y in range(H): Cm[y]=np.median(C[max(0,y-r):y+r+1],axis=0)
Cm[H-14:]=Cm[H-14]
diff=np.abs(np.diff(Cm,axis=0)).sum(1); edge=np.zeros(H,bool); edge[1:]=diff>18
WW=W+E; out=np.zeros((H,WW,4),np.float32); out[:,E:,:]=a
X=np.arange(WW)[None,:].astype(np.float32); Y=np.arange(H)[:,None].astype(np.float32)
junction=E+x0s[:,None]+14
L=E-60
u=np.clip((junction-X)/L,0,1)
# dos rond : plat près de la crête, bombé, puis longue traîne basse (profil en S)
Hd=H*1.04
d=Hd*(1-np.cos(np.pi*u**1.4))/2
rng=np.random.default_rng(7); ph=rng.uniform(0,6.28,4)
dist=np.clip((junction-X)/300,0,1)
wav=(7*np.sin(X/97+ph[0]+Y/210)+4*np.sin(X/37+ph[1])+2.5*np.sin(X/13+ph[2]+Y/50))*dist
# bord déchiré du dos (bruit le long de x)
tear=np.cumsum(rng.normal(0,1.3,WW)); tear-=np.linspace(tear[0],tear[-1],WW); tear=tear[None,:]*dist
ysrc=Y-d+wav
inside=(ysrc+tear>=0)&(X<junction)
yy=np.clip(ysrc.round().astype(int),0,H-1)
col=Cm[yy]
isedge=edge[yy]; below=np.zeros_like(isedge)
for s in range(1,7): below|=edge[np.clip(yy-s,0,H-1)]
col=np.where(isedge[...,None],np.array([236,240,240],np.float32),col)
col=np.where((below&~isedge)[...,None],col*0.86,col)
g=np.array(Image.effect_noise((WW,H),50).filter(ImageFilter.GaussianBlur(1.0)),np.float32)
col=col*(1+0.05*(g[...,None]-128)/128)
# frange claire le long du dos
fr=inside&(ysrc+tear<4)&(dist>0.02)
col=np.where(fr[...,None],np.array([244,240,232],np.float32),col)
# ombre douce sous la frange
sh=inside&(ysrc+tear>=4)&(ysrc+tear<12)&(dist>0.02)
col=np.where(sh[...,None],col*0.9,col)
out[...,:3]=np.where(inside[...,None],col,out[...,:3]); out[...,3]=np.where(inside,255,out[...,3])
left=(X<junction)&~inside
out[...,:3]=np.where(left[...,None],np.array([211,224,229],np.float32),out[...,:3]); out[...,3]=np.where(left,255,out[...,3])
for y in range(H):
    j=int(junction[y,0])
    for i in range(40):
        x=j+i
        if x<WW and a[y,x-E,3]>200 and inside[y,max(j-1,0)]:
            t=i/40; out[y,x,:3]=out[y,x,:3]*t+col[y,min(x,WW-1)]*(1-t)
Image.fromarray(out.clip(0,255).astype('uint8')).save(sys.argv[2],'WEBP',quality=82,method=6); print('ok',WW,H)
