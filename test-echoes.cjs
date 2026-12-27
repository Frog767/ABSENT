const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.grace=90;g.p=[-8,-6.1];g.quiet=false;g.noise=0;g.lure=null;walking=false
 const make=(id,p,angle=0)=>({id,p:p.slice(),home:p.slice(),angle,hp:2,wait:0,alert:0,seen:null,react:0,wind:0,charge:0,recoil:0})
 const f=make(0,[-8,-7.1],Math.PI),a=make(1,[-9,-7.1]),b=make(2,[-12,-7.1]),c=make(3,[-14,-7.1]);g.foes=[f,a,b,c]
 if(!sight(f.p,g.p)||!sight(f.p,a.p)||sight(f.p,b.p)||sight(f.p,c.p))throw Error('Fixture does not distinguish wall')
 infected(f,.025)
 if(!f.visiblePlayer||a.alert!==3.6||!a.checking||dist(a.seen,f.p)>.001||dist(a.seen,g.p)<.1)throw Error('Open group call not actual caller')
 if(b.alert!==2.9||!b.checking||dist(b.seen,f.p)<.1||dist(b.seen,g.p)<.1||!clear(...b.seen)||c.alert!==0)throw Error('Muffled group call reaches wrong place')
 const old=b.seen.slice(),alert=b.alert;c.p=[-11,-7.1];infected(f,.025)
 if(c.alert||b.alert!==alert||dist(old,b.seen)>.001)throw Error('Prior pursuit improperly retriggered call')
 a.p=[-8,-5.6];a.angle=0;infected(a,.025);if(!a.visiblePlayer||a.checking||dist(a.seen,g.p)>.001)throw Error('Direct sight did not replace group cue')
 const legacy=make(1,[-14,-7.1]);create(true);start(true);if(!countyGroupCall(f,legacy)||legacy.alert!==3.6||legacy.checking||dist(legacy.seen,f.p)>.001)throw Error('Legacy group changed')
 console.log('Echoes: actual first sight, clear caller, muffled caller, distant wall rejection, no retrigger, direct replacement, legacy parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
