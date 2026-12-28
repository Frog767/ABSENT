const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[18,4];g.dog=[18,4.98];const b=g.free
 b.penny={joined:true,follow:false,needs:{hunger:25,thirst:30}};b.tension=40
 const before={p:g.p.slice(),dog:g.dog.slice(),food:g.food,water:g.water,hp:g.hp,minute:b.minutes,tension:b.tension}
 if(pennyPauseReason())throw Error('Quiet bonded dog unavailable')
 fieldAction();pick('Sit with Penny')();const expected=tensionAfter(40,10,false,weatherSheltered(),false)-4
 if(!ui.innerHTML.includes('Field tension 40% → '+Math.round(expected)+'%')||!ui.innerHTML.includes('Penny · Hunger 25% · Thirst 31%'))throw Error('Actual forecast wrong')
 pick('Sit with Penny')()
 if(Math.abs(b.tension-expected)>.0001||b.minutes-before.minute!==10||b.penny.pauseNext!==b.minutes+180||g.hp!==before.hp||g.food!==before.food||g.water!==before.water||JSON.stringify(g.dog)!==JSON.stringify(before.dog)||JSON.stringify(g.p)!==JSON.stringify(before.p))throw Error('Finite quiet companionship altered supplies, injuries or position')
 if(pennyPauseReason()!=='Penny needs space'||Math.abs(countyDogNeeds().thirst-30.75)>.0001)throw Error('Cooldown or needs not real')
 save();menu();actions[0]();g.foes=[];if(pennyPauseReason()!=='Penny needs space')throw Error('Cooldown not persisted')
 g.free.penny.pauseNext=0;g.free.penny.needs.thirst=80;if(pennyPauseReason()!=='Offer supplies first')throw Error('Neglected animal benefit')
 g.free.penny.needs.thirst=20;g.foes=[{p:[18,3],hp:2}];if(pennyPauseReason()!=='Clear nearby danger')throw Error('Nearby danger allowed')
 g.foes=[];g.p=[20,1];if(pennyPauseReason()!=='Approach Penny')throw Error('Remote mind benefit')
 console.log('A Moment of Calm: actual finite elapsed time, precise field-clock forecast, unchanged supplies/health/position, animal needs, danger and persistent cooldown passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
