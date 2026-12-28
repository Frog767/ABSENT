const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const setup=()=>{create(true,true);start(true,true);g.p=[-8,-6];g.foes=[];g.grace=90;g.parts=0;const b=g.free;b.minutes=600;b.helped=true;b.lastRun=-1;b.store.food=2;b.store.water=2;b.store.parts=0;b.len={day:1,food:true,water:true,missed:0};b.dee={day:1,food:true,water:true,missed:0};b.workReserves={water:1};b.stock={2:{parts:2}};b.countyInteriors={3:{0:{parts:2}}};const site=Object.keys(wreckDefs).map(Number)[0];b.wreckTrunks={[site]:{stock:{parts:2},fuel:true}};return {b,site}}
 const row=label=>{const v=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return v&&actions[v[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 let {b,site}=setup();const f=collectionPaymentFacts(b,'food'),w=collectionPaymentFacts(b,'water')
 if(!f.spare||!f.protected||f.shortBefore!==0||f.shortAfter!==1||!w.protected||w.shortBefore!==1||w.shortAfter!==2)throw Error('Actual table/work reserve quote not exact '+JSON.stringify({f,w}))
 townCourierQuote(2,'parts');if(!row('Send June · reserved meal')||!row('Send June · reserved bottle')||!ui.innerHTML.includes('Projected breakfast and work reserve shortage 0 → 1'))throw Error('Protected payment not plainly reviewed')
 const stale=row('Send June · reserved meal');delete b.dee;stale();if(b.trip||b.store.food!==2||!row('Send June · spare meal'))throw Error('Changed resident accepted stale quote')
 b.store.food=1;townCourierQuote(2,'parts');if(row('Send June · spare meal')||row('Send June · reserved meal')||!ui.innerHTML.includes('Last stays home'))throw Error('Last ration lost')
 for(const source of ['town','fixture','wreck']){
  ({b,site}=setup())
  const open=()=>source==='town'?townCourierQuote(2,'parts'):source==='fixture'?countyCourierQuote(3,0,'parts'):wreckCourierQuote(site,'parts')
  open();const before=JSON.stringify(g);if(!row('Send June · reserved meal')||JSON.stringify(g)!==before)throw Error('Actual '+source+' review altered state')
  tap('Send June · reserved meal');const t=b.trip,stock=source==='town'?b.stock[2]:source==='fixture'?b.countyInteriors[3][0]:b.wreckTrunks[site].stock
  if(!t?.protectedCost||t.cost!=='food'||b.store.food!==1||b.store.parts||stock.parts!==2||g.parts!==0)throw Error('Actual reviewed payment incorrect '+source)
  advanceField(t.pickup-b.minutes);if(t.n!==2||stock.parts||b.store.parts)throw Error('Actual original pickup changed')
  advanceField(t.back-b.minutes);const note=collectionRecords(b).at(-1);if(note.source!==source||note.protectedCost!==true||note.cost!=='food'||note.delivered!==2||b.store.parts!==2)throw Error('Exact protected payment record incorrect '+source)
  collectionNotebook();if(!ui.innerHTML.includes('Spent one reviewed reserved tinned meal'))throw Error('Notebook did not distinguish reserve')
  save();menu();tap('Continue sandbox');if(collectionRecords(g.free).at(-1).protectedCost!==true||g.free.store.parts!==2)throw Error('Saved reserve note')
 }
 ({b,site}=setup());delete b.len;delete b.dee;delete b.workReserves;townCourierQuote(2,'parts');tap('Send June · spare meal');if(b.trip.protectedCost||b.store.food!==1)throw Error('Original ordinary spare changed')
 create(true);start(true);if(countyCourierReady())throw Error('Legacy courier accessible')
 console.log('Courier Rations: exact real table/work forecast, last protected, stale resident revalidation, all three actual reserved source payments, pickup/return/notebook/save, original spare and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
