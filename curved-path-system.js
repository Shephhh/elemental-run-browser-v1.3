(function(){"use strict";const W=new Set(["wall","low_wall","falling_wall","slide_barrier","high_beam"]);class L{constructor(){this.enabled=!1,this.states=Object.freeze({STRAIGHT:"STRAIGHT",LEFT:"LEFT_CURVE",RIGHT:"RIGHT_CURVE"}),this.state=this.states.STRAIGHT,this.direction=0,this.targetDirection=0,this.stateStartScore=0,this.nextTransitionScore=500,this.transitionCount=0,this.currentScore=0,this.strength=0,this.nearStraight=72,this.fullCurveDistance=684,this.maxCurveDistance=684,this.horizontalStrength=62e-5,this.sphereRadius=1650,this.directionBlendSpeed=.62,this.maxVisualDelta=1/30,this.lastVisualDelta=0,this.activeTransforms=[],this._frameSeenObjects=new Set,this._transformPool=[],this._splineScratch={forward:0,lateral:0,vertical:0,yaw:0,pitch:0,tangent:{x:1,y:0,z:0},up:{x:0,y:1,z:0},side:{x:0,y:0,z:1}},this._scratchEvaluations=0,this._peakFrameTransforms=0,this.lastOffset=0,this.lastDrop=0,this.lastYaw=0,this.lastPitch=0,this.section=0,this._matrixDummy=null,this.installedMaterialCount=0,this.installedShadowMaterialCount=0,this.installedMaterialModes={smooth:0,rigid:0,spline:0,sheet:0},this._depthMaterialCache=new WeakMap,this._distanceMaterialCache=new WeakMap,this._visibilityPrepared=new WeakSet,this.shaderUniforms={enabledStrength:{value:0},curveX:{value:-this.horizontalStrength},curveY:{value:-1/(2*this.sphereRadius)},originX:{value:0},nearStraight:{value:this.nearStraight},maxDistance:{value:this.maxCurveDistance}}}configure(e){return this.enabled=!!e?.curveEnabled,this.state=this.states.STRAIGHT,this.direction=0,this.targetDirection=0,this.stateStartScore=0,this.nextTransitionScore=this._makeNextTransitionScore(0),this.transitionCount=0,this.currentScore=0,this.strength=Math.max(0,Math.min(1,Number(e?.curveStrength)||0)),this.lastOffset=0,this.lastDrop=0,this.lastYaw=0,this.lastPitch=0,this.section=0,this.shaderUniforms.enabledStrength.value=this.enabled?this.strength:0,this.shaderUniforms.curveX.value=this.direction*this.horizontalStrength,this.shaderUniforms.curveY.value=-1/(2*this.sphereRadius),this.snapshot()}_makeNextTransitionScore(e){return Math.floor(Math.max(0,Number(e)||0)+500+Math.random()*301)}_pickNextState(){return this.state===this.states.STRAIGHT?Math.random()<.5?this.states.LEFT:this.states.RIGHT:this.state===this.states.LEFT?Math.random()<.5?this.states.STRAIGHT:this.states.RIGHT:Math.random()<.5?this.states.STRAIGHT:this.states.LEFT}_enterState(e,r){this.state=Object.values(this.states).includes(e)?e:this.states.STRAIGHT,this.targetDirection=this.state===this.states.LEFT?-1:this.state===this.states.RIGHT?1:0,this.stateStartScore=Math.max(0,Number(r)||0),this.nextTransitionScore=this._makeNextTransitionScore(this.stateStartScore),this.transitionCount+=1}forceState(e,r=0){return this._enterState(e,r),this.snapshot()}clear(){this.enabled=!1,this.strength=0,this.shaderUniforms.enabledStrength.value=0,this.restoreObjects()}syncOrigin(e=0){return this.shaderUniforms.originX.value=Number(e)||0,this.shaderUniforms.originX.value}update(e,r,t=0){if(!this.enabled)return;const a=Math.max(0,Number(e)||0);this.currentScore=a,a+1<this.stateStartScore&&(this.state=this.states.STRAIGHT,this.direction=0,this.targetDirection=0,this.stateStartScore=0,this.nextTransitionScore=this._makeNextTransitionScore(0),this.transitionCount=0),a>=this.nextTransitionScore&&a-this.stateStartScore>=500&&this._enterState(this._pickNextState(),a),this.section=this.transitionCount;const u=Math.max(0,Math.min(this.maxVisualDelta,Number(r)||0));this.lastVisualDelta=u;const s=1-Math.exp(-u*this.directionBlendSpeed);this.direction+=(this.targetDirection-this.direction)*s,this.shaderUniforms.enabledStrength.value=this.strength,this.shaderUniforms.curveX.value=this.direction*this.horizontalStrength,this.shaderUniforms.curveY.value=-1/(2*this.sphereRadius),this.syncOrigin(t)}installMaterialBend(e,r={}){if(!Array.isArray(e))return;const t=typeof r=="string"?r:r?.mode,a=t==="rigid"?"rigid":t==="spline"?"spline":t==="sheet"?"sheet":"smooth",u=Number(typeof r=="object"?r.baseY:0)||0,s=Number(typeof r=="object"?r.centerZ:0)||0;for(const i of e){if(!i||i.isShaderMaterial||i.userData?.elementalCurvedPathMaterial)continue;i.userData=i.userData||{},i.userData.elementalCurvedPathMaterial=!0,i.userData.elementalCurvedPathMode=a,i.userData.elementalCurveBaseY=u,i.userData.elementalCurveCenterZ=s,this.installedMaterialCount+=1,this.installedMaterialModes[a]+=1;const n=this.shaderUniforms,l=a==="rigid",h=a==="spline",o=a==="sheet",c={value:u},f={value:s},v=i.onBeforeCompile,m=i.customProgramCacheKey;i.onBeforeCompile=function(d,g){if(typeof v=="function"&&v.call(this,d,g),!d?.vertexShader?.includes("#include <project_vertex>")){this.userData.elementalCurvedPathCompileError="missing-project-vertex-r185",console.error("[CurvedWorld] Required r185 <project_vertex> chunk was not found.",this.type);return}d.uniforms.uElementalCurveStrength=n.enabledStrength,d.uniforms.uElementalCurveX=n.curveX,d.uniforms.uElementalCurveY=n.curveY,d.uniforms.uElementalCurveOriginX=n.originX,d.uniforms.uElementalCurveNear=n.nearStraight,d.uniforms.uElementalCurveMax=n.maxDistance,d.uniforms.uElementalCurveBaseY=c,d.uniforms.uElementalCurveCenterZ=f,d.vertexShader=d.vertexShader.replace("void main() {",`
            uniform float uElementalCurveStrength;
            uniform float uElementalCurveX;
            uniform float uElementalCurveY;
            uniform float uElementalCurveOriginX;
            uniform float uElementalCurveNear;
            uniform float uElementalCurveMax;
            uniform float uElementalCurveBaseY;
            uniform float uElementalCurveCenterZ;

            float elementalCurveLead(float worldForward) {
              return clamp(worldForward - uElementalCurveOriginX - uElementalCurveNear, 0.0, uElementalCurveMax);
            }

            vec3 elementalCurveWorldPosition(vec3 worldPosition) {
              float lead = elementalCurveLead(worldPosition.x);
              float lead2 = lead * lead * uElementalCurveStrength;
              float derivative = 2.0 * uElementalCurveX * lead * uElementalCurveStrength;
              float inverseNormalLength = inversesqrt(1.0 + derivative * derivative);
              float lateral = worldPosition.z;
              // Forward is +X in Elemental Run. This is the standard runner
              // formula x/z_offset = curve * distance^2, adapted to our axes.
              // Moving the lane offset along the centreline normal keeps wide
              // trains and their ramps centred on a curved lane instead of
              // approaching from outside and snapping inward near the player.
              worldPosition.x -= lateral * derivative * inverseNormalLength;
              worldPosition.z = uElementalCurveX * lead2 + lateral * inverseNormalLength;
              worldPosition.y += uElementalCurveY * lead2;
              return worldPosition;
            }

            vec3 elementalCurveSheetPosition(vec3 worldPosition) {
              float lead = elementalCurveLead(worldPosition.x);
              float lead2 = lead * lead * uElementalCurveStrength;
              // Ambient biome sheets span thousands of lateral world units.
              // Rotating that full width around the road tangent folds distant
              // vertices through the camera. Follow the exact road centreline
              // drop/offset while leaving the sheet's lateral basis stable.
              worldPosition.y += uElementalCurveY * lead2;
              worldPosition.z += uElementalCurveX * lead2;
              return worldPosition;
            }

            void elementalCurveFrame(float worldForward, out vec3 tangent, out vec3 up, out vec3 side) {
              float lead = elementalCurveLead(worldForward);
              float dyDx = 2.0 * uElementalCurveY * lead * uElementalCurveStrength;
              float dzDx = 2.0 * uElementalCurveX * lead * uElementalCurveStrength;
              tangent = normalize(vec3(1.0, dyDx, dzDx));
              side = normalize(vec3(-dzDx, 0.0, 1.0));
              up = normalize(cross(side, tangent));
            }

            vec3 elementalCurveSplinePosition(vec3 worldPosition) {
              float lead = elementalCurveLead(worldPosition.x);
              float lead2 = lead * lead * uElementalCurveStrength;
              vec3 tangent;
              vec3 up;
              vec3 side;
              elementalCurveFrame(worldPosition.x, tangent, up, side);
              vec3 centre = vec3(
                worldPosition.x,
                uElementalCurveBaseY + uElementalCurveY * lead2,
                uElementalCurveX * lead2
              ) + side * uElementalCurveCenterZ;
              return centre
                + up * (worldPosition.y - uElementalCurveBaseY)
                + side * (worldPosition.z - uElementalCurveCenterZ);
            }

            vec3 elementalCurveSplineDirection(vec3 worldDirection, float worldForward) {
              vec3 tangent;
              vec3 up;
              vec3 side;
              elementalCurveFrame(worldForward, tangent, up, side);
              return normalize(
                tangent * worldDirection.x
                + up * worldDirection.y
                + side * worldDirection.z
              );
            }

            vec3 elementalCurveRigidPosition(vec3 worldPosition, vec3 pivotWorldPosition) {
              float lead = elementalCurveLead(pivotWorldPosition.x);
              float lead2 = lead * lead * uElementalCurveStrength;
              vec3 tangent;
              vec3 up;
              vec3 side;
              elementalCurveFrame(pivotWorldPosition.x, tangent, up, side);
              vec3 curvedPivot = vec3(
                pivotWorldPosition.x,
                pivotWorldPosition.y + uElementalCurveY * lead2,
                uElementalCurveX * lead2
              ) + side * pivotWorldPosition.z;
              vec3 relative = worldPosition - pivotWorldPosition;
              return curvedPivot + tangent * relative.x + up * relative.y + side * relative.z;
            }

            vec3 elementalCurveRigidNormal(vec3 worldNormal, vec3 pivotWorldPosition) {
              vec3 tangent;
              vec3 up;
              vec3 side;
              elementalCurveFrame(pivotWorldPosition.x, tangent, up, side);
              return normalize(tangent * worldNormal.x + up * worldNormal.y + side * worldNormal.z);
            }
            void main() {
          `),d.vertexShader.includes("#include <defaultnormal_vertex>")&&(d.vertexShader=d.vertexShader.replace("#include <defaultnormal_vertex>",`
              #include <defaultnormal_vertex>
              vec4 elementalNormalLocalPosition = vec4(position, 1.0);
              vec4 elementalNormalPivotLocal = vec4(0.0, 0.0, 0.0, 1.0);
              #ifdef USE_BATCHING
                elementalNormalLocalPosition = batchingMatrix * elementalNormalLocalPosition;
                elementalNormalPivotLocal = batchingMatrix * elementalNormalPivotLocal;
              #endif
              #ifdef USE_INSTANCING
                elementalNormalLocalPosition = instanceMatrix * elementalNormalLocalPosition;
                elementalNormalPivotLocal = instanceMatrix * elementalNormalPivotLocal;
              #endif
              vec3 elementalNormalWorldPosition = (modelMatrix * elementalNormalLocalPosition).xyz;
              vec3 elementalNormalPivotWorldPosition = (modelMatrix * elementalNormalPivotLocal).xyz;
              float elementalNormalLead = elementalCurveLead(elementalNormalWorldPosition.x);
              float elementalDyDx = 2.0 * uElementalCurveY * elementalNormalLead * uElementalCurveStrength;
              float elementalDzDx = 2.0 * uElementalCurveX * elementalNormalLead * uElementalCurveStrength;
              mat3 elementalViewToWorld = mat3(
                vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]),
                vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]),
                vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])
              );
              vec3 elementalWorldNormal = normalize(elementalViewToWorld * transformedNormal);
              ${l?`
                // Buildings/vehicles are transformed as one rigid frame around
                // their object or instance pivot. Their opposite edges therefore
                // keep the same distance and their UVs cannot stretch on the
                // outside of a left/right bend.
                elementalWorldNormal = elementalCurveRigidNormal(
                  elementalWorldNormal,
                  elementalNormalPivotWorldPosition
                );
              `:h?`
                elementalWorldNormal = elementalCurveSplineDirection(
                  elementalWorldNormal,
                  elementalNormalWorldPosition.x
                );
              `:`
                elementalWorldNormal = normalize(vec3(
                  elementalWorldNormal.x - elementalDyDx * elementalWorldNormal.y - elementalDzDx * elementalWorldNormal.z,
                  elementalWorldNormal.y,
                  elementalWorldNormal.z
                ));
              `}
              transformedNormal = normalize(mat3(viewMatrix) * elementalWorldNormal);
              #ifdef USE_TANGENT
                vec3 elementalWorldTangent = normalize(elementalViewToWorld * transformedTangent);
                ${h?`
                  elementalWorldTangent = elementalCurveSplineDirection(
                    elementalWorldTangent,
                    elementalNormalWorldPosition.x
                  );
                `:l?`
                  elementalWorldTangent = elementalCurveRigidNormal(
                    elementalWorldTangent,
                    elementalNormalPivotWorldPosition
                  );
                `:`
                  elementalWorldTangent = normalize(vec3(
                    elementalWorldTangent.x - elementalDyDx * elementalWorldTangent.y - elementalDzDx * elementalWorldTangent.z,
                    elementalWorldTangent.y,
                    elementalWorldTangent.z
                  ));
                `}
                transformedTangent = normalize(mat3(viewMatrix) * elementalWorldTangent);
              #endif
            `)),d.vertexShader=d.vertexShader.replace("#include <project_vertex>",`
            vec4 elementalLocal = vec4(transformed, 1.0);
            vec4 elementalPivotLocal = vec4(0.0, 0.0, 0.0, 1.0);
            #ifdef USE_BATCHING
              elementalLocal = batchingMatrix * elementalLocal;
              elementalPivotLocal = batchingMatrix * elementalPivotLocal;
            #endif
            #ifdef USE_INSTANCING
              elementalLocal = instanceMatrix * elementalLocal;
              elementalPivotLocal = instanceMatrix * elementalPivotLocal;
            #endif
            vec4 elementalWorld = modelMatrix * elementalLocal;
            vec3 elementalPivotWorldPosition = (modelMatrix * elementalPivotLocal).xyz;
            elementalWorld.xyz = ${l?"elementalCurveRigidPosition(elementalWorld.xyz, elementalPivotWorldPosition)":h?"elementalCurveSplinePosition(elementalWorld.xyz)":o?"elementalCurveSheetPosition(elementalWorld.xyz)":"elementalCurveWorldPosition(elementalWorld.xyz)"};
            vec4 mvPosition = viewMatrix * elementalWorld;
            gl_Position = projectionMatrix * mvPosition;
          `),d.vertexShader.includes("#include <worldpos_vertex>")&&(d.vertexShader=d.vertexShader.replace("#include <worldpos_vertex>",`
              #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined( USE_SHADOWMAP ) || defined( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
                vec4 worldPosition = elementalWorld;
              #endif
            `)),this.userData.elementalCurvedPathCompileRevision="three-r185.1-project-worldpos-v7",delete this.userData.elementalCurvedPathCompileError},i.customProgramCacheKey=function(){return`${typeof m=="function"?m.call(this):""}|elemental-curved-world-r185-v7-${a}-frenet-frame`},i.needsUpdate=!0}}installObjectMaterials(e,r={}){const t=Array.isArray(e)?e:[e],a=[],u=new Set,s=i=>{!i||u.has(i)||(u.add(i),a.push(i))};for(const i of t)i&&(i.material&&(Array.isArray(i.material)?i.material.forEach(s):s(i.material)),typeof i.traverse=="function"&&i.traverse(n=>{n?.material&&(Array.isArray(n.material)?n.material.forEach(s):s(n.material))}));return this.installMaterialBend(a,r),a.length}_getCurvedDepthMaterial(e,r={}){const t=e||null,a=typeof r=="string"?r:r?.mode,u=a==="rigid"?"rigid":a==="spline"?"spline":a==="sheet"?"sheet":"smooth",s=Number(typeof r=="object"?r.baseY:0)||0,i=Number(typeof r=="object"?r.centerZ:0)||0,n=`${u}|${s}|${i}`;if(t&&this._depthMaterialCache.has(t)){const o=this._depthMaterialCache.get(t);if(o?.has(n))return o.get(n)}const l=window.THREE;if(!l?.MeshDepthMaterial)return null;const h=new l.MeshDepthMaterial({depthPacking:l.RGBADepthPacking,side:t?.shadowSide||t?.side||l.FrontSide,alphaTest:Number(t?.alphaTest)||0});if(t?.map&&h.alphaTest>0&&(h.map=t.map,h.alphaMap=t.alphaMap||null),this.installMaterialBend([h],typeof r=="object"?{...r,mode:u}:{mode:u}),this.installedShadowMaterialCount+=1,t){const o=this._depthMaterialCache.get(t)||new Map;o.set(n,h),this._depthMaterialCache.set(t,o)}return h}_getCurvedDistanceMaterial(e,r={}){const t=e||null,a=typeof r=="string"?r:r?.mode,u=a==="rigid"?"rigid":a==="spline"?"spline":a==="sheet"?"sheet":"smooth",s=Number(typeof r=="object"?r.baseY:0)||0,i=Number(typeof r=="object"?r.centerZ:0)||0,n=`${u}|${s}|${i}`;if(t&&this._distanceMaterialCache.has(t)){const o=this._distanceMaterialCache.get(t);if(o?.has(n))return o.get(n)}const l=window.THREE;if(!l?.MeshDistanceMaterial)return null;const h=new l.MeshDistanceMaterial({side:t?.shadowSide||t?.side||l.FrontSide,alphaTest:Number(t?.alphaTest)||0});if(t?.map&&h.alphaTest>0&&(h.map=t.map,h.alphaMap=t.alphaMap||null),this.installMaterialBend([h],typeof r=="object"?{...r,mode:u}:{mode:u}),this.installedShadowMaterialCount+=1,t){const o=this._distanceMaterialCache.get(t)||new Map;o.set(n,h),this._distanceMaterialCache.set(t,o)}return h}installObjectShadows(e,r={}){const t=Array.isArray(e)?e:[e];let a=0;for(const u of t)u?.traverse&&u.traverse(s=>{if(!s?.isMesh||!s.castShadow)return;const i=Array.isArray(s.material)?s.material[0]:s.material,n=this._getCurvedDepthMaterial(i,r);if(!n)return;s.customDepthMaterial=n;const l=this._getCurvedDistanceMaterial(i,r);l&&(s.customDistanceMaterial=l),a+=1});return a}resolveObstacleCurveMode(e,r="rigid"){return W.has(String(e||""))?"smooth":r}installGpuCurvedObject(e,r=!0,t={mode:"rigid"}){return e&&(this.prepareObjectVisibility(e),this.installObjectMaterials(e,t),r&&this.installObjectShadows(e,t),e.userData=e.userData||{},e.userData.elementalGpuCurved=!0,e.userData.elementalCurveMode=typeof t=="string"?t:t?.mode||"rigid",e)}prepareObjectVisibility(e){return!e||this._visibilityPrepared.has(e)||(e.frustumCulled=!1,e.traverse?.(r=>{(r?.isMesh||r?.isPoints||r?.isLine||r?.isInstancedMesh)&&(r.frustumCulled=!1)}),e.userData=e.userData||{},e.userData.elementalCurveCullingStable=!0,this._visibilityPrepared.add(e)),e}curveAt(e){const r=Number(e)||0;if(!this.enabled||r<=this.nearStraight)return{offset:0,drop:0,yaw:0,pitch:0,derivative:0,normalLength:1};const t=Math.min(this.maxCurveDistance,Math.max(0,r-this.nearStraight)),a=this.horizontalStrength*this.strength,u=this.direction*a*t*t,s=-(t*t)/(2*this.sphereRadius)*this.strength,i=this.direction*2*a*t,n=-(t/this.sphereRadius)*this.strength,l=Math.hypot(1,i)||1,h=Math.atan(i),o=Math.atan(n);return{offset:u,drop:s,yaw:h,pitch:o,derivative:i,normalLength:l}}frameAt(e){const r=this.curveAt(e),t=Math.tan(r.pitch),a=r.derivative,u=Math.hypot(1,t,a)||1,s=Math.hypot(1,a)||1,i={x:1/u,y:t/u,z:a/u},n={x:-a/s,y:0,z:1/s},l={x:-n.z*i.y,y:n.z*i.x-n.x*i.z,z:n.x*i.y},h=Math.hypot(l.x,l.y,l.z)||1;return l.x/=h,l.y/=h,l.z/=h,{curve:r,tangent:i,up:l,side:n}}splinePointAt(e,r=0,t=0,a=0,u=0){const s=Number(e)||0,i=this.frameAt(s),n=(Number(r)||0)-(Number(u)||0),l=(Number(t)||0)-(Number(a)||0),h=Number(u)||0;return{forward:s+i.side.x*h+i.side.x*n+i.up.x*l,vertical:(Number(a)||0)+i.curve.drop+i.side.y*h+i.side.y*n+i.up.y*l,lateral:i.curve.offset+i.side.z*h+i.side.z*n+i.up.z*l,yaw:i.curve.yaw,pitch:i.curve.pitch,tangent:i.tangent,up:i.up,side:i.side}}pointAt(e,r=0){const t=this.splinePointAt(e,r,0,0,0);return{forward:t.forward,lateral:t.lateral,vertical:t.vertical,yaw:t.yaw,pitch:t.pitch}}splinePointAtInto(e,r=0,t=0,a=0,u=0,s=this._splineScratch){const i=Number(e)||0,n=this.enabled&&i>this.nearStraight,l=n?Math.min(this.maxCurveDistance,Math.max(0,i-this.nearStraight)):0,h=n?this.strength:0,o=this.horizontalStrength*h,c=n?this.direction*o*l*l:0,f=n?-(l*l)/(2*this.sphereRadius)*h:0,v=n?this.direction*2*o*l:0,m=n?-(l/this.sphereRadius)*h:0,y=Math.atan(v),d=Math.atan(m),g=Math.tan(d),S=v,w=Math.hypot(1,g,S)||1,T=Math.hypot(1,S)||1,z=1/w,D=g/w,E=S/w,p=-S/T,x=1/T;let C=-x*D,M=x*z-p*E,b=p*D;const P=Math.hypot(C,M,b)||1;C/=P,M/=P,b/=P;const _=(Number(r)||0)-(Number(u)||0),N=(Number(t)||0)-(Number(a)||0),A=Number(u)||0;return s.forward=i+p*A+p*_+C*N,s.vertical=(Number(a)||0)+f+M*N,s.lateral=c+x*A+x*_+b*N,s.yaw=y,s.pitch=d,s.tangent.x=z,s.tangent.y=D,s.tangent.z=E,s.up.x=C,s.up.y=M,s.up.z=b,s.side.x=p,s.side.y=0,s.side.z=x,this._scratchEvaluations+=1,s}pointAtInto(e,r=0,t=this._splineScratch){return this.splinePointAtInto(e,r,0,0,0,t)}finalizeProceduralGeometry(e,r={}){if(!e?.attributes?.position)return e;if(e.computeVertexNormals?.(),typeof e.computeTangents=="function"&&e.index&&e.attributes.normal&&e.attributes.uv)try{e.computeTangents()}catch{}return e.computeBoundingBox?.(),e.computeBoundingSphere?.(),e.userData=e.userData||{},e.userData.elementalNormalsReady=!!e.attributes.normal,e.userData.elementalTangentsReady=!!e.attributes.tangent,e.userData.elementalBoundsReady=!!e.boundingBox&&!!e.boundingSphere,e.userData.elementalCurveSegmentLength=Number(r.segmentLength)||0,e}stabilizeObjectBounds(e,r={}){if(!e?.traverse)return null;const t=window.THREE;if(!t?.Box3||!t?.Sphere)return null;e.updateMatrixWorld?.(!0),e.traverse(n=>{(n?.isMesh||n?.isPoints||n?.isLine)&&(n.geometry?.computeBoundingBox?.(),n.geometry?.computeBoundingSphere?.(),n.computeBoundingBox?.(),n.computeBoundingSphere?.(),n.frustumCulled=!1)});const a=new t.Box3().setFromObject(e),u=Math.abs(this.horizontalStrength*this.maxCurveDistance*this.maxCurveDistance)+Math.max(0,Number(r.lateralPadding)||0),s=this.maxCurveDistance*this.maxCurveDistance/(2*this.sphereRadius)+Math.max(0,Number(r.verticalPadding)||0);a.min.x-=40,a.max.x+=40,a.min.y-=s,a.max.y+=Math.max(20,Number(r.verticalPadding)||0),a.min.z-=u,a.max.z+=u;const i=a.getBoundingSphere(new t.Sphere);return e.userData=e.userData||{},e.userData.elementalStableCurveBounds={min:a.min.toArray(),max:a.max.toArray(),center:i.center.toArray(),radius:i.radius,fixed:!0},e.userData.elementalStableCurveBounds}applyObjects(e,r){if(this.restoreObjects(),!this.enabled||!Array.isArray(e))return;const t=this._frameSeenObjects;t.clear();for(const a of e){if(!a||!a.position||t.has(a)||(t.add(a),this.prepareObjectVisibility(a),a.visible===!1)||a.userData?.elementalGpuCurved)continue;const u=a.position.x-r;if(u<=this.nearStraight)continue;const s=this.pointAtInto(u,a.position.z,this._splineScratch),i=Math.max(0,Number(a.userData?.elementalCurveGroundSpan)||0),n=Math.max(0,Number(a.userData?.elementalCurveGroundMaxEmbed)||0),l=i>0&&n>0?Math.min(n,i*i/(8*this.sphereRadius)*this.strength):0,h=this.activeTransforms.length;let o=this._transformPool[h];if(o||(o={object:null,x:0,y:0,z:0,rx:0,ry:0,rz:0},this._transformPool.push(o)),o.object=a,o.x=a.position.x,o.y=a.position.y,o.z=a.position.z,o.rx=a.rotation?.x||0,o.ry=a.rotation?.y||0,o.rz=a.rotation?.z||0,this.activeTransforms.push(o),a.position.x=r+s.forward,a.position.y+=s.vertical-Math.max(0,Number(a.userData?.elementalCurveGroundEmbed)||0)-l,a.position.z=s.lateral,a.rotation&&!a.userData?.elementalCurveKeepUpright){const c=this._curveQuat||(this._curveQuat=new a.quaternion.constructor),f=this._curveQuatZ||(this._curveQuatZ=new a.quaternion.constructor),v=-s.yaw*.5,m=s.pitch*.5;c.set(0,Math.sin(v),0,Math.cos(v)),f.set(0,0,Math.sin(m),Math.cos(m)),c.multiply(f),a.quaternion.premultiply(c)}this.lastOffset=s.lateral,this.lastDrop=s.vertical,this.lastYaw=s.yaw,this.lastPitch=s.pitch}this._peakFrameTransforms=Math.max(this._peakFrameTransforms,this.activeTransforms.length)}restoreObjects(){for(let e=this.activeTransforms.length-1;e>=0;e--){const r=this.activeTransforms[e];r.object?.position&&(r.object.position.x=r.x,r.object.position.y=r.y,r.object.position.z=r.z,r.object.rotation&&r.object.rotation.set(r.rx,r.ry,r.rz))}this.activeTransforms.length=0}deformRoad(e,r){const t=e?.geometry,a=t?.attributes?.position;if(!a)return;if(!t.userData.elementalStraightPositions){t.userData.elementalStraightPositions=new Float32Array(a.array),this.finalizeProceduralGeometry(t,{segmentLength:1500/96});const o=window.THREE;if(o?.Box3&&o?.Sphere&&t.boundingBox){const c=t.boundingBox.clone(),f=Math.abs(this.horizontalStrength*this.maxCurveDistance*this.maxCurveDistance)+32,v=this.maxCurveDistance*this.maxCurveDistance/(2*this.sphereRadius)+18;c.min.x-=40,c.max.x+=40,c.min.y-=f,c.max.y+=f,c.min.z-=v,c.max.z+=18,t.userData.elementalStableBoundingBox=c,t.userData.elementalStableBoundingSphere=c.getBoundingSphere(new o.Sphere)}}const u=t.userData.elementalStraightPositions,s=e.position?.x||0,i=t.attributes.normal,n=t.attributes.tangent;for(let o=0;o<a.count;o++){const c=u[o*3],f=-u[o*3+1],v=s+c,m=this.splinePointAtInto(v-r,f,0,0,0,this._splineScratch);a.array[o*3]=r+m.forward-s,a.array[o*3+1]=-m.lateral,a.array[o*3+2]=u[o*3+2]+m.vertical,i&&(i.array[o*3]=m.up.x,i.array[o*3+1]=-m.up.z,i.array[o*3+2]=m.up.y),n&&(n.array[o*4]=m.tangent.x,n.array[o*4+1]=-m.tangent.z,n.array[o*4+2]=m.tangent.y,n.array[o*4+3]=1)}a.needsUpdate=!0,i&&(i.needsUpdate=!0),n&&(n.needsUpdate=!0);const l=t.userData.elementalStableBoundingBox,h=t.userData.elementalStableBoundingSphere;l&&(t.boundingBox=l),h&&(t.boundingSphere=h),t.userData.elementalNormalsReady=!!t.attributes.normal,t.userData.elementalTangentsReady=!!t.attributes.tangent,t.userData.elementalAnalyticFramesReady=!!i,t.userData.elementalBoundsReady=!!l&&!!h}updateLaneBatch(e,r,t,a){if(!(!e||!Array.isArray(r)||!a)){a.scale.set(1,1,1);for(let u=0;u<r.length;u++){const s=r[u],i=(e.position.x||0)+s.x,n=this.pointAtInto(i-t,s.z,this._splineScratch);a.position.set(t+n.forward-(e.position.x||0),s.y+n.vertical,n.lateral),a.rotation.set(-Math.PI/2,n.yaw,n.pitch),a.updateMatrix(),e.setMatrixAt(u,a.matrix)}e.instanceMatrix.needsUpdate=!0}}updateSegmentedGroup(e,r,t){const a=e?.userData?.curvedPathInstanceSets;if(!(!Array.isArray(a)||!t))for(const u of a){const s=u?.mesh,i=u?.entries;if(!(!s||!Array.isArray(i))){for(let n=0;n<i.length;n++){const l=i[n],h=(e.position.x||0)+l.x,o=(e.position.z||0)+(l.z||0),c=this.pointAtInto(h-r,o,this._splineScratch);t.position.set(r+c.forward-(e.position.x||0),l.y+c.vertical,c.lateral-(e.position.z||0)),t.rotation.set(l.rx||0,(l.ry||0)-c.yaw,(l.rz||0)+c.pitch),t.scale.set(l.sx||1,l.sy||1,l.sz||1),t.updateMatrix(),s.setMatrixAt(n,t.matrix)}s.instanceMatrix.needsUpdate=!0}}}snapshot(){return{enabled:this.enabled,state:this.state,direction:this.targetDirection<0?"left":this.targetDirection>0?"right":"straight",directionBlend:Number(this.direction.toFixed(3)),section:this.section,stateStartScore:Math.round(this.stateStartScore),nextTransitionScore:Math.round(this.nextTransitionScore),scoreUntilTransition:Math.max(0,Math.round(this.nextTransitionScore-this.currentScore)),transitionCount:this.transitionCount,strength:Number(this.strength.toFixed(3)),nearStraight:this.nearStraight,fullCurveDistance:this.fullCurveDistance,maxCurveDistance:this.maxCurveDistance,horizontalStrength:this.horizontalStrength,sphereRadius:this.sphereRadius,originX:Number(this.shaderUniforms.originX.value.toFixed(3)),maxVisualDelta:Number(this.maxVisualDelta.toFixed(5)),lastVisualDelta:Number(this.lastVisualDelta.toFixed(5)),installedMaterials:this.installedMaterialCount,installedShadowMaterials:this.installedShadowMaterialCount,installedMaterialModes:{...this.installedMaterialModes},horizonOffset:Number(Math.abs(this.curveAt(this.fullCurveDistance).offset).toFixed(2)),horizonDrop:Number(Math.abs(this.curveAt(this.fullCurveDistance).drop).toFixed(2)),horizonYaw:Number(Math.abs(this.curveAt(this.fullCurveDistance).yaw).toFixed(4)),renderedObjects:this.activeTransforms.length,allocationReuse:{transformPoolCapacity:this._transformPool.length,peakFrameTransforms:this._peakFrameTransforms,scratchEvaluations:this._scratchEvaluations,reusableSeenSet:!0,reusableSplineFrame:!0},lastOffset:Number(this.lastOffset.toFixed(2)),lastDrop:Number(this.lastDrop.toFixed(2)),lastYaw:Number(this.lastYaw.toFixed(4)),lastPitch:Number(this.lastPitch.toFixed(4))}}}Object.defineProperty(window,"ElementalCurvedPathSystem",{value:new L,configurable:!1,enumerable:!1,writable:!1})})();
