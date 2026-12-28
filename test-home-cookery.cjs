const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' '+mode);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.grace=60;g.scrap=8;g.parts=3;g.water=4;g.food=3;const b=g.free,k=b.kit,h=firHomes[0],s=firState(h)
 k.items['home-fuel']={type:'fuel',place:'pack',left:0};k.items['home-fish']={type:'fishRaw',place:'pack',left:0,until:b.minutes+600};k.items['home-crop']={type:'produce',place:'pack',left:0,until:b.minutes+600};recalcKit()
 const at=(x,z)=>{g.p=[x,z];cx=x;cz=z;g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 at(-23.25,h.z-1.3);s.door=s.window=s.locked=false;b.safehouse=h.id
 if(!houseCookNear(h)||houseStoveLeft(h))throw Error('Wrong initial access/state')
 let t=b.minutes;houseStoveMenu(h);press('Fit portable stove')
 if(!s.stove||g.scrap!==6||g.parts!==2||b.minutes!==t+25||houseStoveLeft(h))throw Error('Fit resources or time')
 t=b.minutes;press('Start stove');if(fuelIds().length||houseStoveLeft(h)!==90||b.minutes!==t+5)throw Error('Finite fuel/start')
 press('Prepare fish');t=b.minutes;const before=g.water,skill=skillCount('cooking');press('Cook fish')
 if(k.items['home-fish'].type!=='fishCooked'||k.items['home-fish'].until!==b.minutes+patterns.fishCooked[4]||g.water!==before-1||b.minutes!==t+20||houseStoveLeft(h)!==70||skillCount('cooking')!==skill+1)throw Error('Original fish recipe changed')
 press('Back to kitchen');const old=kitIds('pack').filter(id=>k.items[id].type==='stew').length;t=b.minutes;const w=g.water,food=g.food;press('Cook hot pot')
 if(kitIds('pack').filter(id=>k.items[id].type==='stew').length!==old+2||k.items['home-crop']||g.water!==w-1||g.food!==food-1||b.minutes!==t+15||houseStoveLeft(h)!==55)throw Error('Original hot pot recipe changed')
 k.items['home-fish2']={type:'fishRaw',place:'pack',left:0,until:b.minutes+200};s.stove.until=b.minutes+10;houseStoveMenu(h)
 if(houseStovePowered(h,20))throw Error('Power constraint')
 const p=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Prepare fish'));if(actions[p[1]])throw Error('Insufficient heat allows cook')
 s.stove.until=b.minutes+60;houseStoveMenu(h);press('Prepare fish');const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Cook fish'));const stale=actions[r[1]];at(-20,h.z);stale();if(k.items['home-fish2'].type!=='fishRaw')throw Error('Remote recipe allowed')
 at(-23.25,h.z-1.3);houseStoveMenu(h);press('Stop stove');if(houseStoveLeft(h))throw Error('Stop failed')
 save();menu();press('Continue sandbox');if(!firState(h).stove||houseStoveLeft(h)||firState(firHomes[1]).stove)throw Error('House stove saved wrong')
 create(true);start(true);if(houseCookNear(h)||firState(h).stove)throw Error('Legacy changed')
 console.log('Home Cookery: actual claimed counter installation, finite heat, existing fish and hot-pot costs, skill, power and remote rejection, address persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
