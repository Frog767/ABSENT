const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7];g.foes=[];g.cool=g.evade=0;const before=JSON.stringify(g);firstDayPlan();const html=ui.innerHTML
 if(!html.includes('Next actions')||!html.includes('More actions')||!html.includes('action-dock')||!html.includes('Back to pack')||!html.includes('Resume')||JSON.stringify(g)!==before)throw Error('Missing action tabs or read-only state')
 const primary=html.slice(html.indexOf('field-next-tab'),html.indexOf('field-more-tab')),secondary=html.slice(html.indexOf('field-more-tab'),html.indexOf('action-dock')),dock=html.slice(html.indexOf('action-dock'))
 if(!primary.includes('Open local diner')||!primary.includes('Open map')||primary.includes('Review home materials')||!secondary.includes('Review home materials')||!dock.includes('Back to pack')||!dock.includes('Resume'))throw Error('Incorrect action grouping')
 b.security={condition:3,door:{closed:false,wear:0}};g.p=[-8,-6.1];firstDayPlan();if(!ui.innerHTML.includes('Review diner door')||!ui.innerHTML.includes('Door open'))throw Error('Actual door action lost')
 console.log('Focused Field Plan: original labels and actions retained, primary/secondary grouping, fixed Back/Resume, unchanged state.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
