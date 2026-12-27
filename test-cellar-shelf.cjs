const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,h=firHomes[1],k=b.kit;g.p=[-22,h.z];g.foes=[];g.grace=80;b.safehouse=1
 enterCellar(h);g.p=[cellarOrigin[0]-1.7,cellarOrigin[1]+.65];g.scrap=2
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 cellarShelfMenu();const before=b.minutes;choose('Fit fruit shelf');if(!b.cellarShelf||g.scrap!==0||b.minutes!==before+20)throw Error('Fit cost wrong')
 if(clear(...cellarShelfPoint()))throw Error('Shelf lacks collision')
 for(let i=0;i<7;i++)k.items['testApple'+i]={type:'apple',place:'pack',left:0,until:b.minutes+60}
 k.items.testFish={type:'fishRaw',place:'pack',left:0,until:b.minutes+90};k.items.testExpired={type:'pear',place:'pack',left:0,until:b.minutes-1};recalcKit()
 cellarShelfMenu();for(let i=0;i<6;i++)choose('Store fresh apple')
 if(kitLoad(cellarShelfPlace)!==6||kitIds('pack').filter(id=>id.startsWith('testApple')).length!==1)throw Error('Exact capacity/ownership incorrect')
 if(ui.innerHTML.includes('Store raw fish')||ui.innerHTML.includes('Store ripe pear'))throw Error('Ineligible or spoiled food accepted')
 const id=kitIds(cellarShelfPlace)[0],old=k.items[id].until
 advanceField(40);if(Math.abs(k.items[id].until-old-10)>1e-7||k.items.testFish.until!==before+110)throw Error('Passive shelf or non-shelf clock incorrect')
 const ledger=supplyLedgerRows().find(r=>r.id==='cellar-fruit');if(!ledger||ledger.items.length!==6||!ledger.p)throw Error('Known shelf ledger wrong')
 cellarShelfMenu();const stale=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Take fresh apple'));if(!stale)throw Error('Take unavailable')
 const action=actions[stale[1]];g.p=[cellarOrigin[0],cellarOrigin[1]+2.3];action();if(k.items[id].place!==cellarShelfPlace)throw Error('Remote stale take succeeded')
 leaveCellar();advanceField(40);if(!expired(k.items[id])||Math.abs(k.items[id].until-(old+20))>1e-7)throw Error('Expiry incorrect away from cellar')
 advanceField(50);if(Math.abs(k.items[id].until-(old+20))>1e-7)throw Error('Spoiled fruit revived')
 b.safehouse=0;save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(!g.free.cellarShelf||g.free.kit.items[id].place!==cellarShelfPlace||!expired(g.free.kit.items[id]))throw Error('Shelf lost on reload')
 create(true);start(true);if(cellarShelfAccess())throw Error('Legacy shelf access')
 console.log('Cellar Shelf: finite physical fitting/collision, six actual apples, exact passive cooling/expiry, stale access, known ledger and offline ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
