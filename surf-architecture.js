(function(H){"use strict";const f="workshop-architecture-v3",m=[4608110,6713434,7373466,6310475,4943472,6451852],v=[5622226,8631698,7454419,14460013,6338485,9223130];function g(r){return!!(r.biomeWall||r.biomeRoof||r.biomeShell||r.openedShell)}function b(r,e){return!!(e&&e.staticOccluded===!0&&e.outsidePlayableVolume===!0&&Number.isFinite(e.opaqueFloorY)&&Number.isFinite(e.lowestPlayableY)&&r.top<e.opaqueFloorY-6&&e.lowestPlayableY>e.opaqueFloorY+2)}function q(r,e){if(!b(r,e))return r;const a=r.top-.55;return{...r,bottom:a,vertices:r.vertices.map(c=>[c[0],Math.max(a,c[1]),c[2]]),visualCap:!0}}function E(r,e){let a=128;const c=e?16:28,o=r.solids.filter(g);for(;a<2048&&!(new Set(o.map(n=>Math.floor((n.x0+n.x1)*.5/a)+","+Math.floor((n.z0+n.z1)*.5/a))).size<=c);)a*=2;return a}function R(r,e){return"architecture:"+Math.floor((r.x0+r.x1)*.5/e)+","+Math.floor((r.z0+r.z1)*.5/e)}function x(r,e,a,c,o,t){for(const n of[e,a,c])r.v.push(...n),r.c.push(...o),r.uv.push(n[0]/2,n[2]/2),r.arch.push(t[0],t[1])}function T(r,e){if(!e.biomeWall&&!e.biomeRoof||e.planes&&e.planes.some(i=>i.n.filter(h=>Math.abs(h)>1e-5).length!==1))return 0;const a=e.x1-e.x0,c=e.z1-e.z0,o=e.top-e.bottom;if(Math.min(a,c)<.35||o<.25)return 0;const t=Math.min(.6,a*.22,c*.22),n=Math.min(1.1,o*.42),d=e.bottom+.025,F=d+n,y=[.83,.86,.88],S=[e.bottom,e.top];let z=0;for(const[i,h,l,u]of[[e.x0,e.z0,1,1],[e.x1,e.z0,-1,1],[e.x1,e.z1,-1,-1],[e.x0,e.z1,1,-1]]){const N=[i-l*.02,d,h-u*.02],M=[i+l*t,d,h-u*.02],B=[i-l*.02,d,h+u*t],A=[i+l*t*.16,F,h+u*t*.16],p=(C,W,P)=>l*u>0?x(r,C,W,P,y,S):x(r,C,P,W,y,S);p(N,A,M),p(N,B,A),p(M,A,B),z+=3}return z}function s(r,e,a){if(!r.includes(e))throw Error("Unsupported Three.js architecture shader chunk: "+e);return r.replace(e,a)}function w(r,e,a={}){const c=a.phase||0,o={uArchScale:{value:1/4},uArchNeon:{value:new e.Color(v[c]||v[0])},uArchGlow:{value:c===0?2:.8},uArchNoise:{value:a.mobile?.045:.065}};return r.onBeforeCompile=t=>{Object.assign(t.uniforms,o),t.vertexShader=s(t.vertexShader,"#include <common>",`#include <common>
attribute vec2 aArchBounds;
varying vec3 vArchWorld;
varying vec3 vArchNormal;
varying vec2 vArchBounds;`),t.vertexShader=s(t.vertexShader,"#include <worldpos_vertex>",`#include <worldpos_vertex>
vec4 archPosition = vec4(transformed, 1.0);
vec4 archLow = vec4(transformed.x, aArchBounds.x, transformed.z, 1.0);
vec4 archHigh = vec4(transformed.x, aArchBounds.y, transformed.z, 1.0);
#ifdef USE_INSTANCING
 archPosition = instanceMatrix * archPosition;
 archLow = instanceMatrix * archLow;
 archHigh = instanceMatrix * archHigh;
#endif
vArchWorld = (modelMatrix * archPosition).xyz;
vArchNormal = inverseTransformDirection(transformedNormal, viewMatrix);
vArchBounds = vec2((modelMatrix * archLow).y, (modelMatrix * archHigh).y);`),t.fragmentShader=s(t.fragmentShader,"#include <common>",`#include <common>
varying vec3 vArchWorld;
varying vec3 vArchNormal;
varying vec2 vArchBounds;
uniform float uArchScale;
uniform vec3 uArchNeon;
uniform float uArchGlow;
uniform float uArchNoise;
float archHash(vec2 p) { vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float archNoise(vec2 p) { vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(archHash(i),archHash(i+vec2(1.,0.)),f.x),mix(archHash(i+vec2(0.,1.)),archHash(i+vec2(1.)),f.x),f.y); }`),t.fragmentShader=s(t.fragmentShader,"#include <map_fragment>",`
#ifdef USE_MAP
 vec3 archN = normalize(vArchNormal);
 vec3 archWeights = pow(abs(archN), vec3(4.0));
 archWeights /= max(dot(archWeights, vec3(1.0)), .0001);
 vec3 archP = vArchWorld * uArchScale;
 vec4 archTex = texture2D(map,archP.zy)*archWeights.x + texture2D(map,archP.xz)*archWeights.y + texture2D(map,archP.xy)*archWeights.z;
 diffuseColor *= archTex;
#endif
diffuseColor.rgb *= 1.0 + (archNoise(vArchWorld.xz*.055)-.5)*2.0*uArchNoise;
// 2.18: grounded walls, darker at the foot, full value from a third up.
float archRise = clamp((vArchWorld.y-vArchBounds.x)/max(1.5,vArchBounds.y-vArchBounds.x),0.,1.);
diffuseColor.rgb *= mix(.62,1.04,smoothstep(0.,.38,archRise));
// R11: tall walls lift toward the sky so a room never reads as a closed box.
diffuseColor.rgb *= 1.0+.16*smoothstep(.55,1.,archRise)*step(6.,vArchBounds.y-vArchBounds.x);`),t.fragmentShader=s(t.fragmentShader,"#include <emissivemap_fragment>",`#include <emissivemap_fragment>
float archEdge = min(abs(vArchWorld.y-vArchBounds.x), abs(vArchWorld.y-vArchBounds.y));
float archBand = 1.0-smoothstep(.025,.085,archEdge);
float archSide = 1.0-pow(abs(normalize(vArchNormal).y),8.0);
totalEmissiveRadiance += uArchNeon*uArchGlow*archBand*archSide;`)},r.customProgramCacheKey=()=>f,r.userData.architecture={version:f,phase:c,uniforms:o,triplanar:!0},r}function _(r,e,a,c={}){const o=c.phase||0,t=a(new r.MeshStandardMaterial({map:e,color:m[o]||m[0],vertexColors:!0,metalness:o===0?.3:.22,roughness:o===0?.66:.76}));return w(t,r,c)}function D(r,e,a){if(a.arch.length!==a.v.length/3*2)throw Error("Architecture bounds/vertex mismatch");return e.setAttribute("aArchBounds",new r.Float32BufferAttribute(a.arch,2)),e}H.ElementalSurfArchitecture={VERSION:f,COLORS:m,ACCENTS:v,isArchitecture:g,canUseHiddenCap:b,selectVisualHull:q,batchCellSize:E,batchKey:R,pushTriangle:x,appendCornerSupports:T,installTriplanar:w,createMaterial:_,attachAttributes:D}})(typeof window<"u"?window:globalThis);
