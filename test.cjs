const fs=require('fs'),vm=require('vm')
const src=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const noop=()=>true, fake=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const elements={},data={}
const ctx={window:{addEventListener:noop},document:{getElementById:id=>elements[id]??={style:{},setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),getContext:()=>fake,value:'Lee',selectedIndex:0}},console,performance,innerWidth:1000,innerHeight:650,devicePixelRatio:1,onblur:null,onkeydown:null,onkeyup:null,onresize:null,requestAnimationFrame:noop,localStorage:{setItem:(k,v)=>data[k]=v,getItem:k=>data[k]}}
const spoken=[]
ctx.SpeechSynthesisUtterance=class{constructor(text){if(!text)throw Error('empty speech');this.text=text}}
ctx.window.speechSynthesis={getVoices:()=>[{name:'Samantha',lang:'en-US'},{name:'Daniel',lang:'en-US'}],speak:u=>spoken.push(u),cancel:noop}
vm.createContext(ctx)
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
