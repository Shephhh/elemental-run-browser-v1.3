export async function loadFxAtlas(a){const[u,o]=await Promise.all([fetch("assets/fx/fx-atlas.json").then(e=>e.json()),new a.TextureLoader().loadAsync("assets/fx/fx-atlas.webp")]),{grid:t,cell:r,names:f}=u;if(t!==4||r!==128||f.length!==t*t||o.image.width!==t*r||o.image.height!==t*r)return null;const l=Object.create(null);for(let e=0;e<f.length;++e)l[f[e]]=new a.Vector2((e%t+.5)/t,1-(Math.floor(e/t)+.5)/t);for(const e of["circle_05","circle_02","star_06","star_04","smoke_07","smoke_04","flare_01","trace_01","twirl_02","symbol_02"])if(!l[e])return null;o.__pooled=!0;const x={value:o},m={value:(r-2)/(t*r)},p=`
    uniform sampler2D fxAtlas;
    uniform float fxSpan;
    float fxMask(vec2 center, vec2 p) {
      return texture2D(fxAtlas, center + fxSpan * p).a;
    }`;function c(e){e.uniforms.fxAtlas=x,e.uniforms.fxSpan=m,e.fragmentShader.includes("uniform sampler2D fxAtlas;")||(e.fragmentShader=p+`
`+e.fragmentShader)}const i=Object.create(null),v=()=>"fx-point-v1";for(const e of f)i[e]=n=>{n.fragmentShader.includes("uniform vec2 fxCell;")||(c(n),n.vertexShader=n.vertexShader.replace("#include <fog_vertex>",`#include <fog_vertex>
 gl_PointSize = min(gl_PointSize, 52.);`),n.uniforms.fxCell={value:l[e]},n.fragmentShader=`uniform vec2 fxCell;
`+n.fragmentShader.replace("#include <map_particle_fragment>","diffuseColor.a *= fxMask(fxCell, (gl_PointCoord - .5) * vec2(1., -1.));"))};function g(e,n,C=2){if(!(!e||e.__fxCell)){if(e.__fxCell=n,e.size*=C,e.depthWrite=!1,e.userData.elementalCurvedPathMaterial){const d=e.onBeforeCompile,S=e.customProgramCacheKey()+":fx-point-v1";e.customProgramCacheKey=()=>S,e.onBeforeCompile=function(s,h){d.call(this,s,h),i[n](s)}}else e.customProgramCacheKey=v,e.onBeforeCompile=i[n];e.needsUpdate=!0}}function _(e){e.customProgramCacheKey=()=>"fx-burst-v1",e.onBeforeCompile=n=>{c(n),n.vertexShader=`attribute vec4 fxCell; varying vec3 vFx;
`+n.vertexShader.replace("#include <fog_vertex>",`#include <fog_vertex>
        vFx = vec3(fxCell.xy, fxCell.w * smoothstep(1., 3., -mvPosition.z));
        gl_PointSize = min(gl_PointSize * fxCell.z, 96.);`),n.fragmentShader=`varying vec3 vFx;
`+n.fragmentShader.replace("#include <map_particle_fragment>",`
        vec2 p = (gl_PointCoord - .5) * vec2(1., -1.);
        diffuseColor.a *= vFx.z * fxMask(vFx.xy, p);`)},e.needsUpdate=!0}return{cells:l,texture:o,points:g,bursts:_,bind:c}}
