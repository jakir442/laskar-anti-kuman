"""Musik berbagian (MP3) serta suara pedang per elemen, jurus boss, pendamping, dan teka-teki."""
import subprocess, numpy as np, os
src=open(__file__.replace('make_audio3','make_audio')).read()
exec(src.split('\nS={')[0])
def hz(m): return 440*2**((m-69)/12)
def g(a,b,d,k='square',v=1): return tone(a,b,d,k,.04)*v
def trem(x,rate,depth=.8): return x*(1-depth+depth*np.abs(np.sin(np.arange(len(x))/SR*np.pi*rate)))
def crack(d,p=.3): n=len(T(d)); return noise(d,1)*np.where(rng.random(n)<p,1,.04)*np.linspace(1,0,n)
def bell(f,d=.4): return mix((0,g(f,f,d,'sine')),(0,g(f*2.76,f*2.76,d*.6,'sine',.35)))*np.exp(-np.linspace(0,4,len(T(d))))

# --- pedang: tiap elemen punya warna bunyi; 3 tingkat (ringan, berat, pamungkas) ---
EL={
 'aero':lambda k:mix((0,hiss(.14+.07*k,4,1)),(0,g(600+200*k,1500,.14+.05*k,'sine',.5))),
 'pulse':lambda k:mix((0,trem(g(220+80*k,160,.16+.08*k,'sine'),30)),(0,g(900,300,.12,'square',.25))),
 'shield':lambda k:mix((0,bell(523*(1+.25*k),.3)),(0,hiss(.09,2,3)*.7)),
 'inferno':lambda k:mix((0,hiss(.22+.12*k,11,1.2)*1.5),(0,g(180,60,.2+.1*k,'saw',.7)),(.03,crack(.18+.1*k,.15))),
 'cryo':lambda k:mix((0,bell(2093+400*k,.26)),(.03,bell(2794,.2)*.6),(0,hiss(.1,1,3)*.5)),
 'thunder':lambda k:mix((0,crack(.18+.1*k,.45)),(0,g(2600-400*k,120,.12+.06*k,'saw',.6))),
 'titan':lambda k:mix((0,g(110,34,.26+.14*k,'sine',1.8)),(0,hiss(.18+.1*k,18,2)*1.3),(0,g(240,80,.08,'square',.5))),
 'toxic':lambda k:mix((0,trem(g(420,90,.2+.1*k,'tri'),18)),(0,hiss(.2,8,1)*.5),(.05,g(150+90*k,480,.09,'sine',.7))),
 'nebula':lambda k:mix((0,arp([784+120*k,1175,1568,2093][:3+min(k,1)],.035,.2,'sine')),(0,hiss(.14,3,2)*.4)),
 'omega':lambda k:mix((0,g(70,70,.24+.1*k,'square',.7)),(0,g(1400,200,.2+.1*k,'saw',.6)),(.04,bell(880,.3))),
 'blaster':lambda k:mix((0,hiss(.13+.06*k,2,1.5)),(0,g(1800-300*k,500,.13,'saw',.35))),
}
for name,fn in EL.items():
    for k in range(3): save(f'sw-{name}-{k}',fn(k),.7)

# --- boss: suara serangan dan jurus pamungkas khas ---
def rise(a,b,d,k='saw'): return g(a,b,d,k)*np.linspace(.2,1,len(T(d)))
B={
 'aerovex':(lambda:hiss(.4,6,1)*np.sin(np.linspace(0,np.pi,len(T(.4))))+g(500,900,.4,'sine',.4), lambda:mix((0,trem(hiss(1.3,5,.5),7)),(0,rise(150,900,1.1,'sine')))),
 'crowdex':(lambda:mix(*[(i*.08,g(330,330,.06,'square',.8)) for i in range(3)]), lambda:mix(*[(i*.13,mix((0,g(196+i*40,196+i*40,.1,'square')),(0,hiss(.06,3,2)))) for i in range(9)])),
 'stigmax':(lambda:trem(g(620,310,.45,'tri'),13), lambda:mix((0,trem(g(880,110,1.3,'tri'),9)),(0,trem(g(933,117,1.3,'sine',.8),11)))),
 'pyroclast':(lambda:mix((0,hiss(.35,14,1)*1.6),(0,g(130,60,.3,'saw'))), lambda:mix((0,hiss(1.4,20,.7)*1.8),(0,rise(40,160,1.0)),(.9,hiss(.6,8,2)*1.6))),
 'cryovant':(lambda:mix((0,bell(1760,.3)),(.07,bell(1319,.35))), lambda:mix(*[(i*.09,bell(2637-i*170,.5)) for i in range(9)],(0,hiss(1.2,2,1)*.35))),
 'voltarix':(lambda:mix((0,crack(.25,.4)),(0,g(1500,1500,.2,'square',.25))), lambda:mix((0,rise(200,2400,.7,'square')*.5),(.7,crack(.8,.6)*1.5),(.7,g(90,40,.7,'sine',1.4)))),
 'tremorax':(lambda:mix((0,g(70,35,.4,'sine',1.8)),(0,hiss(.3,24,1.5))), lambda:mix((0,trem(g(55,45,1.4,'saw',1.4),14,.6)),(.2,hiss(1.2,30,1)*1.8),(.9,g(120,28,.7,'sine',2)))),
 'toximor':(lambda:mix(*[(i*.06,g(160+i*50,380,.09,'sine')) for i in range(4)]), lambda:mix(*[(i*.08,g(90+(i*83)%300,200+(i*131)%500,.14,'sine')) for i in range(14)],(0,hiss(1.2,12,1)*.5))),
 'nebulord':(lambda:arp([988,740,622,494],.06,.3,'sine'), lambda:mix((0,arp([247,370,494,622,740,988,1245,1480],.11,.7,'sine')),(0,rise(60,240,1.2,'tri')*.8))),
 'omega':(lambda:mix((0,g(90,45,.45,'saw',1.4)),(0,g(96,48,.45,'square'))), lambda:mix((0,rise(40,400,1.1)),(0,rise(43,430,1.1,'square')*.6),(1.1,hiss(.9,10,1.5)*2),(1.1,g(100,25,.9,'sine',2.2)))),
}
for name,(a,u) in B.items(): save(f'b-{name}-atk',a(),.7); save(f'b-{name}-ult',u(),.85)

# --- dunia ---
W={
 'ally':arp([523,784,1047,1319,1568],.06,.3,'tri'),
 'transform':mix((0,rise(110,880,.6,'square')),(.4,arp([523,659,784,1047],.07,.4))),
 'item':arp([880,1175,1760],.05,.18,'sine'),
 'chest':mix((0,hiss(.12,6,2)),(.08,arp([659,831,988,1319],.07,.35,'tri'))),
 'puzzle-hit':bell(988,.3),
 'puzzle-no':mix((0,g(220,200,.18,'square')),(.16,g(165,150,.28,'square'))),
 'puzzle-ok':arp([659,784,988,1319],.09,.4,'tri'),
 'note-0':bell(523,.45),'note-1':bell(659,.45),'note-2':bell(784,.45),'note-3':bell(1047,.45),
 'climb':hiss(.07,5,2),
}
for n,x in W.items(): save(n,x,.7)

# --- musik ---
MODES=dict(maj=[0,2,4,5,7,9,11],min=[0,2,3,5,7,8,10],dor=[0,2,3,5,7,9,10],phr=[0,1,3,5,7,8,10],mix=[0,2,4,5,7,9,10],har=[0,2,3,5,7,8,11])
def song(name,key,mode,bpm,seed,prog_a,prog_b,lead='square',drive=1,arp_wave='square'):
    r=np.random.default_rng(seed); sc=MODES[mode]; beat=60/bpm; bar=beat*4
    plan=[('intro',prog_a[:4]),('a',prog_a+prog_a),('b',prog_b+prog_b),('a2',prog_a+prog_a)]
    bars=sum(len(p) for _,p in plan); n=int(round(SR*bar*bars)); out=np.zeros(n)
    def put(at,x,v):
        i=int(round(at*SR))%n; np.add.at(out,(np.arange(len(x))+i)%n,x*v)
    def note(deg): return key+12*(deg//7)+sc[deg%7]
    kick=tone(160,42,.15,'sine',.06); snare=mix((0,hiss(.14,2,2.5)),(0,tone(230,150,.1,'tri')*.5)); hat=hiss(.035,1,3); tom=tone(200,90,.16,'sine',.06)
    def motif():  # pola melodi: (langkah 1/8, nada relatif, panjang)
        out_,s,d=[],0,int(r.choice([0,2,4]))
        while s<8:
            ln=int(r.choice([1,1,2,2,3])); ln=min(ln,8-s)
            if r.random()>.14: out_.append((s,d,ln))
            d+=int(r.choice([-2,-1,-1,1,1,2,3])); d=max(-2,min(9,d)); s+=ln
        return out_
    themes={'a':[motif(),motif()],'b':[motif(),motif()]}; themes['a2']=themes['a']
    t0=0
    for sec,prog in plan:
        for b,root in enumerate(prog):
            last=b==len(prog)-1
            chord=[root,root+2,root+4]
            for d in chord: f=hz(note(d)); put(t0,tone(f,f,bar*.98,'saw' if sec=='b' else 'sine',.2),.045 if sec=='b' else .075)
            pat={'intro':[0,None,None,0,None,None,0,None],'a':[0,0,7,0,0,7,0,4],'b':[0,7,0,7,4,7,2,7],'a2':[0,0,7,0,0,7,0,4]}[sec]
            for e,p in enumerate(pat):
                if p is None: continue
                f=hz(note(root+p)-24); put(t0+e*beat/2,mix((0,tone(f,f,beat*.45,'tri',.04)),(0,tone(f,f,beat*.45,'square',.04,.5)*.18)),.5)
            if sec!='intro' or b>=2:
                steps=16 if drive>1 else 8
                for s in range(steps):
                    d=(chord+[root+7])[[0,1,2,3,2,1,2,3][s%8]]; f=hz(note(d)+12)
                    put(t0+s*bar/steps,tone(f,f,bar/steps*.8,arp_wave,.02,.125),.06 if sec!='b' else .085)
            if sec!='intro':
                for s,d,ln in themes[sec][b%2]:
                    f=hz(note(root+d)+12); x=tone(f,f,ln*beat/2*.92,lead,.09,.3); at=t0+s*beat/2
                    put(at,x,.17); put(at+beat*.75,x,.05)  # gema
                    if sec=='a2': f2=hz(note(root+d+2)+12); put(at,tone(f2,f2,ln*beat/2*.9,'tri',.08),.08)
            if sec!='intro' or b>=2:
                for q in range(4):
                    if drive>=1 or q%2==0: put(t0+q*beat,kick,.55 if q%2==0 else .3)
                    if q%2==1 and drive>=1: put(t0+q*beat,snare,.3)
                    for h in range(4 if drive>1 else 2): put(t0+q*beat+h*beat/(4 if drive>1 else 2),hat,.1 if h else .06)
                if drive>1 and b%2: put(t0+beat*2.5,kick,.4)
            if last:
                for i in range(6): put(t0+beat*2.5+i*beat/4,tom if i%2==0 else snare,.22+i*.03)
            t0+=bar
    out=out/np.max(np.abs(out))*.8
    raw=(out*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k',f'{OUT}/music-{name}.mp3'],input=raw,check=True)
    return round(n/SR,4)
L={}
def S_(n,*a,**k): L[n]=song(n,*a,**k)
S_('menu',60,'maj',96,1,[0,5,3,4],[3,4,2,5],'tri',0,'tri')
S_('ventilation',57,'dor',124,2,[0,3,0,4],[5,3,6,4])
S_('district',52,'mix',136,3,[0,6,3,0],[3,4,5,6])
S_('medical',50,'min',112,4,[0,5,6,4],[3,0,5,4],'tri',1,'tri')
S_('foundry',48,'phr',132,5,[0,1,0,6],[3,1,4,0],'saw')
S_('cryo',59,'maj',108,6,[0,2,3,4],[5,2,3,4],'sine',1,'sine')
S_('power',52,'min',148,7,[0,0,5,6],[3,5,2,6],'square',2)
S_('mine',45,'har',118,8,[0,3,0,4],[5,3,1,4],'tri')
S_('waste',47,'phr',126,9,[0,0,1,0],[5,6,1,0],'saw')
S_('orbital',55,'mix',120,10,[0,4,6,3],[1,3,4,6],'sine',1,'tri')
S_('core',45,'har',150,11,[0,5,3,4],[0,6,5,4],'saw',2)
S_('boss',45,'har',164,12,[0,0,5,4],[3,1,5,4],'square',2)
S_('final',48,'min',172,13,[0,5,6,4],[3,4,2,4],'saw',2)
S_('ending',60,'maj',84,14,[0,4,5,3],[3,4,2,5],'tri',0,'sine')
for f in os.listdir(OUT):
    if f.startswith('music-') and f.endswith('.wav'): os.remove(f'{OUT}/{f}')
print(L)
