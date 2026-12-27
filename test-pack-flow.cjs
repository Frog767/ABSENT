const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.free.kit.items.flowHammer={type:'hammer',place:'pack',left:9};g.food=3;recalcKit();pack()
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 packFilterQuery='hammer';packFilterKind='Tools'
 const card=packItemRows().find(r=>r[0].includes('data-pack-key="flowHammer"'));card[1]();choose('Back to pack')
 if(mode!=='pack'||packFilterQuery!=='hammer'||packFilterKind!=='Tools'||!ui.innerHTML.includes('Clear filters'))throw Error('Direct card did not return to pack')
 panelTabs['pack-shell']=1;fitItem('flowHammer','Main');const slot=packSlotRows().find(r=>r[0].includes('<small>Main</small>'));slot[1]();choose('Back to pack')
 if(mode!=='pack'||panelTabs['pack-shell']!==1)throw Error('Equipment did not return to original tab')
 panelTabs['pack-shell']=0;const stack=packItemRows().find(r=>r[0].includes('data-pack-key="stack:food"'));stack[1]();if(ui.innerHTML.includes('Back to inventory'))throw Error('Duplicate wrong back route');choose('Back to pack')
 if(g.food!==3||g.free.kit.items.flowHammer.place!=='pack')throw Error('Navigation changed ownership')
 packScrollByTab.set(0,190);play();pack();if(packFilterQuery||packFilterKind!=='All'||packScrollByTab.size||panelTabs['pack-shell']!==0)throw Error('Fresh pack visit not clean')
 gearMenu('Tools');itemMenu('flowHammer','Tools');choose('Back');if(mode!=='gear'||gearLastGroup!=='Tools')throw Error('Detailed inventory lost category')
 console.log('Pack Flow: actual source routes, old detailed inventory, clean new session, no item ownership changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
