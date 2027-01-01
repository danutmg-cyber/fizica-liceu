/* Baza de variante este locală. Răspunsurile se verifică fără trimitere la un server. */
'use strict';
const BANK=window.PROBLEM_BANK||{};
const practiceMemory={};
let savedPractice={};
try{savedPractice=JSON.parse(localStorage.getItem('culegere-practica-v1')||'{}')}catch(e){}
const modes={};
function randomIndex(n){if(n<2)return 0;const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}
function savePractice(){try{localStorage.setItem('culegere-practica-v1',JSON.stringify(savedPractice))}catch(e){}}
function practiceState(p){
 if(practiceMemory[p.id])return practiceMemory[p.id];
 const variants=BANK[p.id]||[];if(!variants.length)return null;
 const old=savedPractice[p.id];let v=old&&variants.find(v=>v.id===old.variant);
 if(!v)v=variants[randomIndex(variants.length)];
 const state={variant:v.id,answers:old&&old.variant===v.id?old.answers||{}:{},checked:!!(old&&old.variant===v.id&&old.checked)};
 practiceMemory[p.id]=state;savedPractice[p.id]=state;savePractice();return state;
}
function variantOf(p){const state=practiceState(p);return BANK[p.id]?.find(v=>v.id===state?.variant)}
function numberText(value){if(value!==0&&(Math.abs(value)<.001||Math.abs(value)>=1e5)){const [m,e]=value.toExponential(4).split('e');return m.replace(/\.?0+$/,'').replace('.',',')+' × 10^'+Number(e)}return value.toLocaleString('ro-RO',{useGrouping:false,maximumSignificantDigits:6})}
function bodyText(t){return t.split(/\s+(?=[a-h]\)\s)/).map(s=>'<p class="'+(/^[a-h]\)/.test(s)?'subquestion':'statement')+'">'+esc(s)+'</p>').join('')}
function variantControls(p,v,print){if(print)return '';const original=modes[p.id]==='original';const index=BANK[p.id].indexOf(v)+1;return `<div class="variant-controls"><div class="mode-switch" role="group" aria-label="Alege enunțul"><button data-mode="practice" aria-pressed="${!original}">Aplică și verifică</button><button data-mode="original" aria-pressed="${original}">Enunțul original</button></div>${original?'':`<div class="variant-status"><span>${v.numeric?'Varianta numerică':'Verificare conceptuală'} ${v.numeric?index+' / '+BANK[p.id].length:''}</span>${BANK[p.id].length>1?'<button data-new-variant>↻ Altă variantă</button>':''}</div>`}</div>`}
function optionOrder(v,i,options){let h=0;for(const c of v.id+':'+i)h=(h*31+c.charCodeAt(0))>>>0;return options.map((text,index)=>({text,index,key:((h+index*2654435761)^(h>>>7))>>>0})).sort((a,b)=>a.key-b.key)}
const superscript={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
function normalizeUnit(s){return s.trim().replace(/[²³⁻¹]/g,c=>superscript[c]).replace(/\^/g,'').replace(/[·*⋅\s]/g,'').replace(/metri?/gi,'m')}
const UNITS={};
function unit(names,dimension,factor){for(const name of names.split('|'))UNITS[normalizeUnit(name)]={dimension,factor}}
unit('','ratio',1);unit('%','ratio',.01);unit('m','length',1);unit('mm','length',.001);unit('cm','length',.01);unit('km','length',1000);
unit('m²|m2','area',1);unit('cm²|cm2','area',1e-4);unit('mm²|mm2','area',1e-6);unit('m³|m3','volume',1);unit('cm³|cm3','volume',1e-6);unit('L|litru|litri','volume',.001);
unit('s','time',1);unit('ms','time',.001);unit('min','time',60);unit('h|ora|ore','time',3600);unit('zi|zile','time',86400);unit('an|ani','year',1);
unit('kg','mass',1);unit('g','mass',.001);unit('t','mass',1000);
unit('m/s|ms-1','speed',1);unit('km/h','speed',1/3.6);unit('km/s','speed',1000);unit('cm/s','speed',.01);
unit('m/s²|m/s2|ms-2','acceleration',1);unit('cm/s²|cm/s2','acceleration',.01);
unit('N|n','force',1);unit('kN','force',1000);unit('mN','force',.001);
unit('J|j','energy',1);unit('kJ','energy',1000);unit('MJ','energy',1e6);
unit('N·m|Nm','moment',1);unit('N·cm|Ncm','moment',.01);
unit('W|w','power',1);unit('kW','power',1000);unit('MW','power',1e6);
unit('Pa|pa','pressure',1);unit('kPa','pressure',1000);unit('MPa','pressure',1e6);unit('bar','pressure',1e5);unit('atm','pressure',101325);
unit('kg/m³|kg/m3','density',1);unit('g/cm³|g/cm3','density',1000);
unit('N/m','stiffness',1);unit('N/cm','stiffness',100);unit('kN/m','stiffness',1000);
unit('N·s|Ns|kg·m/s|kgm/s','momentum',1);unit('kg·m²/s|kgm2/s','angularMomentum',1);
unit('m³/s|m3/s','flow',1);unit('L/s','flow',.001);unit('L/min','flow',1/60000);unit('kg/s','massFlow',1);unit('kg/m','linearDensity',1);
unit('Hz|hz|s-1|1/s','frequency',1);unit('rad/s','angularSpeed',1);unit('rad','angle',1);unit('°|grade|grad','angle',Math.PI/180);
function parseResponse(raw,targetUnit){
 let s=String(raw).trim().replace(/[−–]/g,'-').replace(/10([⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,exp)=>'10^'+[...exp].map(c=>superscript[c]).join(''));
 // Spațiile dintre cifre separă grupe de mii, nu cifre arbitrare.
 const grouped=s.match(/^[+-]?\d+(?:\s+\d+)+/);
 if(grouped && !/^[+-]?\d{1,3}(?:\s+\d{3})+$/.test(grouped[0]))
  return {error:'Separă miile în grupe de câte trei cifre.'};
 s=s.replace(/\s+/g,'').replace(/^([+-]?)10\^([+-]?\d+)/,(_,sign,exponent)=>sign+'1e'+exponent);
 const match=s.match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:(?:e([+-]?\d+))|(?:[×x*·]10\^?([+-]?\d+)))?(.*)$/i);
 if(!match)return {error:'Scrie o valoare numerică, de exemplu 2,5 sau 2.5.'};
 let value=Number(match[1].replace(',','.'));const exp=match[2]??match[3];if(exp!==undefined)value*=10**Number(exp);
 if(!Number.isFinite(value))return {error:'Valoarea este prea mare sau nu este un număr finit.'};
 const typed=match[4];if(typed){const from=UNITS[normalizeUnit(typed)],to=UNITS[normalizeUnit(targetUnit)];if(!from||!to)return {error:'Unitate nerecunoscută. Folosește unitatea indicată sau scrie numai numărul.'};if(from.dimension!==to.dimension)return {error:'Unitatea introdusă nu corespunde mărimii cerute.'};value=value*from.factor/to.factor;}
 return {value};
}
function judge(field,answer){
 if(answer===undefined||String(answer).trim()==='')return {correct:false,empty:true,message:'Completează răspunsul.'};
 if(field.options)return {correct:Number(answer)===field.correct,message:Number(answer)===field.correct?'Corect.':'Răspunsul trebuie revizuit.'};
 const parsed=parseResponse(answer,field.unit);if(parsed.error)return {correct:false,message:parsed.error};
 const tolerance=Math.max(Math.abs(field.value)*(field.tolerance??.01),Math.abs(field.value)<1e-20?1e-8:1e-12);
 const integer=/numărul maxim de persoane/i.test(field.label);const ok=Math.abs(parsed.value-field.value)<=tolerance&&(!integer||Number.isInteger(parsed.value));
 return {correct:ok,message:ok?'Corect.':'Rezultatul trebuie revizuit. Verifică formula, unitățile și calculul.'};
}
function fieldSolution(f){const correct=f.options?f.options[f.correct]:numberText(f.value)+(f.unit?' '+f.unit:'');return `<p class="correct-answer"><strong>Răspuns corect:</strong> ${esc(correct)}</p><p><strong>Formula / raționamentul:</strong> <span class="math">${esc(f.formula)}</span></p>${f.calculation?`<p class="worked-result">${esc(f.calculation)}</p>`:''}`}
function feedbackMarkup(v,state){let correct=0;let items=v.fields.map((f,i)=>{const j=judge(f,state.answers[i]);if(j.correct)correct++;return `<section class="checked-field ${j.correct?'is-correct':'is-wrong'}"><h3>${esc(f.label)}</h3><p class="verdict">${j.correct?'✓':'↻'} ${esc(j.message)}</p>${fieldSolution(f)}</section>`}).join('');return `<p class="check-score">${correct} / ${v.fields.length} răspunsuri corecte</p>${items}`}
function answerForm(p,v,print=false){const state=practiceState(p);if(print)return `<div class="printed-answers">${v.fields.map((f,i)=>`<p><strong>${esc(f.label)}${f.unit?' ('+esc(f.unit)+')':''}:</strong> ${esc(state.answers[i]!==undefined&&state.answers[i]!==''?(f.options?f.options[Number(state.answers[i])]:state.answers[i]):'................................')}</p>`).join('')}${state.checked?feedbackMarkup(v,state):''}</div>`;
 return `<section class="answer-panel" aria-labelledby="answers-title"><h2 id="answers-title">Rezolvă și verifică</h2><p class="input-hint">Poți scrie cu punct sau virgulă, cu unitate sau fără: <strong>2,5 N</strong>, <strong>2.5N</strong> sau <strong>2,5</strong>. Pentru numere foarte mari ori mici poți folosi <strong>2,5e-3</strong>, <strong>2,5·10⁻³</strong> sau <strong>10⁻³</strong>. Poți folosi π ≈ 3,14 sau tasta π a calculatorului. Introdu cel puțin trei cifre semnificative. Toleranța este 1%.</p><form id="answer-form" data-problem="${p.id}" novalidate><div class="answer-grid">${v.fields.map((f,i)=>{const id='answer-'+i;const val=state.answers[i]??'';return `<div class="answer-item"><label for="${id}">${esc(f.label)}${f.unit?` <span class="unit-label">(${esc(f.unit)})</span>`:''}</label>${f.options?`<select id="${id}" name="${i}"><option value="">Alege răspunsul…</option>${optionOrder(v,i,f.options).map(o=>`<option value="${o.index}" ${String(val)===String(o.index)?'selected':''}>${esc(o.text)}</option>`).join('')}</select>`:`<div class="numeric-row"><input id="${id}" name="${i}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="${esc(val)}" placeholder="Răspuns${f.unit?' în '+esc(f.unit):''}"><div class="decimal-tools"><button type="button" data-comma="${id}" aria-label="Inserează virgulă în ${esc(f.label)}">,</button><button type="button" data-minus="${id}" aria-label="Schimbă semnul pentru ${esc(f.label)}">±</button></div></div>`}</div>`}).join('')}</div><div class="answer-actions"><button class="primary" type="submit">Verifică răspunsurile</button><button type="button" data-formulas>Consultă formulele</button></div></form><div id="formula-help" hidden><h3>Formulele potrivite</h3>${v.fields.map(f=>`<p><strong>${esc(f.label)}:</strong> <span class="math">${esc(f.formula)}</span></p>`).join('')}</div><div id="answer-feedback" tabindex="-1" aria-live="polite">${state.checked?feedbackMarkup(v,state):''}</div></section>`;
}
const originalPaper=paper;
paper=function(p,print=false){const v=variantOf(p);if(!v)return originalPaper(p,print);if(modes[p.id]==='original')return variantControls(p,v,print)+originalPaper(p,print);
 return variantControls(p,v,print)+`<p class="eyebrow">${print?esc(chapter(p.ch).title)+' · ':''}Problema ${code(p)} · nivel ${p.level}</p><h1>${esc(p.title)}</h1><p class="variant-note">${v.numeric?'Date alese din baza de variante':'Aplicare conceptuală'} · cod ${esc(v.id)}${print?'':' · <span>Varianta rămâne aceeași când revii la problemă.</span>'}</p><div class="reading">${bodyText(v.text)}${v.diagram?`<figure class="db-figure">${v.diagram}<figcaption>Grafic generat din datele acestei variante</figcaption></figure>`:''}</div>${answerForm(p,v,print)}`;
};
const originalHome=home;
home=function(){originalHome();const intro=main.querySelector('.intro');if(intro)intro.insertAdjacentHTML('afterend','<p class="bank-intro">Variante numerice din baza de date, verificarea răspunsurilor și formule explicate. Butonul „Altă variantă” schimbă datele problemei.</p>')};
function updateAnswer(e){const form=e.target.closest('#answer-form');if(!form||!e.target.name)return;const p=DATA.problems.find(p=>p.id===form.dataset.problem),state=practiceState(p);state.answers[e.target.name]=e.target.value;state.checked=false;savePractice();const fb=$('#answer-feedback');if(fb)fb.innerHTML='';}
document.addEventListener('input',updateAnswer);document.addEventListener('change',updateAnswer);
document.addEventListener('submit',e=>{if(e.target.id!=='answer-form')return;e.preventDefault();const p=current,v=variantOf(p),state=practiceState(p);for(const el of e.target.elements)if(el.name)state.answers[el.name]=el.value;state.checked=true;savePractice();$('#answer-feedback').innerHTML=feedbackMarkup(v,state);for(const el of e.target.elements)if(el.name)el.setAttribute('aria-invalid',String(!judge(v.fields[Number(el.name)],el.value).correct));$('#answer-feedback').focus({preventScroll:true});$('#answer-feedback').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!current)return;
 if(b.dataset.mode){modes[current.id]=b.dataset.mode;render();}
 if(b.hasAttribute('data-new-variant')){const p=current,vs=BANK[p.id],old=practiceState(p);const alternatives=vs.filter(v=>v.id!==old.variant);const v=alternatives[randomIndex(alternatives.length)];if(!v)return;practiceMemory[p.id]={variant:v.id,answers:{},checked:false};savedPractice[p.id]=practiceMemory[p.id];savePractice();render();}
 if(b.hasAttribute('data-formulas')){const f=$('#formula-help');f.hidden=!f.hidden;b.setAttribute('aria-expanded',String(!f.hidden));}
 if(b.dataset.comma){const input=document.getElementById(b.dataset.comma);const pos=input.selectionStart??input.value.length;input.setRangeText(',',pos,input.selectionEnd??pos,'end');input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}
 if(b.dataset.minus){const input=document.getElementById(b.dataset.minus);input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}
});
render();
