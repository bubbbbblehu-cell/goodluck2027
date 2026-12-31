const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8147/'
async function run(engine,early){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{Date.now=()=>+new Date(2026,11,31,22)})
 await p.goto(url)
 await p.tap(early?'#before':'#after')
 await p.waitForFunction(()=>audio.state==='running'&&source?.loop)
 await p.tap('#openList');await p.fill('#w0','新年快乐')
 await p.evaluate(early=>{
  const base=+new Date(2027,0,1)-(early?36000:0)
  const zero=performance.now()+4250
  Date.now=()=>base+performance.now()-zero
  window.beats=[];window.jumps=[]
  const orig=ring
  ring=at=>{jumps.push(Math.round((at-audio.currentTime)*1000+Date.now()-base));return orig(at)}
  function sample(){if(last>beats.length)beats.push([last,Math.round(Date.now()-base)]);if(beats.length<12)requestAnimationFrame(sample)}
  requestAnimationFrame(sample)
 },early)
 await p.waitForSelector('#ending',{timeout:51000})
 const stats=await p.evaluate(()=>({beats,jumps,open:editor.open,w:wishes[0],audio:audio.state}))
 console.log(engine.name(),early,stats)
 assert.equal(stats.open,false);assert.equal(stats.w,'新年快乐')
 assert.equal(stats.audio,'running');assert.equal(stats.beats.length,12);assert.equal(stats.jumps.length,12)
 stats.beats.forEach(([n,t],i)=>{assert.equal(i+1,n);assert(Math.abs(t-i*3000)<350);assert(Math.abs(stats.jumps[i]-i*3000)<250)})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
Promise.all([run(webkit,true),run(chromium,false)]).catch(e=>{console.error(e);process.exitCode=1})
