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
 menu.selectedIndex=active();if(!document.getElementById('problemPicker'))bar.append(menu);
 menu.onchange=()=>location.hash='pagina-'+menu.value;
 let pause=()=>{};
 const observe=new MutationObserver(()=>{menu.selectedIndex=active();pause()});
 for(const p of pages)observe.observe(p,{attributes:true,attributeFilter:['hidden']});
 for(const p of main.querySelectorAll('.lesson-highlight>p,.problem-card>p,.problem-statement>p,.answer-card>p,.lesson-banner>p')){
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
   const parts=node.data.split(/(timpul de reacție|distanța de (?:oprire|frânare|reacție)|viteza inițială|viteza|aderența|accelerația|impulsul|forța medie|energia cinetică|calculează|determină|compară|explică|frânarea|decelerația)/gi);
   if(parts.length>1)node.replaceWith(...parts.map((s,i)=>i%2?Object.assign(document.createElement('strong'),{textContent:s}):s));
  }
 }
 const el=id=>document.getElementById(id);
 if(!el('stopDiagram'))return;
 const view=document.createElement('div');
 view.innerHTML='<h3>De la observarea obstacolului până la oprire sau impact</h3><svg id="roadScene" viewBox="0 0 640 135" role="img" aria-label="Poziția automobilului față de obstacol"></svg><div id="reading"></div><input id="timeline" aria-label="Momentul simulării" type="range" min="0" max="1000" value="0"><div class="road-play"><button>Pornește</button><button>De la început</button></div><p>Model didactic cu decelerație constantă. Dimensiunile mașinii sunt simbolice. Rezultatele nu stabilesc o distanță sigură în trafic.</p>';
 el('stopDiagram').before(view);
 const [play,reset]=view.querySelectorAll('button'),slider=el('timeline');
 const fields=['stopV','stopT','stopA','stopD'].map(el);
 const fmt=x=>x.toLocaleString('ro',{maximumFractionDigits:2});
 let frame=0,duration=0;
 pause=()=>{cancelAnimationFrame(frame);frame=0;play.textContent='Pornește'};
 function draw(){
  const [speed,tr,a,D]=fields.map(x=>x.valueAsNumber);
  if(fields.some(x=>!x.validity.valid||!Number.isFinite(x.valueAsNumber))||a<=0||Math.min(speed,tr,D)<0){
   pause();play.disabled=slider.disabled=true;el('roadScene').replaceChildren();el('reading').textContent='Verifică valorile introduse.';return;
  }
  const {v,dr,tf,total,impact,event}=window.RoadMath.stop(speed,tr,a,D);
  duration=!v?0:D<=dr?D/v:tr+(impact>0?(v-impact)/a:tf);
  play.disabled=slider.disabled=!duration;
  const t=duration*slider.value/1000,b=Math.max(0,t-tr),x=Math.min(D,v*t-a*b*b/2);
  const pos=d=>85+510*d/Math.max(D,1);
  const car=pos(x),end=pos(D),split=pos(Math.min(dr,D));
  const phase=+slider.value===1000||!duration?event:t<tr?'Reacție':'Frânare';
  el('roadScene').innerHTML=`<rect x="10" y="46" width="620" height="66" rx="8" fill="#334b62"/><path d="M22 96H620" stroke="#f8fafc" stroke-width="3" stroke-dasharray="16 14"/><path d="M85 119H${Math.min(split,car)}" stroke="#cc7a13" stroke-width="7"/><path d="M${Math.min(split,car)} 119H${car}" stroke="#087e6b" stroke-width="7"/><path d="M${end} 40v72" stroke="#cc3248" stroke-width="6"/><text x="610" y="27" text-anchor="end" font-size="18" fill="#18354a">Obstacol la ${fmt(D)} m</text><g transform="translate(${car} 78)"><path d="M-70 2V-16L-56 -19L-44 -31H-25L-14 -18L0 -13V2Z" fill="#86d5fa"/><path d="M-50 -18L-41 -27H-27L-19 -18Z" fill="#1e5275"/><circle cx="-55" cy="3" r="8"/><circle cx="-14" cy="3" r="8"/></g>`;
  el('reading').textContent=[phase,'t = '+fmt(t)+' s','x = '+fmt(x)+' m','v = '+fmt(Math.max(0,v-a*b))+' m/s'].join('\n');
 }
 reset.onclick=()=>{pause();slider.value=0;draw()};
 slider.oninput=()=>{pause();draw()};
 fields.forEach(x=>x.addEventListener('input',reset.onclick));
 play.onclick=()=>{
  if(frame)return pause();
  if(+slider.value>=1000)slider.value=0;
  const start=performance.now()-slider.value*duration;
  play.textContent='Pauză';
  function tick(now){
   slider.value=Math.min(1000,(now-start)/duration);
   draw();
   if(+slider.value>=1000)pause();else frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 };
 draw();
})();
