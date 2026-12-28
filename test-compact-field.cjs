const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(6);g.p=[r.x,r.z];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=10;countyDoorWrite(r,true,0)
 const refuge=fieldCountyRefuge(b),returned=fieldCountyReturnTarget(),before=JSON.stringify(g),markup=fieldPackContextMarkup(refuge,null,returned)
 if((markup.match(/class="field-pack-context"/g)||[]).length!==1||!markup.includes('Nine Pines forester hut')||!markup.includes('30-minute rest available')||!markup.includes('Red Pine Diner')||!markup.includes((returned.direct/1000).toFixed(2)+' km direct · Four Corners')||markup.includes('<small>')||JSON.stringify(g)!==before)throw Error('Compact card omitted actual context or changed state')
 fieldPack();if(!ui.innerHTML.includes('Local refuge · Nine Pines forester hut')||!ui.innerHTML.includes('Plan county return ·')||!ui.innerHTML.includes('field-pack-context'))throw Error('Original pack actions absent')
 countyDoorWrite(r,false,0);const caution=fieldPackContextMarkup(fieldCountyRefuge(b),null,returned);if(!caution.includes('field-pack-context-row caution')||!caution.includes('Close or restore the door first'))throw Error('Actual warning hidden')
 g.p=[-8,-1.85];const local=fieldReturnTarget(),localMarkup=fieldPackContextMarkup(null,local,null);if(!localMarkup.includes('Remembered return guide')||!localMarkup.includes(local.direct+' m direct'))throw Error('Original local route absent')
 if(fieldPackContextMarkup(null,null,null)!=='')throw Error('Empty context clutters Field tab')
 console.log('Compact Field: one mixed-case card, exact physical refuge, route distance and caution, existing actions and no state change passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
