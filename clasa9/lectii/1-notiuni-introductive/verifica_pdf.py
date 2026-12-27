from pathlib import Path
import subprocess as sp
from zipfile import ZipFile,ZIP_DEFLATED
with ZipFile('Fise-lectii-02-05.zip','w',ZIP_DEFLATED) as z:
 for lesson in range(2,6):
  pdfs=[]
  for n in range(1,33):
   name=f'fisa-{lesson}-{n}.pdf'
   s=sp.check_output(['pdftotext',name,'-']).decode()
   assert s.count('\f')==1 and f'Varianta {n} · Nr. în catalog {n}' in s and 'Calcule și justificări' in s and f'LECȚIA 0{lesson}' in s,name
   pdfs.append(name)
   z.write(name,f'Lectia-0{lesson}/Fisa-{n:02}.pdf')
  sp.run(['pdfunite',*pdfs,f'Lectia-0{lesson}-32-fise.pdf'],check=True)
  full=sp.check_output(['pdftotext',f'lectie-{lesson}.pdf','-']).decode()
  assert full.count('\f')==16 and 'Fișă-model' in full
  print(lesson,'OK')
