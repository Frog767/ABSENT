import {Pane} from './tweakpane-4.0.5.min.mjs'
import {defaults, simulate} from './survival-model.mjs'
const parameters={...defaults}
const pane=new Pane({container:document.querySelector('#controls'),title:'Survival rates'})
const f=pane.addFolder({title:'Needs / strain'})
f.addBinding(parameters,'minutes',{label:'Elapsed minutes',min:0,max:2880,step:1})
f.addBinding(parameters,'hunger',{label:'Starting hunger',min:0,max:100})
f.addBinding(parameters,'thirst',{label:'Starting thirst',min:0,max:100})
f.addBinding(parameters,'fatigue',{label:'Starting fatigue',min:0,max:100})
f.addBinding(parameters,'effort',{label:'Exertion',min:0.1,max:3,step:.1})
f.addBinding(parameters,'resting',{label:'Resting'})
f.addBinding(parameters,'hungerRate',{label:'Hunger rate/min',min:0,max:.4,step:.001})
f.addBinding(parameters,'thirstRate',{label:'Thirst rate/min',min:0,max:.4,step:.001})
f.addBinding(parameters,'fatigueFullMinutes',{label:'Fatigue fill minutes',min:60,max:2880,step:1})
f.addBinding(parameters,'restFullMinutes',{label:'Fatigue reset minutes',min:60,max:1440,step:1})
const w=pane.addFolder({title:'Perimeter watch'})
w.addBinding(parameters,'condition',{label:'Starting condition',min:0,max:3,step:1})
w.addBinding(parameters,'nights',{label:'Night checks',min:0,max:3,step:1})
w.addBinding(parameters,'rainfall',{label:'Rain intensity',min:0,max:1,step:.01})
w.addBinding(parameters,'guardReady',{label:'Fed guard ready'})
w.addBinding(parameters,'ordinaryWear',{label:'Usual wear',min:0,max:3,step:1})
w.addBinding(parameters,'rainWear',{label:'Heavy rain wear',min:0,max:3,step:1})
w.addBinding(parameters,'guardProtection',{label:'Guard protection',min:0,max:3,step:1})
function render(){
 const snapshot={...parameters,hungerRate:+parameters.hungerRate.toFixed(3),thirstRate:+parameters.thirstRate.toFixed(3)}
 const r=simulate(snapshot)
 document.querySelector('#results').textContent=`Hunger ${r.hunger.toFixed(1)}% · Thirst ${r.thirst.toFixed(1)}% · Fatigue ${r.fatigue.toFixed(1)}% · Max stamina ${r.staminaCap}% · Movement pace ${(r.pace*100).toFixed(0)}% · ${r.conditionName||'Not depleted'} · Perimeter ${r.condition}/3`
 document.querySelector('#export').textContent=JSON.stringify({schema:1,parameters:snapshot,projection:r},null,2)
}
pane.on('change',render)
pane.addButton({title:'Reset game defaults'}).on('click',()=>{Object.assign(parameters,defaults);pane.refresh();render()})
document.querySelector('#download').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([document.querySelector('#export').textContent+'\n'],{type:'application/json'})),a=document.createElement('a')
 a.href=url;a.download='absent-tuning-proposal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
})
render()
