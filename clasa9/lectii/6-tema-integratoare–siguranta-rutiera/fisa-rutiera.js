'use strict';
(()=>{
 const $=id=>document.getElementById(id),nr=$('nr'),sheet=document.body.dataset.sheet;
 const fmt=x=>x.toLocaleString('ro',{maximumFractionDigits:2});
 function problems(n){
  const v=6+n+(sheet==='49c'?3:0),t=sheet==='49'?.8:1.2,a=sheet==='49'?5:4;
  const dr=v*t,df=v*v/(2*a),m=900+10*n,R=30+n;
  return [
   ['Reacția',`Vehiculul se deplasează cu ${fmt(3.6*v)} km/h. Până la începerea frânării trec ${fmt(t)} s. Viteza rămâne constantă.`,
   ['Viteza (m/s)',v,'Împarte viteza în km/h la 3,6.'],['Distanța de reacție (m)',dr,'Înmulțește viteza în m/s cu timpul de reacție.']],
   ['Frânarea uniformă',`Vehiculul începe să frâneze la ${v} m/s. Modulul decelerației este ${a} m/s².`,
   ['Durata frânării (s)',v/a,'Împarte viteza inițială la modulul decelerației.'],['Distanța de frânare (m)',df,'Împarte pătratul vitezei la dublul decelerației.']],
   ['Oprirea',`Folosește datele primelor două exerciții. Obstacolul este la ${3*v} m de poziția inițială. Calculează distanța necesară opririi fără obstacol și rezerva cu semn.`,
   ['Distanța totală necesară (m)',dr+df,'Adună distanțele de reacție și de frânare.'],['Rezerva (m)',3*v-dr-df,'Scade distanța necesară opririi din distanța până la obstacol.']],
   ['Virajul orizontal',`Un automobil de ${m} kg descrie un cerc de rază ${R} m cu viteza constantă în modul de 10 m/s. Ia g = 10 m/s².`,
   ['Accelerația centripetă (m/s²)',100/R,'Împarte pătratul vitezei la rază.'],['Forța centripetă (N)',100*m/R,'Înmulțește masa cu accelerația nerotunjită.']],
   ['Impactul',`Într-un test cu manechin, un corp de 5 kg se oprește de la ${v} m/s în ${fmt(t/10)} s. Calculează modulele mărimilor.`,
   ['Variația impulsului (kg·m/s)',5*v,'Înmulțește masa cu modulul variației vitezei.'],['Forța rezultantă medie (N)',50*v/t,'Împarte modulul variației impulsului la durată.']]
  ];
 }
 let fields=[],key;
 function save(){
  try{localStorage.setItem(key,JSON.stringify(fields.map(([input])=>input.value)))}
  catch{$('status').textContent='Salvarea locală nu este disponibilă.'}
 }
 nr.oninput=()=>{
  const n=nr.valueAsNumber;
  $('work').hidden=true;$('tasks').replaceChildren();$('score').textContent='';fields=[];
  if(!Number.isInteger(n)||n<1||n>32){$('status').textContent='Introdu un număr întreg între 1 și 32.';return}
  key='rutier-v1-'+sheet+'-'+n;
  let stored=[];
  try{stored=JSON.parse(localStorage.getItem(key)||'[]')||[]}catch{}
  $('status').textContent='Fișa '+sheet+' · Nr. '+n+'. Răspunsurile se păstrează în acest browser. Pe un dispozitiv comun folosește un profil separat.';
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
   const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(Number(s)-value)<=.005000001;
   if(ok)score++;
   out.textContent=ok?'✓ Corect':s?'Reîncearcă. '+hint:'Completează răspunsul.';
  }
  $('score').textContent=score+' din 10 răspunsuri corecte.';
 };
 $('print').onclick=()=>window.print();
 if(nr.value)nr.oninput();
})();
