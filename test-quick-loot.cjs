const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1];const b=g.free
 const press=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable');actions[row[1]]()}
 g.food=1;g.water=1;g.scrap=0;b.stock[0]={food:3,water:2,scrap:1};const special=JSON.stringify(kitIds('t0')),when=b.minutes
 rummage(0);press('Take all supplies');if(!ui.innerHTML.includes('Heavy pack')&&loadUnits()+7>kitCapacity())throw Error('missing overload preview')
 press('Back to container');if(b.stock[0].food!==3||g.food!==1)throw Error('cancel mutated')
 press('Take all supplies');g.p=[0,0];press('Take all 6 supplies');if(b.stock[0].food!==3||g.food!==1)throw Error('moved-away confirmation accepted')
 g.p=[-8,-7.1];rummage(0);press('Take all supplies');b.stock[0].food=2;press('Take all 6 supplies');if(g.food!==1||b.stock[0].food!==2)throw Error('stale confirmation')
 press('Take all supplies');press('Take all 5 supplies')
 if(g.food!==3||g.water!==3||g.scrap!==1||packed(b.stock[0])||JSON.stringify(kitIds('t0'))!==special||b.minutes!==when)throw Error('ordinary supplies or special items')
 const h=firHomes[0],s=firState(h);let point
 for(let x=-25.7;x<=-18.3&&!point;x+=.2)for(let z=h.z-3.1;z<=h.z+3.1;z+=.2){g.p=[x,z];if(clear(x,z)&&sameFirSearch(8+h.id*5+2)){point=g.p.slice();break}}
 if(!point)throw Error('dresser unreachable')
 g.p=point;const before=s.revision||0;s.stock??={};s.stock[2]={food:2,water:1};firSearch({h,i:2});press('Take all supplies');press('Take all 3 supplies')
 if(g.food!==5||g.water!==4||packed(s.stock[2])||s.revision!==before+1)throw Error('Fir stock or visual revision')
 save();menu();actions[0]();if(g.food!==5||g.water!==4||packed(g.free.fir[0].stock[2]))throw Error('save ownership')
 console.log('Quick Loot finite counts, overload preview, cancel/moved/stale guard, Fir revision and save passed')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
