from pathlib import Path
from lxml import html
from urllib.parse import urlsplit,unquote
from collections import Counter,defaultdict
import csv,json,re,subprocess,os
out=Path(__file__).resolve().parent
os.chdir(out.parent/'fizica-liceu')
root=Path('clasa9')
def save(name,rows):
 with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter=';');w.writerows(rows)
old={unquote(r['URL'].split('fizica-liceu/')[1]):r for r in csv.DictReader(open(out.parent/'audit-clasa9.csv',encoding='utf-8-sig'),delimiter=';')}
rows=[['Fișier','Caractere','Octeți','În audit inițial','Diferență caractere','Viewport','H1','Canvas','SVG','Input','Culegere','Laborator','Script','Buton','Galaction','Imagini data URI','Autor în sursă','Email în sursă','Acces din index','Titlu']]
links=[];ids={};edges=defaultdict(set);scripts={};exp=[];pages=sorted(root.rglob('*.html'))
for p in pages:
 s=p.read_bytes().decode();t=html.fromstring(s or ' ',parser=html.HTMLParser(huge_tree=True)) if s.strip() else html.fromstring('<html/>')
 ids[p]=set(t.xpath('//@id|//a/@name'))
 a=old.get(str(p));tags=Counter(x.tag for x in t.iter())
 rows.append([str(p),len(s),p.stat().st_size,int(bool(a)),len(s)-int(a['Caractere']) if a else '',int(bool(t.xpath('//meta[@name="viewport"]'))),tags['h1'],tags['canvas'],tags['svg'],tags['input'],int('culegere-de-probleme' in s),int('laborator-fizica' in s),tags['script'],tags['button'],int('galaction' in s.lower()),s.count('data:image/'),int('Dănuț Andronie' in s),int('danutmg@gmail.com' in s),0,t.findtext('.//title','')])
 if p.parent.name=='culegere-de-probleme':
  data=json.loads(t.get_element_by_id('collection-data').text)
  for item in data['problems']+data['chapters']:t.append(html.fragment_fromstring(item.get('body',item.get('theory')),create_parent=True))
 for i,x in enumerate(t.xpath('//script[not(@src)]')):
  if x.get('type','') in ('','text/javascript','application/javascript') and x.text:scripts[str(p)+'#'+str(i)]=x.text
 labs=[]
 for x in t.xpath('//*[@href or @src]'):
  u=(x.get('href') or x.get('src') or '').strip()
  if not u or u.startswith(('data:','javascript:','mailto:','blob:')):continue
  url=urlsplit(u)
  if url.netloc and url.netloc!='danutmg-cyber.github.io':continue
  path=unquote(url.path)
  if path.startswith('/fizica-liceu/'):q=Path(path[14:])
  elif path.startswith('/'):continue
  else:q=Path(os.path.normpath(p.parent/path)) if path else p
  if q.is_dir():q=q/'index.html'
  if x.tag=='a':
   edges[p].add(q)
   if 'laborator-fizica' in str(q):labs.append(q)
  if q.suffix=='.js' and q.is_file():scripts[str(q)]=q.read_text()
  links.append((p,x.tag,u,q,unquote(url.fragment)))
 if p.name.startswith('lectia-') and 'experiment' in p.name:exp.append([p,','.join(map(str,labs)),int(any(q.is_file() for q in labs)),int(any(q.name.startswith('fisa') for q in edges[p]))])
seen=set();todo=[root/'index.html']
while todo:
 p=todo.pop()
 if p not in seen:seen.add(p);todo.extend(edges[p])
for r in rows[1:]:r[-2]=int(Path(r[0]) in seen)
save('inventar',rows);save('experimente',[['Lecție','Laborator','Există','Link fișă']]+exp)
issues=Counter()
for p,tag,u,q,h in links:
 err='lipsește' if not q.is_file() else 'gol' if q.stat().st_size<=1 else 'fragment fără id static' if h and q in ids and h not in ids[q] else ''
 if err:issues[p,tag,u,q,err]+=1
save('legaturi',[['Sursă','Element','URL','Destinație','Stare','Apariții']]+[list(k)+[v] for k,v in issues.items()])
b=json.loads((root/'culegere-de-probleme/baza-de-date.js').read_text().split('window.PROBLEM_BANK =')[1].strip().rstrip(';'))
v=sum(b.values(),[]);probs=data['problems']
save('culegere',[['ID','Capitol','Nivel','Variante','Numerice','Titlu']]+[[x['id'],x['ch'],x['level'],len(b.get(x['id'],[])),sum(z['numeric'] for z in b.get(x['id'],[])),x['title']] for x in probs])
print(len(links),Counter(k[-1] for k in issues),len(scripts),len(b),len(v),len(set(z['id'] for z in v)),Counter(x['level'] for x in probs),Counter(any(z['numeric'] for z in a) for a in b.values()),set(b)^{x['id'] for x in probs},Counter(f.get('tolerance') for z in v for f in z.get('fields',[])))
subprocess.run(['node','-e',"""const vm=require('vm');for(let [n,s] of Object.entries(JSON.parse(require('fs').readFileSync(0,'utf8'))))try{new vm.Script(s)}catch(e){console.log(n,e.message)}"""],input=json.dumps(scripts),text=True,check=True)
