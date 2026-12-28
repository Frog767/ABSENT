const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[0,0];cx=0;cz=0;stream();g.foes=[];g.grace=90;g.cool=g.evade=0
 const target=localWalkTarget('point-2'),destination=normalizedTownTarget(...target.p),normal=townRoute(...destination,true),p=normal.find(q=>dist(g.p,q)>4.5&&dist(g.p,q)<7&&sight(g.p,q))
 if(!p||!normal.length)throw Error('No actual clear direct route fixture')
 const oldVisibility=visible;visible=()=>true;g.foes=[{p:p.slice(),home:p.slice(),hp:2,id:0,angle:0,wait:0,alert:0}]
 const raw=JSON.stringify(g),q=localWalkThreats();if(q.length!==1||JSON.stringify(g)!==raw)throw Error('Observed actor or read-only snapshot wrong')
 const cautious=townRoute(...destination,true,q);if(JSON.stringify(cautious)===JSON.stringify(normal)||cautious.some(o=>dist(o,p)<3-1e-7)||cautious.some(o=>!clear(...o))||JSON.stringify(g)!==raw)throw Error('Actual cautious guide did not avoid observed buffer')
 if(localWalkThreatEdge(0,0,.5,0,[[0,0]])||!localWalkThreatEdge(.5,0,0,0,[[0,0]])||!localWalkThreatEdge(3,0,2.5,0,[[0,0]]))throw Error('Inside outward escape or buffer entry wrong')
 visible=()=>false;if(localWalkThreats().length||JSON.stringify(townRoute(...destination,true,localWalkThreats()))!==JSON.stringify(normal))throw Error('Out-of-view enemy leaked')
 visible=()=>true;const oldSight=sight;sight=()=>false;if(localWalkThreats().length)throw Error('Occluded enemy leaked');sight=oldSight
 selectLocalWalk(target.id,...target.p,target.label);const direct=localWalkPlot();if(direct.cautious||direct.observed)throw Error('Ordinary guide altered')
 map();tap('Use cautious walking guide');const plot=localWalkPlot();if(!b.localWalkCautious||!plot.cautious||plot.observed!==1||!ui.innerHTML.includes('currently visible infected')||!ui.innerHTML.includes('not a safety guarantee')||JSON.stringify(g.p)!=='[0,0]')throw Error('Actual cautious map control or state wrong')
 tap('Return');if(!localWalkGuide?.cautious||JSON.stringify(g.p)!=='[0,0]')throw Error('Guide auto movement or not active')
 save();menu();tap('Continue sandbox');if(!g.free.localWalkCautious||g.free.localWalk!=='point-2'||!localWalkGuide?.cautious)throw Error('Cautious mode not persisted')
 clearLocalWalk();if(g.free.localWalk||g.free.localWalkCautious||path.length)throw Error('Clear left cautious mode')
 visible=oldVisibility;create(true);start(true);if(localWalkThreats().length)throw Error('Legacy changed')
 console.log('Cautious Walk: original actual collision grid, visible-only exclusion, outward exit from buffer, no hidden enemy or movement, actual map toggle and saved mode passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
