'use strict';
(()=>{
 const $=id=>document.getElementById(id),nr=$('nr'),sheet=document.body.dataset.sheet;
 const fmt=x=>x.toLocaleString('ro',{maximumFractionDigits:2});
 function problems(n){
  const groups={
   '52':['plate','depth','force','column','absolute'],
   '53':['press','piston','stroke','work','plate'],
   '54':['buoy','float','weight','density','depth'],
   '55':['re','visc','pipe','flow','mass'],
   '56':['flow','mass','pipe','narrow','fill'],
   '58':['dynamic','narrow','pressure','venturi','depth'],
   '59':['jet','venturi','pressure','fill','dynamic'],
   '60':['press','float','mass','narrow','jet'],
   '60b':['column','stroke','weight','re','pressure'],
   '60c':['absolute','piston','buoy','pipe','venturi']
  };
  const k=2+(n-1+3*Object.keys(groups).indexOf(sheet))%32,u=k+1;
  const pool={
   plate:[`Pe o placă de ${k} cm² apasă uniform și perpendicular o forță de ${5*k} N.`,['Aria (m²)',k/10000,'Împarte la 10 000.'],['Presiunea (Pa)',50000,'Împarte forța la aria în SI.']],
   depth:[`În apă de densitate 1 000 kg/m³ cobori la ${k} m. Ia g = 10 N/kg.`,['Presiunea hidrostatică (kPa)',10*k,'Înmulțește densitatea cu g și cu adâncimea.'],['Aceeași presiune la adâncime dublă (kPa)',20*k,'Presiunea hidrostatică este proporțională cu adâncimea.']],
   force:[`Presiunea uniformă pe o suprafață de 0,2 m² este ${k} kPa.`,['Presiunea (Pa)',1000*k,'1 kPa = 1 000 Pa.'],['Forța normală (N)',200*k,'Înmulțește presiunea cu aria.']],
   column:[`O coloană de ulei de densitate 800 kg/m³ are înălțimea ${k} cm. Ia g = 10 N/kg.`,['Înălțimea (m)',k/100,'Transformă centimetrii.'],['Presiunea coloanei (Pa)',80*k,'Folosește înălțimea în metri.']],
   absolute:[`Într-un lac, la ${k} m adâncime, densitatea apei este 1 000 kg/m³. Presiunea atmosferică este 100 kPa. Ia g = 10 N/kg.`,['Presiunea hidrostatică (kPa)',10*k,'Fiecare metru adaugă 10 kPa.'],['Presiunea absolută (kPa)',100+10*k,'Adaugă presiunea atmosferică.']],
   press:[`Presa ideală are pistoane de 2 cm² și 10 cm². Aplici ${k} N pistonului mic.`,['Raportul ariilor mare/mică',5,'Compară cele două arii.'],['Forța de ieșire (N)',5*k,'Înmulțește forța aplicată cu raportul ariilor.']],
   piston:[`O forță de ${2*k} N apasă pe pistonul de 2 cm² al unei prese ideale. Celălalt piston are 8 cm².`,['Creșterea presiunii (Pa)',10000*k,'Transformă aria în metri pătrați.'],['Forța transmisă (N)',8*k,'Raportul ariilor este 4.']],
   stroke:[`Pistonul mic al unei prese ideale are aria de 3 cm² și avansează ${k} cm. Pistonul mare are 15 cm².`,['Volumul deplasat (cm³)',3*k,'Aria înmulțită cu deplasarea.'],['Cursa pistonului mare (cm)',k/5,'Volumul deplasat este același.']],
   work:[`Pe o presă ideală aplici ${k} N pe distanța de 20 cm. Celălalt piston se deplasează 5 cm.`,['Lucrul mecanic (J)',k/5,'Transformă 20 cm în metri.'],['Forța la ieșire (N)',4*k,'Lucrul mecanic se conservă.']],
   buoy:[`Un corp scufundat complet dezlocuiește ${k} L de apă. Un litru de apă are masa de 1 kg. Ia g = 10 N/kg.`,['Masa apei dezlocuite (kg)',k,'Folosește masa unui litru.'],['Forța arhimedică (N)',10*k,'Calculează greutatea apei dezlocuite.']],
   float:[`Un bloc de ${2*k} L cu densitatea 500 kg/m³ plutește în apă de densitate 1 000 kg/m³.`,['Procentul scufundat (%)',50,'Raportul densităților în procente.'],['Volumul scufundat (L)',k,'Înmulțește volumul cu fracția scufundată.']],
   weight:[`Un corp cântărește ${3*k} N în aer. În apă, suspendat și complet scufundat, dinamometrul indică ${2*k} N. Ia g = 10 N/kg și densitatea apei 1 000 kg/m³.`,['Forța arhimedică (N)',k,'Scade cele două citiri.'],['Volumul (L)',k/10,'Un litru de apă cântărește 10 N.']],
   density:[`Un corp are masa de ${2*k} kg și volumul de ${k} L.`,['Volumul (m³)',k/1000,'1 m³ = 1 000 L.'],['Densitatea (kg/m³)',2000,'Împarte masa la volum.']],
   re:[`Într-o conductă de 10 mm apa curge cu ${k} cm/s. Vâscozitatea cinematică este 0,000001 m²/s.`,['Viteza (m/s)',k/100,'Împarte la 100.'],['Numărul Reynolds',100*k,'Înmulțește viteza cu diametrul în SI și împarte la vâscozitatea cinematică.']],
   visc:[`La un debit dat, numărul Reynolds este ${100*k}. Se dublează vâscozitatea dinamică. Densitatea și diametrul rămân constante.`,['Re la aceeași viteză',50*k,'Re variază invers cu vâscozitatea.'],['Re dacă se dublează apoi viteza',100*k,'Re este proporțional cu viteza.']],
   pipe:[`Printr-o conductă de ${k} cm² curge un lichid cu viteza medie de 2 m/s.`,['Aria (m²)',k/10000,'Împarte la 10 000.'],['Debitul (L/s)',k/5,'Înmulțește aria în SI cu viteza, apoi convertește în L/s.']],
   flow:[`În ${k} s se colectează ${3*k} litri la debit constant.`,['Debitul (L/s)',3,'Împarte volumul la timp.'],[`Volumul în ${u} s (L)`,3*u,'Înmulțește debitul cu timpul.']],
   mass:[`Un lichid de densitate 800 kg/m³ curge cu ${k} L/s.`,['Debitul masic (kg/s)',.8*k,'Un litru are masa de 0,8 kg.'],['Masa în 5 s (kg)',4*k,'Înmulțește debitul masic cu 5.']],
   narrow:[`În regim staționar un lichid incompresibil trece dintr-o secțiune de ${2*k} cm² în una de ${k} cm². Viteza inițială este 3 m/s.`,['Viteza finală (m/s)',6,'Debitul rămâne constant.'],['Debitul (L/s)',.6*k,'Folosește aria și viteza din aceeași secțiune.']],
   fill:[`O pompă furnizează ${k} L/s timp de 20 s.`,['Volumul (L)',20*k,'Înmulțește debitul cu durata.'],['Volumul (m³)',k/50,'Împarte litrii la 1 000.']],
   dynamic:[`Un lichid de densitate 1 000 kg/m³ curge cu ${k} m/s.`,['Presiunea dinamică (Pa)',500*k*k,'Jumătate din densitate înmulțită cu pătratul vitezei.'],['Presiunea dinamică la viteză dublă (Pa)',2000*k*k,'Presiunea dinamică se multiplică de patru ori.']],
   pressure:[`Un lichid ideal de densitate 1 000 kg/m³ curge staționar într-o conductă orizontală. Viteza crește de la 2 la 4 m/s. Presiunea inițială este ${100+k} kPa.`,['Scăderea presiunii statice (kPa)',6,'Calculează creșterea presiunii dinamice.'],['Presiunea finală (kPa)',94+k,'Scade diferența din presiunea inițială.']],
   venturi:[`Un manometru diferențial legat la un tub Venturi orizontal indică ${k} cm. Diferența densităților lichidelor este 2 000 kg/m³. Ia g = 10 N/kg.`,['Denivelarea (m)',k/100,'Împarte la 100.'],['Diferența de presiune (Pa)',200*k,'Înmulțește diferența densităților cu g și denivelarea.']],
   jet:[`Într-un rezervor larg, nivelul apei este menținut la ${5*k} cm peste un orificiu de 1 cm². Neglijează pierderile și ia g = 10 N/kg.`,['Viteza jetului (m/s)',Math.sqrt(k),'Aplică legea lui Torricelli cu înălțimea în metri.'],['Debitul (L/s)',Math.sqrt(k)/10,'Folosește viteza nerotunjită și aria în SI.']]
  };
  return groups[sheet].map((id,i)=>['Problema '+(i+1),...pool[id]]);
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
  key='fluide-v1-'+sheet+'-'+n;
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
    const digits=name.includes('(m²)')?4:name.includes('(m³)')?3:2;
    label.append(name+(digits>2?' · '+digits+' zecimale':'')+' ',input);
    section.append(label,out);fields.push([input,value,hint,out,digits]);
   }
  }
  $('work').hidden=false;
 };
 $('check').onclick=()=>{
  let score=0;
  for(const [input,value,hint,out,digits] of fields){
   const s=input.value.trim().replace(',','.').replace('−','-');
   const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(Number(s)-value)<=.5*10**(-digits)+1e-10;
   if(ok)score++;
   out.textContent=ok?'✓ Corect':s?'Reîncearcă. '+hint:'Completează răspunsul.';
  }
  $('score').textContent=score+' din 10 răspunsuri corecte.';
 };
 $('print').onclick=()=>window.print();
 if(nr.value)nr.oninput();
})();
