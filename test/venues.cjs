// Render a moving chase view on every course in one WebGL context.
const {chromium}=require('playwright-core')
const esbuild=require('esbuild')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const previews=process.argv.includes('--previews')
  const page=await browser.newPage({viewport:previews?{width:320,height:164}:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  await page.setContent('<style>body{margin:0}canvas{width:100%;height:100%}</style><div id="world"></div>')
  const script=esbuild.buildSync({stdin:{resolveDir:process.cwd(),contents:`
    import {Race,topSpeed,nitroSpeed} from './src/race'
    import {courses} from './src/track'
    import {renderRace,showRace} from './src/renderer'
    window.ids=courses.map(t=>t.id)
    window.check=async(course,d)=>{
     const r=new Race(course%6,course%7,undefined,{course})
     showRace(r)
     await new Promise(resolve=>setTimeout(resolve,70))
     Object.assign(r.me,{d,x:0,v:course%2?nitroSpeed:topSpeed,boost:course%2,travel:d,paint:1})
     renderRace(r,5,5,1/60)
     const canvas=document.querySelector("canvas")
     const gl=canvas.getContext("webgl2")
     const pixel=new Uint8Array(4)
     gl.readPixels(32,64,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     return [gl.isContextLost(),gl.getError(),pixel[3]]
    }`},bundle:true,write:false})
  await page.addScriptTag({content:script.outputFiles[0].text})
  const ids=await page.evaluate(()=>window.ids)
  for(const [course,id] of ids.entries()){
   const positions=[14,56,80,53,41,78,62,44,62,63,43,51]
   const result=await page.evaluate(([course,d])=>window.check(course,d),[course,previews?positions[course]:Number(process.env.AT||11)])
   assert.deepEqual(result,[false,0,255])
   if(process.env.PAPER_SCREENSHOTS)await page.screenshot({path:'.scratch/track-'+id+'.png'})
   if(previews)await page.screenshot({path:'assets/'+id+'.png'})
   console.log(id,'OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
