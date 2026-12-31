import os, math
src=open(os.path.join(os.path.dirname(__file__),'make.py')).read()
exec(src.split('\n# --- JAKIR ---')[0])
JOBS.clear()
def combo(name,keys,fx): sheet(name,144,112,[pad(fx[i]+hero(hb=(36,60),eyes='det',mouth='open' if i==2 else 'flat',scarf=i,**k)) for i,k in enumerate(keys)])
boom=lambda r,o: star(112,96,r,'#FDE68A','#F59E0B',2,9,.45,extra=f'opacity="{o}"')+P(f'M{112-r*2} 104q{r*2} {-r} {r*4} 0',st='#FFFFFF',w=3,extra=f'opacity="{o}"')
combo('guardian-smash.png',[dict(hf=(46,34),blade=-110,lean=-12,ff=(56,85),fb=(38,87),dy=-4),dict(hf=(58,32),blade=-70,lean=-4,dy=-8,ff=(58,80),fb=(36,82)),
  dict(hf=(68,64),blade=55,lean=20,ff=(68,87),fb=(30,87),dy=6),dict(hf=(64,70),blade=65,lean=14,ff=(64,87),fb=(34,87),dy=6)],['',arc(-120,-60,46,op=.5),arc(-60,60,50)+boom(17,1),boom(12,.45)])
def jabs(ys): return ''.join(P(f'M86 {y}h44',st='#E0F2FE',w=3)+P(f'M126 {y-5}l12 5 -12 5z','#FFFFFF','#7DD3FC',1) for y in ys)
combo('guardian-flurry.png',[dict(hf=(68,52),blade=-8,lean=10,ff=(64,87),fb=(30,87),dy=3),dict(hf=(58,62),blade=10,lean=6,ff=(64,87),fb=(30,87),dy=3),
  dict(hf=(70,58),blade=0,lean=14,ff=(66,87),fb=(28,87),dy=4),dict(hf=(62,54),blade=-4,lean=8,ff=(62,87),fb=(32,87),dy=3)],[jabs([58,76]),jabs([66,50]),jabs([54,70,84]),jabs([64])])

# --- empat pendamping orisinal (96x96, menghadap kanan) ---
def eye(x,y,r=3.2): return E(x,y,r,r*1.2,NAVY,w=0)+C(x+1,y-1,r*.35,'#FFFFFF',w=0)
def sekar(i):   # perawat tanaman obat berkebaya, membawa keranjang daun
    b=[0,-2,-3,-1][i]
    o=P(f'M34 {56+b}L62 {56+b}L72 90L24 90Z','#7C3AED')+P(f'M30 {76+b}h36',st='#FBBF24',w=3)+P(f'M36 {42+b}q12 -8 24 0l2 18h-28z','#FDE68A')
    o+=C(48,30+b,15,'#8D5524')+P(f'M32 {30+b}q-2 -22 18 -20q18 2 14 18q-12 -12 -32 2z','#1F1308')+C(33,38+b,9,'#1F1308')
    o+=eye(48,32+b)+eye(58,32+b)+P(f'M50 {39+b}q4 4 8 0',w=2)+C(38,18+b,5,'#F472B6')+C(38,18+b,2,'#FDE047',w=0)
    return o+R(62,56+b,20,15,'#A16207',5)+''.join(E(66+k*6,54+b,4,7,'#22C55E',extra=f'transform="rotate({k*25-25} {66+k*6} {54+b})"') for k in range(3))
def badak(i):   # badak penjaga berzirah
    b=[0,1,2,1][i]; o=''.join(R(x,70,14,20,'#64748B',5) for x in (16,34,52,66))
    o+=E(42,60+b,32,22,'#94A3B8')+P(f'M18 {48+b}q22 -18 46 0l-4 10q-19 -10 -38 0z','#10B981')+C(42,46+b,4,'#FBBF24')
    o+=E(70,52+b,18,17,'#94A3B8')+P(f'M82 {48+b}q10 -4 10 -24q-12 6 -17 18z','#F8FAFC')+P(f'M60 {38+b}l-3 -13 11 8z','#94A3B8')
    return o+eye(70,48+b)+P(f'M76 {62+b}q6 3 10 -1',w=2)
def elang(i):   # elang pengintai
    w=[-24,-6,16,-4][i]
    o=P(f'M40 46Q14 {40+w} 4 {50+w}Q22 {58+w} 40 60Z','#78350F')+E(48,52,20,15,'#92400E')+P('M30 56l-16 12 18 -2z','#78350F')
    o+=C(66,40,12,'#F8FAFC')+P('M75 38q14 2 10 12q-4 -5 -11 -4z','#FBBF24')+eye(68,37,2.6)+P('M60 32l14 2',w=2)
    return o+P(f'M52 44Q42 {18+w} 22 {20+w}Q34 {40+w/2} 46 56Z','#A16207')+P('M46 66l-2 8M56 66l2 8',st='#FBBF24',w=4)
def kancil(i):  # kancil cerdik
    b=[0,-3,-5,-2][i]; o=''.join(P(f'M{x} {66+b}l{d} 24',st=NAVY,w=8)+P(f'M{x} {66+b}l{d} 24',st='#B45309',w=4) for x,d in [(30,-3+i),(40,3-i),(54,-3+i),(62,3-i)])
    o+=E(46,60+b,24,15,'#D97706')+E(44,66+b,15,7,'#FEF3C7',w=0)+P(f'M22 {56+b}q-12 -6 -8 -14q8 4 12 8z','#D97706')
    o+=C(70,42+b,15,'#D97706')+E(62,22+b,5,13,'#D97706',extra=f'transform="rotate(-18 62 {22+b})"')+E(78,22+b,5,13,'#D97706',extra=f'transform="rotate(16 78 {22+b})"')
    return o+eye(68,40+b)+eye(79,40+b)+C(84,50+b,3,NAVY,w=0)+P(f'M58 {54+b}l12 6 8 -5',st='#10B981',w=5)
for name,fn in [('sekar',sekar),('badak',badak),('elang',elang),('kancil',kancil)]:
    sheet(f'ally-{name}.png',96,96,[fn(i) for i in range(4)])
    png(f'ally-{name}-icon.png',64,64,C(32,32,29,'#E0F2FE',NAVY,3)+f'<svg x="6" y="6" width="52" height="52" viewBox="{dict(sekar="20 8 70 70",badak="30 16 66 66",elang="30 18 66 66",kancil="40 6 56 56")[name]}">{fn(0)}</svg>')

def item(n,bg,body): png(f'item-{n}.png',64,64,C(32,32,28,bg,NAVY,3)+body)
item('giant','#FECACA',R(24,12,16,8,'#94A3B8',2)+P('M22 20h20l8 26q0 8 -18 8t-18 -8z','#FFFFFF')+P('M18 40h28l4 8q-4 6 -18 6t-18 -6z','#EF4444')+P('M32 26v14M25 33l7 -8 7 8',st='#EF4444',w=4))
item('spirit','#DDD6FE',P('M32 40Q14 14 6 24q8 2 8 10q8 0 9 8M32 40Q50 14 58 24q-8 2 -8 10q-8 0 -9 8','#FFFFFF')+star(32,44,11,'#FDE047'))
item('speed','#BAE6FD',P('M18 16h16v22l14 6v8H18z','#0EA5E9')+P('M6 24h9M4 34h11M6 44h9',st=NAVY,w=3))
item('magnet','#FEF3C7',P('M16 14h12v20a4 4 0 0 0 8 0V14h12v20a16 16 0 0 1 -32 0z','#EF4444')+R(16,14,12,9,'#E2E8F0')+R(36,14,12,9,'#E2E8F0'))
png('item-chest.png',64,56,R(6,24,52,28,'#92400E',4)+P('M6 24Q6 6 32 6T58 24Z','#B45309')+P('M6 34h52M18 24v28M46 24v28',st='#FBBF24',w=4)+R(27,28,10,12,'#FDE047',2))
render(JOBS); print(len(JOBS))
