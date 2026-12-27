const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,h=firHomes[0],other=firHomes[1],s=firState(h);g.foes=[];g.grace=80;g.p=[-23.25,h.z-1.3];s.door=s.window=false;b.safehouse=0;g.hunger=g.thirst=0;b.coldStrain=50;b.wetness=60;s.stove={until:b.minutes+30};firState(other).stove={until:b.minutes+90}
 const close=(x,y)=>Math.abs(x-y)<1e-7
 if(shelterHeatMinutes()!==30||!timePreview(60,true).includes('Cold strain 31%'))throw Error('Actual local heat quote incorrect')
 const expected=thermalAfter(50,60,b.minutes,b.minutes+60,true,false,false,true,.45,s.stove.until)
 if(!close(expected,30.8))throw Error('Exact heat expiry split wrong')
 advanceField(60,1,true);if(!close(b.coldStrain,30.8)||shelterHeatMinutes()!==0||!close(b.wetness,33))throw Error('Actual cold or clothing recovery incorrect')
 g.p=[-23.25,other.z+1.3];const state=firState(other);state.door=true;state.window=false;const before=b.coldStrain
 if(shelterHeatMinutes())throw Error('Open shelter received heat benefit')
 advanceField(10,1,true);if(!close(b.coldStrain,before-2.8))throw Error('Normal recovery after open door wrong')
 state.door=false;if(shelterHeatMinutes()!==20)throw Error('Other actual house heat not independent')
 b.safehouse=0;advanceField(10,1,true);if(!close(b.coldStrain,before-2.8-3.6))throw Error('Actual independent local heat failed')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(!close(g.free.coldStrain,before-6.4)||shelterHeatMinutes()!==10)throw Error('Saved recovery/heat failed')
 create(true);start(true);if(shelterHeatMinutes())throw Error('Legacy heat leaked')
 console.log('Warm Shelter: actual local sealed finite heat, exact expiry split, no clothing change, open door/other address and saved state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
