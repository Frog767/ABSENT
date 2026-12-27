// Int16 little-endian quantized wildlife motion from the existing licensed asset.
export function decode(base64,expected){
 const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
 if(bytes.length!==expected*2)throw new Error('Wildlife frame size mismatch')
 const view=new DataView(bytes.buffer),frames=Int16Array.from({length:expected},(_,i)=>view.getInt16(i*2,true))
 return frames
}
