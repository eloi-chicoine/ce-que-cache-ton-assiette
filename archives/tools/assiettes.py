import numpy as np
from PIL import Image, ImageFilter
from collections import deque
r=np.array(Image.open('/home/user/site-copie/assets/img/assiette.webp').convert('RGBA'))[:,:,3]
ys,xs=np.nonzero(r>128); print('ref bbox',xs.min(),xs.max(),ys.min(),ys.max(),r.shape)
ref_frac=(xs.max()-xs.min())/r.shape[1]
for n in ['boeuf','poulet']:
    a=np.array(Image.open(f'/tmp/pl/{n}.png').convert('RGB')).astype(int); H,W,_=a.shape
    lum=a.sum(2)/3; sat=a.max(2)-a.min(2)
    bgc=(lum>225)&(sat<18)
    bg=np.zeros((H,W),bool); q=deque()
    for x in range(W):
        for y in (0,H-1):
            if bgc[y,x]: bg[y,x]=True; q.append((y,x))
    for y in range(H):
        for x in (0,W-1):
            if bgc[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<H and 0<=nx<W and not bg[ny,nx] and bgc[ny,nx]: bg[ny,nx]=True; q.append((ny,nx))
    obj=~bg
    # ombre grise douce autour : on la retire
    obj&=~((sat<12)&(lum>150))
    al=np.array(Image.fromarray((obj*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2)))
    ys,xs=np.nonzero(al>128); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); d=max(x1-x0,y1-y0)
    cx,cy=(x0+x1)/2,(y0+y1)/2
    side=int(d/ref_frac); L=int(cx-side/2); T=int(cy-side/2)
    rgba=np.dstack([a,al]).astype('uint8')
    canvas=Image.new('RGBA',(side,side),(0,0,0,0)); canvas.paste(Image.fromarray(rgba),(-L,-T))
    canvas=canvas.resize((628,628),Image.LANCZOS)
    canvas.save(f'/home/user/site-copie/assets/img/assiette-{n}.webp','WEBP',quality=88)
    print(n,(x0,x1,y0,y1),side)
