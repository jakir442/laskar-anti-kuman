"""Suara tambahan: tembak ditahan, dash per armor, gaya pedang, kematian."""
src=open(__file__.replace('make_audio2','make_audio')).read()
exec(src.split('\nS={')[0])
def wob(x,rate,depth=.6): return x*(1-depth+depth*np.abs(np.sin(T(len(x)/SR)[:len(x)]*np.pi*rate)))
def glide(a,b,d,kind='square',g=1): return tone(a,b,d,kind,.03)*g
S={
 # tembak ditahan: tiap armor punya rentetan sendiri
 'h-blaster':mix((0,glide(760,420,.07)),(.045,glide(900,500,.06,g=.6))),
 'h-aero':wob(hiss(.2,5,.6),34)+glide(520,760,.2,'sine',.3),
 'h-pulse':mix((0,wob(glide(150,150,.18,'saw'),45)),(0,glide(600,300,.18,'sine',.5))),
 'h-shield':arp([523,784],.06,.18,'sine'),
 'h-inferno':mix((0,hiss(.2,12,1)*1.4),(0,glide(130,70,.2,'saw',.7))),
 'h-cryo':mix((0,arp([2637,3136],.03,.09,'tri')),(0,hiss(.08,1,3)*.4)),
 'h-thunder':noise(.13,1)*np.linspace(1,0,len(T(.13)))*np.where(rng.random(len(T(.13)))<.4,1,.05),
 'h-titan':mix((0,glide(90,38,.3,'sine',1.6)),(0,glide(200,60,.14,'square',.5)),(0,hiss(.1,6,2))),
 'h-toxic':wob(glide(240,130,.22,'tri'),22,.9)+hiss(.22,9,1)*.3,
 'h-nebula':arp([1319,1760,2349],.028,.1,'sine'),
 'h-omega':mix((0,glide(980,180,.16,'saw',.8)),(0,glide(74,74,.16,'square',.6))),
 # dash tiap armor
 'd-blaster':mix((0,hiss(.2,3,1)),(0,glide(500,180,.18,'saw',.3))),
 'd-aero':hiss(.4,7,1)*np.sin(np.linspace(0,np.pi,len(T(.4))))+glide(300,900,.4,'sine',.25),
 'd-pulse':mix(*[(i*.06,glide(320+i*120,200,.1,'sine')) for i in range(4)]),
 'd-shield':mix((0,arp([392,587,784],.02,.3,'tri')),(0,hiss(.12,2,3)*.5)),
 'd-inferno':mix((0,hiss(.4,8,1)*1.3),(0,glide(90,300,.3,'saw',.5))),
 'd-cryo':mix((0,hiss(.3,1,2)*.5),(0,arp([3136,2637,2093,1760],.04,.16,'sine'))),
 'd-thunder':mix((0,glide(2400,90,.16,'square',.8)),(.03,noise(.18,1)*np.linspace(1,0,len(T(.18))))),
 'd-titan':mix((0,glide(70,45,.35,'sine',1.6)),(.08,hiss(.3,16,2)*1.4),(.16,glide(120,40,.2,'sine'))),
 'd-toxic':mix(*[(i*.05,glide(180+i*70,420+i*90,.07,'sine')) for i in range(5)]),
 'd-nebula':mix((0,arp([659,988,1319,1976],.045,.25,'sine')),(0,hiss(.3,4,1)*.25)),
 'd-omega':mix((0,glide(110,880,.3,'saw',.7)),(.05,arp([523,698,932],.04,.2)),(0,hiss(.3,5,1)*.5)),
 # gaya pedang
 's-up':mix((0,hiss(.18,2,1.2)),(0,glide(500,1700,.14,'saw',.35))),
 's-thrust':mix((0,hiss(.1,1,2)),(.02,glide(2200,2200,.16,'sine',.45)),(0,glide(300,900,.09,'square',.3))),
 's-spin':mix((0,wob(hiss(.42,3,.7),9,.8)),(0,glide(900,300,.4,'saw',.3)),(.22,glide(1500,500,.16,'saw',.35))),
 'death':mix((0,hiss(.9,10,1.8)*1.4),(0,glide(600,40,.8,'saw',.8)),(.05,arp([784,622,523,392,311],.11,.35,'tri'))),
}
for n,x in S.items(): save(n,x,.7)
print(len(S))
