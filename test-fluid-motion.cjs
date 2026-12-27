const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[0,0];third=false;isoScale=1
 function trial(hz){
  indoorSpring=null;indoorFocusScale=1
  for(let i=0;i<hz*.2;i++)indoorFocusStep(1.23,1/hz)
  const position=indoorFocusScale,velocity=indoorSpring.velocity
  indoorFocusStep(1,0);if(indoorFocusScale!==position||Math.abs(indoorSpring.velocity-velocity)>1e-10)throw Error('Retarget lost velocity')
  for(let i=0;i<hz*.4;i++)indoorFocusStep(1,1/hz)
  const out=indoorFocusScale
  for(let i=0;i<hz*2;i++)indoorFocusStep(1,1/hz)
  if(indoorFocusScale!==1||isoScale!==1)throw Error('Focus failed to settle')
  return [position,velocity,out]
 }
 const trials=[40,60,90].map(trial);if(trials.some(t=>t.some((v,i)=>Math.abs(v-trials[0][i])>1e-10)))throw Error('Frame cadence changed spring')
 if(!(trials[0][0]>1&&trials[0][0]<1.23&&trials[0][1]>0))throw Error('Spring did not move smoothly')
 for(const q of [0,.1,.2,.5,.9,1]){const v=countySearchReach(q);if(v<0||v>1||!Number.isFinite(v))throw Error('Reach outside bounds')}
 if(countySearchReach(0)||countySearchReach(1)||countySearchReach(.5)!==1||Math.abs(countySearchReach(.1)-ease(.4))<.03)throw Error('Curves not actually distinct')
 g.p=[8,-7];g.quiet=true;g.foes=[];startSearch(1);const s=scouting,elapsed=s.seconds
 g.t=s.start+.1*elapsed;const pose=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)),original=countySearchReach
 countySearchReach=q=>ease(q*4)*ease((1-q)*5);if(pose===JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)))throw Error('Real rig ignored curves')
 countySearchReach=original;g.t=s.start+elapsed+.001;checkSearch();if(mode!=='loot'||scouting)throw Error('Search timing changed')
 create(true);start(true);if(Math.abs(countySearchReach(.1)-ease(.4))>1e-10)throw Error('Legacy pose changed')
 console.log('Fluid Motion: actual spring at 40/60/90 Hz, velocity continuity, bounded settle, actual changed search pose and unchanged duration/legacy passed.',trials)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
