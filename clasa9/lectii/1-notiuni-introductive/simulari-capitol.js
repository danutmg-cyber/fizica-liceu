'use strict';
(()=>{
 const id=x=>document.getElementById(x),a=id('r0'),b=id('r1'),plot=id('plot');
 const fmt=x=>x.toLocaleString('ro-RO',{maximumFractionDigits:4});
 const line=(x,y,X,Y,color='#193857',w=3)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="${w}"/>`;
 const text=(x,y,s,color='#123555')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="system-ui" font-size="21">${s}</text>`;
 const point=(x,y,c='#1853a9')=>`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`;
 const teal='#007269',blue='#1853a9',orange='#a03c18';
 let frame;
 function draw(time){
  const n=Number(document.body.dataset.lesson),x=Number(a.value);
  if(n===2)b.max=x;
  const y=Number(b.value);
  let svg='',result='',units=['',''];
  if(n===2){
   const X=35+430*y/x;
   svg+=line(35,110,465,110);
   for(let i=0;i<=x;i++)svg+=line(35+i*430/x,110,35+i*430/x,i===0||i===x?162:136);
   svg+=text(35,192,'4')+text(465,192,'5')+text(250,186,'cm')+line(X,24,X,95,orange,6)+`<path d="M${X-11} 84h22l-11 24Z" fill="${orange}"/>`;
   result='d ≈ '+fmt(1/x)+' cm. Citirea este 4 + '+y+' / '+x+' ≈ '+fmt(4+y/x)+' cm.';
  }else if(n===3){
   units=[' km/h',' s'];
   const t=time??y;
   for(const [speed,Y,col] of [[x/3.6,52,blue],[20,121,teal]]){
    const c=36+speed*t*1.42;
    svg+=line(36,Y,462,Y,'#c4d2e0',6)+line(36,Y,c,Y,col,6)+`<g transform="translate(${c} ${Y})"><path d="M-23-7V-21L-10-24L-3-34H10L17-21L24-17V-7Z" fill="${col}"/><circle cx="-13" cy="-7" r="6"/><circle cx="14" cy="-7" r="6"/></g>`;
   }
   for(let i=0;i<4;i++)svg+=text(36+142*i,166,i*100+' m');
   result='După '+fmt(Math.round(t*10)/10)+' s, albastru: '+fmt(x/3.6*t)+' m. Verde: '+fmt(20*t)+' m.';
  }else if(n===4){
   units=[' g',' g'];
   const pos=v=>250+13*(v-200);
   svg=line(250,10,250,146,teal,4);
   [-1,.5,0,1,-.5].forEach((v,i)=>{const z=200+x+y*v;svg+=point(pos(z),22+i*27,blue)});
   svg+=line(42,151,458,151);
   for(let i=-1;i<=1;i++)svg+=text(250+156*i,185,(200+12*i)+' g');
   result='Media: '+(200+x)+' g. Corecția: '+(-x)+' g. După corectare: 200 g.';
  }else{
   units=[' cm',' cm'];
   const pos=v=>35+v*4.3;
   svg=line(35,136,465,136);
   for(let i=0;i<=100;i+=20)svg+=line(pos(i),130,pos(i),145)+text(pos(i),175,i);
   svg+=line(pos(x-y),86,pos(x+y),86,teal,12)+point(pos(x),86,orange);
   for(const z of [x-y,x+y])svg+=line(pos(z),65,pos(z),131,teal,3);
   svg+=text(250,35,'['+(x-y)+' cm, '+(x+y)+' cm]',teal);
   result='Lățime: '+2*y+' cm. Incertitudine relativă: '+fmt(y/x*100)+' %.';
  }
  plot.innerHTML=svg;id('result').textContent=result;
  [x,y].forEach((v,i)=>id('v'+i).textContent=v+units[i]);
 }
 function refresh(){cancelAnimationFrame(frame);draw()}
 a.oninput=b.oninput=refresh;refresh();
 if(document.body.dataset.lesson==='3'){
  const play=document.createElement('button');play.textContent='Pornește cursa';play.className='no-print';
  b.after(play);play.onclick=e=>{
   e.preventDefault();cancelAnimationFrame(frame);
   const start=performance.now(),end=+b.value;
   function step(now){
    const elapsed=Math.min(end,(now-start)/1000);
    draw(elapsed);
    if(elapsed<end)frame=requestAnimationFrame(step);
   }
   frame=requestAnimationFrame(step);
  };
  window.addEventListener('beforeprint',refresh);
 }
})();
