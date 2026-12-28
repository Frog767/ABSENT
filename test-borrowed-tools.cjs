const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const setup=()=>{create(true,true);start(true,true);const b=g.free;g.p=[-8,-6];g.foes=[];g.grace=90;g.hunger=g.thirst=10;g.scrap=0;b.minutes=600;b.helped=true;b.lastRun=-1;b.trip=null;delete b.garageFittingsSalvaged;delete b.garageShutter;delete b.cellarSession;b.store.food=1;b.store.water=2;b.store.scrap=0;b.stock[2]={parts:0,scrap:0};for(const id of kitIds('t2'))b.kit.items[id].place='pack';const id=Object.keys(b.kit.items).find(id=>b.kit.items[id].type==='bar');if(!id)throw Error('Fixture original crowbar missing');b.kit.items[id].place='pack';b.kit.items[id].left=5;recalcKit();fitItem(id,'Main');return {b,id}}
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 let {b,id}=setup();const tool=b.kit.items[id],weight=loadUnits(),time=b.minutes
 if(!townFittingRecord(2,b)||!fittingCourierTools(b).includes(id))throw Error('Known actual empty fitting/tool not recognized')
 countyCourierMenu();tap('GARAGE · Loose fitting');tap('Review loan · Crowbar');if(!row('Send June · spare bottle')||row('Send June · spare meal')||!ui.innerHTML.includes('Unclips your equipped tool')||!ui.innerHTML.includes('twenty-minute')&&!ui.innerHTML.includes('Pickup in'))throw Error('Actual loan review or last ration unsafe')
 const stale=row('Send June · spare bottle');tool.left=4;stale();if(b.trip||b.store.water!==2||tool.place!=='pack')throw Error('Stale tool quote accepted');tool.left=5;townFittingCourierQuote(id);tap('Send June · spare bottle')
 let t=b.trip;if(!t||t.source!=='town-fitting'||t.loan.id!==id||t.loan.before!==5||t.pickup!==time+townCourierTiming(2).road+firFittingsMinutes||t.back!==time+townCourierTiming(2).duration||tool.place!=='june-tool-loan'||tool.left!==5||b.kit.slots.Main===id||loadUnits()!==weight-patterns.bar[2]||b.store.water!==1||b.store.scrap||b.garageFittingsSalvaged)throw Error('Actual loan/ownership/timing/payment incorrect')
 save();menu();tap('Continue sandbox');b=g.free;t=b.trip;if(b.kit.items[id].place!=='june-tool-loan'||t.loan.id!==id||b.kit.slots.Main===id)throw Error('In-flight loan save lost')
 advanceField(t.pickup-b.minutes-1);if(t.picked||b.kit.items[id].left!==5||b.garageFittingsSalvaged)throw Error('Early fitting or wear')
 advanceField(1);if(!t.picked||t.n!==1||!t.toolUsed||!b.garageFittingsSalvaged||b.kit.items[id].left!==4||b.store.scrap||g.scrap)throw Error('Actual finite fitting work/wear incorrect')
 advanceField(t.back-b.minutes);const note=collectionRecords(b).at(-1);if(b.trip||b.store.scrap!==1||g.scrap||b.kit.items[id].place!=='t0'||b.kit.items[id].left!==4||note.source!=='town-fitting'||note.delivered!==1||!note.loan.returned||note.loan.before!==5||note.loan.after!==4||townFittingRecord(2,b))throw Error('Actual returned item/material or notebook incorrect')
 countyCourierMenu();tap('Collect returned Crowbar');tap('Take crowbar');if(b.kit.items[id].place!=='pack'||b.kit.items[id].left!==4||b.kit.slots.Main===id||loadUnits()!==weight)throw Error('Original returned physical tool pickup altered condition/auto-equip')
 save();menu();tap('Continue sandbox');if(g.free.store.scrap!==1||g.free.kit.items[id].left!==4||collectionRecords(g.free).at(-1).loan.after!==4)throw Error('Actual loan return not saved')
 for(const cause of ['shutter','danger','stock','already']){
  ({b,id}=setup());townFittingCourierQuote(id);tap('Send June · spare bottle');t=b.trip
  if(cause==='shutter')b.garageShutter={installed:true,closed:true,placement:'garage-v2'}
  if(cause==='danger')t.calm=t.pickup+4
  if(cause==='stock')b.stock[2].parts=1
  if(cause==='already'){g.p=[-8,8];townFittingsMenu(2);tap('Recover one scrap');if(!b.garageFittingsSalvaged||g.scrap!==1)throw Error('Original player fitting not worked')}
  advanceField(t.pickup-b.minutes);if(!t.picked||t.n||b.kit.items[id].left!==5||b.store.scrap)throw Error('Blocked actual work still created/wore material '+cause)
  advanceField(t.back-b.minutes);if(b.store.scrap||b.kit.items[id].place!=='t0'||b.kit.items[id].left!==5||!collectionRecords(b).at(-1).loan.returned||collectionRecords(b).at(-1).delivered!==0||b.store.water!==1)throw Error('Failed tool return/payment incorrect '+cause)
 }
 ;({b,id}=setup());townFittingCourierQuote(id);tap('Send June · spare bottle');t=b.trip;b.cellarSession={};townFittingCourierPickup(t,b);delete b.cellarSession;if(!t.picked||t.n!==1||!b.garageFittingsSalvaged)throw Error('Player unrelated cellar prevented remote actual fitting')
 ;({b,id}=setup());b.kit.items[id].place='june-tool-loan';unclip(id);reconcileCourierLoan(b);if(b.kit.items[id].place!=='t0'||b.garageFittingsSalvaged||b.store.scrap)throw Error('Orphan actual tool recreated material '+JSON.stringify({place:b.kit.items[id].place,trip:b.trip,flag:b.garageFittingsSalvaged,store:b.store})) 
 create(true);start(true);if(townFittingRecord(2,g.free)||fittingCourierTools(g.free).length)throw Error('Legacy loan leaked')
 console.log('Borrowed Tools: actual known fitting/loan/payment, in-flight save, exact delayed wear and finite scrap, physical same-tool return, failure/no duplicate, player cellar independence and legacy passed.')
}
`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
