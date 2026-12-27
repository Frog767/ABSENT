const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);settings();const markup=ui.innerHTML
 for(const s of ['settings-shell','Survival controls','Camera and graphics','Sound and accessibility','Device checks','Quick field guide','Touch controls','Graphics','FXAA','Map Room language','Readable text'])if(!markup.includes(s))throw Error('Settings lost '+s)
 if(markup.includes('WASD or arrows move'))throw Error('Long instructions still block settings')
 choose('Quick field guide');for(const s of ['Move and look','Search and survive','Defend or escape','Keyboard','WASD or arrows','Back to settings'])if(!ui.innerHTML.includes(s))throw Error('Guide lost '+s)
 choose('Back to settings');const old=quality;choose('Graphics');if(quality===old)throw Error('Graphics handler lost')
 const active=lowProfileActive();choose('Touch controls');if(lowProfileActive()===active)throw Error('Control setting handler lost')
 choose('Back');if(mode!=='pack')throw Error('Back did not return to pack')
 menu();settings();choose('Back');if(mode!=='menu')throw Error('Title settings return lost')
 console.log('Field Settings: every original control preserved, grouped preferences, separated complete guide, real setting toggles and correct contextual Back passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
