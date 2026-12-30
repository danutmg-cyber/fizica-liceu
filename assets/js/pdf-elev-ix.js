// pdf-elev-ix — pregătire locală pentru imprimare
(() => {
 const kind=document.currentScript.dataset.kind
 const q=s=>document.querySelector(s)
 // Blochează trimiterea implicită a formularelor, inclusiv la apăsarea Enter.
 document.addEventListener('submit',event=>event.preventDefault())
 const style=document.createElement('style')
 style.textContent=`
 .ix-copy{display:none!important}
 .ix-save{display:block;max-width:100%;margin:1em auto;padding:.7em 1em;color:white;background:#075985;border:0;border-radius:.6em;cursor:pointer;font:inherit}
 @media print{
 @page{size:A4}
 .ix-save,.ix-original{display:none!important}
 .ix-copy{display:block!important;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;max-width:100%;color:#111;line-height:1.35}
 .ix-credit{font-size:8pt;text-align:right}
 .ix-copy:not(.ix-credit){border-bottom:1px solid #789;padding:2pt;min-height:1em}
 .ix-form footer,.ix-form main>a:first-child{display:none!important}
 .ix-form label,.ix-form tr{break-inside:avoid}
 .ix-guided main,.ix-guided section[id^="pagina-"]{display:block!important;opacity:1!important;visibility:visible!important;height:auto!important;overflow:visible!important;width:100%!important;max-width:none!important}
 .ix-guided nav,.ix-guided button,.ix-guided .no-print,.ix-guided #tema,.ix-guided #observa,.ix-guided #exerseaza,.ix-guided aside{display:none!important}
 .ix-guided svg,.ix-guided img{max-width:100%!important;max-height:90mm!important}
 .ix-guided *{font-size:11pt!important}
 .ix-guided h2{break-after:avoid;font-size:14pt!important}
 }`
 document.head.append(style)
 function button(anchor,title,fn){
  const b=document.createElement('button')
  b.type='button'; b.className='ix-save'; b.textContent=title;b.onclick=fn;anchor.after(b)
 }
 if(kind==='test'&&q('#checkTest')&&q('#testScore')){
  const label=document.createElement('label')
  const box=document.createElement('input')
  box.type='checkbox'
  label.append(box,' Include baremul și rezolvările în PDF')
  q('#testScore').after(label)
  const score=document.createElement('p')
  score.className='ix-copy ix-credit'
  q('.lesson-page h1').after(score)
  style.textContent+='@media print{body.ix-no-key details.problem-solution{display:none!important}}'
  addEventListener('beforeprint',()=>{
   document.body.classList.toggle('ix-no-key',!box.checked)
   score.textContent=q('#testScore').textContent
  })
  addEventListener('afterprint',()=>document.body.classList.remove('ix-no-key'))
 }
 if(kind==='lab'){
  const title=q('h1')
  if(!title)return
  const paper=document.createElement('article')
  paper.id='ix-paper'
  style.textContent+=`
   #ix-paper{display:none!important}
   @media print{
    body.ix-blank>*:not(#ix-paper){display:none!important}
    body.ix-blank #ix-paper{display:block!important;background:white;color:#123;font:11pt/1.35 Arial,sans-serif}
    #ix-paper h2{font-size:15pt;margin:0 0 4mm}
    #ix-paper p{margin:2mm 0;color:#123;font-size:11pt}
    #ix-paper div{border-bottom:1px solid #999;height:8mm}
    #ix-paper table{width:100%;table-layout:fixed;min-width:0;border-collapse:collapse;display:table}
    #ix-paper td{border:1px solid #789;height:9mm;padding:2px;color:#123;font-size:10pt;background:white}
   }`
  const add=(tag,text='')=>{
   const el=document.createElement(tag);el.textContent=text;paper.append(el);return el
  }
  add('p','Clasa a IX-a · Fișă de experiment')
  add('h2',title.textContent.trim())
  add('p','Elev ______________________________   Clasa ______   Nr. ____   Data __________')
  const lines=n=>{for(let i=0;i<n;i++)add('div')}
  add('p','1. Ce urmărești să determini?');lines(1)
  add('p','2. Materiale, instrumente și reguli de siguranță');lines(2)
  add('p','3. Descrie pe scurt etapele măsurării.');lines(3)
  add('p','4. Notează mărimile și unitățile în capul tabelului.')
  const table=add('table')
  for(let i=0;i<=6;i++){
   const row=table.insertRow()
   for(let j=0;j<5;j++)row.insertCell().textContent=j?'':i||'Nr.'
  }
  add('p','5. Calcule, rezultate și surse de eroare');lines(3)
  add('p','6. Ce concluzie desprinzi din măsurători?');lines(2)
  document.body.append(paper)
  button(title,'Fișă necompletată · Salvează ca PDF',()=>{
   document.body.classList.add('ix-blank');window.print()
  })
  addEventListener('afterprint',()=>document.body.classList.remove('ix-blank'))
 }
 if(kind==='guided'){
  document.body.classList.add('ix-guided')
  button(q('h1'),'Test explicat · Salvează ca PDF',()=>window.print())
 }
 if(kind==='sheet'&&!q('#printSheet')){
  document.body.classList.add('ix-form')
  if(q('footer')&&q('h1')){
   const credit=document.createElement('div')
   credit.className='ix-copy ix-credit';credit.textContent=q('footer').textContent;q('h1').before(credit)
  }
 }
 function cleanup(){
  document.querySelectorAll('.ix-original').forEach(e=>e.classList.remove('ix-original'))
  document.querySelectorAll('.ix-copy:not(.ix-credit)').forEach(e=>e.remove())
 }
 addEventListener('afterprint',cleanup)
 addEventListener('beforeprint',()=>{
  cleanup()
  const selector=kind==='sheet'&&q('#nr')?'#tasks input,#tasks textarea':kind==='test'?'.answer-box input,.answer-box select,#problems input,.test-page textarea':''
  if(!selector)return
  document.querySelectorAll(selector).forEach(e=>{
   if(['hidden','radio','checkbox','button'].includes(e.type))return
   const span=document.createElement('span')
   span.className='ix-copy';span.textContent=e.selectedOptions?.[0]?.textContent||e.value||'____________'
   e.classList.add('ix-original');e.after(span)
  })
 })
})()
