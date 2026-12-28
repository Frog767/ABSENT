const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[-8,14]
 const b=g.free;b.garageShutter={installed:true,closed:true,placement:'garage-v2'}
 selectLocalWalk('point-2',0,0,'');const guide=localWalkGuide
 if(!guide.partial||!path.length||guide.approachNoted)throw Error('Missing genuine partial route')
 const p=guide.end.slice(),minutes=b.minutes,stock=JSON.stringify(b.stock);g.p=p.slice();updateLocalWalk()
 if(path.length||!guide.approachNoted||!b.localWalk||msg!=='Route stops here · Access may be blocked'||dist(g.p,p)>0||b.minutes!==minutes||JSON.stringify(b.stock)!==stock)throw Error('Partial arrival notice, route, state')
 msg='different';updateLocalWalk();if(msg!=='different'||b.localWalk!=='point-2')throw Error('Repeated partial notice or target loss')
 b.garageShutter.closed=false;play();if(localWalkGuide.partial||localWalkGuide.approachNoted||!path.length)throw Error('Opened approach still partial')
 g.p=[-8,9];updateLocalWalk();if(b.localWalk||path.length||msg!=='Arrived · GARAGE')throw Error('Real arrival should clear')
 create(true);start(true);if(localWalkGuide&&localWalkPartialNotice(localWalkGuide))throw Error('Legacy partial event')
 console.log('At the Threshold: real partial route end once, retained target, unchanged state, reopened route and real arrival passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
