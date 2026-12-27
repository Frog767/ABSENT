precision highp float;
varying vec2 uv;
#pragma glslify: ashimaNoise = require(./ashima-noise2d.glsl)
#pragma glslify: filmGrain = require(glsl-film-grain)

// Four shifted samples of the exact Ashima simplex function form a periodic
// cloud tile. This wrapper is original; it prevents a repeat seam.
float cloudTile(vec2 tileUV){
 vec2 q=tileUV*4.;
 vec2 w=tileUV*tileUV*(3.-2.*tileUV);
 float a=mix(ashimaNoise(q),ashimaNoise(q-vec2(4.,0.)),w.x);
 float b=mix(ashimaNoise(q-vec2(0.,4.)),ashimaNoise(q-vec2(4.,4.)),w.x);
 return clamp(.5+.5*mix(a,b,w.y),0.,1.);
}
void main(){
 float grain0=filmGrain(uv,vec2(64.),.31);
 float grain1=filmGrain(uv,vec2(64.),4.71);
 gl_FragColor=vec4(clamp(grain0,0.,1.),cloudTile(uv),clamp(grain1,0.,1.),1.);
}
