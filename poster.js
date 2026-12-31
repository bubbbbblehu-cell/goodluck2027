// The editor and the exported print share a dotted paper stock and a typographic grapevine.
let ink,accent,stock,secondary,tickInk,paper
function makeStock(){
 const a=surface(480,480),c=a.getContext('2d')
 c.fillStyle=stock;c.fillRect(0,0,480,480)
 for(let j=0;j<26000;j++){
  c.fillStyle=night?(random()<.5?'#fff2cc0a':'#0003'):(random()<.5?'#5265310b':'#fff9')
  c.fillRect(random()*480,random()*480,1.6,1.3)
 }
 c.fillStyle=night?'#eaccaa2e':'#58733824'
 for(let x=0;x<480;x+=24)for(let y=0;y<480;y+=24)c.fillRect(x,y,1.5,1.5)
 return a
}
function applyTheme(){
 root.dataset.theme=night?'night':'day'
 const css=getComputedStyle(root)
 ;[ink,accent,stock,secondary,tickInk]=['ink','accent','ground','secondary','tick'].map(key=>css.getPropertyValue('--'+key).trim())
 document.querySelector('meta[name="theme-color"]').content=stock
 paper=makeStock()
 const grain='url('+paper.toDataURL()+')'
 for(const sheet of [document.body,editor,picker,$('printView')]){
  sheet.style.backgroundImage=grain
  sheet.style.backgroundSize='210px'
 }
 for(const btn of document.querySelectorAll('.theme')){
  btn.textContent=night?'浅色':'深色'
  btn.title=night?'切换到浅色青提':'切换到深色橙提'
  btn.setAttribute('aria-label',btn.title)
 }
 prints=buildPrints()
 cache.length=0
 needsRedraw=true
}
for(const btn of document.querySelectorAll('.theme'))btn.onclick=()=>{
 night=!night
 try{localStorage.setItem('goodluck27-theme',night?'night':'day')}catch{}
 applyTheme()
 if(output.open)publishPrint()
}
const cache=[]
function grapePrint(i){
 const label=wishes[i]||''
 if(cache[i]?.label===label)return cache[i].image
 const image=surface(216,216),c=image.getContext('2d')
 c.drawImage(prints[i],0,0)
 c.globalCompositeOperation='source-atop'
 c.fillStyle=stock;c.globalAlpha=night?(label?.09:.025):(label?.23:.08);c.fillRect(0,0,216,216)
 const chars=Array.from(label||('UVAS'+number(i)))
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold 15px monospace'
 for(let j=0;j<14;j++)for(let k=0;k<14;k++){
  c.fillStyle=night?(j+k>15?'#822509':'#9f3007'):(j+k>15?'#295721':'#487719')
  c.globalAlpha=label?.9:.22
  c.fillText(chars[(j*14+k)%chars.length],k*16+4,j*16+4)
 }
 cache[i]={label,image}
 return image
}
const number=i=>String(i+1).padStart(2,'0')
const centers=[[128,120],[170,116],[209,130],[92,133],[73,169],[116,190],[186,175],[136,224],[113,158],[156,151],[146,186],[143,126]]
function cluster(c,t,print=false){
 c.save()
 c.scale(720/270,720/270)
 c.translate(-12,-7)
 c.lineWidth=.75;c.strokeStyle=accent
 for(const path of [
  'M120 164 Q172 122 174 56 C175 91 126 112 91 123',
  'M166 91 C219 27 265 115 222 103 C193 94 227 59 249 89',
  'M155 103 C117 96 78 35 119 47 C144 55 105 97 58 72',
  'M168 82 C205 69 240 59 234 16 Q189 18 168 82',
  'M166 84 Q211 51 234 16'
 ])c.stroke(new Path2D(path))
 c.textAlign='center';c.textBaseline='middle'
 centers.forEach(([x,y],i)=>{
  c.save();c.translate(x,y+(print?0:1.8*sin(i+t*1.4)));c.rotate(tilt[i])
  c.drawImage(grapePrint(i),-32,-32,64,64)
  c.restore()
 })
 c.restore()
}
let frame=0,needsRedraw=true
function startVine(){
 cancelAnimationFrame(frame)
 const g=$('vine').getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches
 let prev=0
 function run(t){
  if(!editor.open)return
  frame=requestAnimationFrame(run)
  if(!needsRedraw&&(still||t-prev<120||output.open||$('rows').scrollTop>280))return
  prev=t;needsRedraw=false
  g.clearRect(0,0,720,800);cluster(g,t/1000)
 }
 run(performance.now())
}
function completed(){return wishes.filter((w,i)=>w||photos[i]).length}
function tally(){
 needsRedraw=true
 const n=completed()
 put('filledCount',String(n).padStart(2,'0')+' / 12')
 $('make').disabled=busy||!n&&!photos[12]
 $('make').classList.toggle('ready',n===12)
 put('make',n===12?'生成海报 ↗':'预览海报 ↗')

}
const output=$('printView')
let imageURL='',file=null,renderId=0
function renderPoster(){
 const a=surface(1440,2560),c=a.getContext('2d')
 c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,a.width,a.height)
 const year=yearKey.slice(-4)
 function type(str,x,y,font,color=ink,max=1280){
  c.font=font;c.fillStyle=color;c.fillText(str,x,y,max)
 }
 const mono='30px "Courier New",monospace'
 type('LAS DOCE UVAS',106,113,mono)
 type('31 · 12 · '+(+year-1),1110,113,mono,ink,240)
 c.letterSpacing='-19px'
 type('Deseos',76,421,'italic 302px Didot,"Times New Roman",serif',ink,878)
 c.letterSpacing='0px'
 type('写 给  '+year+'  的 十 二 个 愿 望',117,528,'38px "Songti SC",serif')
 c.save();c.translate(849,152);c.scale(.734,.734);cluster(c,0,true);c.restore()
 const hasWhole=photos[12]&&$('withPhotos').checked
 const onlyPage=hasWhole&&!completed()
 const top=760,gap=124
 if(!onlyPage)for(let i=0;i<12;i++){
  const y=top+gap*i,photo=$('withPhotos').checked&&photos[i]
  type(number(i),115,y,'italic 58px Didot,"Times New Roman",serif',accent)
  type(months[i].slice(0,3),197,y-3,'24px monospace',secondary)
  const value=wishes[i],limit=photo?890:1030
  c.font='46px "Songti SC","Noto Serif CJK SC",serif'
  if(value){
   const lines=['']
   for(const ch of Array.from(value)){
    if(c.measureText(lines.at(-1)+ch).width>limit)lines.push('')
    lines[lines.length-1]+=ch
   }
   lines.forEach((l,k)=>type(l,312,y+(k-(lines.length-1)/2)*46,(lines.length>1?'40':'46')+'px "Songti SC","Noto Serif CJK SC",serif',ink,limit))
  }else if(!photo)type('·  ·  ·',312,y,mono,tickInk)
  if(photo){
   const side=Math.min(photo.naturalWidth,photo.naturalHeight)
   c.save();c.translate(1280,y-16);c.rotate(i%2?.065:-.06)
   c.drawImage(photo,(photo.naturalWidth-side)/2,(photo.naturalHeight-side)/2,side,side,-47,-47,94,94);c.restore()
  }
 }
 if(hasWhole){
  const p=photos[12],ratio=Math.min((onlyPage?1210:220)/p.naturalWidth,(onlyPage?1540:220)/p.naturalHeight)
  const w=p.naturalWidth*ratio,h=p.naturalHeight*ratio
  c.drawImage(p,(onlyPage?720:1218)-w/2,(onlyPage?1440:2350)-h/2,w,h)
 }
 const width=hasWhole&&!onlyPage?893:1212
 for(let i=0;i<12;i++){
  const x=112+width*(i+.5)/12
  c.save();c.translate(x,2330);c.rotate(tilt[i])
  if(wishes[i]||photos[i]||onlyPage)c.drawImage(grapePrint(i),-28,-28,56,56)
  else{c.strokeStyle=tickInk;c.lineWidth=2;c.beginPath();c.ellipse(0,0,20,24,0,0,2*PI);c.stroke()}
  c.restore()
 }
 type('DOCE CAMPANADAS',112,2470,mono,secondary)
 type('00:00',112+width-96,2470,mono,secondary)
 return a
}
async function publishPrint(){
 const id=++renderId
 file=null;$('share').disabled=true;$('download').hidden=true
 const art=renderPoster()
 const blob=await new Promise(resolve=>art.toBlob(resolve,'image/png'))
 if(id!==renderId)return
 if(!blob){put('notice','图片未能生成，请关闭其他标签页后重试。');return}
 if(imageURL)URL.revokeObjectURL(imageURL)
 imageURL=URL.createObjectURL(blob)
 $('art').src=imageURL
 const name='Deseos-'+yearKey.slice(-4)+(night?'-night':'-day')+'.png'
 file=new File([blob],name,{type:'image/png'})
 $('download').href=imageURL;$('download').download=name;$('download').hidden=false
 const native=navigator.canShare?.({files:[file]})&&navigator.share
 $('share').hidden=!native;$('share').disabled=false
 put('saveTip',native?'在系统菜单中选择「存储图像」，也可以长按海报。':'长按海报保存到相册，或下载原图。')
}
async function showPrint(){
 $('make').disabled=true
 const hasPictures=photos.some(Boolean)
 $('photoOption').hidden=!hasPictures||!wishes.some(Boolean)
 $('withPhotos').checked=hasPictures
 await publishPrint()
 if(editor.open&&file&&!output.open)output.showModal()
 tally()
}
$('share').onclick=async()=>{
 if(!file)return
 try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')put('saveTip','请长按海报保存，或下载原图。')}
}
$('make').onclick=showPrint
$('withPhotos').onchange=publishPrint
$('back').onclick=()=>output.close()
$('leave').onclick=()=>{output.close();editor.close()}

applyTheme()
