const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;let heavy=-1,dry=-1;for(let i=0;i<2880;i+=5){if(rainMaskAt(i)>.95&&heavy<0)heavy=i;if(rainMaskAt(i)===0&&dry<0)dry=i}
 if(heavy<0||dry<0)throw Error('Weather samples missing')
 g.p=[0,0];g.quiet=false;g.run=false;g.stam=100;g.noise=0;g.lure=null;walking=true;g.grace=80
 const f=g.foes[0];g.foes=[f];const fresh=()=>Object.assign(f,{p:[0,4],home:[0,4],angle:Math.PI,hp:2,wait:0,alert:0,seen:null,checking:false,wind:0,charge:0,react:0,sound:null,way:null,recoil:0})
 fresh();if(movementHearingRange(f,heavy)>=3.2||movementHearingRange(f,dry)!==4.5)throw Error('Exact rain radius wrong')
 b.minutes=heavy;infected(f,.025);if(f.alert||f.visiblePlayer)throw Error('Heavy rain failed masking outdoor movement')
 fresh();b.minutes=dry;infected(f,.025);if(!f.alert||f.visiblePlayer)throw Error('Dry movement detection changed')
 fresh();f.angle=0;b.minutes=heavy;infected(f,.025);if(!f.visiblePlayer)throw Error('Rain masked direct sight')
 g.p=[-8,-8];f.p=[-8,-6];if(movementHearingRange(f,heavy)!==4.5)throw Error('Indoor movement altered')
 g.p=[0,0];f.p=[0,4];g.quiet=true;if(movementHearingRange(f,heavy)!==1.25)throw Error('Close detection erased')
 g.quiet=false;g.run=true;if(movementHearingRange(f,heavy)>=11||movementHearingRange(f,dry)!==15)throw Error('Running hearing wrong')
 b.minutes=heavy;nutritionMenu();if(!ui.innerHTML.includes('Heavy rain can mask'))throw Error('Weather hint missing')
 create(true);start(true);g.free.minutes=heavy;g.p=[0,0];g.quiet=false;g.run=false;if(movementHearingRange({p:[0,4]},heavy)!==4.5)throw Error('Legacy mask leaked')
 console.log('Rain Cover: physical infected hearing affected only by heavy outdoor rain, dry/covered/direct sight and immediate close detection unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
