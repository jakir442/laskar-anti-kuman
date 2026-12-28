from lib import *
from art import *
import math, random
T=32
def ln(d,col=NAVY,w=2): return P(d,st=col,w=w)
def B(x,y,w,h,f): return R(x,y,w,h,f,0,NAVY,0)
def terrain(top,l=False,r=False,bottom=False,kind='roof'):
    o=B(0,0,32,32,'#475569' if kind=='roof' else '#92603A')
    if kind=='roof': o+=ln('M0 16.5H32 M0 31.5H32 M8 1V16 M24 17V31','#334155',1)
    else: o+=C(8,11,2.5,'#B07D4F',w=0)+C(23,23,3,'#7C4F2E',w=0)+C(24,8,1.5,'#7C4F2E',w=0)
    if top:
        if kind=='roof': o+=B(0,0,32,9,'#CBD5E1')+B(0,9,32,3,SLATE)+ln('M0 1H32',NAVY,2)+ln('M0 12H32',NAVY,1.5)+ln('M16 2V8',SLATE,1)
        else: o+=P('M0 0H32V9 Q28 15 24 9 Q20 14 16 9 Q12 15 8 9 Q4 14 0 9Z',MINT,MINT,0)+ln('M0 9 Q4 14 8 9 Q12 15 16 9 Q20 14 24 9 Q28 15 32 9',MINTD,1.5)+ln('M0 1H32',NAVY,2)+ln('M2 4H30',MINTL,1.5)
    if l: o+=ln('M1 0V32')
    if r: o+=ln('M31 0V32')
    if bottom: o+=ln('M0 31H32')
    return o
def plat(l,r):
    x0=1 if l else 0; x1=31 if r else 32
    o=B(x0,1,x1-x0,13,SKY)+B(x0,9,x1-x0,5,SKYD)+ln(f'M{x0} 1H{x1} M{x0} 14H{x1}')+ln(f'M{x0+2 if l else 0} 4H{x1-2 if r else 32}',SKYL,2)
    if l: o+=ln('M1 1V14')+ln('M8 14 L14 22',SLATE,3)
    if r: o+=ln('M31 1V14')+ln('M24 14 L18 22',SLATE,3)
    return o
def wall(l,r):
    o=B(0,0,32,32,'#64748B')+ln('M0 15.5H32 M0 31.5H32 M10 0V15 M22 16V31','#475569',1)
    if l: o+=B(0,0,6,32,'#94A3B8')+ln('M1 0V32')
    if r: o+=B(26,0,6,32,'#334155')+ln('M31 0V32')
    return o
def plaster(): return B(0,0,32,32,'#FDE68A')+ln('M0 31.5H32','#F5D36A',1)
def window(op):
    o=plaster()+R(4,4,24,24,SKYL,2)+ln('M16 4V28 M4 16H28')+ln('M7 12 L12 7',WHITE,2)
    if op: o=plaster()+R(4,4,24,24,'#1E293B',2)+P('M4 4 L12 8 V26 L4 28Z',SKYL)+P('M28 4 L20 8 V26 L28 28Z',SKYL)+ln('M13 13q4 -3 7 0 M13 19q4 3 7 0',MINTL,1.5)
    return o+R(2,27,28,4,'#F59E0B',1,NAVY,1.5)
def pipeH(): return B(0,9,32,14,MINT)+ln('M0 9H32M0 23H32')+ln('M0 13H32',MINTL,2.5)+R(13,7,6,18,MINTD,1)
def pipeV(): return G(pipeH(),'rotate(90 16 16)')
def pipeE(): return P('M0 9 H9 A14 14 0 0 1 23 23 V32 H9 V23 H0 Z',MINT,MINT,0)+ln('M0 9H9A14 14 0 0 1 23 23V32 M0 23H9V32')
def door(top):
    if top: return plaster()+P('M5 32V14Q5 3 16 3Q27 3 27 14V32',MINTD)+R(10,10,12,14,SKYL,3)
    return plaster()+B(5,0,22,32,MINTD)+ln('M5 0V31H27V0')+C(22,8,2.5,YELL,w=1.2)+R(9,16,14,10,MINT,2,NAVY,1)
def vent(): return B(0,0,32,32,'#94A3B8')+R(3,3,26,26,'#CBD5E1',3)+''.join(ln(f'M7 {y}H25','#475569',3) for y in (10,16,22))
def rail(): return ln('M0 12H32',NAVY,5)+ln('M0 12H32','#CBD5E1',2)+''.join(ln(f'M{x} 13V32',NAVY,3) for x in (4,16,28))
def pot(): return P('M9 20H23L21 31H11Z','#C2410C')+''.join(E(x,y,4,7,MINT,extra=f'transform="rotate({a} {x} {y})"') for x,y,a in [(11,14,-35),(21,14,35),(16,11,0)])
def crate(): return R(2,2,28,28,'#D6A15F',2)+ln('M2 2L30 30M30 2L2 30','#92603A',3)+R(2,2,28,28,'none',2)
def bench(left):
    x=4 if left else 28
    return B(0,12,32,5,'#B98A4E')+B(0,20,32,5,'#B98A4E')+ln('M0 12H32M0 17H32M0 20H32M0 25H32',NAVY,1.5)+ln(f'M{x} 9V31',NAVY,4)
def lamp(top):
    if top: return ln('M16 32V14',NAVY,5)+ln('M16 32V14',SLATE,2)+P('M7 15 Q16 0 25 15Z',NAVY)+E(16,16,7,3,YELL)
    return ln('M16 0V30',NAVY,5)+ln('M16 0V30',SLATE,2)+R(9,27,14,5,SLATE,1)
def bush(): return P('M1 31Q0 19 9 20Q10 9 19 12Q29 10 27 20Q33 22 31 31Z',MINT)+ln('M8 25q3 -4 6 0M19 21q3 -3 6 0',MINTL,2)
# (nama, gambar, collision)
TILES=[
 ('roof_top_left',terrain(1,l=1),'solid'),('roof_top',terrain(1),'solid'),('roof_top_right',terrain(1,r=1),'solid'),('roof_top_single',terrain(1,1,1),'solid'),
 ('roof_fill_left',terrain(0,l=1),'solid'),('roof_fill',terrain(0),'solid'),('roof_fill_right',terrain(0,r=1),'solid'),('roof_fill_single',terrain(0,1,1),'solid'),
 ('grass_top_left',terrain(1,l=1,kind='g'),'solid'),('grass_top',terrain(1,kind='g'),'solid'),('grass_top_right',terrain(1,r=1,kind='g'),'solid'),('soil_left',terrain(0,l=1,kind='g'),'solid'),('soil_fill',terrain(0,kind='g'),'solid'),('soil_right',terrain(0,r=1,kind='g'),'solid'),('soil_bottom',terrain(0,bottom=1,kind='g'),'solid'),('roof_bottom',terrain(0,bottom=1),'solid'),
 ('platform_left',plat(1,0),'oneway'),('platform_mid',plat(0,0),'oneway'),('platform_right',plat(0,1),'oneway'),('platform_single',plat(1,1),'oneway'),('wall_left',wall(1,0),'solid'),('wall_mid',wall(0,0),'solid'),('wall_right',wall(0,1),'solid'),('wall_column',wall(1,1),'solid'),
 ('roof_bottom_left',terrain(0,l=1,bottom=1),'solid'),('roof_bottom_right',terrain(0,r=1,bottom=1),'solid'),('roof_inner_left',terrain(0)+B(0,0,9,9,'#CBD5E1')+ln('M0 9H9V0',NAVY,1.5),'solid'),('roof_inner_right',terrain(0)+B(23,0,9,9,'#CBD5E1')+ln('M32 9H23V0',NAVY,1.5),'solid'),('soil_bottom_left',terrain(0,l=1,bottom=1,kind='g'),'solid'),('soil_bottom_right',terrain(0,r=1,bottom=1,kind='g'),'solid'),('transition_grass_roof',G(terrain(1,kind='g'),'','')+f'<svg x="16" width="16" height="32" viewBox="16 0 16 32">{terrain(1)}</svg>','solid'),('crate',crate(),'solid'),
 ('plaster',plaster(),'none'),('window_closed',window(0),'none'),('window_open',window(1),'none'),('door_top',door(1),'none'),('door_bottom',door(0),'none'),('pipe_horizontal',pipeH(),'none'),('pipe_vertical',pipeV(),'none'),('pipe_elbow',pipeE(),'none'),
 ('vent_grille',vent(),'none'),('railing',rail(),'none'),('plant_pot',pot(),'none'),('bench_left',bench(1),'none'),('bench_right',bench(0),'none'),('lamp_top',lamp(1),'none'),('lamp_post',lamp(0),'none'),('bush',bush(),'none')]
# ---------- structures & props ----------
def fan(a,cx=32,cy=32):
    o=R(cx-29,cy-29,58,58,'#CBD5E1',8)+C(cx,cy,23,'#334155')
    for k in range(4): o+=P(f'M{cx} {cy} q6 -22 17 -13 q3 9 -17 13z',SKYL,NAVY,1.5,f'transform="rotate({a+k*90} {cx} {cy})"')
    return o+C(cx,cy,5,YEL)
def checkpoint_struct(on):
    c=MINT if on else '#94A3B8'
    return E(48,120,34,6,SLATE)+R(22,36,10,84,'#CBD5E1',3)+R(64,36,10,84,'#CBD5E1',3)+P('M16 38 Q48 0 80 38 L72 46 H24Z',c)+C(48,30,11,YELL if on else '#E2E8F0')+check(48,31,5,NAVY,3)+(sparks(48,70,6,18,5,[YELL,MINTL],.4) if on else '')
def gate(open_):
    o=R(8,34,18,122,'#94A3B8',3)+R(102,34,18,122,'#94A3B8',3)+P('M4 42 Q64 -18 124 42 L112 54 Q64 14 16 54Z',MINT)+C(64,28,13,YELL)+star(64,29,8,WHITE)
    if open_: o+=R(26,56,76,100,'#BAE6FD',0)+''.join(ln(f'M{x} 150V{y}',WHITE,4) for x,y in [(44,100),(64,80),(84,100)])+P('M50 118 L64 104 L78 118',st=MINTD,w=5)
    else: o+=R(26,56,76,100,MINTD,0)+''.join(ln(f'M{x} 58V154',NAVY,3) for x in (45,64,83))+R(52,96,24,20,YELL,4)+C(64,106,4,NAVY,w=0)
    return o
def cloud(s): return G(P('M14 52Q0 50 6 38Q10 30 22 34Q24 12 46 14Q62 8 70 26Q90 20 92 38Q108 40 104 52Z',WHITE,SKYL,3),f'scale({s})')
def house(w,h,col,seed,outline=True):
    r=random.Random(seed); o=R(1,14,w-2,h-14,col,0,NAVY if outline else col,2)+R(0,8,w,9,'#475569',2,NAVY if outline else col,2)
    for y in range(26,h-34,28):
        for x in range(10,w-22,26): o+=R(x,y,15,17,r.choice([SKYL,SKYL,'#FEF3C7']),2,SLATE,1.5)+ln(f'M{x+7.5} {y}v17',SLATE,1)
    o+=R(w//2-11,h-28,22,28,MINTD,3,NAVY,1.5)
    o+=R(w-30,0,16,9,'#CBD5E1',2,NAVY,1.5) if seed%2 else ln(f'M20 8V0H32',SLATE,4)
    return o
PROPS={
 'open-window':(96,96,R(8,8,80,76,'#1E3A5F',3)+R(12,12,72,68,SKYL,0,NAVY,1)+P('M8 8 L30 18 V76 L8 84Z','#E0F2FE')+P('M88 8 L66 18 V76 L88 84Z','#E0F2FE')+ln('M36 38q12 -9 24 0M36 54q12 9 24 0',SKYD,3)+R(4,82,88,9,YEL,3)),
 'ventilation-fan':(64,64,fan(0)),
 'tissue-reminder':(64,64,R(8,30,48,28,SKY,6)+E(32,31,16,5,SKYD)+P('M22 31 Q16 8 30 14 Q34 2 40 12 Q52 10 42 31Z',WHITE)+heart(32,45,7,WHITE,NAVY,1.5)),
 'mask-icon':(64,64,ln('M14 24Q1 24 6 36Q9 43 18 42 M50 24Q63 24 58 36Q55 43 46 42',SLATE,3)+P('M13 20Q32 10 51 20V40Q32 62 13 40Z',SKYL)+ln('M18 27Q32 21 46 27M18 35Q32 30 46 35M20 43Q32 39 44 43',SKYD,2)),
 'healthcare-facility-sign':(64,64,R(29,46,6,16,SLATE,1)+R(5,4,54,44,MINT,7)+P('M14 24 L32 10 L50 24 V40 H14Z',WHITE)+heart(32,29,8,MINT,MINT,0)),
 'community-support':(64,64,''.join(C(x,y,7,SKIN)+P(f'M{x-10} {y+28}v-9q0 -10 10 -10t10 10v9z',c) for x,y,c in [(14,28,SKY),(50,28,YEL),(32,33,MINT)])+heart(32,13,9,RED)),
 'info-marker':(64,64,R(29,46,6,16,SLATE,1)+C(32,27,23,SKY,NAVY,3)+C(32,15,4,WHITE,w=0)+R(28,23,8,19,WHITE,3,WHITE,0))}
def airflow(i):
    o=''
    for k,(y,c) in enumerate([(20,SKY),(32,MINTL),(46,SKYL)]):
        o+=f'<path d="M6 {y} C26 {y-9} 40 {y+9} 60 {y} S84 {y-6} 90 {y}" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="20 12" stroke-dashoffset="{-i*8-k*5}"/>'
    return o
# ---------- parallax ----------
BW,BH=1280,544
def wrap(items): return ''.join(G(s,f'translate({x+dx} {y})') for x,y,s in items for dx in (-BW,0,BW))
def bg_sky():
    o='<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#F0F9FF"/></linearGradient></defs><rect width="1280" height="544" fill="url(#s)"/>'
    o+=wrap([(60,60,cloud(1.3)),(350,150,cloud(.8)),(600,40,cloud(1)),(880,130,cloud(1.5)),(1220,70,cloud(.9))])
    for base,col,amp in [(390,'#BFE3F5',34),(440,'#A7F3D0',22)]:
        d=f'M0 {base}'+''.join(f' L{x} {base+amp*math.sin(2*math.pi*3*x/BW)+amp*.4*math.sin(2*math.pi*7*x/BW):.1f}' for x in range(0,BW+1,16))+f' V{BH} H0Z'
        o+=P(d,col,col,0)
    return o
def bg_city():
    r=random.Random(3); it=[]; x=0; i=0
    cols=['#FDE68A','#BAE6FD','#A7F3D0','#FECACA','#E2E8F0']
    while x<BW:
        w=r.choice([90,110,130]); h=r.randrange(150,270,10); it.append((x,BH-40-h,house(w,h,cols[i%5],i+5,False))); x+=w+r.choice([8,20,30]); i+=1
    trees=[(k*160+40,BH-100,R(12,30,8,34,'#92603A',2,NAVY,0)+C(16,24,26,'#34D399',w=0)) for k in range(8)]
    return G(wrap(it),'','opacity=".68"')+wrap(trees)+f'<rect y="504" width="{BW}" height="40" fill="#6EBB9C"/>'
def bg_front():
    it=[(k*427+10,BH-34,G(bush(),'scale(1.6 1.3)')) for k in range(3)]
    it+=[(k*640+230,BH-42,G(pot(),'scale(1.4)')) for k in range(2)]
    return wrap(it)
