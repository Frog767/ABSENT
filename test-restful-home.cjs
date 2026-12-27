const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(h,x)=>{g.p=[x,h.z+.15*h.dir];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const h=firHomes[0],other=firHomes[1],s=firState(h),b=g.free;at(h,-23.5);s.door=s.window=s.locked=false;b.safehouse=h.id;g.scrap=4;b.kit.items.bed1={type:'cloth',place:'pack',left:0};b.kit.items.bed2={type:'cloth',place:'pack',left:0};recalcKit()
 houseBeddingMenu(h);if(houseBedNear(h))throw Error('Remote bed reach');const cost=clothIds().length;at(h,-20.5);if(!houseBedNear(h)||!clear(...g.p))throw Error('Bed approach blocked')
 houseBeddingMenu(h);const t=b.minutes;choose('Fit dry bedding');if(!s.bedding||g.scrap!==3||clothIds().length!==cost-2||b.minutes!==t+20||houseRestRate(h)!==1.3)throw Error('Incorrect physical fit')
 b.fatigue=80;g.hunger=10;g.thirst=10;b.minutes=420;b.rhea={arrives:470,work:true};b.noel={arrives:475,work:true}
 choose('Set bedside alarm');if(!ui.innerHTML.includes('Rhea arrives')||!ui.innerHTML.includes('Noel arrives')||!ui.innerHTML.includes('Morning check'))throw Error('Actual arrival times missing')
 choose('Prepared-bed power nap');if(!ui.innerHTML.includes('Fatigue 72%'))throw Error('Wrong improved fatigue forecast '+ui.innerHTML);choose('Sleep until')
 if(Math.abs(b.fatigue-(80-30*100/480*1.3))>1e-6||Math.abs(g.hunger-12.34)>1e-6||Math.abs(g.thirst-13.15)>1e-6||b.minutes!==450)throw Error('Rest rate or conserved needs wrong')
 at(h,-23.5);if(houseRestRate(h)!==1)throw Error('Remote bedding advantage');at(other,-20.5);const s2=firState(other);s2.door=s2.window=s2.locked=false;b.safehouse=1;if(houseRestRate(other)!==1||s2.bedding)throw Error('Bedding duplicated across address')
 at(h,-20.5);if(houseRestRate(h)!==1||!s.bedding)throw Error('Unclaimed bed should not grant rest')
 save();menu();choose('Continue sandbox');if(!firState(h).bedding||firState(other).bedding||g.free.safehouse!==1)throw Error('Bedding ownership lost')
 create(true);start(true);at(h,-20.5);const old=firState(h);old.door=old.window=false;g.free.safehouse=h.id;houseMenu(h);if(ui.innerHTML.includes('Prepared bed')||houseRestRate(h)!==1)throw Error('Legacy change')
 console.log('Restful home: physical bed, finite cloth/scrap fitting, 30% exact fatigue recovery and forecast, conserved needs, real resident alarm times, address ownership and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
