import os, math
os.environ['OUT']=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','public','assets','game','platformer'))
from lib import *
from hero import hero
from render import render
RED1,RED2,GOLD='#DC2626','#7F1D1D','#FBBF24'

# --- Guardian: tebasan pedang (144x112, telapak kaki y=107) ---
def pad(f): return G(f,'translate(24 16)')
def arc(a0,a1,r,cx=62,cy=54,op=.8,col='#7DD3FC'):
    p=lambda a,rr:f'{cx+rr*math.cos(math.radians(a)):.1f} {cy+rr*math.sin(math.radians(a)):.1f}'
    return P(f'M{p(a0,r)} A{r} {r} 0 0 1 {p(a1,r)} L{p(a1,r-9)} A{r-12} {r-12} 0 0 0 {p(a0,r-18)} Z',col,WHITE,1.5,f'opacity="{op}"')
def slashes(fn):
    k=[dict(hf=(40,42),blade=-125,lean=-8),dict(hf=(64,44),blade=-35,lean=6),dict(hf=(66,62),blade=30,lean=12),dict(hf=(60,70),blade=65,lean=6)]
    fx=['',arc(-110,-5,44),arc(-60,65,48),arc(10,80,42,op=.45)]
    return [pad(fx[i])*0 if False else pad(fx[i]+fn(ff=(60,87),fb=(36,87),hb=(36,60),eyes='det',mouth='flat',scarf=i,**k[i])) for i in range(4)]
sheet('guardian-slash.png',144,112,slashes(hero))
sheet('guardian-wall.png',96,96,[hero(lean=-6,ff=(62,82),fb=(56,70),hf=(66,44),hb=(34,60),eyes='det',mouth='flat',scarf=1)])

# --- JAKIR ---
def jakir(**kw):
    kw.setdefault('blade',-60)
    dy=kw.get('dy',0); lean=kw.get('lean',0)
    crest=P(f'M46 {15+dy} L58 {1+dy} L60 {17+dy} Z',GOLD)+P(f'M36 {26+dy} C18 {24+dy} 16 {44+dy} 8 {58+dy} C24 {52+dy} 28 {42+dy} 40 {38+dy} Z','#E5E7EB')
    visor=P(f'M44 {28+dy} L66 {28+dy} L63 {35+dy} L47 {35+dy} Z',GOLD,NAVY,1.8)+P(f'M48 {30+dy} h11',st=WHITE,w=1.4)
    s=hero(**kw)
    for a,b in [('#10B981',RED1),('#047857',RED2),('#0EA5E9','#374151'),('#6EE7B7','#F87171'),('#BAE6FD','#FECACA'),('#0369A1','#B91C1C'),('#F59E0B',GOLD)]: s=s.replace(a,b)
    head=crest+visor
    if lean: head=G(head,f'rotate({lean} 48 66)')
    return s+G(head,'translate(48 91) scale(.92) translate(-48 -91)')
sheet('jakir-idle.png',96,96,[jakir(dy=d,scarf=i,hf=(62,64+d),hb=(35,64+d),blade=55,mouth='flat') for i,d in enumerate([0,1,2,1])])
sheet('jakir-slash.png',144,112,slashes(jakir))

# --- Bos (160x160, menghadap kiri) ---
def eyes(cx,cy,gap,r,col,angry):
    o=''
    for s in (-1,1):
        x=cx+s*gap
        o+=E(x,cy,r,r*.8,col,NAVY,2.5)+C(x-2,cy+1,r*.35,NAVY,w=0)
        if angry: o+=P(f'M{x-s*r*1.3} {cy-r*.2} L{x+s*r*1.1} {cy-r*1.4}',w=4)
    return o
def aerovex(i,atk):
    b=[0,-3,-5,-2][i]; a=i*(45 if atk else 22.5); o=''
    for s in (-1,1):
        x=80+s*(56+(8 if atk else 0))
        o+=P(f'M{80+s*30} {70+b} Q{x} {40+b} {x+s*14} {72+b+s*i} Q{x} {66+b} {80+s*34} {90+b} Z','#7DD3FC')+C(x,88+b,13,'#94A3B8')+C(x,88+b,6,'#1E293B')
    o+=P(f'M56 {112+b} Q80 {128+b} 104 {112+b} L92 {128+b} Q80 {138+b} 68 {128+b} Z','#94A3B8')+P(f'M66 {138+b} q14 8 28 0 M72 {149+b} q8 5 16 0',st='#38BDF8',w=4)
    o+=P(f'M42 {52+b} Q80 {12+b} 118 {52+b} L112 {110+b} Q80 {132+b} 48 {110+b} Z','#CBD5E1',NAVY,3)
    o+=P(f'M48 {52+b} Q80 {24+b} 112 {52+b} L104 {70+b} H56 Z','#475569',NAVY,2.5)
    o+=C(80,94+b,22,'#1E293B',NAVY,3)
    for k in range(4): o+=P(f'M80 {94+b} q4 -21 16 -13 q3 9 -16 13z','#38BDF8',NAVY,1.5,f'transform="rotate({a+k*90} 80 {94+b})"')
    o+=C(80,94+b,5,'#FEF08A' if atk else '#E2E8F0')
    return o+eyes(78,58+b,15,8,'#EF4444' if atk else '#FEF08A',True)+P(f'M60 {26+b} l-8 -16 M100 {26+b} l8 -16',w=4)+C(51,9+b,5,'#38BDF8')+C(109,9+b,5,'#38BDF8')
def crowdex(i,atk):
    b=[0,2,3,1][i]; up=-26 if atk and i in(1,2) else 0; o=''
    for x in (52,92): o+=R(x,124,26,30,'#475569',5,NAVY,3)+R(x-5,148,36,10,'#1E293B',4)
    for s,x in [(-1,6),(1,124)]:
        o+=P(f'M{80+s*34} {66+b} L{x+15} {90+b+up}',w=17)+P(f'M{80+s*34} {66+b} L{x+15} {90+b+up}',st='#64748B',w=11)+R(x,82+b+up,30,34,'#F97316',8,NAVY,3)+P(f'M{x+6} {104+b+up}h18M{x+6} {111+b+up}h18',w=3)
    o+=R(32,44+b,96,86,'#7C3AED',16,NAVY,3.5)+R(42,54+b,76,36,'#1E1B4B',10,NAVY,2.5)
    o+=eyes(80,72+b,19,9,'#EF4444' if atk else '#FDBA74',True)+C(80,62+b,4,'#FDBA74',w=1.5)
    for k in range(3):
        for j in range(2): o+=C(56+k*24,103+b+j*14,5.5,['#FBBF24','#F87171','#38BDF8'][(k+j+i)%3],w=2)
    o+=R(50,24+b,60,22,'#94A3B8',7,NAVY,3)+P(f'M58 {30+b}v10M70 {30+b}v10M82 {30+b}v10M94 {30+b}v10',w=3)
    return o+P(f'M80 {24+b}V8',w=4)+C(80,8+b,7,'#EF4444' if i%2 else '#FBBF24')
def stigmax(i,atk):
    b=[0,-4,-6,-3][i]; o=''
    for k,(x,y) in enumerate([(22,36),(138,44),(18,110),(142,112)]):
        yy=y+b*(1 if k%2 else -1)
        o+=P(f'M{x} {yy-13} L{x+10} {yy} L{x-2} {yy+14} L{x-9} {yy+2} Z','#A78BFA' if not atk else '#F472B6')
    o+=P(f'M80 {14+b} C38 {18+b} 40 {70+b} 42 {92+b} L26 {144+b} L48 {132+b} L58 {154+b} L72 {134+b} L86 {156+b} L98 {134+b} L116 {150+b} L112 {128+b} L136 {140+b} L118 {92+b} C120 {70+b} 122 {18+b} 80 {14+b}Z','#312E81',NAVY,3.5)
    o+=P(f'M80 {26+b} C54 {28+b} 54 {66+b} 60 {78+b} Q80 {96+b} 100 {78+b} C106 {66+b} 106 {28+b} 80 {26+b}Z','#0F0A2A')
    o+=P(f'M64 {44+b} Q80 {36+b} 96 {44+b} L92 {76+b} Q80 {88+b} 68 {76+b} Z','#E5E7EB')+P(f'M82 {39+b} l-6 14 l7 6 l-5 14',w=2)
    o+=eyes(80,56+b,9,5.5,'#F472B6',True)+P(f'M71 {72+b} q9 {-8 if not atk else 6} 18 0',w=3)
    for s in (-1,1):
        hx=80+s*(50+(10 if atk else 0)); hy=(84 if atk else 100)+b
        o+=C(hx,hy,11,'#6D28D9',NAVY,3)+P(f'M{hx-8} {hy+6}l-4 12M{hx} {hy+10}v13M{hx+8} {hy+6}l4 12',st='#6D28D9',w=4)
        if atk: o+=C(hx,hy,18+i*2,'none','#F472B6',3)
    return o+star(80,108+b,11,'#F472B6',NAVY,2,6,.5)
BOSS={'aerovex':aerovex,'crowdex':crowdex,'stigmax':stigmax}
for n,fn in BOSS.items():
    for act,atk in (('idle',False),('attack',True)): sheet(f"boss-{n}-{act}.png",160,160,[G(fn(i,atk),"translate(80 84) scale(.92) translate(-80 -80)") for i in range(4)])

# --- Potret 96x96 ---
def portrait(n,bg,body): png(f'portrait-{n}.png',96,96,R(2,2,92,92,bg,16,NAVY,3)+f'<svg x="4" y="4" width="88" height="88" viewBox="{VB[n]}">{body}</svg>')
VB={'guardian':'22 2 56 56','jakir':'22 0 56 56','aerovex':'20 0 120 120','crowdex':'20 4 120 120','stigmax':'20 6 120 120'}
portrait('guardian','#D1FAE5',hero(hf=(62,66)))
portrait('jakir','#FEE2E2',jakir(hf=(62,70),blade=70,mouth='smile'))
portrait('aerovex','#E0F2FE',aerovex(0,False)); portrait('crowdex','#FFEDD5',crowdex(0,False)); portrait('stigmax','#EDE9FE',stigmax(0,False))

# --- Proyektil senjata ---
sheet('shot-aero.png',64,40,[P(f'M6 20 Q28 {2+i%2*3} 58 20 Q28 {38-i%2*3} 6 20Z','#A7F3D0','#047857',2)+P(f'M14 {14+i} q16 -5 30 4 M14 {26-i} q16 5 30 -4',st=WHITE,w=2.5)+C(46,20,6,'#38BDF8') for i in range(4)])
png('shot-pulse.png',48,96,''.join(P(f'M{x} 6 Q{x+30} 48 {x} 90',st=c,w=w) for x,c,w in [(4,'#FCD34D',5),(14,'#F59E0B',7),(24,'#FEF3C7',5)]))
png('shot-hope.png',64,32,R(0,3,64,26,'#FEF08A',0,'#FEF08A',0,'opacity=".55"')+R(0,9,64,14,'#FDE047',0,'#FDE047',0)+R(0,13,64,6,WHITE,0,WHITE,0))
png('shot-enemy.png',28,28,C(14,14,12,'#FCA5A5','#991B1B',2.5)+C(14,14,6,'#EF4444',w=0)+C(10,10,3,WHITE,w=0))
png('shot-gust.png',56,36,''.join(P(f'M50 {y} H{14+o} q-10 0 -8 -7',st=c,w=4) for y,o,c in [(10,4,'#E0F2FE'),(20,-6,'#38BDF8'),(30,8,'#E0F2FE')]))

# --- Latar level 2 & 3 (1280x544, berulang) ---
W,H=1280,544
def wrap(items): return ''.join(G(s,f'translate({x+d} {y})') for x,y,s in items for d in (-W,0,W))
def grad(a,b): return f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#g)"/>'
tower=lambda w,h:R(0,0,w,h,'#4C4A7A',3,'#4C4A7A',0)+''.join(R(x,y,10,14,'#FDE68A' if (x+y)%3 else '#6D6A9C',1,'none',0) for x in range(10,w-12,22) for y in range(14,h-20,30))
png('bg-district.png',W,H,grad('#6366F1','#FDBA74')+C(1010,110,52,'#FEF3C7',w=0)+wrap([(x,H-h,tower(w,h)) for x,w,h in [(0,110,300),(130,90,220),(250,130,360),(420,100,250),(560,140,310),(730,80,200),(840,120,340),(1000,100,240),(1130,120,290)]])
  +wrap([(x,372,R(0,0,190,16,'#0EA5E9',6)+R(12,16,8,96,'#94A3B8',2)+R(170,16,8,96,'#94A3B8',2)+R(32,30,126,48,'#BAE6FD',4)+R(40,88,110,9,'#B98A4E',2)) for x in (90,560,940)])+R(0,480,W,64,'#3F3D66',0,NAVY,0))
panel=R(0,0,150,190,'#FFFFFF',10,'#94A3B8',3)+R(14,16,122,112,'#BAE6FD',6,'#64748B',3)+P('M75 16V128 M14 72H136',st='#64748B',w=3)+R(30,146,90,22,'#D1FAE5',6,'#10B981',2)
png('bg-clinic.png',W,H,grad('#F0FDFA','#CCFBF1')+R(0,40,W,14,'#94A3B8',0,NAVY,0)+wrap([(x,70,R(0,0,120,14,'#FEF9C3',7,'#94A3B8',2)) for x in (60,380,700,1020)])+wrap([(x,140,panel) for x in (70,390,710,1030)])
  +wrap([(x,190,R(0,0,54,54,'#10B981',12)+P('M12 29 L27 14 L42 29 V42 H12Z',WHITE,WHITE,0)) for x in (262,902)])+R(0,378,W,166,'#99F6E4',0,NAVY,0)+P(f'M0 378H{W}',st='#14B8A6',w=6))
# --- Ikon senjata 64x64 ---
def icon(n,bg,body): png(f'icon-{n}.png',64,64,C(32,32,29,bg,NAVY,3)+body)
icon('blaster','#0EA5E9',R(14,24,28,16,'#E0F2FE',6)+R(40,27,11,10,'#FCD34D',3)+R(20,38,9,13,'#94A3B8',3))
icon('sword','#10B981',P('M46 12 L52 12 L52 18 L28 42 L22 36 Z','#E0F2FE')+P('M16 34 L30 48',w=7)+P('M20 44 L12 52',st='#FCD34D',w=7))
icon('aero','#047857',P('M8 32 Q28 12 56 32 Q28 52 8 32Z','#A7F3D0')+P('M16 27q14 -6 28 3M16 37q14 6 28 -3',st=WHITE,w=3))
icon('pulse','#B45309',''.join(P(f'M{x} 16 Q{x+18} 32 {x} 48',st='#FEF3C7',w=5) for x in (14,27,40)))
icon('hope','#7C3AED',star(32,32,21,'#FDE047',NAVY,2,8,.45)+C(32,32,6,WHITE))
render(JOBS)
print(len(JOBS))

# --- Logo tiga game (SVG, 320x200) ---
LD=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','public','logo','games'))
os.makedirs(LD,exist_ok=True)
def logo(name,a,b,body):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect x="3" y="3" width="314" height="194" rx="28" fill="url(#b)" stroke="#0F172A" stroke-width="6"/>{body}</svg>\n'
    open(f'{LD}/{name}.svg','w').write(s)
def badge(col): return P('M160 14 L232 40 V104 C232 148 200 172 160 188 C120 172 88 148 88 104 V40 Z',col,NAVY,6)
logo('story','#D1FAE5','#BAE6FD',badge('#FFFFFF')+P('M160 92 Q134 74 104 84 V146 Q134 136 160 154 Q186 136 216 146 V84 Q186 74 160 92Z','#10B981',NAVY,5)+P('M160 92V154',w=5)+P('M114 100q18 -5 34 4M114 116q18 -5 34 4M172 104q16 -9 34 -4M172 120q16 -9 34 -4',st=WHITE,w=5)
  +P('M122 30h76a10 10 0 0 1 10 10v24a10 10 0 0 1 -10 10h-30l-14 14v-14h-32a10 10 0 0 1 -10 -10V40a10 10 0 0 1 10 -10z','#0EA5E9',NAVY,5)+C(136,52,5,WHITE,w=0)+C(160,52,5,WHITE,w=0)+C(184,52,5,WHITE,w=0))
logo('shooter','#0C4A6E','#0EA5E9',C(196,92,66,'none','#FCD34D',9)+C(196,92,38,'none',WHITE,6)+P('M196 10v34M196 140v34M114 92h34M244 92h34',st='#FCD34D',w=9)+C(196,92,12,'#F59E0B',NAVY,4)
  +P('M36 112h84a12 12 0 0 1 12 12v18H92l-10 40H54l8-40H36a12 12 0 0 1-12-12v-6a12 12 0 0 1 12-12z','#E0F2FE',NAVY,6)+R(132,116,20,24,'#F59E0B',5,NAVY,5)+C(56,127,9,'#10B981',NAVY,4)+P('M160 128h22M170 144h30M164 112l26-8',st='#FEF3C7',w=7))
logo('guardians','#0F172A','#065F46',P('M40 182V76Q40 20 160 20T280 76V182H248V84Q240 52 160 52T72 84V182Z','#334155','#6EE7B7',5)+P('M20 182H300',st='#0EA5E9',w=10)
  +G(P('M0 -6 L112 -4 L132 0 L112 4 L0 6 Z','#BAE6FD',NAVY,3)+R(-26,-6,24,12,'#F59E0B',3,NAVY,3)+R(-6,-20,9,40,'#F59E0B',3,NAVY,3),'translate(86 160) rotate(-42)')
  +G(hero(hf=(62,66)),'translate(82 34) scale(1.62)')+C(238,139,18,'#38BDF8',WHITE,5)+C(238,139,7,WHITE,w=0)+P('M262 130h26M264 148h20',st='#FCD34D',w=6))
