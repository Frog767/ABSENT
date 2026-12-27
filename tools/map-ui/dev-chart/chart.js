(async()=>{
 const data=await fetch('../../sim-coop/balance-report.json').then(r=>{if(!r.ok)throw Error('Local balance report unavailable');return r.json()})
 const rows=data.daily
 window.absentBalancePlot=new uPlot({title:'Recorded daily test snapshots',width:Math.min(720,Math.max(280,window.innerWidth-60)),height:300,scales:{x:{time:false}},series:[{label:'Day'},{label:'Locker food',stroke:'#477335',width:2},{label:'Locker water',stroke:'#227aab',width:2},{label:'Pack food',stroke:'#a87037',width:2},{label:'Pack water',stroke:'#7e4ca3',width:2}]},[rows.map(r=>r.day),rows.map(r=>r.storeFood),rows.map(r=>r.storeWater),rows.map(r=>r.packFood),rows.map(r=>r.packWater)],document.querySelector('#chart'))
})().catch(e=>document.querySelector('#chart').textContent=e.message)
