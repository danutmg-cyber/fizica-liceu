'use strict';
(()=>{
 const main=document.querySelector('main'),pages=[...main.querySelectorAll('.lesson-page')];
 const bar=document.createElement('div');
 bar.className='road-tools no-print';
 bar.innerHTML='<a href="index.html">‹ Cuprins</a><button aria-label="Micșorează textul">A−</button><button aria-label="Mărește textul">A+</button><button aria-pressed="false">Tablă</button>';
 main.prepend(bar);
 let zoom=1;
 const [minus,plus,board]=bar.querySelectorAll('button');
 function size(delta){zoom=Math.max(.85,Math.min(2,zoom+delta));document.documentElement.style.setProperty('--zoom',zoom)}
 minus.onclick=()=>size(-.1);plus.onclick=()=>size(.1);
 board.onclick=()=>board.setAttribute('aria-pressed',document.body.classList.toggle('road-board'));
 const words=/(?<!\p{L})(?:momentul(?: forței)?|brațul(?: forței)?|echilibru(?:l)?(?: stabil| instabil| indiferent| de rotație| de translație)?|centrul de greutate|punctul de susținere|rotație|translație|reazemul|pârghie|lucru(?:l)? mecanic|energie(?:i|a)?(?: mecanică| cinetică| potențială| elastică| gravitațională){0,2}|randamentul|puterea(?: mecanică)?|impulsul(?: total| forței)?|ciocnire(?:a)?|conservarea|variația|sistem(?:ul)? izolat|forț(?:a|ă|ei|ele)(?: normală| elastică| centripetă| de frecare| rezultantă| gravitațională)?|inerți(?:a|e)|mas(?:a|ă|ei)|frecare(?:a)?(?: statică| la alunecare)?|tensiunea|greutatea|alungirea|deformația|efortul unitar|constanta elastică|rezultanta|acțiunea|reacțiunea|sistem(?:ul)? de referință|mișcare[a]?(?: rectilinie| circulară| mecanică| curbilinie)?(?: uniform(?:ă| variată))?|vitez(?:ă|a|ei)(?: scalară| liniară| unghiulară| medie| instantanee| inițială| finală){0,2}|accelerați(?:a|e|ei)(?: centripetă| medie| instantanee)?|vector(?:ul)? de poziție|deplasare(?:a)?|distanț(?:a|ă)(?: totală)?|traiectori(?:a|e)|poziți(?:a|e)(?: inițială| finală)?|timp(?:ul)?(?: de frânare| de oprire| mediu)?|perioad(?:a|ă)|frecvenț(?:a|ă)|raz(?:a|ă)|unghi(?:ul)?|panta|aria|originea|sensul|calculează|determină|compară|explică|reprezintă grafic|transformă|exprimă|află|precizează|identifică|construiește|deduceți|scrie)(?!\p{L})/giu;
 const number=String.raw`\d+(?:[ \u00a0]\d{3})*(?:[.,]\d+)?`;
 const symbol=String.raw`(?:Δ?[a-zA-Zπνωφταθ][⃗₀-₉ₘₓᵧₑ²³]*)`;
 const atom=String.raw`(?:(?:\([^()\n]{1,48}\)|\[[^\[\]\n]{1,80}\])(?:Δt|τ|t)?|(?:${number})?(?:${symbol}){1,4}|${number}[²³]?)`;
 const product=String.raw`[−-]?${atom}(?:\s*[·×]\s*${atom})*(?:\s+(?:cm|km|m|s|rad)\b(?!/))?`;
 const ratio=new RegExp(String.raw`(?<![\p{L}\d₀-₉])(${product})\s*\/\s*(${product})(?![\p{L}\d₀-₉])`,'gu');
 const unit=/^(?:km|cm|mm|m|rad|rot)\s*\/\s*(?:h|min|s²?)$/;
 function fraction(top,bottom){
  const el=document.createElement('span');
  el.className='raport';
  for(const part of [top,bottom]){
   const cell=document.createElement('span');
   if(typeof part==='string')cell.append(format(part,false));else cell.append(part);
   el.append(cell);
  }
  el.setAttribute('role','math');
  el.setAttribute('aria-label',el.firstChild.textContent+' supra '+el.lastChild.textContent);
  return el;
 }
 function format(s,bold){
  const frag=document.createDocumentFragment();
  function prose(t){
   let i=0;
   if(bold)for(const m of t.matchAll(words)){
    const b=document.createElement('strong');
    b.textContent=m[0];frag.append(t.slice(i,m.index),b);i=m.index+m[0].length;
   }
   frag.append(t.slice(i));
  }
  let i=0;
  for(const m of s.matchAll(ratio)){
   if(/^(?:J\/s|kg·m\/s)$/.test(m[0])||/^(?:N|kg|m²)\/(?:m²?|kg²?|s²?)$/.test(m[0])||/(?:^|\s)(?:km|cm|mm|m|rad|rot)\/(?:min|h|s²?)(?:\s|$)/.test(m[0])||unit.test(m[0])||/^(?:m|km|cm|mm|rot|rad)\/|^\d+\/(?:19|20)\d\d/.test(m[0]))continue;
   prose(s.slice(i,m.index));frag.append(fraction(m[1],m[2]));i=m.index+m[0].length;
  }
  prose(s.slice(i));return frag;
 }
 const groups=[[1,3,'Măsurări'],[4,8,'Cinematică'],[9,16,'Dinamică'],[17,22,'Energie și impuls'],[23,29,'Echilibru mecanic'],[30,30,'Mecanică cerească'],[31,38,'Fluide']];
 const group=n=>groups.findIndex(([first,last])=>first<=n&&n<=last);
 if(!pages.length){
  const nr=document.querySelector('#nr'),menu=document.querySelector('#unit'),tasks=document.querySelector('#tasks'),score=document.querySelector('#score'),status=document.querySelector('#status');
  groups.forEach(([first,last,name],i)=>menu.add(new Option(name+' · '+(first===last?first:first+'–'+last),i)));
  const start=Number(location.hash.slice(1));
  menu.selectedIndex=Math.max(0,group(start));
  let fields=[];
  function render(){
   const [first,last,name]=groups[menu.selectedIndex],n=nr.valueAsNumber;
   const target=group(start)===menu.selectedIndex?start:first;
   document.querySelector('#back').href='index.html#pagina-'+target;
   tasks.replaceChildren();score.textContent='';fields=[];
   document.querySelector('#work').hidden=true;
   if(!Number.isInteger(n)||n<1||n>32){status.textContent='Introdu un număr întreg între 1 și 32.';return}
   const data=window.recapTasks(n);
   document.querySelector('#work').hidden=false;
   status.textContent=name+' · Nr. '+n+' din catalog. Răspunsurile sunt păstrate local în acest browser.';
   for(let i=first;i<=last;i++){
    const [statement,...rows]=data[i-1];
    const section=document.createElement('section');
    section.className='task';section.id='ex-'+i;
    section.innerHTML='<h2><a href="index.html#pagina-'+i+'">Problema '+i+'</a></h2><p></p>';
    section.querySelector('p').append(format(statement,true));
    for(const [j,[label,value,hint]] of rows.entries()){
     const key='recap-ix-v1-'+n+'-'+i+'-'+j;
     const input=document.createElement('input'),out=document.createElement('output'),row=document.createElement('label');
     try{input.value=localStorage.getItem(key)||''}catch{}
     input.oninput=()=>{
      out.textContent='';score.textContent='';
      try{localStorage.setItem(key,input.value)}catch{status.textContent='Salvarea locală nu este disponibilă.'}
     };
     row.append(label+' ',input);section.append(row,out);fields.push({input,value,hint,out});
    }
    tasks.append(section);
   }
   document.querySelector('#focus').textContent='Mergi la exercițiul '+target;
   document.querySelector('#focus').onclick=()=>document.getElementById('ex-'+target).scrollIntoView();
  }
  nr.oninput=menu.onchange=render;
  document.querySelector('#check').onclick=()=>{
   let correct=0;
   for(const {input,value,hint,out} of fields){
    const s=input.value.trim().replace(',','.').replace('−','-');
    const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(Number(s)-value)<=.005000001;
    if(ok)correct++;
    out.textContent=ok?'✓ Corect':s?'Reîncearcă. '+hint:'Completează răspunsul.';
   }
   score.textContent=correct+' din '+fields.length+' răspunsuri corecte.';
  };
  document.querySelector('#print').onclick=()=>window.print();
  render();return;
 }
 const catalog=document.getElementById('catalog9');
 const direct=document.createElement('a');
 direct.className='lesson-button direct';direct.href='fise.html';direct.textContent='Fișe individuale · 1–32';
 // Keep the chapter header and navigation as the only two grid items.
 const actions=document.createElement('div');
 actions.append(direct);
 catalog.querySelector('.cards').prepend(actions);
 for(const [i,page] of pages.entries()){
  const solution=page.querySelector('.problem-solution');
  const box=document.createElement('details');
  box.className='worked';
  box.innerHTML='<summary>Vezi rezolvarea pas cu pas</summary>';
  solution.before(box);box.append(solution);
  const title=solution.querySelector('h3');
  if(title)title.hidden=true;
  const link=document.createElement('div');
  link.className='tema';
  link.innerHTML='<h3>Temă pentru acasă · '+groups[group(i+1)][2]+'</h3><a class="lesson-button" href="fise.html#'+(i+1)+'">Fișă individuală · exercițiul '+(i+1)+'</a>';
  box.after(link);
  for(const p of page.querySelectorAll('.problem-statement p,.problem-solution p')){
   if(p.children.length)continue;
   p.classList.add('road-row');
   const s=p.textContent;
   if(/^[a-zA-Zα-ωΔ][₀-₉ₐ-ₜ²³]*\s*[=≈]/.test(s))p.classList.add('calc');
   p.replaceChildren(format(s,true));
  }
 }
 let states=[];
 window.addEventListener('beforeprint',()=>{states=[...main.querySelectorAll('details')].map(e=>[e,e.open]);states.forEach(([e])=>e.open=true)});
 window.addEventListener('afterprint',()=>states.forEach(([e,open])=>e.open=open));
 for(const n of [4,9,22]){
  const page=pages[n-1],sim=document.createElement('div');
  sim.className='demo no-print';
  page.querySelector('.worked').before(sim);
  const title={4:'Compară cele două lifturi la aceeași decelerație de 10 m/s².',9:'Ce se întâmplă dacă B își menține viteza chiar și după oprirea lui A?',22:'Urmărește transferul dintre energia potențială și cea cinetică. Ia g = 10 m/s².'}[n];
  sim.innerHTML='<h3>Explorează</h3><p>'+title+'</p><svg viewBox="0 0 520 230" role="img" aria-label="'+title+'"></svg><div class="reading"></div><input type="range" min="0" max="1000" value="0" aria-label="Timpul simulat"><button>Pornește</button> <button>De la început</button>';
  const svg=sim.querySelector('svg'),slider=sim.querySelector('input'),[play,reset]=sim.querySelectorAll('button');
  let frame=0;
  const end=n===4?.8:n===9?110/15:Math.sqrt(.2);
  const fmt=x=>Number(x.toFixed(3)).toLocaleString('ro');
  const label=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#133a5c" font-size="16">${s}</text>`;
  const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
  function draw(){
   const t=end*slider.value/1000;
   let g='',lines=['t = '+fmt(t)+' s'];
   if(n===4){
    for(const [x,v] of [[150,4],[365,8]]){
     const u=Math.min(v/10,t),h=v*u-5*u*u;
     g+=rect(x-34,16,68,181,'#d4e4ee')+rect(x-28,159-42*h,56,36,'#157694')+label(x,219,v+' m/s');
     lines.push('Înălțime '+(v===4?'A':'B')+' = '+fmt(h)+' m');
    }
   }else if(n===9){
    const u=Math.min(4,t),a=20*u-2.5*u*u,b=150-15*t,X=50+2.8*a,Y=50+2.8*b;
    g=rect(6,87,508,62,'#354861')+rect(X-38,102,38,28,'#78d8ea')+rect(Y,102,38,28,'#ffb25d')+label(X-19,74,'A')+label(Y+19,74,'B')+label(260,177,t<4?'A frânează':+slider.value===1000?'Întâlnire':'A este oprit');
    lines.push('Distanța dintre automobile = '+fmt(b-a)+' m','Viteza lui A = '+fmt(20-5*u)+' m/s');
   }else{
    const h=Math.max(0,1-5*t*t);
    g=rect(30,196,460,5,'#527791')+`<circle cx="110" cy="${183-150*h}" r="12" fill="#166e8d"/>`+rect(260,196-150*h,55,150*h,'#158471')+rect(375,46+150*h,55,150*(1-h),'#275db3')+label(287,219,'Potențială')+label(403,219,'Cinetică');
    lines.push('h = '+fmt(h)+' m','Eₚ = '+fmt(h)+' J','E꜀ = '+fmt(1-h)+' J');
   }
   svg.innerHTML=g;sim.querySelector('.reading').textContent=lines.join('\n');
  }
  function stop(){cancelAnimationFrame(frame);frame=0;play.textContent='Pornește'}
  play.onclick=()=>{
   if(frame)return stop();
   if(+slider.value===1000)slider.value=0;
   const duration=Math.max(4,end),start=performance.now()-slider.value*duration;
   play.textContent='Pauză';
   function tick(now){slider.value=Math.min(1000,(now-start)/duration);draw();if(+slider.value===1000)stop();else frame=requestAnimationFrame(tick)}
   frame=requestAnimationFrame(tick);
  };
  slider.oninput=()=>{stop();draw()};reset.onclick=()=>{stop();slider.value=0;draw()};
  new MutationObserver(()=>{if(page.hidden||!catalog.hidden)stop()}).observe(page,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('hashchange',stop);draw();
 }
})();
