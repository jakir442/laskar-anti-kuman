from lib import *
def ik(a,b,l1,l2,bend):
    ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; d=max(1e-3,min(math.hypot(dx,dy),l1+l2-.01))
    base=math.atan2(dy,dx); off=math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))))
    ang=base+bend*off; j=(ax+l1*math.cos(ang),ay+l1*math.sin(ang))
    e=(ax+d*math.cos(base),ay+d*math.sin(base)); return j,e
def limb(a,j,e,col,w):
    d=f'M{a[0]:.1f} {a[1]:.1f} L{j[0]:.1f} {j[1]:.1f} L{e[0]:.1f} {e[1]:.1f}'
    return P(d,st=NAVY,w=w+3.5)+P(d,st=col,w=w)
def hero(dy=0,lean=0,ff=(54,87),fb=(40,87),hf=(61,62),hb=(36,63),eyes='open',mouth='smile',scarf=0,flash=0,extra='',whole='',blade=None):
    hip=(46,66+dy); sh=(48,52+dy)
    def leg(f,col,hx):
        h=(hip[0]+hx,hip[1]); k,e=ik(h,f,12,12,-1)
        return limb(h,k,e,col,7)+P(f'M{e[0]-5:.1f} {e[1]-3:.1f} h7 q6 1 6 7 h-13 z',SKY)+P(f'M{e[0]-3:.1f} {e[1]+1:.1f} h8',st=WHITE,w=1.5)
    def arm(t,col,sx,gun):
        s=(sh[0]+sx,sh[1]); j,e=ik(s,t,10,10,1); o=limb(s,j,e,col,6)
        if gun and blade is not None:
            sw=P('M0 -3 L34 -2 L40 0 L34 2 L0 3 Z','#BAE6FD',SKYD,1.5)+P('M2 0 H34',st=WHITE,w=2)+R(-4,-5,5,10,YEL,1,NAVY,1.5)
            o+=G(sw,f'translate({e[0]:.1f} {e[1]:.1f}) rotate({blade})')+C(e[0],e[1],4,WHITE)
        elif gun:
            a=math.degrees(math.atan2(e[1]-j[1],e[0]-j[0]))
            g=R(-5,-5.5,13,11,SKY,4)+R(6,-3.5,5,7,YEL,2)+C(0,0,2,WHITE,w=0)
            if flash: g+=star(14+flash,0,3+flash*1.6,YELL,SKYD,1.5,6,.5,0)
            o+=G(g,f'translate({e[0]:.1f} {e[1]:.1f}) rotate({a:.1f})')
        else: o+=C(e[0],e[1],4,WHITE)
        return o
    s=math.sin(scarf*math.pi/2); c=math.cos(scarf*math.pi/2)
    sc=P(f'M44 {47+dy} C34 {44+dy+s*3} 30 {52+dy-s*3} {19+c*2:.1f} {47+dy+s*4:.1f} L{23:.1f} {53+dy+s*3:.1f} C32 {57+dy} 37 {51+dy} 45 {53+dy} Z',YEL)
    torso=P(f'M38 {50+dy} q10 -6 20 0 l-2 17 q-9 5 -18 0 z',MINT)
    torso+=P(f'M39 {64+dy} q9 4 17 0',st=NAVY,w=4)+C(49,57+dy,4,SKYL,w=1.5)+star(49,57+dy,2.6,YEL,YEL,.5)
    y=dy
    head=C(48,31+y,17,MINT)
    head+=P(f'M42 {26+y} q12 -7 22 1 q3 10 -4 17 q-9 6 -17 0 q-5 -8 -1 -18 z',SKIN)
    head+=P(f'M33 {25+y} q14 -14 31 -3',st=SKY,w=4)+P(f'M37 {19+y} q7 -5 15 -4',st=MINTL,w=2.5)
    head+=C(38,31+y,6,SKY)+C(38,31+y,2.2,YELL,w=0)+P(f'M36 {16+y} l-4 -6',w=2)+C(31.5,9.5+y,3,YEL,w=1.5)
    ex=(50,60)
    for x in ex:
        if eyes=='open': head+=E(x,32+y,3,4.2,NAVY,w=0)+C(x+1,30.5+y,1.3,WHITE,w=0)
        elif eyes=='det': head+=E(x,33+y,3,3.5,NAVY,w=0)+C(x+1,32+y,1.1,WHITE,w=0)+P(f'M{x-4} {27+y} l8 1.5',w=1.8)
        elif eyes=='happy': head+=P(f'M{x-3} {33+y} q3 -5 6 0',w=2.2)
        elif eyes=='hurt': head+=P(f'M{x-3} {30+y} l5 3 l-5 3' if x<55 else f'M{x+3} {30+y} l-5 3 l5 3',w=1.8)
        else: head+=P(f'M{x-3} {32+y} q3 3 6 0',w=2)
    head+={'smile':P(f'M52 {39+y} q4 3 7 0',w=1.8),'open':P(f'M51 {38+y} q5 9 10 0 z','#B91C1C',w=1.5),
           'o':E(56,40+y,2.2,2.8,'#B91C1C',w=1.3),'flat':P(f'M53 {40+y} h6',w=1.8),'sad':P(f'M52 {41+y} q4 -4 7 0',w=1.8)}[mouth]
    head+=C(46,37+y,2.3,'#FB923C',w=0,extra='opacity=".45"')
    body=arm(hb,MINTD,-5,False)+leg(fb,MINTD,-3)+sc+torso+leg(ff,MINT,4)+head+arm(hf,MINT,5,True)
    if lean: body=G(body,f'rotate({lean} 48 66)')
    if whole: body=G(body,whole)
    return G(body+extra,'translate(48 91) scale(.92) translate(-48 -91)')
def anims():
    A={}
    A['idle']=[hero(dy=d,scarf=i,ff=(54,87),fb=(40,87),hf=(62,63+d*.5),hb=(35,64+d*.5),eyes='closed' if i==3 else 'open') for i,d in enumerate([0,1,2,1])]
    run=[]
    path=[(12,0),(6,0),(-2,0),(-10,-1),(-12,-7),(-5,-12),(5,-11),(12,-5)]
    for i in range(8):
        a=path[i]; b=path[(i+4)%8]; d=[1,2,0,-2][i%4]
        run.append(hero(dy=d,lean=7,ff=(50+a[0],86+a[1]),fb=(45+b[0],86+b[1]),hf=(58-a[0]*.55,62+d),hb=(40+a[0]*.8,62+d-abs(a[0])*.2),scarf=i,eyes='det'))
    A['run']=run
    A['jump']=[hero(dy=4,lean=8,ff=(56,87),fb=(38,87),hf=(50,66),hb=(30,64),eyes='det',mouth='flat'),
      hero(dy=-3,lean=6,ff=(56,78),fb=(38,85),hf=(64,45),hb=(32,58),scarf=1,eyes='det',mouth='open'),
      hero(dy=-5,lean=3,ff=(58,74),fb=(36,78),hf=(66,47),hb=(30,52),scarf=2,mouth='open'),
      hero(dy=-6,ff=(57,76),fb=(37,76),hf=(66,54),hb=(30,54),scarf=3)]
    A['fall']=[hero(dy=-3,ff=(56,83),fb=(38,79),hf=(65,48),hb=(30,46),scarf=1,mouth='o'),hero(dy=-2,ff=(55,85),fb=(37,81),hf=(66,45),hb=(29,43),scarf=3,mouth='o')]
    A['shoot']=[hero(ff=(58,87),fb=(36,87),hf=(x,y),hb=(37,62),eyes='det',mouth='flat',scarf=i,flash=f,lean=l) for i,(x,y,f,l) in enumerate([(64,56,0,0),(68,53,1,0),(65,52,3,-4),(66,54,0,-1)])]
    A['dash']=[hero(dy=d,lean=l,ff=ff,fb=fb,hf=hf,hb=hb,scarf=i,eyes='det',mouth='flat') for i,(d,l,ff,fb,hf,hb) in enumerate([
      (4,14,(56,87),(32,86),(58,66),(34,58)),(3,24,(54,86),(27,81),(65,60),(30,54)),(3,27,(52,85),(25,79),(67,59),(28,52)),(3,18,(58,83),(31,84),(61,62),(32,56))])]
    A['hurt']=[hero(dy=1,lean=-14,ff=(58,84),fb=(38,87),hf=(65,48),hb=(28,52),eyes='hurt',mouth='o'),
      hero(dy=3,lean=-9,ff=(56,87),fb=(36,87),hf=(62,58),hb=(30,62),eyes='hurt',mouth='sad',scarf=2)]
    A['victory']=[]
    for i,(d,hx,hy) in enumerate([(2,64,52),(-2,63,37),(-6,66,31),(-2,66,34)]):
        ff=(55,87+min(d,0)); fb=(39,87+min(d,0))
        A['victory'].append(hero(dy=d,ff=ff,fb=fb,hf=(hx,hy+d),hb=(32,62+d) if i<2 else (31,36+d),eyes='happy',mouth='open',scarf=i))
    def dizzy(o): return ''.join(star(48+17*math.cos(a),24+5*math.sin(a),4,YELL,NAVY,1.3) for a in (o,o+2.1,o+4.2))
    A['defeat']=[hero(dy=3,lean=-12,ff=(58,86),fb=(38,87),hf=(62,66),hb=(32,66),eyes='hurt',mouth='o'),
      hero(dy=10,lean=-8,ff=(60,87),fb=(34,87),hf=(60,76),hb=(33,75),eyes='closed',mouth='sad',scarf=1),
      hero(dy=16,ff=(68,86),fb=(62,87),hf=(62,80),hb=(30,82),eyes='closed',mouth='sad',scarf=2,extra=dizzy(0)),
      hero(dy=17,lean=-5,ff=(69,86),fb=(63,87),hf=(62,83),hb=(29,85),eyes='closed',mouth='flat',scarf=2,extra=dizzy(1))]
    return A
