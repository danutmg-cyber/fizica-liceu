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
 const config={
 34:['Cum schimbă unghiul lucrul mecanic?','Forța (N)',1,10,6,'Unghiul (°)',0,180,60,'Corpul se deplasează 5 m spre dreapta. Urmărește doar lucrul forței roșii. Compară 0°, 90° și 180°.'],
 35:['Urcare uniformă pe rampă','Masa (kg)',1,8,3,'Frecarea (N)',0,8,4,'Rampa are 5 m lungime și 2 m înălțime. Compară lucrul tracțiunii cu lucrul forțelor rezistente.'],
 36:['Aceeași sarcină, durate diferite','Greutatea (N)',10,80,40,'Durata ridicării (s)',2,10,4,'Ridică uniform corpul cu 3 m. Ce se întâmplă cu puterea la înjumătățirea duratei?'],
 37:['Randamentul rampei','Masa (kg)',1,8,3,'Frecarea (N)',0,8,4,'Ridică uniform corpul cu 2 m pe un plan de 5 m. Ce valoare obții dacă elimini frecarea?'],
 38:['Energia la accelerare','Masa (kg)',1,8,2,'Viteza finală (m/s)',1,8,4,'Corpul accelerează uniform din repaus timp de 2 s. Dublează viteza finală și compară energiile.'],
 39:['Lucrul rezultantei și energia','Masa (kg)',1,5,2,'Rezultanta (N)',1,8,4,'Corpul pornește din repaus. Compară lucrul forței cu energia cinetică la fiecare moment.'],
 40:['Ridicarea unui corp','Masa (kg)',1,8,2,'Înălțimea finală (m)',1,6,4,'Nivelul de referință este podeaua. Dublează masa la aceeași înălțime.'],
 41:['Energia unui resort','Constanta (N/m)',100,500,200,'Deformarea finală (cm)',-20,20,10,'Compară întinderea și comprimarea cu același număr de centimetri.'],
 42:['Energie în cădere liberă','Masa (kg)',1,8,2,'Înălțimea inițială (m)',1,6,5,'Corpul cade din repaus fără rezistența aerului. Bara verde arată energia potențială, cea albastră energia cinetică.'],
 43:['Impulsul unei forțe constante','Masa (kg)',1,6,2,'Rezultanta pe axă (N)',-6,6,-3,'Viteza inițială este +3 m/s. Poți opri corpul în 2 s?'],
 44:['Impulsurile pe aceeași axă','Masa corpului B (kg)',1,6,3,'Viteza lui B (m/s)',-4,4,-2,'Corpul A are 2 kg și +3 m/s. Reglează impulsul total la zero. Corpurile se mișcă pe piste paralele.'],
 45:['Ciocnire cu cuplare','Masa corpului B (kg)',1,6,2,'Viteza inițială a lui A (m/s)',1,6,4,'A are 2 kg, B este inițial în repaus. Impactul are loc la 1 s. Compară impulsul și energia înainte și după ciocnire.']
 };
 const [title,label,min,max,start,label2,min2,max2,start2,tip]=config[l];
 const range=(name,lo,hi,val,step=1)=>`<label>${name} <b></b><input type="range" min="${lo}" max="${hi}" step="${step}" value="${val}"></label>`;
 sim.innerHTML=`<h2>${title}</h2><p>${tip}</p><svg viewBox="0 0 560 186" role="img" aria-label="${title}"></svg><div class="kin-data"></div>${range('Parcursul simulării (%)',0,100,35)}${range(label,min,max,start,l==='41'?50:1)}${range(label2,min2,max2,start2,l==='34'?5:1)}<button>Pornește</button> <button>De la început</button>`;
 const svg=sim.querySelector('svg'),sliders=[...sim.querySelectorAll('input')],clock=sliders[0];
 const fmt=x=>Number(x.toFixed(3)).toLocaleString('ro');
 const dot=(x,y,r=12,color='#087965')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(x,y,X,Y,color='#53768c')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="3"/>`;
 const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#143853" font-size="16">${s}</text>`;
 const arrow=(x,y,angle,len)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0H${len}m-7 -5l7 5 -7 5" fill="none" stroke="#b63449" stroke-width="3"/></g>`;
 function draw(){
 const [pct,m,v]=sliders.map(el=>{el.previousElementSibling.textContent=fmt(+el.value);return +el.value});
 const u=pct/100,t=2*u;
 let g=line(30,112,530,112),info='';
 if(l==='34'){
 const x=110+340*u;
 g+=dot(x,98)+arrow(x,98,-v,8*m)+text(280,154,'Deplasare spre dreapta →');
 info=`s = ${fmt(5*u)} m\nL = ${fmt(m*5*u*Math.cos(v*Math.PI/180))} J`;
 }else if(l==='35'||l==='37'){
 const s=5*u,h=2*u,L=m*10*h,F=m*4+v;
 g=line(115,155,435,155)+line(115,155,435,15)+line(435,155,435,15)+dot(115+320*u,142-140*u,10)+text(295,128,'5 m')+text(470,90,'2 m');
 info=`g = 10 m/s²\nF = ${F} N\ns = ${fmt(s)} m\n`+(l==='35'?`L greutate = ${fmt(-L)} J\nL frecare = ${fmt(-v*s)} J\nL tracțiune = ${fmt(F*s)} J`:`L util = ${fmt(L)} J\nL consumat = ${fmt(F*s)} J\nη = ${u?fmt(400*m/F)+' %':'—'}`);
 }else if(['36','40','42'].includes(l)){
 const h=l==='36'?3*u:l==='42'?v*(1-u*u):v*u;
 const H=l==='36'?3:v,y=155-h*125/6;
 g=line(75,168,470,168)+line(100,155,100,30)+dot(190,y)+text(275,y+5,fmt(h)+' m');
 for(let i=0;i<=6;i++)g+=text(76,160-i*125/6,i);
 if(l==='42'){
 const top=150-120*h/H;
 g+=`<rect x="375" y="30" width="60" height="${top-30}" fill="#24629c"/><rect x="375" y="${top}" width="60" height="${150-top}" fill="#087965"/>`;
 info=`g = 10 m/s²\nt = ${fmt(u*Math.sqrt(H/5))} s\nEp = ${fmt(10*m*h)} J\nEc = ${fmt(10*m*(H-h))} J\nE = ${10*m*H} J`;
 }else info=l==='36'?`t = ${fmt(v*u)} s\nL = ${fmt(m*h)} J\nP = ${fmt(3*m/v)} W`:`g = 10 m/s²\nEp = ${fmt(10*m*h)} J`;
 }else if(l==='41'){
 const x=v*u,end=285+8*x;
 g=line(44,40,44,142)+line(285,36,285,150,'#8baabc');
 for(let j=0;j<20;j++)g+=line(44+j*(end-44)/20,90+(j%2?14:-14),44+(j+1)*(end-44)/20,90+(j%2?-14:14));
 g+=dot(end,90)+text(285,172,'Poziția de echilibru');
 info=`x = ${fmt(x)} cm\nF elastică = ${fmt(-m*x/100)} N\nE = ${fmt(m*x*x/20000)} J`;
 }else if(l==='44'){
 g=line(25,75,535,75)+line(25,145,535,145)+dot(70+25*3*t,60)+dot(295+25*v*t,130,12,'#24629c')+text(70+75*t,35,'A')+text(295+25*v*t,105,'B');
 info=`t = ${fmt(t)} s\np₁ = 6 kg·m/s\np₂ = ${m*v} kg·m/s\nP = ${6+m*v} kg·m/s`;
 }else if(l==='45'){
 const after=t>=1,w=2*v/(2+m),X=280+35*w*Math.max(0,t-1);
 g+=dot(after?X-12:268+35*v*(t-1),99)+dot(X+12,99,12,'#24629c')+text(280,40,after?'Cuplate':'Înainte de impact');
 info=`t = ${fmt(t)} s\nP = ${2*v} kg·m/s\nEc = ${fmt(after?(2+m)*w*w/2:v*v)} J\nv₁ = ${fmt(after?w:v)} m/s\nv₂ = ${fmt(after?w:0)} m/s`;
 }else{
 const a=l==='38'?v/2:v/m,v0=l==='43'?3:0,x=v0*t+a*t*t/2,speed=v0+a*t;
 g+=dot(l==='43'?165+19*x:45+28*x,99)+text(280,148,'x = '+fmt(x)+' m');
 info=`t = ${fmt(t)} s\nv = ${fmt(speed)} m/s\n`+(l==='43'?`p = ${fmt(m*speed)} kg·m/s\nΔp = ${fmt(v*t)} N·s`:`L = ${fmt(m*a*x)} J\nEc = ${fmt(m*speed**2/2)} J`);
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
