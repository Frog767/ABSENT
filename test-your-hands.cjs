const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true)
 if(mirrorTouch||touchStickSize!=='standard'||touchDeadzone!=='standard')throw Error('Default changed')
 const a=touchStickVector(16,0,100,'standard'),b=touchStickVector(24,0,150,'standard')
 if(Math.abs(a.x-b.x)>1e-8||a.y||b.y||Math.abs(a.x-(.5-.12)/.88)>1e-8)throw Error('Scaled input incorrect')
 if(touchStickVector(3,0,100,'standard').x!==0||touchStickVector(3,0,100,'fine').x<=0||touchStickVector(5,0,100,'steady').x!==0)throw Error('Deadzone options wrong')
 for(const preset of ['fine','standard','steady']){const q=touchStickVector(-20,40,100,preset);if(Math.abs(Math.hypot(q.x,q.y)-1)>1e-8||q.x>=0||q.y<=0)throw Error('Full magnitude/direction wrong')}
 stick.id=1;stick.x=.5;stick.y=.5;if(!setTouchPreferences('mirror',true)||stick.id!==null||stick.x||stick.y)throw Error('Held input not reset')
 setTouchPreferences('size','large');setTouchPreferences('deadzone','steady');if(setTouchPreferences('size','invalid'))throw Error('Invalid preference accepted')
 if(localStorage.getItem('absent-touch-mirror')!=='on'||localStorage.getItem('absent-touch-stick-size')!=='large'||localStorage.getItem('absent-touch-deadzone')!=='steady')throw Error('Local setting not stored')
 mirrorTouch=false;touchStickSize='small';touchDeadzone='fine';readTouchPreferences();if(!mirrorTouch||touchStickSize!=='large'||touchDeadzone!=='steady')throw Error('Preference restore failed')
 create(true);start(true);if(!mirrorTouch||touchStickSize!=='large'||touchDeadzone!=='steady')throw Error('Save mode reset preference')
 touchPreferencesMenu();if(!ui.innerHTML.includes('Action hand · Left')||!ui.innerHTML.includes('Stick size · Large')||!ui.innerHTML.includes('Steady response'))throw Error('Actual settings labels missing')
 console.log('Your Hands: original defaults, normalized movement at two stick sizes, three real deadzones, full deflection, held-input release, persisted preferences and cross-mode labels passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
