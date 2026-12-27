const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(site,n)=>{const r=countyRoomAt(site);g.p=[r.x+(n===0?-.45:.45),r.spots[n][1]];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream();fieldAction();g.t+=2;checkSearch()}
 create(true,true);start(true,true);g.water=6;g.scrap=5;const k=g.free.kit
 if(Object.keys(k.items).filter(id=>id.startsWith('county-field-')).length!==6)throw Error('Finite finds not seeded')
 at(4,0);choose('Take clean cloth');choose('Use aid station')
 if(ui.innerHTML.includes('Craft canvas pack')||!ui.innerHTML.includes('Craft field dressing'))throw Error('Aid station recipes not limited')
 const a={time:g.free.minutes,water:g.water,kits:g.kits,cloth:clothIds().length,skill:skillCount('workbench')}
 choose('Craft field dressing')
 if(g.free.minutes-a.time!==20||g.water!==a.water-1||g.kits!==a.kits+1||clothIds().length!==a.cloth-1||skillCount('workbench')!==a.skill+1)throw Error('Aid station costs or output incorrect')
 choose('Back');choose('Take clean cloth');choose('Use aid station')
 const stale={water:g.water,kits:g.kits,cloth:clothIds().length};g.p=[0,0];choose('Craft field dressing')
 if(g.water!==stale.water||g.kits!==stale.kits||clothIds().length!==stale.cloth)throw Error('Remote workbench consumed items')
 at(3,1);choose('Take clean cloth');choose('Take clean cloth');choose('Leave')
 at(3,0);choose('Use workshop bench');const before={time:g.free.minutes,scrap:g.scrap,cloth:clothIds().length,packs:kitIds('pack').filter(id=>k.items[id].type==='satchel').length}
 choose('Craft canvas pack')
 if(g.free.minutes-before.time!==35||g.scrap!==before.scrap-1||clothIds().length!==before.cloth-2||kitIds('pack').filter(id=>k.items[id].type==='satchel').length!==before.packs+1)throw Error('Workshop finite canvas craft failed')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();ensureCountyFieldGear()
 if(kitIds(countyGearPlace(4,0)).length||kitIds(countyGearPlace(3,1)).length)throw Error('Finds reposted after reload')
 create(true);start(true);if(g.free.kit.countyFieldV||Object.keys(g.free.kit.items).some(id=>id.startsWith('county-field-')))throw Error('Legacy field finds seeded')
 console.log('County field workstations: six finite new gear finds, actual aid station restricted recipe, real workshop craft and skill/cost, remote rejection, persisted consumed finds, legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
