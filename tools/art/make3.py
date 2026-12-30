import os, math
src=open(os.path.join(os.path.dirname(__file__),'make.py')).read()
exec(src.split('\n# --- JAKIR ---')[0])
JOBS.clear()
# tembak ditahan: kuda-kuda dua tangan, badan tersentak mundur
sheet('guardian-burst.png',96,96,[hero(dy=d,lean=l,ff=(62,87),fb=(32,87),hf=(x,54+d),hb=(x-8,58+d),eyes='det',mouth='open' if i%2 else 'flat',scarf=i,flash=f)
  for i,(d,l,x,f) in enumerate([(4,8,68,4),(5,3,63,1),(4,7,68,5),(5,2,62,2)])])
run=[]
path=[(12,0),(6,0),(-2,0),(-10,-1),(-12,-7),(-5,-12),(5,-11),(12,-5)]
for i in range(8):
    a=path[i]; b=path[(i+4)%8]; d=[1,2,0,-2][i%4]
    run.append(hero(dy=d,lean=9,ff=(50+a[0],86+a[1]),fb=(45+b[0],86+b[1]),hf=(68,55+d),hb=(58,60+d),scarf=i,eyes='det',mouth='open',flash=[4,1][i%2]))
sheet('guardian-runburst.png',96,96,run)
# tiga gaya tebasan tambahan (144x112, telapak kaki y=107)
def combo(keys,fx): sheet_frames=[pad(fx[i]+hero(hb=(36,60),eyes='det',mouth='open' if i==2 else 'flat',scarf=i,**k)) for i,k in enumerate(keys)]; return sheet_frames
up=[dict(hf=(60,70),blade=70,lean=10,ff=(62,87),fb=(34,87),dy=4),dict(hf=(66,58),blade=5,lean=2,ff=(60,87),fb=(36,87)),
    dict(hf=(58,40),blade=-60,lean=-8,ff=(58,83),fb=(38,87),dy=-3),dict(hf=(46,38),blade=-110,lean=-6,ff=(56,85),fb=(38,87),dy=-2)]
sheet('guardian-slash2.png',144,112,combo(up,['',arc(5,75,44,op=.6),arc(-75,45,50),arc(-115,-45,46,op=.5)]))
def lines(x,o=1): return ''.join(P(f'M{x-d} {y}h{d}',st=c,w=w,extra=f'opacity="{o}"') for y,d,c,w in [(52,50,'#BAE6FD',3),(64,70,'#FFFFFF',4),(76,44,'#7DD3FC',3)])
th=[dict(hf=(44,58),blade=0,lean=-10,ff=(60,87),fb=(34,87),dy=3),dict(hf=(70,56),blade=0,lean=14,ff=(68,87),fb=(26,87),dy=5),
    dict(hf=(72,56),blade=0,lean=18,ff=(70,87),fb=(24,87),dy=6),dict(hf=(64,58),blade=8,lean=8,ff=(62,87),fb=(32,87),dy=3)]
sheet('guardian-thrust.png',144,112,combo(th,['',lines(122),lines(140)+P('M120 48L142 64L120 80Z','#BAE6FD','#FFFFFF',1.5),lines(124,.4)]))
def ring(a0,a1,op=.85): return arc(a0,a1,56,cx=72,cy=64,op=op,col='#A7F3D0')
sp=[dict(hf=(64,56),blade=-20,lean=4),dict(hf=(34,58),blade=175,lean=-6,dy=-3),dict(hf=(40,46),blade=-140,lean=-2,dy=-5),dict(hf=(66,58),blade=15,lean=8)]
sheet('guardian-spin.png',144,112,combo(sp,[ring(-70,40),ring(20,200),ring(130,330),ring(-110,110,.6)+ring(110,240,.4)]))
render(JOBS); print(len(JOBS))
