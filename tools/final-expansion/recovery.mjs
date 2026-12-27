import CRC32 from 'crc-32'
import {sha256} from '@noble/hashes/sha2.js'
import {bytesToHex} from '@noble/hashes/utils.js'
const encode=new TextEncoder()
export const crcOf=text=>(CRC32.buf(encode.encode(text))>>>0).toString(16).padStart(8,'0')
export async function hashOf(text,subtle=globalThis.crypto?.subtle){const bytes=typeof text==='string'?encode.encode(text):text;if(subtle)try{return bytesToHex(new Uint8Array(await subtle.digest('SHA-256',bytes)))}catch{}return bytesToHex(sha256(bytes))}
const max=4e6,validMode=mode=>mode==='survival'||mode==='story'
export async function createEnvelope(mode,payload){if(!validMode(mode)||typeof payload!=='string'||payload.length>max)throw Error('Invalid checkpoint');return JSON.stringify({format:'ABSENT-recovery',version:1,mode,crc32:crcOf(payload),sha256:await hashOf(payload),payload})}
export async function verifyEnvelope(raw){if(typeof raw!=='string'||raw.length>max*2)throw Error('Recovery file too large');const obj=JSON.parse(raw);if(!obj||obj.format!=='ABSENT-recovery'||obj.version!==1||!validMode(obj.mode)||typeof obj.payload!=='string'||obj.payload.length>max)throw Error('Unknown recovery format');if(obj.crc32!==crcOf(obj.payload)||obj.sha256!==await hashOf(obj.payload))throw Error('Recovery checksum mismatch');return {mode:obj.mode,payload:obj.payload}}
