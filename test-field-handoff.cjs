const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6];g.foes=[];g.grace=80;b.helped=true;b.lastRun=-1;b.store.food=4;b.store.water=4;b.store.scrap=1;g.scrap=0
 const site=Object.keys(wreckDefs).map(Number)[0],p=wreckPoint(site);b.wreckTrunks={[site]:{stock:{scrap:3},fuel:true}}
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 wreckCourierQuote(site,'scrap');choose('Send June · spare meal');const t=b.trip
 if(collectionHandoffReady(t,b))throw Error('Handoff before collection')
 advanceField(t.pickup-b.minutes);if(!t.picked||t.n!==2||b.wreckTrunks[site].stock.scrap!==1)throw Error('Pickup wrong')
 collectionHandoff(t,b);if(t.n!==2||g.scrap!==0)throw Error('Remote handoff succeeded')
 g.p=p.slice();const june=meetJune();if(!june)throw Error('No actual actor at midpoint');g.p=june.p.slice();g.foes=[]
 if(!collectionHandoffReady(t,b))throw Error('Actual encounter unavailable '+JSON.stringify(june))
 talkJune();choose('Take one scrap metal');if(t.n!==1||g.scrap!==1||t.handed!==1||!t.taken)throw Error('Actual handoff wrong')
 collectionHandoff(t,b);if(t.n!==1||g.scrap!==1)throw Error('Duplicate handoff')
 advanceField(t.back-b.minutes);const notes=collectionRecords(b),r=notes[0]
 if(b.trip||b.store.scrap!==2||notes.length!==1||r.requested!==2||r.delivered!==1||r.handed!==1||r.cost!=='food'||r.source!=='wreck')throw Error('Actual receipt wrong '+JSON.stringify(notes))
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(collectionRecords().length!==1||collectionRecords()[0].handed!==1||g.scrap!==1||g.free.store.scrap!==2)throw Error('Saved receipt/conservation wrong')
 create(true);start(true);if(collectionRecords().length)throw Error('Legacy receipt leaked')
 console.log('Field Handoff: actual physical collected stock, pre-pickup/remote/duplicate rejection, last item reserved, exact delivery, saved receipt and ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
