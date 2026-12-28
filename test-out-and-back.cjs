const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.p=[-8,-7];g.food=2;g.water=2;g.hunger=40;g.thirst=50;g.stam=100;b.fatigue=15
 const near=(a,c)=>{if(Math.abs(a-c)>1e-7)throw Error('Expected '+a+' = '+c)}
 const snapshot=()=>JSON.stringify(g)
 const initial=snapshot(),q=countyOutingQuote(7,'careful',0),later=countyOutingQuote(7,'careful',120)
 if(q.out!==countyWalkPlan(7,'careful').minutes||q.back!==Math.ceil(dist(districts[7],districts[0])/90)||q.minutes!==q.out+q.back||later.minutes-q.minutes!==120||snapshot()!==initial)throw Error('Incorrect route budget/read-only')
 near(later.final.hunger,Math.min(100,q.final.hunger+120*hungerRate));near(later.final.thirst,Math.min(100,q.final.thirst+120*thirstRate));near(later.final.fatigue,Math.min(100,q.final.fatigue+120*100/1440))
 if(countyOutingQuote(0)||countyOutingQuote(2,'normal',999)||countyOutingQuote(99))throw Error('Invalid outing accepted')
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label+' in '+ui.innerHTML);actions[e[1]]()}
 countyWalkMenu(7,false,'careful');choose('Review out-and-back budget');choose('No stop');if(snapshot()!==initial||!ui.innerHTML.includes('Out and back'))throw Error('View mutated game')
 choose('Back to route');choose('Travel now');near(g.hunger,q.outbound.hunger);near(g.thirst,q.outbound.thirst)
 g.foes=[];g.grace=80;countyWalkMenu(0,false,'normal');choose('Travel now');near(g.hunger,q.final.hunger);near(g.thirst,q.final.thirst);near(b.fatigue,q.final.fatigue);near(b.minutes,q.end)
 if(g.food!==2||g.water!==2||here().site!==0)throw Error('Outing altered ownership or destination')
 b.cellarSession={};if(countyOutingQuote(1))throw Error('Cellar route budget allowed');delete b.cellarSession
 create(true,false);start(true,false);if(countyOutingQuote(1))throw Error('Legacy route budget allowed')
 console.log('Leave a Way Back: exact real careful outbound + normal return, stop costs, no mutation or stock changes, cellar/legacy excluded passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
