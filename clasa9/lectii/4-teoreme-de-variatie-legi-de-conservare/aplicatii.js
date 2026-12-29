'use strict';
window.antrenament=function(box,l,n,fisa=false){
 const m=n+2,v=2+n%4,F=m*v,E=m*v*v/2;
 const problems={
 34:[`O sanie înaintează ${v} m pe orizontală. O tragi cu ${2*m} N la 60° față de deplasare. Frecarea este de ${m-1} N.`,
 ['Lucrul tracțiunii (J)',F,'cos 60° = 0,5'],['Lucrul frecării (J)',-(m-1)*v,'Frecarea se opune deplasării.'],['Lucrul total (J)',v,'Adună lucrurile mecanice cu semn.']],
 35:[`Ridici uniform o cutie de ${m} kg pe o rampă lungă de 5 m până la înălțimea de 2 m. Frecarea este ${m} N. Ia g = 10 m/s².`,
 ['Lucrul greutății (J)',-20*m,'−mgh'],['Lucrul frecării (J)',-5*m,'−F · s'],['Lucrul tracțiunii (J)',25*m,'Lucrul total este nul.']],
 36:[`Un motor consumă ${100*m} J în ${v} s. Randamentul este 80 %.`,
 ['Lucrul util (J)',80*m,'Ia 80 % din energia consumată.'],['Puterea utilă (W)',80*m/v,'Lucrul util împărțit la durată.'],['Energia pierdută (J)',20*m,'Scade energia utilă din cea consumată.']],
 37:[`Pe un plan lung de 2 m și înalt de 0,5 m ridici uniform un corp de ${m} kg. Dinamometrul indică ${4*m} N paralel cu planul. Ia g = 10 m/s².`,
 ['Lucrul util (J)',5*m,'mgh'],['Lucrul consumat (J)',8*m,'F · s'],['Randamentul (%)',62.5,'Raportul dintre lucrul util și cel consumat, în procente.']],
 38:[`Un cărucior de ${m} kg accelerează de la ${v} m/s la ${2*v} m/s.`,
 ['Energia inițială (J)',E,'mv² / 2'],['Energia finală (J)',4*E,'Viteza s-a dublat.'],['Lucrul rezultantei (J)',3*E,'Energia finală minus cea inițială.']],
 39:[`Pe o pistă orizontală, un corp de ${m} kg pornește din repaus. O rezultantă constantă de ${2*m} N îl deplasează 4 m în direcția și sensul ei. Măsori 4 m/s la final.`,
 ['Lucrul rezultantei (J)',8*m,'F · s'],['Variația energiei cinetice (J)',8*m,'mv² / 2'],['Diferența dintre rezultate (J)',0,'Compară cele două valori.']],
 40:[`O ladă de ${m} kg coboară de la ${v+2} m la 2 m deasupra podelei, nivelul de referință. Ia g = 10 m/s².`,
 ['Energia inițială (J)',10*m*(v+2),'mgh₁'],['Energia finală (J)',20*m,'mgh₂'],['Lucrul greutății (J)',10*F,'Scăderea energiei potențiale.']],
 41:[`Un resort ideal de ${200*m} N/m este întins cu 10 cm din starea nedeformată.`,
 ['Modulul forței finale (N)',20*m,'k · x'],['Energia stocată (J)',m,'kx² / 2'],['Energia la 20 cm (J)',4*m,'Deformarea se dublează.']],
 42:[`Un corp de ${m} kg cade din repaus de la 5 m. Neglijează aerul. Ia g = 10 m/s² și nivelul zero la sol.`,
 ['Energia mecanică (J)',50*m,'mgh₀'],['Energia potențială la 2 m (J)',20*m,'mgh'],['Energia cinetică la 2 m (J)',30*m,'Scade energia potențială din total.']],
 43:[`Un corp de ${m} kg se deplasează cu +${v} m/s. Rezultanta constantă pe axă este −${m} N timp de 2 s.`,
 ['Impulsul inițial (kg·m/s)',F,'m · v'],['Impulsul rezultantei (N·s)',-2*m,'Păstrează semnul forței.'],['Impulsul final (kg·m/s)',F-2*m,'Adună variația la impulsul inițial.']],
 44:[`Pe o axă, un corp de ${m} kg are viteza +4 m/s, iar altul de ${2*m} kg are viteza −1 m/s.`,
 ['Primul impuls (kg·m/s)',4*m,'m₁v₁'],['Al doilea impuls (kg·m/s)',-2*m,'m₂v₂'],['Impulsul total (kg·m/s)',2*m,'Adună algebric.']],
 45:[`Un cărucior de ${m} kg cu viteza de 6 m/s lovește unul de ${2*m} kg aflat în repaus. Se cuplează pe o pistă fără frecare.`,
 ['Impulsul total (kg·m/s)',6*m,'Doar primul se mișcă inițial.'],['Viteza comună (m/s)',2,'Împarte impulsul la masa totală.'],['Energia cinetică pierdută (J)',12*m,'Scade energia finală din cea inițială.']],
 '45b':[`Un corp de ${m} kg alunecă din repaus pe o rampă de la 5 m înălțime. Frecarea efectuează un lucru de −${18*m} J. Ia g = 10 m/s².`,
 ['Lucrul greutății (J)',50*m,'mgh'],['Energia cinetică la bază (J)',32*m,'Adună lucrul frecării.'],['Viteza finală (m/s)',8,'Extrage rădăcina din dublul energiei împărțit la masă.']],
 '45c':[`Un motor ridică uniform o masă de ${m} kg cu 4 m în 5 s. Randamentul este 80 %. Ia g = 10 m/s².`,
 ['Lucrul util (J)',40*m,'mgh'],['Energia consumată (J)',50*m,'Împarte la 0,8.'],['Puterea absorbită (W)',10*m,'Împarte consumul la durată.']]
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
