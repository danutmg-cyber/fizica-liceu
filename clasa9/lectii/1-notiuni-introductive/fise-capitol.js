'use strict';
// Fiecare pereche este construită din datele afișate, în unitățile enunțului.
window.exercitiiCapitol=function(lesson,n){
 const f=x=>Number(x.toPrecision(12)).toLocaleString('ro-RO',{useGrouping:false,maximumFractionDigits:10});
 const field=(label,value,unit,calculation)=>[label,value,unit,calculation+' = '+f(value)+' '+unit+'.'];
 const g=(a,b)=>f(a)+' × '+f(b),div=(a,b)=>f(a)+' : '+f(b);
 const seq=(...values)=>values.map(f).join('; ');
 const group=(title,prompt,...fields)=>[title,prompt,fields];
 const series=(x,d)=>seq(x-d,x,x+d);
 if(lesson===2){
  const a=10+n,b=20+n,c=30+n,m=100+2*n,r=40+n,t=50+n;
  return [
   group('O riglă gradată','Între '+a+' cm și '+(a+2)+' cm sunt 10 intervale egale. Indicatorul se află la a șaptea diviziune după primul reper.',
    field('Diviziune',.2,'cm','2 : 10'),field('Citire',a+1.4,'cm',a+' + 7 × 0,2')),
   group('Dinamometrul','Între 0 și '+b+' N sunt 20 de intervale egale. Arcul indică diviziunea 12 de la zero.',
    field('Diviziune',b/20,'N',b+' : 20'),field('Forță',b*12/20,'N',b+' × 12 : 20')),
   group('Termometrul','Între '+c+' °C și '+(c+5)+' °C sunt 10 intervale. Coloana ajunge la trei diviziuni peste primul reper.',
    field('Diviziune',.5,'°C','5 : 10'),field('Temperatură',c+1.5,'°C',c+' + 3 × 0,5')),
   group('Balanța digitală','Două indicații consecutive posibile sunt '+m+',00 g și '+m+',01 g. A doua indicație este masa probei.',
    field('Pas',.01,'g',m+',01 − '+m+',00'),field('Masa',(m+.01)/1000,'kg',m+',01 : 1 000')),
   group('Precizie și acuratețe','Referința este '+r+' mm. Ai citit, în mm, '+series(r+.4,.1)+'.',
    field('Media',r+.4,'mm','Suma citirilor : 3'),field('Media minus referința',.4,'mm',f(r+.4)+' − '+r)),
   group('Cronometrul','Pentru 10 oscilații complete ai măsurat '+t+' s. Calculează durata medie a unei oscilații.',
    field('Durata',t/10,'s',t+' : 10'),field('Durata',t*100,'ms',f(t/10)+' × 1 000'))
  ];
 }
 if(lesson===3){
  const a=30+n,b=20+n,c=100+2*n,v=10+n,x=120+n,y=21+n;
  return [
   group('Lungime','Transformă '+a+' mm.',field('Lungime',a/10,'cm',a+' : 10'),field('Lungime',a/1000,'m',a+' : 1 000')),
   group('Arie','Un pătrat are latura de '+b+' cm.',field('Arie',b*b,'cm²',g(b,b)),field('Arie',b*b/10000,'m²',b*b+' : 10 000')),
   group('Volum','Un cilindru gradat conține '+c+' mL de apă.',field('Volum',c/1000,'L',c+' : 1 000'),field('Volum',c/1e6,'m³',c+' : 1 000 000')),
   group('Viteză','Un tren circulă uniform cu '+f(v*3.6)+' km/h. Ce distanță parcurge în 15 s?',field('Viteză',v,'m/s',div(v*3.6,3.6)),field('Distanță',v*15,'m',g(v,15))),
   group('Cifre semnificative','Analizează măsurarea 0,00'+x+'0 m, apoi scrie coeficientul din notația științifică.',
    field('Număr de cifre',4,'','Trei cifre plus zeroul final'),field('Coeficient',x/100,'','Valoarea × 1 000')),
   group('Rotunjire','O lungime este '+y+',376 cm. Rotunjește direct valoarea inițială pentru fiecare cerință.',
    field('La zecimi',y+.4,'cm','Rotunjire la 3 cifre semnificative'),field('La sutimi',y+.38,'cm','Rotunjire la 4 cifre semnificative'))
  ];
 }
 if(lesson===4){
  const m=100+3*n,z=n+1,r=80+n,t=40+n,w=20+n,q=10+n,h=50+2*n;
  return [
   group('Abatere de zero','O balanță goală indică +'+z+' g. Cu proba pe ea indică '+m+' g. Presupune că abaterea este constantă.',
    field('Corecție cu semn',-z,'g','0 − '+z),field('Masă corectată',m-z,'g',m+' − '+z)),
   group('Eroare cu semn','Etalonul are '+r+' mm. Rigla indică '+f(r-.5)+' mm.',
    field('Eroare',-.5,'mm',f(r-.5)+' − '+r),field('Modulul erorii',.5,'mm','|−0,5|')),
   group('Repetabilitate','Duratele, în s, sunt '+series(t,n/10)+'.',
    field('Media',t,'s','Suma : 3'),field('Întinderea',n/5,'s',f(t+n/10)+' − '+f(t-n/10))),
   group('Valoare atipică','Ai măsurat, în cm, '+seq(w,w+1,w-1,w+40)+'. Caietul confirmă că ultima valoare a fost copiată greșit. Calculează media înainte și după excluderea ei justificată.',
    field('Cu toate citirile',w+10,'cm','Suma : 4'),field('Cu trei citiri',w,'cm','Suma primelor trei : 3')),
   group('Cronometrare','Un cronometru avansează cu 2 s la fiecare 100 s reale. Intervalul real este '+q*50+' s.',
    field('Eroare',q,'s',q*50+' × 0,02'),field('Indicație',q*51,'s',q*50+' + '+q)),
   group('Comparație cu etalonul','Referința este '+h+' g. Citirile în g sunt '+series(h+n,.2)+'. Ce abatere persistă după mediere?',
    field('Media',h+n,'g','Suma : 3'),field('Abatere',n,'g',h+n+' − '+h))
  ];
 }
 if(lesson!==5)throw RangeError('Lecție necunoscută');
 const a=20+n,d=n/10,b=50+n,c=100+10*n,u=c/100,x=6+n,y=3+n,L=10+n,v=2+n;
 return [
  group('Intervalul estimat','Lungimea este ('+a+' ± '+f(d)+') cm.',
   field('Limita inferioară',a-d,'cm',a+' − '+f(d)),field('Limita superioară',a+d,'cm',a+' + '+f(d))),
  group('Măsurări repetate','Valorile în mm sunt '+series(b,d)+'. Folosește semidispersia pentru a estima incertitudinea.',
   field('Media',b,'mm','Suma : 3'),field('Semidispersia',d,'mm','('+f(b+d)+' − '+f(b-d)+') : 2')),
  group('Incertitudine relativă','Masa este ('+c+' ± '+u+') g.',
   field('Relativă',.01,'',div(u,c)),field('Procentuală',1,'%', '0,01 × 100')),
  group('Diferență','Din ('+x+' ± '+f(d)+') cm scazi (2,0 ± 0,1) cm. Folosește regula adunării incertitudinilor absolute.',
   field('Diferența',x-2,'cm',x+' − 2'),field('Incertitudine',d+.1,'cm',f(d)+' + 0,1')),
  group('Arie','Laturile sunt '+L+' cm și '+y+' cm, cu incertitudini relative de 1% și 2%. Folosește aproximația de ordinul întâi prin adunare.',
   field('Aria',L*y,'cm²',g(L,y)),field('Incertitudinea ariei',L*y*.03,'cm²',L*y+' × 0,03')),
  group('Viteză','Un mobil parcurge '+v*5+' m în 5 s. Incertitudinile relative sunt 2% pentru distanță și 1% pentru timp. Folosește aceeași aproximație, fără rotunjiri.',
   field('Viteză',v,'m/s',div(v*5,5)),field('Incertitudine',v*.03,'m/s',g(v,.03)))
 ];
};
