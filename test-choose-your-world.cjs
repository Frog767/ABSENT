const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 menu();for(const [name,hint] of Object.entries(menuModeHints)){
  if(!ui.innerHTML.includes('aria-label="'+name+'"')||!ui.innerHTML.includes(hint))throw Error('Missing mode description '+name)
 }
 create(true,true);start(true,true);g.name='County Lee';g.free.minutes=1560;g.food=2;save()
 create(true);start(true);g.name='Classic Lee';g.free.minutes=600;g.food=4;save()
 const countyBefore=JSON.stringify(read(sandboxSlot)),legacyBefore=JSON.stringify(read(wildSlot))
 menu();if(!ui.innerHTML.includes('County · Day 2 · 02:00')||!ui.innerHTML.includes('Classic · Day 1 · 10:00'))throw Error('Wrong saved checkpoint caption')
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(q=>q[2]===label);if(!row)throw Error('Missing '+label);actions[row[1]]()}
 pick('Continue sandbox · County Lee');if(!isCountySandbox()||g.food!==2||g.free.minutes!==1560)throw Error('County action changed')
 menu();pick('Continue survival · Classic Lee');if(isCountySandbox()||g.food!==4||g.free.minutes!==600)throw Error('Classic action changed')
 if(JSON.stringify(read(sandboxSlot))!==countyBefore||JSON.stringify(read(wildSlot))!==legacyBefore)throw Error('Menu altered separate slots')
 console.log('Choose Your World: exact mode labels, actual separate checkpoint captions/actions and unchanged save slots.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
