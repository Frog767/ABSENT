const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=15500;b.security={condition:0,door:{closed:true,wear:0}};b.len={work:true,day:11,food:true,water:true,missed:0};b.store.food=0;b.store.water=0;b.store.scrap=0
 const raw=JSON.stringify(g),q=lenWatchDutyQuote(b),base=securityNightProjection(b,q.night);if(q.at!==16320||q.night!==17160||q.watch!==0||q.food||q.water||q.rota||q.assignment!=='Garden'||q.without.loss!==base.loss||q.with.loss!==Math.max(0,q.without.loss-1)||q.with.repair!==q.with.loss+1||q.without.repair!==q.without.loss+1||JSON.stringify(g)!==raw)throw Error('Conditional next duty-night quote wrong '+JSON.stringify(q))
 b.store.food=1;b.store.water=1;b.len.restRota=true;b.len.workStreak=2;const t=lenWatchDutyQuote(b);if(!t.food||!t.water||!t.rota||!lenWatchDutyMarkup(t).includes('rest rota'))throw Error('Actual table/rota missed')
 b.len.restRota=false;b.len.workStreak=0;const before=JSON.stringify(g);dutyConversation();if(!ui.innerHTML.includes('Next breakfast and watch')||!ui.innerHTML.includes('Garden')||JSON.stringify(g)!==before)throw Error('Original duty menu or read-only quote wrong')
 b.security.fence={condition:1};const f=lenWatchDutyQuote(b);if(f.without.loss!==Math.max(0,f.without.pressure-1)||f.with.loss!==Math.max(0,f.with.pressure-1))throw Error('Actual fence absorption wrong')
 b.len.arrives=nextBreakfast()+50;if(lenWatchDutyQuote(b))throw Error('Pending resident incorrectly projected')
 create(true);start(true);if(lenWatchDutyQuote())throw Error('Legacy changed')
 console.log('Tomorrow’s Watch: actual next table, rest rota, conditional original guard and fence pressure/repair math, original duty menu, read-only and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
