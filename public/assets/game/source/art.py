from lib import *
import math, random
# ---------- germs (menghadap kiri) ----------
def eye(x,y,r,mode,angry=True):
    if mode=='x': return P(f'M{x-r} {y} q{r} {r} {r*2} 0',w=2.2)
    o=E(x,y,r,r*1.15,WHITE,w=1.8)+C(x-r*.25,y+r*.15,r*.55,NAVY,w=0)+C(x-r*.4,y-r*.15,r*.2,WHITE,w=0)
    return o
def face(cx,cy,s,mood,brow=1):
    a,b=cx-s*.8,cx+s*.45
    if mood=='x':
        return eye(a,cy,s*.42,'x')+eye(b,cy,s*.42,'x')+P(f'M{cx-s*.5} {cy+s} q{s*.3} -{s*.35} {s*.7} 0')
    o=eye(a,cy,s*.45,mood)+eye(b,cy,s*.45,mood)
    if brow: o+=P(f'M{a-s*.5} {cy-s*.85} L{a+s*.45} {cy-s*.5} M{b+s*.5} {cy-s*.85} L{b-s*.45} {cy-s*.5}',w=2.4)
    if mood=='atk': o+=P(f'M{cx-s*.8} {cy+s*.7} q{s*.6} {s*1.3} {s*1.2} 0 z','#7F1D1D',w=1.8)+P(f'M{cx-s*.45} {cy+s*.75} l{s*.15} {s*.3} l{s*.15} -{s*.3}',WHITE,w=1)
    else: o+=P(f'M{cx-s*.6} {cy+s*.85} q{s*.4} {s*.4} {s*.85} 0')
    return o
def g_small(cx,cy,t,mood):
    r=17; o=''
    for i in range(8):
        a=i*math.pi/4+math.sin(t)*.18; x,y=cx+math.cos(a)*(r+5),cy+math.sin(a)*(r+5)
        o+=P(f'M{cx} {cy} L{x:.1f} {y:.1f}',w=6.5)+P(f'M{cx} {cy} L{x:.1f} {y:.1f}',st='#F87171',w=3)+C(x,y,4,'#F87171')
    return o+C(cx,cy,r,RED)+E(cx+5,cy-9,6,3,'#FCA5A5',w=0)+face(cx-2,cy-2,9,mood)
def g_spiky(cx,cy,t,mood):
    rot=math.degrees(math.sin(t))*.12
    o=star(cx,cy,30+math.sin(t*2)*1.5,'#C026D3',NAVY,2.2,11,.68,-90+rot)
    o+=C(cx,cy,19,'#A21CAF')+E(cx+6,cy-10,6,3,'#F0ABFC',w=0)
    for dx,dy in [(10,7),(-6,12),(13,-3)]: o+=C(cx+dx,cy+dy,2.4,'#E879F9',w=0)
    return o+face(cx-3,cy-2,9,mood)
def g_armored(cx,cy,t,mood):
    st=math.sin(t)*3; o=''
    for dx,s in [(-15,1),(13,-1)]: o+=E(cx+dx+st*s,cy+28,10,6,'#991B1B')
    o+=E(cx,cy,31,29,'#DC2626')
    o+=P(f'M{cx-27} {cy-13} Q{cx} {cy-45} {cx+28} {cy-13} L{cx+19} {cy-9} Q{cx} {cy-19} {cx-19} {cy-9} Z',SLATE)
    for dx in (-14,0,14): o+=C(cx+dx,cy-22+abs(dx)*.25,2.3,'#CBD5E1',w=1.3)
    o+=P(f'M{cx+14} {cy-6} q19 4 15 22 q-7 9 -16 9 q8 -14 1 -31z','#475569')
    return o+face(cx-7,cy+1,11,mood)
def g_fast(cx,cy,t,mood):
    f=math.sin(t)
    tail=P(f'M{cx+8} {cy} Q{cx+22} {cy-8+f*7} {cx+34} {cy+f*5}',w=8)+P(f'M{cx+8} {cy} Q{cx+22} {cy-8+f*7} {cx+34} {cy+f*5}',st='#FB923C',w=4.5)
    wing=E(cx+4,cy-14-f*3,6,9,'#FED7AA',extra='transform="rotate(30 %f %f)"'%(cx+4,cy-14))
    return tail+wing+E(cx,cy,15,12,'#F97316')+E(cx+4,cy-6,5,2.4,'#FDBA74',w=0)+face(cx-4,cy-1,7,mood)
GERMS={'small':(g_small,'#F87171'),'spiky':(g_spiky,'#E879F9'),'armored':(g_armored,'#F87171'),'fast':(g_fast,'#FDBA74')}
def germ_anims(name):
    fn,col=GERMS[name]; base=58 if name=='armored' else 50
    A={}
    A['idle']=[fn(48,base+[0,-1.5,-2,-.5][i] if name=='armored' else base+[0,-3,-4,-1][i],i*math.pi/2,'open') for i in range(4)]
    A['move']=[G(fn(48,base+[0,-4,0,3][i]*(.4 if name=='armored' else 1),i*math.pi/2,'open'),f'rotate({-9 if name!="armored" else [-4,0,4,0][i]} 48 {base})') for i in range(4)]
    A['attack']=[]
    for i,(dx,sx,m) in enumerate([(4,.92,'open'),(6,.88,'atk'),(-9,1.08,'atk'),(-3,1.0,'atk')]):
        b=G(fn(48,base,i*1.6,m),f'translate({48+dx} {base+(34 if name=="armored" else 0)}) scale({sx} {2-sx}) translate(-48 {-base-(34 if name=="armored" else 0)})')
        A['attack'].append(b)
    D=[]
    for i,(sc,op) in enumerate([(1.02,1),(.9,.95),(.72,.75),(.48,.5),(.22,.3),(0,0)]):
        o=G(fn(48,base,0,'x'),f'translate(48 {base}) scale({sc}) translate(-48 {-base})',f'opacity="{op}"') if sc else ''
        if i:
            for k in range(8):
                a=k*math.pi/4+.3; d=8+i*6.2; rr=max(1.2,5.5-i*.7)
                o+=(star(48+d*math.cos(a),base+d*math.sin(a)*.85,rr*1.5,YELL,NAVY,1,4,.4) if k%2 else C(48+d*math.cos(a),base+d*math.sin(a)*.85,rr,col,w=1.2))
        D.append(G(o,'',f'opacity="{1 if i<5 else .55}"'))
    A['defeat']=D
    if name=='armored':
        A={k:[G(f,'translate(48 92) scale(.84) translate(-48 -92)') for f in v] for k,v in A.items()}
    return A
# ---------- effects ----------
def ring(x,y,r,col,w,op=1): return f'<circle cx="{x}" cy="{y}" r="{r:.1f}" fill="none" stroke="{col}" stroke-width="{w:.1f}" opacity="{op:.2f}"/>'
def sparks(cx,cy,n,d,r,cols,off=0,op=1):
    return G(''.join(star(cx+d*math.cos(off+i*2*math.pi/n),cy+d*math.sin(off+i*2*math.pi/n),r,cols[i%len(cols)],NAVY,.8,4,.38) for i in range(n)),'',f'opacity="{op}"')
def fx():
    F={}
    F['projectile/projectile']=(32,32,[C(16,16,11+i%2,SKY,w=0,extra='opacity=".35"')+C(16,16,8,SKY,SKYD,1.5)+C(16,16,4.5,SKYL,w=0)+star(16,16,5+i%2,WHITE,WHITE,0,4,.3,i*22) for i in range(4)],12)
    F['projectile/trail']=(64,32,[''.join(C(56-k*11-i%2*3,16+math.sin(i*1.6+k)*3,7-k*1.3,[SKY,SKY,'#38BDF8',SKYL,SKYL][k],w=0,extra=f'opacity="{.9-k*.16}"') for k in range(5)) for i in range(4)],12)
    for nm,sz in [('impact-small',48),('impact-large',96)]:
        c=sz/2; fr=[]
        for i in range(6):
            t=(i+1)/6; op=1 if i<4 else (.65 if i==4 else .35)
            o=ring(c,c,sz*.42*t,SKY,sz*.09*(1.1-t),op)
            if i<3: o+=star(c,c,sz*(.2+.07*i),YELL,YEL,1.5,8,.5,i*15)+C(c,c,sz*(.12-.02*i),WHITE,w=0)
            o+=sparks(c,c,6 if sz<60 else 8,sz*(.12+.3*t),sz*.08*(1.2-t*.7),[YELL,SKYL],.3,op)
            fr.append(o)
        F[f'impact/{nm}']=(sz,sz,fr,18)
    F['dash/dash-trail']=(96,96,[G(''.join(P(f'M{88-i*6} {y} h-{L-i*9}',st=c,w=ww) for y,L,c,ww in [(30,48,SKYL,4),(44,70,SKY,6),(58,58,MINTL,5),(72,42,SKYL,3)]),'',f'opacity="{1-i*.22}"') for i in range(4)],16)
    F['impact/damage-flash']=(96,96,[C(48,48,r,WHITE,'#F87171',4,extra=f'opacity="{o}"')+star(48,48,r*1.15,'none',RED,3,10,.7,i*18,extra=f'opacity="{o}"') for i,(r,o) in enumerate([(22,.8),(32,.65),(36,.4),(38,.18)])],16)
    hexa=lambda r,op:P('M'+' L'.join(f'{48+r*math.cos(math.radians(a)):.1f} {48+r*math.sin(math.radians(a)):.1f}' for a in range(-90,270,60))+' Z','none',MINTL,1.5,f'opacity="{op}"')
    F['shield/shield-activate']=(96,96,[C(48,48,r,SKY,SKY,3,extra=f'fill-opacity="{f}" stroke-opacity="{s}"')+hexa(r*.82,s*.8)+P(f'M{48-r*.6} {48-r*.35} q{r*.15} -{r*.35} {r*.5} -{r*.45}',st=WHITE,w=3,extra=f'opacity="{s}"')+(sparks(48,48,6,r*.9,4,[WHITE,YELL],i*.4) if i<4 else '') for i,(r,f,s) in enumerate([(12,.4,1),(26,.32,1),(40,.26,1),(45,.2,1),(42,.18,.9),(43,.22,1)])],14)
    hp=lambda x,y,s,op:P(f'M{x} {y+s} C{x-s*1.8} {y-s*.2} {x-s*.8} {y-s*1.4} {x} {y-s*.4} C{x+s*.8} {y-s*1.4} {x+s*1.8} {y-s*.2} {x} {y+s} Z',MINT,NAVY,1,f'opacity="{op}"')
    plus=lambda x,y,s,op:P(f'M{x-s} {y}h{2*s}M{x} {y-s}v{2*s}',st=MINTL,w=3,extra=f'opacity="{op}"')
    F['healing/healing']=(64,64,[E(32,52,10+i*3,4+i,'none',MINT,2,f'opacity="{1-i*.16}"')+hp(32,42-i*4,8,1 if i<4 else .7-(i-4)*.3)+plus(14,48-i*6,4,1-i*.15)+plus(50,52-i*6,5,1-i*.14)+plus(44,30-i*3,3,1-i*.12) for i in range(6)],12)
    rnd=random.Random(7); pts=[(rnd.uniform(0,6.28),rnd.uniform(.5,1),rnd.choice([MINTL,YELL,SKYL,'#F87171'])) for _ in range(14)]
    F['defeat/defeat-particles']=(96,96,[''.join(C(48+math.cos(a)*s*(8+i*7),48+math.sin(a)*s*(8+i*7)-i*1.5,max(1,5*s-i*.6),c,w=0,extra=f'opacity="{1-i*.15}"') for a,s,c in pts) for i in range(6)],14)
    F['defeat/victory-sparkle']=(96,96,[''.join(star(x,y,max(0,r*math.sin(math.pi*(((i+ph)%6)+.5)/6)),c,YEL if c!=WHITE else SKY,1.2,4,.3) for x,y,r,ph,c in [(48,46,24,0,YELL),(20,24,13,2,WHITE),(76,22,11,4,YELL),(74,72,14,1,WHITE),(22,70,11,3,YELL)]) for i in range(6)],10)
    return F
# ---------- items ----------
def heart(x,y,s,fill,st=NAVY,w=2.5):
    return P(f'M{x} {y+s} C{x-s*1.9} {y-s*.1} {x-s} {y-s*1.45} {x} {y-s*.45} C{x+s} {y-s*1.45} {x+s*1.9} {y-s*.1} {x} {y+s} Z',fill,st,w)
def shield_shape(x,y,s,fill,w=2.5): return P(f'M{x} {y-s} L{x+s*.85} {y-s*.65} V{y+s*.1} Q{x+s*.75} {y+s*.7} {x} {y+s} Q{x-s*.75} {y+s*.7} {x-s*.85} {y+s*.1} V{y-s*.65} Z',fill,w=w)
def check(x,y,s,col=WHITE,w=4): return P(f'M{x-s} {y} l{s*.65} {s*.65} l{s*1.3} -{s*1.3}',st=col,w=w)
def bolt(x,y,s,fill=YELL,w=2.5): return P(f'M{x+s*.2} {y-s} L{x-s*.6} {y+s*.12} H{x-s*.02} L{x-s*.25} {y+s} L{x+s*.65} {y-s*.18} H{x+s*.06} Z',fill,w=w)
def flag(on):
    c=MINT if on else '#94A3B8'
    return E(32,57,16,4,SLATE)+R(20,8,5,49,'#CBD5E1',2)+C(22.5,8,4,YELL if on else '#CBD5E1')+P('M25 12 q10 -5 17 0 t12 0 v20 q-6 4 -12 0 t-17 0 z',c)+check(39,23,6,WHITE,3)
ITEMS={
 'health':heart(32,31,19,MINT)+heart(32,31,9,MINTL,MINTL,0)+P('M19 25 q2 -7 9 -7',st=WHITE,w=3),
 'shield':shield_shape(32,32,25,SKY)+shield_shape(32,32,16,SKYL,0)+check(32,33,8,NAVY,4),
 'energy':C(32,32,24,'#FEF3C7',YEL,3)+bolt(32,32,20,YEL)+C(20,20,3,WHITE,w=0),
 'knowledge-token':C(32,32,25,YEL)+C(32,32,19,YELL,w=1.5)+P('M32 24 q-7 -5 -14 -2 v19 q7 -3 14 2 q7 -5 14 -2 v-19 q-7 -3 -14 2 z',WHITE)+P('M32 24 v19',w=2)+P('M22 28h6M22 33h6M36 28h6M36 33h6',st=SKY,w=1.8),
 'checkpoint':flag(True)}
# ---------- UI (64x64) ----------
def arrow(rot): return G(C(32,32,28,WHITE,NAVY,3)+P('M16 27 H32 V17 L50 32 L32 47 V37 H16 Z',SKY),f'rotate({rot} 32 32)')
def emblem(win):
    c=YEL if win else SLATE
    o=P('M20 36 L12 58 L22 54 L28 62 L33 42 M44 36 L52 58 L42 54 L36 62 L31 42',MINT if win else '#94A3B8')+C(32,28,22,c)+C(32,28,16,YELL if win else '#CBD5E1',w=1.5)
    return o+(star(32,29,12,WHITE) if win else P('M24 34 q8 -9 16 0M24 22 v3 M40 22 v3',w=3))
UI={
 'heart-full':heart(32,32,22,RED)+P('M17 26 q2 -8 10 -8',st='#FECACA',w=3.5),
 'heart-empty':heart(32,32,22,'#334155'),
 'shield':ITEMS['shield'],
 'score':star(32,34,28,YEL)+star(32,34,14,YELL,YELL,0),
 'timer':R(27,4,10,8,SLATE,2)+C(32,36,24,SKY)+C(32,36,18,WHITE,w=2)+P('M32 24 V36 L41 41',w=4),
 'checkpoint':flag(True),
 'mission-marker':P('M32 60 C22 46 12 37 12 25 a20 20 0 0 1 40 0 C52 37 42 46 32 60Z',YEL)+C(32,25,10,WHITE)+C(32,25,4,SKY,w=0),
 'victory-emblem':emblem(True),'defeat-emblem':emblem(False),
 'arrow-right':arrow(0),'arrow-down':arrow(90),'arrow-left':arrow(180),'arrow-up':arrow(270),
 'jump':C(32,32,28,MINT,NAVY,3)+P('M20 31 L32 17 L44 31 H37 V40 H27 V31 Z',WHITE)+P('M19 49 h26',st=WHITE,w=5),
 'shoot':C(32,32,28,SKY,NAVY,3)+C(42,32,10,YELL)+P('M11 24h16M9 32h19M11 40h16',st=WHITE,w=4),
 'dash':C(32,32,28,YEL,NAVY,3)+P('M22 18 L36 32 L22 46 M36 18 L50 32 L36 46',st=NAVY,w=8)+P('M22 18 L36 32 L22 46 M36 18 L50 32 L36 46',st=WHITE,w=3.5)+P('M9 32h10',st=WHITE,w=4)}
def button(face,shade,off):
    return R(3,8,186,52,shade,16,NAVY,3)+R(3,3+off,186,50,face,16,NAVY,3)+P(f'M18 {12+off} H150',st=WHITE,w=4,extra='opacity=".45"')
BUTTONS={'normal':button(MINT,MINTD,0),'hover':button('#34D399',MINTD,0),'pressed':button('#059669',MINTD,6),'disabled':button('#94A3B8',SLATE,0)}
