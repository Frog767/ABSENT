'use strict'
// Original local audio, effects, mixing and acoustic declarations. Function declarations only.
function soundField(p){
 const x=p[0]-g.p[0],z=p[1]-g.p[1],a=third?yaw:Math.PI/4
 const d=Math.hypot(x,z),norm=Math.max(.85,d)
 const pan=(x*Math.cos(a)-z*Math.sin(a))/norm
 const rear=clamp01((x*Math.sin(a)+z*Math.cos(a))/norm)
 const hidden=d>1.2&&!sight(g.p,p)
 const level=(hidden?.39:1)*(1-.14*rear)/(1+.027*Math.max(0,d-1.5)**2)
 return {pan:Math.max(-1,Math.min(1,pan)),level,cut: hidden?460:9100-7200*rear}
}

function placeSound(track,instant){
 const {pan,level,cut}=soundField(track.actor.p)
 const apply=(param,value)=>{
  if(instant)param.value=value
  else param.setTargetAtTime(value,ac.currentTime,.022)
 }
 if(track.stereo)apply(track.stereo.pan,pan)
 apply(track.volume.gain,level)
 apply(track.tone.frequency,cut)
}

function updateFieldAudio(){
 updateRainAudio();updateCountyStoveAudio()
 if(!audible.size)return
 for(const track of audible){
  if(!sound||mode!=='play'||track.owner!==g||ac.currentTime>=track.end){
   track.volume.disconnect()
   audible.delete(track)
  }else if(ac.currentTime>=track.next){
   placeSound(track,false)
   track.next=ac.currentTime+.04
  }
 }
}

function mixGain(key){return (soundMix[key]??100)/100}

function audioMixOutput(key){return (key==='ambience'?ambienceBus:effectsBus)||ac?.destination}

function applySoundMix(){
 if(ambienceBus)ambienceBus.gain.value=mixGain('ambience')
 if(effectsBus)effectsBus.gain.value=mixGain('effects')
 for(const clip of uiClips.values())clip.volume=.24*mixGain('effects')
 if(annexDraft)annexDraft.volume=.12*mixGain('ambience')
 if(porchRain){rainNext=0;if(!mixGain('ambience')){porchRain.volume=0;porchRain.pause()}}
 if(linePlayer)linePlayer.volume=mixGain('dialogue')
 if(voiceHowl?.volume)voiceHowl.volume(mixGain('dialogue'))
}

function setSoundMix(key,value){
 if(!Object.hasOwn(soundMix,key)||!mixLevels.includes(value))return false
 soundMix[key]=value;try{localStorage.setItem('absent-sound-mix',JSON.stringify(soundMix))}catch{}applySoundMix();return true
}

function soundMixMenu(){
 const rows=[['Back to settings',settings]]
 for(const [key,label] of [['ambience','Ambience'],['effects','Effects'],['dialogue','Dialogue']]){
  rows.push([label+' · '+soundMix[key]+'%',()=>soundMixChannel(key,label)])
 }
 show('settings','<small>Blackwater County · Local audio</small><h2>Sound balance</h2><p>Choose individual levels for rain, wind and shelter ambience; footsteps, impacts and interface effects; or the existing voiced dialogue. The master sound and dialogue mute switches still apply. The mix has no effect on what infected hear, resource use or other survival rules.</p>',rows)
}

function soundMixChannel(key,label){
 show('settings','<small>Sound balance · '+safe(label)+'</small><h2>'+safe(label)+' volume</h2><p>Current '+soundMix[key]+'%. The original level is 100%.</p>',[['Back to sound balance',soundMixMenu],...mixLevels.map(n=>[n+'%'+(soundMix[key]===n?' · Selected':''),n===soundMix[key]?null:()=>{setSoundMix(key,n);soundMixChannel(key,label)}])])
}

function spatialOutput(gain,actor,end,bus='effects'){
 const stereo=ac.createStereoPanner?.(),tone=ac.createBiquadFilter(),volume=ac.createGain()
 tone.type='lowpass';tone.Q.value=-3
 const channel={actor,owner:g,stereo,tone,volume,end,next:ac.currentTime+.04}
 placeSound(channel,true)
 gain.connect(tone).connect(volume)
 if(stereo)volume.connect(stereo).connect(audioMixOutput(bus))
 else volume.connect(audioMixOutput(bus))
 audible.add(channel)
}

function playerFootstepProfile(p=g?.p,minutes=g?.free?.minutes){
 if(!isCountySandbox()||!p||!Number.isFinite(minutes))return null
 const base=g.quiet?.032:.13,runBoost=running()&&!g.quiet?1.15:1
 if(rainCoveredPoint(p))return {surface:'Covered floor',cutoff:355,tail:82,duration:.115,gain:base*.88*runBoost}
 if(countyDebrisAt(p))return {surface:'Glass debris',cutoff:940,tail:145,duration:.145,gain:base*runBoost}
 const natural=countyNaturalGround(p)
 if(!natural)return {surface:'Road / path',cutoff:680,tail:74,duration:.125,gain:base*runBoost}
 const wet=clamp01((groundMoisture(minutes)-.2)/.65),mix=(a,b)=>a+(b-a)*natural
 return {surface:wet>.5?'Wet natural ground':'Dry natural ground',cutoff:mix(680,430+680*wet),tail:mix(74,90+100*wet),duration:mix(.125,.14+.045*wet),gain:base*runBoost*countyMovementSurfaceFactor(p,minutes)}
}

// Audible contact of the infected's feet at the actual wind-to-lunge
// transition. This is an effects-only cue, not a new AI observation.
function infectedLungeProfile(p,minutes=g?.free?.minutes){
 if(!isCountySandbox()||!p||!Number.isFinite(minutes))return null
 if(rainCoveredPoint(p))return {surface:'Covered floor',cutoff:560,tail:105,duration:.145,gain:.23}
 if(countyDebrisAt(p))return {surface:'Glass debris',cutoff:1650,tail:330,duration:.185,gain:.27}
 const natural=countyNaturalGround(p)
 if(!natural)return {surface:'Road / path',cutoff:1050,tail:170,duration:.155,gain:.26}
 const wet=clamp01((groundMoisture(minutes)-.2)/.65),mix=(a,b)=>a+(b-a)*natural
 return {surface:wet>.5?'Wet natural ground':'Dry natural ground',cutoff:mix(1050,760+690*wet),tail:mix(170,190+160*wet),duration:mix(.155,.165+.022*wet),gain:.26*countyMovementSurfaceFactor(p,minutes)}
}

// Accessibility equivalent of a recent real exterior sound at the
// fitted Red Pine entrance. No position, count or unseen actor identity
// is retained; a silent actor cannot create a cue. Muting audio does not
// remove this optional door-menu reading, and it never feeds the AI.
function recordEntranceSound(kind,f){
 if(mode!=='play'||!isCountySandbox()||!['tread','snarl','lunge'].includes(kind)||!f?.hp||!g.foes?.includes(f)||!redPineDoorNear()||!redPineDoorState()?.closed)return
 const [x,z]=redPineDoorPoint
 if(g.p[1]>=z-.52||f.p[1]<=z+.54||dist(f.p,[x,z])>5.2||dist(g.p,f.p)>6)return
 const level=soundField(f.p).level,peak=kind==='tread'?(f.alert?.195:.107):kind==='snarl'?.42:infectedLungeProfile(f.p)?.gain
 // Match the existing source and spatial attenuation; extremely
 // attenuated sounds do not create captions. No source location is kept.
 if(!Number.isFinite(peak)||peak*level<.025)return
 entranceSoundMemory={owner:g,door:g.free.security.door,at:clock,minute:g.free.minutes,kind:kind==='tread'?'steps':'movement'}
}
function entranceSoundCue(){
 const q=entranceSoundMemory
 if(!q||!isCountySandbox()||q.owner!==g||q.door!==g.free.security?.door||!redPineDoorNear()||!redPineDoorState()?.closed||g.p[1]>=redPineDoorPoint[1]-.52||clock<q.at||clock-q.at>6||g.free.minutes<q.minute||g.free.minutes-q.minute>4)return ''
 return q.kind==='steps'?'Recent exterior footsteps were audible near the entrance.':'Recent exterior movement was audible near the entrance.'
}
function fx(kind,f){
 recordEntranceSound(kind,f)
 if(!sound||!ac||!textureNoise||!mixGain('effects'))return
 const rustle=kind==='rustle',foot=kind==='tread',shutter=kind==='shutter',lunge=kind==='lunge'
 if((foot||lunge)&&(!f?.p||dist(g.p,f.p)>13))return
 const scuff=foot&&f.id===2&&Math.floor(((f.motion||0)+f.id)/Math.PI)%2===1
 const wetStep=foot&&g.free&&wetSurfaceStep(f.p,g.free.minutes)
 const playerStep=kind==='step'&&!f?playerFootstepProfile():null,launch=lunge?infectedLungeProfile(f.p):null
 if(lunge&&!launch)return
 const t=ac.currentTime,voice=kind==='snarl',stone=kind==='stone',hit=kind==='impact',dur=launch?.duration??playerStep?.duration??(shutter?.46:scuff?.21:foot?.135:rustle?.38:voice?.55:hit?.17:.125)
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=textureNoise
 filter.type=voice||stone||rustle||shutter?'bandpass':'lowpass';filter.Q.value=shutter?3.6:stone?8:voice?4:1.8
 filter.frequency.setValueAtTime(launch?.cutoff??playerStep?.cutoff??(shutter?2550:scuff?1460:foot?(wetStep?1140:650):rustle?1850:stone?3600:voice?590-47*f.id:hit?1200:nearby()>=0?330:680),t)
 filter.frequency.exponentialRampToValueAtTime(launch?.tail??playerStep?.tail??(shutter?570:scuff?350:foot?112:rustle?540:stone?1450:voice?170:74),t+dur)
 gain.gain.setValueAtTime(.001,t)
 gain.gain.exponentialRampToValueAtTime(launch?.gain??playerStep?.gain??(shutter?.23:foot?(f.alert?.195:.107):rustle?(g.quiet?.055:.26):stone?.73:voice?.42:hit?.38:g.quiet?.032:.13),t+(voice?.079:.008))
 gain.gain.exponentialRampToValueAtTime(.001,t+dur)
 src.connect(filter).connect(gain)
 if(f)spatialOutput(gain,f,t+(stone?.22:dur))
 else gain.connect(audioMixOutput('effects'))
 // Do not draw from gameplay randomness for the additional effect.
 const offset=launch?((Math.abs((f.id||0)*.31+f.p[0]*.017+f.p[1]*.043+(g.free.minutes||0)*.013))%1.8):Math.random()*1.8
 src.start(t,offset,dur)
 if(stone){
  for(const delay of [.105,.17]){
   const bounce=ac.createBufferSource()
   bounce.buffer=textureNoise;bounce.connect(filter)
   gain.gain.setValueAtTime(.17,t+delay)
   gain.gain.exponentialRampToValueAtTime(.001,t+delay+.042)
   bounce.start(t+delay,.7+delay,.044)
  }
 }
}

function audio(){try{if(!ac){ac=new AudioContext();ambienceBus=ac.createGain();effectsBus=ac.createGain();ambienceBus.gain.value=mixGain('ambience');effectsBus.gain.value=mixGain('effects');ambienceBus.connect(ac.destination);effectsBus.connect(ac.destination);let n=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;let source=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.frequency.value=900;wind=ac.createGain();wind.gain.value=.04;textureNoise=n;source.buffer=n;source.loop=true;source.connect(filter).connect(wind).connect(ambienceBus);source.start()}if(sound)ac.resume();else{ac.suspend();for(const clip of uiClips.values())clip.pause();if(porchRain)porchRain.pause();if(annexDraft)annexDraft.pause()}}catch{}}

function uiClip(name,extension='wav'){
 if(!sound||!mixGain('effects')||typeof Audio!=='function')return
 try{let clip=uiClips.get(name);if(!clip){clip=new Audio('vendor/'+name+'.'+extension);clip.volume=.24*mixGain('effects');uiClips.set(name,clip)}clip.currentTime=0;clip.play().catch(()=>{})}catch{}
}

function countyAcousticProfile(){
 const normal={rain:1,wind:1,kind:'Outside'}
 if(!isCountySandbox()||g.free.cellarSession)return normal
 const r=countyRoomInterior()
 if(r){
  if(!r.roofed)return {rain:.88,wind:.78,kind:'Damaged roof'}
  const sealed=countyDoorState(r).closed&&(!countyHatchPoint(r)||!countyHatchState(r).open)
  return sealed?{rain:.46,wind:.33,kind:'Secured roof'}:{rain:.68,wind:.55,kind:'Open shelter'}
 }
 const h=firInside(g.p),s=h&&firState(h)
 if(h)return s&&!s.door&&!s.window?{rain:.46,wind:.33,kind:'Secured house'}:{rain:.68,wind:.55,kind:'Open house'}
 // The original Four Corners roofs already shelter the player from
 // weather. Use that exact physical roof footprint for ambience too;
 // a real shut entrance or shutter reduces leakage, never to silence.
 const local=sites.findIndex(([x,z])=>Math.abs(g.p[0]-x)<2.84&&Math.abs(g.p[1]-z)<2.84)
 if(local===0)return redPineDoorState()?.closed?{rain:.58,wind:.43,kind:'Red Pine · Shut entrance'}:{rain:.72,wind:.55,kind:'Red Pine · Open entrance'}
 if(local===2)return g.free.garageShutter?.installed&&g.free.garageShutter.closed?{rain:.56,wind:.42,kind:'Garage · Lowered shutter'}:{rain:.72,wind:.55,kind:'Garage · Open entrance'}
 return local>=0?{rain:.72,wind:.55,kind:'Town roof'}:normal
}

function countyStoveAudioSource(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const r=countyRoomAt(here().site)
 if(!r||countyStoveLeft(r)<=1e-7)return null
 const p=countyStovePoint(r),d=dist(g.p,p)
 return d<9?{p,d,site:r.site}:null
}

function updateCountyStoveAudio(){
 if(!sound||!mixGain('ambience')||mode!=='play'||!ac||!textureNoise||ac.state==='suspended')return
 if(stoveAudioOwner!==g){stoveAudioOwner=g;stoveAudioNext=clock}
 const actor=countyStoveAudioSource();if(!actor||clock<stoveAudioNext)return
 stoveAudioNext=clock+1.05+hash(actor.site,Math.floor(clock))*.8
 try{
  const t=ac.currentTime,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  src.buffer=textureNoise;filter.type='bandpass';filter.Q.value=.85;filter.frequency.value=850
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.026,t+.09);gain.gain.exponentialRampToValueAtTime(.001,t+.50)
  src.connect(filter).connect(gain);spatialOutput(gain,actor,t+.53,'ambience');src.start(t,hash(actor.site,Math.floor(t*17))*1.6,.55)
 }catch{}
}

function updateAnnexAmbience(){if(typeof Audio!=='function')return;const open=sound&&mixGain('ambience')>0&&mode==='play'&&!!g?.free?.cellarSession?.annex;if(!open){if(annexDraft&&!annexDraft.paused)annexDraft.pause();return}if(clock<draftNext)return;draftNext=clock+.4;try{if(!annexDraft){annexDraft=new Audio('vendor/annex-draft-loop.wav');annexDraft.loop=true;annexDraft.volume=.12*mixGain('ambience')}if(annexDraft.paused&&!annexDraft._pending){annexDraft._pending=true;annexDraft.play().then(()=>{if(!sound||mode!=='play'||!g?.free?.cellarSession?.annex)annexDraft.pause()}).catch(()=>{draftNext=clock+1}).finally(()=>{annexDraft._pending=false})}}catch{}}

function updateRainAudio(){
 updateAnnexAmbience()
 if(typeof Audio!=='function')return
 const level=sound&&mode==='play'&&g?.free&&!g.free.cellarSession?Math.max(0,seasonalRain(g.free.minutes)-.36)*countyAcousticProfile().rain:0
 if(!level||!mixGain('ambience')){if(porchRain&&!porchRain.paused)porchRain.pause();return}
 if(clock<rainNext)return;rainNext=clock+.35
 try{if(!porchRain){porchRain=new Audio('vendor/rain-porch-loop.mp3');porchRain.loop=true}
 const target=Math.min(.20,level*.23)*mixGain('ambience'),former=porchRain.volume;porchRain.volume=porchRain.paused||!isCountySandbox()?target:Math.min(1,Math.max(0,former+(target-former)*.62));if(porchRain.paused&&!porchRain._pending){porchRain._pending=true;porchRain.play().then(()=>{if(!sound||mode!=='play')porchRain.pause()}).catch(()=>{rainNext=clock+1}).finally(()=>{porchRain._pending=false})}
 }catch{}
}

function note(f,d=.4,vol=.055){if(!ac||!sound||!mixGain('effects'))return;let o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;o.connect(a).connect(audioMixOutput('effects'));a.gain.setValueAtTime(vol,ac.currentTime);a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}

const ABSENT_AUDIO_BUILD="4380-1"
//# sourceMappingURL=../tools/toolchain/audio-runtime-v1.js.map
