'use strict';
window.antrenament = function(box,l,n,fisa=false){
 const u=n+3,t=2+n%4,a=1+n%3,r=n+1,v=u+a*t,d=u*t+a*t*t/2;
 // Cele două valori pentru un multiplu al lui π, înainte de rotunjirea finală.
 const cuPi=factor=>[factor*3.14,factor*Math.PI];
 const accepta=(raspuns,referinta)=>{
  const valori=Array.isArray(referinta)?referinta:[referinta];
  return valori.some(v=>Math.abs(raspuns-v)<=.005000001);
 };
 const problems={
 6:[`Un tren se deplasează cu ${u} m/s față de sol. Un elev merge în tren cu 1 m/s în același sens timp de ${t} s.`,
 ['Viteza față de sol (m/s)',u+1,'Adună vitezele.'],['Drumul față de sol (m)',(u+1)*t,'(v + 1) · t'],['Drumul față de tren (m)',t,'1 · t']],
 7:[`Pleci din x = −${r} m, ajungi la +${u} m și revii la origine.`,
 ['Prima deplasare Δx (m)',r+u,'x₂ − x₁'],['Deplasarea totală Δx (m)',r,'0 − x₁'],['Distanța totală (m)',r+2*u,'Adună lungimile celor două segmente.']],
 8:[`Un biciclist parcurge ${u*t} m spre est, apoi ${t} m spre vest. Tot traseul durează ${t} s. Estul este sensul pozitiv.`,
 ['Deplasarea Δx (m)',(u-1)*t,'Scade drumul spre vest.'],['Viteza medie pe axă (m/s)',u-1,'Δx / Δt'],['Viteza scalară medie (m/s)',u+1,'d / Δt']],
 9:[`În ${t} s viteza crește uniform de la ${u} la ${v} m/s.`,
 ['Δv (m/s)',a*t,'v − v₀'],['Accelerația medie (m/s²)',a,'Δv / Δt'],['Viteza după 1 s (m/s)',u+a,'v₀ + a · 1 s']],
 10:[`La intervale de 1 s, pozițiile unui mobil în MRUV sunt 0, ${u}, ${2*u+2} m.`,
 ['Primul drum (m)',u,'x₁ − x₀'],['Al doilea drum (m)',u+2,'x₂ − x₁'],['Poziția la 3 s (m)',3*u+6,'Drumul în fiecare secundă crește cu aceeași cantitate.']],
 11:[`Un tren pornește din x₀ = −${u} m cu viteza constantă +${u} m/s.`,
 ['Momentul trecerii prin origine (s)',1,'Pune x = 0.'],[`Poziția la ${t} s (m)`,u*(t-1),'x₀ + vt'],[`Distanța în ${t} s (m)`,u*t,'|v| · t']],
 12:[`Dreapta x(t) trece prin (0 s, ${u} m) și (${t} s, ${u-u*t} m).`,
 ['Panta (m/s)',-u,'Δx / Δt'],['Poziția la 2 s (m)',-u,'x₀ + 2v'],[`Aria geometrică între v(t) și axa timpului în primele ${t} s (m)`,u*t,'|v| · t']],
 13:[`Pe un traseu de ${u} m se măsoară timpii ${t-1}, ${t}, ${t+1} s.`,
 ['Timp mediu (s)',t,'Suma împărțită la trei'],['Viteza estimată (m/s)',u/t,'d / t mediu'],['Aceeași viteză (km/h)',3.6*u/t,'Înmulțește rezultatul nerotunjit cu 3,6.']],
 14:[`Un șofer frânează uniform de la ${v} m/s cu a = −${a} m/s².`,
 [`Viteza după ${t} s (m/s)`,u,'v₀ + at'],['Timp până la oprire (s)',v/a,'−v₀ / a'],['Distanța de frânare (m)',v*v/(2*a),'v₀² / (2|a|)']],
 15:[`x₀ = −${r} m, v₀ = ${u} m/s, a = ${a} m/s². Calculează la t = ${t} s.`,
 ['Deplasarea (m)',d,'v₀t + at²/2'],['Poziția (m)',d-r,'x₀ + Δx'],['Viteza (m/s)',v,'v₀ + at']],
 16:[`Pe graficul v(t), o dreaptă unește (0 s, ${u} m/s) și (${t} s, ${v} m/s).`,
 ['Panta (m/s²)',a,'Δv / Δt'],['Viteza medie (m/s)',(u+v)/2,'(v₀ + v) / 2'],['Aria trapezului (m)',d,'Viteza medie înmulțită cu durata']],
 17:[`O roată efectuează ${u} rotații uniforme în ${u*t} s.`,
 ['Perioada (s)',t,'Δt / N'],['Frecvența (Hz)',1/t,'1 / T'],['Unghiul total (rad)',cuPi(2*u),'2πN']],
 18:[`Un disc se rotește uniform cu ω = ${u} rad/s. φ₀ = 1 rad, R = ${r} cm.`,
 [`Δφ în ${t} s (rad)`,u*t,'ωt'],['Coordonata unghiulară finală fără reducere (rad)',1+u*t,'φ₀ + Δφ'],['Viteza la periferie (cm/s)',u*r,'ωR']],
 19:[`Un mobil descrie uniform un cerc cu R = ${r} m și v = ${2*r} m/s.`,
 ['ω (rad/s)',2,'v / R'],['Accelerația centripetă (m/s²)',4*r,'v² / R'],['Accelerația la viteză dublă, aceeași rază (m/s²)',16*r,'Înlocuiește v cu 2v.']],
 20:[`Pentru 10 rotații uniforme se măsoară ${u} s. Raza este ${r} cm.`,
 ['Perioada (s)',u/10,'Δt / N'],['Frecvența (Hz)',10/u,'N / Δt'],['Viteza liniară (cm/s)',cuPi(20*r/u),'2πR / T']],
  '20c':[`Un mobil pleacă din repaus, accelerează cu ${a} m/s² timp de ${u} s, apoi continuă uniform încă 2 s.`,
 ['Viteza la schimbarea regimului (m/s)',a*u,'at'],['Primul drum (m)',a*u*u/2,'at² / 2'],['Drumul total (m)',a*u*u/2+2*a*u,'Adaugă drumul în MRU.']]
 };
 const [q,...rows]=problems[l];
 box.innerHTML=`<h2>${fisa?'Autoverificare suplimentară · nr. '+n:'Exersează · seria '+n}</h2><p>${q}</p><small>Rotunjește doar rezultatele finale la două zecimale.${[17,20].includes(Number(l))?' Poți folosi π ≈ 3,14 sau tasta π a calculatorului.':''}</small>${rows.map(([label])=>`<label class="kin-row">${label}<input type="text" autocomplete="off"><span aria-live="polite"></span></label>`).join('')}<button type="button">Verifică</button> ${fisa?'':'<button type="button">Altă serie</button>'}`;
 const inputs=[...box.querySelectorAll('input')];
 inputs.forEach(el=>el.oninput=()=>el.nextElementSibling.textContent='');
 box.querySelector('button').onclick=()=>inputs.forEach((el,i)=>{
 const s=el.value.trim().replace(',','.').replace('−','-');
 const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&accepta(Number(s),rows[i][1]);
 el.nextElementSibling.textContent=ok?'✓ Corect':s?'Reîncearcă. '+rows[i][2]:'Completează.';
 });
 if(!fisa)box.lastElementChild.onclick=()=>window.antrenament(box,l,n%32+1);
};
