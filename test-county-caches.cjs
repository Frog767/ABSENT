const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(site,n)=>{const r=countyRoomAt(site);g.p=[r.x+(n===0?-.45:.45),r.spots[n][1]];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream();return r}
 create(true,true);start(true,true);g.food=20;g.water=10;g.scrap=10;const r=at(1,0),key=districts[1][0]/64+','+districts[1][1]/64
 fieldAction();g.t+=2;checkSearch();const f=countyRoomFocus(),stock=g.free.countyInteriors[1][0],first=cells.get(key)
 if(countyFixtureCapacity(f)!==8||countyStoreLimit(f,'food',stock)!==5||countyStoreLimit(f,'scrap',stock)!==2)throw Error('Incorrect capacity and weighted limit')
 choose('Store tinned meal');choose('Store 5 tinned meal')
 if(g.food!==15||stock.food!==7||lootSnapshot(stock).weight!==8||countySurfaceItems(r,0).length!==8||cells.get(key).model.n<=first.model.n)throw Error('Storage not visible, bounded or conserved')
 if(countyStoreLimit(f,'scrap',stock)!==0||!ui.innerHTML.includes('No space'))throw Error('Full fixture allows transfer')
 choose('Take all supplies');choose('Take all 8 supplies')
 if(g.food!==22||g.water!==11||lootSnapshot(stock).total!==0)throw Error('Retrieval duplicated or lost items')
 choose('Store scrap metal');choose('Store 3 scrap metal');choose('Store clean water');choose('Store 2 clean water')
 if(g.scrap!==7||g.water!==9||lootSnapshot(stock).weight!==8||countySurfaceItems(r,0).length!==5)throw Error('Mixed stored stock violates capacity or visuals')
 choose('Take clean water');const original=JSON.stringify(stock),water=g.water
 choose('Store clean water');g.p=[r.x,r.front-8];choose('Store 1 clean water')
 if(JSON.stringify(stock)!==original||g.water!==water)throw Error('Stale remote quote moved resources')
 at(4,0);fieldAction();g.t+=2;checkSearch();if(g.free.countyInteriors[4][0].kits!==2||g.free.countyInteriors[4][0].scrap)throw Error('Stored supplies leaked between rooms')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();at(1,0)
 if(JSON.stringify(g.free.countyInteriors[1][0])!==original||countySurfaceItems(r,0).length!==4)throw Error('Regional cache not persisted')
 create(true);start(true);if(g.free.countyInteriors)throw Error('Legacy got county caches')
 console.log('County caches: weighted capacity, quantity offers, actual finite transfer/retrieval, mixed visual stock, stale remote rejection, district isolation and checkpoint persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
