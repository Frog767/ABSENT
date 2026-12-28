const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;b.rounds=[1,2,3,4,5,6,7,0,0];b.minutes=600;g.foes=[];g.cool=g.evade=0;g.p=districts[8].slice(0,2);g.food=g.water=4
 g.p=traveler();cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.deals[8]=true
 const row=()=>roadsideInvitationRows(8)[0],state=JSON.stringify(g)
 if(row()[0]!=='Offer Len a bed'||typeof row()[1]!=='function'||JSON.stringify(g)!==state)throw Error('Safe local invitation missing')
 const stale=row()[1];g.foes=[{p:[g.p[0]+1,g.p[1]],hp:1}];if(row()[0]!=='Offer Len a bed · Nearby danger'||row()[1])throw Error('Danger reason wrong')
 trade();if(!ui.innerHTML.includes('Nearby danger'))throw Error('Actual dialogue hid danger reason');stale();if(b.len)throw Error('Stale guarded invite recruited')
 g.foes=[];const near=g.p.slice();g.p=[near[0]+5,near[1]];if(row()[0]!=='Offer Len a bed · Approach again when calm'||row()[1])throw Error('Distance reason wrong');g.p=near
 b.lenLeft={day:dayNumber(),arrives:b.minutes-1};if(row()[0]!=='Len needs time before returning'||row()[1])throw Error('Return cooldown wrong');delete b.lenLeft
 if(row()[0]!=='Offer Len a bed')throw Error('Reapproach not restored');row()[1]();if(!ui.innerHTML.includes('First breakfast')||b.len)throw Error('Original invite forecast changed')
 g.p=districts[7].slice(0,2);g.p=traveler();cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.deals[7]=true
 const dee=()=>roadsideInvitationRows(7)[0];if(dee()[0]!=='Fit a spare cot at Red Pine'||dee()[1])throw Error('Cot reason wrong');b.deeCot=true;if(dee()[0]!=='Offer Dee a cot'||!dee()[1])throw Error('Dee existing choice missing')
 b.dee={arrives:b.minutes+120};if(roadsideInvitationRows(7).length)throw Error('Duplicate resident invite')
 create(true);start(true);g.deals[8]=true;g.p=districts[8].slice(0,2);g.free.rounds[8]=0;g.p=traveler();g.foes=[{p:g.p.slice(),hp:1}];if(roadsideInvitationRows(8).length)throw Error('Legacy danger row changed')
 console.log('A Safe Invitation: real local danger/distance/cot/cooldown reasons, guarded original choices, duplicate and legacy parity.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
