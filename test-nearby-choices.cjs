const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,exact=false)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>(exact?r[2]===label:r[2].startsWith(label))&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.05];g.foes=[];g.cool=g.evade=0;b.security={condition:3,door:{closed:false,wear:0}};g.hunger=g.thirst=10
 const q=fieldLocalChoices();if(q[0]?.label!=='Diner door'||!q.some(x=>x.id==='diner')||fieldVerb()!=='Diner door')throw Error('Actual overlap not detected '+JSON.stringify(q))
 const raw=JSON.stringify(g);fieldPack();action('Nearby choices')();if(!ui.innerHTML.includes('Diner door · Current action')||!ui.innerHTML.includes('Nearby choices')||JSON.stringify(g)!==raw)throw Error('Preview changed state')
 const stale=action('Diner',true);g.p=[0,0];stale();if(mode!=='pack'||ui.innerHTML.includes('Choose the object you mean'))throw Error('Remote choice opened')
 g.p=[-8,-6.05];fieldLocalChoiceMenu();const danger=action('Diner',true);g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||fieldLocalChoices().length)throw Error('Threat bypass')
 g.foes=[];fieldLocalChoiceMenu();action('Diner door')();if(mode!=='house'||!ui.innerHTML.includes('Diner door')||b.security.door.closed)throw Error('Default door altered')
 fieldLocalChoiceMenu();action('Diner',true)();if(mode!=='diner'||JSON.stringify(g)!==raw)throw Error('Explicit alternative mutated gameplay')
 g.p=[0,0];if(fieldLocalChoices().length>=2)throw Error('Unrelated alternative leaked')
 create(true);start(true);if(fieldLocalChoices().length)throw Error('Legacy choices leaked')
 console.log('Nearby Choices: actual doorway and diner overlap, default preserved, no remote/danger/stale access, no mutation and legacy parity.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
