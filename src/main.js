import {langs,models,schemes,hues,powers,pref,read,save,t,format,ordinal,square,tab,icon,controls,menu,options,about,panel,soon,bestKey,config,modes,setup} from './ui'
import {skins} from './model'
import {Race,clamp,capacity} from './race'
import {Practice} from './practice'
import {resize,showGarage,showRace,clearWorld,renderGarage,renderRace,performanceCheck} from './renderer'
import {sound,runMotor,motorTest,quiet,musicScene,musicTick,audioSettings,localTrackCount,setLocalTracks} from './audio'

const $=id=>document.getElementById(id)
const game=$('game'),view=$('view'),overlay=$('overlay'),utilities=$('utilities')
let mode='menu',modal='',paused=false,race=null,choice=0,pre=0,last=0,shown='',driver=0
const move=new Set(),touch=new Map(),tap=[0,0]
const selections=[{model:0,skin:0},{model:1,skin:3}]
let trained=read('tutorial','')==='done',lastLesson=-1,courseMap
function tools(){
 document.documentElement.lang=langs[pref.lang]
 const listen=mode==='menu'?`<button class="listen" data-do="listen">${icon('play')}${t('listen')}</button>`:''
 utilities.innerHTML=mode==='race'?square('pause'):listen+square('sound',pref.muted?'mute':'sound')+square('full',document.fullscreenElement?'small':'full')
 utilities.hidden=['results','setup'].includes(mode)
}
function release(){
 move.clear();touch.clear();tap.fill(0)
 for(const b of document.querySelectorAll('.pressed'))b.classList.remove('pressed')
}
function reset(name){
 mode=name;game.className=mode==='menu'?'main-menu':mode;overlay.innerHTML='';modal='';paused=false;shown=''
 tools();release()
}
function home(){
 quiet();clearWorld();race=null;reset('menu');view.innerHTML=menu()
 musicScene('menu')
}
function configure(){
 quiet();clearWorld();race=null;reset('setup');view.innerHTML=setup();musicScene('menu')
}
function modalView(name){
 modal=name
 if(name==='options')overlay.innerHTML=options(localTrackCount())
 else if(name==='about')overlay.innerHTML=about()
 else if(name==='soon')overlay.innerHTML=soon()
 else if(name==='pause'){
  const canEnd=!race.practice&&race.mode==='classic'&&race.players.some(c=>c.rank)
  overlay.innerHTML=panel('paused',`<nav>${tab('resume','play',true)}${canEnd?tab('endRace','start'):''}${tab('restart')}${tab('options')}${tab('home')}</nav>`)
 }
 else overlay.innerHTML=''
}
function pause(){
 if(mode!=='race'||paused)return
 paused=true;release();quiet();modalView('pause')
}
function resume(){
 paused=false;modalView('');last=performance.now()
}
function back(){
 if(modal){
  if(modal==='pause')resume()
  else modalView(paused?'pause':'')
 }else if(mode==='paint')garage(driver)
 else if(mode==='garage'){
  if(driver){driver=0;paint()}
  else configure()
 }else if(mode==='setup'||mode==='results')home()
 else if(mode==='race')pause()
}
function selection(index){
 choice=index
 for(const b of document.querySelectorAll('.car-choice'))b.classList.toggle('chosen',+b.dataset.i===index)
}
function playerLabel(){
 return config.count===2?'P'+(driver+1)+' · ':''
}
function garage(index=0){
 driver=index
 reset('garage')
 showGarage()
 view.innerHTML=`<div class="scene-header">${square('back')}<h2>${playerLabel()}${t('choose')}</h2></div>
 <div class="car-grid">${models.map((name,i)=>`<button class="car-choice" data-do="model" data-i="${i}">${icon('cursor')}<span>${name}</span></button>`).join('')}</div>
 <div class="equal">${t('equal')}</div>`
 selection(selections[driver].model)
}
function paint(k=selections[driver].skin){
 reset('paint')
 selections[driver].skin=k
 const {model,skin}=selections[driver]
 showGarage(model,skin)
 view.innerHTML=`<div class="scene-header">${square('back')}<h2>${playerLabel()}${t('paint')}</h2></div>
 <div class="skin-name">${models[model]}</div>
 <div class="palette">
 ${schemes.map((name,i)=>`<button data-do="skin" aria-pressed="${skin===i}" data-i="${i}"><i style="background:linear-gradient(119deg,${skins[i][0]} 44%,${skins[i][1]} 44% 73%,${skins[i][2]} 73%)"></i>${name}${skin===i?icon('check'):''}</button>`).join('')}
 ${tab(config.count===2&&!driver?'nextDriver':'race','start',true)}</div>`
}
function driverHud(c,i){
 const id=k=>k+(i?'2':'')
 const dual=race.players.length===2
 const hold=(action,sym=action)=>`<button id="${id(action)}" data-hold="${action}" aria-label="${t(action)}">${icon(sym)}</button>`
 const keys=i?'↑ ↓ ← → · 9 / 6 · 7 / 8 · L':'W S A D · B / N · Z / X · Q'
 const timed=race.mode==='classic'
 return `<section class="driver" data-player="${i}">
 <div class="dash">${dual?`<strong>P${i+1}</strong>`:''}<div class="stat"><small>${t('rank')}</small><b id="${id('rank')}"></b><em>/6</em></div>
 <div class="stat"><small>${t(timed?'lap':'cutIn')}</small><b id="${id('lap')}"></b><em>${timed?'/'+race.track.laps:''}</em></div></div>
 <div id="${id('meter')}"><time id="${id('time')}"></time><div><i id="${id('progress')}"></i></div></div>
 <div id="${id('map')}"><canvas width="280" height="360"></canvas></div>
 <div id="${id('count')}"></div><div id="${id('notice')}"></div><div id="${id('incoming')}" hidden></div>
 <div class="speed"><b id="${id('speed')}">0</b> km/h</div>
 <div id="${id('touch')}">${hold('left')}${hold('right')}</div>
 <div class="pedals">${hold('brake')}${hold('gas')}</div>
 <div id="${id('inventory')}"></div><div id="${id('condition')}"></div>
 <div id="${id('instruction')}">${dual?keys:controls()}</div>
 <div class="arrived" hidden></div></section>`
}
function raceView(){
 game.classList.toggle('dual',race.players.length===2)
 game.classList.toggle('practice',!!race.practice)
 view.innerHTML=race.players.map(driverHud).join('')+'<section id="coach" aria-live="polite" hidden></section>'
 lastLesson=-1;shown=''
 hud()
}
function startRace(){
 quiet();reset('race')
 const {model,skin}=selections[0],second=config.count===2?selections[1]:null
 const opts={course:config.course,mode:modes[config.rule],grade:config.grade,second}
 race=trained||second?new Race(model,skin,sound,opts):new Practice(model,skin,sound,opts)
 if(!race.practice)musicScene('count')
 courseMap=null
 showRace(race)
 pre=race.practice?2:-3.6
 raceView()
 renderRace(race,0,pre);last=performance.now()
}
function endPractice(){
 trained=true;save('tutorial','done');startRace()
}
function finish(){
 quiet();sound('finish',.84);reset('results');view.innerHTML=''
 const key=bestKey(config.course),prev=+read(key,0)
 const timed=race.mode==='classic'
 const times=race.players.filter(c=>!c.dnf).map(c=>c.time)
 const time=Math.min(...times)
 const best=timed&&Number.isFinite(time)&&(!prev||time<prev)
 if(best)save(key,time)
 const result=race.players.map((c,i)=>`
  <div class="result-place">${race.players.length>1?'P'+(i+1):icon('trophy')} · ${ordinal(c.rank)}
  <small>${c.dnf?t('dnf'):c.out?t('out'):timed?format(c.time):t('lap')+' '+race.lapOf(c)}</small></div>`).join('')
 const win=race.players.some(c=>c.rank===1&&!c.dnf)
 overlay.innerHTML=panel(win?'win':'finish',`
 <p>${t(race.track.id)} · ${t(race.mode)} · ${t('difficulty')} ${race.grade}</p>
 ${result}
 <div class="results-row"><div>${t('time')}<b>${format(race.clock)}</b></div>${timed?`<div>${t(best?'newbest':'best')}<b>${format(best?time:prev)}</b></div>`:''}</div>
 <nav>${tab('again','restart',true)}${tab('setup','options')}${tab('home')}</nav>`)
}
function position(d,x){
 const p=race.track.place(d,x),scale=Math.min(224/race.track.width,304/race.track.height)
 return [140+p.x*scale,180+p.z*scale]
}
function mapOutline(){
 const {lap,split}=race.track
 const canvas=document.createElement('canvas')
 canvas.width=280;canvas.height=360
 const c=canvas.getContext('2d')
 c.lineCap='round';c.lineJoin='round'
 for(const [width,color] of [[16,'#111f45ed'],[9,'#fcfaff']]){
  c.beginPath()
  for(const side of [-1,1])for(let i=0;i<=360;i++){
   const d=i*lap/360
   const point=position(d,side*split(d)*1.6)
   if(i===0)c.moveTo(...point)
   else c.lineTo(...point)
  }
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 const [x,y]=position(0,0)
 c.fillStyle='#ffcd00';c.fillRect(x-15,y-3,30,7)
 if(race.track.open){
  const [u,v]=position(lap,0)
  c.fillStyle='#f24a36';c.fillRect(u-15,v-3,30,7)
 }
 return canvas
}
function map(el,player){
 const c=el.firstElementChild.getContext('2d')
 c.clearRect(0,0,280,360)
 c.drawImage(courseMap??=mapOutline(),0,0)
 for(const car of [...race.cars].reverse()){
  if(car.rank)continue
  const [x,y]=position(car.d,car.x)
  c.beginPath();c.arc(x,y,car===player?14:car.ai?8:11,0,Math.PI*2)
  c.fillStyle=car.ai?'#e35139':car.player===1?'#ffcb15':'#41edff';c.fill();c.lineWidth=4;c.strokeStyle='#0a1b38';c.stroke()
  if(car===player){
   const angle=race.track.place(car.d).yaw+car.yaw
   c.beginPath();c.moveTo(x,y);c.lineTo(x-24*Math.sin(angle),y-24*Math.cos(angle))
   c.lineWidth=6;c.stroke()
  }
 }
}
function inventory(c){
 const signature=c.items.join(',')+'-'+c.selected+'-'+pref.lang+'-'+race.lesson
 const two=c.player===2
 const rack=$(two?'inventory2':'inventory')
 if(rack.dataset.signature===signature)return
 rack.dataset.signature=signature
 const directional=c.item===0||c.item===1
 const [left,right]=two?[7,8]:race.players.length===2?['Z','X']:[4,6]
 const cycle=(delta,key,arrow)=>`<button class="cycle" data-do="cycle" data-i="${delta}" aria-label="${t('select')} · ${key}" ${c.items.length<2?'disabled':''}>${icon(arrow)}<kbd>${key}</kbd></button>`
 rack.innerHTML=`<div class="rack">${cycle(-1,left,'left')}${Array.from({length:capacity},(_,i)=>{
  const k=c.items[i],name=powers[k],selected=!!name&&i===c.selected
  return `<button data-do="use" data-i="${i}" aria-pressed="${selected}" aria-label="${name?t(name):t('use')}" title="${name?t(name):t('use')}" ${name?'':'disabled'} style="--hue:${hues[k]||'#15274999'}" class="${name?'filled':''}">${name?icon(name):''}<small>${i+1}</small></button>`
 }).join('')}${cycle(1,right,'right')}</div>
 <button class="active-item" data-do="forward" ${c.item<0?'disabled':''}><kbd>${two?(directional?'9':'9 / 6'):directional?'B':'B / N'}</kbd> ${c.item<0?t('use'):t(powers[c.item])}</button>
 ${!directional?'':`<button class="fire-back" data-do="backward">${icon('back')} ${t('reverse')} <kbd>${two?'6':'N'}</kbd></button>`}`
}
function coach(){
 if(!race.practice||lastLesson===race.lesson)return
 lastLesson=race.lesson
 const el=$('coach'),done=lastLesson===8
 el.hidden=false
 el.innerHTML=`<header>${icon(done?'check':powers[lastLesson-3]||'start')} ${t('tutorial')} · ${Math.min(8,lastLesson+1)}/8 <button data-do="skip">${t('skip')} ${icon('next')}</button></header>
 <p>${t(done?'done':'lesson'+lastLesson)}</p><div style="width:${lastLesson*12.5}%"></div>`
}
function hud(){
 const dual=race.players.length===2
 const count=pre<-.6?String(Math.min(3,Math.ceil(-pre-.6))):pre<0?'':pre<.87?t('start'):''
 if(count!==shown&&pre<0&&count)sound('tick',.68)
 for(const [i,c] of race.players.entries()){
  const el=k=>$(k+(i?'2':''))
  const container=el('rank').closest('.driver')
  const total=race.mode==='eliminate'?race.active.length:6
  el('rank').textContent=race.rankOf(c)
  el('rank').nextElementSibling.textContent='/'+(c.rank?6:total)
  const cut=race.nextCut===null?null:Math.ceil(race.nextCut-race.clock)
  el('lap').textContent=race.mode==='classic'?race.lapOf(c):cut===null?t('firstLap'):cut+'s'
  el('lap').classList.toggle('cut-time',race.mode==='eliminate')
  el('lap').parentNode.classList.toggle('urgent',cut!==null&&cut<=5)
  el('time').textContent=format(c.time??race.clock)
  el('speed').textContent=(c.v<0?'R ':'')+Math.round(Math.abs(c.v)*6.4)
  const progress=race.mode==='classic'?c.d/race.track.total:race.track.wrap(Math.max(0,c.d))/race.track.lap
  el('progress').style.transform='scaleX('+clamp(progress,0,1)+')'
  map(el('map'),c)
  inventory(c)
  const warning=el('incoming')
  warning.hidden=!!(race.practice||c.rank||c.shield||c.fall)||!race.shots.some(b=>b.target===c&&Math.abs(race.track.gap(b.d,c.d))<57)
  if(!warning.hidden&&!warning.innerHTML)warning.innerHTML=icon('rocket')+' '+t('incoming')
  const hint=!race.practice&&pre>.9&&Math.abs(c.v)<.4?(i?'↑':'W')+' · '+t('gas'):''
  el('condition').textContent=c.fall||c.rank?'':c.charge?t('charging'):c.glue?t('slow'):c.slip?t('drift'):c.kick?t('recovery'):c.shield?t('shield')+' · '+Math.ceil(c.shield)+'s':c.rear?t('rear'):Math.abs(c.yaw)>1.65?t('wrongWay')+' · '+(i?'⌫':'R'):hint
  el('notice').textContent=c.notice?.until>race.clock?t(c.notice.text)+(c.notice.left?' · '+c.notice.left:''):''
  if(count!==shown)el('count').innerHTML=count?'<b>'+count+'</b>':''
  el('instruction').hidden=pre>=1.6
  const status=container.querySelector('.arrived')
  status.hidden=!c.rank
  if(c.rank)status.textContent=(c.out?t('out'):t('arrived'))+' · '+ordinal(c.rank)
  const root=dual?container:game
  root.classList.toggle('boosted',c.boost>0)
  root.classList.toggle('charging',c.charge>0)
 }
 shown=count;coach()
}
function raceTick(dt,time){
 const was=pre
 pre+=dt
 if(was<-.11&&pre>=-.11)sound('paper',1,1.16)
 if(was<0&&pre>=0){sound('tick',.86,1.52);musicScene('race')}
 const solo=race.players.length===1
 const inputs=race.players.map((c,i)=>{
  const pressed=(key,letter,arrow)=>[...touch.values()].includes(i+key)||(!i&&move.has(letter))||((i||solo)&&move.has(arrow))
  const right=pressed('right','KeyD','ArrowRight'),left=pressed('left','KeyA','ArrowLeft')
  const turn=right||left?Number(right)-Number(left):tap[i]
  tap[i]=0
  c.rear=move.has(i?'KeyL':'KeyQ')||c.boostDir<0&&c.boost>0
  return {turn,gas:pressed('gas','KeyW','ArrowUp'),brake:pressed('brake','KeyS','ArrowDown')}
 })
 if(pre>=0){
  for(let left=Math.min(pre,dt)*(race.practice?.30:1);left>0;left-=1/90)race.step(Math.min(left,1/90),...inputs)
  const speed=Math.max(...race.players.map(p=>p.rank?0:Math.abs(p.v)))
  runMotor(speed||null)
  if(race.completed&&race.clock-race.completed>.48){endPractice();return}
 }
 hud();renderRace(race,race.practice?race.clock:time,pre,dt)
 if(race.place)finish()
}
function frame(now){
 const dt=clamp((now-last)*.001,0,.125);last=now
 musicTick(dt,pre,paused)
 if(!paused&&!document.hidden){
  if(mode==='race'){performanceCheck(dt);raceTick(dt,now*.001)}
  else if(mode==='paint'||mode==='garage')renderGarage(now*.001,choice,mode==='paint')
 }
 requestAnimationFrame(frame)
}
function handle(action,i=0,player=0){
 if(!['use','sound','listen','chooseMusic','defaultMusic','fireBack','cycle','forward','backward'].includes(action))sound('paper',.6,1.31)
 switch(action){
  case 'listen':audioSettings();break
  case 'chooseMusic':$('music-files').click();break
  case 'defaultMusic':setLocalTracks([]);modalView('options');break
  case 'start':case 'setup':configure();break
  case 'course':case 'grade':case 'count':case 'rule':{
   const top=view.querySelector('.setup-sheet').scrollTop
   config[action]=i
   if(action==='rule')save('raceMode',modes[i])
   else save(action,i)
   view.innerHTML=setup()
   view.querySelector('.setup-sheet').scrollTop=top
   view.querySelector(`[data-do="${action}"][data-i="${i}"]`).focus({preventScroll:true})
   break
  }
  case 'garage':garage();break
  case 'nextDriver':garage(1);break
  case 'endRace':race.closeRace();finish();break
  case 'about':case 'options':case 'soon':modalView(action);break
  case 'back':back();break
  case 'exit':
   quiet()
   if(window.opener||history.length<=1)window.close()
   setTimeout(()=>{if(document.referrer&&history.length>1)history.back();else location.replace('about:blank')},70)
   break
  case 'lang':
   pref.lang=i;save('language',langs[i]);tools();modalView('options')
   if(mode==='menu')view.innerHTML=menu()
   if(mode==='race')raceView()
   break
  case 'sound':
   pref.muted=!pref.muted;save('mute',pref.muted?'yes':'no')
   if(pref.muted)quiet();else sound('paper')
   audioSettings();tools();if(modal==='options')modalView('options');break
  case 'full':
   if(document.fullscreenElement)document.exitFullscreen()
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})
   break
  case 'model':selections[driver].model=i;paint();break
  case 'skin':paint(i);break
  case 'race':case 'again':case 'restart':startRace();break
  case 'pause':pause();break
  case 'resume':resume();break
  case 'home':home();break
  case 'skip':if(race?.practice&&!paused)endPractice();break
  case 'cycle':
   if(mode==='race'&&!paused&&race.select(i,race.players[player])){
    sound('paper',.34,1.42);inventory(race.players[player])
   }
   break
  case 'fireBack':case 'use':case 'forward':case 'backward':
   if(mode==='race'&&pre>0&&!paused){
    const c=race.players[player]
    const slot=action==='fireBack'?c.items.indexOf(1):action==='use'?i:c.selected
    race.use(c,action==='backward'||action==='fireBack',slot)
    inventory(race.players[player]);coach()
   }
   break
 }
}
game.addEventListener('click',e=>{
 const button=e.target.closest('button[data-do]')
 if(!button||modal&&!overlay.contains(button))return
 const player=Number(button.closest('.driver')?.dataset.player||0)
 if(button.dataset.do==='use'&&mode==='race'&&+button.dataset.i!==race.players[player].selected){
  handle('cycle',+button.dataset.i-race.players[player].selected,player)
  return
 }
 handle(button.dataset.do,+button.dataset.i,player)
})
game.addEventListener('pointerover',e=>{
 const b=e.target.closest('.car-choice')
 if(b&&choice!==+b.dataset.i){selection(+b.dataset.i);sound('paper',.26,1.59)}
})
game.addEventListener('input',e=>{
 const {key}=e.target.dataset
 if(!key)return
 pref[key]=+e.target.value;save(key,pref[key]);e.target.nextElementSibling.value=pref[key]+'%'
 audioSettings()
})
game.addEventListener('change',e=>{
 if(e.target.id==='music-files'){
  if(e.target.files.length){setLocalTracks(e.target.files);modalView('options')}
  return
 }
 if(e.target.dataset.key==='motor')motorTest();else if(e.target.dataset.key!=='music')sound('pickup',.6)
})
game.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-hold]')
 if(b){
  const i=+b.closest('.driver').dataset.player
  b.setPointerCapture(e.pointerId);touch.set(e.pointerId,i+b.dataset.hold);b.classList.add('pressed')
  if(['left','right'].includes(b.dataset.hold))tap[i]=b.dataset.hold==='right'?1:-1
 }
})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,e=>{touch.delete(e.pointerId);e.target.classList.remove('pressed')})
document.addEventListener('keydown',e=>{
 const k=e.code
 if(k==='Escape'){e.preventDefault();if(!e.repeat)back();return}
 if(mode==='race'&&!modal){
  if(!/^(Key[WASDFQTBPNLRZX]|Arrow(Left|Right|Up|Down)|Space|Enter|Backspace|ShiftRight|Period|Comma|Numpad[46789]|Digit[12346789])$/.test(k))return
  e.preventDefault()
  if(e.repeat)return
  const duo=race.players.length===2
  if(k==='KeyA'||k==='ArrowLeft')tap[duo&&k==='ArrowLeft'?1:0]=-1
  if(k==='KeyD'||k==='ArrowRight')tap[duo&&k==='ArrowRight'?1:0]=1
  if(k==='KeyP')pause()
  else if(k==='KeyT')handle('skip')
  else if(k==='KeyR'||duo&&k==='Backspace'){
   if(pre>=0)race.resetCar(race.players[k==='KeyR'?0:1])
  }
  else if(duo&&['Enter','Digit9','Numpad9'].includes(k))handle('forward',0,1)
  else if(duo&&['ShiftRight','Digit6','Numpad6'].includes(k))handle('backward',0,1)
  else if(duo&&['Comma','Digit7','Numpad7'].includes(k))handle('cycle',-1,1)
  else if(duo&&['Period','Digit8','Numpad8'].includes(k))handle('cycle',1,1)
  else if(duo&&(k==='KeyZ'||k==='KeyX'))handle('cycle',k==='KeyZ'?-1:1)
  else if(/^(Numpad|Digit)[46]$/.test(k))handle('cycle',k.endsWith('4')?-1:1)
  else if(k==='KeyN')handle('backward')
  else if(k==='KeyF'||k==='Space'&&e.shiftKey&&!duo)handle('fireBack')
  else if(k==='KeyB'||k==='Space')handle('forward')
  else if(/^Digit[123]$/.test(k))handle('use',Number(k.at(-1))-1)
  else move.add(k)
  return
 }
 if(mode==='setup'&&/^Digit[1-5]$/.test(k)){handle('grade',+k.at(-1));return}
 if(e.target.type==='range'&&['ArrowRight','ArrowLeft'].includes(k))return
 const delta=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[k]
 if(mode==='garage'){
  if(delta){
   const columns=innerWidth<=innerHeight?2:3
   selection((choice+6+delta*(k==='ArrowUp'||k==='ArrowDown'?columns:1))%6)
   e.preventDefault()
  }else if(k==='Enter'&&e.target.tagName!=='BUTTON'){handle('model',choice);e.preventDefault()}
  return
 }
 if(mode==='paint'&&delta){paint((selections[driver].skin+schemes.length+delta)%schemes.length);e.preventDefault();return}
 const root=modal||mode==='results'?overlay:view
 const buttons=[...root.querySelectorAll('nav button, .setup-grid button, .radios button, label input, .sound-title button, .music-files button, .palette .tab')]
 if(delta&&buttons.length){
  let current=buttons.indexOf(document.activeElement)
  buttons[current===-1?(delta>0?0:buttons.length-1):(current+delta+buttons.length)%buttons.length].focus()
  e.preventDefault()
 }
 if(k==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){
  e.preventDefault()
  if(modal==='about'||modal==='options'||modal==='soon')back()
  else if(mode==='setup')handle('garage')
  else buttons[0]?.click()
 }
})
document.addEventListener('keyup',e=>move.delete(e.code))
window.addEventListener('resize',resize)
document.addEventListener('fullscreenchange',tools)
window.addEventListener('blur',()=>{release();if(mode==='race')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();quiet()}})
home()
game.classList.add('intro')
setTimeout(()=>game.classList.remove('intro'),1450)
game.addEventListener('pointerdown',()=>game.classList.remove('intro'),{once:true})
requestAnimationFrame(frame)
