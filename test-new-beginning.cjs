const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);$('name').value='Old survival';start(true);save();const other=JSON.stringify(read(wildSlot));menu()
 create(true,true);$('name').value='Original';start(true,true);save();const old=JSON.stringify(read(sandboxSlot));menu()
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 create(true,true);$('name').value='New survivor';$('coat').selectedIndex=4;$('complexion').selectedIndex=3;$('headwear').selectedIndex=2;$('sandboxCareer').selectedIndex=2
 if(!ui.innerHTML.includes('setup-form')||!ui.innerHTML.includes('setupAppearance'))throw Error('Missing compact setup')
 choose('Move in');if(!ui.innerHTML.includes('Replace this saved run?')||JSON.stringify(read(sandboxSlot))!==old)throw Error('New run replaced without confirmation')
 choose('Back to setup');if($('name').value!=='New survivor'||$('coat').selectedIndex!==4||$('complexion').selectedIndex!==3||$('headwear').selectedIndex!==2||$('sandboxCareer').selectedIndex!==2)throw Error('Draft lost')
 choose('Move in');choose('Keep existing run');if(JSON.stringify(read(sandboxSlot))!==old||JSON.stringify(read(wildSlot))!==other)throw Error('Cancel changed saved data')
 create(true,true);$('name').value='New survivor';$('coat').selectedIndex=4;choose('Move in');choose('Replace saved run')
 if(g.name!=='New survivor'||g.coat!==4||JSON.stringify(read(wildSlot))!==other||JSON.stringify(read(sandboxSlot))===old)throw Error('Explicit replacement or other save isolation failed')
 console.log('New Beginning: compact setup, exact draft restoration, explicit same-mode replacement, preserved cancellation and other save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
