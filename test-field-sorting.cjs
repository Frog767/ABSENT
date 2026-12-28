const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-6.1];g.foes=[];g.grace=90;let b=g.free,stock=b.stock[0]={food:2,water:1},before=JSON.stringify(stock),l=loadUnits(),m=b.minutes
 rummage(0);const stale=row('Sort supplies');g.p=[20,-4];stale();if(mode==='pack'||JSON.stringify(stock)!==before)throw Error('Remote sort allowed')
 g.p=[-8,-6.1];rummage(0);tap('Sort supplies');if(row('Remove tinned meal')||!ui.innerHTML.includes('Remove tinned meal · 0'))throw Error('Inactive remove must occupy stable space');tap('Add tinned meal');tap('Add clean water');tap('Take selected');if(stock.food!==1||stock.water!==0||loadUnits()!==l+2||b.minutes!==m)throw Error('Direct sort moved wrong units')
 rummage(0);if(row('Sort supplies'))throw Error('Single unit direct action clutter')
 const prev=v,oldSeed=seed,mesh=()=>{v=[];serviceRecessFindArt();return v.slice()}
 b.serviceCoverStock={scrap:1,parts:1};if(mesh().length)throw Error('Unsearched stock visible')
 b.serviceCoverFound=true;const full=mesh(),again=mesh();if(!full.length||full.length>2500||JSON.stringify(full)!==JSON.stringify(again))throw Error('Invalid full art')
 b.serviceCoverStock.scrap=0;const one=mesh();if(!one.length||one.length>=full.length)throw Error('Actual scrap not removed')
 b.serviceCoverStock.parts=0;if(mesh().length||seed!==oldSeed)throw Error('Empty art or random state changed')
 for(const q of [full,one])for(let a=0;a<q.length;a+=6)if(!Number.isFinite(q[a])||Math.abs(q[a]-serviceCover[0])>.7||Math.abs(q[a+1]-serviceCover[1])>.55||q[a+2]<.14||q[a+2]>.29)throw Error('Art escaped bounded recess')
 v=prev
 // The two other production entry points preserve the same finite transfer
 // semantics and their original physical world refresh callbacks.
 const h=firHomes[0],hs=firState(h);let fp
 for(let x=-25.7;x<=-18.3&&!fp;x+=.2)for(let z=h.z-3.1;z<=h.z+3.1;z+=.2){g.p=[x,z];if(clear(x,z)&&sameFirSearch(8+h.id*5+2)){fp=g.p.slice();break}}
 if(!fp)throw Error('Fir fixture not reachable');g.p=fp;g.foes=[];const rev=hs.revision||0;hs.stock??={};hs.stock[2]={food:2,water:1};firSearch({h,i:2});tap('Sort supplies');tap('Add tinned meal');tap('Take selected');if(hs.stock[2].food!==1||hs.stock[2].water!==1||hs.revision!==rev+1)throw Error('Fir sort or revision failed')
 const cr=countyRoomAt(1);g.p=[cr.x-.45,cr.spots[0][1]];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;stream();let focus=countyRoomFocus();if(!focus)throw Error('County fixture not reachable')
 const cstock=countyInteriorStock(focus);Object.assign(cstock,{food:2,water:1});countyRoomSearch(focus);tap('Sort supplies');tap('Add clean water');tap('Take selected');if(cstock.food!==2||cstock.water!==0)throw Error('County sort exact transfer failed')
 create(true);start(true);g.p=[-8,-6.1];g.foes=[];g.free.stock[0]={food:2};rummage(0);if(row('Sort supplies'))throw Error('Legacy changed')
 console.log('Field Sorting: direct guarded finite choice, stable controls, no single-unit clutter, exact bounded leftover art and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
