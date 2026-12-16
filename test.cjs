const fs=require('fs'),vm=require('vm')
const src=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const noop=()=>true, fake=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const elements={},data={}
const ctx={window:{addEventListener:noop},document:{getElementById:id=>elements[id]??={getContext:()=>fake,value:'Lee',selectedIndex:0}},console,performance,innerWidth:1000,innerHeight:650,devicePixelRatio:1,onblur:null,onkeydown:null,onkeyup:null,onresize:null,requestAnimationFrame:noop,localStorage:{setItem:(k,v)=>data[k]=v,getItem:k=>data[k]}}
vm.createContext(ctx)
vm.runInContext(src,ctx)
function run(s){return vm.runInContext(s,ctx)}
for(let job of [0,1])for(let open of [0,1])for(let broadcast of [0,1]){
run('create();$("job").selectedIndex='+job+';start();actions[0]();actions[0]();sneak()')
for(let i of [0,...(job?[2]:[]),3,0]){
run('route(sites['+i+'][0],sites['+i+'][1]+1);for(let t=0;t<1500&&path.length&&mode=="play";t++)update(.03)')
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
console.log('Checks passed')
