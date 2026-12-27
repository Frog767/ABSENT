const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);const b=g.free;g.food=2;g.water=1;g.scrap=0;b.store.water=4;b.countyInteriors={2:{0:{water:3}}};const stock=JSON.stringify([g.food,g.water,g.scrap,b.store,b.countyInteriors])
 packGoalsMenu();choose('Set clean water');choose('5 carried');choose('Set tinned meal');choose('2 carried')
 if(packGoalStatus()!=='1/2 met'||packGoalValue('water')!==5||packGoalFacts().find(q=>q.key==='water').missing!==4||JSON.stringify([g.food,g.water,g.scrap,b.store,b.countyInteriors])!==stock)throw Error('Target mutated actual resources or incorrect')
 choose('Find clean water');if(!ui.innerHTML.includes('Pack goal · 4 still needed')||!ui.innerHTML.includes('7'))throw Error('Target did not filter ledger')
 choose('Back');g.water=5;packGoalsMenu();if(packGoalStatus()!=='2/2 met')throw Error('Live target not updated')
 choose('Set clean water');choose('Turn off');if(packGoalValue('water')||packGoalStatus()!=='1/1 met')throw Error('Off not cleared')
 save();menu();choose('Continue sandbox');if(packGoalValue('food')!==2||packGoalValue('water')!==0)throw Error('Goals not saved')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('Pack goals'))throw Error('Legacy changed')
 console.log('Pack Goals: actual carried counts, optional exact stored minimums, resource-filtered known ledger, no stock mutation, live target completion, reset and persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
