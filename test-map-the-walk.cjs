const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90
 selectLocalWalk('point-2',0,0,'');const guide=localWalkGuide,original=path
 const snapshot=JSON.stringify(g),points=JSON.stringify(path)
 const preview=localWalkPlot()
 if(!preview||preview.partial||preview.metres<=preview.direct||JSON.stringify(preview.points)!==points||preview.points===original)throw Error('Preview route mismatch')
 if(JSON.stringify(g)!==snapshot||localWalkGuide!==guide||path!==original)throw Error('Read-only preview mutated live state')
 const html=chart(preview);if(!html.includes('data-town-route')||!html.includes('data-town-destination')||!html.includes('planned walking guide to GARAGE'))throw Error('Missing real map guide')
 map();if(!ui.innerHTML.includes('along the marked walk')||!ui.innerHTML.includes('m direct')||path.length||g.free.localWalk!=='point-2')throw Error('Missing map detail or unexpected move')
 fieldPack();const fromModal=localWalkPlot();if(JSON.stringify(fromModal.points)!==points||path.length)throw Error('Preview from menu did not preserve transient path')
 play();g.p=[-8,-7];g.free.security={door:{closed:true,wear:0}};play();const partial=localWalkPlot()
 if(!partial.partial||partial.points.some(q=>!clear(...q))||partial.metres>=partial.direct||!chart(partial).includes('stroke-dasharray="4 5"'))throw Error('Blocked door preview dishonest')
 map();if(!ui.innerHTML.includes('to reachable approach · Access may be blocked'))throw Error('Missing partial disclosure')
 clearLocalWalk();if(localWalkPlot()||chart().includes('data-town-route'))throw Error('Unexpected map route after clearing')
 create(true);start(true);if(localWalkPlot()||chart().includes('data-town-route')||!chart().includes('font:18px'))throw Error('Legacy map changed')
 console.log('Map the Walk: pure actual geometry preview, actual path distance/direct, modal independence, blocked boundary, clear and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
