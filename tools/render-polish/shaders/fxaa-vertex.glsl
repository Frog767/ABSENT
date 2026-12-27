precision highp float;
attribute vec2 aaPosition;
uniform vec2 aaResolution;
varying mediump vec2 v_rgbNW;
varying mediump vec2 v_rgbNE;
varying mediump vec2 v_rgbSW;
varying mediump vec2 v_rgbSE;
varying mediump vec2 v_rgbM;
#pragma glslify: coords = require(glsl-fxaa/texcoords.glsl)
void main(){
 vec2 fragCoord=(aaPosition*.5+.5)*aaResolution;
 coords(fragCoord,aaResolution,v_rgbNW,v_rgbNE,v_rgbSW,v_rgbSE,v_rgbM);
 gl_Position=vec4(aaPosition,0.,1.);
}
