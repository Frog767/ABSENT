import {expose,transfer} from 'comlink'
import {decode} from './decode.mjs'
expose({prepare(requests){
 const result={},buffers=[]
 for(const {name,base64,expected} of requests){
  const frames=decode(base64,expected);result[name]=frames;buffers.push(frames.buffer)
 }
 return transfer(result,buffers)
}})
