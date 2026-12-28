import math, os, json
MINT,SKY,YEL,RED,NAVY,WHITE,SLATE='#10B981','#0EA5E9','#F59E0B','#EF4444','#0F172A','#FFFFFF','#64748B'
MINTD,SKYL,SKYD,YELL,SKIN,MINTL='#047857','#BAE6FD','#0369A1','#FCD34D','#F2C6A0','#6EE7B7'
OUT=os.environ.get('OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','output'))
def P(d,fill='none',st=NAVY,w=2,extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{st}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def C(x,y,r,fill,st=NAVY,w=2,extra=''):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{max(r,0):.2f}" fill="{fill}" stroke="{st}" stroke-width="{w}" {extra}/>'
def E(x,y,rx,ry,fill,st=NAVY,w=2,extra=''):
    return f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" fill="{fill}" stroke="{st}" stroke-width="{w}" {extra}/>'
def R(x,y,w,h,fill,r=0,st=NAVY,sw=2,extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{st}" stroke-width="{sw}" {extra}/>'
def G(body,t='',extra=''): return f'<g transform="{t}" {extra}>{body}</g>'
def star(x,y,r,fill=YELL,st=NAVY,w=2,n=5,k=.45,rot=-90,extra=''):
    pts=[]
    for i in range(n*2):
        a=math.radians(rot+i*180/n); rr=r if i%2==0 else r*k
        pts.append(f'{x+rr*math.cos(a):.2f} {y+rr*math.sin(a):.2f}')
    return P('M'+' L'.join(pts)+' Z',fill,st,w,extra)
def doc(w,h,body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'
JOBS=[]
def png(path,w,h,body): JOBS.append((path,w,h,doc(w,h,body)))
def sheet(path,fw,fh,frames,cols=None):
    cols=cols or len(frames); rows=math.ceil(len(frames)/cols)
    b=''.join(f'<svg x="{i%cols*fw}" y="{i//cols*fh}" width="{fw}" height="{fh}" viewBox="0 0 {fw} {fh}" overflow="hidden">{f}</svg>' for i,f in enumerate(frames))
    png(path,fw*cols,fh*rows,b)
def write(path,text):
    p=os.path.join(OUT,path); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write(text)
