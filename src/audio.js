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

// Keep one audio element across scene changes so an interaction unlocks playback
// for both the menu and the race, even when the countdown ends asynchronously.
const music=new Audio()
music.preload='auto'
const bundled=PLAYLIST
let playlist=bundled,bag=[],current=-1,scene='',level=0,fadeFrom=0,blob=null,failures=0
export const localTrackCount=()=>playlist===bundled?0:playlist.length
export function setLocalTracks(files){
 const chosen=Array.from(files).filter(f=>/\.mp3$/i.test(f.name))
 if(files.length&&!chosen.length)return
 const intro=chosen.findIndex(f=>f.name==='Official (2).mp3')
 if(intro>0)chosen.unshift(...chosen.splice(intro,1))
 const old=playlist
 playlist=chosen.length?chosen.map(file=>URL.createObjectURL(file)):bundled
 bag=[];failures=0;current=-1
 if(scene!=='count')playSong(scene==='race'?nextSong():0)
 if(old!==bundled)old.forEach(url=>URL.revokeObjectURL(url))
}
function nextSong(){
 if(!bag.length){
  bag=playlist.map((_,i)=>i).slice(1)
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[bag[i],bag[j]]=[bag[j],bag[i]]
  }
  if(bag.length>1&&bag.at(-1)===current)bag.reverse()
 }
 return bag.pop()??0
}
function requestPlayback(){
 if(!scene||scene==='count'&&level===0||document.hidden||pref.muted||!pref.music||!music.paused||music.ended)return
 music.play().catch(err=>{
  if(err.name==='NotAllowedError'&&music.paused&&!pref.muted&&pref.music)
   document.documentElement.classList.add('needs-audio')
 })
}
function playSong(index){
 music.pause()
 if(blob)URL.revokeObjectURL(blob)
 current=index;level=music.volume=0
 const encoded=playlist===bundled&&document.getElementById('song-'+index)
 if(encoded){
  const data=atob(encoded.textContent),bytes=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  blob=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 }else blob=null
 music.loop=scene==='menu'||playlist.length===1
 music.src=blob||playlist[index]
 requestPlayback()
}
music.onplaying=()=>{failures=0;document.documentElement.classList.remove('needs-audio')}
music.onended=()=>{if(scene==='race')playSong(nextSong())}
music.onerror=()=>{if(++failures<playlist.length&&scene!=='count')playSong((current+1)%playlist.length)}
export function musicScene(name){
 const previous=scene
 scene=name
 if(name==='count')fadeFrom=level
 else if(name==='race')playSong(nextSong())
 else if(previous!=='menu')playSong(0)
 else requestPlayback()
}
export function audioSettings(){
 music.volume=pref.muted?0:pref.music/100*level
 motor.volume=gameGain()*pref.motor*.007
 for(const [clip,gain] of playing)clip.volume=effectsGain(gain)
 if(pref.muted||!pref.music||document.hidden){
  music.pause()
  document.documentElement.classList.remove('needs-audio')
 }else requestPlayback()
}
export function musicTick(dt,pre,paused){
 if(scene==='count'){
  level=fadeFrom*Math.min(1,Math.max(0,(-pre-.28)/3.32))
  if(level===0&&!music.paused)music.pause()
 }else if(!music.paused)level=Math.min(1,level+dt/(scene==='menu'?.72:1.65))
 music.volume=pref.muted?0:pref.music/100*level*(paused?.48:1)
}
for(const event of ['pointerdown','pointerup','click','keydown','visibilitychange'])document.addEventListener(event,audioSettings)
