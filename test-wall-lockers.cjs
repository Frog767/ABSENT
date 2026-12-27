const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;const ids=new Set()
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 for(const [site,key] of [[2,'parts'],[4,'kits'],[8,'water']]){
  const r=countyRoomAt(site);g.p=[r.x+1.5,r.z-1.3];cx=g.p[0];cz=g.p[1];stream()
  if(!clear(...g.p)||r.fixtures.length!==3||r.spots.length!==3)throw Error('Actual wall locker unreachable')
  const f=countyRoomFocus();if(!f||f.n!==2||f.id!==160+site||ids.has(f.id)||countyFixtureCapacity(f)!==4)throw Error('New fixture identity or capacity wrong')
  ids.add(f.id);if(supplyLedgerRows().some(q=>q.id==='county:'+site+':2'))throw Error('Unsearched locker leaked to known ledger')
  const before=g[key];countyRoomSearch(f);if(!countyRoomRecord(site).includes('1/3 searched')||!supplyLedgerRows().some(q=>q.id==='county:'+site+':2'))throw Error('Known fixture not recorded')
  choose('Take '+goods[key].toLowerCase());if(g[key]!==before+1||b.countyInteriors[site][2][key]!==0||countySurfaceItems(r,2).length)throw Error('Finite wall supply wrong')
  countyRoomSearch(f);if(b.countyInteriors[site][2][key]!==0)throw Error('Locker replenished')
  if(countyRoomAt(1).fixtures.length!==2)throw Error('Unchanged original room altered')
 }
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if([2,4,8].some(site=>lootSnapshot(g.free.countyInteriors[site][2]).total))throw Error('Saved depletion wrong')
 create(true);start(true);if(countyRoomFocus())throw Error('Legacy new fixture leaked')
 console.log('Wall Lockers: three actual reachable county wall fixtures, stable separate IDs, finite contents, known ledger/capacity and saved depletion passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
