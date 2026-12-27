import {UndirectedGraph} from 'graphology'
import {Action, ActionProcessingResult,EnactorState,GoalActionPlanner} from '@ankhzet/goap'

// A disposable view of the existing survival ledger, never a new save ledger.
const names=['Cal','Mae','Otis','Ruth','Sol','Kit','Amos','Dee','Len']
const link=(graph,a,b,kind)=>graph.addUndirectedEdge(a,b,{kind})
export function communityNetwork(facts={}){
 const graph=new UndirectedGraph({allowSelfLoops:false})
 graph.addNode('base',{label:'Red Pine',kind:'shelter',status:'Home'})
 graph.addNode('player',{label:'You',kind:'resident',status:'Resident'})
 graph.addNode('june',{label:'June',kind:'resident',status:facts.trip?'On a supply run':'At Red Pine'})
 link(graph,'base','player','Resident');link(graph,'base','june','Resident')
 if(facts.helped)link(graph,'player','june','Shared supplies')
 for(const [i,name] of names.entries()){
  const deal=!!facts.deals?.[i],resident=i===8?(facts.len||facts.lenLeft):i===7?(facts.dee||facts.deeLeft):null,arrival=i===8?facts.len:facts.dee,left=i===8?facts.lenLeft:facts.deeLeft
  if(!deal&&!resident)continue
  let status=deal?'Deal completed':'Known contact',kind='contact'
  if(resident){
   if(arrival==='home'){status='At Red Pine';kind='resident'}
   else if(arrival==='arriving'){status='On the road to Red Pine';kind='traveller'}
   else if(left){status='Left Red Pine';kind='contact'}
  }
  const id='person-'+i
  graph.addNode(id,{label:name,kind,status})
  if(deal)link(graph,'player',id,'Completed deal')
  if(resident&&kind==='resident')link(graph,'base',id,'Resident')
  if(resident&&kind==='traveller')link(graph,'base',id,'Coming to Red Pine')
  if(resident&&!deal&&kind==='contact')link(graph,'player',id,'Former resident')
 }
 // These story relationships exist in the original deals and descriptions.
 // Expose them only when both people have been discovered.
 if(graph.hasNode('person-0')&&graph.hasNode('person-3'))link(graph,'person-0','person-3','Cal’s family')
 if(graph.hasNode('person-2')&&graph.hasNode('person-6'))link(graph,'person-2','person-6','Dispatch log contacts')
 return graph
}
export function networkSummary(facts){
 const graph=communityNetwork(facts)
 const residents=graph.neighbors('base').filter(id=>graph.getNodeAttribute(id,'kind')==='resident').map(id=>graph.getNodeAttribute(id,'label'))
 const contacts=graph.nodes().filter(id=>id.startsWith('person-')).map(id=>({
  ...graph.getNodeAttributes(id),
  ties:graph.neighbors(id).filter(n=>n.startsWith('person-')).map(n=>({label:graph.getNodeAttribute(n,'label'),kind:graph.getEdgeAttribute(graph.edge(id,n),'kind')}))
 }))
 return {residents,contacts,june:graph.getNodeAttribute('june','status'),joined:graph.hasEdge('player','june')}
}
const bits=Object.fromEntries(['fed','watchPost','repairable','plantable','waterable','preservable','done'].map(name=>[name,{name}]))
const state=(...keys)=>new EnactorState(keys.map(name=>[bits[name],true]))
class Duty extends Action {
 constructor(id,cost,needs){super();this.id=id;this.cost=cost;this.requires=state(...needs);this.provides=state('done')}
 // The game applies the selected task through its authoritative ledger. The
 // planner only prepares candidate actions; it never enacts pantry changes.
 process(){return ActionProcessingResult.Finished}
 prepare(){}
}
export function planResidentDuty(facts={}){
 if(!facts.fed)return 'rest'
 const lowCondition=Number(facts.condition)<=1
 const actions=new Set([
  new Duty('repair',lowCondition?1:4,['fed','watchPost','repairable']),
  new Duty('watch',lowCondition?2:7,['fed','watchPost']),
  new Duty('preserve',3,['fed','preservable']),
  new Duty('plant',5,['fed','plantable']),
  new Duty('water',6,['fed','waterable']),
  new Duty('rest',12,['fed'])
 ])
 const current=new EnactorState(Object.entries(bits).map(([key,bit])=>[bit,key!=='done'&&!!facts[key]]))
 const agent={actions,getActionCost:a=>a.cost,setStateBits(){},clearSlot(){}}
 const plan=new GoalActionPlanner().plan(agent,state('done'),current)
 return plan?.[0]?.id||'rest'
}
