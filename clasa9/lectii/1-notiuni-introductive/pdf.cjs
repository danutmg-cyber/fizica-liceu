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
await call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
for(const l of [2,3,4,5]){
 const url=base+files.find(f=>f.includes('/lectia-0'+l+'-'))
 await go(url)
 for(let n=0;n<=32;n++){
 if(n)await ev(`(()=>{const s=document.querySelector('#catalog');s.value=${n};s.dispatchEvent(new Event('change'));document.body.classList.add('onlySheet')})()`)
 const pdf=await call('Page.printToPDF',{paperWidth:8.27,paperHeight:11.69})
 fs.writeFileSync(__dirname+'/'+(n?'fisa-'+l+'-'+n:'lectie-'+l)+'.pdf',Buffer.from(pdf.data,'base64'))
 }
 console.log(l,errors)
}
}
srv.listen(0,'127.0.0.1',()=>run().catch(console.error).finally(()=>{browser.kill();srv.close();process.exit()}))
