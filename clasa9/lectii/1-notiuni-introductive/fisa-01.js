'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const fmt=x=>Number(x.toPrecision(12)).toLocaleString('ro-RO',{useGrouping:false,maximumFractionDigits:12});
 const sup=n=>String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
 const power=n=>'10'+sup(n);
 const order=(a,k)=>a<Math.sqrt(10)?k:k+1;
 function variant(n){
  if(!Number.isInteger(n)||n<1||n>32)throw RangeError('Numărul din catalog trebuie să fie între 1 și 32.');
  if(document.body.dataset.lesson)return window.exercitiiCapitol(Number(document.body.dataset.lesson),n);
  // O permutare diferită a numerelor 1–32 pentru fiecare serie de date.
  const perm=(odd,offset)=>1+((n-1)*odd+offset)%32;
  const g=(60+perm(7,4))/100;
  const km=(25+perm(3,8))/10,cm=47+perm(5,11),mm=20+perm(9,17),um=63+perm(11,7);
  const a=15+n,b=10+n,S=a*b;
  const big=11+perm(13,0),small=45+perm(17,9),third=30+perm(19,5);
  const nums=[[big*10000,big/10,5],[small/10000000,small/10,-6],[third+' · 10³',third/10,4]];
  const values=[[(105+perm(21,8)*6)/100,5],[(35+perm(23,0))/10,5],[(15+perm(25,1))/10,-4]];
  const sheets=100+10*n,microns=70+2*n,height=sheets*microns/10000;
  const k=microns<100?-5:-4,c=microns/(microns<100?10:100);
  return [
   ['Mărime și unitate','Masa unei agrafe este '+fmt(g)+' g. Identifică mărimea, valoarea numerică și simbolul unității. Transformă apoi în kilograme.',[
    ['Mărime','masă','', 'Mărimea măsurată este masa.'],
    ['Valoare',g,'','Citește numărul din fața simbolului g.'],
    ['Simbol','g','','Simbolul gramului este g.'],
    ['Masa',g/1000,'kg',fmt(g)+' : 1 000 = '+fmt(g/1000)+' kg.']]],
   ['Transformări','Exprimă în metri fiecare lungime.',[[km,'km',1000],[cm,'cm',.01],[mm,'mm',.001],[um,'µm',.000001]].map(([x,u,f])=>[fmt(x)+' '+u+' =',x*f,'m',fmt(x)+' × '+fmt(f)+' = '+fmt(x*f)+' m.'])],
   ['Aria dreptunghiului','Un dreptunghi are lungimea de '+a+' cm și lățimea de '+b+' cm. Calculează aria.',[
    ['Aria',S,'cm²',a+' × '+b+' = '+S+' cm².'],['Aria',S/10000,'m²',S+' : 10 000 = '+fmt(S/10000)+' m².']]],
   ['Notație științifică','Scrie fiecare număr sub forma a · 10ⁿ, cu 1 ≤ a < 10.',nums.flatMap(([x,v,e])=>{
    const value=typeof x==='string'?x:fmt(x),hint=value+' = '+fmt(v)+' · '+power(e)+'.';
    return [[value+' → a =',v,'',hint],['n =',e,'',hint]];
   })],
   ['Ordin de mărime','Scrie exponentul n al ordinului de mărime 10ⁿ. Justifică mai jos alegerea cu ajutorul pragului √10.',values.map(([v,e],i)=>[
    (i===2?fmt(v*10**e):fmt(v)+' · '+power(e))+' → n =',order(v,e),'',fmt(v)+(v<Math.sqrt(10)?' < ':' ≥ ')+'√10. Ordinul este '+power(order(v,e))+'.'])],
   ['Grosimea unei foi','Un teanc de '+sheets+' foi are grosimea de '+fmt(height)+' cm. Neglijează aerul dintre foi. Calculează grosimea unei foi, apoi scrie valoarea în metri sub forma a · 10ⁿ și determină ordinul ei de mărime.',[
    ['Grosime',microns/1000,'mm',fmt(height)+' × 10 : '+sheets+' = '+fmt(microns/1000)+' mm.'],
    ['Grosime',microns/1e6,'m',fmt(microns/1000)+' : 1 000 = '+fmt(microns/1e6)+' m.'],
    ['a =',c,'',fmt(microns/1e6)+' = '+fmt(c)+' · '+power(k)+'.'],
    ['n =',k,'',fmt(c)+' · '+power(k)+' m.'],
    ['Exponentul ordinului',order(c,k),'',fmt(c)+(c<Math.sqrt(10)?' < ':' ≥ ')+'√10. Ordinul este '+power(order(c,k))+'.']]]
  ];
 }
 const catalog=$('catalog'),tasks=$('tasks'),notes=$('work').querySelector('textarea');
 for(let i=1;i<=32;i++)catalog.add(new Option(i,i));
 const drafts=new Map();
 let active=0,groups=[];
 function element(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 function checkValue(raw,expected){
  const s=raw.trim().normalize('NFC');
  if(!s)return null;
  if(typeof expected==='string')return expected==='g'?s==='g':/^(masă|masa)$/iu.test(s);
  const v=s.replace('−','-').replace(',','.');
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)&&Math.abs(Number(v)-expected)<1e-10;
 }
 function show(n){
  if(active)drafts.set(active,{notes:notes.value,answers:[...tasks.querySelectorAll('input')].map(x=>x.value)});
  active=n;
  $('work').hidden=!n;tasks.replaceChildren();groups=[];$('sheetScore').textContent='';
  if(!n)return;
  const draft=drafts.get(n);
  notes.value=draft?.notes||'';
  $('variant').textContent='Varianta '+n+' · Nr. în catalog '+n;
  let index=0;
  variant(n).forEach(([title,prompt,fields],i)=>{
   const section=element(tasks,'article','');
   element(section,'h3',(i+1)+'. '+title);
   element(section,'p',prompt);
   const fieldsBox=element(section,'div','');fieldsBox.className='fields';
   const checks=fields.map(([name,expected,unit,hint],j)=>{
    const cell=element(fieldsBox,'div',''),label=element(cell,'label',name+' ');
    const input=element(label,'input','');input.type='text';input.autocomplete='off';
    input.value=draft?.answers[index]||'';input.id='task-'+(++index);
    input.setAttribute('aria-label',(i+1)+'. '+title+' · '+(j+1)+' · '+name+' '+unit);
    if(unit)label.append(' '+unit);
    if(typeof expected==='number'){
     input.inputMode='decimal';
     const key=element(cell,'button',expected<0?'±':',');
     key.type='button';key.className='mini';
     key.setAttribute('aria-label',key.textContent==='±'?'Schimbă semnul':'Virgulă zecimală');
     if(expected<0&&!Number.isInteger(expected)){
      const comma=element(cell,'button',',');comma.type='button';comma.className='mini';
      comma.setAttribute('aria-label','Virgulă zecimală');
      comma.onclick=()=>{if(!/[,.]/.test(input.value))input.value=(input.value||'0')+',';input.dispatchEvent(new Event('input'));input.focus()};
     }
     key.onclick=()=>{
      if(key.textContent==='±')input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;
      else if(!/[,.]/.test(input.value))input.value=(input.value||'0')+',';
      input.dispatchEvent(new Event('input'));input.focus();
     };
    }
    const out=element(cell,'output','');out.setAttribute('aria-live','polite');
    input.oninput=()=>{out.textContent='';input.removeAttribute('aria-invalid');$('sheetScore').textContent=''};
    return ()=>{
     const ok=checkValue(input.value,expected);
     out.classList.toggle('bad',!ok);input.setAttribute('aria-invalid',!ok);
     out.textContent=ok===null?'Completează caseta.':(ok?'Corect. ':'Mai verifică. ')+hint;
     return ok;
    };
   });
   const check=element(section,'button','Verifică exercițiul '+(i+1));
   check.onclick=()=>checks.forEach(fn=>fn());
   groups.push(checks);
  });
 }
 catalog.onchange=()=>show(Number(catalog.value));
 $('checkAll').onclick=()=>{
  const results=groups.flat().map(fn=>fn());
  $('sheetScore').textContent=results.filter(Boolean).length+' din '+results.length+' răspunsuri corecte. Casete necompletate: '+results.filter(x=>x===null).length+'. Calculele și justificările se verifică împreună cu profesorul.';
 };
 show(Number(catalog.value));
 // La imprimarea întregii lecții, fără selecție, se include o fișă-model.
 let example=false;
 addEventListener('beforeprint',()=>{if(!active){example=true;show(1);$('variant').textContent='Fișă-model · Varianta 1'}});
 addEventListener('afterprint',()=>{if(example){show(0);example=false}});
})();
