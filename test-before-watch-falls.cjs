const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=9258;b.nextRain=9720;b.security={condition:1,door:{closed:true,wear:0},lastNight:6};b.store.scrap=0;g.scrap=0;b.kit.items.leadHammer={type:'workHammer',place:'pack',left:16};recalcKit()
 const h=firHomes[0],s=firState(h);s.visited=true;s.stock??={};s.stock[1]={food:0};const h2=firHomes[1],s2=firState(h2);s2.visited=true;s2.stock??={};s2.stock[1]={scrap:0}
 const original=JSON.stringify(g),safe=fieldBaseSafetyFacts(b),q=fieldWatchRepairLeadFacts(b);if(q.full!==2||q.missing!==2||q.fittings.length!==2||q.minimum!==Math.max(0,safe.loss+1-safe.watch)||q.remaining!==1||JSON.stringify(g)!==original)throw Error('Current vs full repair quote '+JSON.stringify(q))
 fieldBaseSafetyMenu();if(!ui.innerHTML.includes('Known loose fittings')||!ui.innerHTML.includes('1 scrap · 20 min')||!row('Mark repair fittings at '+h.name))throw Error('Actual recorded fitting lead missing')
 const stale=row('Mark repair fittings at '+h.name);s.fittingsSalvaged=true;stale();if(row('Mark repair fittings at '+h.name)||g.free.localWalk)throw Error('Spent stale fitting was marked')
 s.fittingsSalvaged=false;fieldBaseSafetyMenu();const unsafe=row('Mark repair fittings at '+h.name);g.cool=1;unsafe();if(g.free.localWalk||row('Mark repair fittings at '+h.name))throw Error('Unsafe route accepted')
 g.cool=0;g.p=districts[1].slice(0,2);g.foes=[];cx=g.p[0];cz=g.p[1];stream();fieldBaseSafetyMenu();if(row('Mark repair fittings at '+h.name)||!ui.innerHTML.includes('Known loose fittings'))throw Error('Remote mark allowed or record absent')
 g.p=[-8,-8.4];g.foes=[];cx=g.p[0];cz=g.p[1];stream();fieldBaseSafetyMenu();tap('Mark repair fittings at '+h.name);if(g.free.localWalk!=='house-'+h.id||g.scrap||s.fittingsSalvaged)throw Error('Original route or stock wrong')
 g.scrap=1;fieldBaseSafetyMenu();tap('Open local perimeter watch');const m=b.minutes;tap('Work hammer perimeter repair');if(b.security.condition!==2||g.scrap!==0||b.minutes!==m+5||b.kit.items.leadHammer.left!==15)throw Error('Actual watch repair changed')
 create(true);start(true);g.free.security={condition:1};if(fieldWatchRepairLeadFacts())throw Error('Legacy altered')
 console.log('Before the Watch Falls: exact conditional minimum vs full repair, known finite leads, stale/unsafe/remote guards, original local mark and watch repair passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
