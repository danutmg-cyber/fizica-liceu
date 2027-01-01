'use strict';
(()=>{
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const pages=all('.page'),last=pages.length;
let current=1,zoom=1;
function show(n){
 current=Math.max(1,Math.min(last,n));
 pages.forEach((p,i)=>p.hidden=i+1!==current);
 $('picker').value=current;
 $('progress').value=current;
 $('position').textContent=current+' / '+last;
 all('[data-prev]').forEach(b=>b.disabled=current===1);
 all('[data-next]').forEach(b=>{b.disabled=current===last;b.textContent=current===last?'Final':current===last-1?'Fișa →':'Înainte →'});
 window.scrollTo(0,0);
}
function route(){
 const id=location.hash.slice(1);
 show(id==='sheet'||id==='tema'?last:Number(id.match(/^pagina-(\d+)$/)?.[1])||1);
}
function go(n){
 if(n<1||n>last)return;
 const hash='#'+pages[n-1].id;
 try{history.replaceState(null,'',hash)}catch{location.hash=hash}
 show(n);
}
$('picker').onchange=e=>go(Number(e.target.value));
all('[data-next]').forEach(b=>b.onclick=()=>go(current+1));
all('[data-prev]').forEach(b=>b.onclick=()=>go(current-1));
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,button,summary,a'))return;
 if(e.key==='ArrowRight')go(current+1);
 if(e.key==='ArrowLeft')go(current-1);
});
addEventListener('hashchange',()=>{route(); requestAnimationFrame(()=>window.scrollTo(0,0))});
route();
function resize(delta){
 zoom=Math.min(1.6,Math.max(.9,Math.round((zoom+delta)*10)/10));
 document.body.style.setProperty('--zoom',zoom);
 $('down').disabled=zoom<=.9;$('up').disabled=zoom>=1.6;
}
$('down').onclick=()=>resize(-.1);
$('up').onclick=()=>resize(.1);
$('board').onclick=()=>{$('board').setAttribute('aria-pressed',document.body.classList.toggle('board'))};
const fmt=x=>x.toLocaleString('ro-RO',{useGrouping:false,maximumFractionDigits:12});
if($('rod')){
function ruler(){
 const m=Number($('length').value)/100,scale=Number($('unit').value);
 const width=290*m;
 $('rod').setAttribute('width',width);
 $('marker').setAttribute('d','M'+(30+width)+' 10V103');
 $('numbers').replaceChildren();
 for(let i=0;i<=4;i++){
  const label=document.createElementNS('http://www.w3.org/2000/svg','text');
  label.setAttribute('x',30+i*145);label.setAttribute('y',123);
  label.textContent=fmt(i*scale/2);$('numbers').append(label);
 }
 const unit=$('unit').selectedOptions[0].textContent;
 $('reading').textContent='ℓ = '+fmt(m*scale)+' '+unit;
 $('length').setAttribute('aria-valuetext',$('reading').textContent);
}
$('ticks').setAttribute('d',Array.from({length:41},(_,i)=>'M'+(30+14.5*i)+' 61v'+(i%10===0?32:i%5===0?22:12)).join(''));
$('length').oninput=$('unit').onchange=ruler;ruler();
function power(){
 const a=Number($('coef').value)/100,n=Number($('expo').value);
 $('aVal').textContent=fmt(a);$('nVal').textContent=n;
 $('coef').setAttribute('aria-valuetext',fmt(a));
 const sup=document.createElement('sup');sup.textContent=n;
 $('power').replaceChildren(fmt(a)+' · 10',sup,' = '+fmt(a*10**n));
}
$('coef').oninput=$('expo').oninput=power;power();
}
const number=s=>{
 const raw=s.trim().replace('−','-').replace(',','.');
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw))return null;
 return Number(raw);
};
function button(text,action){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;
}
function numericKeys(input,negative){
 const keys=document.createElement('span');keys.className='controls no-print';
 const change=value=>{input.value=value;input.dispatchEvent(new Event('input'));input.focus()};
 const comma=button(',',()=>{if(!/[,.]/.test(input.value))change((input.value||'0')+',')});
 comma.setAttribute('aria-label','Virgulă zecimală');keys.append(comma);
 if(negative)keys.append(button('±',()=>change(input.value.startsWith('-')?input.value.slice(1):'-'+input.value)));
 input.parentElement.after(keys);
}
all('form[data-key]').forEach(form=>{
 const input=form.querySelector('input'),out=form.querySelector('output');
 numericKeys(input,Number(form.dataset.key)<0);
 input.oninput=()=>out.textContent='';
 form.onsubmit=e=>{
  e.preventDefault();const value=number(input.value);
  const expectedDecimals=form.dataset.decimals;
  const writtenDecimals=(input.value.trim().split(/[.,]/)[1]||'').length;
  const correctValue=value!==null && value===Number(form.dataset.key);
  const correctPrecision=expectedDecimals===undefined || writtenDecimals===Number(expectedDecimals);
  const ok=correctValue && correctPrecision;
  if(correctValue && !correctPrecision){
   out.classList.add('bad');
   out.textContent='Valoarea este corectă. Respectă precizia cerută. Zerourile finale după virgulă sunt semnificative.';
   return;
  }
  out.classList.toggle('bad',!ok);
  out.textContent=value===null?'Scrie o valoare numerică.':(ok?'Corect. ':'Mai încearcă. ')+form.dataset.hint;
 };
});
const quiz=JSON.parse($('questions').textContent);
let q=0,answers=[],draft=[];
function renderQuiz(){
 const item=quiz[q],box=$('quiz'),h=document.createElement('h3'),out=document.createElement('output');
 h.textContent=item.question;out.setAttribute('aria-live','polite');
 box.replaceChildren(h);$('score').textContent='';
 function answer(value){
  answers[q]=value;const ok=value===Number(item.key);
  out.classList.toggle('bad',!ok);
  out.textContent=value==null?'Scrie o valoare numerică.':ok?item.ok:item.wrong;
  $('score').textContent='';
 }
 if(item.options.length){
  const grid=document.createElement('div');grid.className='grid';
  item.options.forEach((text,i)=>{
   const b=button(text,()=>{
    [...grid.children].forEach(x=>x.setAttribute('aria-pressed',x===b));answer(i);
   });
   b.setAttribute('aria-pressed',answers[q]===i);grid.append(b);
  });box.append(grid);
 }else{
  const form=document.createElement('form'),label=document.createElement('label'),input=document.createElement('input');
  form.className='controls';input.type='text';input.inputMode='decimal';input.value=draft[q]||'';
  label.append('Rezultat ',input,' '+(item.unit??(q===4?'m':'mm')));form.append(label);numericKeys(input,false);
  const check=button('Verifică',null);check.type='submit';form.append(check);box.append(form);
  input.oninput=()=>{draft[q]=input.value;answers[q]=undefined;out.textContent='';$('score').textContent=''};
  form.onsubmit=e=>{e.preventDefault();answer(number(input.value))};
 }
 box.append(out);
 if(answers[q]!=null)answer(answers[q]);
 $('qBack').disabled=q===0;$('qNext').textContent=q===7?'Rezultat':'Continuă →';
}
$('qReset').onclick=()=>{q=0;answers=[];draft=[];renderQuiz()};
$('qBack').onclick=()=>{if(q>0){q--;renderQuiz()}};
$('qNext').onclick=()=>{
 if(!quiz[q].options.length&&answers[q]==null)$('quiz').querySelector('form').requestSubmit();
 if(answers[q]==null){$('score').textContent='Completează răspunsul.';return}
 if(q===7)$('score').textContent='Răspunsuri corecte: '+quiz.filter((x,i)=>answers[i]===Number(x.key)).length+' / 8';
 else{q++;renderQuiz()}
};
renderQuiz();
let closed=[];
addEventListener('beforeprint',()=>{
 closed=all('details:not([open])');closed.forEach(d=>d.open=true);
 all('input[type=text],#sheet input,textarea').forEach(x=>{
  const span=document.createElement('span');span.className='printValue';span.textContent=x.value;x.after(span);
 });
});
addEventListener('afterprint',()=>{
 closed.forEach(d=>d.open=false);all('.printValue').forEach(x=>x.remove());document.body.classList.remove('onlySheet');
});
$('printSheet').onclick=()=>{document.body.classList.add('onlySheet');window.print()};
$('printLesson').onclick=()=>{document.body.classList.remove('onlySheet');window.print()};
})();
{
 const print=document.createElement('div');print.id='quizPrint';
 JSON.parse(document.getElementById('questions').textContent).forEach(item=>{
  const line=document.createElement('p');
  line.textContent=item.question+' '+(item.options.length?item.options.join('  /  '):'____________');
  print.append(line);
 });
 document.getElementById('score').after(print);
}
