const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=0;g.food=0;g.water=2;const b=g.free;b.minutes=1280;b.nextRain=2520;b.store.food=b.store.water=0;b.juneFoodReserve=2;b.porch=true
 const normal=ordinaryOutingPlan('water',false,'water'),mix=ordinaryOutingPlan('water',false,'mixed'),raw=JSON.stringify(g);if(normal.back!==1370||normal.item!=='water'||!validMixedSupply(mix)||mix.back!==1415||mix.switchAt!==1345||routeName(mix)!=='Orchard & Coldwater')throw Error('Actual trip quote wrong')
 juneRunQuote('water');tap('Choose supply objective');tap('Find one meal and one bottle');if(!ui.innerHTML.includes('135 game minutes')||!ui.innerHTML.includes('1 meal / 1 bottle')||JSON.stringify(g)!==raw)throw Error('Read-only mixed menu')
 const stale=row('Give one clean bottle');g.cool=1;stale();if(g.water!==2||b.trip)throw Error('Unsafe departure');g.cool=0
 juneRunQuote('water','mixed');tap('Give one clean bottle');if(g.water!==1||!validMixedSupply(b.trip)||b.lastRun!==1||b.minutes!==1280||b.store.food||b.store.water||b.juneFoodReserve!==2)throw Error('Actual departure cost/time')
 if(ordinaryOutingPlan('water',false,'mixed')||ordinaryOutingPlan('water',false,'water'))throw Error('Daily departure duplicated')
 advanceField(20);g.p=districts[1].slice(0,2);if(!meetJune())throw Error('First actual route site not available');g.p=districts[8].slice(0,2);if(meetJune())throw Error('Two sites simultaneously')
 advanceField(80);if(!meetJune())throw Error('Second actual route site not available');g.p=districts[1].slice(0,2);if(meetJune())throw Error('First route remains after switch')
 g.p=[-8,-8.4];save();menu();tap('Continue sandbox');const c=g.free;g.foes=[];if(!validMixedSupply(c.trip)||c.minutes!==1380||c.store.food||c.store.water)throw Error('Pending mixed trip saved wrong')
 advanceField(35);if(c.minutes!==1415||c.trip||c.store.food!==1||c.store.water!==1||c.juneFoodReserve!==1||!c.juneLastReturn.mixed||c.juneLastReturn.water!==1||c.juneLastReturn.n!==1||!porchOn(c,1415))throw Error('Exact finite mixed return or porch parity '+JSON.stringify(c.juneLastReturn))
 if(!dinerStatusHeadline(c,false).includes('+1 meal / +1 bottle'))throw Error('Actual receipt not shown')
 advanceField(30);if(c.store.food!==1||c.store.water!==1)throw Error('Duplicate return')
 c.lastRun=0;c.juneFoodReserve=0;g.water=1;const empty=ordinaryOutingPlan('water',false,'mixed');if(empty.n!==0||startOuting('water',false,'mixed')||g.water!==1||c.trip)throw Error('Exhausted food route spent ration')
 c.store.water=3;const auto=ordinaryOutingPlan('water',true,'mixed',c);if(auto?.kind==='mixed-supply')throw Error('Morning route changed')
 create(true);start(true);g.water=2;if(ordinaryOutingPlan('water',false,'mixed').kind==='mixed-supply')throw Error('Legacy route changed')
 console.log('Two Stops: actual finite balanced quote, cost and one trip/day, actual two visible phases, exact saved return without porch bonus or duplicate, exhausted and legacy/auto guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
