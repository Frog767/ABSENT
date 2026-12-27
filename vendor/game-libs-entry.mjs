import EasyStar from 'easystarjs';
import RBush from 'rbush';
import {createMachine,transition} from 'xstate';

// State derives from existing saved count; never store library internals.
const residentMachine=createMachine({
  initial:'fed',
  states:{
    fed:{on:{MISSED:'short1'}},
    short1:{on:{FED:'fed',MISSED:'short2'}},
    short2:{on:{FED:'fed',MISSED:'warning'}},
    warning:{on:{FED:'fed',MISSED:'departed'}},
    departed:{on:{FED:'fed'}}
  }
});
const states=['fed','short1','short2','warning','departed'];
export function residentBreakfast(missed,fed){
 const state=residentMachine.resolveState({value:states[Math.max(0,Math.min(4,Math.floor(missed)||0))],context:{}});
 return states.indexOf(transition(residentMachine,state,{type:fed?'FED':'MISSED'})[0].value);
}
export function makeBlockIndex(blocks){
 const tree=new RBush();
 tree.load(blocks.map(([x,z,r,s])=>({minX:x-r,maxX:x+r,minY:z-s,maxY:z+s,x,z,r,s})));
 return tree;
}
export function indexedBlocked(tree,x,z){
 // RBush intersection includes edges; retain the game's strict interior test.
 return tree.search({minX:x,maxX:x,minY:z,maxY:z}).some(o=>Math.abs(o.x-x)<o.r&&Math.abs(o.z-z)<o.s);
}
export function gridPath(grid,start,end){
 const search=new EasyStar.js();
 search.setGrid(grid);
 search.setAcceptableTiles([0]);
 search.enableSync();
 let result=null;
 search.findPath(start[0],start[1],end[0],end[1],p=>{result=p});
 search.calculate();
 return result;
}
