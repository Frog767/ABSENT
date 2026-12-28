const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,9];g.foes=[];g.cool=g.evade=0;g.food=3;g.water=2;g.scrap=g.parts=0;b.stock[2]={scrap:3,parts:2};const stock=b.stock[2],q=lootLoadFacts(stock),raw=JSON.stringify(g)
 if(q.weight!==8||q.after!==q.load+8||q.excess!==Math.max(0,q.after-q.capacity))throw Error('Actual scrap/load wrong')
 rummage(2);if(!ui.innerHTML.includes('Pack load '+q.load+'/'+q.capacity)||!ui.innerHTML.includes('All ordinary supplies +8')||JSON.stringify(g)!==raw)throw Error('Read-only town preview missing or mutated')
 action('Take all supplies')();const stale=action('Take all 5 supplies');g.water++;stale();if(stock.scrap!==3||stock.parts!==2||g.scrap!==0)throw Error('Stale load quote moved stock');g.water--
 rummage(2);action('Take all supplies')();const cap=action('Take all 5 supplies');b.kit.slots.Back=null;cap();if(stock.scrap!==3||stock.parts!==2)throw Error('Stale capacity applied');b.kit.slots.Back='satchel'
 rummage(2);const take=action('Take scrap metal');take();if(g.scrap!==1||stock.scrap!==2||!ui.innerHTML.includes('All ordinary supplies +6'))throw Error('Actual single take preview wrong')
 action('Take all supplies')();action('Take all 4 supplies')();if(g.scrap!==3||g.parts!==2||stock.scrap||stock.parts||loadUnits()!==q.after)throw Error('Original finite bulk transfer altered')
 create(true);start(true);if(lootLoadPreview({scrap:1}))throw Error('Legacy preview leaked')
 console.log('Before You Loot: actual ordinary container preview, double scrap, stale weight/capacity guards, exact original single and bulk transfers, legacy unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
