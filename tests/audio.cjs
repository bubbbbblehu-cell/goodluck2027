const {chromium,webkit,firefox}=require('playwright')
const assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8147/'
async function test(engine,policy){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:engine!==firefox})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(policy=>{
   Date.now=()=>+new Date(2026,11,31,20)
   if(policy==='denied')Object.defineProperty(navigator,'audioSession',{get(){throw Error('Access denied')}})
   if(policy==='allowed')Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}})
  },policy)
  await p.goto(url)
  const session=()=>p.evaluate(()=>{try{return navigator.audioSession?.type}catch{return 'denied'}})
  const mode=await session()
  console.log(engine.name(),policy,mode)
  if(policy==='allowed'||policy==='native'&&mode)assert.equal(mode,'playback')
  await p.tap('#openList')
  await p.waitForFunction(()=>audio.state==='running'&&source?.loop)
  await p.tap('#finish')
  await p.tap('#sound')
  assert.equal(await p.evaluate(()=>enabled||!!source),false)
  if(mode==='playback')assert.equal(await session(),'auto')
  await p.tap('#preview')
  assert.equal(await p.evaluate(()=>enabled),false)
  await p.tap('#sound')
  await p.waitForFunction(()=>source&&!source.loop&&scheduled.length===12)
  if(mode==='playback')assert.equal(await session(),'playback')
  await p.evaluate(()=>audio.suspend())
  await p.waitForFunction(()=>!source)
  await p.tap('header .theme')
  await p.waitForFunction(()=>audio.state==='running'&&source&&scheduled.length===12)
  await p.tap('#preview')
  await p.waitForFunction(()=>source?.loop&&scheduled.length===0)
  assert.deepEqual(errors,[])
  console.log('PASS',engine.name(),policy)
 }finally{await browser.close()}
}
;(async()=>{
 await Promise.all([test(webkit,'native'),test(firefox,'native'),test(chromium,'native')])
 await Promise.all(['allowed','denied'].map(policy=>test(chromium,policy)))
})().catch(e=>{console.error(e);process.exitCode=1})
