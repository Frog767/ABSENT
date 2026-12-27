import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import lunr from 'lunr'
import {createFocusTrap} from 'focus-trap'
import {computePosition,autoUpdate,offset,flip,shift} from '@floating-ui/dom'
const md=new MarkdownIt({html:false,linkify:false,typographer:false,breaks:true})
export function noteHtml(text){
 const html=md.render(String(text).slice(0,600))
 return DOMPurify.sanitize(html,{ALLOWED_TAGS:['p','strong','em','ul','ol','li','br','code','blockquote'],ALLOWED_ATTR:[]})
}
export function search(entries,query){
 const words=String(query).toLowerCase().match(/[a-z0-9]+/g)||[];if(!words.length)return entries.map(e=>e.id)
 const idx=lunr(function(){this.ref('id');this.field('title',{boost:3});this.field('body');for(const e of entries)this.add(e)})
 return idx.query(q=>words.slice(0,8).forEach(w=>{q.term(w,{usePipeline:true,boost:2});q.term(w,{usePipeline:false,wildcard:lunr.Query.wildcard.TRAILING,boost:.3})})).map(r=>r.ref)
}
export function activateEditor(el,input){
 const f=createFocusTrap(el,{initialFocus:input,fallbackFocus:el,escapeDeactivates:false,returnFocusOnDeactivate:false,allowOutsideClick:false,tabbableOptions:{displayCheck:'none'}})
 f.activate();return ()=>f.deactivate({returnFocus:false})
}
export function anchorMatch(anchor,pop){
 Object.assign(pop.style,{position:'fixed',width:'min(270px,80vw)',zIndex:'8'})
 let live=true
 const update=()=>computePosition(anchor,pop,{strategy:'fixed',placement:'bottom-start',middleware:[offset(5),flip(),shift({padding:10})]}).then(({x,y})=>{if(live)Object.assign(pop.style,{left:x+'px',top:y+'px'})})
 const cleanup=autoUpdate(anchor,pop,update);return ()=>{live=false;cleanup()}
}
