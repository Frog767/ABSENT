const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);actions[row[1]]()}
 create(true,true);start(true,true);const b=g.free,w=countyContactWindow(2),room=countyRoomAt(2)
 b.minutes=(w.first-1)*1440+420;b.nextRain=(w.first-1)*1440+1080;g.p=[room.x+.82,room.z-2.14];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()
 const rec=countyContactRecord(2,true);rec.invited=true;rec.trust=2;rec.waitUntil=dayNumber()+3;b.medCot=true;b.rations={enabled:true};b.store.food=0;b.store.water=1
 const q=countyInvitationQuote(2,rec,b);if(q.arrival!==b.minutes+90||q.at!==w.first*1440+480||q.before!==1||q.after!==2||q.shortFoodBefore!==1||q.shortFoodAfter!==2||q.shortWaterBefore!==0||q.shortWaterAfter!==1)throw Error('First post-arrival table incorrect '+JSON.stringify(q))
 countyContactTalk();const raw=JSON.stringify(g);pick('Invite Rhea');if(b.rhea||rec.recruited||JSON.stringify(g)!==raw||!ui.innerHTML.includes('Room at the table'))throw Error('Quote recruited or paid')
 pick('Back to conversation');if(b.rhea||rec.recruited)throw Error('Cancel recruited')
 pick('Invite Rhea');b.store.food=1;pick('Confirm invitation');if(b.rhea||rec.recruited||!ui.innerHTML.includes('Room at the table'))throw Error('Stale stock accepted without new quote')
 const at=b.minutes,stocks=JSON.stringify(b.store);pick('Confirm invitation');if(!b.rhea||b.rhea.arrives!==at+90||!rec.recruited||JSON.stringify(b.store)!==stocks||b.minutes!==at)throw Error('Confirmed actual arrival wrong or paid')
 advanceField(90);if(b.rhea.arrives||b.rhea.day!=null||!tableForecast(b).rows.some(r=>r.name==='Rhea'))throw Error('Arrival before/after breakfast ordering wrong')
 for(const [key,site,duration,offer,confirm,deal] of [['len',8,90,'Offer Len a bed','Invite Len to Red Pine','Help Len home'],['dee',7,120,'Offer Dee a cot','Invite Dee to Red Pine','Trade for a meal']]){
  create(true,true);start(true,true);const c=g.free;g.foes=[];g.cool=0;g.evade=0;g.grace=60;c.deeCot=true;c.rounds=Array.from({length:9},(_,i)=>(9+i-site)%9);c.store.food=0;c.store.water=1;g.food=5;g.water=5
  g.p=districts[site].slice(0,2);g.p=traveler();cx=g.p[0];cz=g.p[1];stream();g.foes=[]
  if(!canTalk())throw Error('County '+key+' traveler unreachable')
  trade();pick(deal);pick(offer)
  const before=residentInvitationForecast(key,duration,c)
  if(c[key]||before.after!==before.before+1||!ui.innerHTML.includes('First breakfast'))throw Error('Missing actual forecast '+key)
  pick('Not now');if(c[key])throw Error('Cancelled '+key+' recruited')
  pick(offer);c.store.food=2;pick(confirm);if(c[key]||!ui.innerHTML.includes('First breakfast'))throw Error('Stale '+key+' quote accepted')
  const now=c.minutes,stock=JSON.stringify(c.store);pick(confirm);if(c[key]?.arrives!==now+duration||c.minutes!==now||JSON.stringify(c.store)!==stock||visiting(site))throw Error('Invalid '+key+' confirmation')
 }
 console.log('Room at the Table: first post-arrival breakfast, actual stock/shortage, cancel, stale review, explicit arrival and future care passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
