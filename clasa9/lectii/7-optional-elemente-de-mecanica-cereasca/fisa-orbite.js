'use strict';
(()=>{
 const $=id=>document.getElementById(id),nr=$('nr'),sheet=document.body.dataset.sheet;
 const fmt=x=>x.toLocaleString('ro',{maximumFractionDigits:2});
 // Cele două valori pentru un multiplu al lui π, înainte de rotunjirea finală.
 const cuPi=factor=>[factor*3.14,factor*Math.PI];
 const accepta=(raspuns,referinta)=>{
  const valori=Array.isArray(referinta)?referinta:[referinta];
  return valori.some(v=>Math.abs(raspuns-v)<=.005000001);
 };
 function problems(n){
  n=1+(n-1+({50:0,51:7,"51b":15,"51c":23}[sheet]))%32;
  const a=2+n/10,m=n+2,v=4+n/10,R=6400,h=200+25*n,r=R+h,mu=398600;
  const speed=Math.sqrt(mu/r);
  const spin=['Momentul cinetic',`O bilă de ${m} kg se deplasează pe un cerc de rază 2 m cu viteza ${fmt(v)} m/s. Calculează modulele față de centrul cercului.`,
   ['Impulsul (kg·m/s)',m*v,'Înmulțește masa cu viteza.'],['Momentul cinetic (kg·m²/s)',2*m*v,'Înmulțește impulsul cu raza.']];
  const ellipse=['Orbita eliptică',`O planetă are semiaxa mare de ${fmt(a)} UA și excentricitatea 0,2. UA este unitatea astronomică.`,
   ['Distanța la periheliu (UA)',a*.8,'Înmulțește semiaxa mare cu 1 − e.'],['Distanța la afeliu (UA)',a*1.2,'Înmulțește semiaxa mare cu 1 + e.']];
  const kepler=['A treia lege a lui Kepler',`În jurul unei stele de masa Soarelui, o planetă are semiaxa mare de ${fmt(a)} UA. Folosește modelul în care pătratul perioadei în ani este egal cu cubul semiaxei mari în UA.`,
   ['Pătratul perioadei (ani²)',a**3,'Ridică semiaxa la cub.'],['Perioada (ani)',a**1.5,'Extrage rădăcina pătrată din rezultatul nerotunjit.']];
  const areas=['Arii egale',`În ${m} zile, raza vectoare a unei planete mătură ${3*m} milioane de km². Consideră un alt interval de ${m+4} zile pe aceeași orbită.`,
   ['Aria măturată într-o zi (milioane km²)',3,'Împarte aria la durată.'],['Aria în al doilea interval (milioane km²)',3*(m+4),'Viteza areolară este constantă.']];
  const momentum=['Conservarea momentului cinetic',`La periheliu, distanța este ${m} milioane km și viteza ${fmt(3*v)} km/s. La afeliu distanța este ${3*m} milioane km.`,
   ['Raportul distanțelor afeliu / periheliu',3,'Împarte distanța mai mare la cea mică.'],['Viteza la afeliu (km/s)',v,'Produsul dintre distanță și viteză este același la cele două extreme.']];
  const circular=['Orbită circulară',`Raza planetei este 6 400 km, altitudinea satelitului este ${h} km, iar parametrul gravitațional este 398 600 km³/s².`,
   ['Raza orbitei (km)',r,'Adună raza planetei și altitudinea.'],['Viteza orbitală (km/s)',speed,'Extrage rădăcina pătrată din raportul dintre parametrul gravitațional și raza orbitei.']];
  const time=['Perioada orbitală',`Un satelit se mișcă uniform pe un cerc de rază ${r} km cu viteza de 7,5 km/s. Poți folosi π ≈ 3,14 sau tasta π a calculatorului.`,
   ['Lungimea orbitei (km)',cuPi(2*r),'Circumferința este 2πr.'],['Perioada (min)',cuPi(2*r/450),'Împarte lungimea la viteză, apoi transformă secundele în minute.']];
  const escape=['Viteza de eliberare',`Viteza circulară la suprafața unei planete ideale este ${fmt(v)} km/s. Neglijează atmosfera și rotația planetei.`,
   ['Prima viteză cosmică (m/s)',1000*v,'Un kilometru are 1 000 m.'],['A doua viteză cosmică (km/s)',Math.SQRT2*v,'Înmulțește viteza circulară cu radical din 2.']];
  const energy=['Energia pe orbită circulară',`Un satelit de ${m*100} kg are viteza de 7 km/s. Energia potențială este zero la infinit. Exprimă energiile în MJ.`,
   ['Energia cinetică (MJ)',2450*m,'Folosește viteza în m/s și împarte rezultatul în jouli la un milion.'],['Energia mecanică (MJ)',-2450*m,'Energia potențială este opusul dublului energiei cinetice.']];
  const weight=['Atracția gravitațională',`Un satelit de ${100*m} kg se află la distanța de două raze planetare de centru. La suprafață intensitatea câmpului este 10 N/kg.`,
   ['Intensitatea la satelit (N/kg)',2.5,'La distanță dublă intensitatea scade de patru ori.'],['Forța gravitațională (N)',250*m,'Înmulțește masa cu intensitatea locală.']];
  const sync=['Satelit sincron',`O planetă se rotește în ${m} ore. Satelitul sincron are o orbită circulară de rază ${m*1200} km. Poți folosi π ≈ 3,14 sau tasta π a calculatorului.`,
   ['Perioada (s)',m*3600,'Transformă orele în secunde.'],['Viteza (km/s)',cuPi(2/3),'Împarte circumferința orbitei la perioadă.']];
  return {'50':[spin,ellipse,areas,momentum,kepler],'51':[circular,time,escape,energy,weight],'51b':[time,weight,momentum,energy,sync],'51c':[ellipse,kepler,circular,escape,spin]}[sheet];
 }
 const session=window.sesiuneFisa(nr);
 let fields=[];
 function save(){
  session.write('answers',JSON.stringify(fields.map(([input])=>input.value)));
 }
 nr.oninput=()=>{
  const n=nr.valueAsNumber;
  $('work').hidden=true;$('tasks').replaceChildren();$('score').textContent='';fields=[];
  if(!Number.isInteger(n)||n<1||n>32){$('status').textContent='Introdu un număr întreg între 1 și 32.';return}
  if(!session.open(n))return;
  let stored=[];
  try{stored=JSON.parse(session.read('answers')||'[]')||[]}catch{}
  $('status').textContent='Fișa '+sheet+' · Nr. '+n+' din catalog.';
  for(const [title,statement,...rows] of problems(n)){
   const section=document.createElement('section');section.className='task';
   section.innerHTML=`<h2>${title}</h2><p>${statement}</p>`;
   $('tasks').append(section);
   for(const [name,value,hint] of rows){
    const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');
    input.type='text';input.autocomplete='off';input.value=stored[fields.length]||'';
    input.oninput=()=>{out.textContent='';$('score').textContent='';save()};
    label.append(name+' ',input);section.append(label,out);fields.push([input,value,hint,out]);
   }
  }
  $('work').hidden=false;
 };
 $('check').onclick=()=>{
  let score=0;
  for(const [input,value,hint,out] of fields){
   const s=input.value.trim().replace(',','.').replace('−','-');
   const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&accepta(Number(s),value);
   if(ok)score++;
   out.textContent=ok?'✓ Corect':s?'Reîncearcă. '+hint:'Completează răspunsul.';
  }
  $('score').textContent=score+' din 10 răspunsuri corecte.';
 };
 $('print').onclick=()=>window.print();
 if(nr.value)nr.oninput();
})();
