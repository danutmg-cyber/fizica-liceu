'use strict';
(()=>{
const main=document.querySelector('main'), l=document.body.dataset.cine;
const practice=document.querySelector('#exerseaza'), sim=document.querySelector('#observa');
if(practice)window.antrenament(practice,l,1);
let timer;
function stop(){
 clearInterval(timer);
 if(sim)sim.querySelector('button').textContent='Pornește';
 timer=null;
}
if(sim){
 const circular=+l>=17,back=[7,8].includes(+l),varied=[9,10,14,15,16].includes(+l)||l==='20c';
 const range=(label,min,max,val,step=1)=>`<label>${label} <b></b><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
 sim.innerHTML=`<h2>${circular?'Cum se schimbă viteza pe cerc?':back?'Ce se întâmplă la întoarcere?':'Cum evoluează poziția și viteza?'}</h2>
 <svg role="img" aria-label="Mișcarea mobilului" viewBox="0 0 480 210"></svg>
 <div class="kin-data"></div>
 ${range('Timp (s)',0,8,2,.05)}
 ${circular?range('Raza (m)',1,5,3)+range('Perioada (s)',1,8,4):range(varied?'Viteza inițială (m/s)':'Viteza la plecare (m/s)',back||+l===13?1:-5,8,4)+(varied?range('Accelerația (m/s²)',-3,3,+l===14?-1:1):'')}
 <button>Pornește</button> <button>De la început</button>
 <p>${circular?'Săgeata albastră indică viteza, cea roșie accelerația. Dublează perioada la aceeași rază. De câte ori scade accelerația?':back?'La 4 s mobilul schimbă sensul. Compară distanța și deplasarea la 8 s.':'Pe graficul x(t), urmărește panta curbei. Unde se află mobilul la 4 s?'}</p>`;
 if([12,14,16].includes(+l)){
 const choice=document.createElement('select');
 choice.setAttribute('aria-label','Alege graficul');
 choice.innerHTML='<option value="x">Poziția x(t)</option><option value="v">Viteza v(t)</option>';
 choice.style.font='inherit';
 choice.onchange=draw;
 sim.querySelector('svg').before(choice);
 sim.querySelector('p').textContent='Compară graficele. Ce legătură există între panta graficului poziției și valoarea vitezei?';
 }
 const svg=sim.querySelector('svg'),sliders=[...sim.querySelectorAll('input')],clock=sliders[0];
 const fmt=x=>Number(x.toFixed(2)).toLocaleString('ro');
 function draw(){
 const [t,u,k=0]=sliders.map(el=>{el.previousElementSibling.textContent=fmt(+el.value);return +el.value});
 let g='',info;
 const line=(x,y,X,Y,color='#67849a')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="2"/>`;
 const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#087965"/>`;
 const label=(x,y,s)=>`<text x="${x}" y="${y}" fill="#173955" font-size="15">${s}</text>`;
 if(circular){
 const w=2*Math.PI/k,c=Math.cos(w*t),s=Math.sin(w*t),R=14*u,X=230+R*c,Y=104-R*s;
 const arrow=(dx,dy,color)=>`<g transform="translate(${X} ${Y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"><path d="M0 0H43M34 -6L43 0L34 6" fill="none" stroke="${color}" stroke-width="3"/></g>`;
 g=`<circle cx="230" cy="104" r="${R}" stroke="#88acbd" stroke-width="2" fill="none"/>`+line(230,104,X,Y)+label(215,109,'O')+arrow(-s,-c,'#175ab0')+arrow(-c,s,'#ba3044')+dot(X,Y);
 info=`φ = ${fmt(w*t)} rad · ω ≈ ${fmt(w)} rad/s · v ≈ ${fmt(w*u)} m/s · a_cp ≈ ${fmt(w*w*u)} m/s²`;
 }else{
 const x=z=>back?u*Math.min(z,8-z):u*z+k*z*z/2;
 const velocity=sim.querySelector('select')?.value==='v';
 const y=z=>velocity?u+k*z:x(z);
 const xs=Array.from({length:161},(_,i)=>y(i/20)),lo=Math.min(-1,...xs),hi=Math.max(1,...xs);
 const X=z=>48+390*(z-lo)/(hi-lo),Y=z=>175-100*(z-lo)/(hi-lo);
 g=line(48,26,438,26)+dot(X(velocity?y(t):x(t)),26)+label(34,15,fmt(lo))+label(422,15,fmt(hi))+label(254,17,velocity?'v (m/s)':'x (m)')+
 line(48,60,48,184)+line(48,Y(0),450,Y(0))+label(4,77,fmt(hi))+label(4,180,fmt(lo))+label(49,56,velocity?'v (m/s)':'x (m)')+label(420,202,'t (s)')+
 `<polyline stroke="#156294" stroke-width="3" fill="none" points="${xs.map((z,i)=>[48+i*390/160,Y(z)].join(',')).join(' ')}"/>`+dot(48+t*390/8,Y(y(t)));
 for(let j=0;j<=8;j+=2)g+=label(44+j*390/8,201,j);
 info=`x₀ = 0 m · x = ${fmt(x(t))} m · `+(back?`d = ${fmt(u*t)} m`:`v = ${fmt(u+k*t)} m/s`);
 }
 svg.innerHTML=g;sim.querySelector('.kin-data').textContent=info;
 }
 sliders.forEach(el=>el.oninput=draw);
 sim.querySelector('button').onclick=e=>{
 if(timer)return stop();
 if(+clock.value>=8)clock.value=0;
 e.target.textContent='Pauză';
 timer=setInterval(()=>{clock.value=+clock.value+.05;draw();if(+clock.value>=8)stop()},50);
 };
 sim.querySelectorAll('button')[1].onclick=()=>{stop();clock.value=0;draw()};
 draw();
}
const pages=[...main.querySelectorAll(':scope>section,:scope>article')];
const bar=document.createElement('div');
bar.className='kin-bar no-print';
bar.innerHTML='<a href="index.html">‹ Capitol</a><button aria-label="Micșorează textul">A−</button><button aria-label="Mărește textul">A+</button><button aria-pressed="false">Tablă</button>';
main.prepend(bar);
let zoom=1,board=false;
const [minus,plus,toggle]=bar.querySelectorAll('button');
function scale(){
 document.documentElement.style.setProperty('--kin-size',zoom);
 document.body.classList.toggle('kin-board',board);
 toggle.setAttribute('aria-pressed',board);
 window.dispatchEvent(new Event('resize'));
}
minus.onclick=()=>{zoom=Math.max(.85,zoom-.1);scale()};
plus.onclick=()=>{zoom=Math.min(2,zoom+.1);scale()};
toggle.onclick=()=>{board=!board;scale()};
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
