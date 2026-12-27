const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.quiet=false;g.run=false;g.stam=100;g.p=[20,20]
 let wet=-1,dry=-1;for(let t=0;t<10080;t+=5){const m=groundMoisture(t);if(m>.65&&rainMaskAt(t)===0&&wet<0)wet=t;if(m<.2&&rainMaskAt(t)===0&&dry<0)dry=t}
 const b=g.free;const envelopes=[];const oldAc=ac,oldNoise=textureNoise,oldBus=effectsBus
 const methods=(arr)=>({setValueAtTime:(v,t)=>arr.push([v,t]),exponentialRampToValueAtTime:(v,t)=>arr.push([v,t])})
 const passthrough={connect(){return this}}
 ac={currentTime:0,destination:passthrough,createBufferSource(){const row={frequency:[],gain:[],start:null};envelopes.push(row);return {connect(){return this},start(...a){row.start=a},buffer:null}},createBiquadFilter(){return {connect(){return this},Q:{value:0},frequency:methods(envelopes.at(-1).frequency)}},createGain(){return {connect(){return this},gain:methods(envelopes.at(-1).gain)}}}
 textureNoise={};effectsBus=passthrough;sound=true
 function capture(p,t,quiet=false,run=false){g.p=p;b.minutes=t;g.quiet=quiet;g.run=run;const profile=playerFootstepProfile(),hear=movementHearingRange({p:[p[0],p[1]+4]});fx('step');const row=envelopes.at(-1);if(row.frequency[0][0]!==profile.cutoff||row.frequency[1][0]!==profile.tail||row.gain[1][0]!==profile.gain||row.start[2]!==profile.duration||hear!==movementHearingRange({p:[p[0],p[1]+4]}))throw Error('Actual audio or AI separation');return profile}
 const d=capture([20,20],dry),w=capture([20,20],wet),road=capture([0,20],wet),inside=capture([-8,-7.1],wet),quiet=capture([20,20],wet,true),run=capture([20,20],wet,false,true)
 if(d.surface!=='Dry natural ground'||w.surface!=='Wet natural ground'||w.cutoff<=road.cutoff||d.cutoff>=road.cutoff||w.duration<=d.duration||inside.surface!=='Covered floor'||quiet.gain>=w.gain||run.gain<=w.gain)throw Error('Audio profiles not distinct')
 const count=envelopes.length;sound=false;fx('step');if(envelopes.length!==count)throw Error('Mute ignored');sound=true;ac=oldAc;textureNoise=oldNoise;effectsBus=oldBus
 create(true);start(true);if(playerFootstepProfile()!==null)throw Error('Legacy changed')
 console.log('Field Footfalls: actual procedural node envelopes, distinct dry/wet/road/floor/stance, mute and AI invariance passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
