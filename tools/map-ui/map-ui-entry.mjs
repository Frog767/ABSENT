import dagre from '@dagrejs/dagre'
import {scaleLinear} from 'd3-scale'
import i18next from 'i18next'
import {Gesture} from '@use-gesture/vanilla'
const locale=i18next.createInstance()
locale.init({lng:'en',fallbackLng:'en',initAsync:false,initImmediate:false,resources:{
 en:{translation:{mapTools:'Pinch to zoom or drag the county map',reset:'Reset map view',contacts:'Contact network',history:'Resource history',noHistory:'No morning snapshots yet. Enable community routines to record real daily values.',food:'Food',water:'Water',scrap:'Scrap',back:'Back',language:'UI language · English'}},
 es:{translation:{mapTools:'Pellizca para ampliar o arrastra el mapa',reset:'Restablecer mapa',contacts:'Red de contactos',history:'Historial de recursos',noHistory:'Aún no hay registros de la mañana. Activa las rutinas comunitarias para registrar valores diarios reales.',food:'Comida',water:'Agua',scrap:'Chatarra',back:'Atrás',language:'Idioma · Español'}}
}})
export function setLocale(lng){return locale.changeLanguage(lng==='es'?'es':'en')}
export function t(key){return locale.t(key)}
export function graphLayout(source){
 const g=new dagre.graphlib.Graph();g.setGraph({rankdir:'LR',nodesep:14,ranksep:32,marginx:10,marginy:10});g.setDefaultEdgeLabel(()=>({}))
 source.forEachNode((id,attrs)=>g.setNode(id,{width:88,height:32,label:attrs.label,kind:attrs.kind,status:attrs.status}))
 source.forEachEdge((edge,attrs,u,v)=>g.setEdge(u,v,{kind:attrs.kind}))
 dagre.layout(g)
 return {width:g.graph().width,height:g.graph().height,nodes:g.nodes().map(id=>({id,...g.node(id)})),edges:g.edges().map(e=>({from:e.v,to:e.w,points:g.edge(e).points,kind:g.edge(e).kind}))}
}
export function historyLines(rows){
 const valid=rows.filter(r=>Number.isFinite(r.day)&&['food','water','scrap'].every(k=>Number.isFinite(r[k])))
 if(!valid.length)return null
 const lo=Math.min(...valid.map(r=>r.day)),hi=Math.max(...valid.map(r=>r.day)),max=Math.max(1,...valid.flatMap(r=>[r.food,r.water,r.scrap]))
 const x=scaleLinear().domain([lo,Math.max(lo+1,hi)]).range([30,280]).clamp(true),y=scaleLinear().domain([0,max]).range([132,16]).clamp(true)
 return {max,days:valid.map(r=>({day:r.day,x:x(r.day)})),lines:['food','water','scrap'].map(k=>({key:k,points:valid.map(r=>[x(r.day),y(r[k])])})),ticks:y.ticks(4).map(v=>({value:v,y:y(v)}))}
}
export function attachGesture(svg,reset){
 let scale=1,cx=150,cy=150
 function draw(){const span=300/scale,min=span/2,max=300-min;cx=Math.max(min,Math.min(max,cx));cy=Math.max(min,Math.min(max,cy));svg.setAttribute('viewBox',[cx-min,cy-min,span,span].join(' '))}
 function clear(){scale=1;cx=cy=150;draw()}
 svg.style.touchAction='none';reset.addEventListener('click',clear);reset.addEventListener('touchend',clear,{passive:true})
 const g=new Gesture(svg,{onDrag:({delta,pinching})=>{if(pinching||scale<=1)return;const w=Math.max(1,svg.getBoundingClientRect().width);cx-=delta[0]*300/(w*scale);cy-=delta[1]*300/(w*scale);draw()},
  onPinch:({offset})=>{scale=Math.max(1,Math.min(3,offset[0]));draw()}},
  {drag:{filterTaps:true,pointer:{touch:true}},pinch:{scaleBounds:{min:1,max:3},from:()=>[scale,0],pointer:{touch:true}},eventOptions:{passive:false}})
 return ()=>{g.destroy();reset.removeEventListener('click',clear);reset.removeEventListener('touchend',clear);svg.style.touchAction=''}
}
