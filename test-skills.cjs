const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path')
const base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const fixture="run(`{\n"+String.raw`
const story=JSON.stringify(read())
const choose=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]]);if(!row||!actions[row[1]])throw Error(prefix+' unavailable '+mode);actions[row[1]]()}
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1];g.hunger=g.thirst=0
if(skillCount('workbench')||skillMinutes('workbench',20)!==20)throw Error('new save default')
for(let i=0;i<6;i++){
 const k=g.free.kit;k.items['testcloth'+i]={type:'cloth',place:'pack',left:0};g.water++;g.hunger=g.thirst=0
 const before=g.free.minutes,kits=g.kits,water=g.water
 recalcKit();workbench(0);choose('Craft field dressing')
 if(g.free.minutes-before!==(i<5?20:18)||g.water!==water-1||g.kits!==kits+1||skillCount('workbench')!==i+1)throw Error('finite craft practice '+i)
}
const saved=skillCount('workbench');g.p=[0,0];workbench(0);if(actions[1]||skillCount('workbench')!==saved)throw Error('remote practice')
g.p=districts[8].slice(0,2);stream();g.p=crate(here());g.foes=[];g.scrap=1;g.water=2;const site=here()
fishingMenu(site);choose('Prepare fishing tackle');if(skillCount('fishing'))throw Error('gear is not catch')
for(let i=0;i<6;i++){
 g.free.minutes=(Math.floor(g.free.minutes/1440)+1)*1440+540;g.hunger=g.thirst=0;const before=g.free.minutes
 fishingMenu(site);choose('Fish ·')
 if(g.free.minutes-before!==(i<5?25:23)||skillCount('fishing')!==i+1)throw Error('fishing practice')
}
g.p=[-8,-7.1];stream();g.foes=[];g.water=10
for(let i=0;i<6;i++){
 const k=g.free.kit;k.items['testfish'+i]={type:'fishRaw',place:'pack',left:0,until:g.free.minutes+240}
 g.hunger=g.thirst=0;const before=g.free.minutes,water=g.water
 cookFish();choose('Cook fish')
 if(g.free.minutes-before!==(i<5?20:18)||g.water!==water-1||skillCount('cooking')!==i+1)throw Error('cook practice '+i)
}
save();menu();actions[0]();if(skillCount('workbench')!==6||skillCount('fishing')!==6||skillCount('cooking')!==6||JSON.stringify(read())!==story)throw Error('save/isolation')
fieldSkillsMenu();if(!ui.innerHTML.includes('Practised')||!ui.innerHTML.includes('10% time saving'))throw Error('menu')
delete g.free.skills;save();menu();actions[0]();if(skillMinutes('workbench',20)!==20)throw Error('legacy save')
console.log('Skills actual action accounting, practice thresholds, safety, save and legacy isolation passed')
`+"\n}`)"
new Function('require','console',prefix+'\n'+fixture)(require,console)
