const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const h=firHomes[0],s=firState(h),b=g.free;at([-23.25,h.z-1.3]);s.door=s.window=s.locked=false;b.safehouse=h.id;s.stove={until:b.minutes+50};b.wetness=80;g.hunger=10;g.thirst=10
 const t=b.minutes;houseStoveMenu(h);choose('Dry clothing');if(!ui.innerHTML.includes('80% → 56%')||!ui.innerHTML.includes('Clothing wetness 56%'))throw Error('Wrong quote: '+ui.innerHTML)
 choose('Dry clothing');if(b.minutes!==t+20||houseStoveLeft(h)!==30||Math.abs(b.wetness-56)>1e-6||Math.abs(g.hunger-11.56)>1e-6||Math.abs(g.thirst-12.1)>1e-6)throw Error('Drying not finite or exact')
 s.stove.until=b.minutes+19;if(heatDryReady(n=>houseStovePowered(h,n)))throw Error('Insufficient heat allowed')
 at([-8,-8]);b.mech={installed:true,until:b.minutes+30};b.cookPower=true;powerAvailable(20);poweredKitchen();choose('Dry clothing');choose('Dry clothing');if(Math.abs(b.wetness-32)>1e-6||powerLeft(b)!==10)throw Error('Red Pine drying wrong')
 if(wetnessAfter(80,0,20,true,false)!==71||wetnessAfter(80,0,20,true,false,heatedDryRate)!==56)throw Error('Normal wetness changed')
 if(heatDryReady(()=>true)&&!weatherSheltered())throw Error('Outdoor drying allowed')
 save();menu();choose('Continue sandbox');if(Math.abs(g.free.wetness-32)>1e-6||powerLeft()!==10)throw Error('Drying persistence lost')
 create(true);start(true);at([-8,-8]);g.free.mech={installed:true,until:g.free.minutes+30};g.free.cookPower=true;g.free.wetness=80;poweredKitchen();if(ui.innerHTML.includes('Dry clothing'))throw Error('Legacy feature leaked')
 console.log('Dry Shelter: exact powered local and diner drying, time/needs/finite heat, original passive drying, low-power rejection and offline state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
