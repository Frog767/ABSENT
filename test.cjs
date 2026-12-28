const fs=require('fs'),vm=require('vm')
const src=fs.readFileSync('vendor/game-core-v1.js','utf8')
const noop=()=>true, fake=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const elements={},data={}
const ctx={atob,setTimeout,clearTimeout,setImmediate,clearImmediate,window:{addEventListener:noop},document:{getElementById:id=>elements[id]??={style:{},setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),getContext:()=>fake,value:'Lee',selectedIndex:0}},console,performance,innerWidth:1000,innerHeight:650,devicePixelRatio:1,onblur:null,onkeydown:null,onkeyup:null,onresize:null,requestAnimationFrame:noop,localStorage:{setItem:(k,v)=>data[k]=v,getItem:k=>data[k]}}
const spoken=[]
ctx.SpeechSynthesisUtterance=class{constructor(text){if(!text)throw Error('empty speech');this.text=text}}
ctx.window.speechSynthesis={getVoices:()=>[{name:'Samantha',lang:'en-US'},{name:'Daniel',lang:'en-US'}],speak:u=>spoken.push(u),cancel:noop}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync('vendor/game-libs-v8.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/rain-collector-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/field-assets-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/props-v2.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/annex-layout-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/mechanics-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/workshop-rules-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/garden-props-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/hdri-samples-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/storage-models-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/pile-index-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/comfort-props-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/garage-props-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/annex-geometry-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/annex-nav-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/annex-guide-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/field-guide-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/field-objectives-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/objective-engine-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/community-ai-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/local-ai-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/particle-ecs-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/wildlife-client-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/lab-nature-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/food-data-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/climate-data-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/terrain-data-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/industry-art-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/dungeon-ruins-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/msdf-sign-glyphs-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/food-ships-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/farm-art-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/interior-survival-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/urban-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/wildlife-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/len-duty-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/bulletin-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/street-art-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/kaytools-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/kaydiner-city-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/zombie-idle-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/trees-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/kayforest-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/scan-props-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/ground-compressed-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/makehuman-head-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/modular-men-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/surface-atlas-v2.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/ui-assets-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/twgl-buffer-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/render-polish-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/atmosphere-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/map-overlays-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/fifth-interiors-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/motion-math-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/nearest-pile-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/world-shaders-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/actor-render-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/survival-clock-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/infected-ai-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/audio-runtime-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/field-planning-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/inventory-runtime-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/shelter-runtime-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('vendor/route-runtime-v1.js','utf8'),ctx)
vm.runInContext(src,ctx)
function run(s){return vm.runInContext(s,ctx)}
run(`create();start();actions[0]();actions[0]();g.p=[0,0];
function constRoute(){
 const plan=path.slice()
 pad.onpointerdown(event(50,50))
 for(let [x,z] of plan){
  for(let j=0;j<30&&dist(g.p,[x,z])>.06&&mode==='play';j++){
   const a=x-g.p[0],b=z-g.p[1],r=32/Math.hypot(a,b)
   if(g.foes.some(f=>f.hp&&dist(f.p,g.p)<1.95)&&!g.cool&&g.stam>14){fight();g.quiet=true}
   pad.onpointermove(event(50-a*r,50-b*r));update(.03)
   if(mode==="story"&&g.hp<3&&g.grace===4){actions[1]();g.quiet=true;pad.onpointerdown(event(50,50))}
  }
 }
 pad.onpointerup(event(50,50))
}
function event(x,y,id=1){return {pointerId:id,clientX:x,clientY:y,preventDefault:()=>{},button:0}}
pad.onpointerdown(event(50,50));update(.03);if(walking)throw Error('dead zone')
pad.onpointermove(event(82,50));update(.03);if(g.p[0]>=0||Math.abs(g.p[1])>.001)throw Error('direction')
pad.onpointerup(event(82,50,2));if(!stick.x)throw Error('second touch')
pad.onpointercancel(event(82,50));update(.03);if(walking)throw Error('cancel')
pad.onpointerdown(event(50,0));pack();play();update(.03);if(walking)throw Error('pause')
route(-8,-7);update(.03);if(walking)throw Error('unrequested movement')`)
if(!spoken[0].text.includes('diner'))throw Error('missing phone dialogue')
for(let job of [0,1])for(let open of [0,1])for(let broadcast of [0,1]){
run('create();$("job").selectedIndex='+job+';start();actions[0]();actions[0]();sneak()')
for(let i of [0,...(job?[2]:[]),3,0]){
run('route(sites['+i+'][0],sites['+i+'][1]+1);constRoute()')
console.log(i,run('[g.p,mode,g.stage,g.hp,verb()]'))
if(run('nearby()')!==i||run('mode')!=='play')throw Error('route')
if(run('g.stage')===0)run('interact();actions['+open+']();actions[0]();save();menu();actions[0]()')
else if(run('g.stage')==3)run('interact();actions['+job+']();actions['+broadcast+']();actions[0]()')
else run('interact()')
}
run('interact();actions['+open+']();if(!g.camp)throw Error("shelter")');
if(run('g.stage!=4||g.power!==true||g.events.length<4'))throw Error('ending')
}
run('g.hp=1;hurt();actions[0]();if(g.hp!=3)throw Error("retry");g.hard=true;g.hp=1;hurt();actions[0]();if(!g.legacy)throw Error("legacy");g.hp=1;hurt();if(!read().dead)throw Error("death")')
if(!spoken.find(u=>u.voice.name==='Daniel'))throw Error('casting')
run('voiceSetting()')
const count=spoken.length
run('say([["June","Test"]])')
if(spoken.length!==count)throw Error('mute')
console.log('Checks passed')
ctx.Audio=class{pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}}
run(`
voiceSetting()
for(const [role,line] of cast){
 playCast([[role,line]])
 if(linePlayer.src!=='voices/'+cast.findIndex(a=>a[1]===line)+'.mp3')throw Error('clip')
}
create();start();actions[0]()
if(linePlayer.src!=='voices/0.mp3')throw Error('opening')
actions[0]()
if(!linePlayer.paused)throw Error('skip')
g.p=[-8,-7];interact()
if(linePlayer.src!=='voices/1.mp3')throw Error('Ellis')
linePlayer.onended()
if(linePlayer.src!=='voices/2.mp3')throw Error('June')
actions[0]();actions[0]()
const initial=yaw
F.onpointerdown(event(0,0,7));F.onpointermove(event(100,0,7));F.onpointerup(event(100,0,7))
if(yaw===initial||look!==null)throw Error('camera')
toggleView()
if(third)throw Error('view toggle')
`)
console.log('Cast and camera checks passed')
// A saved day-zero survivor should enter the second chapter without losing the pack.
run(`
third=true;for(let choice=0;choice<3;choice++){
 create();start();actions[0]();actions[0]();g.p=[-8,-7];g.stage=4;g.camp=choice?'Clinic':'Refuge';g.power=true;g.events=['You broadcast the message.'];g.open=!!choice;g.tape=choice===2;g.parts=choice===2?1:0
 save();menu();actions[0]();interact();actions[0]()
 if(!g.night||!g.broadcast||goal()!=4)throw Error('legacy save')
 function visit(i){
 let target=points[i];route(target[0],target[1]+(i<4?1:0));constRoute()
 if(nearby()!==i||mode!=='play')throw Error('at '+g.p+' expected '+i+' found '+nearby()+' '+mode)
 interact()
 }
 visit(4);actions[0]()
 if(!g.dog)throw Error('penny')
 visit(5);actions[0]();actions[2]();actions[2]();actions[0]();actions[0]();actions[1]();actions[0]();actions[0]()
 if(!g.crossed||g.stage!==7)throw Error('dial')
 visit(6);actions[choice]();actions[0]()
 if(g.stage!==9||g.result!==['road','line','both'][choice])throw Error('ending mismatch')
 visit(0);actions[0]()
 if(read().stage!==10)throw Error('chapter 2 not saved')
}
`)
console.log('All three Last Stop branches passed')
run(`
create();start();actions[0]();actions[0]()
g.p=[-8,-7];g.stage=4;g.camp='Refuge';g.power=true;g.events=[];g.open=false
interact();actions[1]()
if(g.night||g.stage!==4)throw Error('unwanted time skip')
interact();actions[0]()
if(!g.night||g.broadcast)throw Error('private radio')
map();if(!chart().includes('BUS'))throw Error('map')
play()
g.p=points[7].slice(0,2);interact();actions[0]()
if(!read().photo)throw Error('post clue')
g.p=points[4].slice(0,2);interact();actions[1]()
if(g.dog||!g.noise||g.stage!==6)throw Error('spare key')
interact();actions[0]()
if(!read().dog)throw Error('second chance')
`)
console.log('Map, time skip, mailbox and spare key checks passed')
run(`
create();start();actions[0]();actions[0]()
zoom(12);if(boom!==7)throw Error('zoom')
zoom(-12);if(boom!==2.8)throw Error('zoom min')
g.p=[0,0];g.quiet=false;sprint();if(pace()<6)throw Error('run')
keys.w=true;update(.05);keys={};if(g.stam===100)throw Error('drain')
sneak();if(pace()>2||g.run)throw Error('quiet')
if(sight([-8,-7],[-12,-7]))throw Error('see through wall')
g.foes[0].p=[0,1];fight();for(let i=0;i<6;i++)update(.02);if(!g.foes[0].wait)throw Error('strike')
fight();for(let i=0;i<18;i++)update(.02);if(g.foes[0].hp)throw Error('down')
g.cool=0;dodge();if(!g.evade)throw Error('dodge')
for(let i=1;i<districts.length;i++){
 travel(i);actions[1]();cx=g.p[0];cz=g.p[1];stream()
 if(cells.size!==9||here().site!==i||!clear(...g.p)||!clear(...crate()))throw Error('stream '+i)
 g.p=crate();interact();actions[0]();if(!read().found[here().key])throw Error('crate')
}
travel(0);actions[1]();if(dist(g.p,[0,0])||clear(2501,0))throw Error('boundary')
`)
console.log('County streaming, supplies, movement, stealth and combat passed')
run(`
g.p=traveler();if(!canTalk())throw Error('Cal')
interact();actions[0]();actions[0]()
if(!g.deals[0])throw Error('Cal water')
travel(3);actions[1]();g.p=traveler();let before=g.kits
trade();actions[0]();actions[0]()
if(g.kits-before!==3||!read().deals[3])throw Error('Ruth')
g.hp=1;hurt();if(!g.foes)throw Error('respawn')
`)
console.log('Linked encounters passed')
run(`
for(let i=0;i<9;i++){
 travel(i);actions[1]();g.t=0
 let p=traveler()
 if(!clear(...p))throw Error('visitor blocked '+i)
 g.p=p
 if(!canTalk()||atBox())throw Error('visitor masked '+i)
 interact()
 if(mode!=='story')throw Error('missing visitor '+i)
 actions.at(-1)()
}
for(let x of [-2500,0,2500])for(let z of [-2500,0,2500]){
 g.p=[x,z];cx=x;cz=z;stream();spawn();if(!clear(x,z))throw Error('edge')
 for(let f of g.foes)if(!clear(...f.p))throw Error('spawn out of bounds')
}
`)
console.log('Edges and traveler interactions passed')
run(`
const priorSave=JSON.stringify(read())
function ticks(n){for(let i=0;i<n&&mode==='play';i++)update(.02)}
for(let n of [1,3]){
 training(n)
 let first=null
 for(let j=0;j<800&&mode==='play';j++){update(.02);if(g.hp<3&&!first)first=g.t}
 console.log('Stationary vs',n,'first contact',first,'end',g.t)
 if(!first||mode!=='result'||g.hp!==0)throw Error('pressure')
}
training(1);while(!g.foes[0].wind&&g.t<5)ticks(1)
if(!g.foes[0].wind)throw Error('no tell')
fight();ticks(7);fight();ticks(55)
if(mode!=='result'||g.hp!==3||g.hits!==2)throw Error('counter')
training(3);ticks(44);keys.s=1;keys.shift=1;ticks(85)
console.log('Breakaway',g.p, g.hp, g.foes.map(f=>dist(f.p,g.p)))
if(g.hp!==3||g.p[1]<9)throw Error('escape')
training(1);g.p=[-8,-3.5];let pursuer=g.foes[0];pursuer.p=[-4,-8];pursuer.seen=g.p.slice()
keys.w=1;ticks(50);keys={};ticks(50)
console.log('Diner escape',g.p,g.hp,pursuer.p)
if(nearby()!==0||g.hp!==3)throw Error('diner')
save();if(JSON.stringify(read())!==priorSave)throw Error('drill save')
`)
console.log('Encounter checks passed')
run(`
training(1)
keys.d=1;dodge();keys={}
if(g.dash[0]<.99)throw Error('instant dodge ignored new direction')
training(1);fight();keys.a=1;dodge();keys={};ticks(6)
if(!g.evade||g.dash[0]>-.99)throw Error('buffered dodge lost direction')
training(1);g.foes[0].p=[0,-1.3];fight();fight();ticks(26)
if(g.hits!==2)throw Error('rapid taps lost')
training(1);g.p=[60,0];ticks(1)
if(g.foes.length!==1)throw Error('drill replaced by campaign spawn')
menu()
if(JSON.stringify(read())!==priorSave)throw Error('save changed after touch tests')
`)
console.log('Fast directional input and drill isolation passed')
run(`
training(3)
g.foes.forEach((f,i)=>{f.p=[[-.61,-1],[.61,-1],[0,1]][i]})
shove();ticks(11)
if(!g.foes.slice(0,2).every(f=>f.hp===2&&f.recoil&&dist(g.p,f.p)>2)||g.foes[2].recoil||g.stam!==76)throw Error('shove cone')
training(1);g.foes[0].p=[0,-1.98];g.foes[0].wait=1;fight();ticks(5)
if(g.hits!==1||dist(g.p,g.foes[0].p)>1.4||g.p[1]<-.8)throw Error('strike contact')
training(1);g.p=[-4.5,-8];g.foes[0].p=[-6,-8];g.foes[0].wait=1;facing=Math.PI/2;fight();ticks(21);shove();ticks(9)
if(g.hits||g.foes[0].recoil||g.p[0]!==-4.5)throw Error('through wall')
training(1);g.foes[0].p=[0,-4];g.foes[0].seen=[0,-4];g.quiet=true;g.foes[0].angle=0;ticks(2)
if(!g.foes[0].search||dist(g.foes[0].seen,g.p)<3.99)throw Error('tracking unseen player')
training(1);g.hp=1;g.stam=5;shove();if(g.brace)throw Error('free shove')
for(let j=0;j<50;j++){
 g.stride=j*.15;g.blend=1;g.low=Math.sin(j*.1)**2;g.swing=.34*j/50;g.evade=.27*j/50
 for(let hero of [true,false]){
 const bones=poseRig(hero,hero?null:g.foes[0],true,0,0)
 if(bones.length!==13||!bones.flat(2).every(Number.isFinite))throw Error('bad skeleton')
 for(let i of [5,8])if(bones[i][0][2]<.09)throw Error('foot under ground')
 }
}
training(1);const sideBefore=shoulder;swapSide();swapSide();swapSide()
if(shoulder!==sideBefore)throw Error('camera cycle')
menu()
if(JSON.stringify(read())!==priorSave)throw Error('drill wrote campaign')
`)
console.log('Rig, strike range, shove, perception, camera and wall checks passed')
run(`
function pinFoes(spots){
 training(spots.length)
 g.foes.forEach((f,i)=>{f.p=spots[i].slice();f.wait=2})
}
pinFoes([[-1.1,0],[1.45,0]])
facing=Math.PI/2
pad.onpointerdown(event(82,50))
const strikeControl={button:0,target:{dataset:{i:'5'}},preventDefault(){}}
ui.onpointerdown(strikeControl)
pad.onpointerup(event(82,50));ticks(6)
if(g.foes[1].hp!==1||g.foes[0].hp!==2)throw Error('same-frame stick aim')
pinFoes([[0,-1],[1.25,0]])
fight();ticks(3);keys.d=1;fight();keys={};ticks(23)
if(!g.foes.every(f=>f.hp===1))throw Error('lost queued direction')
pinFoes([[1.4,0],[-1.4,0]]);keys.d=1;shove();keys={};ticks(6)
if(!g.foes[0].recoil||g.foes[1].recoil)throw Error('shove direction')
pinFoes([[0,-3]]);shove();ticks(2);fight();ticks(34)
if(g.chain!==1||g.queue||g.stam!==65)throw Error('lost follow-up during long recovery')
pinFoes([[0,-1]]);keys.w=1;ticks(22)
if(dist(g.p,g.foes[0].p)<.759||g.p[1]<-.25)throw Error('passed through infected')
dodge();ticks(16)
if(g.p[1]<-.25)throw Error('dodge clipped through body')
keys={d:1};ticks(16);if(g.p[0]<.8)throw Error('body blocked lateral escape')
for(const hz of [40,50,60,90,120]){
 training(1);dodge()
 for(let k=0;k<hz*.4;k++)update(1/hz)
 if(Math.abs(g.p[1]-2.02)>.0001)throw Error('frame-dependent evade '+hz)
}
pinFoes([[0,-1.3]]);fight();ticks(3);keys.d=1;dodge();keys={};ticks(6)
if(g.hits!==1||!g.evade||g.p[0]<=0)throw Error('evade cancelled impact')
training(1);g.p=[-4.5,-8];keys.a=1;dodge();ticks(17)
if(!clear(...g.p)||g.p[0]<-4.66)throw Error('evade through diner wall')
menu();if(JSON.stringify(read())!==priorSave)throw Error('new drills mutated save')
`)
console.log('Directional combat, follow-ups, body contact and dodge timing passed')
run(`
third=true;cx=cz=0;stream();practice();actions[2]()
if(!g.escape||!g.ready||!g.night||g.foes.length!==4||!g.foes.every(f=>clear(...f.p)))throw Error('escape setup')
ticks(250)
if(g.hp!==3||g.t!==0)throw Error('timer started early')
interact();ticks(500)
if(mode!=='result'||g.hp!==0)throw Error('unanswered call')
actions[0]()
if(g.hp!==3||!g.ready||g.t!==0)throw Error('retry')
g.foes.forEach(f=>{f.hp=0});keys.w=1;ticks(5)
if(mode!=='play')throw Error('escape awarded for kills')
for(let hz of [40,60,90]){
 training(4);sprint()
 pad.onpointerdown(event(72.63,27.37))
 for(let j=0;j<hz*8&&mode==='play';j++){
  if(g.p[0]<=-7.92)pad.onpointermove(event(82,50))
  else if(g.p[0]<=14.3)pad.onpointermove(event(50,18))
  update(1/hz)
 }
 if(mode!=='result'||g.hp!==3||g.hits||nearby()!==0||!g.foes.every(f=>f.hp===2))throw Error('clean escape '+hz)
}
menu();if(JSON.stringify(read())!==priorSave)throw Error('escape overwrote save')
`)
console.log('Breakaway start, loss, retry and three clean touch escapes passed')
run(`
third=true;cx=cz=0;stream()
// Check the approach from both sides of the diner threshold.
for(const sign of [1,-1]){
 training(3);g.p=[-8,sign>0?-6.25:-4.2];g.grace=5
 g.foes.forEach((f,i)=>{
  f.p=[-8,g.p[1]+sign*(.95+.81*i)];f.seen=g.p.slice();f.angle=sign>0?0:Math.PI
 })
 for(let n=0;n<100;n++){
  ticks(1)
  for(const f of g.foes){
   if(!clear(...f.p)||dist(f.p,g.p)<.759)throw Error('door overlap')
   for(const h of g.foes)if(h!==f&&dist(h.p,f.p)<.679)throw Error('crowd clipping')
  }
 }
}
training(1);g.foes[0].p=[-.95,0];g.foes[0].angle=0;g.foes[0].charge=.19;ticks(10)
if(g.hp!==3)throw Error('injured outside bite arc')
training(1);g.foes[0].p=[0,1.25];g.foes[0].angle=0;g.foes[0].charge=.19;ticks(10)
if(g.hp!==2)throw Error('direct bite failed')
pinFoes([[0,-.8],[0,-1.51]])
if(reachClear(g.foes[1]))throw Error('rear attacker can reach through front')
shove();ticks(18)
if(g.foes[1].force||dist(g.foes[0].p,g.foes[1].p)<.679)throw Error('shove tunneled')
let shoveAt
for(let hz of [30,40,50,60,90,120]){
 pinFoes([[0,-1]]);shove()
 for(let j=0;j<hz*.5;j++)update(1/hz)
 const distance=dist(g.p,g.foes[0].p)
 shoveAt??=distance
 if(distance<2.3||Math.abs(distance-shoveAt)>.001)throw Error('recoil at '+hz)
}
for(const hz of [40,50,60,90,120])for(const side of [-1,1]){
 training(1)
 const f=g.foes[0]
 for(let i=0;i<hz*3&&!(f.wind>0&&f.wind<=.18);i++)update(1/hz)
 if(!(f.wind>0))throw Error('no counter timing')
 pad.onpointerdown(event(50+32*side,50))
 dodge();pad.onpointerup(event(50+32*side,50))
 for(let i=0;i<hz*.4;i++)update(1/hz)
 if(counterTarget(null)!==f||$('strike').textContent!=='Strike'||!counterTarget(null)||$('strike').className==='opening')throw Error('missed sidestep '+hz)
 if(counterTarget(side>0?-Math.PI/2:Math.PI/2))throw Error('overrode contrary aim')
 fight()
 for(let i=0;i<hz&&mode==='play';i++)update(1/hz)
 if(mode!=='result'||g.counters!==1||g.hits!==1||g.hp!==3)throw Error('counter failed '+hz)
 if(!ui.innerHTML.includes('1 strike landed · 3 hearts left'))throw Error('counter summary')
}
for(const test of ['early','back','blocked','expired']){
 training(1);let f=g.foes[0]
 if(test==='blocked')g.p=[-4.5,-8]
 f.p=[g.p[0],g.p[1]-1.4];f.angle=Math.PI;f.wind=test==='early'?.42:.15
 if(test!=='back')keys.a=1
 dodge();keys={};ticks(test==='expired'?45:23)
 if(counterTarget(null)||$('strike').textContent==='Counter')throw Error('free counter '+test)
}
pinFoes([[0,-1.2]]);fight();ticks(12);keys.s=1;ticks(10)
if(facing!==0||g.p[1]<=0||yaw!==0)throw Error('backpedal lost target')
keys.shift=1;ticks(1)
if(Math.abs(facing)<3||yaw!==0)throw Error('sprint did not disengage')
training(3);g.foes[0].charge=.18;disperse(-5,6)
if(!clear(...g.foes[0].p)||g.foes[0].charge)throw Error('rest left attacker in wall')
for(let x of [-2500,0,2500])for(let z of [-2500,0,2500]){
 g.p=[x,z];cx=x;cz=z;stream();spawn()
 for(const f of g.foes)for(const h of g.foes)if(h!==f&&dist(f.p,h.p)<.84)throw Error('duplicate edge spawn')
}
menu();if(JSON.stringify(read())!==priorSave)throw Error('counter practice changed save')
`)
console.log('Door spacing, bite arc, recoil, timed counters, backpedal and spawn checks passed')
run(`
third=true;cx=cz=0;stream()
practice();actions[3]()
if(!g.infiltrate||!g.quiet||!g.ready||$('toss').hidden)throw Error('Hush setup')
ticks(55);if(g.t!==0)throw Error('Hush timer')
keys.d=1;ticks(260)
if(mode!=='result'||!g.spotted||!ui.innerHTML.includes('Spotted'))throw Error('walked through lookout')
actions[0]()
if(g.spotted||!g.ready||g.tosses)throw Error('Hush retry')
for(let hz of [40,60,90]){
 training(5)
 const mark=throwPoint()
 ui.onpointerdown({button:0,target:{dataset:{i:'8'}},preventDefault(){}})
 toss()
 if(g.tosses!==1||g.ready||!g.stone||dist(mark.p,g.stone.p)>.001)throw Error('stone input')
 for(let n=0;n<hz*1.4;n++){
  update(1/hz)
  if(g.t<.89&&g.foes.some(f=>f.checking))throw Error('heard unlanded stone')
 }
 if(!g.foes.every(f=>f.checking&&dist(f.seen,mark.p)<.001))throw Error('stone investigation')
 pad.onpointerdown(event(82,50))
 for(let j=0;j<hz*12&&mode==='play';j++){
  if(g.p[0]>=7.98)pad.onpointermove(event(50,18))
  update(1/hz)
 }
 if(mode!=='result'||g.spotted||g.hits||g.hp!==3||nearby()!==1||!ui.innerHTML.includes('Inside unseen'))throw Error('silent clinic route '+hz)
}
training(1);g.quiet=true;g.p=[-4.5,-8];yaw=Math.PI/2;toss()
if(g.stone||g.stoneReady)throw Error('threw through diner wall')
training(1);g.quiet=true;g.foes[0].p=[0,-4.95];g.grace=4
toss();ticks(46)
if(g.foes[0].checking||dist(g.foes[0].seen,g.p)>.01)throw Error('decoy overrode sight')
training(1);g.quiet=true;g.foes[0].p=[21,0];g.foes[0].alert=0;g.foes[0].home=[21,0]
toss();ticks(50);if(g.foes[0].checking)throw Error('decoy beyond hearing range')
training(5);toss();ticks(15);pack();const frozen=g.t
play();ticks(40)
if(g.t<=frozen||!g.stone.landed||!g.foes[0].checking)throw Error('paused throw')
resetMotion();if(g.stone||g.stoneReady)throw Error('stale throw after transition')
menu();if(JSON.stringify(read())!==priorSave)throw Error('stealth drill wrote save')
`)
console.log('Hush loss, retry, joystick escape, stone range, hearing, cover and save isolation passed')

run(`
for(const hz of [40,60,90]){
 training(5)
 toss()
 for(let i=0;i<2*hz;i++)update(1/hz)
 // Take the player out of hearing range. Both lookouts should eventually
 // return to their own routes, even after approaching the same point.
 g.p=[25,1]
 const searched=new Set(),returned=new Set()
 for(let i=0;i<29*hz;i++){
  update(1/hz)
  for(const f of g.foes){
   if(f.search&&f.checking)searched.add(f.id)
   if(f.returning) returned.add(f.id)
  }
 }
 if(searched.size!==2||returned.size!==2||g.foes.some(f=>f.checking||f.alert||f.returning||dist(f.p,f.home)>3.3))throw Error('patrol after stone '+hz)
}
menu()
`)
console.log('Both lookouts searched and returned to patrol at 40, 60 and 90 Hz')

run(`
third=true;cx=cz=0;stream()
for(const hz of [40,60,90,120])for(const side of [-1,1])for(const sprinting of [true,false]){
 training(1)
 const f=g.foes[0]
 for(let i=0;i<hz*3&&!(f.wind>0&&f.wind<=.22);i++)update(1/hz)
 if(!canSlip(f)||$('dodge').className==='timing')throw Error('rush telegraph')
 if(sprinting)sprint()
 // Fingers need not touch the stick and Dodge in the same frame.
 pad.onpointerdown(event(50+32*side,50))
 for(let j=0;j<Math.round(hz*.12);j++)update(1/hz)
 if(!sprinting&&Math.abs(facing)>.4)throw Error('guard turned away')
 const startX=g.p[0]
 ui.onpointerdown({button:0,target:{dataset:{i:'6'}},preventDefault(){}})
 pad.onpointerup(event(50+32*side,50))
 if($('dodge').className==='timing')throw Error('stale timing cue')
 for(let i=0;i<hz*.4;i++){
  update(1/hz)
  const pose=poseRig(true,null,false,g.p[0],gaitAngle)
  if(!pose.flat(2).every(Number.isFinite)||pose[5][0][2]<.09||pose[8][0][2]<.09)throw Error('invalid dodge pose')
 }
 if(sprinting){
  if(Math.abs((g.p[0]-startX)*side-2.02)>.001)throw Error('short sprint escape')
  continue
 }
 const to=Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1])
 if(Math.abs(angleGap(gaitAngle,to))>.09||yaw!==0||g.hp!==3)throw Error('missed guard turn')
 if(Math.abs(g.p[0]*side-2.02)>.001||$('strike').textContent!=='Strike'||!counterTarget(null)||$('strike').className==='opening')throw Error('stick lead overshot counter '+hz)
 const contact=f.p.slice()
 fight()
 for(let i=0;i<hz*.2;i++)update(1/hz)
 if(!g.flash||!g.contact||dist(g.contact,contact)>.001||g.counters!==1)throw Error('impact not at target')
}
training(1);g.foes[0].wind=.16;g.foes[0].p=[0,-1.25];g.stam=17;hud()
if($('dodge').className!=='spent')throw Error('unaffordable dodge cue')
g.stam=100;g.p=[-4.5,-8];g.foes[0].p=[-6,-8];hud()
if($('dodge').className==='timing')throw Error('cue through wall')
menu()
if(JSON.stringify(read())!==priorSave)throw Error('sidestep wrote campaign')
`)
console.log('Two-thumb timing, planted sidesteps, guard turns, sprint distance and impact placement passed')

run(`
third=true;cx=cz=0;stream()
for(let id=0;id<4;id++)for(let x of [-4,-12]){
 training(1)
 g.p=[19,0];g.quiet=true
 const f=g.foes[0]
 f.id=id;f.home=[x,-9];f.p=f.home.slice();f.alert=0;f.sound=[-8,-7]
 let searched=false,exited=false,home=false
 for(let j=0;j<1550;j++){
  update(.02)
  if(!clear(...f.p))throw Error('patrol crossed wall')
  if(f.search&&dist(f.p,[-8,-7])<.65)searched=true
  if(searched&&!f.alert&&f.p[1]>-4.65)exited=true
  if(exited&&!f.returning&&dist(f.p,f.home)<.8){home=true;break}
 }
 if(!home)throw Error('stranded inside diner '+id+' '+x)
}
menu()
`)
console.log('All four infected returned through the diner door to both sides of the building')

run(`
for(const hz of [40,60,90])for(const side of [-1,1])for(const perspective of [true,false]){
 training(1)
 third=perspective
 const angle=third?0:Math.PI/4,f=g.foes[0]
 f.p=[-Math.sin(angle)*3,-Math.cos(angle)*3];f.angle=angle+Math.PI
 for(let i=0;i<hz*3&&!canSlip(f);i++)update(1/hz)
 pad.onpointerdown(event(50+side*32,50));dodge();pad.onpointerup(event(50+side*32,50))
 fight()
 for(let i=0;i<hz*1.2&&mode==='play';i++)update(1/hz)
 if(mode!=='result'||g.hp!==3||g.counters!==1||g.hits!==1)throw Error('early buffered counter '+hz)
}
third=true
pinFoes([[2.36,0],[-1.15,0]])
const closing=g.foes[0]
closing.wait=0;closing.exposed=g.t+.59;closing.charge=.1;closing.angle=Math.PI/2
g.cool=.01;fight();update(.02)
if(!g.impact||g.lock!==1)throw Error('queued strike ignored available opponent')
pinFoes([[2.36,0]])
const rushing=g.foes[0]
rushing.wait=0;rushing.exposed=g.t+.59;rushing.charge=.1;rushing.angle=Math.PI/2
g.cool=.01;fight(Math.PI/2);update(.02)
if(!g.impact||g.attackDir!==Math.PI/2||g.queue)throw Error('delayed explicit direction')
menu()
`)
console.log('Buffered counters in both camera modes and immediate target selection passed')

run(`
for(const hz of [40,60,90]){
 training(2);g.p=[19,0];g.quiet=true
 const inside=[-8,-7],outside=[-8,-3]
 g.foes.forEach((f,i)=>{
  f.home=i?inside:outside;f.p=(i?outside:inside).slice()
  f.alert=.01;f.checking=true;f.angle=i?0:Math.PI;f.seen=f.p.slice()
 })
 const reached=new Set()
 for(let i=0;i<8*hz&&reached.size<2;i++){
  update(1/hz)
  if(dist(g.foes[0].p,g.foes[1].p)<.6799)throw Error('patrol overlap')
  for(const f of g.foes){
   if(!clear(...f.p))throw Error('patrol clipped door')
   if(dist(f.home,f.p)<.76)reached.add(f.id)
  }
 }
 if(reached.size!==2)throw Error('head-on patrols jammed at diner door')
}
menu()
if(JSON.stringify(read())!==priorSave)throw Error('patrol checks affected campaign')
`)
console.log('Opposing patrols passed through the same doorway without crossing bodies')

run(`
third=true;cx=cz=0;stream()
for(const hz of [40,60,90])for(let id=0;id<4;id++){
 training(1)
 const f=g.foes[0]
 f.id=id;f.p=[0,-8];f.angle=Math.PI
 let steps=0,frames=0,lunged=0,loaded=false
 for(let n=0;n<hz*6&&!f.wait;n++){
  const old=f.motion||0,p=f.p.slice(),charge=f.charge>0
  update(1/hz)
  const phase=(f.motion||0)-old
  if(phase*hz/Math.PI>4.3)throw Error('overfast stride')
  if(f.wind)loaded=true
  if(charge&&dist(f.p,p)>.001){
   if(!f.moving||phase<=0)throw Error('frozen rush')
   lunged+=phase
  }else if(f.moving&&f.blend>.98){steps+=phase/Math.PI;frames++}
  const bones=poseRig(false,f,f.moving,f.p[0],f.bodyAngle)
  if(!bones.flat(2).every(Number.isFinite)||bones[5][0][2]<.09||bones[8][0][2]<.09)throw Error('rush skeleton')
 }
 const cadence=steps*hz/frames
 if(!(cadence>3&&cadence<4)||!loaded||lunged<.8||g.hp!==2||!(f.follow>.4))throw Error('rush timing '+id+' '+hz+' '+cadence)
 for(let n=0;n<hz*.4;n++)update(1/hz)
 if(f.follow||f.uncoil||f.blend>.02)throw Error('failed to settle')
}
function investigate(hidden){
 training(1);g.quiet=true;g.p=hidden
 const f=g.foes[0]
 f.id=1;f.p=[-4,-6];f.angle=0;f.seen=f.p.slice();f.alert=4
 update(.02)
 if(!f.search||f.search[0]<-3||!clear(...f.search))throw Error('blocked sweep')
 return f.search
}
if(dist(investigate([-9,-9]),investigate([-8,-7]))>.001)throw Error('used hidden position')
menu()
if(JSON.stringify(read())!==priorSave)throw Error('pursuit wrote campaign')
`)
console.log('Four pursuit cadences, moving lunges, recovery and blind corner search passed')

run(`
third=true;cx=cz=0;stream()
function dinerTrack(x,hz){
 training(2);g.quiet=true;g.p=[x,-7.5];g.grace=12
 let [a,b]=g.foes
 a.id=1;b.id=0;a.p=[-4,-6];a.seen=a.p.slice();a.angle=0
 b.p=[-8,-5.6];b.angle=0;b.alert=0
 let t=[],sees=0
 for(let i=0;i<hz*3;i++){
  update(1/hz)
  if(a.visiblePlayer)throw Error('sight leak')
  if(b.visiblePlayer)sees++
  t.push(a.p.slice())
 }
 return [JSON.stringify(t),sees,b.p]
}
for(let hz of [40,60,90]){
 const a=dinerTrack(-8.2,hz),b=dinerTrack(-7.7,hz)
 if(a[0]!==b[0]||!a[1]||!b[1]||dist(a[2],b[2])<.2)throw Error('shared hidden position')
}
training(1)
const blockedRush=g.foes[0]
blockedRush.p=[-4.65,-7];blockedRush.p[0]+=.00001
blockedRush.angle=Math.PI/2;blockedRush.charge=.19
update(.02)
if(blockedRush.moving||blockedRush.motion)throw Error('stepping against solid wall')
menu()
`)
console.log('Independent sight on opposite sides of the diner and blocked rush passed')

run(`
training(1)
third=true;cx=cz=si=0;co=1;pitch=.21;sa=Math.sin(pitch);ca=Math.cos(pitch)
cw=390;ch=844;scale=405;eyeY=1.32
const attacker=g.foes[0]
attacker.visiblePlayer=true;attacker.p=[0,-1.45]
for(const zoom of [2.8,4.1,7])for(const side of [-1,0,1]){
 offset=zoom;cx=.27*side
 const mask=threatOverlap()
 if(!mask||mask.amount<.65||!Number.isFinite(mask.x+mask.y+mask.r))throw Error('backpack hid rush')
}
third=false;if(threatOverlap())throw Error('isometric fade')
third=true
for(const spot of [[0,1],[2,-1],[0,-6]]){
 attacker.p=spot
 if(threatOverlap())throw Error('unnecessary fade')
}
attacker.p=[0,-1.45];attacker.visiblePlayer=false
if(threatOverlap())throw Error('silent threat leaked')
attacker.wind=.1;g.p=[-8,-4];attacker.p=[-8,-6];cx=-8;cz=-4
if(!threatOverlap())throw Error('open doorway')
g.p[0]=attacker.p[0]=cx=-6
if(threatOverlap())throw Error('fade through wall')
cx=cz=0;stream()
for(const hz of [40,60,90]){
 training(1);g.p=[18,4.75];g.grace=12
 const runner=g.foes[0]
 runner.id=3;runner.p=[13,4.75];runner.angle=-Math.PI/2
 update(1/hz)
 if(runner.flankSide!==1||runner.p[1]>=4.75)throw Error('blocked bus flank')
 g.p=[18,7.5];update(1/hz)
 if(runner.flankSide||runner.visiblePlayer)throw Error('flanking hidden player')
 for(const side of [-1,1]){
  training(3);g.grace=22;g.p=[18,side===1?7.5:4.8]
  g.foes.forEach((f,i)=>{f.p=[17+i,side===1?4.8:7.5];f.home=f.p.slice();f.seen=g.p.slice();f.alert=5.5;f.angle=side===1?Math.PI:0})
  for(let j=0;j<hz*5;j++){
   update(1/hz)
   for(const f of g.foes){
    if(!clear(...f.p)||g.foes.some(h=>h!==f&&dist(h.p,f.p)<.679))throw Error('bus collision')
   }
  }
  if(g.foes.some(f=>dist(g.p,f.p)>1.8))throw Error('lost at bus')
 }
}
menu()
if(JSON.stringify(read())!==priorSave)throw Error('bus drill save')
`)
console.log('Shoulder visibility, cover, alternate runner flank and group bus pursuit passed')

run(`
for(const id of [1,3])for(const dir of [-1,1])for(const z of [4.75,7.5]){
 training(1);g.p=[18,z]
 const f=g.foes[0]
 f.id=id;f.p=[18+dir*5,z];f.angle=dir*Math.PI/2;f.seen=g.p.slice()
 let bend=0,loaded=false
 for(let j=0;j<120&&g.hp===3;j++){
  update(1/60)
  if(!clear(...f.p))throw Error('flank crossed bus')
  bend=Math.max(bend,(f.p[1]-z)*(z>6?1:-1))
  if(f.wind)loaded=true
 }
 if(!loaded||bend<.4||g.hp!==2)throw Error('runner failed to close from open side')
}
menu()
`)
console.log('Both runners closed on the open side from all four bus approaches')

run(`
third=true;cx=cz=si=0;co=1;stream()
practice();actions[4]()
if(!g.blindside||g.foes.length!==2)throw Error('missing Blindside')
ticks(150)
if(mode!=='result'||g.hp!==2||!ui.innerHTML.includes('Caught between them'))throw Error('ignored rushes')
actions[0]()
if(g.t||g.tries||g.cleared||!g.blindside)throw Error('Blindside retry')
for(const hz of [40,60,90,120])for(const side of [-1,1])for(const lead of [0,.1,.18]){
 training(6)
 for(let j=0;j<hz*3&&!g.foes.every(canSlip);j++)update(1/hz)
 if(!g.foes.every(canSlip)||$('dodge').className==='timing')throw Error('shared window')
 pad.onpointerdown(event(50+32*side,50))
 for(let i=0;i<Math.round(hz*lead);i++)update(1/hz)
 ui.onpointerdown({button:0,target:{dataset:{i:'6'}},preventDefault(){}})
 pad.onpointerup(event(50+32*side,50))
 for(let i=0;i<hz*1.2&&mode==='play';i++)update(1/hz)
 if(!g.cleared||mode!=='result'||g.tries!==1||g.hp!==3||!ui.innerHTML.includes('Both missed'))throw Error('double dodge '+hz+' '+side+' '+lead)
}
training(6);ticks(65);keys.a=1;dodge();keys={};ticks(180)
if(mode!=='result'||g.cleared)throw Error('early dodge rewarded')
training(6);ticks(80);fight();ticks(3)
if(mode!=='result'||g.cleared)throw Error('strike rewarded')
training(1);g.p=[-4.5,-8];g.foes[0].p=[-6,-8]
if(sight(g.p,g.foes[0].p)||typeof threatBearing!=='undefined'||typeof stoneMarker!=='undefined')throw Error('wall or marker regression')
menu()
if(JSON.stringify(read())!==priorSave)throw Error('Blindside changed save')
`)
console.log('Blindside, unmarked rushes, retry and two-touch dodges passed')

run(`
for(const perspective of [false,true])for(const hz of [20,24,30,60])for(const side of [-1,1]){
 third=perspective;training(6)
 const steps=Math.ceil(40/hz)
 function frameTick(){for(let j=0;j<steps&&mode==='play';j++)update(1/(hz*steps))}
 for(let t=0;t<3*hz&&!g.foes.every(canSlip);t++)frameTick()
 pad.onpointerdown(event(50+32*side,50))
 for(let j=0;j<Math.round(hz*.15);j++)frameTick()
 dodge();pad.onpointerup(event(50+32*side,50))
 for(let t=0;t<hz*1.3&&mode==='play';t++)frameTick()
 if(!g.cleared||g.hp!==3||mode!=='result')throw Error('Blindside camera '+perspective+' '+hz)
}
third=true;menu()
`)
console.log('Blindside passed in third person and isometric with low frame rates')

run(`{
 const storySnapshot=JSON.stringify(read())
 create(true);start(true)
 if(!g.free||g.night||goal()!==-1||nearby()!==0||!clear(...g.p)||verb()!=='Diner')throw Error('survival start')
 interact();actions[1]();actions[0]();actions[0]()
 if(g.food!==3||g.free.stock[0].food!==1)throw Error('pantry')
 menu();actions[0]()
 if(!g.free||g.free.stock[0].food!==1)throw Error('fresh save')
 diner();actions[4]()
 if(g.water||g.free.trip.item!=='food')throw Error('outing')
 advanceField(89);save();menu();actions[0]()
 if(!g.free.trip||g.free.store.food!==0)throw Error('early return')
 advanceField(1)
 if(g.free.trip||g.free.store.food!==2)throw Error('missing return')
 juneRun('food')
 if(g.food!==3||g.free.trip)throw Error('same day exploit')
 locker();actions[1]()
 if(g.free.store.food!==1||g.food!==4)throw Error('store')
 for(let i=1;i<8;i++){
  g.p=points[i].slice(0,2)
  if(nearby()!==i)throw Error('location '+i)
  play();g.foes.forEach(f=>f.wait=4);interact()
  for(let j=0;j<80&&mode==='play';j++)update(.02)
  if(mode!=='loot')throw Error('search '+i)
  while(Object.values(g.free.stock[i]).some(Boolean))actions[0]()
  const found=kitIds('t'+i)
  for(const id of found){
   actions[1]()
   if(g.free.kit.items[id].place!=='pack')throw Error('missed item '+id)
  }
  actions[0]()
  interact()
  if(actions.length!==(i===2?6:i===1||i===6||i===7?2:1)||kitIds('t'+i).length)throw Error('refill '+i)
 }
 if(!heavy())throw Error('pack weight')
 g.p=[-8,-7.1];spawn();diner();actions[3]()
 if(!g.free.filter||g.scrap!==4)throw Error('filter')
 diner();actions[3]()
 if(Math.abs(g.free.minutes-1012.22)>.05)throw Error('rest')
 advanceField(110);advanceField(1)
 if(!g.night||g.free.store.water!==2)throw Error('rain')
 advanceField(716);g.hp=2;g.free.store.kits=0
 juneRun('food');advanceField(90)
 if(g.free.store.kits!==3||dayNumber()!==2||g.night)throw Error('June did not respond to injury')
 save();menu();actions[0]()
 if(!g.free.filter||g.free.store.water!==2||g.free.stock[2].scrap)throw Error('persistence')
 g.hp=1;hurt()
 if(!g.legacy||!g.free||g.name!=='Robin')throw Error('succession')
 actions[0]();g.hp=1;hurt()
 if(!read(wildSlot).dead||JSON.stringify(read())!==storySnapshot)throw Error('slot contamination')
 menu()
}`)
console.log('Open survival, 8 persistent caches, rain, scarcity, delayed aid, separate saves and succession passed')
run(`{
 const priorStory=JSON.stringify(read())
 create(true);$('job').selectedIndex=0;start(true)
 g.p=[8,-7]
 g.foes.length=1
 const lookout=g.foes[0]
 lookout.home=[8,-2.4];lookout.p=lookout.home.slice();lookout.angle=Math.PI
 lookout.wait=0;lookout.alert=0
 interact()
 for(let k=0;k<38;k++)update(.02)
 if(!scouting||lookout.checking||lookout.alert||mode!=='play')throw Error('quiet search heard')
 let bones=poseRig(true,null,false,g.p[0],0)
 if(bones.length!==13||JSON.stringify(bones).includes('null'))throw Error('search rig')
 keys.a=1;update(.02);keys={}
 if(scouting||g.free.stock[1])throw Error('search followed player')
 g.p=[8,-7];g.speed=0;interact();update(.02);fight();update(.02)
 if(scouting||!g.swing)throw Error('search blocked Strike')
 resetMotion();play();g.quiet=false
 lookout.home=[8,-2.4];lookout.p=lookout.home.slice();lookout.angle=Math.PI;lookout.alert=0
 interact()
 let investigated=false;for(let j=0;j<37&&mode==='play';j++){update(.02);if(lookout.checking)investigated=true}
 if(!investigated||!lookout.visiblePlayer||dist(lookout.seen,[8,-7])>.001||mode!=='loot')throw Error('noisy search')
 actions[0]();{const leave=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2]==='Leave');if(!leave||!actions[leave[1]])throw Error('leave cabinet');actions[leave[1]]()}
 if(g.kits!==1||g.free.stock[1].kits!==2)throw Error('cabinet')
 lookout.p=[8,-5.9];lookout.visiblePlayer=true
 travel(1)
 if(!ui.innerHTML.includes('No time to leave'))throw Error('free travel under attack')
 actions[0]();interact();hurt()
 if(scouting||g.hp!==2)throw Error('wound did not cancel search')
 g.foes[0].hp=0;interact();pack();play()
 if(scouting)throw Error('stale search after pause')
 g.p=crate();interact()
 for(let j=0;j<80&&mode==='play';j++)update(.02)
 if(mode!=='story'||g.found[here().key])throw Error('crate confirmation')
 actions[0]()
 if(!g.found[here().key])throw Error('crate missing')
 if(JSON.stringify(read())!==priorStory)throw Error('field search touched story')
 menu()
}`)
console.log('Rummaging, hand pose, sound, movement and combat cancellation, county travel and crates passed')
run(`{
 const results=[]
 for(const hz of [40,60,90])for(const x of [-8,8])for(const z of [-8,8])for(const outside of [0,1])for(const off of [-.85,0,.85]){
  training(3);g.p=[x+off,z+(outside?6:-.75)];g.grace=40
  g.foes.forEach((f,i)=>{
   f.p=[x+(i-1)*.94,z+(outside?-.75:5.35)]
   f.home=f.p.slice();f.angle=outside?Math.PI:0;f.seen=g.p.slice();f.alert=5.5
  })
  if(!clear(...g.p)||g.foes.some(f=>!clear(...f.p)))continue
  for(let i=0;i<hz*5;i++){
   update(1/hz)
   if(g.foes.some(f=>!clear(...f.p)||g.foes.some(h=>h!==f&&dist(f.p,h.p)<.679)))throw Error('bodies')
  }
  results.push([hz,x,z,outside,off,g.foes.map(f=>Math.round(dist(f.p,g.p)*10)/10)])
 }
 const fail=results.filter(a=>a[5].some(x=>x>2))
 if(fail.length||results.length!==72)throw Error('door group pursuit')
 console.log('All 72 group pursuits through the four town entrances passed')
}`)

run(`{
 for(const hz of [40,60,90])for(const quiet of [false,true]){
  create(true);start(true)
  g.p=[8,-7.2];g.quiet=quiet
  g.foes.forEach((f,i)=>{
   f.p=[[3.6,-7.2],[12.4,-7.2],[1,-7.2],[1,-7.95]][i]
   f.home=f.p.slice()
   f.angle=Math.PI;f.alert=f.wait=0
  })
  interact()
  for(let i=0;i<hz*.58;i++)update(1/hz)
  const marks=g.foes.map(f=>!!f.checking)
  if(marks.some((x,j)=>x!==(!quiet&&j<2)))throw Error('wall attenuation')
  if(!quiet){
   interact();g.quiet=true;g.p=[8.35,-8.4]
   for(let i=0;i<hz*.75;i++)update(1/hz)
   if(g.foes.slice(0,2).some(f=>dist(f.seen,[8,-7.2])>.001))throw Error('silent location leaked')
  }
 }
}`)

run(`{
 function chooseOption(pattern){
  const opts=[...ui.innerHTML.matchAll(/data-i="(\\d+)">([^<]+)/g)]
  const idx=opts.find(o=>pattern.test(o[2]))
  if(!idx||!actions[idx[1]])throw Error(pattern+' unavailable '+mode+' '+ui.innerHTML.slice(0,320))
  actions[idx[1]]()
 }
 for(let job of [0,1]){
  create(true);$('job').selectedIndex=job;start(true)
  // Skip the walk to the garage to isolate resources from random encounters.
  g.p=[-8,9]
  interact()
  for(let j=0;j<95&&mode==='play';j++)update(.02)
  chooseOption(/Take scrap/);chooseOption(/Take scrap/);chooseOption(/Take fuse/);chooseOption(/Leave/)
  g.p=[-8,-7.1];interact();chooseOption(/Fit rain/);chooseOption(/Search pantry/)
  while(g.free.stock[0].food)chooseOption(/Take tinned/)
  while(g.free.stock[0].water)chooseOption(/Take clean/)
  chooseOption(/Back to diner/)
  for(let n=0;n<9;n++){
   if(g.free.lastRun!==dayNumber()&&g.food)chooseOption(/Give June a meal/)
   chooseOption(/Shared locker/)
   while(g.free.store.food)chooseOption(/Take tinned/)
   while(g.free.store.water)chooseOption(/Take clean/)
   chooseOption(/Back to diner/)
   if(g.hunger>=63&&g.food){pack();chooseOption(/Eat/);interact()}
   if(g.thirst>=50&&g.water){pack();chooseOption(/Drink/);interact()}
   chooseOption(/Sleep 8/)
   save();menu();actions[0]();interact()
  }
  if(dayNumber()!==4||g.stage||g.dead||g.free.nextRain<=g.free.minutes)throw Error('3 days')
 }
}`)
console.log('Muffled group hearing, silent repositioning and both jobs surviving three days with nine reloads passed')

run(`{
 const savedStory=JSON.stringify(read())
 for(let run=0;run<36;run++){
  create(true);start(true)
  const slots=g.free.rounds
  if(new Set(slots).size!==9)throw Error('visitor permutation')
  const visits=slots.map(()=>0)
  for(let day=1;day<=9;day++){
   const today=slots.map((_,i)=>onRounds(i,day))
   if(today.filter(Boolean).length!==5)throw Error('crowded county')
   today.forEach((here,i)=>{
    if(here)visits[i]++
    else if(!onRounds(i,day+1))throw Error('missed trade for two days')
   })
  }
  if(visits.some(n=>n!==5))throw Error('shift imbalance')
 }
 g.free.rounds=[0,1,2,6,3,4,5,7,8];g.water=1
 const travelTo=i=>{
  g.foes.forEach(f=>f.hp=0);travel(i);actions[1]()
  if(here().site!==i)throw Error('travel failed')
 }
 g.p=traveler();interact();actions[0]();actions[0]()
 if(!g.deals[0]||g.water)throw Error('Cal not met')
 travelTo(3)
 const site=here()
 g.p=crate()
 if(traveler()||canTalk()||fieldVerb()!=='Crate')throw Error('ghost trader')
 trade()
 if(mode!=='play')throw Error('empty trade')
 searchBox()
 if(!ui.innerHTML.includes('Back tomorrow. — Ruth'))throw Error('missed note')
 actions[0]()
 if(!g.found[site.key]||!g.events.at(-1).includes('Ruth'))throw Error('missing cache')
 const savedOrder=String(g.free.rounds)
 menu();actions[0]()
 if(traveler()||String(g.free.rounds)!==savedOrder)throw Error('reload changed shift')
 travelTo(0);travelTo(3)
 if(traveler())throw Error('travel rerolled site')
 g.free.minutes=1439.99;advanceField(.02);save();menu();actions[0]()
 if(traveler()||!onRounds(3))throw Error('arrival in full view')
 g.p=[320,1024];advanceField(.02);g.p=[256,1024]
 if(!traveler())throw Error('new shift missing')
 g.p=traveler();let count=g.kits
 interact();actions[0]();actions[0]()
 if(!g.deals[3]||g.kits-count!==3)throw Error('lost Cal delivery')
 menu();actions[0]();g.p=traveler();interact();actions.at(-1)()
 if(g.kits-count!==3)throw Error('duplicate aid')
 g.free.minutes=2879.99;advanceField(.02)
 if(!traveler())throw Error('departed in front of player')
 travelTo(0);travelTo(3)
 if(traveler())throw Error('late departure')
 g.free.minutes=432;g.free.rounds=null
 prepare()
 if(!traveler()||!g.deals[3]||!g.found[site.key])throw Error('visitor save migration')
 for(let i=0;i<9;i++){
  travelTo(i)
  for(let day=1;day<=9;day++){
   g.free.minutes=(day-1)*1440+432
   const p=traveler()
   if(!!p!==onRounds(i,day))throw Error('wrong person at '+i)
   if(p){
    g.p=p
    if(!clear(...p)||!canTalk()||atBox())throw Error('masked encounter '+i)
   }
  }
 }
 if(JSON.stringify(read())!==savedStory)throw Error('visitor wrote story')
 for(let t of [0,240,1200,1440])if(fieldDusk(t)!==1)throw Error('night')
 for(let t of [432,720,1065])if(fieldDusk(t)!==0)throw Error('day')
 for(let t of [360,1110])if(Math.abs(fieldDusk(t)-.5)>.001)throw Error('twilight')
 menu()
}`)
console.log('Saved visitor rotations, quiet stops, midnight continuity, delayed Cal/Ruth trade and dusk passed')

run(`{
 create(true);start(true)
 g.free.rounds=[5,4,0,6,1,2,3,7,8]
 g.foes.forEach(f=>f.hp=0)
 third=true;yaw=0;co=1;si=0;pitch=.27;sa=Math.sin(pitch);ca=Math.cos(pitch)
 g.p=[256,1024];cx=256;cz=1024;stream();const [bx,bz]=crate();g.p=[bx,bz+1.5];g.low=.96;eyeY=1.1
 const origin=g.p.slice()
 for(const [w,h] of [[390,844],[844,390],[960,590]]){
  cw=w;ch=h;scale=Math.min(ch*.89,cw*1.04)
  for(const zoom of [2.8,4.1,7])for(const side of [-1,0,1]){
   offset=zoom;cx=g.p[0]+side*.27;cz=g.p[1]
   const cover=viewOverlap()
   if(!cover?.box||cover.amount<.72||!Number.isFinite(cover.x+cover.y+cover.r))throw Error('obscured crate '+[w,zoom,side])
  }
 }
 if(dist(origin,g.p)||yaw)throw Error('moved camera or player')
 const f=g.foes[0]
 f.hp=2;f.wind=.2;f.p=[bx,bz+.45]
 if(!threatOverlap()||viewOverlap()?.box)throw Error('masked attack')
 f.hp=0
 third=false;if(viewOverlap())throw Error('iso fade')
 third=true;co=-1;if(interactionOverlap())throw Error('crate behind player')
 co=1;g.p=[bx,bz+2.85];if(interactionOverlap())throw Error('range')
 g.p=[-4.35,1.3];cx=g.p[0];cz=g.p[1];g.t=0;g.low=0;eyeY=1.32;pitch=.12;sa=Math.sin(pitch);ca=Math.cos(pitch)
 if(interactionOverlap())throw Error('absent trader')
 g.free.rounds=[0,4,5,6,1,2,3,7,8]
 if(!canTalk()||!interactionOverlap()||interactionOverlap().box)throw Error('visitor overlap')
 pack();if(interactionOverlap())throw Error('menu fade')
 let min=1,max=0
 for(let t=1;t<=1440*9;t++){
  const a=rainfall(t)
  min=Math.min(a,min);max=Math.max(a,max)
  if(!Number.isFinite(a)||a<0||a>1||Math.abs(a-rainfall(t-1))>.03)throw Error('weather step')
  if(t%1440===1080&&a<.47)throw Error('dry rain filter')
 }
 if(min>.09||max<.83)throw Error('weather range')
 menu()
}`)
console.log('Crate, visitor and combat priority across 27 camera combinations and nine days of rain passed')

run(`{
 create(true);start(true)
 const pristine=JSON.stringify(g.free.stock)
 const drawStock=i=>{
  if(v.length)throw Error('uncleared geometry')
  counterItems(i,...points[i].slice(0,2))
  const n=v.length
  if(!n||n%18||!v.every(Number.isFinite))throw Error('counter mesh')
  v.length=0
  return n
 }
 const original=[0,1,2,3].map(drawStock)
 if(JSON.stringify(g.free.stock)!==pristine)throw Error('display claimed stock')
 for(let i=0;i<4;i++){
  g.p=points[i].slice(0,2)
  rummage(i)
  const stock=g.free.stock[i]
  let previous=drawStock(i)
  for(const key in stock){
   while(stock[key]){
    transfer(stock,g,key,()=>{})
    const n=drawStock(i)
    if(n>=previous)throw Error('supply stayed visible')
    previous=n
   }
  }
  save();menu();actions[0]()
  if(drawStock(i)!==previous||previous>=original[i])throw Error('supplies respawned')
 }
 const oldSeed=seed
 for(let i=-8;i<=8;i++){
  cx=i*64;cz=i*64;stream()
  if(cells.size!==9||cursor!==-1||seed!==oldSeed||v.length)throw Error('stream state leak')
  for(let tile of cells.values())if(!(tile.model.n>=0)||tile.model.n%3)throw Error('terrain mesh')
 }
 if(g.stage!==0)throw Error('story changed')
 menu()
}`)
console.log('Physical stock, partial transfers, saved empty counters and terrain buffer reuse passed')

run(`{
 const prior=JSON.stringify(read())
 create(true);start(true);third=false;isoScale=1
 const originalYaw=yaw
 const a=event(110,140,11),b=event(210,140,12)
 F.onpointerdown(a);F.onpointerdown(b)
 pad.onpointerdown(event(82,50,13))
 F.onpointermove(event(260,140,12))
 if(isoScale!==1.5||yaw!==originalYaw||stick.x<.9)throw Error('pinch collided with joystick')
 F.onpointercancel(b);F.onlostpointercapture(a)
 if(fingers.size||pinch||stick.x<.9)throw Error('lost gesture')
 F.onpointerdown(a);pack()
 if(fingers.size||stick.x)throw Error('pause leaked touches')
 play()
 changeIsoScale(8);if(isoScale!==1.85)throw Error('zoom in cap')
 changeIsoScale(.01);if(isoScale!==.72)throw Error('zoom out cap')
 g.kits=3;g.quiet=true
 const walk=pace()
 hurt()
 if(!hurtPart('leg')||pace()>=walk||g.hp!==2)throw Error('leg injury')
 g.quiet=false;facing=0;hurt({p:[g.p[0],g.p[1]+1]})
 if(!hurtPart('ribs')||g.hp!==1)throw Error('rib injury')
 firstAid()
 if(!ui.innerHTML.includes('Lower leg')||!ui.innerHTML.includes('Ribs'))throw Error('body view')
 save();menu();actions[0]()
 if(!hurtPart('ribs')||!hurtPart('leg'))throw Error('wounds not saved')
 g.stam=30;g.grace=10;update(.02)
 if(Math.abs(g.stam-30.18)>.001)throw Error('stamina')
 firstAid();actions[3]()
 if(g.kits!==2||g.hp!==2||!hurtPart('leg')||hurtPart('ribs'))throw Error('wrong wound treated')
 actions[2]();actions[1]()
 if(g.hp!==3||g.kits!==1||g.free.injuries.length)throw Error('treatment')
 g.p=[8,-7];g.quiet=false;facing=0
 hurt({p:[8,-8]});interact()
 if(!hurtPart('arm')||Math.abs(scouting.seconds-1.08)>.001)throw Error('hand injury')
 hurt();hurt();actions[0]()
 if(!g.legacy||g.free.injuries.length||g.hp!==3)throw Error('inherited injury')
 delete g.free.injuries;g.hp=2;prepare()
 if(!hurtPart('old'))throw Error('missing old injury')
 dress(0);if(g.hp!==3||g.kits)throw Error('old save treatment')
 if(JSON.stringify(read())!==prior)throw Error('touched story')
 menu()
}`)
console.log('Pinch and joystick coexistence, gesture cancellation, local injuries, specific treatment, old saves and succession passed')

run(`{
 const prior=JSON.stringify(read())
 create(true);$('job').selectedIndex=0;start(true)
 const b=g.free
 if(b.porch!=null||porchOn(b))throw Error('unwired light')
 g.scrap=1;g.parts=0;porchSwitch()
 if(b.porch!=null||g.scrap!==1)throw Error('porch without fuse')
 g.parts=1;porchMenu(b);actions[0]()
 if(!b.porch||porchOn(b)||g.parts||g.scrap)throw Error('porch wiring')
 for(const [m,lit] of [[359.99,true],[360,false],[1109.99,false],[1110,true],[1440,true],[1800,false]]){
  if(porchOn(b,m)!==lit)throw Error('timer '+m)
 }
 b.minutes=1080;g.water=1;juneRun('water')
 advanceField(30)
 if(!g.night||!porchOn(b))throw Error('dusk')
 advanceField(60)
 if(b.store.food!==3||b.trip)throw Error('night delivery')
 porchSwitch();porchSwitch()
 if(!b.porch||g.parts||g.scrap)throw Error('switch')
 b.minutes=1440+210;g.water=1;juneRun('water')
 advanceField(480)
 if(b.store.food!==7||b.trip||porchOn(b))throw Error('missed arrival while asleep')
 b.minutes=2880+1100;g.water=1;juneRun('water');porchSwitch()
 advanceField(90)
 if(b.store.food!==10||b.trip||porchOn(b))throw Error('cut circuit')
 porchSwitch();play();g.quiet=true;g.p=[-8,-8];walking=false
 const f=g.foes[0]
 Object.assign(f,{p:[-8,3],angle:Math.PI,alert:0})
 if(investigatePorch(f))throw Error('looking away')
 f.angle=0;f.alert=1
 if(investigatePorch(f))throw Error('stole chase')
 f.alert=0;f.p=[-8,8]
 if(investigatePorch(f))throw Error('through garage')
 f.p=[-8,3];infected(f,.02)
 if(!f.checking||f.visiblePlayer||dist(f.seen,porchStep)>.001)throw Error('gave away survivor')
 save();menu();actions[0]()
 const other=g.foes[0]
 other.alert=0;other.p=[-8,3];other.angle=0;other.sound=null
 g.free.minutes=4321
 if(!porchOn(g.free)||investigatePorch(other))throw Error('midnight repeat')
 g.free.minutes=4320+1150
 if(!investigatePorch(other))throw Error('next dusk')
 if(JSON.stringify(read())!==prior)throw Error('story changed')
 menu()
}`)
console.log('Porch switch, cost, timers, night deliveries, missed dawn, blocked sight, pursuit, midnight and reload passed')

run(`{
 const oldSeed=seed
 for(let i=1;i<districts.length;i++){
  const [x,z]=districts[i]
  const {site,x:a,z:b}=here([x,z])
  if(site!==i)throw Error('bad district')
  cursor=0
  waypointPaint(a,b,i)
  if(!cursor||cursor%18||cursor>1800*6||!terrain.subarray(0,cursor).every(Number.isFinite))throw Error('paint geometry '+i+' '+cursor/6)
  const raw=terrain.slice(0,cursor)
  cursor=0;waypointPaint(a,b,i)
  if(cursor!==raw.length||!raw.every((v,j)=>v===terrain[j]))throw Error('unstable canopy')
  cursor=-1;cx=x;cz=z;stream()
  if(!clear(a,b)||seed!==oldSeed||cells.size!==9||cursor!==-1||v.length)throw Error('road occluded or terrain state lost')
 }
}`)
console.log('Eight county fascia meshes, stable wear, vertex budget and clear cache access passed')

run(`{
 const prior=JSON.stringify(read())
 create(true);start(true);g.p=[0,0];third=true;yaw=0
 const east=soundField([3,0]),west=soundField([-3,0])
 if(east.pan!==1||west.pan!==-1||east.level!==west.level)throw Error('stereo axis')
 if(soundField([0,3]).cut>=soundField([0,-3]).cut||soundField([13,0]).level>=east.level)throw Error('rear or distance')
 yaw=Math.PI
 if(soundField([3,0]).pan>-.99)throw Error('turn')
 third=false
 if(Math.abs(soundField([2,2]).pan)>.001||soundField([-2,2]).pan>-.99)throw Error('isometric')
 third=true;yaw=0;g.p=[-8,-7]
 if(soundField([-8,-3]).cut!==1900||soundField([-4,-7]).cut!==460||soundField([-4,-7]).level>=soundField([-8,-3]).level)throw Error('doorway')
 const oldFX=fx,oldAc=ac,oldNoise=textureNoise
 let hits=0
 fx=(kind)=>{if(kind==='tread')hits++}
 for(const hz of [40,60,90]){
  const actor={id:2,p:[0,0],paceBlend:0}
  hits=0
  for(let j=0;j<hz*4;j++){
   let x=actor.p[0]
   actor.p[0]+=1/hz
   infectedStride(actor,x,0,1/hz)
  }
  if(hits!==6||g.noise!==0||actor.sound)throw Error('stride '+hits+' '+hz)
 }
 fx=oldFX
 const param=()=>({value:1,setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
 const node=()=>({connect(n){return n},disconnect(){this.gone=true},start(){},frequency:param(),gain:param(),Q:param(),pan:param()})
 ac={currentTime:0,createGain:node,createBiquadFilter:node,createBufferSource:node,createStereoPanner:node,destination:node()}
 textureNoise={}
 g.p=[0,0];const source={p:[2,0],id:1}
 fx('snarl',source)
 const track=[...audible][0]
 if(track.stereo.pan.value!==1)throw Error('snarl')
 yaw=Math.PI;ac.currentTime=.08;updateFieldAudio()
 if(track.stereo.pan.value>-.99)throw Error('track turn')
 ac.currentTime=.6;updateFieldAudio()
 if(audible.size||!track.volume.gone)throw Error('cleanup')
 delete ac.createStereoPanner
 fx('tread',{p:[16,0],id:0})
 if(audible.size)throw Error('distance cutoff')
 fx('tread',source)
 if(audible.size!==1)throw Error('mono fallback')
 pack()
 if(audible.size||JSON.stringify(read())!==prior)throw Error('pause leaked audio or story changes')
 ac=oldAc;textureNoise=oldNoise;menu()
}`)
console.log('Stereo turns, wall muffling, rear loss, distance, 40/60/90 Hz gait, isolation, mono and pause passed')

run(`{
 const prior=JSON.stringify(read())
 for(const [need,site] of [['food',1],['water',8],['kits',4]]){
  create(true);start(true)
  const b=g.free,pack=g[need]
  if(need==='kits')hurt()
  b.minutes=1100;b.porch=true
  const order=String(b.rounds)
  juneRun(need==='food'?'water':'food')
  if(!b.trip||b.trip.item!==need||meetJune())throw Error('bad outing '+need)
  g.foes.forEach(f=>f.hp=0);travel(site);actions[1]()
  g.foes.forEach(f=>f.hp=0)
  advanceField(12)
  if(!meetJune()||!clear(...meetJune().p))throw Error('arrival '+need)
  g.p=meetJune().p.slice()
  g.p[0]-=.58
  if(fieldVerb()!=='Talk'||!juneClose())throw Error('meeting unavailable')
  const f=g.foes[0];f.hp=2;f.p=[g.p[0],g.p[1]+2]
  for(let j=0;j<60;j++){advanceField(.02);lookout(.02)}
  if(juneClose()||!(b.trip.retreat>.3)||!clear(...meetJune().p))throw Error('ignored threat')
  f.hp=0
  for(let j=0;j<600;j++){advanceField(.02);lookout(.02)}
  if(b.trip.retreat||!meetJune())throw Error('never emerged')
  g.p=meetJune().p.slice()
  fieldAction()
  if(mode!=='story'||!ui.innerHTML.includes('Take one'))throw Error('handoff')
  const take=actions[0];take();take()
  if(g[need]!==pack+1||b.trip.n!==1||!b.trip.taken)throw Error('double claim')
  save();menu();actions[0]()
  fieldAction()
  if(ui.innerHTML.includes('Take one')||!ui.innerHTML.includes('rest at Red Pine'))throw Error('repeat claim')
  actions[0]()
  g.p=crate()
  if(!atBox()||String(g.free.rounds)!==order)throw Error('trade shift or crate lost')
  advanceField(480)
  if(g.free.trip||g.free.store[need]!==2||meetJune())throw Error('night accounting')
  menu()
 }
 for(const step of [.25,480]){
  create(true);start(true)
  const b=g.free,s=b.store
  b.helped=true;b.minutes=1720;s.food=2
  const pack=[g.food,g.water,g.trust].join()
  roundPlan();actions[0]()
  if(!b.roundsOn)throw Error('key')
  for(let i=0;i<480/step;i++)advanceField(step)
  if(b.trip||s.food!==1||s.water!==3||b.lastRun!==2||[g.food,g.water,g.trust].join()!==pack)throw Error('sleep shift')
  if(!g.events.some(l=>l.includes('08:00'))||!g.events.some(l=>l.includes('09:30')))throw Error('wrong timestamps')
  roundPlan();actions[0]();advanceField(1440)
  if(b.roundsOn||b.lastRun!==2||s.water!==3)throw Error('key ignored')
  b.roundsOn=true;s.water=1;advanceField(1440)
  if(s.food!==1||s.water!==1||b.lastRun!==2)throw Error('last ration spent')
  s.food=s.water=3;advanceField(1440)
  if(b.lastRun!==2)throw Error('no shortage')
  g.hp=2;advanceField(1440)
  if(s.kits!==3||s.water!==2||s.food!==3)throw Error('wound ignored')
  menu()
 }
 if(JSON.stringify(read())!==prior)throw Error('story changed')
}`)
console.log('All three June routes, retreat, one-time handoff, porch, locker permission, reserves, injury and sleep parity passed')

run(`{
 const prior=JSON.stringify(read())
 for(const hz of [40,60,90])for(let site=0;site<9;site++){
  create(true);start(true)
  const order=visitors.map((_,i)=>(9+i-site)%9)
  g.free.rounds=order;g.foes.forEach(f=>f.hp=0)
  travel(site);actions[1]();g.foes.forEach(f=>f.hp=0)
  g.free.minutes=432;g.t=0
  const origin=traveler()
  g.p=[origin[0]+6,origin[1]]
  let moved=false,paused=false
  for(let j=0;j<10*hz;j++){
   const p=traveler()
   advanceField(1/hz);watchVisitor(1/hz)
   const q=traveler(),d=dist(q,p)
   if(!clear(...q)||d>1/hz+.0001)throw Error('visitor lane '+site)
   if(d>.001)moved=true
   else paused=true
  }
  if(!paused||!moved)throw Error('visitor never stopped '+site)
  let p=traveler()
  g.p=[p[0]+.52,p[1]]
  for(let j=0;j<hz;j++)watchVisitor(1/hz)
  if(dist(p,traveler())>.001||!canTalk())throw Error('walking away from trade')
  const f=g.foes[0];f.p=[p[0],p[1]+(g.free.watch.offset>0?1:-1)];f.hp=2
  for(let j=0;j<hz/2;j++){advanceField(1/hz);watchVisitor(1/hz)}
  if(canTalk()||!onGuard(site)||dist(p,traveler())<.65)throw Error('ignored infected '+site)
  save();menu();actions[0]()
  if(!onGuard(site)||canTalk())throw Error('reload lost alarm')
  g.foes.forEach(f=>f.hp=0)
  for(let j=0;j<hz*4;j++){advanceField(1/hz);watchVisitor(1/hz)}
  g.p=traveler().slice()
  if(!canTalk()||onGuard(site)||String(order)!==String(g.free.rounds))throw Error('missed trade after danger')
  if(Object.keys(g.deals).length)throw Error('automatic trade')
  menu()
 }
 if(JSON.stringify(read())!==prior)throw Error('visitor wrote story')
}`)
console.log('Nine local visitors pause, evade, remember danger, then trade again at 40/60/90 Hz')

run(`{
 create(true);start(true)
 for(let i=1;i<9;i++){
  g.foes.forEach(f=>f.hp=0);travel(i);actions[1]()
  const [x,z]=districts[i],o=here()
  const empty=JSON.stringify(g.foes.map(f=>f.p))
  g.free.rounds=visitors.map((_,j)=>(9+j-i)%9)
  g.free.minutes=432;g.t=0;spawn()
  if(JSON.stringify(g.foes.map(f=>f.p))!==empty)throw Error('patrol revealed a shift')
  for(const f of g.foes){
   if(!clear(...f.p)||dist(f.p,[x,z])<8||!clearApproach(...f.p,o))throw Error('arrival '+i)
   for(let k=-6.9;k<=.6;k+=.1)for(const a of [-1.84,2]){
    if(dist(f.p,[o.x+a,o.z+k])<5.6)throw Error('already threatened')
   }
   f.wait=10
  }
  g.p=traveler();g.p[1]+=1.15;update(.02)
  if(!canTalk()||onGuard(i)||atBox())throw Error('preempted deal '+i)
  const f=g.foes[0]
  f.p=traveler();f.p[1]-=.85;f.wait=0;watchVisitor(.02)
  if(!onGuard(i)||canTalk())throw Error('patrol exemption persisted')
 }
 menu()
}`)
console.log('Patrol entry, quiet-stop parity and post-arrival threats passed at eight outposts')

run(`{
 const pick=label=>{
  const index=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(o=>o[2].startsWith(label))?.[1]
  if(!actions[index])throw Error('missing '+label+' '+mode+' '+ui.innerHTML)
  actions[index]()
 }
 for(let i=0;i<9;i++){
  create(true);start(true)
  g.free.rounds=visitors.map((_,j)=>(14+j-i)%9)
  g.foes.forEach(f=>f.hp=0)
  g.p=districts[i].slice(0,2);g.p=crate();g.found[here().key]=true
  g.deals[0]=true;g.ledger=1
  const original=JSON.stringify(g.free.store)
  for(const k in goods)g[k]=2
  if(visiting(i)||g.free.caches)throw Error('expected quiet stop')
  interact()
  if(mode!=='trail')throw Error('reopening searched crate '+i)
  for(const k in goods)pick('Stash '+goods[k].toLowerCase())
  if(heavy()||!cacheNotes().includes(districts[i][2]))throw Error('pack did not lighten')
  pick('Leave meal');pick('Reclaim meal');pick('Leave meal')
  if(g.food||!read(wildSlot).free.caches[i].left)throw Error('meal missing')
  pick('Close crate');menu();actions[0]()
  let c=g.free.caches[i]
  g.free.minutes=1439.99;advanceField(.02);interact()
  if(!c.left||c.answered)throw Error('visible midnight delivery')
  pick('Close crate');advanceField(i%2?5:3000);interact()
  const k=replies[i][0]
  if(c.left||!c.answered||c.bag[k]!==2||read(wildSlot).free.caches[i].bag[k]!==2)throw Error('lost response at '+i)
  pick('Close crate');advanceField(1440);interact()
  if(c.bag[k]!==2||ui.innerHTML.includes('Leave meal'))throw Error('duplicate delivery')
  for(const key in goods){
   while(c.bag[key])pick('Take '+goods[key].toLowerCase())
   if(g[key]!==2+(key===k?1:0)-(key==='food'?1:0))throw Error('wrong count '+key)
  }
  if(!heavy()||cacheNotes()||g.ledger!==1||JSON.stringify(g.deals)!=='{"0":true}'||JSON.stringify(g.free.store)!==original)throw Error('crossed inventories')
  pick('Close crate');menu()
 }
}`)
console.log('All nine hidden compartments, gifts, reclaim, midnight, skipped days, supply totals, existing deals and reload passed')

run(`{
 const prior=JSON.stringify(read())
 create(true);start(true);g.foes=[]
 for(const z of [-13,-64,-512,-1024,-2048,-2496]){
  cx=22;cz=z;stream()
  if(!sight([19,z],[26,z]))throw Error('phantom barrier '+z)
  g.p=[19,z];movePlayer(7,0)
  if(Math.abs(g.p[0]-26)>.001)throw Error('road crossing '+z)
 }
 cx=cz=0;stream()
 for(const z of [-11.5,-8,-3.3]){
  if(sight([19,z],[26,z]))throw Error('see through bus')
  g.p=[19,z];movePlayer(7,0)
  if(g.p[0]>21)throw Error('bus collision lost')
 }
 if(clear(22,-2501))throw Error('map grew')
 if(new Set(trails.map(t=>t.key)).size!==9)throw Error('duplicate bag')
 for(const t of trails){
  const {i,target}=t
  g.p=target.slice(0,2);cx=g.p[0];cz=g.p[1];stream()
  if(here().site!==-1||!clear(...g.p)||redBag(here()))throw Error('premature bag '+i)
  if(i%2)g.deals[i]=true
  else (g.free.caches??={})[i]={bag:{},answered:true}
  if(i%3)g.found[t.key]=true
  fieldNotes()
  if(!ui.innerHTML.includes(t.title))throw Error('missing lead')
  actions[1]();actions[0]()
  if(bagRoute()!==target||redBag(here())!==t)throw Error('wrong compass '+i)
  g.foes=[];interact()
  if(!scouting)throw Error('silent instant bag')
  stick.id=15;keys.d=1;fingers.set(3,{x:8,y:3});interruptPlay()
  if(scanning()||mode!=='pack'||read(wildSlot).free.bearing!==i||g.free.bags?.[i])throw Error('interrupted search')
  play();searchBox()
  if(!g.found[t.key])actions[1]()
  const before=Object.fromEntries(Object.keys(goods).map(k=>[k,g[k]]))
  actions[0]();menu();actions[0]()
  if(available(t))unpackBag(t)
  while(available(t))actions[0]()
  save();menu();actions[0]()
  if(available(t)||bagRoute()||!!g.found[t.key]!==!!(i%3))throw Error('second claim or consumed crate '+i)
  for(const k in goods)if(g[k]-before[k]!== (t.stock[k]||0))throw Error('wrong quantity')
  g.deals[i]=true
  if(available(t))throw Error('trade duplicated reply')
 }
 function scanning(){return scouting||stick.id!=null||fingers.size||keys.d}
 if(JSON.stringify(read())!==prior)throw Error('lost story')
 menu()
}`)
console.log('Northern road crossings, bus cover, nine journal bearings, interrupted searches and separate bag inventory passed')

run(`{
 const before=JSON.stringify(read())
 function pick(label){
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(o=>o[2].startsWith(label))
  if(!row||!actions[row[1]])throw Error(label+' unavailable '+ui.innerHTML)
  actions[row[1]]()
 }
 function setup(k){
  create(true);start(true);diner();pick('Kitchen garden')
  if(actions[1]||g.free.bed)throw Error('free build')
  g.scrap=2;g.water=3;kitchen();pick('Build tray');pick('Plant '+k)
  if(g.scrap!==1||g.free.bed.due)throw Error('build cost')
 }
 setup('cress')
 pick('Water tray');wetBed()
 if(g.water!==2||!read(wildSlot).free.bed.due)throw Error('double watering')
 g.foes.forEach(f=>f.hp=0);diner();pick('Sleep 8')
 if(g.free.bed.stage!==1||g.free.bed.due)throw Error('sleep timing')
 g.free.filter=true;advanceField(168)
 if(g.free.bed.due!==1560||g.free.store.water!==2)throw Error('shared rain')
 save();menu();actions[0]();advanceField(480)
 if(g.free.bed.portions!==2)throw Error('missed harvest')
 g.thirst=45;g.hunger=60;kitchen();pick('Eat fresh')
 if(g.thirst!==33||g.hunger!==20||g.free.bed.portions!==1||actions[2])throw Error('fresh portion')
 advanceField(1439.99)
 if(!g.free.bed.portions)throw Error('early spoilage')
 advanceField(.02)
 if(g.free.bed.crop||g.food!==1||!g.events.at(-1).includes('spoiled'))throw Error('late spoilage')
 setup('pea shoots')
 pick('Water tray');advanceField(720);kitchen();pick('Water tray')
 advanceField(720);kitchen();pick('Water tray');advanceField(720)
 if(g.free.bed.portions!==4||g.water)throw Error('shoot yield')
 kitchen();pick('Seal 1 tin');preserveCrop()
 if(g.free.store.food!==1||g.free.bed.portions!==2||g.scrap)throw Error('tin accounting')
 g.hp=1;hurt();actions[0]()
 if(g.free.bed.portions!==2||!g.legacy)throw Error('lost bed')
 for(const key of [false,true])for(const spare of [1,2])for(const off of [false,true]){
  setup('cress');const b=g.free
  b.helped=true;b.store.scrap=spare;b.store.food=1;b.store.water=2
  roundPlan();pick('Leave June');kitchen();pick('Let June')
  if(!key){roundPlan();pick('Take back');roundPlan();pick('Leave June')}
  if(key&&off){kitchen();pick('Stop June')}
  b.minutes=500;b.bed.stage=1;b.bed.due=1920
  advanceField(1420)
  const seal=key&&spare===2&&!off
  if(b.store.scrap!==spare-Number(seal)||b.store.food!==1+Number(seal)||!!b.trip===seal||g.scrap!==1)throw Error('key, reserve or dispatch order')
  if(seal&&b.bed.crop)throw Error('sealed twice')
  menu()
 }
 if(JSON.stringify(read())!==before)throw Error('changed story slot')
}`)
console.log('Kitchen garden, sleep, rain, reload, expiry, fresh portions, sealing, succession, permission and morning dispatch passed')

run(`{
 const story=JSON.stringify(read())
 function pick(label){
  const m=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(o=>o[2].startsWith(label))
  if(!m||!actions[m[1]])throw Error(label+' missing '+ui.innerHTML)
  actions[m[1]]()
 }
 create(true);start(true)
 const b=g.free
 b.filter=true;b.minutes=990;b.bed={crop:'cress',stage:0,due:1080}
 g.foes.forEach(f=>f.hp=0)
 juneRun('water');pick('Set alarm');pick('Evening rain')
 if(!ui.innerHTML.includes('June home')||!ui.innerHTML.includes('Check soil')||!ui.innerHTML.includes('18:00')||b.minutes!==990)throw Error('simultaneous triggers')
 pick('Change time');pick('Back to diner')
 if(b.minutes!==990||!b.trip||b.store.water)throw Error('cancel mutated world')
 pick('Set alarm');pick('Evening rain');pick('Sleep until')
 if(b.minutes!==1080||b.trip||b.store.food!==2||b.store.water!==2||b.bed.due!==1560||read(wildSlot).free.minutes!==1080)throw Error('lost alarm event')
 g.foes.forEach(f=>f.hp=0)
 b.minutes=1420.25
 alarm();pick('Greens ready')
 if(!ui.innerHTML.includes('Day 2 · 02:00 · Night'))throw Error('wrong morning')
 pick('Sleep until')
 if(!b.bed.portions||b.minutes!==1560)throw Error('missed crop')
 g.foes.forEach(f=>f.hp=0)
 g.thirst=87;g.hunger=80;alarm();pick('Daybreak')
 if(actions[1])throw Error('unsafe nap')
 pick('Change time');pick('Short nap')
 if(!actions[1])throw Error('short nap unavailable')
 const f=g.foes[0];f.p=[g.p[0]+9,g.p[1]];f.hp=2;f.visiblePlayer=true
 actions[1]()
 if(b.minutes!==1560||mode!=='diner')throw Error('rest while pursued')
 f.hp=0;alarm();pick('Short nap');pick('Sleep until')
 if(b.minutes!==1620||Math.abs(g.thirst-93.3)>.001)throw Error('short nap cost')
 g.foes.forEach(f=>f.hp=0);b.bed.due=1622
 travel(3)
 if(!ui.innerHTML.includes('Greens expire')||!ui.innerHTML.includes('Day 2 · 03:12')||!ui.innerHTML.includes('Thirst 94%'))throw Error('route warning')
 actions[1]()
 if(b.bed.crop||time()!=='03:12'||Math.floor(g.thirst)!==94)throw Error('wrong arrival')
 if(JSON.stringify(read())!==story)throw Error('story slot')
 menu()
}`)
console.log('Alarm previews, cancellation, trip and crop collisions, short naps, pursuit checks, rollover and travel costs passed')
run(`{
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 let draws=0;const render=actors;actors=()=>{draws++;render()}
 fieldPack();const tick=g.free.minutes;last=performance.now()
 for(let n=1;n<=120;n++)frame(last+1000/60)
 if(draws>13||draws<10||g.free.minutes!==tick)throw Error('menu cadence')
 const paused=draws
 resize();frame(last+1);if(draws!==paused+1)throw Error('rotation lost')
 play();const after=draws
 for(let n=0;n<20;n++)frame(last+1000/60)
 if(draws-after!==20||Math.abs(g.free.minutes-tick-1/3)>.0001)throw Error('resume cadence')
 actors=render;menu()
}`)
console.log('Paused render budget, rotation redraw and full-rate resume passed')

run(`{
 const original=JSON.stringify(read())
 function press(label){
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(o=>o[2].startsWith(label))
  if(!row||!actions[row[1]])throw Error(label+' '+mode+' '+ui.innerHTML.slice(0,200))
  actions[row[1]]()
 }
 for(const h of firHomes){
  create(true);start(true);g.scrap=3
  const local=(x,z)=>[x-22,h.z+h.dir*z]
  const at=(x,z)=>{g.p=local(x,z);if(!clear(...g.p))throw Error('solid '+[x,z])}
  g.foes.forEach(f=>f.hp=0);map();press(h.name)
  if(!path.length||dist(path.at(-1),local(2,4.5))>.4)throw Error('street route')
  at(2,4.5);movePlayer(0,-2*h.dir)
  if(firInside(g.p)||sight(g.p,local(2,2)))throw Error('closed door leak')
  at(2,4.5);interact();press(h.id?'Open door':'Pry lock')
  movePlayer(0,-2*h.dir)
  if(!firInside(g.p))throw Error('entry')
  interact();press('Close door')
  if(clear(...local(2,3.5)))throw Error('close')
  at(-2,2.6);interact();press('Board up')
  if(!firState(h).windowBoard)throw Error('board')
  const remaining=g.scrap
  menu();actions[0]()
  if(!firState(h).windowBoard||g.scrap!==remaining)throw Error('board reload')
  for(const [i,[a,b]] of [[0,[-2.94,-1.77]],[1,[-1.22,-1.72]],[2,[2,-1.65]],[3,[1.78,.1]],[4,[-2.51,1.31]]]){
   at(a,b)
   if(firFocus()?.i!==i)throw Error('focus '+i+' '+JSON.stringify(firFocus()))
   interact();if(!scouting)throw Error('search')
   pack();play();if(scouting||firState(h).stock?.[i])throw Error('interrupt')
   interact();for(let n=0;n<110&&mode==='play';n++)update(.02)
   if(mode!=='loot')throw Error('loot '+mode)
   const k=Object.keys(firLoot[h.id][i])[0],amount=g[k]
   actions[0]()
   if(g[k]!==amount+1)throw Error('transfer')
   menu();actions[0]()
   if(firState(h).stock[i][k]!==firLoot[h.id][i][k]-1)throw Error('restocked')
  }
  at(-2,2.3)
  const f=g.foes[0];Object.assign(f,{hp:2,p:local(-2,4.2),home:local(-2,4.2),seen:g.p.slice(),alert:7,wait:0})
  g.grace=0
  for(let i=0;i<200;i++)update(.02)
  if(!firState(h).windowBoard||g.hp!==3||f.visiblePlayer)throw Error('premature breach')
  for(let i=0;i<120;i++)update(.02)
  if(!firState(h).window||!firState(h).shattered||firState(h).windowBoard)throw Error('failed breach')
  menu()
 }
 create(true);start(true);g.p=[-24,-3.5];interact();press('Break glass')
 if(!g.foes.some(f=>f.sound)||!clear(-24,-4.5))throw Error('glass')
 delete g.free.fir;g.p=[-22,-6];prepare()
 if(!clear(...g.p)||dist(g.p,[-22,-6])>2)throw Error('old position')
 if(JSON.stringify(read())!==original)throw Error('story overwritten')
 menu()
}`)
console.log('Fir Street doors, glass, barricades, attacks, ten separate searches, migration and reload passed')

run(`{
 const original=JSON.stringify(read())
 const find=label=>[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(o=>o[2].startsWith(label))?.[1]
 function tap(label){
  const action=actions[find(label)]
  if(!action)throw Error(label+' in '+mode+' '+ui.innerHTML.slice(-370))
  action()
 }
 function search(label){
  if(fieldVerb()!==label)throw Error('Expected '+label+' got '+fieldVerb())
  interact()
  for(let j=0;j<100&&mode==='play';j++)update(.02)
  if(mode!=='loot')throw Error('search did not finish')
 }
 create(true);start(true)
 const off=()=>g.foes.forEach(f=>f.hp=0)
 for(const h of firHomes){
  const loc=(x,z)=>[x-22,h.z+h.dir*z]
  const sit=(x,z)=>{g.p=loc(x,z);if(!clear(...g.p))throw Error('solid '+[x,z])}
  const state=()=>firState(h)
  off();sit(2,2.5)
  state().door=true
  pack();tap('House')
  if(actions[find('Close or board')])throw Error('claim with open door')
  tap('Resume');interact();tap('Close door')
  const threat=g.foes[0]
  Object.assign(threat,{hp:2,p:loc(-3,-1.8)})
  if(!firRisk(h))throw Error('indoor threat')
  off();pack();tap('House');tap('Claim safehouse');tap('Back')
  if(claimed(h))throw Error('cancelled claim')
  tap('Claim safehouse');tap('Move in here')
  if(!claimed(h)||claimed(firHomes[1-h.id]))throw Error('ownership')
  const t=g.free.minutes
  tap('Set alarm');tap('Short nap')
  state().window=true
  tap('Sleep until')
  if(g.free.minutes!==t||mode!=='pack')throw Error('open window sleep')
  state().window=false;houseMenu(h);tap('Set alarm');tap('Short nap');tap('Sleep until')
  if(g.free.minutes!==t+60||!claimed(h)||firInside(g.p)!==h||g.foes.some(f=>firInside(f.p))||mode!=='pack')throw Error('unsafe wake')
  off();tap('Resume')
  for(const [i,label,x,z,px,pz] of [[4,'Table',-2.73,1.24,-1.06,.65],[2,'Dresser',2,-1.65,1.74,-1.97]]){
   const name=label.toLowerCase()
   sit(x,z);g.water=2
   search(label);tap('Store supplies');tap('Store clean water')
   if(g.water!==1)throw Error('write inventory')
   tap('Back to');tap('Move '+name);tap('Cancel')
   if(state().moved?.[i])throw Error('cancelled move')
   const f=g.foes[0]
   const [a,b]=firSpots[i]
   Object.assign(f,{hp:2,p:loc(a,b)})
   movePiece(h,i)
   if(find('Spot occupied')==null||actions[find('Spot occupied')])throw Error('body overlap')
   f.p=loc(0,6);f.alert=0;f.visiblePlayer=false;f.wind=f.charge=0
   movePiece(h,i);tap('Slide '+name)
   if(!f.sound||!state().moved[i]||clear(...loc(a,b))||!clear(...loc(...firFurniture[i])))throw Error('shift '+label)
   off();save();menu();actions[0]()
   if(!state().moved[i]||!claimed(h)||!cacheNotes().includes(h.name+' · '+label))throw Error('saved move')
   sit(px,pz);search(label);tap('Take clean water')
   if(g.water!==2||state().stock[i].water!==(firLoot[h.id][i].water||0))throw Error('duplicate inventory')
   tap('Leave')
  }
  sit(1.72,.1);search('Bedside')
  const stock=state().stock[3];g.scrap=3
  tap('Store supplies');tap('Store scrap')
  if(g.scrap!==2||actions[find('Store scrap')])throw Error('capacity')
  tap('Leave')
  state().door=true
  route(...loc(2,4.5))
  if(!path.length||path.some(p=>!clear(...p))||dist(path.at(-1),loc(2,4.5))>.3)throw Error('blocked exit')
  state().door=false
  const used=townGrid
  route(...loc(2,4.5))
  if(townGrid!==used||dist(path.at(-1),loc(2,4.5))<.6)throw Error('stale route')
 }
 if(!g.free.fir.every(s=>s.stock[3].scrap===1)||g.free.store.scrap!==0)throw Error('storage leaked')
 if(JSON.stringify(read())!==original)throw Error('story changed')
 menu()
}`)
console.log('Safehouse claims, cancellation, danger, sleep, item limits, shifts, collision, noise, saved inventory and route reuse passed')

run(`{
 create(true);start(true)
 g.foes.forEach(f=>f.hp=0)
 let routes=0
 for(const h of firHomes)for(const t of [false,true])for(const d of [false,true]){
  const loc=(x,z)=>[x-22,h.z+h.dir*z]
  const s=firState(h)
  s.moved={2:d,4:t}
  const spots=[[-2.94,-1.77],[-1.22,-1.72],d?[1.74,-1.97]:[2,-1.65],[1.78,.1],t?[-1.06,.65]:[-2.51,1.31]]
  for(const slot of ['window','door']){
   s[slot]=true
   for(const [i,spot] of spots.entries()){
    g.p=loc(slot==='window'?-2:2,4.5)
    const end=loc(...spot)
    route(...end);if(dist(path.at(-1),end)>.4)throw Error('inaccessible '+[h.id,i,d,t,slot])
    for(const dest of path){
     const delta=[dest[0]-g.p[0],dest[1]-g.p[1]]
     movePlayer(...delta);if(dist(dest,g.p)>.001)throw Error('blocked')
    }
    if(firFocus()?.i!==i)throw Error('unreachable furniture '+[h.id,i,d,t,slot])
    routes++
   }
   s[slot]=false
  }
 }
 menu()
 console.log(routes,'house routes walked with changed layouts')
}`)

run(`{
 for(const hz of [40,60,90])for(const h of firHomes)for(const slot of ['door','window'])for(const boarded of [true,false]){
  create(true);start(true)
  const loc=(x,z)=>[x-22,h.z+h.dir*z],a=slot==='door'?2:-2
  g.foes.forEach(f=>f.hp=0)
  g.p=loc(a,2.1);g.grace=0
  const f=g.foes[0];Object.assign(f,{hp:2,p:loc(a,5.55),home:loc(a,5.55),wait:0})
  firState(h)[slot+'Board']=boarded
  firNoise(h,slot,10)
  let entered=false
  for(let i=0;i<10*hz&&mode==='play';i++){update(1/hz);if(firInside(f.p))entered=true; if(g.hp<3)break}
  if(!entered||g.hp===3)throw Error('pursuit failed '+[hz,h.id,slot,boarded])
  menu()
 }
 console.log('24 pursuit combinations checked')
}`)
run(`{create(true);start(true);g.p=[-22,-8];g.foes.forEach(f=>f.hp=0)
let built=0;const build=firModel
firModel=(...args)=>{built++;return build(...args)}
for(const h of firHomes){
  g.p=[-22,h.z]
  const s=firState(h)
  s.stock={2:{water:4,kits:4,parts:2,food:2},4:{scrap:1,water:2,kits:1,food:1}}
  g.free.safehouse=h.id
  third=false
  frame(last+16)
  const baseline=built
  for(let k=0;k<80;k++)frame(last+16)
  if(built!==baseline||!h.model)throw Error("regenerated")
  for(const move of [true,false]){
   s.moved={2:move,4:move}
   let old=h.model
   frame(last+16)
   if(old===h.model)throw Error("outdated")
  }
  const prior=h.model
  firTransfer(h,4,s.stock[4],g,"water",()=>{})
  frame(last+16)
  if(prior===h.model)throw Error("supplies not rendered")
}
firModel=build;menu()
console.log('house mesh retained for 160 frames and rebuilt for moves and stock changes')
}`)

run(`{
 const prior=JSON.stringify(read())
 function press(label){
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label))
  if(!row||!actions[row[1]])throw Error(label+' in '+mode+' '+ui.innerHTML.slice(-400))
  actions[row[1]]()
 }
 create(true);start(true)
 const k=g.free.kit
 g.foes.forEach(f=>f.hp=0)
 if(kitCapacity()!==9||loadUnits()!==3)throw Error('default load')
 rummage(2);press('Take claw hammer');press('Leave')
 pack();press('Detailed inventory');press('Tools');press('Claw hammer');press('Equip main');press('Resume')
 if(worn('Main')!==k.items.hammer||kitIds('t2').length)throw Error('equipping')
 fight();for(let j=0;j<30;j++)update(.02)
 if(worn('Main').left!==18)throw Error('wear on miss')
 for(const [type,cost] of Object.entries({hammer:13,bar:15,axe:24,club:10,blade:7})){
  kitMove(type,'pack');fitItem(type,'Main')
  g.p=[0,0];g.stam=100;g.grace=5
  const f=g.foes[0];Object.assign(f,{hp:2,p:[0,-1.6],home:[0,-1.6],wait:8,alert:0,recoil:0,exposed:0})
  g.scrap=0;g.food=g.parts=g.water=0
  const before=worn('Main').left
  fight(0)
  if(g.stam!==100-cost-(heavy()?4:0))throw Error('weapon cost '+type)
  for(let j=0;j<6;j++)update(.02)
  if(f.hp!==(type==='axe'?0:1)||worn('Main').left!==before-1)throw Error('hit '+type)
  frame(last+16)
  f.hp=0;for(let j=0;j<25;j++)update(.02)
 }
 fitItem('bar','Off hand');pack();press('Swap · Crowbar')
 if(worn('Main').type!=='bar'||worn('Off hand').type!=='blade')throw Error('off hand')
 g.p=[-20,-3.5];interact();press('Pry with crowbar')
 if(!g.free.fir[0].door||g.scrap||worn('Main').left!==22)throw Error('pry')
 k.items.bar.left=1;wearDown(k.items.bar)
 if(readyWeapon())throw Error('broken weapon')
 g.scrap=1;itemMenu('bar','Tools');press('Repair')
 if(g.scrap||readyWeapon()?.left!==12)throw Error('repair')
 g.water=2;press('Drop here');press('Drop clean water')
 const p=pileNear()
 if(worn('Main')||!p||g.water!==1)throw Error('drop')
 g.p=[0,0];if(pileNear())throw Error('remote pickup')
 g.p=[-20,-3.5];save();menu();actions[0]()
 groundView();press('Take crowbar');press('Pick up clean water')
 if(g.water!==2||pileNear()||g.free.kit.items.bar.left!==12)throw Error('pickup state')
 const amount=g.free.kit.items.bar.left
 firSearch({h:firHomes[1],i:2});press('Store supplies');press('Stash crowbar');press('Back to dresser');press('Take crowbar')
 if(g.free.kit.items.bar.left!==amount||kitIds('f12').includes('bar'))throw Error('furniture transfer')
 kitMove('frame','pack');fitItem('frame','Back')
 g.scrap=12;walking=true;g.quiet=false;g.run=true;g.stam=100
 kitTick(5.01)
 if(kitCapacity()!==18||worn('Back').left!==79||!heavy())throw Error('straps')
 walking=false;g.run=false;g.scrap=0
 for(const id of ['tabs','wash','meds','coat','hat','boots','pear','roll'])kitMove(id,'pack')
 for(const [id,slot] of [['coat','Torso'],['hat','Head'],['boots','Feet'],['pear','Belt']])fitItem(id,slot)
 g.p=[0,0];g.hunger=g.thirst=48;pack();press('Belt · Ripe pear')
 if(g.hunger!==24||g.thirst!==24||worn('Belt'))throw Error('belt')
 g.quiet=true;hurt(g.foes[0])
 if(g.hp!==3||worn('Feet').left!==1)throw Error('boots')
 g.quiet=false;hurt(g.foes[0])
 if(g.hp!==3||worn('Torso').left!==2)throw Error('coat')
 unclip('coat');hurt(g.foes[0]);const area=wounds()[0]
 if(!kitUse('tabs')||hurtPart(area)||!kitUse('wash')||g.free.kit.risk!=null)throw Error('care')
 hurt(g.foes[0]);advanceField(241)
 if(!fever()||!hurtPart(area)||!kitUse('meds')||fever())throw Error('fever')
 advanceField(960)
 if(!expired(g.free.kit.items.roll)||kitUse('roll'))throw Error('spoilage')
 if(JSON.stringify(read())!==prior)throw Error('story slot')
 delete g.free.kit;g.free.safehouse=1;save();menu();actions[0]()
 if(!g.free.kit||g.free.safehouse!==1||kitCapacity()!==9)throw Error('migration')
 menu()
}`)
console.log('Living inventory, wear, repairs, hits, clothing, fever, food, swaps, shared storage, drops, old saves and reload passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 g.free.minutes=479;g.free.store.food=4;g.free.store.water=4;g.food=g.water=3
 advanceField(1)
 if(g.free.store.food!==4||g.free.store.water!==4)throw Error('legacy ration default')
 // Use the menu and start the plan after breakfast; no retroactive charge.
 rationPlan();actions[1]()
 if(g.free.rations.day||g.free.store.food!==4)throw Error('retroactive breakfast')
 advanceField(1440)
 if(g.free.store.food!==3||g.free.store.water!==3||g.food!==3||g.water!==3||!wellFed(g.free))throw Error('ration accounting')
 const day=g.free.rations.day
 save();menu();actions[0]()
 shareBreakfast()
 if(g.free.rations.day!==day||g.free.store.food!==3||g.free.store.water!==3)throw Error('duplicate breakfast')
 g.free.helped=true;g.free.store.water=0
 startOuting('food')
 if(g.free.trip.n!==4)throw Error('fed trip bonus')
 advanceField(1440)
 // The current next breakfast had a meal but no clean water after arrival.
 if(g.free.rations.day!==day+1||!g.free.rations.food||g.free.rations.water!==true)throw Error('trip delivered before breakfast')
 g.free.store.food=0;g.free.store.water=1
 advanceField(1440)
 if(g.free.rations.food||!g.free.rations.water||wellFed(g.free)||g.free.rations.missed!==1||g.free.store.water!==0)throw Error('partial breakfast')
 rationPlan();actions[1]()
 g.free.store.food=g.free.store.water=2
 advanceField(1440)
 if(g.free.store.food!==2||g.free.store.water!==2)throw Error('opt out')
 rationPlan();actions[1]()
 g.free.minutes=1440*8+479;g.free.store.food=2;g.free.store.water=2;g.free.helped=true;g.free.roundsOn=true
 advanceField(1)
 if(g.free.store.food!==1||g.free.store.water!==1||g.free.trip)throw Error('ration before roundup')
 if(JSON.stringify(read())!==story)throw Error('story changed')
 menu()
}`)
console.log('Shared table: explicit opt-in, daily ledger, supply accounting, bonus, shortage, toggle, reload, ordering and story isolation passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 if(g.free.fatigue!==0||fatigueRecovery()!==1)throw Error('fresh fatigue')
 advanceField(720)
 if(Math.abs(g.free.fatigue-50)>1e-6)throw Error('awake fatigue')
 advanceField(180,1.6)
 if(Math.abs(g.free.fatigue-70)>1e-6||fatigueRecovery()!==.75)throw Error('effort fatigue')
 advanceField(360)
 if(fatigueRecovery()!==.55)throw Error('severe fatigue')
 g.p=[-8,-7.1];g.hunger=g.thirst=0
 const before=g.free.fatigue
 if(!timePreview(60,true).includes('Fatigue '+Math.round(before-12.5)+'%'))throw Error('sleep preview')
 takeRest(60)
 if(Math.abs(g.free.fatigue-(before-12.5))>1e-6||g.stam!==100)throw Error('rest')
 const tired=g.free.fatigue
 save();menu();actions[0]()
 if(g.free.fatigue!==tired)throw Error('fatigue reload')
 g.foes.forEach(f=>f.hp=0);g.stam=50;g.hunger=g.thirst=0;g.p=[-8,-7.1]
 g.free.fatigue=95;g.stam=50;g.cool=0;g.tired=0;g.run=false
 update(.1)
 if(Math.abs(g.stam-50-.1*15*.55)>1e-6)throw Error('fatigue recovery penalty')
 g.free.fatigue=0;g.stam=50;update(.1)
 if(Math.abs(g.stam-51.5)>1e-6)throw Error('rested recovery')
 delete g.free.fatigue;save();menu();actions[0]()
 if(g.free.fatigue!==0||JSON.stringify(read())!==story)throw Error('migration or story isolation')
 g.free.fatigue=95;g.hp=1;hurt()
 if(g.name!=='Robin'||g.free.fatigue!==0||!g.legacy)throw Error('successor fatigue')
 menu()
}`)
console.log('Long Day fatigue: time, exertion, preview, sleep, reload, recovery and legacy isolation passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 const initial=g.water
 const cold=districts[8]
 g.p=crate(here(cold));g.foes=[]
 g.found[here().key]=true
 trailCache(here())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode)
  actions[row[1]]()
 }
 press('Spring bottles')
 const spring=here(),position=g.p.slice()
 g.foes=[{hp:1,p:g.p.slice()}];springMenu(spring)
 if(actions[1])throw Error('danger at spring')
 g.foes=[];g.p=[0,0];springMenu(spring)
 if(actions[1])throw Error('remote spring')
 g.p=position;springMenu(spring)
 const load=loadUnits()
 for(let i=0;i<3;i++)press('Collect untreated water')
 if(springLeft()||rawBottles().length!==3||g.water!==initial||loadUnits()!==load+3||actions[1])throw Error('source accounting')
 const ids=rawBottles()
 gearMenu('Water');press('Untreated water')
 if(ui.innerHTML.includes('Wear')||ui.innerHTML.includes('Use now'))throw Error('raw drink or wear')
 kitMove(ids[0],'c8')
 save();menu();actions[0]();g.foes=[]
 if(rawBottles().length!==2||springLeft()||!kitIds('c8').includes(ids[0]))throw Error('reload source persistence')
 advanceField(1440)
 if(springLeft()!==3)throw Error('daily spring replenishment')
 g.p=[-8,-7.1];g.foes=[];waterStation()
 if(actions[1])throw Error('unbuilt filter')
 g.free.filter=true;g.foes=[{hp:1,p:g.p.slice()}];waterStation()
 if(actions[1])throw Error('danger at filter')
 g.foes=[];g.p=[0,0];waterStation()
 if(actions[1])throw Error('remote filter')
 g.p=[-8,-7.1];waterStation()
 const timeBefore=g.free.minutes,before=g.water,units=loadUnits()
 press('Treat one bottle')
 if(g.free.minutes!==timeBefore+15||g.water!==before+1||rawBottles().length!==1||loadUnits()!==units)throw Error('filter conversion')
 press('Treat one bottle')
 if(rawBottles().length||actions[1]||g.water!==before+2)throw Error('no duplicate conversion')
 if(!kitIds('c8').includes(ids[0])||JSON.stringify(read())!==story)throw Error('stash or story isolation')
 menu()
}`)
console.log('Coldwater daily source, load, treatment, stash, clean-water accounting, reload and story isolation passed')

run(`{
 const story=JSON.stringify(read())
 function ready(){
  create(true);start(true);g.foes=[]
  g.free.helped=true;g.free.roundsOn=true;g.free.minutes=479
  g.free.store.food=3;g.free.store.water=3;g.free.store.kits=0
  g.food=g.water=5
 }
 function pick(label){
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label))
  if(!row||!actions[row[1]])throw Error(label+' unavailable in '+mode)
  actions[row[1]]()
 }
 ready();roundPlan();pick('Supply board');pick('Food reserve')
 advanceField(1)
 if(g.free.trip?.item!=='food'||g.free.store.water!==2||g.food!==5||g.water!==5)throw Error('food assignment')
 supplyBoard();pick('Medical reserve')
 if(g.free.trip.item!=='food')throw Error('redirected active trip')
 save();menu();actions[0]()
 if(g.free.order!=='kits'||g.free.trip.item!=='food')throw Error('assignment reload')
 advanceField(1440)
 if(g.free.trip?.item!=='kits'||g.free.store.food<1||g.free.store.water<1)throw Error('medical assignment')
 ready();g.free.order='water';advanceField(1)
 if(g.free.trip?.item!=='water')throw Error('water assignment')
 ready();g.free.order='food';g.free.store.food=4;g.free.store.water=0;advanceField(1)
 if(g.free.trip?.item!=='water')throw Error('fallback to shortage')
 ready();g.free.order='water';g.hp=2;advanceField(1)
 if(g.free.trip?.item!=='kits')throw Error('urgent injury priority')
 ready();g.free.store.food=g.free.store.water=4;g.free.order='food';advanceField(1)
 if(g.free.trip)throw Error('unneeded run')
 ready();g.free.store.food=g.free.store.water=1;g.free.order='kits';advanceField(1)
 if(g.free.trip||g.free.store.food!==1||g.free.store.water!==1)throw Error('last ration')
 ready();g.free.order='water';g.free.roundsOn=false;advanceField(1)
 if(g.free.trip)throw Error('key required')
 ready();advanceField(1)
 if(g.free.trip||supplyOrder(g.free)[0]!=='Balanced')throw Error('default balanced')
 if(JSON.stringify(read())!==story)throw Error('story slot')
 menu()
}`)
console.log('Supply Board assignment selection, active trip, reload, medical priority, reserve protection and legacy defaults passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode)
  actions[row[1]]()
 }
 create(true);start(true);g.foes=[]
 if(g.free.len)throw Error('old default')
 g.free.rounds=[1,2,3,4,5,6,7,8,0]
 g.p=districts[8].slice(0,2);g.p=traveler();g.food=5;g.water=5
 if(!canTalk())throw Error('Len unreachable')
 trade();press('Help Len home')
 if(!g.deals[8]||g.food!==4)throw Error('original deal')
 press('Offer Len a bed')
 g.foes=[{hp:1,p:g.p.slice()}];press('Invite Len to Red Pine')
 if(g.free.len)throw Error('recruit in danger')
 g.foes=[];trade();press('Offer Len a bed');press('Invite Len to Red Pine')
 if(!g.free.len||g.free.len.arrives!==g.free.minutes+90||visiting(8)||traveler())throw Error('double visitor or travel')
 save();menu();actions[0]();g.foes=[]
 const b=g.free,s=b.store
 if(!b.len?.arrives||!g.deals[8]||visiting(8))throw Error('recruit reload')
 s.food=5;s.water=5;s.scrap=3
 b.bed={};b.rations={enabled:true}
 advanceField(48)
 if(b.len.day||s.food!==4||s.water!==4||!b.len.arrives)throw Error('ate before arrival')
 advanceField(42)
 if(b.len.arrives||b.len.day)throw Error('journey')
 advanceField(1398)
 if(b.len.day!==2||s.food!==2||s.water!==2||b.bed.crop!=='cress'||b.len.done!=='Planted cress')throw Error('daily ledger and planting')
 if(g.food!==4||g.water!==5)throw Error('took personal pack')
 advanceField(0)
 if(s.food!==2||s.water!==2)throw Error('duplicate breakfast')
 b.rations.enabled=false;b.bed={crop:'pea',stage:0}
 s.food=3;s.water=3
 advanceField(1440)
 if(s.food!==2||s.water!==1||b.len.done!=='Watered pea shoots'||!b.bed.due)throw Error('water job')
 b.bed={crop:'cress',stage:2,portions:2,due:b.minutes+1500}
 s.food=3;s.water=3;s.scrap=2
 advanceField(1440)
 if(s.food!==3||s.water!==2||s.scrap!==1||b.bed.crop||b.len.done!=='Sealed one tin')throw Error('preservation job')
 b.bed={crop:'pea',stage:0};s.food=0;s.water=2
 advanceField(1440)
 if(b.len.food||b.len.done||s.water!==1)throw Error('shortage')
 g.p=[-8,-7.1];g.foes=[];diner();press('Community')
 press('Let Len rest')
 save();menu();actions[0]();g.foes=[]
 if(g.free.len.work!==false)throw Error('assignment not saved')
 communityMenu();press('Ask Len to leave');press('Let Len stay')
 if(!g.free.len)throw Error('cancel release')
 press('Ask Len to leave');press('Say goodbye')
 if(g.free.len||!g.deals[8]||!available(trails[8]))throw Error('release lost original deal')
 if(JSON.stringify(read())!==story)throw Error('story isolation')
 menu()
}`)
console.log('A Second Bed: safe recruitment, visitor isolation, timed arrival, daily resource ledger, tasks, shortage, persistence, voluntary release and original story passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode)
  actions[row[1]]()
 }
 create(true);start(true);g.foes=[]
 g.p=crate(here(districts[1]));g.found[here().key]=true
 const o=here(),pos=g.p.slice()
 trailCache(o);press('Orchard harvest')
 g.foes=[{hp:1,p:pos.slice()}];orchardMenu(o)
 if(actions[1])throw Error('unsafe harvest')
 g.foes=[];g.p=[0,0];orchardMenu(o)
 if(actions[1])throw Error('remote harvest')
 g.p=pos;orchardMenu(o)
 const before=g.free.minutes,load=loadUnits(),old=kitIds('pack').slice(),f=g.food,w=g.water
 for(let i=0;i<3;i++)press('Pick one pear')
 const newIds=kitIds('pack').filter(id=>!old.includes(id))
 if(newIds.length!==3||orchardLeft()||actions[1]||g.free.minutes!==before+30||loadUnits()!==load+3||g.food!==f||g.water!==w)throw Error('harvest account')
 if(newIds.some((id,i)=>g.free.kit.items[id].until!==before+(i+1)*10+480))throw Error('individual expiry')
 kitMove(newIds[0],'c1');save();menu();actions[0]();g.foes=[]
 if(orchardLeft()||!kitIds('c1').includes(newIds[0])||!g.found[o.key])throw Error('harvest reload')
 g.hunger=g.thirst=50
 if(!kitUse(newIds[1])||g.hunger!==26||g.thirst!==26)throw Error('fruit consumption')
 advanceField(480)
 if(!expired(g.free.kit.items[newIds[2]])||kitUse(newIds[2]))throw Error('fruit spoiled')
 advanceField(1440)
 if(orchardLeft()!==3||!g.found[o.key]||JSON.stringify(read())!==story)throw Error('daily harvest or story')
 menu()
}`)
console.log('Orchard Harvest: daily quota, safe access, time cost, individual expiry, consumption, stash, reload and finite crate passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable')
  actions[row[1]]()
 }
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 g.hunger=g.thirst=0;g.quiet=false;g.run=false
 const base=pace()
 if(needLimits().cap!==100)throw Error('default limits')
 g.thirst=84;g.hunger=0;g.stam=100
 advanceField(10)
 if(needLimits().cap!==70||g.stam!==70||Math.abs(pace()-base*.92)>1e-8)throw Error('depletion band')
 g.thirst=95;advanceField(0)
 if(needLimits().cap!==45||g.stam!==45||Math.abs(pace()-base*.8)>1e-8)throw Error('severe band')
 fieldPack();if(!ui.innerHTML.includes('Maximum stamina 45'))throw Error('pack warning')
 if(!timePreview(1).includes('Max stamina 45'))throw Error('preview warning')
 g.water=1;press('Drink');if(needLimits().cap!==100||g.stam!==45)throw Error('recovery cap or instant refill')
 g.hunger=98;g.thirst=0;g.stam=100;save();menu();actions[0]()
 if(g.stam!==45||needLimits().cap!==45)throw Error('legacy reload')
 g.food=1;fieldPack();press('Eat');if(g.hunger!==33||needLimits().cap!==100)throw Error('meal reversal')
 g.hunger=0;g.thirst=87;g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1];takeRest(60)
 if(g.stam!==70||g.thirst<93)throw Error('rest bypass')
 g.hunger=99;g.thirst=99;g.hp=1;hurt()
 if(!g.legacy||g.hunger||g.thirst||g.stam!==100)throw Error('successor needs')
 if(JSON.stringify(read())!==story)throw Error('story save')
 training(2);g.hunger=g.thirst=100
 if(needLimits().cap!==100||needLimits().pace!==1)throw Error('drill isolation')
 menu()
}`)
console.log('Empty Stomach: reversible severity, movement, cap, previews, old save, food, rest, succession and drill isolation passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable')
  actions[row[1]]()
 }
 create(true);start(true);g.foes=[]
 const b=g.free,s=b.store
 g.p=[-8,-7.1];b.filter=true
 if(filterLeft(b)!==12)throw Error('old filter migration')
 for(let i=0;i<2;i++)b.kit.items['fixture'+i]={type:'raw',place:'pack',left:0}
 recalcKit();b.filterUsed=11
 waterStation();press('Treat one bottle')
 if(filterLeft(b)!==0||rawBottles().length!==1||actions[1])throw Error('capacity charge')
 save();menu();actions[0]();g.foes=[]
 if(filterLeft(g.free)!==0)throw Error('filter reload')
 const now=g.free
 now.filterUsed=11;now.minutes=now.nextRain-1
 const before=now.store.water
 advanceField(1)
 if(now.store.water!==before+1||filterLeft(now)!==0)throw Error('partial rain')
 advanceField(1440)
 if(now.store.water!==before+1)throw Error('clogged rain')
 g.p=[0,0];waterStation()
 if(actions[2])throw Error('remote cleaning')
 g.p=[-8,-7.1];g.foes=[{hp:1,p:g.p.slice()}];waterStation()
 if(actions[2])throw Error('unsafe cleaning')
 g.foes=[];now.minutes=now.nextRain-10
 waterStation();const when=now.minutes,water=now.store.water,pack=g.water
 press('Clean filter')
 if(now.minutes!==when+30||now.store.water!==water||filterLeft(now)!==12||g.water!==pack)throw Error('cleaning time or rain ordering')
 press('Treat one bottle')
 if(filterLeft(now)!==11||rawBottles().length||g.water!==pack+1)throw Error('treatment after cleaning')
 advanceField(now.nextRain-now.minutes)
 if(now.store.water!==water+2||filterLeft(now)!==9)throw Error('rain after cleaning')
 if(JSON.stringify(read())!==story)throw Error('story isolation')
 menu()
}`)
console.log('Clean Filter: capacity, manual treatment, partial and blocked rain, safe cleaning, reload and clock ordering passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable '+mode)
  actions[row[1]]()
 }
 create(true);start(true);g.foes=[];g.p=[-8,-7.1]
 const b=g.free,k=b.kit
 const give=(id,type,until,place='pack')=>k.items[id]={type,place,left:0,until}
 b.minutes=450;b.rations={enabled:true};b.len={work:false}
 b.store.food=2;b.store.water=4
 give('fresh-a','pear',530);give('fresh-b','pear',560);give('fresh-c','roll',600);give('fresh-d','pear',480);give('fresh-e','pear',570)
 recalcKit();const load=loadUnits()
 locker();press('Fresh shelf')
 for(let i=0;i<2;i++)press('Share ripe pear')
 press('Share bread roll')
 if(freshMeals()!==2||freshMeals(nextBreakfast())!==2||loadUnits()!==load-3)throw Error('shared inventory accounting')
 give('expired','pear',480,freshShelf)
 give('lone','pear',580,freshShelf)
 if(freshMeals()!==3||freshMeals(nextBreakfast())!==2)throw Error('expiry forecast')
 save();menu();actions[0]();g.foes=[]
 if(freshMeals(nextBreakfast())!==2)throw Error('fresh reload')
 const now=g.free,items=now.kit.items
 advanceField(30)
 if(now.store.food!==2||now.store.water!==2||!now.rations.food||!now.len.food)throw Error('fresh breakfast accounting')
 if(items['fresh-a']||items['fresh-b']||items['fresh-c']||!items.expired||!items.lone)throw Error('oldest complete meal or expiry')
 g.p=[-8,-7.1];freshShelfMenu();press('Discard spoiled')
 if(items.expired)throw Error('discard spoiled')
 press('Take ripe pear')
 if(items.lone.place!=='pack'||items.lone.until!==580)throw Error('reclaim original expiry')
 advanceField(1440)
 if(now.store.food!==0||now.store.water!==0)throw Error('tin fallback')
 if(JSON.stringify(read())!==story)throw Error('story isolation')
 menu()
}`)
console.log('Fresh Table: ownership, forecast, oldest meal, breakfast order, fallback, expiry and reload passed')

// A seven-day resource-loop simulation with all existing survival systems.
// Use actual menus, real travel/clock costs and reloads; nearby coordinates
// isolate local approach and combat randomness, not the resource ledger.
run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable '+mode+' day '+dayNumber())
  actions[row[1]]()
 }
 const quiet=()=>g.foes.forEach(f=>f.hp=0)
 const home=()=>{travel(0);press('Travel now');quiet();g.p=[-8,-7.1];diner()}
 const visit=(i)=>{travel(i);press('Travel now');quiet();g.p=crate(here());searchBox()
  if(!g.found[here().key]){press('Take supplies');searchBox()}
 }
 const stock=()=>g.free.store
 const feed=()=>{
  if(g.hunger>=60){if(!g.food){locker();press('Take tinned')}fieldPack();press('Eat')}
  if(g.thirst>=45){if(!g.water){locker();press('Take clean')}fieldPack();press('Drink')}
 }
 create(true);start(true);quiet()
 // Established base fixture: no resource injection after setup.
 g.free.minutes=360;g.free.filter=true;g.free.bed={};g.free.helped=true;g.free.roundsOn=true
 g.free.rations={enabled:true};g.free.len={work:true};g.free.order='food';g.deals[8]=true
 g.free.store.food=4;g.free.store.water=4;g.free.store.scrap=2
 g.food=3;g.water=3;g.hunger=0;g.thirst=0
 for(let day=1;day<=7;day++){
  const start=g.free.minutes
  if(dayNumber()!==day||start%1440!==360)throw Error('day boundary '+day)
  visit(1);press('Orchard harvest')
  for(let j=0;j<3;j++)press('Pick one pear')
  home();locker();press('Fresh shelf');press('Share ripe pear');press('Share ripe pear')
  if(freshMeals(nextBreakfast())!==1)throw Error('fresh breakfast forecast day '+day)
  const fruit=kitIds('pack').find(id=>g.free.kit.items[id].type==='pear'&&!expired(g.free.kit.items[id]))
  if(g.hunger>0&&fruit)kitUse(fruit)
  advanceField(start+120-g.free.minutes)
  if(!g.free.rations.food||!g.free.rations.water||!g.free.len.food||!g.free.len.water)throw Error('missed resident breakfast day '+day)
  visit(8);press('Spring bottles')
  for(let j=0;j<3;j++)press('Collect untreated water')
  home();waterStation()
  if(filterLeft(g.free)<5)press('Clean filter')
  for(let j=0;j<3;j++)press('Treat one bottle')
  locker();while(g.water>3)press('Store clean')
  // Keep the full day's reserves available while spending surplus on the player.
  while(stock().food>3&&g.food<3)press('Take tinned')
  while(stock().water>3&&g.water<3)press('Take clean')
  advanceField(start+360-g.free.minutes);feed()
  advanceField(360);feed()
  advanceField(240);feed()
  g.p=[-8,-7.1];quiet();diner();press('Sleep 8')
  if(g.hp!==3||g.dead||g.hunger>=98||g.thirst>=95||g.free.fatigue>=70)throw Error('survival imbalance day '+day)
  save();menu();actions[0]();quiet();g.p=[-8,-7.1]
 }
 if(dayNumber()!==8||!g.free.len||!g.free.filter||!g.deals[8]||JSON.stringify(read())!==story)throw Error('week reload')
 console.log('Week-end reserves:',g.food,g.water,stock().food,stock().water,'filter',filterLeft(g.free))
 menu()
}`)
console.log('Seven-day established-community resource loop: orchard, spring, travel, fresh meals, filter upkeep, sleep, resident work and nightly reloads passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true);g.foes=[]
 const b=g.free;b.minutes=479;b.len={work:true};b.bed={};g.deals[8]=true
 for(let i=0;i<3;i++){
  advanceField(i?1440:1)
  if(b.len?.missed!==i+1||b.len.done)throw Error('missed streak '+i)
 }
 if(!residentStatus(b).includes('Will leave')||!timePreview(1440).includes('Len may leave'))throw Error('warning')
 save();menu();actions[0]();g.foes=[]
 const now=g.free
 if(now.len.missed!==3)throw Error('warning persistence')
 now.store.food=1;now.store.water=1
 advanceField(1440)
 if(now.len.missed||now.len.done!=='Planted cress')throw Error('full meal reset')
 advanceField(1440*3)
 if(now.len.missed!==3)throw Error('multi-day shortfall')
 advanceField(1440)
 if(now.len||!now.lenLeft||now.lenLeft.arrives!==now.minutes+90||canInviteLen(now)||!g.deals[8])throw Error('departure')
 const site=districts[8]
 g.p=site.slice(0,2)
 if(visiting(8)||traveler())throw Error('duplicate while travelling')
 save();menu();actions[0]();g.foes=[]
 if(!g.free.lenLeft||canInviteLen(g.free))throw Error('departure reload')
 advanceField(90)
 if(canInviteLen(g.free))throw Error('cooldown')
 advanceField(1440*2)
 if(!canInviteLen(g.free))throw Error('no second chance')
 if(!visiting(8))advanceField(1440)
 g.p=traveler();if(!canTalk())throw Error('return visitor')
 trade()
 const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Offer Len'))
 if(!row||!actions[row[1]])throw Error('reinvite unavailable')
 actions[row[1]]();actions[0]()
 if(!g.free.len||g.free.lenLeft||visiting(8)||!g.deals[8])throw Error('reinvite duplicates')
 if(JSON.stringify(read())!==story)throw Error('story isolation')
 menu()
}`)
console.log('Fragile Trust: shortages, warning, full breakfast recovery, departure, reload, cooldown and re-invitation passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true);g.foes=[];g.p=[-8,-7.1]
 const b=g.free;b.len={arrives:b.minutes+90,work:true}
 if(lenAtHome())throw Error('resident drawn before arrival')
 advanceField(90)
 if(!lenAtHome()||visiting(8)||!clear(...lenAtHome().p))throw Error('resident home position')
 b.len.day=dayNumber();b.len.done='Planted cress';b.bed={crop:'cress',stage:0}
 for(let t=480;t<=570;t++){
  b.minutes=t
  const p=lenAtHome()
  if(!p||!clear(...p.p)||!Number.isFinite(p.angle))throw Error('unsafe work pose '+t)
 }
 b.minutes=480;save();menu();actions[0]()
 if(!lenAtHome()||visiting(8))throw Error('resident reload')
 g.p=[500,500];if(lenAtHome())throw Error('home rendering far away')
 g.p=[-8,-7.1];delete g.free.len
 if(lenAtHome()||JSON.stringify(read())!==story)throw Error('departure or story isolation')
 menu()
}`)
console.log('Home Faces: persistent home presence, garden route, clear ground, distant culling and no duplicate visitor passed')

run(`{
 const story=JSON.stringify(read())
 const pick=prefix=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable '+mode)
  actions[row[1]]()
 }
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 const h=firHomes[1],local=(x,z)=>[x-22,h.z+h.dir*z]
 g.p=local(-2,2.3);g.scrap=5
 const s=firState(h);s.windowBoard=true;s.windowWear=2
 const entry=()=>firEntry({h,slot:'window',label:'Window'})
 entry();if(!ui.innerHTML.includes('4/6 hits'))throw Error('condition')
 const clock=g.free.minutes
 pick('Reinforce boards')
 if(g.scrap!==4||!s.windowBrace||barrierRemaining(s,'window')!==7||g.free.minutes!==clock+20)throw Error('reinforcement')
 entry();pick('Repair boards')
 if(g.scrap!==3||s.windowWear||barrierRemaining(s,'window')!==9||g.free.minutes!==clock+35)throw Error('repair')
 const mesh=firModel(h,s,false)
 save();menu();actions[0]()
 let saved=firState(h)
 if(!saved.windowBrace||barrierRemaining(saved,'window')!==9)throw Error('reinforcement reload')
 const f=g.foes[0];Object.assign(f,{hp:2,p:local(-2,4.2),home:local(-2,4.2),seen:g.p.slice(),alert:7,wait:0})
 for(let i=0;i<8;i++)if(!firBreach(f,.85)||!saved.windowBoard)throw Error('premature enhanced breach '+i)
 if(!firBreach(f,.85)||saved.windowBoard||saved.windowBrace||!saved.shattered||!saved.window)throw Error('breach reset')
 entry();const unsafe=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Restore window'))
 if(!unsafe||actions[unsafe[1]])throw Error('repair during attack')
 g.foes.forEach(f=>f.hp=0);entry();pick('Restore window')
 if(saved.shattered||saved.window||g.scrap!==1||g.free.minutes!==clock+65||clear(...local(-2,3.5)))throw Error('restoration')
 entry();pick('Lift sash')
 if(!saved.window||!clear(...local(-2,3.5)))throw Error('restored opening')
 if(JSON.stringify(read())!==story)throw Error('story slot')
 menu()
}`)
console.log('Hold the Line: repaired damage, reinforcement, breach, safe restoration, costs, time and reload passed')

run(`{
 const story=JSON.stringify(read())
 const press=(prefix)=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable '+mode)
  actions[row[1]]()
 }
 create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
 diner();press('Search pantry');press('Take clean cloth')
 if(clothIds().length!==1||kitIds('t0').includes('cloth-find-0'))throw Error('unique cloth')
 press('Back to diner');press('Workbench');const clock=g.free.minutes,kits=g.kits,water=g.water
 press('Craft field dressing')
 if(g.kits!==kits+1||g.water!==water-1||clothIds().length||g.free.minutes!==clock+20)throw Error('craft accounting')
 save();menu();actions[0]();g.foes.forEach(f=>f.hp=0)
 if(kitIds('t0').includes('cloth-find-0')||clothIds().length)throw Error('restock')
 // Scavenge two cloth rolls from the same dresser.
 g.p=[-24,8];firSearch({h:firHomes[1],i:2})
 press('Take clean cloth');press('Take clean cloth')
 g.p=[-8,9];g.scrap=1;workbench(2);press('Craft canvas pack')
 const newPack=kitIds('pack').find(id=>id.startsWith('crafted'))
 if(!newPack||g.free.kit.items[newPack].type!=='satchel'||g.scrap||clothIds().length)throw Error('pack output')
 kitMove('cloth-find-1','pack');worn('Back').left=0
 g.p=[0,0];workbench(2);if(actions[1]||actions[2]||actions[3])throw Error('remote work')
 g.p=[-8,9];g.foes[0].hp=2;g.foes[0].p=g.p.slice();workbench(2)
 if(actions[3])throw Error('unsafe work')
 g.foes.forEach(f=>f.hp=0);workbench(2);press('Patch canvas pack')
 if(worn('Back').left!==20||clothIds().length)throw Error('patch')
 save();menu();actions[0]()
 if(!kitIds('pack').includes(newPack)||kitIds('f04').includes('cloth-find-1')||worn('Back').left!==20)throw Error('persistence')
 if(JSON.stringify(read())!==story)throw Error('story slot')
 menu()
}`)
console.log('Workbench: unique material migration, crafting, repair, time, resource cost, proximity and reload passed')

run(`{
 // Library adapters preserve strict edge semantics and state outcomes.
 const blocks=Array.from({length:40},(_,i)=>[i%8,Math.floor(i/8),.31,.39]),tile={blocks}
 for(let x=-1;x<9;x+=.1)for(let z=-1;z<6;z+=.1){
  const prior=blocks.some(([a,b,r,s])=>Math.abs(a-x)<r&&Math.abs(b-z)<s)
  if(tileBlocked(tile,x,z)!==prior)throw Error('indexed collision mismatch '+x+','+z)
 }
 if(!tile.blockIndex)throw Error('no spatial index')
 for(let i=0;i<=4;i++){
  if(ABSENTLib.residentBreakfast(i,true)!==0||ABSENTLib.residentBreakfast(i,false)!==Math.min(4,i+1))throw Error('state machine mismatch')
 }
 const route=ABSENTLib.gridPath([[0,1,0],[0,0,0],[0,1,0]],[0,0],[2,0])
 if(!route||route.length!==5)throw Error('grid obstacle route')
 if(ABSENTLib.gridPath([[0,1,0],[0,1,0]],[0,0],[2,0])!==null)throw Error('grid impossible route')
 // Exercise the fallback with an original collision layout.
 create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-24,-3.5]
 const target=[-24,-5.8],h=firHomes[0]
 firState(h).window=false;firState(h).door=true
 const next=boxedDetour(g.p,target)
 if(next&&(!clear(...next)||!sight(g.p,next)))throw Error('fallback through wall')
 g.p=[20,-7];const goal=[25,-7],around=boxedDetour(g.p,goal)
 if(sight(g.p,goal)||!around||dist(g.p,around)<.1||!clear(...around)||!sight(g.p,around))throw Error('fallback around bus')
 menu()
}`)
console.log('Open Foundations: 7000 indexed collision comparisons, state machine, grid path and bounded fallback passed')

run(`{
 if(groundPixels.length!==4096||groundPixels.every(x=>x===groundPixels[0]))throw Error('texture payload')
 if(ABSENTArt.feet.length!==2||ABSENTArt.watering.length!==2)throw Error('clips missing')
 for(let i=-20;i<=20;i++){
  const a=ABSENTLib.groundTint(i,3)
  if(!Number.isFinite(a)||a!==ABSENTLib.groundTint(i,3))throw Error('noise determinism')
  for(const frames of [...ABSENTArt.feet,...ABSENTArt.watering])if(clipPose(frames,i/17).some(x=>!Number.isFinite(x)))throw Error('clip interpolation')
 }
 create(true);start(true)
 for(const f of g.foes){f.blend=1;f.paceBlend=.2;f.motion=2;f.wind=f.charge=f.recoil=0;const pose=poseRig(false,f,true,0,0);if(pose.flat(2).some(v=>!Number.isFinite(v)))throw Error('walk pose')}
 const pose=poseRig(false,null,false,0,0,0,'water');if(pose.flat(2).some(v=>!Number.isFinite(v)))throw Error('watering pose')
 menu()
}`)
console.log('Field Motion: CC0 texture and retarget samples, deterministic noise and finite rig poses passed')

run(`{
 for(const [name,data] of Object.entries(ABSENTProps)){
  if(!data.v.length||!data.f.length||data.v.flat().some(v=>!Number.isFinite(v))||data.f.some(f=>f.slice(0,3).some(i=>i<0||i>=data.v.length)))throw Error('invalid prop '+name)
 }
 const drop=ABSENTLib.bundleDrop()
 if(drop.length!==43||drop[0]<.5||drop.at(-1)!==0||drop.some(v=>!Number.isFinite(v)||v<0))throw Error('physics sample')
 create(true);start(true);g.foes.forEach(f=>f.hp=0);g.food=2;groundView()
 const p=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Drop tinned'))
 actions[p[1]]();const id=pileNear()
 if(!bundleDrops.has(id)||g.free.kit.piles[id].stock.food!==1||g.food!==1)throw Error('drop accounting')
 save();menu();actions[0]()
 if(g.free.kit.piles[id].stock.food!==1||g.food!==1)throw Error('drop reload')
 menu()
}`)
console.log('Found Objects: imported meshes, fixed-step physics sample, bundle accounting and save passed')

run(`{
 const story=JSON.stringify(read())
 create(true);start(true)
 const raw=JSON.stringify(g)
 if(!validBackup(raw,wildSlot)||validBackup(raw,slot)||validBackup('bad',wildSlot)||validBackup('null',wildSlot))throw Error('validate backup')
 if(validBackup(JSON.stringify({...g,p:[0,null]}),wildSlot))throw Error('invalid coordinates')
 if(backupEnabled())throw Error('VM should not create database')
 save();menu();actions[0]()
 if(g.name!==JSON.parse(raw).name||JSON.stringify(read())!==story)throw Error('save compatibility')
 menu()
}`)
console.log('Safe Keeping: mode separation, malformed snapshots and canonical legacy save passed')

run(`{
 create(true);start(true)
 const seed=g.free.worldSeed,rounds=JSON.stringify(g.free.rounds)
 if(typeof seed!=='string'||!seed||rounds!==JSON.stringify(visitorRounds(seed)))throw Error('missing reproducible world seed')
 save();menu();actions[0]()
 if(g.free.worldSeed!==seed||JSON.stringify(g.free.rounds)!==rounds)throw Error('seed/round reload')
 // Old saves used a stored random permutation, which must remain authoritative.
 delete g.free.worldSeed;g.free.rounds=[8,7,6,5,4,3,2,1,0]
 save();menu();actions[0]()
 if(g.free.worldSeed!==undefined||JSON.stringify(g.free.rounds)!=='[8,7,6,5,4,3,2,1,0]')throw Error('legacy rotation changed')
 menu()
}`)
console.log('Field Tools: new world seed and saved visitor rotation preserved')

run(`{
 if(ABSENTMaterials.size!==64||surfacePixels.length!==64*64*4)throw Error('surface atlas size')
 for(let kind=1;kind<=4;kind++){
  let mean=0,count=0,seen=new Set
  for(let i=kind-1;i<surfacePixels.length;i+=4){mean+=surfacePixels[i];count++;seen.add(surfacePixels[i])}
  if(Math.abs(mean/count-128)>1||seen.size<12)throw Error('surface atlas channel '+kind)
  const old=v.slice();v.length=0
  box(0,0,0,1,1,1,0x886644,kind)
  for(let j=3;j<v.length;j+=6)if(Math.floor(v[j]/4)!==kind)throw Error('missing surface tag')
  v.length=0;v.push(...old)
 }
}`)
console.log('Surface Atlas: four licensed map channels, dimensions and material tags passed')

run(`{
 if(ABSENTGroundCompressed.width!==128||ABSENTGroundCompressed.height!==128||groundTextureMode!=='LUMINANCE')throw Error('ground fallback')
 if(ABSENTHuman.v.length!==335||ABSENTHuman.i.length!==1917||ABSENTHuman.v.flat().some(n=>!Number.isFinite(n)))throw Error('anatomical head')
 for(const d of Object.values(ABSENTClothes))if(d.v.flat().some(n=>!Number.isFinite(n))||d.i.some(i=>i>=d.v.length))throw Error('clothing index')
 for(const d of [...Object.values(ABSENTTrees),...Object.values(ABSENTForest),...Object.values(ABSENTScans)])if(d.v.flat().some(n=>!Number.isFinite(n))||d.f.some(f=>f.slice(0,3).some(i=>i>=d.v.length)))throw Error('visual geometry index')
}`)
console.log('Weathered World: surface tags, finite head and clothes, tree/scan geometry and ground fallback passed')

run(`{
 if(ABSENTStreetArt.sedan.f.length!==1048||ABSENTStreetArt.noParking.f.length!==206)throw Error('street art counts')
 if(ABSENTZombieIdle.frames.length!==32)throw Error('infected idle samples')
 for(const d of Object.values(ABSENTKayTools))if(d.v.flat().some(n=>!Number.isFinite(n))||d.f.some(f=>f.slice(0,3).some(i=>i>=d.v.length)))throw Error('kay tools geometry')
}`)
console.log('Road and Rain: street prop geometry, KayKit stock assets and zombie idle samples passed')

run(`{
 const press=prefix=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode);actions[row[1]]()
 }
 create(true);start(true);g.foes=[];g.scrap=3
 const b=g.free,s=b.store
 if(b.security)throw Error('legacy/default auto build')
 securityMenu();press('Build watch post')
 if(g.scrap!==1||b.security.condition!==3||b.minutes!==462)throw Error('build cost/time')
 b.len={work:true};s.food=5;s.water=5;s.scrap=3;b.bed={};b.security.condition=2
 communityMenu();press('Discuss assignments');press('Take the watch');press('Back to community')
 if(!b.len.guard||b.len.work)throw Error('watch job not persistent')
 advanceField(18)
 if(b.security.condition!==3||b.security.guardDay!==1||s.scrap!==2||s.food!==4||s.water!==4||b.bed.crop)throw Error('guard and garden double duty or resource issue')
 const before=b.security.condition,loss=rainfall(1320)>.70?1:0
 advanceField(840)
 if(b.security.lastNight!==1||b.security.condition!==before-loss)throw Error('night check')
 securityNight();advanceField(0)
 if(b.security.condition!==before-loss)throw Error('duplicate wear')
 const guarded=b.security.condition;b.security.condition=3
 spawn();const far=Math.min(...g.foes.map(f=>dist(f.p,[-8,-8])))
 if(g.foes.length!==4||far<15)throw Error('watch post spawn distance')
 b.security.condition=guarded;save();menu();actions[0]();g.foes=[]
 if(!g.free.len.guard||g.free.security.condition!==guarded||g.free.security.lastNight!==1)throw Error('watch reload')
 communityMenu();press('Discuss assignments');press('Keep the garden going.');press('Back to community')
 if(g.free.len.guard||!g.free.len.work)throw Error('role switch')
 const sec=g.free.security;const expected=Math.max(0,sec.condition-1-(rainfall(2760)>.70?1:0))
 advanceField(1440)
 if(sec.lastNight!==2||sec.condition!==expected||g.free.bed.crop!=='cress')throw Error('unguarded night/garden ledger')
 bulletinMenu();if(!ui.innerHTML.includes('Unverified message')||!ui.innerHTML.includes('Moon illumination'))throw Error('bulletin')
 menu()
}`)
console.log('Night Watch: opt-in project, costs, fed guard, mutually exclusive jobs, nightly wear, spawn boundary and reload passed')

run(`{
 const press=prefix=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode);actions[row[1]]()
 }
 create(true);start(true);g.foes=[];g.scrap=2;g.water=3
 const b=g.free,k=b.kit
 g.p=districts[8].slice(0,2);stream();g.p=crate(here());g.foes=[]
 fishingMenu(here());press('Prepare fishing tackle');press('Fish ·');press('Fish ·')
 const raw=kitIds('pack').filter(id=>k.items[id].type==='fishRaw')
 if(raw.length!==2||fishingLeft()||g.scrap!==1||kitUse(raw[0]))throw Error('fishing quota, tackle or raw food')
 g.p=[-8,-7.1];stream();g.foes=[];cookFish();const t=b.minutes;press('Cook fish')
 if(k.items[raw[0]].type!=='fishCooked'||g.water!==2||b.minutes!==t+20||k.items[raw[0]].until!==b.minutes+480)throw Error('cook conversion or expiry')
 kitMove(raw[0],freshShelf)
 if(freshMeals()!==1||breakfastFood()!=='fresh food'||k.items[raw[0]])throw Error('cooked community meal')
 save();menu();actions[0]()
 if(fishingLeft()||!g.free.fishing.gear)throw Error('fishing reload')
 const bb=g.free;g.foes=[];g.scrap=2;g.water=4;bb.nextRain=99999
 kitchen();press('Build tray');press('Plant lettuce')
 for(let stage=0;stage<3;stage++){kitchen();press('Water tray');advanceField(600)}
 if(bb.bed.crop!=='lettuce'||bb.bed.portions!==4)throw Error('lettuce clocks/yield')
 g.p=districts[1].slice(0,2);stream();g.p=crate(here());g.foes=[];g.quiet=true
 wildlifeMenu(here());press('Observe wildlife')
 if(bb.deerSeen!==dayNumber())throw Error('wildlife observation')
 g.p=deerPosition();g.noise=4;wildlifeStep()
 if(bb.deerFled!==dayNumber())throw Error('deer flight')
 for(const name of ['deer','fish']){
  const a=wildlifePose(name,0),b=wildlifePose(name,.2)
  if(a.flat().some(v=>!Number.isFinite(v))||b.flat().some(v=>!Number.isFinite(v))||JSON.stringify(a)===JSON.stringify(b))throw Error(name+' animation')
 }
 menu()
}`)
console.log('Living County: fishing quota, raw/cooked expiry, shared fish, lettuce growth, deer flight and animation passed')

run(`{
 const press=prefix=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode);actions[row[1]]()
 }
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 g.food=2;g.water=2;g.hunger=g.thirst=80;fieldPack();press('Eat');fieldPack();press('Drink')
 const tracked=g.free.nutrition
 if(Math.abs(tracked.kcal-238.76)>.01||Math.abs(tracked.protein-12.065)>.01||tracked.water<400||g.food!==1||g.water!==1)throw Error('food data ledger')
 if(climateProfile(432).month!==10||!Number.isFinite(climateProfile(432).temperature)||seasonalRain(432)<0||seasonalRain(432)>1||terrainRelief(-1,-1)===terrainRelief(0,0))throw Error('data inputs')
 const h=firHomes[1];g.p=[-22,h.z];g.foes.forEach(f=>f.hp=0);const surface=JSON.stringify(g.foes),ret=JSON.stringify(g.p),b=g.free
 houseMenu(h);press('Inspect cellar hatch')
 if(!b.cellarSession||g.foes.length||clear(-2423,2432)||!clear(...g.p))throw Error('cellar boundary or patrol alias')
 const id=groundPile();b.kit.piles[id].stock.food=1
 if(!b.kit.piles[id].cellar||pileNear()!==id)throw Error('cellar bundle layer')
 g.p=[-2432-.5,2432-1.8];cellarMenu();const food=g.food;press('Search cellar crate')
 if(!b.cellarFound||g.food!==food+1)throw Error('finite cellar loot')
 save();menu();actions[0]();if(!g.free.cellarSession||!g.free.cellarFound||g.foes.length)throw Error('cellar reload')
 stream();if(cells.size!==1||clear(-2423,2432))throw Error('cellar map isolation')
 g.p=[-2432,2432+2.3];cellarMenu();press('Climb upstairs')
 if(g.free.cellarSession||JSON.stringify(g.p)!==ret||JSON.stringify(g.foes)!==surface||g.free.kit.piles[id].stock.food!==1)throw Error('surface patrol restore or cellar inventory')
 // The reserved surface map coordinate must not reveal an underground bundle.
 const outside=g.p;g.p=[-2432,2432+2.3];if(pileNear()===id)throw Error('cross-layer bundle');g.p=outside
 menu()
}`)
console.log('Below the Surface: real nutrition inputs, climate/terrain, finite cellar, layered stash, reload and patrol restore passed')

run(`{
 if(atmosphereSize!==64||atmospherePixels.length!==16384)throw Error('atmosphere atlas size')
 if(!ABSENTAtmosphere.math.includes('fogFactorExp2')||!ABSENTAtmosphere.math.includes('PBRNeutralToneMapping')||ABSENTAtmosphere.math.includes('#pragma glslify'))throw Error('atmosphere glslify build')
 for(let k=0;k<3;k++){
  let count=0,sum=0,seen=new Set
  for(let i=k;i<atmospherePixels.length;i+=4){count++;sum+=atmospherePixels[i];seen.add(atmospherePixels[i])}
  if(seen.size<100||Math.abs(sum/count-128)>4)throw Error('atmosphere channel '+k)
 }
}`)
console.log('Atmosphere: glslify math, three baked noise channels and dimensions passed')

run(`{
 const press=prefix=>{
  const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix))
  if(!row||!actions[row[1]])throw Error(prefix+' unavailable in '+mode);actions[row[1]]()
 }
 create(true);start(true);const p=JSON.stringify(g.p)
 county();press('Map layer · Routes')
 if(g.free.mapLayer!=='terrain'||!ui.innerHTML.includes(ABSENTMapOverlays.paths.low)||!ui.innerHTML.includes('not a flood or safety forecast'))throw Error('terrain overlay')
 press('Map layer · Terrain')
 if(g.free.mapLayer!=='reach'||!ui.innerHTML.includes(ABSENTMapOverlays.paths.shared)||!ui.innerHTML.includes('Proximity only'))throw Error('reach overlay')
 if(JSON.stringify(g.p)!==p)throw Error('map moved player')
 save();menu();actions[0]();if(g.free.mapLayer!=='reach')throw Error('layer save')
 const state={opacity:1},fade=ABSENTLib.toastFade(state,1000)
 fade.update(1000);if(state.opacity!==1)throw Error('toast start')
 fade.update(1300);if(!(state.opacity>0&&state.opacity<1))throw Error('toast ease')
 fade.update(1600);if(state.opacity!==0)throw Error('toast end')
 menu()
}`)
console.log('Clear Air: map overlay toggles, save isolation and Tween fade passed')

run(`{
 if(fxaaRequested||fxaaPass)throw Error('FXAA must be opt-in and lazy')
 const oldW=W.width,oldH=W.height,oldQ=quality;fxaaRequested=true
 W.width=2000;W.height=1000;quality=1
 if(ensureFXAA()!==null||fxaaPass)throw Error('large canvas FXAA cap')
 W.width=400;W.height=800;quality=.65
 if(ensureFXAA()!==null||fxaaPass)throw Error('reduced FXAA allocation')
 W.width=oldW;W.height=oldH;quality=oldQ;fxaaRequested=false
 if(typeof ABSENTTWGL.createBufferFromTypedArray!=='function')throw Error('TWGL seam missing')
 if(seasonForDay(1)!==ABSENTRenderPolish.palette.autumn||seasonForDay(96)!==ABSENTRenderPolish.palette.winter||seasonForDay(180)!==ABSENTRenderPolish.palette.spring||seasonForDay(270)!==ABSENTRenderPolish.palette.summer)throw Error('season calendar')
 if(!ABSENTRenderPolish.fragment.includes('lumaNW')||!ABSENTRenderPolish.vertex.includes('texcoords'))throw Error('original FXAA shader missing')
 for(const p of Object.values(ABSENTRenderPolish.palette))for(const color of [p.mist,p.sky])if(color.length!==3||color.some(x=>!(x>=0&&x<=1)))throw Error('palette')
}`)
console.log('Render Polish: optional lazy FXAA, source TWGL buffer and HSLuv calendar palette passed')

run(`{
 create(true);start(true);const k=g.free.kit
 k.items.extraA={type:'blade',place:'pack',left:9};k.items.extraB={type:'boots',place:'pack',left:2}
 const before=JSON.stringify(k.items),ids=orderedPack()
 if(savePackOrder([ids[0],ids[0]]))throw Error('invalid item order accepted')
 if(!savePackOrder(ids.slice().reverse())||JSON.stringify(k.items)!==before)throw Error('reorder changed stock')
 const order=JSON.stringify(k.order);save();menu();actions[0]()
 if(JSON.stringify(orderedPack())!==order)throw Error('order reload')
 menu()
}`)
console.log('Steady Hands: pack ordering preserves exact inventory, rejects duplicates and survives reload')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 create(true);start(true);g.foes.forEach(f=>f.hp=0);const h=firHomes[1];g.p=[-22,h.z];const surface=JSON.stringify(g.foes);houseMenu(h);press('Inspect cellar hatch')
 const returnPoint=[cellarOrigin[0]+2.5,cellarOrigin[1]-.3];g.p=returnPoint.slice();cellarMenu();press('Enter maintenance annex')
 const d=ABSENTAnnex,u=ABSENTAnnexUtil,entry=u.world(annexOrigin,d.entry.x,d.entry.y)
 if(!g.free.cellarSession.annex||JSON.stringify(g.p)!==JSON.stringify(entry)||cells.size!==1||g.foes.length)throw Error('annex entry isolation')
 if(!clear(...entry)||clear(...u.world(annexOrigin,.5,.5))||!g.free.annexSeen.length||g.free.annexSeen.length>=75||g.free.annexSeen.some(i=>!u.floor(i)))throw Error('annex collision/FOV')
 annexMenu();if(ui.innerHTML.includes('Search salvage cache')||ui.innerHTML.includes('Guide to salvage'))throw Error('unknown cache exposed')
 const scrap=g.scrap,parts=g.parts
 for(const c of d.scatter){g.p=u.world(annexOrigin,c.x,c.y);annexStep();annexMenu();press('Guide to '+c.kind);if(!ui.innerHTML.includes('<path d='))throw Error('known route missing '+c.kind);press('Search '+c.kind+' cache');if(!g.free.annexFound[c.id]||ui.innerHTML.includes('Search '+c.kind+' cache'))throw Error('repeat cache '+c.kind)}
 if(g.scrap!==scrap+2||g.parts!==parts+1||Object.keys(g.free.annexFound).length!==4||g.free.annexSeen.length>75||g.free.annexSeen.some(i=>!u.floor(i)))throw Error('annex stock or explored passable count')
 save();menu();actions[0]();if(!g.free.cellarSession.annex||Object.keys(g.free.annexFound).length!==4)throw Error('annex save')
 g.p=entry;annexStep();annexMenu();press('Return to cellar')
 if(g.free.cellarSession.annex||JSON.stringify(g.p)!==JSON.stringify(returnPoint)||cells.size!==1)throw Error('annex return')
 g.p=[cellarOrigin[0],cellarOrigin[1]+2.3];cellarMenu();press('Climb upstairs');if(g.free.cellarSession||JSON.stringify(g.foes)!==surface)throw Error('surface patrol restore');menu()
}`)
console.log('The Annex: finite loot, known-only FOV and Recast guide, isolated save/reload, original cellar and patrol restore passed')

run(`create(true);start(true);{
 g.foes=[];g.p=districts[1].slice(0,2);stream();g.p=deerPosition();g.noise=0;walking=false;g.quiet=true
 const b=g.free,initial=JSON.stringify(b)
 wildlifeStep(1/60)
 if(!liveDeerLocal()||liveDeerLocal().state.mode!=='watch'||b.deerFled===dayNumber())throw Error('quiet deer not watching')
 if(JSON.stringify(b)!==initial)throw Error('transient controller leaked into save')
 g.noise=4;wildlifeStep(1/60)
 const d=dayNumber(),count=g.events.filter(v=>v.includes('deer heard')).length
 if(b.deerFled!==d||count!==1||liveDeerLocal().state.mode!=='flee'||liveDeerLocal().flightUntil<=g.t)throw Error('native flight ledger')
 for(let i=0;i<85;i++){g.t+=1/60;wildlifeStep(1/60)}
 if(b.deerFled!==d||g.events.filter(v=>v.includes('deer heard')).length!==count||liveDeerLocal())throw Error('flight repeated or not gone')
 save();menu();actions[0]();g.foes=[];g.p=districts[1].slice(0,2);stream();wildlifeStep()
 if(g.free.deerFled!==d||liveDeerLocal())throw Error('fled deer reappeared after reload')
}`)
console.log('Wildlife AI: actual quiet watch, immediate exactly-once flight save/log, visible cooldown, reload/day isolation passed')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 create(true);start(true);g.foes.forEach(f=>f.hp=0)
 const before=JSON.stringify(g.free.stock)
 g.p=sites[2].slice(0,2);g.free.stock[2]={scrap:0,parts:0};rummage(2)
 const now=g.free.minutes;press('Take sealed fuel can');if(fuelIds().length!==1||g.free.minutes!==now+12||g.free.stock[2].scrap||g.free.stock[2].parts||!g.free.mech.fuelFound[2])throw Error('finite fuel stock')
 if(ui.innerHTML.includes('Take sealed fuel can'))throw Error('fuel refill')
 const id=fuelIds()[0],packWeight=g.free.kit.weight
 kitMove(id,groundPile());if(fuelIds().length||g.free.kit.weight!==packWeight-2)throw Error('fuel ownership/drop')
 kitMove(id,'pack');if(fuelIds().length!==1)throw Error('fuel pickup')
 if(!clear(...serviceCover))throw Error('service cover cannot be reached');g.p=serviceCover.slice();if(fieldVerb()!=='Cover')throw Error('service cover focus')
 const scrap=g.scrap,parts=g.parts;fieldAction();press('Inspect service recess')
 if(!g.free.serviceCoverFound||g.scrap!==scrap+1||g.parts!==parts+1||actions[1])throw Error('finite service recess')
 g.p=sites[0].slice(0,2);g.scrap=4;g.parts=2;const t=g.free.minutes;mechMenu();press('Fit portable generator')
 if(!g.free.mech.installed||g.scrap!==2||g.parts!==1||g.free.minutes!==t+30||powerLeft())throw Error('install transaction')
 g.free.minutes+=.13;const beforePower=g.free.minutes;press('Start generator');if(fuelIds().length||Math.abs(g.free.minutes-beforePower-5)>1e-6||powerLeft()!==120||g.noise!==5)throw Error('start power')
 const k=g.free.kit;k.items.testTool={type:'hammer',place:'pack',left:1};recalcKit();mechMenu()
 press('Workshop repair claw hammer');if(k.items.testTool.left!==patterns.hammer[3]||g.scrap!==1||powerLeft()!==105)throw Error('powered repair transaction')
 press('Listen to radio');if(g.free.mech.radioDay!==dayNumber()||powerLeft()!==100)throw Error('radio time/day')
 press('Back to workshop');if(actions[actions.length-1])throw Error('repeat radio')
 save();menu();actions[0]();if(powerLeft()!==100||fuelIds().length||!g.free.serviceCoverFound||!g.free.mech.fuelFound[2])throw Error('mechanics reload')
 advanceField(86);if(powerAvailable(15)||powerLeft()!==14)throw Error('exact power limit')
 advanceField(14);if(powerLeft())throw Error('power expiry')
 g.p=points[6].slice(0,2);g.foes=[];rummage(6);press('Take sealed fuel can')
 if(fuelIds().length!==1||!g.free.mech.fuelFound[6])throw Error('second finite source')
 g.p=sites[0].slice(0,2);mechMenu();press('Start generator');press('Stop generator');if(powerLeft()||fuelIds().length)throw Error('no refunded fuel')
 menu()
}`)
console.log('Red Pine workshop: finite salvage and fuel, carried weight/ownership, install, finite timed power, repair, daily radio and saved expiry passed')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 create(true);start(true);g.foes=[];g.p=districts[1].slice(0,2);g.p=crate(here());orchardMenu(here())
 const t=g.free.minutes,weight=g.free.kit.weight;press('Inspect garden gear')
 if(!g.free.gardenKitFound||g.free.minutes!==t+15||g.free.kit.weight!==weight+3||gardenCan().water||gardenGloves().left!==6||ui.innerHTML.includes('Inspect garden gear'))throw Error('finite garden kit')
 g.p=sites[0].slice(0,2);const b=g.free;b.bed={crop:'lettuce',stage:0};b.filter=true;b.store.water=2;g.scrap=3
 gardenWaterMenu();press('Fit irrigation catch bucket');press('Fit garden hose')
 if(!b.gardenWater.bucket||!b.gardenWater.hose||g.scrap!==1)throw Error('garden setup ownership')
 for(let k=0;k<3;k++){b.nextRain=b.minutes+1;advanceField(1)}
 if(b.gardenWater.caught!==2)throw Error('rain catch cap')
 gardenWaterMenu();press('Fill watering can');if(gardenCan().water!==2||b.gardenWater.caught!==0)throw Error('can fill accounting')
 b.bed.due=null;gardenWaterMenu();press('Water tray from can');if(gardenCan().water!==1||!b.bed.due)throw Error('can water')
 b.bed.due=null;const shared=b.store.water;gardenWaterMenu();press('Water through hose');if(b.store.water!==shared-1||b.store.water<1||!b.bed.due)throw Error('hose accounting')
 b.store.water=1;b.bed.due=null;gardenWaterMenu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(x=>x[2].startsWith('Water through hose'));if(actions[row[1]])throw Error('last water not protected')
 b.bed={crop:'lettuce',stage:3,portions:2,due:b.minutes+500};const expiry=b.bed.due,at=b.minutes;kitchen();press('Harvest to pack')
 const prod=kitIds('pack').find(id=>b.kit.items[id].type==='produce')
 if(!prod||b.kit.items[prod].until!==expiry||b.kit.items[prod].crop!=='lettuce'||b.bed.portions!==1||gardenGloves().left!==5||b.minutes!==at+5)throw Error('carried harvest')
 save();menu();actions[0]();if(!g.free.gardenKitFound||gardenCan().water!==1||gardenGloves().left!==5||g.free.kit.items[prod].until!==expiry||g.free.store.water!==1)throw Error('garden save')
 g.hunger=90;g.thirst=80;if(!kitUse(prod)||g.hunger!==45||g.thirst!==68||g.free.kit.items[prod])throw Error('eat packed crop')
 g.free.kit.items.gardenGloves.left=0;const ungloved=g.free.minutes;kitchen();press('Harvest to pack')
 if(g.free.bed.crop||g.free.minutes!==ungloved+10)throw Error('ungloved harvest')
 const p=seasonForDay(1),d=countyLight(p,365,0,0),n=countyLight(p,120,0,1),rain=countyLight(p,720,1,0)
 if(JSON.stringify(d)===JSON.stringify(p)||JSON.stringify(n)===JSON.stringify(p)||JSON.stringify(rain)===JSON.stringify(p)||new Set(Object.values(ABSENTLightSamples).map(v=>v.join(','))).size!==5)throw Error('real HDRI tint seam')
 if(lightColor(0x627383,ABSENTLightSamples.workshop,.23)===0x627383||lightColor(0x627383,ABSENTLightSamples.greenhouse,.24)===0x627383)throw Error('local diffuse light use')
 menu()
}`)
console.log('Rain Garden: finite gear, rain cap, can/hose conservation, protected last water, gloves, crop expiry/ownership and five actual lighting sample uses passed')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 const fixtures={};for(let i=0;i<1800;i++)fixtures['p'+i]={p:[(i*131%700)-350,(i*113%703)-351]}
 const ix=ABSENTPileSpatial.buildPileIndex(fixtures)
 for(let i=0;i<120;i++){const x=i*29%600-300,z=i*71%600-300,r=i%9+1,a=ABSENTPileSpatial.nearbyPileIds(ix,x,z,r),b=Object.keys(fixtures).filter(id=>{const p=fixtures[id].p;return Math.abs(p[0]-x)<=r&&Math.abs(p[1]-z)<=r});if(JSON.stringify(a)!==JSON.stringify(b))throw Error('KDBush parity')}
 create(true);start(true);g.foes=[];g.p=sites[2].slice(0,2);rummage(2);press('Take plastic storage crate')
 const k=g.free.kit,crateId='storage-find-2';if(k.items[crateId].type!=='storageCrate'||!g.free.storageFinds[2]||ui.innerHTML.includes('Take plastic storage crate'))throw Error('finite crate')
 g.p=[-8,-7.1];groundView();press('Place plastic storage crate');const id=pileNear(),p=k.piles[id]
 if(p.kind!=='storageCrate'||k.items[crateId]||storageLoad(id)!==0||p.containerId!==crateId)throw Error('container ownership')
 g.scrap=10;groundView();for(let i=0;i<6;i++)press('Drop scrap')
 if(storageLoad(id)!==12||g.scrap!==4||p.stock.scrap!==6||canStore(id,1))throw Error('capacity/load accounting')
 k.items.testDrop={type:'cloth',place:'pack',left:0};recalcKit();if(kitMove('testDrop',id)||k.items.testDrop.place!=='pack')throw Error('equipment capacity')
 save();menu();actions[0]();if(pileNear()!==id||storageLoad(id)!==12||g.free.kit.piles[id].kind!=='storageCrate')throw Error('container save')
 groundView();for(let i=0;i<6;i++)press('Pick up scrap')
 if(storageLoad(id)!==0||!g.free.kit.piles[id]||g.scrap!==10)throw Error('empty anchored crate')
 press('Pack up empty plastic storage crate');if(pileNear()||g.free.kit.items[crateId]?.place!=='pack'||g.free.kit.piles[id])throw Error('pack up ownership/index invalidation')
 g.p=points[7].slice(0,2);g.foes=[];rummage(7);press('Take cardboard storage box')
 if(!g.free.storageFinds[7]||g.free.kit.items['storage-find-7'].type!=='storageBox')throw Error('finite carton')
 g.p=[-8,-7.1];groundView();press('Place cardboard storage box');const box=pileNear();g.water=8;groundView();for(let i=0;i<6;i++)press('Drop clean water')
 if(storageLoad(box)!==6||g.water!==2||canStore(box,1))throw Error('carton capacity')
 menu()
}`)
console.log('Storage Roots: 120 exact KDBush point-query comparisons, finite containers, capacity, gear, saved empty persistence and pack-up ownership passed')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 create(true);start(true);g.foes=[];g.p=sites[0].slice(0,2);const b=g.free
 g.scrap=6;b.store.food=2;b.store.water=2;b.rations={enabled:true};b.security={condition:3};hygieneMenu();press('Fit refuse station')
 if(!b.hygiene?.bin||g.scrap!==5||b.hygiene.refuse)throw Error('bin installation')
 shareBreakfast();if(b.hygiene.refuse!==1||b.store.food!==1||b.store.water!==1)throw Error('real breakfast refuse')
 b.kit.items.cleanupGloves={type:'gloves',place:'pack',left:2};recalcKit();hygieneMenu();const t=b.minutes;press('Clear refuse')
 if(b.hygiene.refuse||b.hygiene.cleanedDay!==dayNumber()||b.kit.items.cleanupGloves.left!==1||b.minutes!==t+5)throw Error('clear refuse transaction')
 const expected=Math.max(0,1+(rainfall(b.minutes)>.70?1:0)-1);securityNight();if(b.security.condition!==3-expected)throw Error('clean bin pressure')
 // Original watch logic still works when optional state absent.
 delete b.hygiene;delete b.security.lastNight;b.security.condition=3;securityNight();if(b.security.condition!==3-(1+(rainfall(b.minutes)>.70?1:0)))throw Error('original pressure')
 // Power kitchen: real fuel timer, finite materials and raw water, two cooked portions.
 b.mech={installed:true,until:b.minutes+120};g.parts=3;g.food=2;g.water=2;b.kit.items.rawTest={type:'raw',place:'pack',left:0};b.kit.items.cropTest={type:'produce',crop:'lettuce',place:'pack',left:0,until:b.minutes+500};recalcKit()
 poweredKitchen();press('Fit electric kitchen station')
 if(!b.cookPower||g.scrap!==4||g.parts!==2||powerLeft()!==100)throw Error('kitchen setup transaction')
 press('Heat sealed water portion');if(b.kit.items.rawTest||g.water!==3||powerLeft()!==90)throw Error('powered water transaction')
 press('Cook hot pot');const stew=kitIds('pack').filter(id=>b.kit.items[id].type==='stew')
 if(stew.length!==2||b.kit.items.cropTest||g.food!==1||g.water!==2||powerLeft()!==75||stew.some(id=>b.kit.items[id].until!==b.minutes+480))throw Error('hot pot ownership/time')
 kitMove(stew[0],freshShelf);const shared=breakfastFood();if(!shared||b.kit.items[stew[0]]||!b.kit.items[stew[1]])throw Error('share hot pot')
 // Actual finite wet-weather boots and optional fatigue benefit.
 g.p=crate(here(districts[8]));g.foes=[];springMenu(here());press('Take rubber boots')
 const boot=b.kit.items.springRubberBoots;if(!boot||boot.left!==2||!b.rubberBootsFound||ui.innerHTML.includes('Take rubber boots'))throw Error('finite footwear')
 fitItem('springRubberBoots','Feet');if(worn('Feet')!==boot)throw Error('footwear slot')
 let wet=-1;for(let m=b.minutes+20;m<b.minutes+2880;m++){if(rainfall(m)>.6){wet=m;break}}if(wet<0)throw Error('wet weather fixture');{const end=wet;b.minutes=end-10;b.fatigue=0;g.p=[500,500];fieldSlice(10,1,false,end,false);const improved=b.fatigue;if(!(improved<fatigueAfter(0,10,1,false)))throw Error('wet boots fatigue')}
 // Original safehouse alarm still reachable, clock adds a physical seam.
 const h=firHomes[0];g.p=[-22,h.z];g.foes=[];b.safehouse=h.id;houseMenu(h);press('Bedside clock');if(mode!=='alarm')throw Error('clock interaction')
 save();menu();actions[0]();if(!g.free.cookPower||!g.free.rubberBootsFound||g.free.kit.items.springRubberBoots.type!=='rubberBoots')throw Error('comfort reload')
 menu()
}`)
console.log('Home Fires: optional hygiene, original night pressure, finite powered meals/water, shared ownership, footwear and bedside alarm passed')

run(`{
 const press=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix));if(!row||!actions[row[1]])throw Error('missing active '+prefix);actions[row[1]]()}
 create(true);start(true);g.foes=[];g.p=sites[2].slice(0,2);g.scrap=8;g.parts=4;rummage(2);press('Search small tool drawer')
 const b=g.free,k=b.kit
 if(!b.garageToolsFound||!toolInPack('toolPliers')||!toolInPack('toolSaw')||!toolInPack('tirePump'))throw Error('finite garage tools')
 press('Take sealed fuel can');rummage(2);press('Garage shutter');press('Fit garage shutter')
 if(!b.garageShutter.installed||b.garageShutter.closed||!clear(-8,11.19))throw Error('open shutter')
 g.p=[-8,12.3];if(fieldVerb()!=='Shutter')throw Error('shutter exterior reach')
 fieldAction();press('Lower shutter');if(!b.garageShutter.closed||clear(-8,11.19)||sight([-8,10.2],[-8,12.3]))throw Error('shutter collision/sight')
 save();menu();actions[0]();if(!g.free.garageShutter.closed||clear(-8,11.19))throw Error('shutter saved')
 g.p=[-8,12.3];garageShutterMenu();press('Raise shutter');if(!clear(-8,11.19))throw Error('shutter reopened')
 g.p=[-8,11.19];garageShutterMenu();if(!ui.innerHTML.includes('Step clear of threshold'))throw Error('occupied shutter safety')
 // Exact new tool ownership and condition use, original repair remains available.
 g.p=sites[2].slice(0,2);g.free.kit.items.testCloth={type:'cloth',place:'pack',left:0};g.free.kit.items.testSatchel={type:'satchel',place:'pack',left:1};g.free.kit.items.testFrame={type:'frame',place:'pack',left:1};recalcKit()
 workbench(2);const at=g.free.minutes;press('Clamp patch canvas pack');if(toolInPack('toolPliers').left!==5||g.free.minutes!==at+5||g.free.kit.items.testSatchel.left<=1)throw Error('pliers repair')
 const beforeScrap=g.scrap;press('Saw-cut frame brace');if(toolInPack('toolSaw').left!==3||g.scrap!==beforeScrap-1||g.free.kit.items.testFrame.left<=1)throw Error('hacksaw repair')
 // Native blocked vehicle stays parked, abstract maintenance is finite.
 g.p=[-3,-12];g.foes=[];if(!vehicleNear()||!clear(...g.p)||fieldVerb()!=='Vehicle')throw Error('vehicle accessible')
 vehicleMenu();press('Inspect stranded vehicle');const beforeRim=g.scrap;press('Salvage loose wheel rim');if(g.scrap!==beforeRim+2||!g.free.vehicle.rimFound)throw Error('rim finite')
 press('Mark tire serviced');if(!g.free.vehicle.tireReady||toolInPack('tirePump').left!==2)throw Error('pump wear')
 g.p=crate(here(districts[5]));g.foes=[];freightCartMenu(here());const fs=g.scrap;press('Search freight cart')
 if(!g.free.freightCartFound||!toolInPack('workHammer')||g.scrap!==fs+2)throw Error('freight cart finite')
 // Fence is expendable separate wear, old condition and original watch persist.
 g.p=sites[0].slice(0,2);g.foes=[];g.free.security={condition:2};g.scrap=6;securityMenu();press('Fit reinforced fence panel')
 if(g.free.security.fence.condition!==2||g.scrap!==4)throw Error('fence fit')
 const raw=Math.max(0,1+(rainfall(g.free.minutes)>.70?1:0));securityNight();if(g.free.security.fence.condition!==1||g.free.security.condition!==2-Math.max(0,raw-1))throw Error('fence pressure')
 g.free.security.condition=1;securityMenu();press('Work hammer perimeter repair');if(g.free.security.condition!==2||toolInPack('workHammer').left!==5)throw Error('hammer use')
 // Emergency canister is a finite placed safety item, enables quieter next start only.
 g.p=sites[1].slice(0,2);rummage(1);press('Take workshop safety canister');g.p=sites[0].slice(0,2);g.free.mech={installed:true,until:0};mechMenu();press('Fit workshop safety canister')
 if(!g.free.mech.safetyCanister||g.free.kit.items.clinicCanister)throw Error('safety canister ownership')
 press('Quiet workshop service');if(!g.free.mech.quietReady)throw Error('service flag')
 press('Start generator');if(g.noise!==2||g.free.mech.quietReady||powerLeft()!==120)throw Error('one quiet start')
 save();menu();actions[0]();if(!g.free.vehicle.tireReady||!g.free.freightCartFound||g.free.security.fence.condition!==1||!g.free.mech.safetyCanister)throw Error('garage reload')
 menu()
}`)
console.log('Roadwork & Defence: actual finite tools, strict saved shutter collision and safety, vehicle readiness, freight salvage, fence wear and one-time quiet service passed')

run(`{
 create(true);start(true);const b=g.free
 if(!saveNotebookText('Original note')||notebookNotes().length!==1||notebookEntries()[0].title!=='Original note')throw Error('local note append')
 const id=notebookNotes()[0].id;if(!saveNotebookText('Updated note',id)||notebookNotes().length!==1||notebookNotes()[0].text!=='Updated note')throw Error('local note edit')
 if(saveNotebookText('   ')||saveNotebookText('No','missing'))throw Error('note validation')
 b.notebook.push({id:'junk',text:7},{id,text:'duplicate'});if(notebookNotes().length!==1)throw Error('invalid notebook records')
 for(let i=1;i<40;i++)if(!saveNotebookText('Note '+i))throw Error('note cap early')
 if(saveNotebookText('Too many')||notebookNotes().length!==40)throw Error('note cap')
 save();menu();actions[0]();if(notebookNotes().length!==40||notebookNotes()[0].text!=='Updated note')throw Error('notebook save/reload')
 menu()
}`)
console.log('Notebook bounded note records, stable IDs, recovery sanitization and original save persistence passed')
