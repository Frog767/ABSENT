const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.grace=60;g.scrap=12;g.water=4;const b=g.free,k=b.kit,h=firHomes[0],s=firState(h)
 for(let i=0;i<7;i++)k.items['bench-cloth'+i]={type:'cloth',place:'pack',left:0};recalcKit()
 const at=(x,z)=>{g.p=[x,z];cx=x;cz=z;g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 at(-23.10,h.z);s.door=s.window=s.locked=false;b.safehouse=h.id
 if(!houseTableNear(h)||houseBenchAccess(h))throw Error('Table physical state')
 let n=clothIds().length,t=b.minutes;houseWorkbenchMenu(h);press('Fit work table')
 if(!s.worktable||!houseBenchAccess(h)||g.scrap!==10||clothIds().length!==n-1||b.minutes!==t+25)throw Error('Table fit material/time')
 const kits=g.kits,skill=skillCount('workbench');n=clothIds().length;t=b.minutes;const water=g.water
 press('Craft field dressing');if(g.kits!==kits+1||g.water!==water-1||clothIds().length!==n-1||b.minutes!==t+20||skillCount('workbench')!==skill+1)throw Error('Recipe differs from original')
 const count=kitIds('pack').filter(id=>k.items[id].type==='satchel').length;n=clothIds().length;t=b.minutes;const metal=g.scrap
 press('Craft canvas pack');if(kitIds('pack').filter(id=>k.items[id].type==='satchel').length!==count+1||clothIds().length!==n-2||g.scrap!==metal-1||b.minutes!==t+35)throw Error('Pack recipe')
 k.items.satchel.left=1;workbench(0,null,h);n=clothIds().length;press('Patch canvas pack');if(k.items.satchel.left<=1||clothIds().length!==n-1)throw Error('Existing pack patch')
 const before=g.kits;const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Craft field dressing'));const stale=actions[row[1]]
 at(-20,h.z);if(houseBenchAccess(h))throw Error('Remote access');stale();if(g.kits!==before)throw Error('Stale remote craft')
 at(-23.10,h.z);movePiece(h,4);press('Slide table');if(!s.moved[4]||!s.worktable)throw Error('Moved table lost worktable')
 at(-25.2,h.z+.9);if(houseBenchAccess(h))throw Error('Old footprint remained usable')
 at(-23.1,h.z+2.7);if(!houseBenchAccess(h))throw Error('Moved physical table no longer works')
 save();menu();press('Continue sandbox');at(-23.1,h.z+2.7);if(!firState(h).worktable||!houseBenchAccess(h))throw Error('Worktable not saved')
 create(true);start(true);if(houseBenchAccess(h))throw Error('Legacy altered')
 console.log('Shelter Worktable: finite fit, actual original recipes and skill, real moved table access, remote stale rejection and saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
