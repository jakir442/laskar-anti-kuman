"""Membuat seluruh musik dan efek suara secara sintetis (orisinal). Butuh numpy."""
import numpy as np, wave, os
SR=22050
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','assets','audio')
os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(3)

def save(name,x,peak=.85):
    x=x/max(1e-6,np.max(np.abs(x)))*peak
    with wave.open(f'{OUT}/{name}.wav','wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())

def T(d): return np.arange(int(SR*d))/SR
def env(n,a=.005,r=.06):
    e=np.ones(n); na=min(n,int(SR*a)); nr=min(n,int(SR*r))
    if na: e[:na]=np.linspace(0,1,na)
    if nr: e[-nr:]*=np.linspace(1,0,nr)
    return e
def osc(f,d,kind='square',duty=.5):
    t=T(d); f=np.broadcast_to(f,t.shape); p=np.cumsum(f)/SR%1
    if kind=='square': return np.where(p<duty,1.,-1.)
    if kind=='saw': return 2*p-1
    if kind=='tri': return 1-4*np.abs(p-.5)
    return np.sin(2*np.pi*p)
def noise(d,low=1):
    x=rng.uniform(-1,1,len(T(d)))
    if low>1: x=np.convolve(x,np.ones(low)/low,'same')*np.sqrt(low)
    return x
def sweep(a,b,d): return np.geomspace(a,b,len(T(d)))
def tone(a,b,d,kind='square',r=.05,duty=.5): x=osc(sweep(a,b,d),d,kind,duty); return x*env(len(x),.003,r)
def hiss(d,low=1,power=2): x=noise(d,low); return x*np.linspace(1,0,len(x))**power
def mix(*parts):
    n=max(int(SR*at)+len(x) for at,x in parts); out=np.zeros(n)
    for at,x in parts: i=int(SR*at); out[i:i+len(x)]+=x
    return out
def arp(notes,step,d,kind='square'): return mix(*[(i*step,tone(f,f,d,kind,d*.6,.25)*.6) for i,f in enumerate(notes)])

S={
 'jump':tone(240,560,.14,'square',.05,.25)*.6,
 'land':mix((0,hiss(.09,8)),(0,tone(120,60,.09,'sine'))),
 'dash':mix((0,hiss(.22,3,1)*np.sin(np.linspace(0,np.pi,len(T(.22))))),(0,tone(500,180,.2,'saw')*.25)),
 'blaster':tone(1100,320,.11,'square',.04,.2)*.7,
 'slash':mix((0,hiss(.16,2,1.5)),(0,tone(1800,500,.12,'saw')*.35)),
 'hit':mix((0,tone(300,110,.08,'square')*.6),(0,hiss(.08,2))),
 'explode':mix((0,hiss(.45,9,2)),(0,tone(130,35,.45,'sine')*.9)),
 'hurt':mix((0,tone(420,140,.2,'saw')),(.05,tone(330,100,.2,'square')*.5)),
 'checkpoint':arp([523,659,784,1047],.09,.22,'tri'),
 'phase':mix((0,tone(80,320,.6,'saw')),(.3,hiss(.4,5)),(.3,tone(220,220,.4,'square')*.4)),
 'boss-down':mix(*[(i*.14,hiss(.3,7)+tone(160-i*14,40,.3,'sine')) for i in range(7)]),
 'weapon-get':arp([392,523,659,784,1047,1319],.08,.3),
 'unlock':arp([659,880,1175],.07,.2,'tri'),
 'select':tone(660,880,.07,'tri'),
 'warn':mix((0,tone(740,740,.08)*.5),(.12,tone(740,740,.08)*.5)),
 'ult-charge':tone(110,880,.65,'saw',.02)*np.linspace(.2,1,len(T(.65)))+tone(220,1760,.65,'sine')*.4,
 'ult-blast':mix((0,hiss(.9,6,1.6)*1.2),(0,tone(300,40,.9,'saw',.3)),(.05,arp([523,784,1047],.06,.4))),
 'jakir-charge':mix((0,tone(160,640,.55,'tri',.02)*np.linspace(.2,1,len(T(.55)))),(0,hiss(.55,2,.3)*.15)),
 'jakir-slash':mix((0,hiss(.14,1,2)),(0,tone(2600,700,.12,'saw')*.5),(.01,tone(1900,1900,.18,'sine',.15)*.4)),
 'jakir-impact':mix((0,hiss(1.0,10,2)*1.3),(0,tone(180,30,.9,'sine',.3)),(0,arp([294,440,587,880],.03,.5,'saw')*.5)),
 'w-aero':mix((0,hiss(.32,4,1)*np.sin(np.linspace(0,np.pi,len(T(.32))))),(0,tone(400,900,.3,'sine')*.4)),
 'w-pulse':mix((0,tone(200,200,.35,'sine')*np.sin(T(.35)*2*np.pi*18)),(0,tone(400,900,.35,'tri')*.4)),
 'w-shield':arp([330,415,494,659],.05,.35,'sine'),
 'w-inferno':mix((0,hiss(.35,7,1)),(0,tone(240,90,.35,'saw')*.5)),
 'w-cryo':mix((0,arp([1568,2093,1760,2637],.035,.2,'sine')),(0,hiss(.15,1,3)*.2)),
 'w-thunder':mix((0,noise(.3,2)*np.where(rng.random(len(T(.3)))<.55,1,.1)*np.linspace(1,0,len(T(.3)))),(0,tone(1400,200,.3,'square')*.3)),
 'w-titan':mix((0,tone(110,32,.5,'sine',.2)*1.4),(0,hiss(.35,14,2))),
 'w-toxic':mix((0,tone(180,180,.45,'tri')*(1+np.sin(T(.45)*2*np.pi*11))*.5),(0,hiss(.45,12,1)*.4)),
 'w-nebula':arp([988,1319,1760],.05,.22,'tri'),
 'w-omega':mix((0,tone(90,720,.5,'saw')),(.1,arp([523,659,784,1047],.08,.35))),
}
for n,x in S.items(): save(n,x,.7)

# --- musik: perulangan mulus, ekor nada dibungkus ke awal ---
def hz(m): return 440*2**((m-69)/12)
def music(name,bpm,chords,pattern,lead,drive,lead_kind='square'):
    beat=60/bpm; bar=beat*4; n=int(round(SR*bar*len(chords))); out=np.zeros(n)
    def put(at,x,g):
        i=int(round(at*SR))%n; idx=(np.arange(len(x))+i)%n; np.add.at(out,idx,x*g)
    kick=tone(150,42,.14,'sine',.06); snare=mix((0,hiss(.13,2,2.5)),(0,tone(220,160,.1,'tri')*.4)); hat=hiss(.035,1,3)
    for b,(root,kind) in enumerate(chords):
        t0=b*bar; third=3 if kind=='m' else 4
        scale=[0,third,7,12,12+third,19]
        for e in range(8):
            f=hz(root-24+(12 if e%2 and drive>1 else 0))
            put(t0+e*beat/2,tone(f,f,beat*.45,'tri',.04),.55)
        for i in scale[:3]:
            f=hz(root+i); put(t0,tone(f,f,bar*.98,'sine',.15),.07)
        for s,p in enumerate(pattern):
            if p is None: continue
            f=hz(root+scale[p%6]); put(t0+s*bar/len(pattern),tone(f,f,bar/len(pattern)*.9,'square',.03,.125),.11)
        melody=lead[b%len(lead)]
        for s,p in enumerate(melody):
            if p is None: continue
            f=hz(root+12+scale[p%6]); put(t0+s*bar/len(melody),tone(f,f,bar/len(melody)*1.4,lead_kind,.12,.3),.15)
        for q in range(4):
            if drive>=1 or q%2==0: put(t0+q*beat,kick,.6 if q%2==0 else .35)
            if drive>=1 and q%2==1: put(t0+q*beat,snare,.3)
            for h in range(2 if drive<2 else 4): put(t0+q*beat+h*beat/(2 if drive<2 else 4),hat,.09)
    save(name,out,.75)

m=lambda r:(r,'m'); M=lambda r:(r,'M')
music('music-menu',92,[M(60),m(57),M(53),M(55)]*2,[0,None,2,None,1,None,3,None],[[3,None,None,4,None,2,None,None],[None,2,None,1,None,None,0,None]],0,'tri')
music('music-explore-a',126,[m(57),M(53),M(60),M(55),m(57),M(53),m(50),M(52)],[0,2,3,2,1,2,4,2],[[0,None,2,3,None,2,None,1],[3,None,None,4,3,None,2,None]],1)
music('music-explore-b',134,[m(52),M(48),M(55),M(50)]*2,[0,3,1,3,2,3,4,3],[[3,3,None,2,None,4,None,3],[5,None,4,None,3,None,1,None]],1)
music('music-explore-c',118,[m(50),m(55),M(58),M(57)]*2,[2,None,0,3,None,1,4,None],[[0,None,None,3,None,None,4,None],[5,None,3,None,2,None,None,None]],1,'tri')
music('music-boss',156,[m(45),m(45),M(41),M(43),m(45),m(45),m(50),M(52)],[0,3,0,4,0,3,5,3],[[3,None,3,4,None,3,2,None],[5,4,None,3,None,2,1,None]],2)
music('music-final',168,[m(48),M(44),M(46),M(43),m(48),m(53),M(44),M(43)],[0,3,4,5,0,4,3,5],[[3,4,5,None,5,4,3,None],[5,None,5,4,None,3,4,5]],2,'saw')
print('audio',len(os.listdir(OUT)))
