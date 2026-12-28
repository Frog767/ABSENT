'use strict';
// Read actual deferred script load/error events, never a made-up progress timer.
// If the core itself cannot open its menu, leave an explicit safe retry.
(()=>{
 const panel=document.getElementById('bootPanel'),bar=document.getElementById('bootProgress'),status=document.getElementById('bootStatus'),detail=document.getElementById('bootDetail'),retry=document.getElementById('bootRetry'),loaded=new Set(),failed=new Set();
 const active=()=>panel.isConnected;
 const required=target=>target instanceof HTMLScriptElement&&target.hasAttribute('src')&&target.hasAttribute('defer');
 const files=()=>document.querySelectorAll('script[src][defer]').length;
 const name=target=>target.getAttribute('src').split('/').pop().slice(0,90);
 function progress(){if(!active())return;const total=files();bar.max=Math.max(1,total);bar.value=loaded.size;detail.textContent=total?loaded.size+' of '+total+' game files prepared.':'Preparing game files.';}
 document.addEventListener('load',event=>{if(required(event.target)){loaded.add(event.target);progress();}},true);
 document.addEventListener('error',event=>{if(required(event.target)){failed.add(name(event.target));progress();}},true);
 document.addEventListener('DOMContentLoaded',()=>{if(!active())return;
  status.textContent='Game could not finish loading';bar.hidden=true;
  detail.textContent=failed.size?'Game file unavailable: '+[...failed].slice(0,2).join(', ')+'. Refresh to retry. Your saved game has not been replaced.':'A startup step could not finish. Refresh to retry. Your saved game has not been replaced.';
  retry.hidden=false;retry.addEventListener('click',()=>location.reload(),{once:true});
 },{once:true});
})();
