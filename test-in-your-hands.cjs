const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.1];g.foes=[];g.grace=90;b.stock[0]={food:2,water:1};g.food=0;g.water=0
 rummage(0);let stale=row('Take tinned meal');tap('Take tinned meal');stale();if(g.food!==1||b.stock[0].food!==1)throw Error('Stale unit duplicated')
 rummage(0);const remote=row('Take clean water');g.p=[20,10];remote();if(g.water||b.stock[0].water!==1)throw Error('Remote unit moved')
 rummage(1);if(b.stock[1])throw Error('Remote search initialized stock')
 g.p=[-8,-6.1];rummage(0);const unsafe=row('Take clean water');g.cool=1;unsafe();if(g.water||b.stock[0].water!==1)throw Error('Unsafe unit moved')
 g.cool=0;rummage(0);tap('Take clean water');locker();const stash=row('Store clean water');g.p=[20,10];stash();if(g.water!==1||b.store.water)throw Error('Remote locker storage accepted')
 g.p=[-8,-6.1];locker();tap('Store clean water');if(g.water||b.store.water!==1)throw Error('Actual one-unit locker store failed')
 const h=firHomes[0],s=firState(h);let fp
 for(let x=-25.7;x<=-18.3&&!fp;x+=.2)for(let z=h.z-3.1;z<=h.z+3.1;z+=.2){g.p=[x,z];if(clear(x,z)&&sameFirSearch(8+h.id*5+2)){fp=g.p.slice();break}}
 if(!fp)throw Error('Fir point unreachable');g.p=fp;g.foes=[];s.stock??={};s.stock[2]={food:2};const rev=s.revision||0;firSearch({h,i:2});const old=row('Take tinned meal');tap('Take tinned meal');old();if(s.stock[2].food!==1||s.revision!==rev+1||g.food!==2)throw Error('Fir stale revision or ownership')
 const item=b.kit.items.proof={type:'roll',place:'f02',left:0,until:b.minutes+500};firSearch({h,i:2});const gear=row('Take bread');if(!gear)throw Error('Missing gear button');g.p=[20,10];gear();if(item.place!=='f02')throw Error('Remote individual item moved')
 const pos=districts[8].slice(0,2);g.p=pos;cx=pos[0];cz=pos[1];stream();g.foes=[];g.cool=g.evade=0;const o=here(),p=crate(o);g.p=p.slice();g.foes=[];if(!atBox())throw Error('Actual crate not reachable')
 searchBox();const first=row('Take supplies');if(!first)throw Error('Missing original crate supplies');first();const after=[g.food,g.water,g.kits];first();if(JSON.stringify(after)!==JSON.stringify([g.food,g.water,g.kits]))throw Error('Original finite supplies duplicated')
 trailCache(o);const cache=b.caches[8];g.water=1;trailCache(o);const put=row('Stash clean water');g.p=[20,10];put();if(g.water!==1||cache.bag.water)throw Error('Remote cache stash')
 create(true);start(true);g.foes=[];g.free.stock[0]={food:1};g.p=[20,10];rummage(0);tap('Take tinned meal');if(g.free.stock[0].food)throw Error('Legacy transfer altered')
 console.log('In Your Hands: original finite unit and gear, stale/remote/unsafe/no hidden initialization, actual locker and crate parity, no duplicate and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
