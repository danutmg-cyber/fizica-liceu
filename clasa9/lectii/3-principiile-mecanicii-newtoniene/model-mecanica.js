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
 const linear=['21','22','23','24','25','26','27','33b','33c'].includes(l);
 const spring=['28','29','30'].includes(l);
 const config={
 21:['Mișcare fără rezultantă','Viteza (m/s)',1,8,4,'Masa (kg)',1,8,2,'Schimbă masa. Se modifică viteza în lipsa unei rezultante?'],
 22:['Cum depinde accelerația de masă?','Rezultanta (N)',1,8,4,'Masa (kg)',1,8,2,'Dublează masa la aceeași forță. Compară pozițiile după 2 s.'],
 23:['Interacțiunea a două corpuri','Forța de respingere (N)',1,8,4,'Masa corpului B (kg)',1,8,4,'A are 2 kg. Forțele sunt egale în modul. Când sunt egale și modulele accelerațiilor?'],
 24:['Două repere','Viteza trenului (m/s)',2,6,4,'Viteza elevului față de tren (m/s)',-2,2,1,'Marcajul albastru se deplasează cu trenul. Punctul verde reprezintă elevul.'],
 25:['Când începe alunecarea?','Tracțiunea (N)',0,10,5,'Masa (kg)',1,4,2,'μ static = 0,4 și μ la alunecare = 0,2. Corpul pornește din repaus.'],
 26:['Alunecare pe orizontală','Tracțiunea (N)',6,10,8,'Masa (kg)',1,3,2,'Corpul are inițial 1 m/s. Coeficientul de frecare este 0,2.'],
 27:['Calibrează tracțiunea','Tracțiunea (N)',4,8,5,'Normala (N)',10,20,20,'Viteza inițială este 1 m/s. Reglează forța astfel încât viteza să fie constantă. Estimează μ.'],
 28:['Întinderea unui resort','Forța finală (N)',1,8,4,'Constanta (N/m)',50,200,100,'Compară alungirile la aceeași forță pentru două resorturi diferite.'],
 29:['Întinderea unui fir','Tensiunea finală (N)',1,8,4,'Secțiunea (mm²)',1,5,2,'Fir de 1 m cu modulul lui Young de 1 GPa. Deformarea este mărită în desen.'],
 30:['Citirea alungirii','Masa finală (g)',100,800,400,'Constanta (N/m)',50,200,100,'Încarcă lent resortul. La echilibru, forța elastică are modulul greutății.'],
 31:['Rezultanta pe cerc','Viteza (m/s)',1,8,4,'Raza (m)',1,5,2,'Masa este 1 kg. Săgeata roșie indică sensul rezultantei. Dublează viteza.'],
 32:['Atracția dintre două mase','Distanța finală (m)',1,8,4,'A doua masă (kg)',1,8,2,'Prima masă este 1 kg. Distanța se reglează din exterior. Compară forțele la 2 m și la 4 m.'],
 33:['De la suprafață spre spațiu','Altitudinea finală în raze planetare',1,4,2,'Masa (kg)',1,8,2,'Planeta are g₀ = 10 N/kg. Urmărește greutatea în timpul ridicării controlate.']
 };
 const [title,label,min,max,start,label2,min2,max2,start2,tip]=config[l]||config[22];
 const range=(name,lo,hi,val,step=1)=>`<label>${name} <b></b><input type="range" min="${lo}" max="${hi}" step="${step}" value="${val}"></label>`;
 sim.innerHTML=`<h2>${title}</h2><p>${tip}</p><svg viewBox="0 0 560 186" role="img" aria-label="${title}"></svg><div class="kin-data"></div>${range(linear||l==='31'?'Timp (s)':'Progres (%)',0,linear||l==='31'?2:100,linear||l==='31'?1:50,linear||l==='31'?.02:1)}${range(label,min,max,start,l==='30'?100:1)}${range(label2,min2,max2,start2,spring&&l!=='29'?10:1)}<button>Pornește</button> <button>De la început</button>`;
 const svg=sim.querySelector('svg'),sliders=[...sim.querySelectorAll('input')],clock=sliders[0];
 const fmt=x=>Number(x.toFixed(3)).toLocaleString('ro');
 const dot=(x,y,r=12,color='#087965')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(x,y,X,Y,color='#53768c')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="3"/>`;
 const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#143853" font-size="16">${s}</text>`;
 const arrow=(x,y,angle,len)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0H${len}m-7 -5l7 5 -7 5" fill="none" stroke="#b63449" stroke-width="3"/></g>`;
 function draw(){
 const [t,f,m]=sliders.map(el=>{el.previousElementSibling.textContent=fmt(+el.value);return +el.value});
 let g='',info='';
 if(linear){
 let mass=l==='27'?m/10:m;
 const friction=l==='25'&&f<=4*m?f:['25','26','27'].includes(l)?2*mass:0;
 const a=['21','24'].includes(l)?0:(f-friction)/mass;
 const v=l==='21'?f:l==='24'?f+m:['26','27'].includes(l)?1:0;
 const x=v*t+a*t*t/2;
 const X=45+25*x;
 g=line(30,112,530,112);
 for(let j=0;j<=18;j+=3)g+=line(45+25*j,112,45+25*j,121)+text(45+25*j,144,j+' m');
 g+=dot(X,98)+text(X,70,'B');
 info=`x = ${fmt(x)} m · v = ${fmt(v+a*t)} m/s · a = ${fmt(a)} m/s²`;
 if(l==='23'){
 const A=280-12*f*t*t/4,B=280+12*x;
 g=line(30,112,530,112)+dot(A-12,99,12,'#24629c')+dot(B+12,99)+text(A-12,60,'A')+text(B+12,60,'B')+arrow(A-12,79,180,f*6+10)+arrow(B+12,79,0,f*6+10);
 info=`Fₐ = −${f} N · Fᵦ = ${f} N · aₐ = −${fmt(f/2)} m/s² · aᵦ = ${fmt(a)} m/s²`;
 }
 if(l==='24'){g+=line(45+25*f*t,86,45+25*f*t,116,'#24629c');info+=` · x′ = ${fmt(m*t)} m`}
 if(['25','26','27'].includes(l))info+=` · g = 10 m/s² · Frecare = ${fmt(friction)} N`;
 }else if(spring){
 const F=f*t/100*(l==='30'?.01:1),dl=l==='29'?F/m:F/m*1000;
 const end=240+dl*(l==='29'?30:1.5);
 g=line(45,34,45,138)+line(240,35,240,143,'#90aaba');
 if(l==='29')g+=line(45,90,end,90);
 else for(let j=0;j<20;j++)g+=line(45+j*(end-45)/20,90+(j%2?14:-14),45+(j+1)*(end-45)/20,90+(j%2?-14:14));
 g+=dot(end,90)+arrow(end,90,0,15+F*5)+text(240,164,'Lungimea inițială');
 info=`F = ${fmt(F)} N · Δl = ${fmt(dl)} mm`+(l==='29'?` · σ = ${fmt(F/m)} MPa`:l==='30'?' · g = 10 m/s²':'');
 }else if(l==='31'){
 const phi=t*f/m,R=15*m,X=280+R*Math.cos(phi),Y=92-R*Math.sin(phi);
 g=`<circle cx="280" cy="92" r="${R}" stroke="#598398" fill="none" stroke-width="2"/>`+dot(280,92,3)+dot(X,Y,7)+arrow(X,Y,180-phi*180/Math.PI,R);
 info=`F centripetă = ${fmt(f*f/m)} N · ω = ${fmt(f/m)} rad/s`;
 }else{
 const h=f*t/100,r=l==='32'?1+(f-1)*t/100:1+h;
 const X=80+(l==='32'?55:78)*r;
 g=dot(80,92,l==='32'?15:78,'#256590')+dot(X,92,9)+arrow(X,92,180,12+20/r**2);
 if(l==='32')g+=arrow(80,92,0,12+20/r**2);
 info=l==='32'?`r = ${fmt(r)} m · F ≈ ${fmt(66.7*m/r**2)} pN`:`h = ${fmt(h)} R · g = ${fmt(10/r**2)} N/kg · G = ${fmt(10*m/r**2)} N`;
 }
 svg.innerHTML=g;sim.querySelector('.kin-data').textContent=info;
 }
 sliders.forEach(el=>el.oninput=draw);
 sim.querySelector('button').onclick=e=>{
 if(timer)return stop();
 if(+clock.value>=+clock.max)clock.value=0;
 e.target.textContent='Pauză';
 timer=setInterval(()=>{clock.value=+clock.value+Number(clock.step);draw();if(+clock.value>=+clock.max)stop()},40);
 };
 sim.querySelectorAll('button')[1].onclick=()=>{stop();clock.value=0;draw()};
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
