const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=90;stream()
 b.security={condition:1,guardDay:1,door:{closed:false,wear:0}};b.len={guard:true,day:1,food:true,water:true,done:'Checked perimeter'};g.t=1.8
 for(let h=1200;h<1335;h+=.5){b.minutes=h;const snap=JSON.stringify(g),q=lenAtHome();if(!q?.onDuty||!clear(...q.p)||JSON.stringify(g)!==snap)throw Error('Actual open route '+h+' '+JSON.stringify(q));if(h>=1212&&h<=1323&&(q.p.join(',')!=='-9,-3.45'||q.animation!=='watch-lookout'||q.walk!==0))throw Error('Actual stationary watch missing '+h)}
 b.minutes=1260;const q=lenAtHome(),a=poseRig(false,null,0,q.p[0],q.angle,q.stride,null),z=poseRig(false,null,0,q.p[0],q.angle,q.stride,q.animation)
 if(JSON.stringify(a[2])===JSON.stringify(z[2])||JSON.stringify(a.slice(0,2))!==JSON.stringify(z.slice(0,2))||JSON.stringify(a.slice(3))!==JSON.stringify(z.slice(3)))throw Error('Lookout not isolated to skull')
 b.security.door.closed=true;for(let h=1200;h<1335;h+=.5){b.minutes=h;const t=lenAtHome();if(t.p[1]>=redPineDoorPoint[1]||!clear(...t.p))throw Error('Crossed latched door '+h)}
 b.minutes=1260;if(lenAtHome().p.join(',')!=='-8,-6.07'||lenAtHome().animation!=='watch-lookout')throw Error('Latched post missing')
 b.len.done='Repaired perimeter';if(!lenAtHome().onDuty)throw Error('Actual repaired watch ignored')
 for(const [key,val] of [['food',false],['water',false],['done','Scheduled rest'],['day',0]]){const old=b.len[key];b.len[key]=val;if(lenAtHome()?.onDuty)throw Error('Uncompleted shift shown '+key);b.len[key]=old}
 b.len.guard=false;if(!lenAtHome().onDuty)throw Error('Next assignment revoked completed present guard');b.len.guard=true
 b.security.guardDay=0;if(lenAtHome().onDuty)throw Error('Guard not recorded');b.security.guardDay=1
 b.minutes=1335;if(lenAtHome().onDuty)throw Error('Stayed at post after shift')
 b.minutes=500;if(!lenAtHome().onDuty)throw Error('Original morning duty removed')
 console.log('Last Light: exact current completed guard, actual open and latched route, isolated head scan, ordinary morning and no state change passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
