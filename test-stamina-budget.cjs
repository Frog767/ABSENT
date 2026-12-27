const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.hunger=g.thirst=0;g.p=[0,0];g.cool=g.evade=g.swing=g.brace=0;g.stam=10
 k.items.w={type:'bar',place:'pack',left:20};k.slots.Main='w';recalcKit();g.food=20
 const q=staminaActionState('strike');if(q.cost!==strikeCost()||q.cost!==19||q.missing!==9||q.ready)throw Error('Actual overloaded weapon cost wrong')
 const held=g.stam,clock=b.minutes;fight();if(g.stam!==held||!msg.includes('Need 9 more stamina'))throw Error('Denied action spent resource or wrong shortfall')
 shove();if(g.stam!==held||!msg.includes('Need 14 more stamina'))throw Error('Shove shortfall wrong')
 dodge();if(g.stam!==held||!msg.includes('Need 8 more stamina'))throw Error('Dodge shortfall wrong')
 g.food=0;g.hunger=80;b.fatigue=75;const rate=staminaRecoveryRate(),expected=5*(hurtPart('ribs')?.6:1)*(fever()?.5:1)*(kitWeather()?.83:1)*.75
 if(Math.abs(rate-expected)>1e-9||!staminaReviewText().includes('Recovery')||b.minutes!==clock)throw Error('Recovery formula or read-only note wrong')
 showStaminaCosts=false;play();hud();if($('strike').textContent!=='Strike')throw Error('Default HUD changed')
 toggleStaminaCosts();if(!showStaminaCosts||localStorage.getItem('absent-stamina-costs')!=='on')throw Error('Action cost preference not stored')
 play();hud();if(!$('strike').textContent.includes(' · '+strikeCost())||!$('dodge').textContent.includes('18'))throw Error('Actual cost display wrong')
 fieldPack();if(!ui.innerHTML.includes('stamina/sec')&& !staminaReviewText().includes('stamina/sec'))throw Error('Condition recovery unavailable')
 create(true);start(true);g.foes=[];g.stam=1;g.cool=0;fight();if(msg!=='Catch your breath')throw Error('Legacy changed')
 console.log('Stamina Budget: true changing load/equipped action cost, exact denied shortfall and no spending, shared recovery formula, default/opt-in HUD and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
