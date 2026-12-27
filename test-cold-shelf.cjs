const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[-8,-7];cx=-8;cz=-7;g.foes=[];g.grace=60;stream();g.scrap=8;g.parts=3
 const b=g.free,k=b.kit;b.mech={installed:true,until:0};let t=b.minutes;coldStorageMenu();press('Fit cold cabinet')
 if(!b.coldReserve||b.coldReserve.shared||g.scrap!==5||g.parts!==2||b.minutes!==t+35)throw Error('Build cost/default')
 for(let i=0;i<9;i++)k.items['chill'+i]={type:'roll',place:'pack',left:0,until:b.minutes+180}
 k.items.rawTest={type:'fishRaw',place:'pack',left:0,until:b.minutes+20}
 recalcKit();coldStorageMenu();for(let i=0;i<8;i++)press('Store bread roll')
 if(kitLoad(coldShelf)!==8||kitIds(coldShelf).length!==8)throw Error('Capacity wrong')
 const live=k.items[kitIds(coldShelf)[0]],oldExpiry=live.until;t=b.minutes;b.mech.until=t+60
 advanceField(45);advanceField(45)
 if(Math.abs(live.until-(oldExpiry+45))>.001||b.minutes!==t+90)throw Error('Exact power overlap or clock')
 const off=live.until;advanceField(10);if(live.until!==off)throw Error('Unpowered storage extends expiry')
 if(sharedFresh().length)throw Error('Private food consumed by table')
 coldStorageMenu();press('Share chilled food at breakfast');if(sharedFresh().length!==8)throw Error('Shared toggle not linked')
 b.store.food=0;b.store.water=1;b.rations={enabled:true};b.minutes=nextBreakfast()-1;for(const id of kitIds(coldShelf))k.items[id].until=b.minutes+20;b.mech.until=b.minutes+3
 const forecast=tableForecast(b,nextBreakfast());if(forecast.shortFood||forecast.shortWater)throw Error('Forecast misses edible chilled food')
 advanceField(1);if(kitIds(coldShelf).length!==7||b.store.water!==0)throw Error('Breakfast failed to consume one real meal')
 g.foes=[];coldStorageMenu();press('Take bread roll');if(kitIds(coldShelf).length!==6)throw Error('Take did not transfer owner')
 const expiredId=kitIds(coldShelf)[0],expiredItem=k.items[expiredId];expiredItem.until=b.minutes-1;b.mech.until=b.minutes+100;advanceField(10);if(expiredItem.until>=b.minutes)throw Error('Spoiled food revived')
 save();menu();press('Continue sandbox');if(!g.free.coldReserve.shared||kitIds(coldShelf).length!==6)throw Error('Cold stock/save lost')
 create(true);start(true);g.free.coldReserve={shared:true};g.free.mech={installed:true,until:g.free.minutes+100};const id='legacyCold';g.free.kit.items[id]={type:'roll',place:coldShelf,left:0,until:g.free.minutes+20};const exp=g.free.kit.items[id].until;advanceField(10);if(g.free.kit.items[id].until!==exp||sharedFresh().includes(id))throw Error('Legacy changed')
 console.log('Cold Shelf: finite installation and capacity, real item ownership, partitioned power overlap, no revival, explicit shared meals and forecast, offline state and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
