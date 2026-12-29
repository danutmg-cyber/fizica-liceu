'use strict';
window.antrenament=function(box,l,n,fisa=false){
 const r=10+n,F=10*(1+n%4),m=n+1,b=F*r/100;
 const problems={
 46:[`Pe o cheie de ${r} cm aplici la capăt o forță de ${F} N. Unghiul se măsoară între cheie și direcția forței.`,
 ['Brațul la 90° (m)',r/100,'Transformă centimetrii în metri.'],['Modulul momentului la 90° (N·m)',b,'Înmulțește forța cu brațul.'],['Modulul momentului la 30° (N·m)',b/2,'La 30°, brațul se înjumătățește.']],
 47:[`Pe o pârghie orizontală de greutate neglijabilă apasă vertical ${2*m} N la 30 cm în stânga reazemului. Cealaltă forță apasă la 20 cm în dreapta. Bara este în echilibru.`,
 ['Modulul momentului din stânga (N·m)',.6*m,'Brațul este 0,30 m.'],['Forța din dreapta (N)',3*m,'Împarte momentul la 0,20 m.'],['Reacțiunea reazemului (N)',5*m,'Adună cele două forțe descendente.']],
 48:[`Pe o tijă de masă neglijabilă fixezi 2 kg la origine și 3 kg la ${5*r} cm. Consideră câmpul gravitațional uniform.`,
 ['Masa totală (kg)',5,'Adună masele.'],['Distanța de la origine la centrul de greutate (cm)',3*r,'Împarte suma produselor masă × poziție la masa totală.'],['Distanța de la centrul de greutate la masa de 3 kg (cm)',2*r,'Scade prima distanță din lungimea tijei.']],
 '48b':[`O grindă omogenă de 4 m și greutate ${2*m} N se sprijină la capete. La 1 m de capătul stâng apasă vertical ${4*m} N.`,
 ['Momentul total al greutății și sarcinii față de capătul stâng, în modul (N·m)',8*m,'Greutatea acționează la mijloc.'],['Reacțiunea din dreapta (N)',2*m,'Împarte momentul calculat la 4 m.'],['Reacțiunea din stânga (N)',4*m,'Folosește echilibrul de translație.']],
 '48c':[`Pe un balansoar orizontal cu masa neglijabilă, un copil de ${20+n} kg stă la 1,5 m de axă. În partea opusă, un al doilea copil stă la 1 m. Balansoarul este în echilibru. Ia g = 10 N/kg.`,
 ['Greutatea primului copil (N)',10*(20+n),'Înmulțește masa cu g.'],['Modulul momentului acestei greutăți (N·m)',15*(20+n),'Brațul este 1,5 m.'],['Masa celui de-al doilea copil (kg)',1.5*(20+n),'Egalează momentele în modul, apoi află masa din greutate.']]
 };
 const [q,...rows]=problems[l];
 box.innerHTML=`<h2>${fisa?'Autoverificare suplimentară · nr. '+n:'Exersează · seria '+n}</h2><p>${q}</p><small>Rotunjește doar rezultatele finale la două zecimale.</small>${rows.map(([label])=>`<label class="kin-row">${label}<input type="text" autocomplete="off"><span aria-live="polite"></span></label>`).join('')}<button type="button">Verifică</button> ${fisa?'':'<button type="button">Altă serie</button>'}`;
 const inputs=[...box.querySelectorAll('input')];
 inputs.forEach(el=>el.oninput=()=>el.nextElementSibling.textContent='');
 box.querySelector('button').onclick=()=>inputs.forEach((el,i)=>{
 const s=el.value.trim().replace(',','.').replace('−','-');
 const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(+s-rows[i][1])<=.005000001;
 el.nextElementSibling.textContent=ok?'✓ Corect':s?'Reîncearcă. '+rows[i][2]:'Completează.';
 });
 if(!fisa)box.lastElementChild.onclick=()=>window.antrenament(box,l,n%32+1);
};
