const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=80;g.p=[0,0];third=false;isoScale=1;indoorFocusOn=true;indoorFocusScale=1
 if(indoorFocusTarget(g.p,true,false)!==1)throw Error('Outside scale altered')
 const h=firHomes[1];g.p=[-22,h.z];if(indoorFocusTarget(g.p,true,false)!==1.23||indoorFocusTarget(g.p,false,false)!==1.12||indoorFocusTarget(g.p,true,true)!==1)throw Error('Indoor focus classification wrong')
 let t=indoorFocusStep(1.23,.05);if(!(t>1&&t<1.23))throw Error('Camera transition snapped')
 for(let i=0;i<100;i++)indoorFocusStep(1.23,.02)
 if(indoorFocusScale!==1.23||isoZoomFor()!==1.23||isoScale!==1)throw Error('Indoor zoom changed saved scale')
 enterCellar(h);if(indoorFocusTarget(g.p,true,false)!==1.38||indoorFocusTarget(g.p,false,false)!==1.2)throw Error('Cellar focus missing')
 isoScale=1.85;if(isoZoomFor(1.38)!==1.85)throw Error('Zoom not bounded')
 indoorFocusToggle();if(indoorFocusTarget(g.p,true,false)!==1||localStorage.getItem('absent-indoor-focus')!=='off')throw Error('Disable preference missing')
 indoorFocusToggle();g.p=[cellarOrigin[0],cellarOrigin[1]+2.3];leaveCellar();g.p=[0,0];for(let i=0;i<100;i++)indoorFocusStep(indoorFocusTarget(g.p,true,false),.02)
 if(indoorFocusScale!==1||isoScale!==1.85||indoorFocusTarget(g.p,true,false)!==1)throw Error('Outdoor preference changed')
 create(true);start(true);g.p=[-22,h.z];if(indoorFocusTarget(g.p,true,false)!==1)throw Error('Legacy camera changed')
 console.log('Close Quarters: physical indoor and cellar focus, orientation/third-person isolation, smooth easing, max zoom and persistent opt-out passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
