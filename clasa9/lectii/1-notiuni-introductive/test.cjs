const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
process.chdir(path.join(__dirname,'../fizica-liceu'))
const tmp=fs.mkdtempSync('/tmp/test-fizica-'),srv=http.createServer((req,res)=>{
 let f=path.resolve('.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))
 if(!f.startsWith(process.cwd()+'/')||f.includes('/.git/'))return res.writeHead(403).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp'})[f.split('.').pop()]||'application/octet-stream');fs.createReadStream(f).pipe(res)
})
const browser=cp.spawn('/opt/brave.com/brave/brave',['--headless=new','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-gpu','--disable-background-networking','--user-data-dir='+tmp,'--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','inherit','pipe','pipe']})
let id=0,buf='',pending={},sid,errors=[],load
browser.stdio[4].setEncoding('utf8').on('data',d=>{buf+=d;let a=buf.split('\0');buf=a.pop();for(let x of a){
 const m=JSON.parse(x);if(m.id)pending[m.id](m.result||m.error)
 if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description?.slice(0,160))
 if(m.method==='Page.loadEventFired'&&load)load()
}})
function call(method,params={},sessionId=sid){return new Promise(ok=>{pending[++id]=ok;browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function ev(expression){let r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
async function go(url){let done=new Promise(r=>load=r);await call('Page.navigate',{url});await Promise.race([done,wait(3500)]);await wait(100)}
async function run(){
 const base='http://127.0.0.1:'+srv.address().port+'/',root='clasa9/lectii/',files=fs.readdirSync(root).flatMap(d=>fs.statSync(root+d).isDirectory()?fs.readdirSync(root+d).map(f=>root+d+'/'+f):[])
 let target=await call('Target.createTarget',{url:'about:blank'});sid=(await call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId
 await call('Page.enable');await call('Runtime.enable');await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*']})
function answers(l,n){
 const perm=(m,c)=>(m*(n-1)+c)%32+1
 if(l===2)return [.2,11.4+n,(20+n)*.05,(20+n)*.6,.5,31.5+n,.01,.10001+n*.002,40.4+n,.4,5+n*.1,5000+n*100]
 if(l===3)return [3+n*.1,.03+.001*n,(n+20)**2,(n+20)**2*.0001,.1+.002*n,.0001+.000002*n,10+n,150+15*n,4,1.2+n*.01,21.4+n,21.38+n]
 if(l===4)return [-1-n,99+2*n,-.5,.5,40+n,n*.2,30+n,20+n,10+n,510+51*n,50+3*n,n]
 if(l===5)return [20+.9*n,20+1.1*n,50+n,n*.1,.01,1,4+n,.1*(n+1),(10+n)*(3+n),.03*(10+n)*(3+n),2+n,.03*(2+n)]
}
async function inspect(l,w){
 const id=x=>document.getElementById(x),all=x=>[...document.querySelectorAll(x)],set=(k,v,e='change')=>{id(k).value=v;id(k).dispatchEvent(new Event(e))}
 const pages=all(l===6?'main>section':'.page'),bad=[],tall=[]
 if(w===1920)id('board').click()
 for(let i=0;i<pages.length;i++){
  set(l===6?'topic':'picker',l===6?i:i+1)
  if(pages[i].hidden||document.documentElement.scrollWidth>innerWidth+1)bad.push([i+1,document.documentElement.scrollWidth])
  if(pages[i].getBoundingClientRect().bottom>innerHeight+30)tall.push(i+1)
 }
 if(l===6)return {bad,count:pages.length,solved:all('article.qa').length}
 if(l===1)return {bad,count:pages.length}
 const sim=id('result').textContent;set('r0',id('r0').max,'input');set('r1',id('r1').max,'input')
 if(sim===id('result').textContent)bad.push('simulation')
 const keys={2:[2,.2,1,0,2,1,1,3],3:[4200,2,20,1,3,2,1,2],4:[1,2,1,5.1,2,3,1,2],5:[1,10,.2,2,.5,2,1,3]}
 for(const k of keys[l]){
  const input=id('quiz').querySelector('input')
  if(input){input.value=String(k).replace('.',',');input.dispatchEvent(new Event('input'))}
  else id('quiz').querySelectorAll('button')[k].click()
  id('qNext').click()
 }
 const exercises=all('form[data-key]')
 for(const f of exercises){
  f.querySelector('input').value=f.dataset.key.replace('.',',');f.requestSubmit()
  if(!f.querySelector('output').textContent.startsWith('Corect'))bad.push('exercise')
 }
 const distinct=Array.from({length:6},()=>new Set())
 for(let n=1;n<=(w===1366?32:1);n++){
  set('catalog',n)
  all('#tasks article').forEach((a,i)=>distinct[i].add(a.textContent))
  const expected=answers(l,n)
  all('#tasks input').forEach((x,i)=>x.value=String(+expected[i].toFixed(9)).replace('.',','))
  id('checkAll').click()
  if(!id('sheetScore').textContent.startsWith('12 din 12'))bad.push(['sheet',n,id('sheetScore').textContent])
  if(document.documentElement.scrollWidth>innerWidth)bad.push('wide sheet')
 }
 return {bad,tall:w>=1366?tall:[],quiz:id('score').textContent,exercises:exercises.length,variants:distinct.map(x=>x.size),images:all('img').filter(x=>!x.naturalWidth).length}
}
for(const l of [2,3,4,5,6,1]){
 const url=base+files.find(f=>f.includes(l===6?'/lectia-05.1':'/lectia-0'+l+'-'))
 for(const [w,h] of [[320,680],[390,844],[768,1024],[1366,768],[1920,1080]]){
 errors=[];await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<800})
 await go(url+'?width='+w)
 const r=await ev('(()=>{'+answers.toString()+';return ('+inspect+')('+l+','+w+')})()')
 console.log(l,w,JSON.stringify(r),errors)
 if(l===1)continue
 if(w===1366&&l<6){
 const href=await ev("document.querySelector('a[href*=culegere]').href")
 await go(href);await wait(180)
 console.log('culegere',l,await ev('document.title'),errors)
 }
 if(w===1366&&l===6){
 await go(url+'#antrenament');await wait(80)
 console.log('ancora',await ev('document.querySelector("main>section:not([hidden])").id'))
 }
 if(w===390||w===1920){
 if(l<6)await ev("document.querySelector('#r0').value=document.querySelector('#r0').defaultValue;document.querySelector('#r0').dispatchEvent(new Event('input'));document.querySelector('#r1').value=document.querySelector('#r1').defaultValue;document.querySelector('#r1').dispatchEvent(new Event('input'))")
 await ev(l===6?'document.querySelector("#topic").value=0;document.querySelector("#topic").dispatchEvent(new Event("change"))':'document.querySelector("#picker").value='+({2:6,3:6,4:5,5:3}[l])+';document.querySelector("#picker").dispatchEvent(new Event("change"))')
 await wait(100)
 fs.writeFileSync(__dirname+'/'+l+'-'+w+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
 }
 }
}
}
srv.listen(0,'127.0.0.1',()=>run().catch(console.error).finally(()=>{browser.kill();srv.close();process.exit()}))
