'use strict';
(()=>{
 const main=document.querySelector('main'),pages=[...main.querySelectorAll('.lesson-page')];
 const bar=document.createElement('div');
 bar.className='road-tools no-print';
 bar.innerHTML='<a href="index.html">‹ Capitol</a><button aria-label="Micșorează textul">A−</button><button aria-label="Mărește textul">A+</button><button aria-pressed="false">Tablă</button>';
 main.prepend(bar);
 let zoom=1;
 const [minus,plus,board]=bar.querySelectorAll('button');
 function size(delta){zoom=Math.max(.85,Math.min(2,zoom+delta));document.documentElement.style.setProperty('--zoom',zoom)}
 minus.onclick=()=>size(-.1);plus.onclick=()=>size(.1);
 board.onclick=()=>board.setAttribute('aria-pressed',document.body.classList.toggle('road-board'));
 if(!pages.length)return;
 const active=()=>pages.findIndex(p=>!p.hidden);
 const menu=document.createElement('select');
 menu.setAttribute('aria-label','Alege pagina');
 pages.forEach((p,i)=>menu.add(new Option((i+1)+' · '+p.querySelector('h1,h2').textContent,i+1)));
 menu.selectedIndex=active();if(!document.querySelector('#problemPicker,#picker'))bar.append(menu);
 menu.onchange=()=>location.hash='pagina-'+menu.value;
 let pause=()=>{};
 const observe=new MutationObserver(()=>{menu.selectedIndex=active();pause()});
 for(const p of pages)observe.observe(p,{attributes:true,attributeFilter:['hidden']});
 for(const p of main.querySelectorAll('.lesson-highlight>p,.problem-card>p,.problem-statement>p,.answer-card>p,.lesson-banner>p,.statement>p,.solution>p')){
  if(p.closest('.lesson-header')||p.querySelector('input,button,select,img'))continue;
  p.classList.add('road-row');
  if(!p.children.length){
   const parts=p.textContent.split(/(?<=[.!?])\s+(?=[A-ZĂÎȘȚ])/);
   for(const text of parts.slice(0,-1)){const q=p.cloneNode(false);q.removeAttribute('id');q.textContent=text;p.before(q)}
   p.textContent=parts.at(-1);
  }
 }
 for(const p of main.querySelectorAll('.road-row')){
  for(const node of [...p.childNodes])if(node.nodeType===3){
   const parts=node.data.split(/(momentul cinetic|orbita|perioada|semiaxa mare|viteza orbitală|viteza de eliberare|energia cinetică|energia potențială|prima viteză cosmică|excentricitatea|calculează|determină|compară|explică)/gi);
   if(parts.length>1)node.replaceWith(...parts.map((s,i)=>i%2?Object.assign(document.createElement('strong'),{textContent:s}):s));
  }
 }
 const el=id=>document.getElementById(id);
 if(el('orbitPause'))pause=()=>el('orbitPause').click();
 const panel=el('satDiagram');
 if(!panel)return;
 const controls=document.createElement('div');
 controls.innerHTML='<p>Viteza este tangentă la orbită (albastru). Forța gravitațională este orientată spre centru (roșu). Lungimile săgeților sunt ilustrative.</p><div class="road-play no-print"><button>Pornește</button><button>De la început</button><label>Accelerarea timpului <select><option value="60">60×</option><option value="600" selected>600×</option><option value="6000">6 000×</option></select></label></div><input class="no-print" type="range" min="0" max="1000" value="0" aria-label="Poziția pe orbită"><div id="reading"></div>';
 panel.after(controls);
 const [play,reset]=controls.querySelectorAll('button'),slider=controls.querySelector('input'),speed=controls.querySelector('select');
 let frame=0,last,phase=0,orbit;
 pause=()=>{cancelAnimationFrame(frame);frame=0;play.textContent='Pornește'};
 function draw(){
  if(!orbit||!panel.firstElementChild)return;
  el('satellite').setAttribute('transform','translate(260 180) rotate('+(-360*phase)+')');
  slider.value=1000*phase;
  el('reading').textContent='Timp simulat = '+(phase*orbit.T/60).toLocaleString('ro',{maximumFractionDigits:2})+' min\nUnghi parcurs = '+(phase*360).toLocaleString('ro',{maximumFractionDigits:1})+'°';
 }
 panel.addEventListener('orbita',e=>{
  pause();orbit=e.detail;phase=0;
  const radius=128*Number(el('satR').value)*1000/orbit.r;
  panel.innerHTML=`<svg viewBox="0 0 520 360" role="img" aria-label="Satelit pe orbită circulară"><defs><radialGradient id="planet" cx=".28" cy=".24" r=".8"><stop stop-color="#75dde1"/><stop offset="1" stop-color="#14588f"/></radialGradient></defs><rect width="520" height="360" rx="18" fill="#102442"/><circle cx="260" cy="180" r="${radius}" fill="url(#planet)"/><circle cx="260" cy="180" r="128" fill="none" stroke="#aad8ee" stroke-dasharray="6 4" stroke-width="2"/><g id="satellite"><path d="M128 0H63l10 -6m-10 6 10 6" fill="none" stroke="#ff896e" stroke-width="4"/><path d="M128 0V-70l-6 10m6 -10 6 10" fill="none" stroke="#70ceff" stroke-width="4"/><rect x="108" y="-5" width="40" height="10" fill="#517cd5" stroke="white"/><rect x="122" y="-9" width="12" height="18" rx="3" fill="#ffdb78"/></g></svg>`;
  play.disabled=slider.disabled=false;draw();
 });
 function tick(now){
  phase=(phase+(now-last)*Number(speed.value)/(1000*orbit.T))%1;
  last=now;draw();frame=requestAnimationFrame(tick);
 }
 play.onclick=()=>{if(frame)return pause();last=performance.now();play.textContent='Pauză';frame=requestAnimationFrame(tick)};
 slider.oninput=()=>{pause();phase=slider.value/1000;draw()};
 reset.onclick=()=>{pause();phase=0;draw()};
 new MutationObserver(()=>{if(!panel.firstElementChild){pause();play.disabled=slider.disabled=true;el('reading').textContent=''}}).observe(panel,{childList:true});
 window.addEventListener('beforeprint',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 el('satCalculate').click();
})();
