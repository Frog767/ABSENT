const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8')
const code=fs.readFileSync('vendor/startup-panel-v1.js','utf8')
assert(html.includes('src="vendor/startup-panel-v1.js"'))
assert(code)
function fixture(){
 const callbacks={},elements=Object.fromEntries(['bootPanel','bootProgress','bootStatus','bootDetail','bootRetry'].map(id=>[id,{isConnected:true,hidden:id==='bootRetry',textContent:'',addEventListener(type,cb){this[type]=cb}}]));let reloads=0
 class HTMLScriptElement{constructor(src,defer=true){this.src=src;this.defer=defer}hasAttribute(k){return k==='src'?!!this.src:k==='defer'?this.defer:false}getAttribute(k){return this[k]}}
 const doc={getElementById:id=>elements[id],querySelectorAll:()=>Array(3),addEventListener(type,cb){callbacks[type]=cb}}
 const sandbox={document:doc,HTMLScriptElement,location:{reload(){reloads++}},get localStorage(){throw Error('Startup must not access save storage')}}
 vm.runInNewContext(code,sandbox);return {elements,callbacks,HTMLScriptElement,get reloads(){return reloads}}
}
const a=fixture(),loaded=new a.HTMLScriptElement('vendor/game-libs-v8.js'),failed=new a.HTMLScriptElement('vendor/game-core-v1.js');a.callbacks.load({target:loaded});a.callbacks.load({target:loaded});a.callbacks.load({target:new a.HTMLScriptElement('vendor/optional.js',false)});assert.equal(a.elements.bootProgress.value,1);assert.equal(a.elements.bootProgress.max,3);a.callbacks.error({target:failed});a.callbacks.DOMContentLoaded();assert.equal(a.elements.bootStatus.textContent,'Game could not finish loading');assert.match(a.elements.bootDetail.textContent,/game-core-v1\.js/);assert.equal(a.elements.bootRetry.hidden,false);a.elements.bootRetry.click();assert.equal(a.reloads,1)
const b=fixture();b.elements.bootPanel.isConnected=false;b.callbacks.error({target:failed});b.callbacks.DOMContentLoaded();assert.equal(b.elements.bootRetry.hidden,true)
const c=fixture();c.callbacks.DOMContentLoaded();assert.match(c.elements.bootDetail.textContent,/startup step/)
console.log('Ready to Play: actual unique deferred progress, failed script recovery, no storage access, retry and existing menu/error precedence passed.')
