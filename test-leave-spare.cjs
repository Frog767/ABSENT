const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=serviceCover.slice();g.foes=[];g.grace=90;let b=g.free,m=b.minutes,s=g.scrap,f=g.parts,l=loadUnits()
 if(supplyLedgerRows().some(r=>r.id==='service-cover'))throw Error('Unsearched stock leaked')
 serviceCoverMenu();tap('Inspect and sort');if(!b.serviceCoverFound||b.minutes!==m+15||g.scrap!==s||g.parts!==f||loadUnits()!==l||!ui.innerHTML.includes('All ordinary supplies +3'))throw Error('Sort was not a finite physical search')
 let found=supplyLedgerRows().find(r=>r.id==='service-cover');if(found?.amounts.scrap!==1||found.amounts.parts!==1)throw Error('Actual remaining stock absent')
 const stale=row('Take scrap');tap('Take scrap');if(g.scrap!==s+1||g.parts!==f||loadUnits()!==l+2||b.minutes!==m+15||!ui.innerHTML.includes('All ordinary supplies +1'))throw Error('Incorrect selective take')
 stale();if(g.scrap!==s+1)throw Error('Duplicate stale take')
 const remote=row('Take fuse');g.p=[-8,-8];remote();if(g.parts!==f)throw Error('Remote transfer allowed')
 g.p=serviceCover.slice();g.foes=[];serviceCoverMenu();let unsafe=row('Take fuse');g.cool=1;unsafe();if(g.parts!==f)throw Error('Unsafe transfer allowed')
 g.cool=0;save();menu();tap('Continue sandbox');g.foes=[];b=g.free;if(serviceCoverStock().scrap!==0||serviceCoverStock().parts!==1||g.scrap!==s+1)throw Error('Remaining salvage not restored')
 serviceCoverMenu();tap('Take fuse');if(g.parts!==f+1||supplyLedgerRows().some(r=>r.id==='service-cover')||row('Inspect service recess')||row('Inspect and sort'))throw Error('Cache not exhausted')
 create(true,true);start(true,true);b=g.free;b.serviceCoverFound=true;g.p=serviceCover.slice();g.foes=[];serviceCoverMenu();if(row('Inspect service recess')||row('Take scrap')||serviceCoverStock().scrap||supplyLedgerRows().some(r=>r.id==='service-cover'))throw Error('Old searched cover resurrected')
 create(true);start(true);g.p=serviceCover.slice();g.foes=[];serviceCoverMenu();if(row('Inspect and sort'))throw Error('Legacy changed')
 console.log('Leave the Spare: exact finite sorting, load, stale/remote/unsafe, offline ownership and legacy checked guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
