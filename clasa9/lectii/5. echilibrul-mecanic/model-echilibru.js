'use strict';
(()=>{
const main=document.querySelector('main'),l=document.body.dataset.cine;
const practice=document.querySelector('#exerseaza'),sim=document.querySelector('#observa');
if(practice)window.antrenament(practice,l,1);
let timer;
function stop(){
 clearInterval(timer);timer=null;
 if(sim)sim.querySelector('button').textContent='Pornește';
}
if(sim){
 const range=(name,lo,hi,val,step=1)=>`<label>${name} <b></b><input type="range" min="${lo}" max="${hi}" step="${step}" value="${val}"></label>`;
 const [title,tip,controls]={
 46:['Brațul este perpendicular pe suportul forței','Rotește forța roșie în jurul capătului A. Segmentul verde este brațul. La ce unghi obții momentul maxim?',
 range('Unghiul α (°)',0,180,60)+range('Forța (N)',5,40,20)+range('Lungimea OA (cm)',10,50,30)],
 47:['Unde așezi a doua sarcină?','Bara are greutate neglijabilă. În stânga apasă 20 N la 30 cm de O. Deplasează sarcina din dreapta până când momentele se compensează. Desenul arată situația înainte de eliberare.',
 range('Brațul din dreapta (cm)',0,60,25)+range('Forța din dreapta (N)',10,40,30)],
 48:['Ce se întâmplă după o mică abatere?','O este axa fixă, iar C este centrul de greutate. Alege poziția lui C, apoi pornește mișcarea din repaus. Modelul include o amortizare slabă.',
 range('Timp (s)',0,10,0,.05)+'<label>Poziția inițială de echilibru <select><option value="1">C sub O</option><option value="-1">C deasupra lui O</option><option value="0">C coincide cu O</option></select></label>'+range('Abaterea inițială (°)',-25,25,10)]
 }[l];
 sim.innerHTML=`<h2>${title}</h2><p>${tip}</p><svg viewBox="0 0 520 304" role="img" aria-label="${title}"></svg><div class="kin-data"></div>${controls}<button>Pornește</button> <button>De la început</button>`;
 const svg=sim.querySelector('svg'),sliders=[...sim.querySelectorAll('input')],clock=sliders[0];
 const fmt=x=>Number(x.toFixed(3)).toLocaleString('ro');
 const dot=(x,y,r=12,color='#087965')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(x,y,X,Y,color='#53768c')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="3"/>`;
 const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#143853" font-size="16">${s}</text>`;
 const arrow=(x,y,angle,len)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0H${len}m-7 -5l7 5 -7 5" fill="none" stroke="#b63449" stroke-width="3"/></g>`;
 const angle=Math.PI/180;
 const select=sim.querySelector('select');
 function draw(){
  const [a,f,r]=sliders.map(el=>{el.previousElementSibling.textContent=fmt(+el.value);return +el.value});
  let g='',info=[];
  if(l==='46'){
   const c=Math.cos(a*angle),s=Math.sin(a*angle),X=120+4*r,Y=162;
   const H=X-4*r*c*c,K=Y+4*r*s*c;
   g=`<path d="M${X-520*c} ${Y+520*s}l${1040*c} ${-1040*s}" stroke="#849bb0" stroke-dasharray="6 5" stroke-width="2"/>`;
   g+=line(120,Y,X,Y)+line(120,Y,H,K,'#00876b')+dot(120,Y,6)+dot(X,Y,5)+arrow(X,Y,-a,2.5*f)+text(102,151,'O')+text(X,187,'A');
   if(s>.001){
    const norm=Math.min(10,r*s);
    g+=line(H-s*norm,K-c*norm,H+(c-s)*norm,K-(s+c)*norm)+line(H+(c-s)*norm,K-(s+c)*norm,H+c*norm,K-s*norm);
   }
   info=[`b = ${fmt(r*s)} cm`,`M = ${fmt(f*r*s/100)} N·m`];
  }else if(l==='47'){
   const right=260+3.6*a,net=6-f*a/100;
   g=line(42,160,478,160)+`<path d="M260 160l-22 34h44Z" fill="#527891"/>`+arrow(152,100,90,60)+arrow(right,160-3*f,90,3*f);
   g+=text(152,82,'20 N')+text(right,145-3*f,f+' N')+text(260,216,'O')+text(145,188,'30 cm');
   g+=text(260,260,net===0?'Echilibru':net>0?'Tinde să coboare stânga':'Tinde să coboare dreapta');
   info=['M stânga = +6 N·m',`M dreapta = ${fmt(-f*a/100)} N·m`,`ΣM = ${fmt(net)} N·m`];
   if(net===0)info.push(`Reacțiunea în O = ${20+f} N`);
  }else{
   const pos=+select.value;
   let q=f*angle,w=0;
   // Pendul fizic amortizat, unghi măsurat față de poziția aleasă.
   for(let j=0;j<Math.round(a*200);j++){
    w+=(-pos*16*Math.sin(q)-.85*w)/200;
    q+=w/200;
   }
   const dx=Math.sin(q),dy=Math.cos(q),X=260+pos*76*dx,Y=150+pos*76*dy;
   g='<path d="M260 12V292" stroke="#7993a5" stroke-width="2" stroke-dasharray="6 5"/>';
   g+=line(260-98*dx,150-98*dy,260+98*dx,150+98*dy)+dot(260,150,13,'#175079')+dot(X,Y,8);
   g+=arrow(X,Y,90,43)+text(X+20,Y+42,'G');
   g+=pos?text(238,155,'O')+text(X+19,Y,'C'):text(213,155,'O = C');
   info=[pos===1?'Echilibru stabil':pos===-1?'Echilibru instabil':'Echilibru indiferent',`Unghi față de poziția aleasă = ${fmt(q/angle)}°`];
  }
  svg.innerHTML=g;sim.querySelector('.kin-data').textContent=info.join('\n');
 }
 function reset(){stop();clock.value=0;draw()}
 if(select)select.onchange=reset;
 sliders.forEach(el=>el.oninput=()=>{stop();if(select&&el!==clock)clock.value=0;draw()});
 sim.querySelector('button').onclick=e=>{
  if(timer)return stop();
  if(+clock.value>=+clock.max)clock.value=0;
  e.target.textContent='Pauză';
  timer=setInterval(()=>{clock.value=+clock.value+Number(clock.step);draw();if(+clock.value>=+clock.max)stop()},l==='46'?30:50);
 };
 sim.querySelectorAll('button')[1].onclick=reset;
 draw();
}
const pages=[...main.querySelectorAll(':scope>section,:scope>article')];
const bar=document.createElement('div');
bar.className='kin-bar no-print';
bar.innerHTML='<a href="index.html">‹ Capitol</a><button aria-label="Micșorează textul">A−</button><button aria-label="Mărește textul">A+</button><button aria-pressed="false">Tablă</button>';
main.prepend(bar);
if(!pages.length)return;
const menu=document.createElement('select');
menu.setAttribute('aria-label','Pagina lecției');
pages.forEach((p,i)=>menu.add(new Option((i+1)+' / '+pages.length+' · '+(p.querySelector('h2,h3')?.textContent||p.id).replace(/^\d+\.\s*/,''),p.id)));
bar.append(menu);
const nav=document.createElement('div');
nav.className='kin-bar no-print';
nav.innerHTML='<button>‹ Înapoi</button><span></span><button>Înainte ›</button>';
pages.at(-1).after(nav);
const [prev,next]=nav.querySelectorAll('button');
function open(scroll){
 const target=document.getElementById(location.hash.slice(1));
 const i=Math.max(0,pages.findIndex(p=>p.contains(target)));
 stop();
 pages.forEach((p,j)=>p.classList.toggle('kin-off',i!==j));
 menu.selectedIndex=i;
 prev.disabled=!i;next.disabled=i===pages.length-1;
 nav.querySelector('span').textContent=(i+1)+' / '+pages.length;
 window.dispatchEvent(new Event('resize'));
 if(scroll)bar.scrollIntoView({behavior:'instant'});
}
menu.onchange=()=>location.hash=menu.value;
prev.onclick=()=>location.hash=pages[menu.selectedIndex-1].id;
next.onclick=()=>location.hash=pages[menu.selectedIndex+1].id;
window.addEventListener('hashchange',()=>open(true));
document.body.classList.add('kin-ready');
open(!!location.hash);
})();
