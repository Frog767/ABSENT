const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,site=5,p=countyDebrisPoint(site);g.p=p.slice();g.foes=[];g.grace=80;g.hunger=g.thirst=0;g.quiet=false;g.run=false;k.items.workGloves={type:'gloves',place:'pack',left:4};recalcKit();cx=g.p[0];cz=g.p[1];stream()
 const foe={p:[p[0]+4,p[1]]};const noisy=movementHearingRange(foe),old=v;cursor=-1;v=[];countyDebrisMesh(site);if(!v.length||v.some(n=>!Number.isFinite(n)))throw Error('No actual visible debris');const geom=v.length;v=old
 if(!countyDebrisAt()||!countyDebrisNear()||fieldVerb()!=='Glass debris')throw Error('Physical local patch wrong')
 g.p=[p[0]+1.7,p[1]];const ordinary=movementHearingRange(foe);if(noisy<=ordinary)throw Error('Actual debris sound not increased')
 g.p=p.slice();g.quiet=true;const quiet=movementHearingRange(foe);if(quiet>=noisy||quiet<=1.25)throw Error('Actual stance noise incorrect')
 const t=b.minutes,stock=[g.food,g.water,g.scrap,g.parts,g.kits];countyDebrisMenu(countyDebrisNear());const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Clear debris'));const stale=actions[e[1]]
 g.p=[0,0];stale();if(k.items.workGloves.left!==4||b.minutes!==t||b.countyDebrisCleared)throw Error('Remote clearing spent items')
 g.p=p.slice();g.quiet=false;countyDebrisMenu(countyDebrisNear());const f=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Clear debris'));actions[f[1]]()
 if(k.items.workGloves.left!==3||b.minutes!==t+10||!b.countyDebrisCleared[site]||countyDebrisAt()||movementHearingRange(foe)>=noisy||JSON.stringify(stock)!==JSON.stringify([g.food,g.water,g.scrap,g.parts,g.kits]))throw Error('Actual clearing cost/noise/stock incorrect')
 v=[];countyDebrisMesh(site);if(v.length||!geom)throw Error('Cleared visual remained');v=old
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();if(!g.free.countyDebrisCleared[site]||countyDebrisAt()||g.free.countyDebrisCleared[3])throw Error('Independent clearing not saved')
 console.log('Broken Ground: genuine visible patch, actual local stance hearing, remote guard, finite cleanup, no generated stock and saved clearing passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
