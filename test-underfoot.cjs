const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.grace=90;g.p=[20,20];g.quiet=false;g.run=false;walking=true;g.noise=0;g.lure=null;g.stam=100
 let wet=-1,dry=-1;for(let t=0;t<10080;t+=5){const m=groundMoisture(t);if(m>.65&&rainMaskAt(t)===0&&wet<0)wet=t;if(m<.2&&rainMaskAt(t)===0&&dry<0)dry=t}
 if(wet<0||dry<0)throw Error('No natural terrain weather slots')
 const b=g.free,make=()=>({id:0,p:[20,24.3],home:[20,24.3],hp:2,wait:0,angle:Math.PI,alert:0,react:0,wind:0,charge:0,recoil:0}),f=make();g.foes=[f]
 b.minutes=dry;const rDry=movementHearingRange(f);infected(f,.025);if(rDry>=4.3||f.alert||f.visiblePlayer||!fieldSurfaceSoundHint().includes('quieter'))throw Error('Dry ground actual hearing wrong')
 b.minutes=wet;Object.assign(f,make());const rWet=movementHearingRange(f);infected(f,.025);if(rWet<=4.5||!f.alert||f.visiblePlayer||!fieldSurfaceSoundHint().includes('louder'))throw Error('Wet ground actual hearing wrong')
 const actualSoft=softGroundFooting();g.p=[3.85,20];const verge=countyNaturalGround();g.p=[0,20];if(movementHearingRange({p:[0,24.3]})!==4.5||countyNaturalGround()!==0||verge<=0||verge>=1||actualSoft<=0)throw Error('Road or verge changed')
 g.p=[-8,-7.1];if(movementHearingRange({p:[-12,-7.1]})!==4.5||countyMovementSurfaceFactor()!==1)throw Error('Covered floor hearing changed')
 g.p=[20,20];b.minutes=dry;g.quiet=true;if(movementHearingRange(f)!==1.25)throw Error('Close detection floor lost')
 create(true);start(true);g.p=[20,20];g.quiet=false;g.run=false;if(movementHearingRange({p:[20,24.3]},wet)!==4.5)throw Error('Legacy terrain leaked')
 console.log('Underfoot: actual dry/wet hearing',rDry,rWet,'real detection, gradual verge, road/covered/close and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
