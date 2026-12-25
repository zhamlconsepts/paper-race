const esbuild = require('esbuild')
const fs = require('node:fs')
const web=process.argv.includes('--web')
const intro='Official (2).mp3'
const local=!web&&fs.existsSync('music')?fs.readdirSync('music').filter(f=>/\.mp3$/i.test(f)):[]
if(local.includes(intro))local.unshift(...local.splice(local.indexOf(intro),1))
// A clean checkout always has a soundtrack. Never publish the desktop library.
const folder=local.length?'music':'soundtrack'
const music=local.length?local:['menu.mp3','race.mp3','sprint.mp3']
const playlist=music.map(file=>folder+'/'+encodeURIComponent(file))
const base = {entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',define:{PLAYLIST:JSON.stringify(playlist)}}
// Publish only runtime assets. Local playlists stay in the desktop edition.
if(web){
 fs.mkdirSync('dist/soundtrack',{recursive:true})
 for(const file of music)fs.copyFileSync('soundtrack/'+file,'dist/soundtrack/'+file)
 for(const file of ['index.html','race.css','style.css'])fs.copyFileSync(file,'dist/'+file)
 for(const [folder,pattern] of [['assets',/\.(png|woff2|svg)$/],['sound',/\.wav$/],['licenses',/\.txt$/]]){
  fs.mkdirSync('dist/'+folder,{recursive:true})
  for(const file of fs.readdirSync(folder).filter(f=>pattern.test(f))){
   fs.copyFileSync(folder+'/'+file,'dist/'+folder+'/'+file)
  }
 }
 esbuild.buildSync({...base,outfile:'dist/game.js',legalComments:'linked'})
 return
}
esbuild.buildSync({...base,outfile:'game.js',legalComments:'linked'})

// Portable edition. Keep fonts, artwork and audio local even when the HTML is moved.
const read = file => fs.readFileSync(file,'utf8')
const data = (file,type) => 'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
const sounds = Object.fromEntries(fs.readdirSync('sound').filter(f=>f.endsWith('.wav'))
  .map(file=>[file.slice(0,-4),data('sound/'+file,'audio/wav')]))
const [bundle] = esbuild.buildSync({...base,write:false,legalComments:'inline',
  define:{...base.define,EMBEDDED_SOUNDS:JSON.stringify(sounds)}}).outputFiles
const script = bundle.text.replaceAll('assets/title.svg', data('assets/title.svg','image/svg+xml'))
const css = [read('style.css'),read('race.css')].join('\n')
  .replace(/url\((assets\/[^)]+)\)/g, (_,p)=>'url('+data(p,p.endsWith('woff2')?'font/woff2':'image/png')+')')
const licenses = ['three','@fontsource/inter','@fontsource/russo-one']
  .map(p=>read('node_modules/'+p+'/LICENSE')).join('\n')
const html = read('index.html')
  .replace(/<link rel="preload"[^>]+>/,'')
  .replace('assets/plane.svg',data('assets/plane.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<link rel="stylesheet" href="race.css">','')
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script>\n</body>')
// Keep the MP3s out of the JS parser. Decode only the active song.
const [head,tail]=html.split('<script src="game.js"></script>')
const output='Paper Rush.html'
fs.writeFileSync(output,head)
music.forEach((file,i)=>{
 const bytes=fs.readFileSync(folder+'/'+file)
 fs.appendFileSync(output,'<script type="audio/mpeg" id="song-'+i+'">'+bytes.toString('base64')+'</script>\n')
})
fs.appendFileSync(output,'<script>'+script+'</script>'+tail)
