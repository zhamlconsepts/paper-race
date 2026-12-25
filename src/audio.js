import {pref} from './ui'
const clips={},playing=new Map()
for(const name of ['engine','boost','paper','crash','ink','tick','finish','pickup']){
 const a=new Audio(typeof EMBEDDED_SOUNDS!=='undefined'?EMBEDDED_SOUNDS[name]:'sound/'+name+'.wav')
 a.preload='auto'
 clips[name]=a
}
const motor=clips.engine
motor.loop=true
motor.preservesPitch=false
let preview=0
const gameGain=()=>pref.muted?0:pref.game/100
const effectsGain=gain=>Math.min(1,gameGain()*pref.effects/100*gain)
export function sound(name,gain=1,speed=1){
 if(!effectsGain(gain))return
 const clip=clips[name].cloneNode()
 clip.volume=effectsGain(gain)
 clip.playbackRate=speed;clip.preservesPitch=false
 playing.set(clip,gain)
 clip.onended=()=>playing.delete(clip)
 clip.play().catch(()=>playing.delete(clip))
}
export function runMotor(speed){
 if(!gameGain()||speed===null||!pref.motor){motor.pause();return}
 motor.volume=gameGain()*pref.motor*.007
 motor.playbackRate=.77+Math.abs(speed)*.046
 if(motor.paused)motor.play().catch(()=>{})
}
export function motorTest(){
 clearTimeout(preview)
 runMotor(9)
 preview=setTimeout(()=>runMotor(null),650)
}
export function quiet(){
 clearTimeout(preview);runMotor(null)
 for(const clip of playing.keys())clip.pause()
 playing.clear()
}

// A single player keeps menu and race tracks mutually exclusive, including on restart.
const music=new Audio()
music.preload='auto'
let bag=[],current=-1,scene='',level=0,fadeFrom=0,blob=null,failures=0
function nextSong(){
 if(!bag.length){
  bag=PLAYLIST.map((_,i)=>i).slice(1)
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[bag[i],bag[j]]=[bag[j],bag[i]]
  }
  if(bag.length>1&&bag.at(-1)===current)bag.reverse()
 }
 return bag.pop()??0
}
function requestPlayback(){
 if(!PLAYLIST.length)return
 if(scene&&!(scene==='count'&&level===0)&&!document.hidden&&!pref.muted&&pref.music&&music.paused&&!music.ended){
  // Autoplay can be blocked until a real input gesture.
  music.play().catch(()=>{})
 }
}
function playSong(index){
 if(!PLAYLIST.length)return
 music.pause()
 if(blob)URL.revokeObjectURL(blob)
 current=index;level=music.volume=0
 const encoded=document.getElementById('song-'+index)
 if(encoded){
  const data=atob(encoded.textContent),bytes=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  blob=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 }
 music.src=blob||PLAYLIST[index]
 requestPlayback()
}
music.onplaying=()=>{failures=0}
music.onended=()=>{if(scene!=='count')playSong(nextSong())}
music.onerror=()=>{if(++failures<PLAYLIST.length&&scene!=='count')playSong(nextSong())}
export function musicScene(name){
 if(!PLAYLIST.length)return
 if(name==='count')fadeFrom=level
 if(name==='menu'&&scene!==name)playSong(0)
 if(name==='race'&&scene!==name)playSong(nextSong())
 scene=name
 requestPlayback()
}
export function audioSettings(){
 music.volume=pref.muted?0:pref.music/100*level
 motor.volume=gameGain()*pref.motor*.007
 for(const [clip,gain] of playing)clip.volume=effectsGain(gain)
 if(pref.muted||!pref.music||document.hidden)music.pause()
 else requestPlayback()
}
export function musicTick(dt,pre,paused){
 if(scene==='count'){
  level=fadeFrom*Math.min(1,Math.max(0,(-pre-.28)/3.32))
  if(level===0&&!music.paused)music.pause()
 }else if(!music.paused)level=Math.min(1,level+dt/(scene==='menu'&&current===0?.72:1.65))
 music.volume=pref.muted?0:pref.music/100*level*(paused?.48:1)
}
for(const event of ['pointerdown','keydown','visibilitychange'])document.addEventListener(event,audioSettings)
