const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free
for(const day of [1,2,3])for(const condition of [0,1,3])for(const fence of [0,1,2])for(const guard of [0,1])for(const tidy of [0,1]){
 b.minutes=(day-1)*1440+1320;b.security={condition,fence:{condition:fence},guardDay:guard?day:0};b.len={guard:!!guard};b.hygiene={bin:true,refuse:tidy?0:1,cleanedDay:tidy?day:0}
 const old=JSON.stringify(b),p=securityNightProjection(b);if(JSON.stringify(b)!==old)throw Error('projection mutates')
 const original=Math.max(0,1+(rainfall(b.minutes)>.70?1:0)-(guardReady(b)?1:0)-tidyBonus(b,day)),absorb=original&&fence>0?1:0
 if(p.loss!==original-absorb||p.condition!==Math.max(0,condition-(original-absorb)))throw Error('formula parity')
 securityNight();if(b.security.condition!==p.condition||b.security.fence.condition!==p.fence)throw Error('prediction mismatch')
 const once=JSON.stringify(b.security);securityNight();if(JSON.stringify(b.security)!==once)throw Error('double night')
}
b.minutes=500;b.security={condition:2,fence:{condition:1},guardDay:1};b.len={guard:true};b.hygiene={bin:true,refuse:0,cleanedDay:1};const before=JSON.stringify(b);securityForecast();if(JSON.stringify(b)!==before||!ui.innerHTML.includes('22:00')||!ui.innerHTML.includes('Projected pressure'))throw Error('UI mutation or clock')
console.log('108 actual nightly pressure combinations: forecast exact legacy formula and no mutations or duplicate event; UI shows next 22:00.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
