import os, math, random
src=open(os.path.join(os.path.dirname(__file__),'make.py')).read()
exec(src.split('\nrender(JOBS)')[0])
render(JOBS); JOBS.clear()
LD=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','public','logo','games'))
exec('def logo(name,a,b,body):'+src.split('def logo(name,a,b,body):')[1].split('\ndef badge')[0])
import hero as HM

# --- JAKIR: animasi tambahan ---
orig=HM.hero
HM.hero=lambda **kw: jakir(**kw)
A=HM.anims()
HM.hero=orig
for name in ('run','jump','hurt','victory'): sheet(f'jakir-{name}.png',96,96,A[name])
def ult(i):
    k=[dict(hf=(52,40),blade=-95),dict(hf=(56,34),blade=-90),dict(hf=(60,32),blade=-80),dict(hf=(54,36),blade=-100)][i]
    aura=C(72,66,30+i*5,'#EF4444',w=0,extra='opacity="%.2f"'%(.28+.08*i))+star(72,30-i*2,8+i*3,'#FCA5A5','#EF4444',1.5,8,.4,i*20)
    return aura+pad(jakir(ff=(62,87),fb=(34,87),hb=(34,60),eyes='det',mouth='flat',scarf=i,dy=3,**k))
sheet('jakir-ult.png',144,112,[ult(i) for i in range(4)])

# --- musuh mekanik ---
def turret(i):
    o=R(22,74,52,12,'#475569',4)+P('M28 76 Q28 44 48 44 Q68 44 68 76Z','#64748B',NAVY,2.5)+R(10,52,28,14,'#334155',4)+R(6,54,8,10,'#F59E0B' if i%2 else '#FBBF24',2)
    return o+C(52,58,9,'#EF4444' if i<2 else '#FCA5A5')+C(52,58,3.5,NAVY,w=0)+P('M40 46l-6 -10M62 47l7 -9',w=3)
def drone(i):
    b=[0,-2,-3,-1][i]; w=24 if i%2 else 14
    o=E(22,32+b,w,4,'#CBD5E1')+E(74,32+b,w,4,'#CBD5E1')+P(f'M22 {34+b}L36 {48+b}M74 {34+b}L60 {48+b}',w=5)
    return o+E(48,54+b,22,18,'#7C3AED')+C(41,52+b,8,'#FEF08A')+C(39,53+b,3.5,NAVY,w=0)+R(42,70+b,12,8,'#334155',2)
sheet('germ-turret-move.png',96,96,[turret(i) for i in range(4)])
sheet('germ-drone-move.png',96,96,[drone(i) for i in range(4)])

# --- tujuh boss baru (160x160, menghadap kiri) ---
def arm(x1,y1,x2,y2,col,w=14): d=f'M{x1} {y1} L{x2} {y2}'; return P(d,w=w+6)+P(d,st=col,w=w)
def pyroclast(i,atk):
    b=[0,2,3,1][i]; o=R(48,126,26,26,'#44403C',4,NAVY,3)+R(88,126,26,26,'#44403C',4,NAVY,3)
    for s in (-1,1):
        x=80+s*(62 if atk else 56); y=(70 if atk else 98)+b
        o+=arm(80+s*40,72+b,x,y,'#7C2D12',18)+C(x,y,17,'#EA580C',NAVY,3)+C(x,y,8,'#FDE047',w=0)
    for k,x in enumerate((52,80,108)):
        h=20+((i+k)%3)*8+(10 if atk else 0)
        o+=P(f'M{x-13} {44+b}Q{x-10} {44+b-h/2} {x} {44+b-h}Q{x+12} {44+b-h/2} {x+13} {44+b}Z','#F97316',NAVY,2.5)+P(f'M{x-5} {42+b}Q{x} {42+b-h*.6} {x+5} {42+b}Z','#FDE047','#FDE047',0)
    o+=R(36,40+b,88,92,'#9A3412',24,NAVY,3.5)+R(52,86+b,56,34,'#1C1917',12,NAVY,3)
    o+=''.join(P(f'M{60+k*13} {90+b}v26',st='#F97316',w=6) for k in range(4))
    return o+eyes(80,62+b,17,9,'#FDE047',True)
def cryovant(i,atk):
    b=[0,-2,-3,-1][i]; o=''
    for x,y,h in [(34,52,40),(126,52,40),(62,28,30),(98,28,30),(80,20,36)]:
        o+=P(f'M{x-11} {y+b}L{x} {y-h+b-(8 if atk else 0)}L{x+11} {y+b}Z','#E0F2FE','#1E3A8A',3)
    o+=R(50,122,22,30,'#1E40AF',5,NAVY,3)+R(90,122,22,30,'#1E40AF',5,NAVY,3)
    for s in (-1,1):
        x=80+s*(60 if atk else 52); o+=arm(80+s*38,70+b,x,104+b-(30 if atk else 0),'#3B82F6',16)+P(f'M{x-14} {100+b-(30 if atk else 0)}l14 30 14 -30z','#BAE6FD',NAVY,3)
    o+=P(f'M40 {48+b}L80 {34+b}L120 {48+b}L112 {114+b}L80 {132+b}L48 {114+b}Z','#60A5FA',NAVY,3.5)+P(f'M80 {86+b}l14 16 -14 18 -14 -18z','#E0F2FE',NAVY,2.5)
    return o+eyes(80,64+b,17,8,'#FFFFFF',True)
def voltarix(i,atk):
    b=[0,-4,-6,-3][i]; o=''
    for s in (-1,1):
        x=80+s*58
        o+=C(x,66+b,15,'#A16207',NAVY,3)+C(x,66+b,7,'#FDE047',w=0)
        o+=P(f'M{80+s*30} {72+b}L{80+s*40} {62+b+(i%2)*10}L{80+s*46} {76+b}L{x} {66+b}',st='#FDE047',w=5)
        if atk: o+=P(f'M{x} {82+b}l{-s*8} 18 {s*14} 2 {-s*10} 24',st='#FEF08A',w=5)
    o+=P(f'M62 {118+b}L80 {156+b}L98 {118+b}Z','#475569',NAVY,3)+C(80,80+b,42,'#334155',NAVY,3.5)+C(80,80+b,29,'#1E1B4B',NAVY,2.5)
    o+=P(f'M86 {90+b}L68 {112+b}h12l-6 18 22 -26h-12z','#FDE047',NAVY,2.5)
    o+=eyes(80,72+b,13,7,'#FDE047',True)
    for k in (-24,0,24): o+=P(f'M{80+k} {40+b}v-{16+(i+abs(k)//24)%3*5}',w=5)+C(80+k,20+b-(i+abs(k)//24)%3*5,6,'#FDE047')
    return o
def tremorax(i,atk):
    b=[0,2,3,1][i]; o=''
    for s in (-1,1):
        x=80+s*56; y=(66 if atk else 116)+b
        o+=arm(80+s*36,84+b,x,y,'#78350F',22)+''.join(P(f'M{x+d-6} {y+8}l6 24 6 -24z','#E7E5E4',NAVY,2.5) for d in (-12,0,12))
    o+=P(f'M28 152Q22 {62+b} 80 {44+b}Q138 {62+b} 132 152Z','#A16207',NAVY,3.5)
    o+=P(f'M42 {76+b}Q80 {30+b} 118 {76+b}L106 {86+b}Q80 {62+b} 54 {86+b}Z','#57534E',NAVY,3)+P(f'M80 {48+b}l-10 -30 22 24z','#FBBF24',NAVY,3)
    o+=eyes(80,96+b,19,9,'#FCA5A5',True)
    return o+P(f'M56 {116+b}Q80 {146+b if atk else 128+b} 104 {116+b}Z','#450A0A',NAVY,3)+''.join(P(f'M{x} {118+b}l5 11 5 -10z','#FFFFFF',NAVY,1.5) for x in (62,76,90))
def toximor(i,atk):
    b=[0,3,4,2][i]; o=''
    for k,(x,y,r) in enumerate([(34,44,13),(128,56,10),(118,26,8),(46,20,7)]):
        o+=C(x,y+b*(1 if k%2 else -1)-(6 if atk else 0),r,'#BEF264',NAVY,2.5)
    o+=P(f'M22 152Q12 {108+b} 36 {90+b}Q34 {40+b} 80 {38+b}Q128 {40+b} 124 {90+b}Q150 {110+b} 138 152Z','#65A30D',NAVY,3.5)
    o+=R(64,18+b,32,30,'#475569',5,NAVY,3)+R(58,14+b,44,10,'#94A3B8',3,NAVY,3)
    o+=P(f'M40 {108+b}Q58 {100+b} 62 {118+b}M100 {120+b}Q112 {104+b} 124 {114+b}',st='#A3E635',w=6)
    o+=eyes(80,72+b,18,10,'#F0ABFC',True)
    return o+(E(80,108+b,22,18,'#1A2E05',NAVY,3) if atk else P(f'M56 {106+b}Q80 {122+b} 104 {106+b}',w=5))
def nebulord(i,atk):
    b=[0,-4,-6,-3][i]; o=E(80,88+b,76,22,'none','#A5B4FC',7,'transform="rotate(%d 80 %d)"'%(-12 if atk else -6,88+b))
    o+=P(f'M80 {18+b}C40 {20+b} 40 {76+b} 34 {146+b}Q58 {128+b} 80 {150+b}Q102 {128+b} 126 {146+b}C120 {76+b} 120 {20+b} 80 {18+b}Z','#312E81',NAVY,3.5)
    for x,y,r in [(58,108,5),(100,118,4),(76,128,3),(104,96,3)]: o+=star(x,y+b,r,'#FDE68A','#FDE68A',0)
    o+=C(80,62+b,30,'#4F46E5',NAVY,3)+P(f'M54 {42+b}L58 {14+b}L70 {34+b}L80 {6+b}L90 {34+b}L102 {14+b}L106 {42+b}Z','#FBBF24',NAVY,3)
    o+=eyes(80,62+b,12,7,'#FFFFFF',True)
    for s in (-1,1):
        x=80+s*(62 if atk else 52); y=(58 if atk else 100)+b
        o+=C(x,y,13 if atk else 10,'#818CF8',NAVY,3)+star(x,y,7+(i%2)*3,'#FFFFFF','#FFFFFF',0)
    return o
def omegab(i,atk):
    b=[0,-3,-5,-2][i]; o=''
    for k in range(10):
        a=math.pi*2*k/10+i*.16; r=74 if atk else 66
        x=80+r*math.cos(a); y=82+b+r*math.sin(a)*.95
        o+=arm(80,82+b,round(x),round(y),['#EF4444','#A855F7','#F97316','#38BDF8','#FDE047'][k%5],7)+C(x,y,8,['#EF4444','#A855F7','#F97316','#38BDF8','#FDE047'][k%5])
    o+=C(80,82+b,46,'#7F1D1D',NAVY,4)+C(80,82+b,35,'#B91C1C',NAVY,2.5)+P(f'M44 {60+b}L40 {26+b}L62 {44+b}L80 {16+b}L98 {44+b}L120 {26+b}L116 {60+b}Z','#FBBF24',NAVY,3.5)
    o+=eyes(80,74+b,16,10,'#FEF08A',True)+C(80,56+b,7,'#38BDF8')
    return o+P(f'M56 {98+b}Q80 {128+b if atk else 112+b} 104 {98+b}Z','#1C0505',NAVY,3)+''.join(P(f'M{x} {100+b}l6 10 6 -9z','#FFFFFF',NAVY,1.5) for x in (62,74,86))
NEWB=dict(pyroclast=pyroclast,cryovant=cryovant,voltarix=voltarix,tremorax=tremorax,toximor=toximor,nebulord=nebulord,omega=omegab)
ALL=dict(BOSS,**NEWB)
def fit(s,extra=''): return G(s,'translate(80 84) scale(.88) translate(-80 -82) '+extra)
for n,fn in ALL.items():
    if n in NEWB:
        for act,atk in (('idle',False),('attack',True)): sheet(f'boss-{n}-{act}.png',160,160,[fit(fn(i,atk)) for i in range(4)])
    sheet(f'boss-{n}-hurt.png',160,160,[fit(fn(1,True),'translate(80 90) rotate(%d) scale(%s) translate(-80 -90)'%a) for a in ((7,'0.96 1.02'),(-5,'1.02 0.96'))])
    frames=[]
    for i,(sc,op,rot) in enumerate([(1,1,0),(.97,.95,8),(.9,.85,-10),(.78,.65,14),(.6,.4,-20),(.35,.18,30)]):
        o=G(fit(fn(0,True)),f'translate(80 90) rotate({rot}) scale({sc}) translate(-80 -90)',f'opacity="{op}"')
        for k in range(10):
            a=k*.63+.2; d=14+i*9
            if i: o+=star(80+d*math.cos(a),84+d*math.sin(a),max(2,9-i),'#FCD34D' if k%2 else '#FFFFFF',NAVY,1,4,.4)
        frames.append(o)
    sheet(f'boss-{n}-defeat.png',160,160,frames)
    if n in NEWB:
        VB[n]='20 0 120 120'
        portrait(n,{'pyroclast':'#FFEDD5','cryovant':'#DBEAFE','voltarix':'#FEF9C3','tremorax':'#FEF3C7','toximor':'#ECFCCB','nebulord':'#E0E7FF','omega':'#FEE2E2'}[n],fn(0,False))
portrait('jakir','#FEE2E2',jakir(hf=(62,70),blade=70,mouth='smile'))

# --- ubin tema: atas, isi, pijakan, dinding, blok retak, sakelar ---
TH=dict(home=('#10B981','#92603A','#0EA5E9','#64748B'),district=('#CBD5E1','#475569','#38BDF8','#7C6F9B'),clinic=('#14B8A6','#64748B','#5EEAD4','#94A3B8'),
 foundry=('#F97316','#57342A','#FBBF24','#7C4A3A'),cryo=('#E0F2FE','#3B6EA8','#93C5FD','#6B93C0'),power=('#FDE047','#33334D','#FACC15','#4B4B6B'),
 mine=('#D6A15F','#4A382A','#B98A4E','#6B5440'),waste=('#A3E635','#34452B','#84CC16','#55654A'),orbital=('#A5B4FC','#252850','#818CF8','#414675'),core=('#EF4444','#2A1218','#F87171','#57232C'))
frames=[]
for t,(top,fill,ledge,wall) in TH.items():
    f=R(0,0,32,32,fill,0,NAVY,0)+P('M0 16.5H32M0 31.5H32M9 0V16M23 17V31',st='#00000055',w=1)
    frames.append(f+R(0,0,32,10,top,0,NAVY,0)+P('M0 1H32M0 11H32',w=2)+P('M2 4H30',st='#ffffff88',w=2))
    frames.append(f)
    frames.append(R(0,1,32,13,ledge,0,NAVY,0)+P('M0 1H32M0 14H32',w=2)+P('M0 4H32',st='#ffffff99',w=2)+P('M8 14l6 8M24 14l-6 8',st=wall,w=3))
    frames.append(R(0,0,32,32,wall,0,NAVY,0)+P('M0 15.5H32M0 31.5H32M10 0V15M22 16V31',st='#00000055',w=1.5)+P('M1 0V32',w=2)+P('M31 0V32',w=2))
    frames.append(R(1,1,30,30,'#D6A15F',3)+P('M5 4l9 10 -6 7 10 8M20 2l-4 11 11 6 -5 10',w=2.5))
    frames.append(R(1,1,30,30,'#334155',4)+C(16,16,9,'#1E293B')+P('M19 6l-9 12h6l-3 9 10 -13h-6z','#FDE047',NAVY,1.5))
sheet('tiles.png',32,32,frames)

# --- latar ---
def layer(items): return wrap(items)
def bg(name,c1,c2,body): png(f'bg-{name}.png',W,H,grad(c1,c2)+body)
def skyline(col,win,seed,base=480):
    r=random.Random(seed); it=[]; x=0
    while x<W:
        w=r.choice([80,110,140]); h=r.randrange(110,260,20)
        it.append((x,base-h,R(0,0,w-12,h,col,3,col,0)+''.join(R(px,py,9,12,win,1,'none',0) for px in range(10,w-24,22) for py in range(14,h-20,32) if r.random()<.6))); x+=w
    return wrap(it)
cl=lambda x,y,s:(x,y,G(P('M14 52Q0 50 6 38Q10 30 22 34Q24 12 46 14Q62 8 70 26Q90 20 92 38Q108 40 104 52Z','#FFFFFF','#BAE6FD',3),f'scale({s})'))
bg('home','#7DD3FC','#F0FDF4',wrap([cl(60,60,1.3),cl(420,130,.9),cl(800,50,1.1),cl(1100,150,.8)])+skyline('#A7C7E7','#F8FAFC',4)+wrap([(x,400,C(0,0,44,'#6EE7B7',w=0)+R(-5,30,10,60,'#92603A',2,NAVY,0)) for x in (90,330,610,900,1160)])+R(0,470,W,74,'#86C9A8',0,NAVY,0))
bg('foundry','#431407','#B45309',skyline('#2A1410','#F97316',7)+wrap([(x,y,R(0,0,46,230,'#3B1F16',4,'#1C0A05',3)+E(23,-18,34,20,'#78716C',w=0,extra='opacity=".5"')+E(46,-50,40,22,'#78716C',w=0,extra='opacity=".35"')) for x,y in [(150,200),(520,150),(960,230)]])+P('M0 120H1280M0 150H1280',st='#78350F',w=10)+R(0,478,W,66,'#EA580C',0,NAVY,0))
bg('cryo','#0C4A6E','#BAE6FD',wrap([(x,0,P(f'M0 0L22 {h}L44 0Z','#E0F2FE','#7DD3FC',2)) for x,h in [(20,90),(140,50),(290,120),(470,70),(640,100),(820,60),(960,130),(1150,80)]])+wrap([(x,y,P(f'M0 {H-y}L90 0L190 {H-y}Z',c,c,0)) for x,y,c in [(0,260,'#38668C'),(160,320,'#4C82AD'),(380,230,'#38668C'),(620,300,'#4C82AD'),(850,250,'#38668C'),(1080,330,'#4C82AD')]]))
bg('power','#0F0A2A','#3730A3',skyline('#1E1B4B','#FDE047',11)+wrap([(x,130,P('M0 340L40 0L80 340M12 240H68M22 150H58M12 240L58 150M68 240L22 150',st='#6366F1',w=5)+C(40,0,9,'#FDE047',w=0)) for x in (90,500,910)])+P('M130 130Q330 210 540 130Q740 210 950 130Q1150 210 1360 130',st='#A5B4FC',w=3)+P('M-150 130Q-50 210 130 130',st='#A5B4FC',w=3))
rk=random.Random(5)
bg('mine','#1C1410','#4A3424',''.join(C(rk.randrange(20,1260),rk.randrange(40,460),rk.randrange(6,34),'#5C4330',w=0,extra='opacity=".6"') for _ in range(60))+wrap([(x,90,R(0,0,20,420,'#78350F',3,NAVY,3)+R(180,0,20,420,'#78350F',3,NAVY,3)+R(-10,0,220,24,'#92400E',3,NAVY,3)+C(100,54,11,'#FDE68A',w=0)+C(100,54,34,'#FDE68A',w=0,extra='opacity=".18"')+P('M100 24V43',w=3)) for x in (40,470,900)])+wrap([(x,300,P('M0 0l12 -34 14 34z','#22D3EE',NAVY,2)) for x in (330,760,1190)]))
bg('waste','#1A2E05','#65A30D',skyline('#263A12','#BEF264',13)+wrap([(x,y,R(0,0,70,110,'#4D7C0F',12,'#1A2E05',4)+P('M0 30H70M0 80H70',st='#1A2E05',w=6)+C(35,55,14,'#FDE047','#1A2E05',3)) for x,y in [(80,390),(400,410),(770,380),(1100,400)]])+''.join(E(x,500,170,36,'#A3E635',w=0,extra='opacity=".45"') for x in range(0,1281,160)))
rs=random.Random(9)
stars=''.join(C(rs.randrange(W),rs.randrange(H),rs.choice([1,1.5,2.5]),'#FFFFFF',w=0) for _ in range(150))
bg('orbital','#020617','#1E1B4B',stars+C(930,420,230,'#1D4ED8',w=0)+P('M760 330q90 -40 170 10t150 -10',st='#34D399',w=30)+C(200,120,50,'#CBD5E1',w=0)+C(185,108,12,'#94A3B8',w=0)+wrap([(x,y,R(0,0,150,26,'#475569',10,'#94A3B8',3)+R(-60,4,56,18,'#2563EB',3,'#93C5FD',2)+R(154,4,56,18,'#2563EB',3,'#93C5FD',2)) for x,y in [(380,160),(1040,230)]]))
bg('core','#18020A','#7F1D1D',stars.replace('#FFFFFF','#FCA5A5')+wrap([(x,H-h,P(f'M0 {h}V40L20 0L40 40L60 20L80 40L100 0L120 40V{h}Z','#2A0A12','#000000',3)+C(60,90,18,'#EF4444','#FCA5A5',3)) for x,h in [(0,300),(210,380),(430,260),(640,400),(850,300),(1070,360)]])+''.join(P(f'M{x} 544L{x+40} 440L{x+20} 400L{x+70} 330',st='#F87171',w=3,extra='opacity=".5"') for x in (170,590,1010)))

# --- proyektil, benda jatuh, ikon ---
png('shot-orb.png',24,24,C(12,12,10,'#FFFFFF',NAVY,2)+C(12,12,5,'#E2E8F0',w=0))
png('shot-shard.png',34,14,P('M2 7L14 2L32 7L14 12Z','#FFFFFF','#1E3A8A',2))
png('shot-star.png',26,26,star(13,13,12,'#FFFFFF','#312E81',2,5,.45))
png('faller-ice.png',34,56,P('M3 2H31L17 54Z','#BAE6FD','#1E3A8A',3)+P('M11 8l5 30',st='#FFFFFF',w=3))
png('faller-rock.png',38,46,P('M10 3L29 6L36 24L24 43L6 34L2 16Z','#A8A29E',NAVY,3)+P('M12 12l9 6 -3 10',w=2))
png('cryo-node.png',40,52,P('M20 2L36 20L20 50L4 20Z','#E0F2FE','#2563EB',3)+P('M20 2V50M4 20H36',st='#60A5FA',w=1.5))
png('pickup-ultimate.png',64,64,C(32,32,27,'#4C1D95',NAVY,3)+star(32,32,22,'#FDE047',NAVY,2,8,.45)+C(32,32,7,'#FFFFFF'))
icon('shield','#4D7C0F',P('M32 10L50 17V32Q48 48 32 55Q16 48 14 32V17Z','#D9F99D')+P('M23 32l7 7 12 -14',w=5))
icon('inferno','#C2410C',P('M32 8Q50 26 47 40Q45 54 32 54Q19 54 17 40Q17 30 24 24Q24 34 30 34Q26 22 32 8Z','#FDBA74')+P('M32 34Q40 42 37 48Q32 53 27 48Q25 42 32 34Z','#FEF08A'))
icon('cryo','#1D4ED8',''.join(P('M32 12V52M32 18l-6 -5M32 18l6 -5M32 46l-6 5M32 46l6 5',st='#E0F2FE',w=4,extra=f'transform="rotate({a} 32 32)"') for a in (0,60,120)))
icon('thunder','#A16207',P('M37 8L17 36H30L26 56L48 27H34Z','#FEF08A'))
icon('titan','#78350F',R(12,14,34,22,'#E7E5E4',5)+R(25,34,9,22,'#FBBF24',3)+P('M50 40l6 6M46 46l4 9',st='#FEF3C7',w=4))
icon('toxic','#6B21A8',P('M14 46Q10 14 46 12Q34 18 34 26Q52 30 50 46Q40 36 32 42Q24 34 14 46Z','#E9D5FF')+C(30,28,4,'#A3E635'))
icon('nebula','#3730A3',P('M32 36Q14 10 6 20Q12 22 12 28Q18 28 20 34Q26 32 32 42Q38 32 44 34Q46 28 52 28Q52 22 58 20Q50 10 32 36Z','#C7D2FE')+star(32,48,8,'#FDE047'))
icon('omega','#991B1B',P('M20 48H28V44C18 38 16 16 32 16S46 38 36 44V48H44',st='#FEF2F2',w=6)+C(32,30,5,'#FDE047'))

# --- logo Guardians of Health (Guardian + JAKIR) ---
logo('guardians','#0F172A','#065F46',P('M40 182V76Q40 20 160 20T280 76V182H248V84Q240 52 160 52T72 84V182Z','#334155','#6EE7B7',5)+P('M20 182H300',st='#0EA5E9',w=10)
  +G(jakir(hf=(62,62),blade=-55,mouth='flat',eyes='det'),'translate(268 36) scale(-1.55 1.55)')+G(hero(hf=(62,66),eyes='det'),'translate(52 30) scale(1.66)')+C(160,160,13,'#38BDF8','#FFFFFF',4)+C(160,160,5,'#FFFFFF',w=0))
render(JOBS)
print('ok',len(JOBS))
