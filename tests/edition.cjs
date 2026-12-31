const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8147/'
async function run(engine){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
 const context=await b.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,timezoneId:'Asia/Shanghai'})
 const p=await context.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const start=Date.parse('2027-01-01T00:00:00+08:00')
 let now=start-100000
 await context.addInitScript(({start})=>{
  window.instant=Number(sessionStorage.getItem('time')||start-100000)
  Date.now=()=>instant
 },{start})
 const time=async ms=>{
  now=start+ms
  await p.evaluate(t=>{instant=t;sessionStorage.setItem('time',t)},now)
  await p.waitForTimeout(120)
 }
 // Seed an old edition in an isolated browser context before the first visit.
 await p.route('**/setup',r=>r.fulfill({contentType:'text/html',body:'<title>fixture</title>'}))
 await p.goto(new URL('setup',url).href)
 await p.evaluate(async seedPhoto=>{
  localStorage.setItem('deseos-2027-wish-0','迁移版')
  localStorage.setItem('deseos27-theme','night')
  localStorage.setItem('deseos27-timing','before')
  localStorage.setItem('doce-2027-months',JSON.stringify(['第一条','第二条']))
  const blob=await new Promise(r=>document.createElement('canvas').toBlob(r))
  await new Promise((ok,fail)=>{
   const req=indexedDB.open('doce-uvas',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('photos')
   req.onerror=()=>fail(String(req.error));req.onsuccess=()=>{const tx=req.result.transaction('photos','readwrite');if(seedPhoto)tx.objectStore('photos').put(blob,'doce-2027-0');tx.oncomplete=()=>ok();tx.onabort=()=>fail(String(tx.error))}
  })
 },engine===chromium)
 await p.goto(url)
 await p.waitForFunction(()=>wishes.length===12)
 assert.deepEqual(await p.evaluate(()=>[completed(),night,before,photos.some(Boolean)]),[0,false,false,false])
 {
  await p.tap('#openList');await p.tap('.pic')
  await p.setInputFiles('#file',{name:'sample.png',mimeType:'image/png',buffer:await p.screenshot()})
  await p.waitForFunction(()=>photos[0]&&!busy);await p.reload()
 }
 await p.waitForFunction(()=>photos[0])
 assert.deepEqual(await p.evaluate(()=>[before,wishes[0],enabled,yearKey]),[false,'',true,'goodluck-2027'])
 await p.tap('#openList');await p.waitForFunction(()=>source?.loop)
 for(let i=0;i<12;i++)await p.fill('#w'+i,'愿望'+(i+1))
 await p.tap('#make');await p.waitForFunction(()=>$('art').naturalWidth===1440);await p.tap('#back')
 await p.tap('.pic');await p.tap('#remove');await p.waitForFunction(()=>!busy&&!photos[0])
 await p.tap('#finish');await p.tap('header .theme');await p.tap('#before');await p.reload()
 await p.waitForFunction(()=>wishes.length===12)
 assert.deepEqual(await p.evaluate(()=>[before,night,photos[0],JSON.parse(localStorage.getItem('doce-2027-months'))]),[true,true,null,['第一条','第二条']])
 assert.equal(await p.evaluate(()=>localStorage.getItem('deseos-2027-wish-0')),'迁移版')
 const check=async()=>assert.deepEqual(await p.evaluate(()=>wishes),Array.from({length:12},(_,i)=>'愿望'+(i+1)))
 await check()
 await p.tap('#openList');await p.tap('#finish')
 await p.waitForFunction(()=>audio.state==='running')
 await p.tap('#sound');assert.equal(await p.evaluate(()=>enabled),false)
 await p.tap('#preview');await p.waitForFunction(()=>sim!==null)
 assert.equal(await p.evaluate(()=>enabled),false)
 await time(-39000);assert.equal(await p.evaluate(()=>sim),null)
 await p.tap('#sound');await time(-36000)
 assert.equal(await p.textContent('#saved'),'愿望1')
 await time(-3000);assert.equal(await p.textContent('#saved'),'愿望12')
 await time(0);await p.waitForSelector('main.finale')
 await time(4000);await p.tap('#slip');assert.equal(await p.getAttribute('#slip','aria-expanded'),'true')
 await p.tap('#again');assert.equal(await p.getAttribute('#slip','aria-expanded'),'false')
 await p.tap('#preview');await p.waitForSelector('main.past')
 await time(60000);await p.reload();await p.waitForSelector('main.past')
 await check();assert.equal(await p.textContent('#year'),'2027')
 assert.equal(await p.textContent('#clock'),'愿大家的愿望都实现')
 await p.tap('#fortune');await p.waitForSelector('#ending');await p.tap('#preview')
 await p.tap('#zone');await p.waitForSelector('#after');await p.tap('#after')
 await p.reload();await p.waitForFunction(()=>madrid&&!before)
 await time(7*3600000-3000);await p.waitForSelector('main.play')
 for(let n=1;n<=12;n++){
  await time(7*3600000+(n-1)*3000)
  if(n===6){await p.reload();await p.waitForSelector('main.play')}
  assert.equal(await p.textContent('#saved'),'愿望'+n)
 }
 await time(7*3600000+60001);await p.reload();await p.waitForSelector('main.past');await check()
 await time(365*86400000+40000000);await p.reload();await p.waitForSelector('main.past');await check()
 assert.equal(await p.textContent('#year'),'2027')
 assert.deepEqual(errors,[])
 console.log(engine.name(),'PASS: isolation, photos, poster, months, mute, live override, timezones, reload, fortune, fixed year')
 }finally{await b.close()}
}
Promise.all([run(chromium),run(webkit)]).catch(e=>{console.error(e);process.exitCode=1})
