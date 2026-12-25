const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const root=path.resolve('dist')
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg','.woff2':'font/woff2'}
const server=http.createServer((req,res)=>{
 const name=path.resolve(root,'.'+(req.url==='/'?'/index.html':req.url))
 if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){
  res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain','Content-Length':fs.statSync(name).size})
 fs.createReadStream(name).pipe(res)
})
;(async()=>{
 assert.ok(fs.existsSync(path.join(root,'index.html')),'Run npm run build:web first')
 assert.ok(!fs.existsSync(path.join(root,'music')))
 assert.deepEqual(fs.readdirSync(path.join(root,'soundtrack')).sort(),['menu.mp3','race.mp3','sprint.mp3'])
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  await page.addInitScript(()=>{
   const BaseAudio=window.Audio
   window.Audio=class extends BaseAudio{
    constructor(...args){
     super(...args)
     if(!args.length)window.song=this
    }
    play(){
     if(this===window.song&&!navigator.userActivation.hasBeenActive)
      return Promise.reject(new DOMException('Tap to play','NotAllowedError'))
     return super.play()
    }
   }
   localStorage.setItem('paperRush.tutorial','done')
   localStorage.setItem('paperRush.language','uz')
   localStorage.setItem('paperRush.grade','1')
  })
  await page.goto(process.env.PAPER_TEST_URL||'http://127.0.0.1:'+server.address().port)
  const click=async(action,i)=>page.locator('[data-do="'+action+'"]'+(i==null?'':'[data-i="'+i+'"]')).first().click()
  const playing=async part=>page.waitForFunction(p=>song.src.includes(p)&&!song.paused&&song.currentTime>.1&&song.volume>.1&&song.readyState>=2,part)
  await click('listen')
  await playing('/soundtrack/menu.mp3')
  assert.ok(await page.evaluate(()=>song.loop))
  await click('options')
  const volume=page.locator('[data-key=music]')
  await volume.fill('0')
  await page.waitForFunction(()=>song.paused)
  await volume.fill('60')
  await playing('/soundtrack/menu.mp3')
  await page.locator('#music-files').setInputFiles(path.join(root,'soundtrack/sprint.mp3'))
  await playing('blob:')
  await click('defaultMusic')
  await playing('/soundtrack/menu.mp3')
  assert.equal(await page.locator('[data-key=motor]').count(),1)
  await click('back');await click('start')
  assert.equal(await page.locator('.preview').count(),12)
  await click('course',9);await click('garage');await click('model',0);await click('race')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>+document.querySelector('#speed').textContent>=205)
  await page.waitForSelector('#inventory .filled')
  await page.keyboard.press('b')
  await page.waitForFunction(()=>+document.querySelector('#speed').textContent===294)
  await playing('/soundtrack/')
  const first=await page.evaluate(()=>song.src)
  assert.match(first,/\/(race|sprint)\.mp3$/)
  await page.evaluate(()=>song.dispatchEvent(new Event('ended')))
  await playing(first.endsWith('race.mp3')?'sprint.mp3':'race.mp3')
  if(process.env.PAPER_SCREENSHOTS)await page.screenshot({path:'.scratch/web-nitro.png'})
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await click('home')
  await playing('menu.mp3')
  assert.deepEqual(errors,[])
  console.log('Web build: autoplay recovery, volume, local MP3, menu, both race songs, 12 tracks, 205/294 km/h OK')
 }finally{
  server.close()
  await browser.close()
 }
})()
