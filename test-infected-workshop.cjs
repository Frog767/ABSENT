const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const proof=JSON.parse(fs.readFileSync('tools/toolchain/infected-extraction-proof.json','utf8'))
if(!proof.retainedOriginalAst||!proof.extractedExactAst||proof.moved.length!==20||!proof.moved.some(x=>x.name==='infected')||!proof.moved.some(x=>x.name==='persistentSpawn'))throw Error('Extraction evidence missing')
const test=String.raw`{
 if(ABSENT_INFECTED_BUILD!==ABSENT_BUILD_ID||typeof infected!=='function'||typeof persistentSpawn!=='function')throw Error('Actual infected chunk not bound')
 create(true,true);start(true,true);g.foes=[];g.grace=90;const f={id:0,p:[-12,-7.1],home:[-12,-7.1],angle:0,hp:2,wait:0,alert:0,seen:null,react:0,wind:0,charge:0,recoil:0};g.foes=[f];g.p=[-8,-7.1];g.quiet=false;g.run=false;g.stam=100;g.noise=0;g.lure=null;walking=true
 const fresh=(p=[-12,-7.1])=>Object.assign(f,{p:p.slice(),home:p.slice(),angle:0,wait:0,alert:0,seen:null,search:null,searchSecond:null,react:0,wind:0,charge:0,recoil:0,checking:false,approxFootstep:false,sound:null,way:null})
 if(sight(f.p,g.p)||dist(f.p,g.p)!==4)throw Error('Actual wall incorrectly classified')
 const quiet=countyMuffledFootstep(f,movementHearingRange(f),4,false,true)
 if(quiet.heard||Math.abs(quiet.radius-2.79)>1e-9)throw Error('Wall attenuation missing')
 infected(f,.025);if(f.alert||f.visiblePlayer)throw Error('Quiet wall crossing gave position')
 fresh();g.run=true;const audible=countyMuffledFootstep(f,movementHearingRange(f),4,false,true);if(!audible.heard||dist(audible.estimate,g.p)<.1||!clear(...audible.estimate))throw Error('Coarse sound wrong')
 infected(f,.025);if(!f.checking||!f.approxFootstep||f.visiblePlayer||dist(f.seen,g.p)<.1)throw Error('Muffled step leaked hidden exact position')
 const last=f.seen.slice();g.p=[-7.95,-7.05];infected(f,.025);if(dist(last,f.seen)>1e-9)throw Error('Hidden movement inside coarse cell updated precise target')
 fresh([0,4]);g.p=[0,0];g.run=false;infected(f,.025);if(!f.visiblePlayer||dist(f.seen,g.p)>1e-9||f.approxFootstep)throw Error('Visual contact changed')
 fresh([0,0]);g.p=[28,28];walking=false;f.sound=[1,0];infected(f,.025);if(!f.checking||dist(f.seen,[1,0])>1e-9)throw Error('Discrete sound exact observation changed')
 fresh([0,0]);f.alert=5.5;f.seen=[0,0];infected(f,.025);const first=f.search?.slice(),second=f.searchSecond?.slice()
 if(!first||!second||dist(first,second)<.6||dist(first,[0,0])>2.31||dist(second,[0,0])>2.31)throw Error('Second valid observation probe absent')
 let visited=false;for(let i=0;i<180;i++){g.t+=.025;infected(f,.025);if(f.search&&dist(f.search,second)<.001){visited=true;break}}
 if(!visited||f.visiblePlayer||f.searchSecond)throw Error('Second observed probe never followed')
 create(true);start(true);g.p=[-8,-7.1];if(countyMuffledFootstep({p:[-12,-7.1]},4.5,4,false,true)!==null)throw Error('Legacy altered')
 console.log('Infected Workshop: exact extraction and loaded AI chunk, actual wall muffling, coarse observed sound, clear sight/discrete sound, real second observed probe movement and legacy preserved.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
