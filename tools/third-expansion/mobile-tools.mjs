import {Virtualizer,elementScroll,observeElementRect,observeElementOffset} from '@tanstack/virtual-core'
import {animate} from 'motion/mini'
import {getGPUTier} from 'detect-gpu'
import {simd,bulkMemory,threads} from 'wasm-feature-detect'
import mobileData from './mobile-benchmarks.json'
export function mountDirectory(container,canvas,rows,onPick){
 let current=rows,instance,cleanup=null
 const render=(v)=>{if(!container.isConnected)return;canvas.style.height=v.getTotalSize()+'px';const fragment=document.createDocumentFragment()
  for(const item of v.getVirtualItems()){const row=current[item.index];if(!row)continue;const b=document.createElement('button');b.type='button';b.className='directory-row';b.style.transform='translateY('+item.start+'px)';b.style.height=item.size+'px';b.dataset.itemId=row.id;b.setAttribute('aria-posinset',String(item.index+1));b.setAttribute('aria-setsize',String(current.length));const title=document.createElement('strong');title.textContent=row.label;const detail=document.createElement('small');detail.textContent=row.detail;b.append(title,detail);b.addEventListener('click',()=>onPick(row.id));fragment.append(b)}canvas.replaceChildren(fragment)}
 const init=()=>{cleanup?.();instance=new Virtualizer({count:current.length,getScrollElement:()=>container,estimateSize:()=>56,overscan:3,getItemKey:i=>current[i]?.id??i,scrollToFn:elementScroll,observeElementRect,observeElementOffset,initialRect:{width:container.clientWidth,height:container.clientHeight},onChange:render});cleanup=instance._didMount();instance._willUpdate();render(instance)}
 init()
 return {update(next){current=next;container.scrollTop=0;init()},destroy(){cleanup?.();cleanup=null;canvas.replaceChildren()},getRendered(){return instance.getVirtualItems().map(i=>i.index)}}
}
export function gentleFade(element){if(!element||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return null;try{return animate(element,{opacity:[.78,1]},{duration:.18,ease:'easeOut'})}catch{return null}}
export async function deviceReport(gl,fixture){
 const override={...fixture,loadBenchmarks:async name=>mobileData[name]||[]};let gpu
 try{gpu=await getGPUTier({glContext:gl,override})}catch{gpu={type:'FALLBACK',tier:0}}
 const capabilities=await Promise.all([simd(),bulkMemory(),threads()].map(p=>p.catch(()=>false)))
 return {type:gpu.type||'FALLBACK',tier:Number.isFinite(gpu.tier)?gpu.tier:0,estimatedFps:Number.isFinite(gpu.fps)?gpu.fps:null,gpu:gpu.gpu||null,simd:capabilities[0],bulk:capabilities[1],threads:capabilities[2]}
}
