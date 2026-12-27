'use strict'
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),test=require('node:test'),assert=require('node:assert/strict')
const file=path.resolve(__dirname,'../../vendor/objective-engine-v1.js'),m=new Module(file)
m._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports=ABSENTObjectiveEngine;\n',file)
const api=m.exports,a={id:'garden',fact:'garden'},b={id:'watch',fact:'watch'}
test('strict boolean facts, record once, no duplicate rewards, no input mutations',()=>{
 const facts={garden:true,watch:false},done=[]
 assert.equal(api.state(a,facts,done),'ready');assert.equal(api.state(b,facts,done),'open')
 assert.deepEqual(api.complete(b,facts,done),[]);assert.deepEqual(done,[])
 const completed=api.complete(a,facts,done);assert.deepEqual(completed,['garden']);assert.equal(api.state(a,facts,completed),'completed')
 assert.deepEqual(api.complete(a,facts,completed),completed);assert.deepEqual(api.progress([a,b],facts,completed),{open:1,ready:0,completed:1})
 assert.deepEqual(api.progress([a,b],facts,[]),{open:1,ready:1,completed:0});assert.equal(api.state(a,{garden:'true'},[]),'open');assert.deepEqual(api.progress([],{},[]),{open:0,ready:0,completed:0})
})
