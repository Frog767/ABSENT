'use strict'
// Original WebGL scene sources; evaluated after the bundled atmosphere math.
const ABSENTWorldShaders=Object.freeze({vertex:`attribute vec3 pos,col;uniform vec4 cam,eye;uniform vec2 tilt,foliageDirection;uniform float mirror,scenery,phase,foliageWind;varying vec3 color,world;varying float depth,surfaceKind;
void main(){
 surfaceKind=floor(col.r/4.);
 vec3 bent=pos;
 // Only explicitly tagged alpha foliage bends. UV height keeps the root
 // anchored; bounded displacement fits within the existing 0.12m eaves margin.
 // Both reflection and direct render use the same phase, static meshes stay static.
 if(foliageWind>0.&&surfaceKind>55.5&&surfaceKind<59.5){
  float height=clamp(col.b,0.,1.);
  float gust=sin(phase*1.35+dot(pos.xy,vec2(.13,.09)))*.74+
             sin(phase*2.81+dot(pos.xy,vec2(-.06,.14)))*.26;
  vec2 wind=length(foliageDirection)>.5?normalize(foliageDirection):vec2(.8,.6);
  bent.xy+=wind*gust*foliageWind*height*height;
 }
 vec2 d=scenery>2.5?bent.xy:bent.xy-cam.xy;float a=dot(d,vec2(eye.x,-eye.y)),b=dot(d,eye.yx);
 float h=mix(pos.z,.26-pos.z,mirror)-eye.z;
 float z=eye.w-b*tilt.x-h*tilt.y;
 float q=h*tilt.x-b*tilt.y;
 world=bent;color=vec3(col.r-4.*surfaceKind,col.gb);depth=z;
 if(eye.w>0.)gl_Position=vec4(a*cam.z,q*cam.w,z*1.004-.24,z);
 else gl_Position=vec4(a*cam.z,q*cam.w,z*.012,1.);
}`,fragment:`precision highp float;
varying vec3 color,world;varying float depth,surfaceKind;
uniform vec4 eye,cam;uniform vec2 pixels,hero,tilt;uniform float phase,scenery,dusk,mirror,wet,shower,groundMoisture;
uniform sampler2D reflection,groundTexture,surfaceAtlas,atmosphereTexture,polySurfaceTexture,fenceWireMask,fourthSurfaceTexture,fifthSurfaceTexture;
uniform float fenceMaskReady;
uniform float polyAtlasReady,fourthAtlasReady,fifthAtlasReady;
uniform float atmosphereQuality;
uniform vec2 visualAid;
uniform float compactSolidCutaway,countyGroundTransition,countyTreeCutaway,countyDaylight,countyCanopyReveal,countyEarthworks;
uniform float countyRainAA;
uniform vec2 feet[4];
uniform vec4 sightline;
uniform vec3 seasonMist,seasonSky,seasonGroundTone,seasonLeafTone;
uniform float seasonAmount;
uniform float porch;
uniform vec4 carriedLamp;uniform vec2 carriedLampRight;
uniform vec4 shelterHeat0,shelterHeat1;
uniform vec4 refugeLamp,refugeHeat,refugeDay;uniform vec2 refugeRoom;
${ABSENTAtmosphere.math}
// Original MIT glsl-aastep 1.0.1 by Matt DesLauriers, with the
// glslify export directive removed. The derivative path is compiled only
// when the WebGL driver grants the extension.
#ifdef ABSENT_DERIVATIVE_AA
float aastep(float threshold, float value) {
  #ifdef GL_OES_standard_derivatives
    float afwidth = length(vec2(dFdx(value), dFdy(value))) * 0.70710678118654757;
    return smoothstep(threshold-afwidth, threshold+afwidth, value);
  #else
    return step(threshold, value);
  #endif  
}
#endif
float rainRing(float crest){
 float original=1.-smoothstep(.011,.052,crest);
 #ifdef ABSENT_DERIVATIVE_AA
 if(countyRainAA>.5){
  float width=length(vec2(dFdx(crest),dFdy(crest)));
  if(width>.000001){
   float coverage=1.-aastep(.0315,crest);
   return mix(original,coverage,.78);
  }
 }
 #endif
 return original;
}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){
 vec2 f=fract(p),u=f*f*(3.-2.*f),i=floor(p);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);
}
float shelterGlow(vec4 source,vec2 p,float h){
 if(source.w<=.001||abs(p.x+22.)>3.95||abs(p.y-source.z)>3.43||h>2.75)return 0.;
 float d=length((p-source.xy)*vec2(1.,.90));
 float glow=1.-smoothstep(.25,4.6,d);
 return glow*glow*source.w*(.49+.23*(1.-smoothstep(.2,2.3,abs(h-1.15))));
}
float refugeGlow(vec4 source,vec2 p,float h){
 if(source.w<=.001||abs(p.x-refugeRoom.x)>2.34||abs(p.y-refugeRoom.y)>4.34||h>2.20)return 0.;
 float d=length(vec3((p-source.xy)*vec2(1.,.94),(h-source.z)*.85));
 float g=1.-smoothstep(.15,4.0,d);return g*g*source.w;
}
vec3 readableGrade(vec3 grade){
 vec3 bounded=clamp(grade,0.,1.);
 return grade+visualAid.x*sqrt(bounded)*(1.-bounded);
}
void main(){
 vec2 p=world.xy;float h=world.z;
 if(mirror>.5 && h<.22)discard;
 // Actual CC0 source opacity for wire planes. Preserve see-through fencing.
 if(surfaceKind>24.5&&surfaceKind<25.5){if(fenceMaskReady<.5||texture2D(fenceWireMask,vec2(p.x+p.y,h)*1.05).r<.28)discard;}
 // The chase boom reaches seven metres. A fixed five-metre cut left the
 // far wall of the mill between the lens and the player at wide zoom.
 if(eye.w>0. && scenery>.5 && depth<eye.w-.46 && h>.32 && length(p-hero)<max(5.,eye.w+1.))discard;
 bool trunk=surfaceKind>62.5&&surfaceKind<63.5;
 bool countyTrunk=countyTreeCutaway>.5&&trunk&&eye.w==0.&&scenery>1.5&&scenery<2.5&&mirror<.5;
 if(countyTrunk){
  // Keep an entire foreground trunk legible as a faint, rooted silhouette
  // instead of leaving a hard stump below a screen-space cut.
  vec2 rel=p-hero;
  float front=dot(rel,eye.yx),side=abs(dot(rel,vec2(eye.x,-eye.y)));
  float width=compactSolidCutaway>.5?1.28:1.75;
  float reachDepth=compactSolidCutaway>.5?6.4:8.;
  float cover=smoothstep(.16,.45,front)*(1.-smoothstep(reachDepth-1.5,reachDepth,front))*(1.-smoothstep(width*.45,width,side));
  if(hash(floor(gl_FragCoord.xy))>1.-.91*cover)discard;
 }
 if(eye.w==0. && scenery>1.5 && scenery<2.5 && h>.26&&!countyTrunk){
  // Only cut foreground terrain. Project in world units so pinching or
  // rotating the phone cannot shift the clearing away from the survivor.
  vec2 rel=p-hero;
  float front=dot(rel,eye.yx);
  if(front>.16){
   vec2 plane=vec2(dot(rel,vec2(eye.x,-eye.y)),(h-.82)*tilt.x-front*tilt.y);
   float r2=dot(plane,plane);
   // Keep wide foliage reveal; actual solid facades use a closer
   // silhouette aperture in county mode. The old wide option is retained.
   bool foliage=surfaceKind>55.5&&surfaceKind<59.5;
   bool tight=compactSolidCutaway>.5&&!foliage;
   float inner=tight?2.56:7.84,outer=tight?4.84:12.96;
   // Preserve a small stable veil of the real alpha-cutout leaves across
   // the reveal instead of erasing the canopy and exposing floating trunks.
   if(foliage&&countyCanopyReveal>.5&&mirror<.5){
    float keep=.10+.90*smoothstep(inner,outer,r2);
    if(r2<outer&&hash(floor(gl_FragCoord.xy))>keep)discard;
   }else{
    if(r2<inner)discard;
    if(r2<outer && hash(floor(gl_FragCoord.xy))>smoothstep(inner,outer,r2))discard;
   }
  }
 }
 vec3 mist=mix(vec3(.44,.54,.555),vec3(.27,.29,.39),dusk);
 vec3 sky=mix(vec3(.13,.225,.29),vec3(.044,.063,.16),dusk);
 // Offline HSLuv equal-lightness seasonal palettes, only in open survival.
 // Keep the original dark/night relationship and visual recognition.
 mist=mix(mist,seasonMist*(1.-.36*dusk),seasonAmount*.20);
 sky=mix(sky,seasonSky*(1.-.52*dusk),seasonAmount*.16);
 vec3 amber=vec3(1.,.55,.24);
 vec2 uv=p+vec2(.57,1.)*h;
 float grain=hash(floor(uv*75.));
 float cloud=noise(uv*1.12);
 // A tiny pre-baked Ashima simplex channel softens large-scale variation;
 // reduced graphics retains the original noise and avoids the new sample.
 float earth=0.5;
 if(atmosphereQuality>.5){vec4 atmosphereSample=texture2D(atmosphereTexture,uv*.17);cloud=mix(cloud,atmosphereSample.g,.52);earth=atmosphereSample.a;}
 mist*=1.-.105*shower;
 vec3 base=color*mix(vec3(.79,.885,.95),vec3(.51,.54,.72),dusk)*(.98+.04*grain);
 if(scenery>2.5){
   vec2 coord=vec2(atan(p.x,p.y)*5.,h*.14);
   float n=noise(coord+phase*.014)*.6+noise(coord*3.2+phase*.019)*.29+noise(coord*8.)*.11;
   if(atmosphereQuality>.5){
    float softCloud=texture2D(atmosphereTexture,coord*.22+vec2(phase*.003,phase*.001)).g;
    n=mix(n,softCloud,.68);
   }
   float level=clamp(h*.047+n*.27,0.,1.);
   vec3 sunset=vec3(.99,.57,.34)*exp(-abs(h-5.)*.15)*(.27+.35*dusk)*smoothstep(-20.,25.,p.x);
   vec3 skyGrade=mix(mist,sky,level)+sunset*(1.-.57*shower)+(n-.5)*(.14+.05*shower);
   if(atmosphereQuality>.5&&mirror<.5)skyGrade=absentTone(skyGrade);
   gl_FragColor=vec4(mirror<.5?readableGrade(skyGrade):skyGrade,1.);return;
 }
 // Explicit surface tags are encoded above the normalized vertex red.
 // Keep color tint, existing vertex stride and mesh layout.
 // One repeating atlas, never applied to actors, glass or road markings.
 if(surfaceKind>.5&&surfaceKind<4.5){
  vec2 mapUV=surfaceKind>2.5&&surfaceKind<3.5?vec2(p.x+p.y,h)*.75:p*.55;
  vec4 detail=texture2D(surfaceAtlas,mapUV);
  float lum=surfaceKind<1.5?detail.r:surfaceKind<2.5?detail.g:surfaceKind<3.5?detail.b:detail.a;
  base*=.65+.70*lum;
 }else if(surfaceKind>4.5&&surfaceKind<24.5&&polyAtlasReady>.5){
  // Packed source tiles have 2px wrap gutters and are sampled within the
  // 44px interior only. Preserve authored material hue, avoid extra samples
  // in untinted actors, glass, old materials, and road markings.
  float slot=floor(surfaceKind+.5)-5.;
  vec2 tile=vec2(mod(slot,4.),floor(slot/4.))*48.;
  bool upright=surfaceKind==7.||surfaceKind==16.||surfaceKind==17.||surfaceKind==18.||surfaceKind==20.||surfaceKind==24.;
  vec2 uv2=upright?vec2(p.x+p.y,h)*.82:p*.65;
  if(surfaceKind==24.)uv2*=5.;
  vec2 local=tile+vec2(2.5)+fract(uv2)*43.;
  float detail=texture2D(polySurfaceTexture,local/256.).r;
  base*=1.+(detail-.5)*mix(.36,.66,atmosphereQuality);
 }else if(surfaceKind>25.5&&surfaceKind<35.5&&fourthAtlasReady>.5){
  float slot=floor(surfaceKind+.5)-26.;
  vec2 tile=vec2(mod(slot,4.),floor(slot/4.))*48.;
  bool upright=surfaceKind==26.||surfaceKind==27.||surfaceKind>=31.;
  vec2 uv2=upright?vec2(p.x+p.y,h)*.82:p*.65;
  vec2 local=tile+vec2(2.5)+fract(uv2)*43.;
  float detail=texture2D(fourthSurfaceTexture,local/256.).r;
  base*=1.+(detail-.5)*mix(.36,.66,atmosphereQuality);
 }else if(surfaceKind>35.5&&surfaceKind<55.5&&fifthAtlasReady>.5){
  // Higher-detail, color-preserving source tiles: one bounded texture sample.
  float slot=floor(surfaceKind+.5)-36.;
  vec2 tile=vec2(mod(slot,5.),floor(slot/5.))*96.;
  bool upright=(surfaceKind>=39.&&surfaceKind<=43.)||surfaceKind==46.||surfaceKind>=52.;
  vec2 uv2=upright?vec2(p.x+p.y,h)*.67:p*.54;
  vec2 local=tile+vec2(2.5)+fract(uv2)*91.;
  vec3 detail=texture2D(fifthSurfaceTexture,local/vec2(1024.,512.)).rgb;
  base*=mix(vec3(1.),vec3(.36)+detail*1.28,mix(.50,.85,atmosphereQuality));
 }else if(surfaceKind>55.5&&surfaceKind<57.5){
  if(fifthAtlasReady<.5)discard;
  vec2 origin=vec2(512.+floor(surfaceKind-55.5)*256.,0.);
  vec2 uvSprite=vec2(color.g,1.-color.b);
  vec4 needle=texture2D(fifthSurfaceTexture,(origin+vec2(.5)+uvSprite*vec2(255.,511.))/vec2(1024.,512.));
  if(needle.a<.42)discard;
  base=needle.rgb*mix(vec3(.79,.885,.95),vec3(.51,.54,.72),dusk)*(.93+.08*grain);

 }else if(surfaceKind>57.5&&surfaceKind<59.5){
  if(fifthAtlasReady<.5)discard;
  vec2 origin=vec2(floor(surfaceKind-57.5)*256.,384.);
  vec2 uvSprite=vec2(color.g,1.-color.b);
  vec4 leaf=texture2D(fifthSurfaceTexture,(origin+vec2(.5)+uvSprite*vec2(255.,127.))/vec2(1024.,512.));
  if(leaf.a<.34)discard;
  base=leaf.rgb*mix(vec3(.83,.90,.96),vec3(.52,.55,.68),dusk)*(.94+.07*grain);

 }else if(surfaceKind>59.5&&surfaceKind<60.5){
  // Biased, weathered car paint on the actual body material only.
  // Keep every existing sampler and the credited source geometry.
  float grime=1.-smoothstep(.35,.95,h);
  float detail=.50+.20*cloud+.07*grain;
  if(fifthAtlasReady>.5&&atmosphereQuality>.5){
   vec2 local=vec2(288.,288.)+vec2(2.5)+fract(vec2(p.x+p.y,h)*.90)*91.;
   detail=texture2D(fifthSurfaceTexture,local/vec2(1024.,512.)).r;
  }
  base*=.90+.17*detail-.13*grime*(.4+.6*cloud);
  base+=vec3(.035,.044,.050)*shower*smoothstep(.72,1.45,h);
 }else if(surfaceKind>60.5&&surfaceKind<61.5){
  float glint=smoothstep(.27,.77,cloud)*(.23+.42*shower);
  base=base*.90+vec3(.035,.055,.070)*(1.+glint)*smoothstep(.72,1.45,h);
 }else if(surfaceKind>61.5&&surfaceKind<62.5){
  base*=.90+.12*grain+.06*cloud;
 }
 // The original town land ends at a square 64m edge and uses a
 // different material from the streamed forest. Blend only their real low
 // ground tops across a soft, world-anchored transition; no road/props change.
 if(countyGroundTransition>.5&&scenery>.5&&h>-.04&&h<-.004&&
   (surfaceKind<.5||(surfaceKind>9.5&&surfaceKind<10.5)||(surfaceKind>46.5&&surfaceKind<47.5))){
  float edge=abs(max(abs(p.x),abs(p.y))-32.);
  float transition=1.-smoothstep(0.,6.+2.8*cloud,edge);
  vec3 shared=vec3(.216,.287,.215)*mix(vec3(.79,.885,.95),vec3(.51,.54,.72),dusk)*(.98+.04*grain);
  base=mix(base,shared,transition);
 }
 // Bounded calendar tint only for actual outdoor natural tops and
 // tagged broad leaves/scrub; roads, actors, interiors and pine stay intact.
 if(countyGroundTransition>.5&&scenery>.5){
  if(h>-.04&&h<-.004&&(surfaceKind<.5||(surfaceKind>9.5&&surfaceKind<11.5)||(surfaceKind>46.5&&surfaceKind<47.5)))base*=seasonGroundTone;
  if((surfaceKind>57.5&&surfaceKind<59.5)||(surfaceKind>63.5&&surfaceKind<64.5))base*=seasonLeafTone;
 }
 // Retained rain visibly darkens the actual natural terrain tops. This
 // is world-anchored and uses existing cloud/grain, not another texture or
 // transparent overlay. Road decks, pavements, interiors and plants are
 // different mesh heights/materials and retain their previous appearance.
 if(countyGroundTransition>.5&&scenery>.5&&h>-.04&&h<-.004&&
   (surfaceKind<.5||(surfaceKind>9.5&&surfaceKind<12.5)||(surfaceKind>46.5&&surfaceKind<47.5)||(surfaceKind>48.5&&surfaceKind<49.5))){
  // The fourth channel is a seamless FastNoiseLite material pattern
  // baked offline from distinct warped noise fields. Same texture sample
  // as the original cloud map; full-quality county tops only.
  if(countyEarthworks>.5&&atmosphereQuality>.5){
   float soil=smoothstep(.20,.80,earth);
   base*=mix(vec3(.86,.90,.88),vec3(1.16,1.12,1.08),soil);
   cloud=mix(cloud,earth,.36);
  }
  float soft=clamp((groundMoisture-.35)/.65,0.,1.);
  float soak=soft*(.48+.52*smoothstep(.18,.82,cloud));
  base*=mix(vec3(1.),vec3(.74,.79,.76),soak);
  base+=vec3(.028,.020,.012)*soft*(.28+.72*cloud);
 }
 vec2 b=abs(p)-8.;
 float wall=max(abs(b.x),abs(b.y));
 float pool=max(0.,1.-length(b)/5.);
 // Match all four staggered poles and both lamps beside the bus.
 vec2 east=vec2(p.x-2.32,abs(p.y+4.)-8.);
 vec2 west=vec2(p.x+2.32,abs(p.y-4.)-8.);
 vec2 depot=vec2(abs(p.x-20.5)-5.5,p.y-2.47);
 float d2=min(min(dot(east,east),dot(west,west)),dot(depot,depot));
 float lamp=exp(-d2*.21)*(.72+.54*dusk);
 float sheen=shower*smoothstep(.32,1.74,h);
 if(scenery<-.5){
  float weave=hash(floor(vec2(p.x-p.y,h)*vec2(115.,133.)));
  base*=.96+.08*weave;
  base+=vec3(.06,.092,.105)*smoothstep(.75,1.97,h);
  base+=vec3(.11,.063,.023)*lamp;
  base+=vec3(.038,.055,.073)*sheen;
  base+=vec3(.038,.049,.069)*dusk*smoothstep(.7,1.7,h);
 }
 base+=amber*(.35*pool*pool+.245*lamp);
 if(h<.235){
  // Imported, very small CC0 surface texture, limited to low natural ground.
  if(h<.14&&color.g>color.r&&color.g>color.b&&scenery>=0.)base*=.78+.39*texture2D(groundTexture,p*.19).r;
  float ao=smoothstep(3.1,4.95,wall);
  if(wall>3.)base*=.57+.43*ao;
  vec2 gridRoad=abs(mod(p+128.,256.)-128.);vec2 uvRoad=gridRoad.x<gridRoad.y?p:p.yx;
  if(abs(mod(uvRoad.x+128.,256.)-128.)<3.02 && h>.115){
   float patch=noise(uvRoad*vec2(.84,.47))+noise(uvRoad*4.)*.26+grain*.064;
   float retained=groundMoisture<0.?shower:groundMoisture;
   float waterAmount=groundMoisture<0.?1.:smoothstep(.09,.68,retained);
   float puddle=smoothstep(.54-.09*retained,.785-.06*retained,patch);
   // Water collects in worn wheel paths. Use road space so it stays
   // anchored to the asphalt as the player looks around.
   float lane=abs(mod(uvRoad.x+128.,256.)-128.);
   float rut=1.-smoothstep(.06,.24,abs(abs(lane-1.5)-.78+.065*(cloud-.5)));
   puddle=max(puddle,rut*(.15+.59*retained))*waterAmount;
   base*=1.-rut*(.095+.08*cloud);
   if(groundMoisture>=0.)base*=1.-.20*waterAmount;
   float streak=sin(uvRoad.y*91.+phase*3.+uvRoad.x*12.);
   float rip=noise(uvRoad*vec2(23.,51.)+vec2(0,phase*1.5))-.5;
   vec2 sampleAt=gl_FragCoord.xy/pixels+vec2(rip*.006,rip*.019+streak*.0016);
   float splash=0.;
   if(wet>.5 && depth<13. && puddle>.15){
    vec2 cell=p*2.25;
    float jitter=hash(floor(cell));
    float age=fract(phase*(.86+.8*jitter)+jitter*20.);
    vec2 hit=fract(cell)-.5+.19*(fract(vec2(7.,13.)*jitter)-.5);
    float crest=abs(length(hit)-(.015+.38*age));
    splash=rainRing(crest)*(1.-age)*shower*puddle*(1.-smoothstep(6.,13.,depth));
    sampleAt+=hit*splash*.039;
   }
   vec3 reflected=texture2D(reflection,sampleAt).rgb;
   base*=.79+.08*grain+.19*cloud;
   base=mix(base,reflected,wet*(.11+.38*puddle)*waterAmount*smoothstep(.5,6.,depth));
   base+=amber*lamp*(.07+.15*puddle)*(1.+rip)*waterAmount;
   base+=vec3(.04,.054,.061)*puddle*(.8+rip);
   base+=splash*(vec3(.24,.32,.39)+amber*lamp*.27);
  }else base*=.81+.24*cloud+.02*grain;
  float r=length((p-hero)*vec2(1.15,.78));
  base*=.42+.58*smoothstep(.05,.7,r);
  if(scenery>.5){
   float shade=1.;
   for(int i=0;i<4;i++)shade=min(shade,smoothstep(.04,.68,length((p-feet[i])*vec2(1.31,.82))));
   base*=.47+.53*shade;
  }
  if(wall<2.9&&h>.185)base*=.72+.28*smoothstep(0.,.66,2.9-wall);
 }else{
  base*=.8+.2*smoothstep(.12,.7,h);
  if(color.r>.73&&color.g>.48&&color.b<.65)base+=amber*(.31+.34*dusk);
 }
 // A pair of caged lights under the diner awning. Clip spill to
 // the front wall and taper the light across the wet approach.
 if(porch>.5 && p.y>-4.95 && p.y<1. && abs(p.x+8.)<4. && h<2.96){
  vec2 q=vec2(abs(p.x+8.)-.98,p.y+4.48);
  float radial=dot(q,q);
  float glow=max(0.,1.-.074*radial);
  float beam=max(0.,1.-abs(q.x)*.77/(1.+.46*max(q.y,0.)));
  float reach=max(0.,1.-abs(h-2.15)*.33);
  float spot=1./(1.+6.*radial+7.*(h-2.15)*(h-2.15));
  float pavement=(1.-smoothstep(.2,.5,h))*(.28+.1*shower);
  base+=vec3(1.,.60,.24)*(glow*glow*(.13+.35*beam)*(reach+pavement)+.74*spot);
 }
 // A bounded simulated handheld light; angular range is clipped to
 // the actual sampled local obstacle rays. No unbounded new draw pass.
 if(carriedLampRight.y>.001 && scenery<2.5 && h<3.3){
  vec2 rel=p-hero;float lengthTo=length(rel);vec2 dir=rel/max(.08,lengthTo);
  float along=dot(dir,carriedLamp.xy),side=dot(dir,vec2(-carriedLamp.y,carriedLamp.x));
  float range=mix(carriedLamp.w,side<0.?carriedLamp.z:carriedLampRight.x,min(1.,abs(side)/.565));
  float cone=smoothstep(.78,.95,along)*(1.-smoothstep(max(0.,range-.65),max(.1,range),lengthTo));
  float falloff=1.-smoothstep(.15,8.,lengthTo);
  base+=vec3(.94,.89,.67)*cone*falloff*carriedLampRight.y*(.28+.11*(1.-smoothstep(1.,3.3,h)));
 }
 base+=vec3(.98,.61,.32)*(shelterGlow(shelterHeat0,p,h)+shelterGlow(shelterHeat1,p,h))*(.17+.33*dusk);
 // Roofed room ambient shade and directional diffuse opening light. The
 // bounds use the actual interior; adjacent exterior geometry is untouched.
 if(refugeDay.x>.5&&abs(p.x-refugeRoom.x)<2.34&&abs(p.y-refugeRoom.y)<4.34&&h<2.20){
  float day=(1.-dusk)*(.60+.40*(1.-shower));
  base*=1.-.18*day;
  vec2 room=p-refugeRoom;
  float front=1.-smoothstep(.0,3.6,room.y+4.5);
  float door=(1.-smoothstep(.50,1.55,abs(room.x)))*front*refugeDay.y;
  float side=(1.-smoothstep(.55,1.45,abs(room.y-2.55)))*(1.-smoothstep(.0,2.9,room.x+2.4))*refugeDay.z;
  float windows=(1.-smoothstep(.30,1.18,abs(abs(room.x)-1.68)))*front*refugeDay.w;
  base+=vec3(.80,.84,.71)*day*(door*.32+side*.29+windows*.19)*(.68+.32*(1.-smoothstep(.25,2.1,h)));
 }
 base+=vec3(.92,.85,.66)*refugeGlow(refugeLamp,p,h)*(.27+.53*dusk);
 base+=vec3(.98,.62,.34)*refugeGlow(refugeHeat,p,h)*(.15+.25*dusk);
 // Restrained outdoor daylight exposure: actual dusk and rain drive
 // the lift, while the original building interiors keep their shadow.
 if(countyDaylight>.001){
  float mainOutside=smoothstep(2.7,3.4,wall);
  float houseOutside=smoothstep(3.3,4.2,max(abs(p.x+22.),abs(abs(p.y)-8.)));
  float knownRoomOutside=refugeDay.x>.5?smoothstep(0.,.7,max(abs(p.x-refugeRoom.x)-2.34,abs(p.y-refugeRoom.y)-4.34)):1.;
  float outside=max(min(mainOutside,min(houseOutside,knownRoomOutside)),smoothstep(2.45,3.05,h));
  float daylight=countyDaylight*outside;
  base=base*(1.+.18*daylight)+vec3(.008,.009,.006)*daylight;
 }
 float fogRange=eye.w>0.?50.-14.*shower:30.;
 float fog=atmosphereQuality>.5?absentFog(depth,fogRange):smoothstep(2.,fogRange,depth);
 vec3 grade=mix(base,mist,fog*.97);
 float gray=dot(grade,vec3(.25,.62,.13));
 grade=mix(vec3(gray),grade,.81)*1.09-.04;
 if(h>.23&&h<3.75)grade*=.96+.06*noise(p*13.+h)+.02*grain;
 // Roll off overbright highlights gently; don't apply display-space film
 // grain into the reflected scene or run the costly noise per fragment.
 if(mirror<.5){
  if(atmosphereQuality>.5){
   grade=absentTone(grade);
   float filmFrame=mod(floor(phase*6.),64.);
   vec2 filmUV=(gl_FragCoord.xy+vec2(mod(filmFrame*17.,64.),mod(filmFrame*29.,64.)))/64.;
   vec4 film=texture2D(atmosphereTexture,filmUV);
   float fleck=mix(film.r,film.b,mod(filmFrame,2.));
   grade+=(fleck-.5)*.028*visualAid.y;
  }else{
   float fleck=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.99,78.23)))*4143.1);
   grade+=(fleck-.5)*.008*visualAid.y;
  }
 }
 float opacity=1.;
 if(scenery< -1.5){
  vec2 d=(gl_FragCoord.xy-sightline.xy)/sightline.z;
  // A low lid can align with the head in a crouch. Preserve the silhouette
  // with a continuous fade over the entire figure instead of a cutout.
  if(scenery< -2.5){
   opacity-=sightline.w*(.61+.13*smoothstep(.14,1.12,h));
  }else{
   d.y*=.54;
   opacity-=sightline.w*(1.-smoothstep(.55,1.,length(d)))*smoothstep(.56,1.12,h);
  }
 }
 gl_FragColor=vec4(mirror<.5?readableGrade(grade):grade,opacity);
}`})

const ABSENT_SHADER_BUILD="3460-1"
//# sourceMappingURL=../tools/toolchain/world-shaders-v1.js.map
