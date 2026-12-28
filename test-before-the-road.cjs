const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.p=[-8,-7];g.hp=2;g.kits=0;g.food=2;g.water=2;g.scrap=4;b.stock[1]={kits:2};b.kit.items.testHammer={type:'hammer',place:'pack',left:7};b.kit.slots.Main='testHammer';const q=fieldDepartureFacts(),before=JSON.stringify(g)
 if(q.health!==2||q.dressings!==0||q.held?.left!==7||q.load!==loadUnits()||q.capacity!==kitCapacity()||q.excess!==Math.max(0,q.load-q.capacity)||!fieldDepartureHint(q).includes('actual injury'))throw Error('Wrong actual departure quote '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('Health 2/3 · Dressings 0')||JSON.stringify(g)!==before)throw Error('Local kit review changed game')
 countyOutingMenu(2,false,'normal');if(!ui.innerHTML.includes('Current condition and kit')||!ui.innerHTML.includes('Claw hammer')||JSON.stringify(g)!==before||JSON.stringify(countyOutingQuote(2).departure)!==JSON.stringify(q))throw Error('Missing exact outing kit')
 const stale=action('Review known dressings');g.kits=1;stale();if(mode!=='pack'||ui.innerHTML.includes('Review known dressings')||!ui.innerHTML.includes('Current condition and kit'))throw Error('Stale ledger access')
 g.kits=0;countyOutingMenu(2,false,'normal');action('Review known dressings')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.toLowerCase().includes('clinic'))throw Error('Actual known dressings unavailable')
 g.hp=3;const healthy=fieldDepartureFacts();if(!fieldDepartureHint(healthy).includes('No dressing carried'))throw Error('Missing no-dressing advisory')
 create(true);start(true);if(fieldDepartureFacts())throw Error('Legacy kit changed')
 console.log('Before the Road: exact actual health, dressings, held tool and load, local and county read-only review, live known ledger guard and legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
