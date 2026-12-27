const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,r=countyRoomAt(2);g.foes=[];g.grace=80;g.p=[r.x+1.75,r.z-.05]
 const f=countyRoomFocus(),stock=countyInteriorStock(f),place=countyGearPlace(2,2),initial=JSON.stringify(stock)
 k.items={bag:{type:'daypack',place:'pack',left:60},cloth:{type:'cloth',place:'pack',left:0},fruit:{type:'apple',place:'pack',left:0,until:b.minutes+60},hammer:{type:'hammer',place:'pack',left:5}};k.slots={Back:'bag'};recalcKit()
 if(countyGearStoreReason(f,'bag',b,stock)!=='Unequip first'||countyGearCapacity(f)!==3||countyGearLoad(f)!==0)throw Error('Equipment guard or capacity bad')
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countyRoomSearch(f);choose('Gear compartment');const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Store gear · Clean cloth'));if(!e)throw Error('Cloth missing');const stale=actions[e[1]]
 g.p=[0,0];stale();if(k.items.cloth.place!=='pack')throw Error('Remote gear store allowed')
 g.p=[r.x+1.75,r.z-.05];countyGearMenu(f,stock);choose('Store gear · Clean cloth');if(k.items.cloth.place!==place)throw Error('Actual cloth transfer failed')
 const expiry=k.items.fruit.until;choose('Store gear · Fresh apple');if(k.items.fruit.place!==place||k.items.fruit.until!==expiry)throw Error('Freshness/ownership changed')
 if(JSON.stringify(stock)!==initial||countyGearLoad(f)!==patterns.cloth[2]+patterns.apple[2]||countyGearStoreReason(f,'hammer',b,stock)!=='No space')throw Error('Ordinary load or gear capacity incorrect')
 const old=v;cursor=-1;v=[];countyGearIndicator(r,2,...r.spots[2],.79,true);const mesh=v.length;if(!mesh)throw Error('No actual visible stored gear')
 choose('Take gear · Clean cloth');choose('Take gear · Fresh apple');v=[];countyGearIndicator(r,2,...r.spots[2],.79,true);if(v.length||countyGearLoad(f)||k.items.cloth.place!=='pack'||k.items.fruit.place!=='pack'||k.items.fruit.until!==expiry)throw Error('Actual removal or expiry failed');v=old
 choose('Store gear · Clean cloth');save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.kit.items.cloth.place!==place||g.free.kit.items.fruit.place!=='pack')throw Error('Saved ownership lost')
 console.log('Field Gear Stash: independent capacity and equipped guard, actual stores and retrieval, intact expiry, visible count, remote guard, saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
