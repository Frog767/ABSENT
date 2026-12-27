precision highp float;
uniform sampler2D aaColor;
uniform vec2 aaResolution;
varying mediump vec2 v_rgbNW;
varying mediump vec2 v_rgbNE;
varying mediump vec2 v_rgbSW;
varying mediump vec2 v_rgbSE;
varying mediump vec2 v_rgbM;
#pragma glslify: antialias = require(glsl-fxaa/fxaa.glsl)
void main(){
 gl_FragColor=antialias(aaColor,gl_FragCoord.xy,aaResolution,v_rgbNW,v_rgbNE,v_rgbSW,v_rgbSE,v_rgbM);
}
