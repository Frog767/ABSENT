const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.food=6;g.scrap=5;const p=wreckPoint(5);at([p[0]-1.65,p[1]]);if(!wreckNear()||clear(...p)||!clear(...g.p)||fieldVerb()!=='Abandoned car')throw Error('Actual trunk reach/collision')
 if(supplyLedgerRows().some(q=>q.id==='wreck:5'))throw Error('Unsearched trunk revealed')
 fieldAction();const t=b.minutes;choose('Inspect abandoned trunk');const r=b.wreckTrunks[5]
 if(b.minutes!==t+12||r.stock.scrap!==1||!r.fuel||wreckLoad(r)!==2+patterns.fuel[2])throw Error('First finite search wrong')
 if(!supplyLedgerRows().some(q=>q.id==='wreck:5'&&q.items[0].name==='Sealed fuel can'))throw Error('Recorded actual fuel absent')
 choose('Take sealed fuel can');if(r.fuel||!k.items['wreck-fuel-5']||fuelIds().length!==1)throw Error('Fuel duplicated or absent')
 choose('Store scrap');choose('Store scrap');choose('Store scrap');if(wreckLoad(r)!==8||g.scrap!==2)throw Error('Finite capacity or transferred wrong')
 if(canStore('missing',2)===false)throw Error('Other storage affected')
 choose('Take scrap');if(wreckLoad(r)!==6||g.scrap!==3)throw Error('Actual transfer wrong')
 at(districts[5].slice(0,2));if(wreckNear())throw Error('Remote trunk')
 at([p[0]-1.65,p[1]]);wreckMenu();if(ui.innerHTML.includes('Inspect abandoned trunk')||ui.innerHTML.includes('Take sealed fuel can'))throw Error('Trunk resupply')
 save();menu();choose('Continue sandbox');if(g.free.wreckTrunks[5].stock.scrap!==3||g.free.wreckTrunks[5].fuel||!g.free.kit.items['wreck-fuel-5'])throw Error('Saved actual trunk state lost')
 create(true);start(true);at([p[0]-1.65,p[1]]);if(wreckNear()||fieldVerb()==='Abandoned car')throw Error('Legacy changed')
 console.log('Abandoned Trunks: real existing car collision/approach, finite first search, unique sealed can, exact trunk capacity/transfer, known ledger and saved depletion passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
