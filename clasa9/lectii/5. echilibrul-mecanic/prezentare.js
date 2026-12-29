'use strict';
(()=>{
 const main=document.querySelector('main');
 let bar=main.querySelector('.kin-bar');
 if(!bar){
  bar=document.createElement('div');
  bar.className='kin-bar no-print';
  bar.innerHTML='<button type="button" aria-label="Micșorează textul">A−</button><button type="button" aria-label="Mărește textul">A+</button><button type="button" aria-pressed="false">Tablă</button>';
  main.prepend(bar);
 }
 const oldToggle=document.getElementById('mcu-board-toggle');
 if(oldToggle)oldToggle.hidden=true;
 let zoom=1,board=false;
const [minus,plus,toggle]=bar.querySelectorAll('button');
function scale(){
 document.documentElement.style.setProperty('--kin-size',zoom);
 document.body.classList.toggle('kin-board',board);
 if(oldToggle)document.body.classList.toggle('mcu-board',board);
 toggle.setAttribute('aria-pressed',board);
 window.dispatchEvent(new Event('resize'));
}
minus.onclick=()=>{zoom=Math.max(.85,zoom-.1);scale()};
plus.onclick=()=>{zoom=Math.min(2,zoom+.1);scale()};
toggle.onclick=()=>{board=!board;scale()};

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
 const skip='svg,math,script,style,select,button,textarea,a,nav,footer,.raport,.vector-preview,.kin-bar,.controls,.identity';
 // Keep quantities in prose. Display complete equalities and ratios on their own line.
 const term=String.raw`(?:(?:Δ?[avtxyrdRVTNsSmhfkπνωφατθμσΓεgGFKEplLWPηJuMbG][⃗₀-₉ₘₓᵧₑ²³]*){1,4}(?:_cp|_oprire)?|[×·+−≈=/±°()²³√-]|\[|\])`;
 const mathRun=new RegExp(String.raw`(?<![\p{L}\d])(?:(?:km|cm|mm|min|rad|rot|Hz|total|med|cp|m/s²?|km/h|kg|MPa|Pa|N/kg|N/m²?|kg·m/s|N·s)(?!\p{L})|\d+(?:[.,]\d+)?|[×·+−≈=/±°()²³√-]|(?:${term})(?!\p{L})|[ \u00a0])+`,'gu');
 function layout(node){
  const parent=node.parentElement;
  if(!parent||parent.closest(skip+',.calcul,.formula,.kin-rule,.formule,.kin-data,.kin-row')||!parent.closest('p,li,blockquote,legend,.note,.model-item'))return;
  const s=node.data;
  if(!/[=≈/]/.test(s))return;
  const out=document.createDocumentFragment();
  let end=0;
  for(const match of s.matchAll(mathRun)){
   const value=match[0].trim().replace(/\s+\($/,'');
   if(/[+−×·√(-]$/.test(value)||value.split('(').length!==value.split(')').length)continue;
   if(!value||!/[=≈/]/.test(value)||/^[=≈/]|[=≈/]$/.test(value))continue;
   if(!/[=≈]/.test(value)&&(!value.replace(/(?:km|cm|mm|m|rad|rot)\/(?:min|h|s²?)/g,'').includes('/')||value.includes('și/sau')))continue;
   if(/\d+\/20\d\d/.test(value))continue;
   const start=match.index+match[0].indexOf(value);
   const block=document.createElement('span');
   block.className='calcul';block.setAttribute('role','paragraph');
   block.textContent=value;
   const between=s.slice(end,start);
   if(end&&/^[ ,;]*(?:și|iar)?[ ,;]*$/.test(between)){
    out.lastChild.append(' , ',...block.childNodes);
   }else out.append(between,block);
   end=start+value.length;
   if(s[end]==='.'&&!/\d/.test(s[end+1]||''))end++;
  }
  if(end){out.append(s.slice(end).replace(/^[,;]\s*/,' '));node.replaceWith(out)}
 }
 function decorate(root){
  if(!root.closest||!root.isConnected||root.closest(skip))return;
  // Preserve vector arrows and subscripts that already have their own markup.
  for(const v of root.querySelectorAll('span.v,sub')){
   const after=v.nextSibling;
   if(!after||after.nodeType!==3||v.closest(skip))continue;
   if(v.matches('.v')&&/^\s*\/Δt/.test(after.data)){
    after.data=after.data.replace(/^\s*\/Δt/,'');
    v.replaceWith(fraction(v.cloneNode(true),'Δt'));
   }else if(v.textContent==='total'&&v.previousSibling?.nodeType===3&&/d$/.test(v.previousSibling.data)&&/^\s*\/\s*Δt$/.test(after.data)&&after.nextSibling?.textContent==='total'){
    v.previousSibling.data=v.previousSibling.data.slice(0,-1);
    after.nextSibling.remove();after.remove();v.replaceWith(fraction('d total','Δt total'));
   }
  }
  const paragraphs='section p,article p,blockquote,ol.solution>li,.model-item p,#tasks li,.kin-row';
  const items=[...root.querySelectorAll(paragraphs)];
  if(root.matches(paragraphs))items.unshift(root);
  for(const p of items){
   if(p.closest(skip)||p.matches('.enunt,.small,.number-feedback,:empty')||p.querySelector('svg,img,button,textarea'))continue;
   if(p.matches('p:not([id])')&&!p.children.length){
    const sentences=p.textContent.trim().split(/(?<=[.!?])\s+(?=[A-ZĂÎȘȚ])/u);
    if(sentences.length>1){
     for(const sentence of sentences.slice(0,-1)){
      const part=p.cloneNode(false);part.textContent=sentence;part.classList.add('enunt');p.before(part);
     }
     p.textContent=sentences.at(-1);
    }
   }
   p.classList.add('enunt');
  }
  const raw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const runs=[];
  while(raw.nextNode())runs.push(raw.currentNode);
  runs.forEach(layout);
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
   const parent=node.parentElement;
   if(!parent||parent.closest(skip)||!parent.closest('main,section,article,#worksheet'))continue;
   const bold=!parent.closest('strong,b,h1,h2,h3,h4,summary,.formula,.kin-rule')&&!!parent.closest('.enunt,li,legend,label,td,.note');
   const s=node.data;
   if(!s.includes('/')&&!bold)continue;
   const f=format(s,bold);
   if(f.childElementCount)node.replaceWith(f);
  }
 }
 const observer=new MutationObserver(records=>{
  observer.disconnect();
  const roots=new Set();
  for(const record of records)for(const n of record.addedNodes){
   if(n.nodeType===1)roots.add(n);
   else if(n.nodeType===3&&n.parentElement)roots.add(n.parentElement);
  }
  for(const root of roots)decorate(root);
  listen();
 });
 function listen(){observer.observe(document.body,{childList:true,subtree:true})}
 decorate(document.body);listen();
})();
