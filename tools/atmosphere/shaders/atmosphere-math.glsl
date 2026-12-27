// ABSENT's original wrappers around pinned upstream shader modules.
#pragma glslify: fogExp2 = require(glsl-fog/exp2)
#pragma glslify: pbrNeutral = require(./pbr-neutral.glsl)

// Preserve the four-corners playable near zone; blend to the original mist
// at a weather-dependent far range. Exponential-squared fog is smooth and
// physically inspired; range remains a game artistic parameter.
float absentFog(float distanceToEye,float rangeToFog){
 float d=max(0.,distanceToEye-2.);
 return fogExp2(d,1.72/max(1.,rangeToFog-2.));
}

// Existing renderer authored palette is display-like, not a linear HDR
// physically-based pipeline. Approximate display gamma with square/sqrt,
// then blend the upstream linear Rec.709 tone mapper gently, more on lights.
vec3 absentTone(vec3 grade){
 vec3 displayColor=max(grade,vec3(0.));
 float peak=max(displayColor.r,max(displayColor.g,displayColor.b));
 vec3 mapped=sqrt(max(pbrNeutral(displayColor*displayColor),vec3(0.)));
 return mix(displayColor,mapped,.14+.78*smoothstep(.75,1.25,peak));
}
