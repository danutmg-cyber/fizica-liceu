'use strict';
(()=>{
 const main=document.querySelector('main'),pages=[...main.querySelectorAll(':scope>.lesson-page,:scope>article')];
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
 if(pages[0].matches('article')){
  const nav=document.createElement('div');
  nav.className='problem-nav';
  nav.innerHTML='<button>‹ Anterior</button><button>Următor ›</button>';
  pages.at(-1).after(nav);
  const [prev,next]=nav.querySelectorAll('button');
  function show(){
   const i=Math.max(0,pages.findIndex(p=>p.id===location.hash.slice(1)));
   pages.forEach((p,j)=>p.hidden=j!==i);
   menu.selectedIndex=i;prev.disabled=!i;next.disabled=i===pages.length-1;
   window.scrollTo(0,0);
  }
  prev.onclick=()=>location.hash=pages[active()-1].id;
  next.onclick=()=>location.hash=pages[active()+1].id;
  window.addEventListener('hashchange',show);show();
 }
 menu.onchange=()=>location.hash=pages[menu.selectedIndex].id;
 let pause=()=>{};
 const observe=new MutationObserver(()=>{menu.selectedIndex=active();pause()});
 for(const p of pages)observe.observe(p,{attributes:true,attributeFilter:['hidden']});
 for(const p of main.querySelectorAll('.lesson-highlight>p,.problem-card>p,.problem-statement>p,.answer-card>p,.lesson-banner>p,.statement>p,.solution>p,article>p')){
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
   const parts=node.data.split(/(presiunea hidrostatică|presiunea atmosferică|presiunea|densitatea|forța arhimedică|debitul volumic|debitul masic|debitul|fluidul ideal|viteza|curgerea laminară|curgerea turbulentă|vâscozitatea|calculează|determină|compară|explică)/gi);
   if(parts.length>1)node.replaceWith(...parts.map((s,i)=>i%2?Object.assign(document.createElement('strong'),{textContent:s}):s));
  }
 }
 for(const p of main.querySelectorAll('article p,.answer-card p,.problem-solution p')){
  if(p.children.length)continue;
  const source=p.textContent;
  if(/^[A-Za-zρΔ][₀-₉ₘₐₜᵥ²³]*\s*[=≈]/.test(source))p.classList.add('calc');
  const ratio=/(ρₐy₁|y₁|D|S₁|1|mgd₂|2V|V|ρ\(v₁² − v₂²\)|\(2² − 4²\)|v₁²|v₂²|πD²|Qᵥ|ΔV)\/(y₂|S₂|100|\(F₁d₁\)|Δt|[234])(?![0-9])/g;
  if(!source.match(ratio))continue;
  const fragment=document.createDocumentFragment();let end=0;
  for(const match of source.matchAll(ratio)){
   const f=document.createElement('span');f.className='raport';f.setAttribute('role','math');
   for(const part of match.slice(1)){const cell=document.createElement('span');cell.textContent=part;f.append(cell)}
   fragment.append(source.slice(end,match.index),f);end=match.index+match[0].length;
  }
  fragment.append(source.slice(end));p.replaceChildren(fragment);
 }
 const model=document.getElementById('model');
 if(!model)return;
 const n=Number(model.dataset.n);
 const options={
  52:['Cum se schimbă presiunea cu adâncimea?','Adâncimea (m)',0,10,3,'Densitatea (kg/m³)',700,1300,1000,50,'Compară două lichide la aceeași adâncime. Presiunea atmosferică este 100 kPa.'],
  53:['Presa ideală','Cursa pistonului mic (cm)',0,20,10,'Raportul ariilor S₂ : S₁',1,5,3,1,'Forța de intrare este 40 N. Compară deplasările pistoanelor și lucrurile mecanice.'],
  54:['Cât din cub se scufundă?','Densitatea cubului (kg/m³)',200,1200,600,'Densitatea lichidului (kg/m³)',800,1200,1000,50,'Cubul are volumul de 1 L. Compară greutatea și forța arhimedică. Desenul arată poziția de echilibru sau tendința de scufundare.'],
  55:['Urmărește particulele','Viteza medie (cm/s)',1,80,10,'Diametrul (mm)',5,20,10,1,'Model ilustrativ pentru apă în conductă circulară. Vâscozitatea cinematică este 10⁻⁶ m²/s. Pragurile regimurilor sunt orientative.'],
  56:['Același debit în două secțiuni','Viteza la intrare (m/s)',1,5,2,'Aria la ieșire (cm²)',4,16,8,1,'Aria de intrare este 16 cm². Compară vitezele particulelor în curgerea staționară a unui fluid incompresibil.'],
  57:['Cronometrează umplerea','Durata (s)',0,10,4,'Debitul (mL/s)',10,100,60,5,'Date de antrenament pentru apă de densitate 1 g/mL. În laborator înregistrează propriile măsurători.'],
  58:['Viteză și presiune','Viteza la intrare (m/s)',1,4,2,'Aria la ieșire (cm²)',4,16,8,1,'Apă în conductă orizontală ideală. La intrare aria este 16 cm² și presiunea absolută 200 kPa.'],
  59:['Jetul de apă','Înălțimea apei deasupra orificiului (cm)',1,100,50,'Înălțimea orificiului față de sol (cm)',10,80,40,5,'Rezervor larg cu nivel constant și orificiu mic. Neglijăm pierderile și rezistența aerului.'],
  60:['De la coloană la forță','Adâncimea (m)',0,10,4,'Aria plăcii (cm²)',10,100,50,5,'O placă orizontală este apăsată de apă de sus și de aer la presiunea atmosferică de jos. Calculează forța netă de presiune.']
 };
 const [title,label,min,max,start,label2,min2,max2,start2,step,hint]=options[n];
 const range=(name,lo,hi,x,s)=>`<label>${name} <b></b><input type="range" min="${lo}" max="${hi}" step="${s}" value="${x}"></label>`;
 model.innerHTML=`<h3>${title}</h3><p>${hint}</p><svg role="img" aria-label="${title}" viewBox="0 0 540 225"></svg><div class="readings"></div>${range(label,min,max,start,n===54?10:n===57?.1:1)}${range(label2,min2,max2,start2,step)}<button>Pornește</button> <button>Reia</button>`;
 const [a,b]=model.querySelectorAll('input'),[play,reset]=model.querySelectorAll('button'),svg=model.querySelector('svg');
 const rect=(x,y,w,h,c='#82cce9')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const dot=(x,y,r=4,c='#10587c')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const text=(x,y,s)=>`<text x="${x}" y="${y}" font-size="16" fill="#143a56" text-anchor="middle">${s}</text>`;
 const fmt=x=>Number(x.toFixed(3)).toLocaleString('ro');
 let frame=0,t=0,last=0;
 function draw(){
  const x=+a.value,y=+b.value;
  for(const el of [a,b])el.previousElementSibling.textContent=fmt(+el.value);
  let g='',out=[];
  if(n===52||n===60){
   const p=(n===52?y:1000)*10*x/1000,Y=30+16*x;
   g=rect(95,30,345,170)+rect(95,200,345,4,'#236180')+rect(162,30,2,Y-30,'#13436a')+dot(163,Y,7)+text(165,21,'h = '+x+' m');
   if(n===60)g+=rect(280-y,Y,2*y,7,'#ad5936');
   for(let j=0;j<=10;j+=2)g+=text(60,35+16*j,j+' m');
   out=['g = 10 m/s²','Presiune hidrostatică = '+fmt(p)+' kPa',n===52?'Presiune absolută = '+fmt(100+p)+' kPa':'Forță netă = '+fmt(p*y/10)+' N'];
  }else if(n===53){
   const L=50+5*x,R=150-5*x/y,w=46*y;
   g=rect(80,L,46,195-L)+rect(103,180,254,15)+rect(350-w/2,R,w,195-R)+rect(77,L-8,52,8,'#224c65')+rect(347-w/2,R-8,w+6,8,'#224c65')+text(103,L-17,'40 N ↓')+text(350,R-17,40*y+' N ↑');
   out=['Descindere = '+x+' cm','Ridicare = '+fmt(x/y)+' cm','Lucru la fiecare piston = '+fmt(.4*x)+' J'];
  }else if(n===54){
   const f=Math.min(1,x/y),Y=x>y?116:90-74*(1-f);
   g=rect(80,90,380,123)+rect(233,Y,74,74,'#e1a354')+rect(233,Math.max(Y,90),74,74*f,'#849b94')+text(270,15,x>y?'Se scufundă':x===y?'Echilibru indiferent':'Plutește');
   out=['g = 10 m/s²','Greutate = '+fmt(.01*x)+' N','Forță arhimedică = '+fmt(.01*y*f)+' N','Volum scufundat = '+fmt(f)+' L'];
  }else if(n===57){
   const V=x*y;
   g=rect(170,20,200,180,'#d7e5ee')+rect(170,200-.18*V,200,.18*V)+text(270,219,'Vas de 1 L');
   for(let j=0;j<=1000;j+=200)g+=text(119,205-.18*j,j+' mL')+rect(170,199-.18*j,20,2,'#174768');
   out=['Volum = '+fmt(V)+' mL','Masă = '+fmt(V)+' g','Durată = '+fmt(x)+' s'];
  }else if(n===59){
   const u=Math.sqrt(.2*x),T=Math.sqrt(y/500),Y=208-1.05*y;
   g=rect(20,Y-1.05*x,125,1.05*x)+rect(20,Y,125,208-Y,'#507a8d')+rect(10,208,520,3,'#334d62');
   for(let j=0;j<35;j++){const q=(j/35+t/T)%1;g+=dot(145+105*u*T*q,Y+1.05*y*q*q,3)}
   out=['g = 10 m/s²','Viteză la ieșire = '+fmt(u)+' m/s','Bătaia jetului = '+fmt(u*T)+' m'];
  }else{
   const re=10*x*y,pipe=n===55,H=pipe?3*y:68,h=pipe?H:H*y/16;
   g=`<path d="M20 ${110-H}H200L340 ${110-h}H520v${2*h}H340L200 ${110+H}H20Z" fill="#a2dcf2"/>`;
   const length=180+70*(1+h/H)+180*h/H;
   for(let j=0;j<60;j++){
    const d=(j*length/60+t*x*(pipe?2:34))%length;
    const k=1-h/H,z=(d-180)/140;
    const X=d<180?20+d:d>length-180*h/H?520-(length-d)*H/h:200+140*(k?2*z/(1+Math.sqrt(1-2*k*z)):z);
    const height=H+(h-H)*Math.max(0,Math.min(1,(X-200)/140));
    const offset=pipe&&re>=2300?Math.sin(j*73+t*7)*(re<4000?.12:.35):0;
    g+=dot(X,110+height*((j%5-2)*.28+offset),3);
   }
   const v=16*x/y;
   out=pipe?['Re = '+re,re<2300?'Regim laminar':re<4000?'Regim de tranziție':'Regim turbulent']:['Viteză la ieșire = '+fmt(v)+' m/s','Debit = '+fmt(1.6*x)+' L/s'];
   if(n===58)out.push('Presiune la ieșire = '+fmt(200+.5*(x*x-v*v))+' kPa');
  }
  svg.innerHTML=g;model.querySelector('.readings').textContent=out.join('\n');
 }
 const continuous=[55,56,58,59].includes(n);
 pause=()=>{cancelAnimationFrame(frame);frame=0;play.textContent='Pornește'};
 function tick(now){
  t+=Math.min(.1,(now-last)/1000);last=now;
  if(!continuous)a.value=min+(max-min)*Math.min(1,t/(n===57?10:6));
  draw();
  if(!continuous&&+a.value===max)pause();else frame=requestAnimationFrame(tick);
 }
 play.onclick=()=>{
  if(frame)return pause();
  if(!continuous)t=+a.value===max?0:(+a.value-min)/(max-min)*(n===57?10:6);
  last=performance.now();play.textContent='Pauză';frame=requestAnimationFrame(tick);
 };
 reset.onclick=()=>{pause();t=0;a.value=continuous?start:min;b.value=start2;draw()};
 a.oninput=()=>{pause();draw()};b.oninput=draw;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 draw();
})();
