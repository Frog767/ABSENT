const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const select=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);actions[row[1]]()}
 const place=(site,n)=>{const r=countyRoomAt(site);g.p=[r.x+(n===0?-.45:.45),r.spots[n][1]];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=60;g.cool=0;g.evade=0;stream();return r}
 create(true,true);start(true,true);const r=place(1,0),key=districts[1][0]/64+','+districts[1][1]/64
 if(g.free.countyInteriors?.[1]||countySurfaceItems(r,0).join()!=='food,food,water')throw Error('Visuals mutated new stock')
 const before=cells.get(key),neighbor=[...cells.entries()].find(([k])=>k!==key)
 if(!countyFurniture[1].every(name=>fifthUsed.has(name)))throw Error('Real fitted models missing')
 fieldAction();g.t+=2;checkSearch()
 if(cells.get(key)!==before)throw Error('Searching without taking recompiled tile')
 select('Take tinned meal');const partial=cells.get(key)
 if(partial===before||partial.model.n>=before.model.n||countySurfaceItems(r,0).join()!=='food,water')throw Error('Single removal not truthful')
 select('Take all supplies');select('Take all 2 supplies');const empty=cells.get(key)
 if(empty===partial||empty.model.n>=partial.model.n||countySurfaceItems(r,0).length||cells.get(neighbor[0])!==neighbor[1])throw Error('Bulk removal or single-cell refresh incorrect')
 if(JSON.stringify(before.blocks)!==JSON.stringify(empty.blocks))throw Error('Visuals changed collision')
 select('Leave');g.foes=[];save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();place(1,0)
 if(countySurfaceItems(r,0).length||cells.get(key).model.n!==empty.model.n)throw Error('Reload revived visual stock')
 create(true,true);start(true,true);place(1,0)
 if(countySurfaceItems(r,0).length!==3||cells.get(key).model.n!==before.model.n)throw Error('Fresh game inherited old room graphics')
 console.log('Real fitted county furnishings, stock-shaped render mesh, single/bulk finite removal, isolated cell refresh, unchanged collision, reload and fresh checkpoint passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
