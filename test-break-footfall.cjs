const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[20,20];g.foes=[];g.grace=90;g.evade=0;g.noise=0;g.quiet=false;g.run=false;walking=false;const b=g.free
 let wet=-1,dry=-1;for(let t=0;t<10080;t+=5){const m=groundMoisture(t);if(m>.65&&rainMaskAt(t)===0&&wet<0)wet=t;if(m<.2&&rainMaskAt(t)===0&&dry<0)dry=t}
 const profiles=[infectedLungeProfile([20,20],dry),infectedLungeProfile([20,20],wet),infectedLungeProfile([0,20],wet),infectedLungeProfile([-8,-7.1],wet),infectedLungeProfile(countyDebrisPoint(3),wet)]
 if(profiles.map(x=>x.surface).join(',')!=='Dry natural ground,Wet natural ground,Road / path,Covered floor,Glass debris'||profiles[0].cutoff>=profiles[2].cutoff||profiles[1].cutoff<=profiles[2].cutoff||profiles[1].duration<=profiles[0].duration)throw Error('Surface cue profiles indistinct '+JSON.stringify(profiles))
 b.minutes=wet;const events=[],old=fx,oldAc=ac,oldNoise=textureNoise,oldBus=effectsBus,oldRandom=Math.random;let random=0
 const methods=arr=>({value:0,setValueAtTime(v,t){arr.push([v,t])},exponentialRampToValueAtTime(v,t){arr.push([v,t])},setTargetAtTime(v){this.value=v}})
 const node=()=>({connect(n){return n},disconnect(){this.gone=true},start(){},frequency:methods([]),gain:methods([]),Q:{value:0},pan:{value:0}})
 const envelopes=[]
 ac={currentTime:0,destination:node(),createBufferSource(){const row={frequency:[],gain:[],start:null};envelopes.push(row);return {...node(),start(...a){row.start=a}}},createBiquadFilter(){return {...node(),frequency:methods(envelopes.at(-1).frequency)}},createGain(){return {...node(),gain:methods(envelopes.at(-1).gain)}},createStereoPanner:node}
 textureNoise={};effectsBus=node();sound=true
 fx=(kind,f)=>{events.push(kind);if(kind==='lunge')old(kind,f)}
 Math.random=()=>{random++;return .5}
 const f={id:0,hp:2,p:[20,21],home:[20,21],angle:0,alert:5,wind:.03,charge:0,wait:0,react:0,seen:[20,20],motion:0}
 infected(f,.015);if(events.includes('lunge')||f.wind!==.015||f.charge)throw Error('Early lunge cue')
 infected(f,.02);const q=infectedLungeProfile(f.p),row=envelopes[0],track=[...audible].at(-1)
 if(events.filter(x=>x==='lunge').length!==1||f.wind||f.charge!==.19||row.frequency[0][0]!==q.cutoff||row.frequency[1][0]!==q.tail||row.gain[1][0]!==q.gain||row.start[2]!==q.duration||track.actor!==f||random||g.noise!==0)throw Error('Exact transition/envelope/spatial/RNG mismatch')
 infected(f,.02);if(events.filter(x=>x==='lunge').length!==1||Math.abs(f.charge-.17)>1e-8)throw Error('Repeated charge cue or altered timing')
 const count=envelopes.length;sound=false;old('lunge',f);if(envelopes.length!==count)throw Error('Mute ignored')
 sound=true;old('lunge',{id:1,p:[60,60]});if(envelopes.length!==count)throw Error('Distant actor cue')
 Math.random=oldRandom;fx=old;ac=oldAc;textureNoise=oldNoise;effectsBus=oldBus;audible.clear()
 create(true);start(true);if(infectedLungeProfile([20,20],dry)!==null)throw Error('Legacy profile')
 console.log('Break of Footfall: five exact surfaces, once at actual wind-to-charge, original charge timing, spatial output, RNG/AI independence, distance, mute and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
