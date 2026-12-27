// Local Node canvas tests, no browser emulation of layout or touch gestures.
const fs=require('fs'),assert=require('assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const els={},mem=new Map(),document={getElementById(k){return els[k]??=Object.assign(createCanvas(k==='village'?144:320,k==='village'?43:360),{textContent:'',dataset:{},children:[],remove(){},classList:{toggle(){},add(){},remove(){}},style:{setProperty(){}},clientWidth:390,clientHeight:452,setAttribute(){},querySelectorAll(){return []}})},createElement:()=>createCanvas(32,32),querySelector(){return null},querySelectorAll(){return []}};
let src=fs.readFileSync(process.env.GAME||'index.html','utf8').split('<script>')[1].split('</script>')[0];
const section=s=>s.split('const jarArt=')[1].split('drawJarArt();')[0];
// Lock to the reviewed jar art even on a clean checkout without the private gallery.
assert.equal(require('node:crypto').createHash('sha256').update(section(src)).digest('hex'),'d432cfa0dc946b98a035c316478496e720f66189e36234286651eb9a1718379f');
if(fs.existsSync('asset-review.html'))assert.equal(section(src),section(fs.readFileSync('asset-review.html','utf8')));
fs.mkdirSync('qa',{recursive:true});
function tests(){
 function press(text){
  for(const m of $('content').innerHTML.matchAll(/<button ([^>]+)>([\s\S]*?)<\/button>/g)){
   if(m[1].includes('disabled'))continue;
   const label=m[2].replace(/<[^>]+>/g,'');
   if(label===text||text instanceof RegExp&&text.test(label)){
    let fn=commands[Number(m[1].match(/data-c="(\d+)"/)[1])];fn();assert(!blocked,$('heading').textContent);return fn
   }
  }
  throw Error('Missing '+text+' in '+$('heading').textContent+' '+$('content').innerHTML.replace(/<[^>]+>/g,' ').slice(0,280))
 }
 walkRoom(true);resize();draw(0);
 fs.writeFileSync('qa/walkroom.png',field.toBuffer('image/png'));
 assert.equal(s.mobs.length,0);const start=s.p,food=s.food;
 let keys2=new Set();
 for(let d of dirs){
  s.face=d;
  for(let step=0;step<2;step++){
   move(d);
   for(let i=0;i<4;i++)keys2.add(traveler(20,20,true,false,0,(i+.5)/4))
  }
  assert.equal(s.p,start+2*d);
  move(-d);move(-d);assert.equal(s.p,start);
 }
 assert.equal(keys2.size,64);
 for(let i=0;i<800;i++)move(i%2?-1:1);
 assert.equal(s.food,food);assert.equal(s.mobs.length,0);assert.equal(s.p,start);
 drillMenu();press('剣と盾を試す');assert(eq('weapon')&&eq('shield'));assert.equal(lastRaw,null);
 drillMenu();press('剣と盾を外す');assert(!eq('weapon')&&!eq('shield'));assert.equal(lastRaw,null);
 drillMenu();press('コマ確認');assert.equal(book.speed,300);
 drillMenu();press('白髪の旅人に切り替える');assert(!ribbon);
 drillMenu();press('黒髪の旅人に切り替える');assert(ribbon);
 console.log('64 walk frames, 832 moves, no hunger, no spawn, switching OK');

}
new Function('fs','assert','document','window','location','localStorage','setInterval',src.replace('loadWeaponArt();setup();listen();','('+tests+ ')()'))(fs,assert,document,{addEventListener(){}},{search:'?practice=walk'},{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},()=>{})
