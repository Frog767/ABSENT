const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];let counted=0
 const choose=text=>{const rows=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)],r=rows.find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!r)throw Error('Missing '+text+' in '+mode);actions[r[1]]()}
 const walk=(x,z)=>{movePlayer(x-g.p[0],z-g.p[1]);if(dist(g.p,[x,z])>.12)throw Error('Blocked walk to '+x+','+z+' from '+g.p)}
 for(let site=1;site<=8;site++){
  const r=countyRoomAt(site);g.p=[r.x,r.front-1.1];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.cool=0;g.evade=0;g.grace=30
  if(!clear(r.x,r.front)||clear(r.x+1.7,r.front)||clear(r.x-2.4,r.z))throw Error('Physical doorway/walls '+site)
  walk(r.x,r.z);if(!countyRoomZone(site,...g.p,-.14))throw Error('Could not enter room '+site)
  for(let n=0;n<2;n++){
   const a=r.spots[n],px=r.x+(n===0?-.45:.45)
   walk(r.x,a[1]);walk(px,a[1])
   const f=countyRoomFocus();if(!f||f.n!==n||f.r.site!==site)throw Error('Wrong interaction '+site+' '+n)
   const before=Object.fromEntries(Object.keys(goods).map(k=>[k,g[k]||0]))
   fieldAction();if(!scouting||scouting.i!==f.id)throw Error('No real search');g.t+=2;checkSearch()
   const stock=g.free.countyInteriors[site][n],expected=r.fixtures[n][1]
   if(JSON.stringify(stock)!==JSON.stringify(expected))throw Error('Wrong initial stock')
   choose('Take all supplies');choose('Take all '+lootSnapshot(expected).total+' supplies')
   if(lootSnapshot(stock).total!==0||Object.keys(goods).some(k=>(g[k]||0)!==before[k]+(expected[k]||0)))throw Error('Stock not conserved')
   choose('Leave');g.foes=[];fieldAction();g.t+=2;checkSearch();if(lootSnapshot(g.free.countyInteriors[site][n]).total!==0)throw Error('Revisit duplicated')
   choose('Leave');g.foes=[];walk(r.x,a[1]);counted++
  }
  walk(r.x,r.front-1.1)
 }
 if(counted!==16||Object.keys(g.free.countyInteriors).length!==8)throw Error('room coverage')
 save();const snapshot=JSON.stringify(g.free.countyInteriors);menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(JSON.stringify(g.free.countyInteriors)!==snapshot)throw Error('checkpoint persistence')
 create(true);start(true);const r=countyRoomAt(1);g.p=[r.x,r.front-1.1];cx=g.p[0];cz=g.p[1];stream();if(clear(r.x,r.z)||countyRoomFocus())throw Error('legacy geometry changed')
 console.log('Eight actual enterable rooms, physical door/wall/fixture collision, 16 unique finite stock containers, revisit and saved persistence, legacy geometry parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
