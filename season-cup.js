(function(f){"use strict";const y="elemental-season-cup-v1",h={obby:["Party Run","Party Run","coins","altın"],troll:["Troll Obby","Troll Obby","coins","altın"],rise:["Elemental Rise","Elemental Rise","m","m"],runner2d:["2D Run","2D Koşu","pts","puan"],level:["Levels","Seviyeler","pts","puan"],endless:["Endless Run","Sonsuz Koşu","pts","puan"],surf:["Surf & BHOP","Surf & BHOP","coins","altın"]},b=Object.keys(h),v=o=>Number.isSafeInteger(o)&&o>=0&&o<Number.MAX_SAFE_INTEGER;let S,c=!1;function $(){const o=new Date().toISOString().slice(0,7);let e=S;if(!c){let t;try{t=f.localStorage.getItem(y)}catch{c=!0}if(!c)try{e=JSON.parse(t)}catch{e=null}}const r={month:o,boards:{}};if(e?.month===o){for(const t of b){const n=e.boards?.[t];!Array.isArray(n?.top)||!n.top.length||n.top.length>5||!n.top.every(v)||!v(n.runs)||n.runs<n.top.length||!v(n.improvements)||n.improvements>=n.runs||(r.boards[t]={top:n.top.slice().sort((a,d)=>d-a),runs:n.runs,improvements:n.improvements})}b.includes(e.last)&&r.boards[e.last]&&(r.last=e.last)}return r}function E(o,e){if(!b.includes(o)||!Number.isFinite(e)||e<0||(e=Math.floor(e),!v(e)))return null;const r=$(),t=r.boards[o]||={top:[],runs:0,improvements:0},n=t.runs>0&&e>t.top[0];n&&t.improvements++,t.runs++,t.top.push(e),t.top.sort((d,m)=>m-d);const a=t.top.indexOf(e)+1;if(t.top.length>5&&t.top.pop(),r.last=o,S=r,!c)try{f.localStorage.setItem(y,JSON.stringify(r))}catch{c=!0}return{best:t.top[0],target:t.top[0]+1,rank:a<=5?a:null,improved:n}}function N(o,e){if(!o)return;const r=/^tr(?:-|$)/i.test(e),t=(s,i)=>r?i:s,n=$(),a=Object.values(n.boards),d=new Date(n.month+"-01T00:00:00Z"),m=t("en","tr"),T=d.toLocaleDateString(m,{month:"long",year:"numeric",timeZone:"UTC"}),k=new Intl.NumberFormat(m),R=[[t("Finish 5 runs","5 tur bitir"),a.reduce((s,i)=>s+i.runs,0),5],[t("Play 3 modes","3 mod oyna"),a.length,3],[t("Beat your best twice","2 kez rekorunu geç"),a.reduce((s,i)=>s+i.improvements,0),2]],u=o.ownerDocument.createElement("section");u.lang=m,u.className="season-cup";const j=s=>h[s][r?1:0],z=c?t("This session only","Yalnızca bu oturum"):t("On this device","Bu cihazda");u.innerHTML=`
      <div class="cup-header"><strong>${t("Season Cup","Sezon Kupası")}</strong>
        <div>${T} (UTC) / ${z}</div>
      </div>
      <div class="cup-goals">${R.map(([s,i,l])=>`
        <div>
          <span>${s}</span><b class="${i>=l?"cup-complete":""}">${Math.min(i,l)}/${l}</b>
        </div>`).join("")}
      </div>
      <label>
        <strong>${t("My top 5","En iyi 5 turum")}</strong>
        <select>
          ${b.map(s=>`<option value="${s}">${j(s)}</option>`).join("")}
        </select>
      </label>
      <div aria-live="polite"></div>`;const g=u.querySelector("select");g.value=n.last||"obby";const C=u.lastElementChild;function O(){const s=g.value,i=n.boards[s]?.top||[],l=h[s][r?3:2],w=p=>k.format(p)+" "+(p===1&&l==="coins"?"coin":p===1&&l==="pts"?"pt":l);C.innerHTML=i.length?`
        <div class="cup-target">${t("Next target","Sonraki hedef")} <b>${w(i[0]+1)}</b></div>
        ${i.map(p=>`<div class="cup-score">
          <span>#${i.indexOf(p)+1}</span> <b>${w(p)}</b>
        </div>`).join("")}`:t("Finish a run to set your first score.","İlk skorun için bir tur bitir.")}g.addEventListener("change",O),O(),o.replaceChildren(u)}f.SeasonCup=Object.freeze({record:E,render:N})})(window);
