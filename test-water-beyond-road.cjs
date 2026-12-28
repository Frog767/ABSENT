const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.hunger=5;g.thirst=80;g.food=g.water=0;const b=g.free;b.minutes=12000;b.nextRain=12600;b.filter=true;b.filterUsed=9;b.spring={day:7,taken:3}
 const q=countyOutingQuote(8,'careful',30),raw=JSON.stringify(g),s=countySpringReturnQuote(q,b)
 if(!s||s.available!==3||s.capacity!==3||s.cleaning||s.treatment!==15||s.minute!==q.end+15||s.after.thirst<=g.thirst||JSON.stringify(g)!==raw)throw Error('Actual spring bound '+JSON.stringify(s))
 b.spring={day:s.day,taken:2};if(countySpringReturnQuote(q,b).available!==1)throw Error('Same-day finite stock')
 b.filterUsed=12;b.nextRain=q.end+25;let t=countySpringReturnQuote(q,b);if(t.cleaning!==30||t.treatment!==45||!t.rainDue||t.minute!==q.end+45||Math.abs(t.after.thirst-s.after.thirst-30*thirstRate)>1e-8)throw Error('Clogged bound '+JSON.stringify(t))
 b.filter=false;t=countySpringReturnQuote(q,b);if(t.filter||t.after!==null||t.treatment!==null||!countySpringReturnMarkup(t).includes('cannot make the raw bottles drinkable'))throw Error('No filter quote')
 b.filter=true;countyOutingMenu(8,false,'careful',30);if(!ui.innerHTML.includes('Coldwater · Untreated spring')||!ui.innerHTML.includes('Before drinking'))throw Error('Actual route menu missing')
 if(countySpringReturnQuote(countyOutingQuote(2,'normal',30),b))throw Error('Other route changed')
 create(true);start(true);if(countySpringReturnQuote(q))throw Error('Legacy changed')
 console.log('Water Beyond the Road: actual daily raw stock, current filter, exact treatment/cleaning bound, conditional rain, no-filter and route parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
