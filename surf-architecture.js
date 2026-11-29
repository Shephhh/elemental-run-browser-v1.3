(function(H){"use strict";const d="workshop-architecture-v2",m=[3424332,5725006,6385272,4538953,3954779,5464437],v=[5622226,8631698,7454419,14460013,6338485,9223130];function g(r){return!!(r.biomeWall||r.biomeRoof||r.biomeShell||r.openedShell)}function b(r,e){return!!(e&&e.staticOccluded===!0&&e.outsidePlayableVolume===!0&&Number.isFinite(e.opaqueFloorY)&&Number.isFinite(e.lowestPlayableY)&&r.top<e.opaqueFloorY-6&&e.lowestPlayableY>e.opaqueFloorY+2)}function q(r,e){if(!b(r,e))return r;const t=r.top-.55;return{...r,bottom:t,vertices:r.vertices.map(c=>[c[0],Math.max(t,c[1]),c[2]]),visualCap:!0}}function E(r,e){let t=128;const c=e?16:28,n=r.solids.filter(g);for(;t<2048&&!(new Set(n.map(i=>Math.floor((i.x0+i.x1)*.5/t)+","+Math.floor((i.z0+i.z1)*.5/t))).size<=c);)t*=2;return t}function T(r,e){return"architecture:"+Math.floor((r.x0+r.x1)*.5/e)+","+Math.floor((r.z0+r.z1)*.5/e)}function x(r,e,t,c,n,a){for(const i of[e,t,c])r.v.push(...i),r.c.push(...n),r.uv.push(i[0]/2,i[2]/2),r.arch.push(a[0],a[1])}function R(r,e){if(!e.biomeWall&&!e.biomeRoof||e.planes&&e.planes.some(o=>o.n.filter(h=>Math.abs(h)>1e-5).length!==1))return 0;const t=e.x1-e.x0,c=e.z1-e.z0,n=e.top-e.bottom;if(Math.min(t,c)<.35||n<.25)return 0;const a=Math.min(.6,t*.22,c*.22),i=Math.min(1.1,n*.42),f=e.bottom+.025,F=f+i,y=[.83,.86,.88],S=[e.bottom,e.top];let z=0;for(const[o,h,l,u]of[[e.x0,e.z0,1,1],[e.x1,e.z0,-1,1],[e.x1,e.z1,-1,-1],[e.x0,e.z1,1,-1]]){const N=[o-l*.02,f,h-u*.02],M=[o+l*a,f,h-u*.02],B=[o-l*.02,f,h+u*a],A=[o+l*a*.16,F,h+u*a*.16],p=(C,W,P)=>l*u>0?x(r,C,W,P,y,S):x(r,C,P,W,y,S);p(N,A,M),p(N,B,A),p(M,A,B),z+=3}return z}function s(r,e,t){if(!r.includes(e))throw Error("Unsupported Three.js architecture shader chunk: "+e);return r.replace(e,t)}function w(r,e,t={}){const c=t.phase||0,n={uArchScale:{value:1/4},uArchNeon:{value:new e.Color(v[c]||v[0])},uArchGlow:{value:c===0?2:.8},uArchNoise:{value:t.mobile?.045:.065}};return r.onBeforeCompile=a=>{Object.assign(a.uniforms,n),a.vertexShader=s(a.vertexShader,"#include <common>",`#include <common>
attribute vec2 aArchBounds;
varying vec3 vArchWorld;
varying vec3 vArchNormal;
varying vec2 vArchBounds;`),a.vertexShader=s(a.vertexShader,"#include <worldpos_vertex>",`#include <worldpos_vertex>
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
vArchBounds = vec2((modelMatrix * archLow).y, (modelMatrix * archHigh).y);`),a.fragmentShader=s(a.fragmentShader,"#include <common>",`#include <common>
varying vec3 vArchWorld;
varying vec3 vArchNormal;
varying vec2 vArchBounds;
uniform float uArchScale;
uniform vec3 uArchNeon;
uniform float uArchGlow;
uniform float uArchNoise;
float archHash(vec2 p) { vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float archNoise(vec2 p) { vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(archHash(i),archHash(i+vec2(1.,0.)),f.x),mix(archHash(i+vec2(0.,1.)),archHash(i+vec2(1.)),f.x),f.y); }`),a.fragmentShader=s(a.fragmentShader,"#include <map_fragment>",`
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
diffuseColor.rgb *= mix(.62,1.04,smoothstep(0.,.38,archRise));`),a.fragmentShader=s(a.fragmentShader,"#include <emissivemap_fragment>",`#include <emissivemap_fragment>
float archEdge = min(abs(vArchWorld.y-vArchBounds.x), abs(vArchWorld.y-vArchBounds.y));
float archBand = 1.0-smoothstep(.025,.085,archEdge);
float archSide = 1.0-pow(abs(normalize(vArchNormal).y),8.0);
totalEmissiveRadiance += uArchNeon*uArchGlow*archBand*archSide;`)},r.customProgramCacheKey=()=>d,r.userData.architecture={version:d,phase:c,uniforms:n,triplanar:!0},r}function _(r,e,t,c={}){const n=c.phase||0,a=t(new r.MeshStandardMaterial({map:e,color:m[n]||m[0],vertexColors:!0,metalness:n===0?.5:.4,roughness:n===0?.6:.7}));return w(a,r,c)}function D(r,e,t){if(t.arch.length!==t.v.length/3*2)throw Error("Architecture bounds/vertex mismatch");return e.setAttribute("aArchBounds",new r.Float32BufferAttribute(t.arch,2)),e}H.ElementalSurfArchitecture={VERSION:d,COLORS:m,ACCENTS:v,isArchitecture:g,canUseHiddenCap:b,selectVisualHull:q,batchCellSize:E,batchKey:T,pushTriangle:x,appendCornerSupports:R,installTriplanar:w,createMaterial:_,attachAttributes:D}})(typeof window<"u"?window:globalThis);
