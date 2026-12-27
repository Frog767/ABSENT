const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[0,0];g.foes=[];b.minutes=1080
 if(Object.values(soundMix).some(n=>n!==100)||mixGain('ambience')!==1)throw Error('Original default mix changed')
 const oldRain=seasonalRain(b.minutes),oldHear=movementHearingRange({p:[0,2]}),oldClock=b.minutes
 ambienceBus={gain:{value:1}};effectsBus={gain:{value:1}};const clip={volume:.24};uiClips.set('test',clip);annexDraft={volume:.12,paused:true,pause(){this.paused=true}};porchRain={paused:false,volume:.1,pause(){this.paused=true}};const voice={volume:1};linePlayer=voice;let howl=1;voiceHowl={volume(v){howl=v},unload(){}}
 setSoundMix('ambience',35);setSoundMix('effects',70);setSoundMix('dialogue',35)
 if(ambienceBus.gain.value!==.35||effectsBus.gain.value!==.7||Math.abs(clip.volume-.168)>1e-9||Math.abs(annexDraft.volume-.042)>1e-9||voice.volume!==.35||howl!==.35)throw Error('Actual independent bus/clip gain wrong')
 if(setSoundMix('effects',123)||setSoundMix('other',35))throw Error('Invalid mix accepted')
 if(seasonalRain(b.minutes)!==oldRain||movementHearingRange({p:[0,2]})!==oldHear||b.minutes!==oldClock)throw Error('Mix changed simulation')
 if(JSON.parse(localStorage.getItem('absent-sound-mix')).dialogue!==35)throw Error('Local sound preference lost')
 setSoundMix('ambience',0);if(ambienceBus.gain.value!==0||porchRain.volume!==0||!porchRain.paused||effectsBus.gain.value!==.7)throw Error('Ambient mute leaked')
 linePlayer=null;voiceHowl=null;annexDraft=porchRain=null;uiClips.delete('test');soundMixMenu();if(!ui.innerHTML.includes('Effects · 70%')||!ui.innerHTML.includes('Dialogue · 35%'))throw Error('Mix screen labels missing')
 console.log('Sound Balance: actual independent bus and existing clip levels, honest mute, device storage and simulation invariance passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
