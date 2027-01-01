'use strict';
window.antrenament=function(box,l,n,fisa=false){
 const m=n+1,a=2+n%4,F=m*a,k=100*m,r=m+1;
 const problems={
 21:[`Un cărucior de ${m} kg se deplasează cu ${a} m/s pe o pistă orizontală. Forțele se echilibrează timp de 5 s.`,
 ['Rezultanta (N)',0,'Forțele se compensează.'],['Viteza finală (m/s)',a,'Viteza rămâne constantă.'],['Distanța (m)',5*a,'Înmulțește viteza cu timpul.']],
 22:[`Un corp de ${m} kg pornește din repaus sub acțiunea unei rezultante constante de ${F} N.`,
 ['Accelerația (m/s²)',a,'F / m'],['Viteza la 3 s (m/s)',3*a,'a · t'],['Drumul în 3 s (m)',4.5*a,'at² / 2']],
 23:[`Două patinatoare de ${m+40} kg și ${2*(m+40)} kg se împing reciproc. Prima exercită asupra celei de-a doua o forță orizontală de ${(m+40)*a} N spre dreapta. Neglijează frecarea. Alege dreapta ca sens pozitiv.`,
 ['Forța asupra primei patinatoare pe axă (N)',-(m+40)*a,'Schimbă semnul forței.'],['Prima accelerație pe axă (m/s²)',-a,'Împarte reacțiunea la prima masă.'],['A doua accelerație pe axă (m/s²)',a/2,'Împarte acțiunea la a doua masă.']],
 24:[`Un tren merge cu ${m+5} m/s față de sol. Un elev merge pe culoar cu ${a} m/s față de tren, mai întâi în sensul de mers al trenului, apoi în sens opus.`,
 ['Viteza față de sol în sensul trenului (m/s)',m+5+a,'Adună vitezele.'],['Viteza față de sol la întoarcere (m/s)',m+5-a,'Scade vitezele.'],['Distanța parcursă pe culoar în 4 s (m)',4*a,'Folosește viteza relativă.']],
 25:[`Pe un plan orizontal tragi orizontal un bloc de ${m} kg cu ${2*m} N. Coeficientul de frecare statică este 0,4. Ia g = 10 m/s². Blocul este inițial în repaus.`,
 ['Normala (N)',10*m,'N = mg'],['Frecarea statică maximă (N)',4*m,'Înmulțește normala cu 0,4.'],['Frecarea efectivă (N)',2*m,'Sub prag, frecarea echilibrează tracțiunea.']],
 26:[`Un corp de ${m} kg alunecă spre dreapta pe un plan orizontal. Tracțiunea orizontală este ${5*m} N spre dreapta. Ia μ = 0,2 și g = 10 m/s².`,
 ['Frecarea (N)',2*m,'μmg'],['Rezultanta (N)',3*m,'Scade frecarea.'],['Accelerația (m/s²)',3,'F / m']],
 27:[`La alunecare uniformă pe orizontală, dinamometrul orizontal indică ${m} N, apoi ${m+2} N în două probe. Normala este ${5*r} N.`,
 ['Forța medie (N)',r,'Media celor două citiri.'],['Coeficientul estimat',.2,'F / N'],['Frecarea la o normală dublă (N)',2*r,'Păstrează coeficientul.']],
 28:[`Un resort de ${k} N/m are lungimea inițială 15 cm. Îl întinzi cu ${a} cm în domeniul elastic.`,
 ['Lungimea finală (cm)',15+a,'Adună alungirea.'],['Alungirea (m)',a/100,'Împarte la 100.'],['Modulul forței elastice (N)',F,'k · Δl']],
 29:[`Un fir cu secțiunea de 2 mm² susține în repaus ${m} kg. Lungimea crește de la 1 m la ${1000+a} mm. Ia g = 10 m/s².`,
 ['Tensiunea (N)',10*m,'T = mg'],['Efortul unitar (MPa)',5*m,'1 N/mm² = 1 MPa'],['Deformația relativă (%)',a/10,'Împarte alungirea la lungimea inițială și înmulțește cu 100.']],
 30:[`O masă de ${100*m} g alungește un resort vertical cu 2 cm la echilibru. Ia g = 10 m/s².`,
 ['Greutatea (N)',m,'Transformă masa în kg.'],['Constanta elastică (N/m)',50*m,'G / Δl'],['Forța la 4 cm (N)',2*m,'Dublează alungirea în domeniul elastic.']],
 31:[`Un corp de ${m} kg descrie uniform un cerc de rază ${a} m cu viteza ${2*a} m/s.`,
 ['Accelerația centripetă (m/s²)',4*a,'v² / R'],['Rezultanta (N)',4*F,'m · a'],['Rezultanta la viteză dublă (N)',16*F,'Forța variază cu pătratul vitezei.']],
 32:[`Două corpuri punctiforme se atrag cu ${4*m} μN. Modifică de fiecare dată doar condiția indicată, pornind de la situația inițială.`,
 ['Distanță dublă (μN)',m,'Împarte la patru.'],['Prima masă triplă (μN)',12*m,'Forța este proporțională cu masa.'],['Distanță înjumătățită (μN)',16*m,'Înmulțește cu patru.']],
 33:[`O planetă sferică are g₀ = 12 N/kg la suprafață. Un corp are masa de ${m} kg. Neglijează rotația planetei.`,
 ['Greutatea la suprafață (N)',12*m,'m · g₀'],['Intensitatea la altitudinea h = R (N/kg)',3,'Distanța față de centru este 2R.'],['Greutatea la h = R (N)',3*m,'Masa nu se schimbă.']],
 '33b':[`Două corpuri de ${m} kg și ${2*m} kg legate printr-un fir ideal se deplasează pe orizontală fără frecare. Primul este tras orizontal cu ${3*F} N.`,
 ['Masa totală (kg)',3*m,'Adună masele.'],['Accelerația (m/s²)',a,'Folosește masa totală.'],['Tensiunea (N)',2*F,'Izolează al doilea corp.']],
 '33c':[`O sanie de ${m} kg pornește din repaus pe orizontală. Tracțiunea orizontală este ${(a+1)*m} N, iar frecarea la alunecare este ${m} N.`,
 ['Rezultanta (N)',F,'Scade frecarea.'],['Accelerația (m/s²)',a,'F / m'],['Drumul în 4 s (m)',8*a,'at² / 2']]
 };
 const [q,...rows]=problems[l];
 box.innerHTML=`<h2>${fisa?'Autoverificare suplimentară · nr. '+n:'Exersează · seria '+n}</h2><p>${q}</p><small>${Number(l)===24?'Alege sensul de mers al trenului ca sens pozitiv.':'Rotunjește doar rezultatele finale la două zecimale.'}</small>${rows.map(([label])=>`<label class="kin-row">${label}<input type="text" autocomplete="off"><span aria-live="polite"></span></label>`).join('')}<button type="button">Verifică</button> ${fisa?'':'<button type="button">Altă serie</button>'}`;
 const inputs=[...box.querySelectorAll('input')];
 inputs.forEach(el=>el.oninput=()=>el.nextElementSibling.textContent='');
 box.querySelector('button').onclick=()=>inputs.forEach((el,i)=>{
 const s=el.value.trim().replace(',','.').replace('−','-');
 const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(+s-rows[i][1])<=.005000001;
 el.nextElementSibling.textContent=ok?'✓ Corect':s?'Reîncearcă. '+rows[i][2]:'Completează.';
 });
 if(!fisa)box.lastElementChild.onclick=()=>window.antrenament(box,l,n%32+1);
};
