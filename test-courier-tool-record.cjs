const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-6];g.foes=[];g.grace=90;g.hunger=g.thirst=10;const b=g.free;b.minutes=900;b.helped=true;b.lastRun=-1;b.store.water=2;b.store.food=1;delete b.stock[0];b.stock[2]={parts:0,scrap:0};for(const id of kitIds('t2'))b.kit.items[id].place='pack';const id='bar';b.kit.items[id].place='pack';b.kit.items[id].left=5;recalcKit()
 if(courierToolFacts(b)||supplyLedgerRows(b).some(q=>q.id==='courier:loan'||q.id==='courier:return'))throw Error('Idle nonexistent loan shown')
 townFittingCourierQuote(id);tap('Send June · spare bottle');const t=b.trip,q=courierToolFacts(b),ledger=supplyLedgerRows(b),loan=ledger.find(r=>r.id==='courier:loan')
 if(q.state!=='away'||q.id!==id||q.left!==5||q.before!==5||q.at!==t.back||!loan||loan.p||loan.items.length!==1||loan.items[0].id!==id||ledger.some(r=>r.id!=='courier:loan'&&r.items.some(i=>i.id===id)))throw Error('Actual in-flight tool ownership/ledger')
 const before=JSON.stringify(g);fieldPack();tap('Courier tool · Crowbar · On loan');if(!ui.innerHTML.includes('This exact tool is absent')||row('Open local pantry')||JSON.stringify(g)!==before)throw Error('Loan review changed state or enabled remote action')
 tap('Collection notebook');tap('Back to courier tool');tap('Back to pack');if(JSON.stringify(g)!==before)throw Error('Read-only notebook navigation altered state')
 advanceField(t.back-b.minutes);const returned=courierToolFacts(b),rows=supplyLedgerRows(b);if(returned.state!=='returned'||returned.left!==4||returned.id!==id||rows.some(r=>r.id==='courier:loan')||!rows.some(r=>r.id==='courier:return'&&r.items.length===1&&r.items[0].id===id)||rows.some(r=>r.id==='town:0'))throw Error('Actual returned tool or unknown pantry stock leaked')
 g.p=[15,15];courierToolReview();if(row('Open local pantry')||!ui.innerHTML.includes('No remote gear transfer'))throw Error('Remote retrieval enabled')
 g.p=[-8,-6];courierToolReview();tap('Open local pantry');const known=supplyLedgerRows(b);if(known.some(r=>r.id==='courier:return')||known.filter(r=>r.items.some(i=>i.id===id)).length!==1||!known.some(r=>r.id==='town:0'&&r.items.some(i=>i.id===id)))throw Error('Inspected pantry duplicated returned tool')
 tap('Take crowbar');if(courierToolFacts(b)||b.kit.items[id].place!=='pack'||b.kit.items[id].left!==4||supplyLedgerRows(b).some(r=>r.items.some(i=>i.id===id)))throw Error('Retrieved actual tool still shown as away or stored')
 fieldPack();if(row('Courier tool ·'))throw Error('Retired courier row not removed')
 create(true);start(true);if(courierToolFacts(g.free))throw Error('Legacy tool status leaked')
 console.log('Courier Tool Record: actual unique in-flight and returned item, unknown pantry preserved, read-only pack/notebook, local physical retrieval, no remote or duplicate gear, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
