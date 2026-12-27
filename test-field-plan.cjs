const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.p=[-8,-7.1];g.grace=90
 const initial=JSON.stringify(g),f=firstDayFacts();if(!f.dinerHere||f.pantryOpened||f.pantryStock!==null||f.priority!=='Check the diner pantry'||f.needs.food!==g.food||f.needs.water!==g.water)throw Error('Initial local facts wrong')
 firstDayPlan();if(!ui.innerHTML.includes('Not checked')||!ui.innerHTML.includes('Open local diner')||JSON.stringify(g)!==initial)throw Error('Reading plan changed state or revealed unknown stock')
 const pick=label=>{const i=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(x=>x[2].startsWith(label));if(!i||!actions[+i[1]])throw Error('Missing '+label);actions[+i[1]]()}
 pick('Open local diner');pick('Search pantry');pick('Take tinned meal');pick('Take clean water');firstDayPlan()
 const after=firstDayFacts();if(!after.pantryOpened||after.pantryStock.food!==2||after.pantryStock.water!==1||after.needs.food===f.needs.food||after.needs.water===f.needs.water||after.priority!=='Choose a short outing')throw Error('Actual known supplies/priority wrong')
 const snapshot=JSON.stringify(g);firstDayPlan();if(snapshot!==JSON.stringify(g))throw Error('Read-only plan mutated')
 g.foes=[{p:g.p.slice(),hp:2}];firstDayPlan();if(firstDayFacts().priority!=='Make distance'||ui.innerHTML.includes('Open local diner'))throw Error('Danger plan incorrect')
 g.foes=[];g.p=[25,25];b.minutes=1200;firstDayPlan();if(firstDayFacts().priority!=='Find shelter'||ui.innerHTML.includes('Open local diner'))throw Error('Remote night plan incorrect')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('First day plan'))throw Error('Legacy tutorial leaked')
 console.log('Field Plan: actual local unknown/known pantry, fresh provisions, read-only state, danger/remote navigation and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
