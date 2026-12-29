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
for(const f of files.filter(x=>x.startsWith(root+'2-')&&/\/(lectia|fisa)-.*html$/.test(x))){
 await call('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true})
 await go(base+encodeURI(f))
 console.log(f.split('/').pop().slice(0,10),await ev(`(async()=>{
 let $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],bad=[],width=()=>document.documentElement.scrollWidth;
 if($('#worksheet')){
 let set=new Set();
 $('#name').value='Test';$('#class').value='IX';
 for(let i of [33,0,1.5,...Array.from({length:32},(_,j)=>j+1)]){
 $('#number').value=i;$('#start').click();
 if(i<1||i>32||i%1){if(!$('#worksheet').hidden)bad.push(i);continue}
 if(!$('#kin-check input'))throw Error('check');
 set.add(JSON.stringify(window.fisaApp?.tasks||[numericData(i),graphData(i)]))
 }
 return [set.size,width(),bad]
 }
 if(!$('.kin-bar select'))return 'test';
 let menu=$('.kin-bar select');
 for(let o of menu.options){menu.value=o.value;menu.onchange();await new Promise(r=>setTimeout(r,20));if(width()>362||!document.getElementById(o.value).offsetWidth)bad.push([o.value,width()])}
 let b=$('#observa button');if(b){b.click();await new Promise(r=>setTimeout(r,135));if(+$('#observa input').value<=2)bad.push('timer');b.click();$('#exerseaza button').click();$('#exerseaza button:last-child').click()}
 $('.kin-bar button[aria-pressed]').click()
 return [menu.length,bad]
})()`),errors.splice(0))
}
}
srv.listen(0,'127.0.0.1',()=>run().catch(console.error).finally(()=>{browser.kill();srv.close();process.exit()}))
