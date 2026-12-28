const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[-8,-7.1]
 const b=g.free,k=b.kit,id='dinerChairLeg',item=k.items[id],weight=k.weight
 if(item?.type!=='club'||item.place!=='t0'||item.left!==5||readyWeapon())throw Error('Starter gear must be finite and unequipped')
 const initial=JSON.stringify(g);firstDayPlan();if(ui.innerHTML.includes('Chair leg · Optional')||JSON.stringify(g)!==initial)throw Error('Unsearched loot was disclosed or modified')
 const pick=label=>{const i=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(x=>x[2].startsWith(label));if(!i||!actions[+i[1]])throw Error('Missing '+label);actions[+i[1]]()}
 pick('Open local diner');pick('Search pantry');pick('Take tinned meal');pick('Take clean water')
 const old=v,c=cursor,seed0=seed;cursor=-1;v=[];counterItems(0,-8,-8);const before=v.length;v=old;cursor=c
 firstDayPlan();if(!ui.innerHTML.includes('Chair leg · Optional')||!firstDayFacts().equipment.starterKnown||firstDayFacts().priority!=='Choose a short outing')throw Error('Actual discovered find not displayed')
 pick('Open local diner');pick('Search pantry');pick('Take chair leg');if(item.place!=='pack'||k.weight!==weight+1||readyWeapon()||ui.innerHTML.includes('Take chair leg'))throw Error('Take was not unique, finite or optional')
 cursor=-1;v=[];counterItems(0,-8,-8);if(v.length>=before||seed!==seed0)throw Error('Claimed find still drawn');v=old;cursor=c
 firstDayPlan();if(!ui.innerHTML.includes('Chair leg · Not equipped')||!firstDayFacts().equipment.starterCarried)throw Error('Unequipped gear not explained')
 fitItem(id,'Main');firstDayPlan();if(readyWeapon()!==item||firstDayFacts().equipment.held!=='Chair leg'||!ui.innerHTML.includes('Held tool'))throw Error('Held gear not actual')
 save();menu();actions[0]();if(g.free.kit.items[id].place!=='pack'||g.free.kit.slots.Main!==id||g.free.kit.items[id].left!==5)throw Error('Save changed inventory')
 delete g.free.starterFinds;delete g.free.kit.items[id];delete g.free.kit.slots.Main;prepare();if(g.free.kit.items[id])throw Error('Older saved pantry replenished')
 create(true);start(true);if(g.free.kit.items[id])throw Error('Legacy received new starter gear')
 console.log('First Hand: fresh-only finite optional gear, hidden until inspected, weight, actual render ownership, gear plan, save and legacy/older save parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
