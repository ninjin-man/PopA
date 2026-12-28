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
 book.base=freshBase();restock();newRun('trail',818,false);book.motion=true;resize();s.aliases={};
 for(let i=0;i<5;i++){
  s.biome=i;dirty=true;draw(1240);
  fs.writeFileSync('qa/floor'+i+'.png',field.toBuffer('image/png'))
 }
 const geometry=a=>{
  const d=ctx(a).getImageData(0,0,32,32).data;
  const points=new Set(),colors=new Set();
  for(let i=0;i<1024;i++)if(d[i*4+3]){
   points.add(i);colors.add(d.slice(i*4,i*4+3).join(','))
  }
  const edges=[...points].filter(i=>i%32===0||i%32===31||i<32||i>=992).length;
  const comps=[];
  while(points.size){
   const q=[points.values().next().value];points.delete(q[0]);
   for(const x of q)for(const n of [x+1,x-1,x+32,x-32])if(Math.abs(n%32-x%32)<2&&points.delete(n))q.push(n);
   comps.push(q.length)
  }
  return {edges,n:colors.size,comps}
 };
 const jars=new Set();
 for(const key of Object.keys(jarArt)){
  const a=atlas[key==='unknown'?'jar':'jar_'+key],data=ctx(a).getImageData(0,0,32,32).data;
  let foot=0;
  for(let i=0;i<1024;i++){
   const alpha=data[4*i+3];assert(alpha===255||alpha===0);
   if(!alpha)continue;
   foot=i>>5;
   if([1,-1,32,-32].some(d=>!data[4*(i+d)+3]))
    assert.deepEqual(Array.from(data.slice(4*i,4*i+3)),[16,15,35],key+' outline '+i)
  }
  const g=geometry(a);
  assert(g.n<=6&&g.edges===0&&g.comps.length===1&&foot===27,key);
  jars.add(data.join(','))
 }
 assert.equal(jars.size,15);
 console.log('15 distinct vessels, 4-neighbor ink contour, 6-color limit, baseline 27 and matching review source OK');
 const audit={};
 for(const id of Object.keys(itemDefs)){audit[id]=geometry(atlas[itemIcon({id})])}
 for(const id of Object.keys(atlas).filter(k=>k.startsWith('hero')||k in beasts||/step[01]$|strike$|ready$/.test(k)))audit[id]=geometry(atlas[id]);
 for(const id of Object.keys(itemDefs)){
  let v=audit[id];assert.equal(v.edges,0,id);assert.equal(v.comps.length,1,id);assert(v.n<=(kind({id})==='jar'?6:16),id)
 }
 for(const [id,v] of Object.entries(audit))if(id.startsWith('hero'))assert.equal(v.comps.length,1,id);
 assert.equal(Object.keys(audit).filter(id=>id.startsWith('hero')).length,45);
 fs.writeFileSync('qa/geometry.json',JSON.stringify(audit));
 let set=new Set,ids=Object.keys(itemDefs);
 for(let id of ids){
  let o=make(id),k=itemIcon(o),a=atlas[k];assert(a,id);assert.equal(a.width,32,id);
  let pix=ctx(a).getImageData(0,0,32,32).data;
  let v=pix.filter((_,i)=>i%4===3);assert(v.every(b=>!b||b===255),id);assert(v.filter(Boolean).length>30,id);
  let url=a.toDataURL();assert(!set.has(url),id);set.add(url);
  s.bag=[o];inventory(0);detail(o);if(containerJar(o)){jarMenu(o);jarSelect(o,close)}
 }
 let poses=canvas(32*10,32*8),p=ctx(poses);p.imageSmoothingEnabled=false;
 for(let i=0;i<10;i++){
  s.bag=[];for(let k of ['weapon','shield']){let o=make(group(k)[i]);add(o);s[k]=o.uid}
  for(const [j,d] of dirs.entries()){
   s.face=d;s.turn=i;g.clearRect(0,0,64,64);traveler(30,32,i%2,i%3===2,0);p.drawImage(field,6,5,48,48,32*i,32*j,32,32);
   paintEffect({type:'slash',start:0,end:100,model:eq('weapon').id,from:s.p,p:s.p+d},50,q=>80+32*(X(q)-X(s.p)),q=>80+32*(Y(q)-Y(s.p)))
  }
 }
 fs.writeFileSync('qa/poses.png',poses.toBuffer('image/png'));
 for(let k in beasts)for(let f of ['','step0','step1','ready','strike']){
  let a=atlas[k+f];assert(a,k+f);assert.equal(a.width,32);assert.equal(a.height,32);
  const rgba=ctx(a).getImageData(0,0,32,32).data;
  assert(rgba.every((v,i)=>i%4!==3||v===0||v===255),k+f);
 }
 assert.equal(new Set(Object.values(plates).map(a=>a[1])).size,13);
 for(const key in trapData)for(const time of [0,.25,.5,.8,1])plateBurst(ctx(field),32,32,key,time);
 finish('return','qa');s.atBase=true;
 for(let id of ids)shelve(make(id));
 for(let fn of [town,warehouse,materials,bankScreen,market,()=>market(true),smithy,strengthen,selectGear,libraryScreen,workshop,academy,church,broker,records,settings,help,catalog]){fn();assert($('content').innerHTML.length>10,fn.name)}
 fs.writeFileSync('qa/village.png',$('village').toBuffer('image/png'));
 // Invoke the same command callbacks as the sheet after locating the rendered label.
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
 book.base=freshBase();restock();newRun('trail',1234,false);s.mobs=[];s.loot=[];s.features=[];s.traps=[];s.aliases={};s.opened=true;book.motion=false;
 for(const id of ['cacheJar','fusionJar','forgeJar','changeJar','ironSword','spear','potion','bigRice','ironShield','stone'])add(make(id,id==='stone'?4:1));
 menu();assert.equal(commands.length,8);press(/^灯術/);assert($('content').innerHTML.includes('残像'));backTo();press('その他');press('履歴');close();
 inventory();press('技・登録');press(/^灯術/);assert.equal(s.turn,0);close();
 function openJar(name){inventory(0);press(new RegExp('^'+name))}
 const initialBag=s.bag;
 const full=make('cacheJar');full.jarCap=3;full.contents=[make('rice'),make('bigRice'),make('potion')];
 s.bag=[full,...Array.from({length:19},()=>make('ironSword'))];
 openJar('旅籠');assert(!/複数取出|>出す<|>入れる<|割って床/.test($('content').innerHTML));
 press(/^大きなおにぎり/);assert($('content').innerHTML.includes('食べる'));backTo();
 assert.equal(full.contents.length,3);close();s.bag=initialBag;
 openJar('継火');press('入れる');press('複数選択');press(/^鉄の剣/);press(/^長槍/);
 assert($('content').innerHTML.includes('土台'));press(/^鉄の剣/);assert($('content').innerHTML.includes('土台　長槍'));close();
 assert.equal(s.turn,0);
 const saved=()=>JSON.parse(localStorage.getItem(storage)).run;
 assert(save());let raw=lastRaw;
 for(const id of ['riskJar','healJar']){
  const o=make(id);o.uses=id==='riskJar'?2:1;s.bag.push(o);detail(o);
  const tip=id==='riskJar'?'呼び寄せ':'最後の1回';
  assert($('content').innerHTML.includes(tip));close();s.bag.pop();
  s.loot.push({...o,p:s.p});floorMenu(item(s.p));assert($('content').innerHTML.includes(tip));close();s.loot.pop();
  assert.equal(raw,lastRaw);assert.equal(s.turn,0)
 }
 s.uid-=2;

 inventory(0);press('複数選択');press(/^回復薬/);press(/^大きなおにぎり/);press('壺を選ぶ 2件');backTo();backTo();assert.equal(raw,lastRaw);
 openJar('旅籠');press('入れる');press('複数選択');press(/^回復薬/);press(/^大きなおにぎり/);
 let repeat=press('2件を入れる');assert.equal(saved().turn,1);repeat();assert.equal(saved().turn,1);
 openJar('旅籠');press(/^回復薬/);assert($('content').innerHTML.includes('飲む'));backTo();press('出す');assert.equal(saved().turn,2);
 openJar('継火');press('入れる');press(/^鉄の剣/);
 const donor=s.bag.find(i=>i.id==='spear'),base=s.bag.find(i=>i.id==='fusionJar').contents[0];
 base.plus=8;donor.plus=2;openJar('継火');press('入れる');assert($('content').innerHTML.includes('＋2 は失われ'));
 donor.plus=-2;openJar('継火');press('入れる');assert($('content').innerHTML.includes('強化値が下がり'));delete base.plus;delete donor.plus;
 openJar('継火');press('入れる');assert($('content').innerHTML.includes('正面の2マス'));assert.equal(saved().turn,3);press(/^長槍/);
 assert.equal(saved().bag.find(i=>i.id==='fusionJar').contents[0].seal,'spear');
 openJar('鍛冶');press('入れる');press(/^鉄の盾/);assert.equal(saved().bag.find(i=>i.id==='forgeJar').contents[0].plus,1);
 inventory(0);press(/^変化の壺/);press('入れる');press(/^投げ石/);assert.equal(saved().bag.find(i=>i.id==='stone').n,3);
 let data=decode(lastRaw);assert(data);book=data.book;s=data.run;reveal();s.face=dirs.find(d=>{s.face=d;return jarFlight().impact});openJar('継火');press('その他');assert(!$('content').innerHTML.includes('割って床'));backTo();press(/^投げる/);assert(saved().loot.some(i=>i.seal==='spear'));assert.equal(saved().turn,7);
 inventory(0);press(/^投げ石/);press('壺に入れる');press(/^旅籠/);assert.equal(saved().turn,8);
 openJar('旅籠');press(/^大きなおにぎり/);press('食べる');assert.equal(saved().turn,9);assert.equal(saved().bag.find(o=>o.id==='cacheJar').contents.length,1);
 openJar('旅籠');press('入れる');press(/^回復薬/);
 openJar('旅籠');press('複数取出');press('上から選択');press('2件を出す');assert.equal(saved().turn,11);assert.equal(saved().bag.find(o=>o.id==='cacheJar').contents.length,0);
 finish('return','ui');s.atBase=true;assert(save());warehouse('壺');press(/^鍛冶/);press('壺を割って中身を倉庫へ');let again=press('割る');again();assert.equal(stockpile().filter(i=>i.id==='ironShield'&&i.plus===1).length,1);assert(decode(lastRaw));
 console.log('Menu command path: cancel/replay, batch, inspect, withdraw, fusion, forging, change, save and warehouse OK')
 // Real game handlers with deterministic pointer stubs. No assertions on Safari dispatch.
 newRun('trail',226,false);s.mobs=[];s.loot=[];s.traps=[];s.features=[];s.aliases={};s.bag=[];s.opened=true;
 const change=make('changeJar'),nut=make('sleepNut',5);change.jarCap=3;add(change);add(nut);
 inventory(0);press(/^変化の壺/);press('入れる');press(/^眠り木の実/);
 assert(!dialog);assert.equal(change.contents.length,1);assert.equal(nut.n,4);assert.equal(saved().turn,1);assert(decode(lastRaw));
 const ident=make('identifyJar');add(ident);s.aliases.herb='赤い草';s.known=s.known.filter(k=>k!=='herb');
 let herb1=make('herb'),herb2=make('herb');add(herb1);add(herb2);assert(!batchPlan(ident,[herb1,herb2]));
 s.aliases.potion='青い薬';s.known=s.known.filter(k=>k!=='potion');const pot=make('potion');add(pot);
 commitInto(ident,[herb1,pot]);assert.equal(ident.contents.length,2);assert.equal(saved().turn,2);
 console.log('sleepNut 5 to 4 without dialog, two identifications, duplicate rejection OK')
 for(const type of ['cacheJar','changeJar','forgeJar','fusionJar']){
  newRun('trail',225,false);s.mobs=[];s.loot=[];s.traps=[];s.features=[];s.aliases={};s.bag=[];s.opened=true;
  let j=make(type),a=make('ironSword'),b=make('spear');[j,a,b].forEach(o=>add(o));
  assert(!batchPlan(j,[a,a]));b.pin=true;assert(!batchPlan(j,[a,b]));b.pin=false;
  let prev=JSON.stringify(s);assert(batchPlan(j,[a,b]));assert.equal(prev,JSON.stringify(s));
  inventory(0);press('複数選択');press(/^鉄の剣/);press(/^長槍/);press('壺を選ぶ 2件');press(new RegExp('^'+baseName(j)));
  assert.equal(saved().turn,1);assert.equal(jarUsed(j),2);assert(decode(lastRaw));
  if(type==='fusionJar')assert(j.contents[0].seal==='spear'&&j.contents[0].id==='ironSword');
  if(type==='cacheJar'){openJar('旅籠');press('複数取出');press('上から選択');press('2件を出す');assert.equal(j.contents.length,0);assert.equal(saved().turn,2)}
 }
 inventory(0);press('複数選択');press('上から選択');press('保護');assert(s.bag.every(o=>o.pin));
 inventory(0);press('複数選択');press('上から選択');press('保護解除');assert(s.bag.every(o=>!o.pin));close();
 newRun('trail',818,false);s.bag=[];s.loot=[];s.traps=[];s.mobs=[];s.features=[];s.aliases={};s.opened=true;s.food=30;
 const storageJar=make('cacheJar');storageJar.jarCap=3;
 for(const o of [storageJar,make('rice'),make('bigRice'),make('potion'),make('stone')])add(o);
 openJar('旅籠');press('入れる');press('上から選択');assert.equal(s.turn,0);press('3件を入れる');assert.equal(s.turn,1);
 while(s.bag.length<CAP)assert(add(make('ironSword')));
 assert(save());openJar('旅籠');assert(!/複数取出|>出す<|>入れる</.test($('content').innerHTML));
 press(/^大きなおにぎり/);press('食べる');assert.equal(s.turn,2);assert(s.food>30);
 assert.equal(saved().bag.length,20);assert.equal(saved().bag.find(o=>o.id==='cacheJar').contents.length,2);assert(decode(lastRaw));
 console.log('Simple UI: main commands, ordered selection, fill to capacity, full-bag meal and persistence OK');
 // Use the rendered command callbacks, not toss/use directly.
 function fresh(){
  close();newRun('trail',818,false);s.bag=[];s.loot=[];s.traps=[];s.mobs=[];s.features=[];s.stock=[];s.aliases={};s.opened=true;
  s.face=dirs.find(d=>step(s.p,d));assert(s.face);reveal()
 }
 {
  fresh();
  const priorAudio=audio,priorMusic=book.music,oldBank=book.bank,oldBase=book.base;
  book.base=freshBase();restock();book.music=true;
  let stops=0,disconnected=0;
  audio={state:'running',currentTime:0,createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}),
   createOscillator:()=>({frequency:{},connect:b=>b,start(){},stop(t){if(t===undefined)stops++},disconnect(){disconnected++}})};
  newRun('daily',22,false);s.opened=true;add(make('sword'));s.gold=123;
  musicTick();assert.equal(musicNodes.size,2);
  s.floor=s.end;s.p=s.exit;s.mobs=[];descend();refresh();
  assert.equal($('game').dataset.scene,'town');assert.equal($('veil').dataset.scene,'town');
  assert($('content').innerHTML.includes('銀行 ＋123 G'));assert.equal(stops,2);assert.equal(disconnected,2);
  press('拠点へ');musicTick();assert.equal(song,0);assert.equal(musicNodes.size,0);
  assert.equal($('game').dataset.scene,'town');assert.equal(book.bank,oldBank+123);
  fresh();musicTick();assert.equal($('game').dataset.scene,'dungeon');assert.equal(musicNodes.size,2);
  stopDungeonMusic();audio=priorAudio;book.music=priorMusic;book.bank=oldBank;book.base=oldBase;
 }
 {
  fresh();book.base=freshBase();restock();menu();press('所持品');assert($('heading').textContent.startsWith('道具'));close();
  menu();press('設定');press(/^帰還後に自動/);assert.equal(book.autoStore,false);close();
  const pouch=make('cacheJar');pouch.contents=[make('herb')];add(pouch);finish('return','qa');refresh();
  assert($('content').innerHTML.includes('所持品 ＋1 枠'));press('拠点へ');press(/^所持品 1/);press(/^旅籠/);
  const put=press('倉庫に預ける');put();assert.equal(stockpile().length,1);assert.equal(book.base.hand.length,0);
  press('倉庫から取り出す');press(/^旅籠/);press('所持品に移す');backTo();assert($('heading').textContent.startsWith('所持品'));
  assert.equal(book.base.hand[0].contents[0].id,'herb');press('すべて預ける');backTo();press('設定');press(/^帰還後に自動/);
  assert.equal(book.autoStore,true);backTo();assert.equal($('heading').textContent,'灯環の街');
  while(stockpile().length<1000)shelve(make('sword'));shelve(make('potion'));warehouse();
  assert(commands.length<60);press(/次へ/);assert($('content').innerHTML.includes('2 / 26'));press('‹ 前へ');
  press('一時保管');assert.equal(book.base.overflow.length,1);
  book.base=freshBase();restock();close();
 }
 {
  fresh();const herbFull=make('herb');assert(info(herbFull).includes('今回は最大HP＋1'));assert(info(herbFull).includes('満腹度＋5'));
  assert(info(make('bigRice')).includes('今回は最大満腹度＋4'));s.food=s.foodMax=199;assert(info(make('bigRice')).includes('今回は最大満腹度＋1'));
  s.aliases.herb='白い草';assert(!info(herbFull).includes('最大HP'));
  fresh();s.log=[];say('一つ前');say('浮遊が必要だ。','red');say('浮遊が必要だ。','red');hud();
  assert($('log').innerHTML.includes('×2')&&$('log').innerHTML.includes('一つ前'));assert.equal(s.log.length,3);
  s.turn++;say('浮遊が必要だ。','red');hud();assert(!$('log').innerHTML.includes('×3'));
  assert.equal(itemDefs.shieldScroll.desc,itemDefs.guardJar.desc);assert(itemDefs.guardJar.desc.includes('守りが2'));
  fresh();menu();press('設定');press(/^被弾時/);assert.equal(book.turnOnHit,false);press(/^被弾時/);assert(book.turnOnHit);
  press(/^敵の方向/);assert(book.bumpAttack);press(/^敵の方向/);assert(!book.bumpAttack);
  press(/^無明でも/);assert(book.abyssForecast&&decode(lastRaw).book.abyssForecast);press(/^無明でも/);assert(!book.abyssForecast);
  press(/^マス目/);assert(book.squareGrid);press(/^マス目/);press(/^地図に足跡/);assert.equal(book.trail,false);press(/^地図に足跡/);
  backTo();press('履歴');backTo();assert.equal($('heading').textContent,'メニュー');assert.equal(s.turn,0);
  fresh();s.aliases.sleepStaff='銀の杖';const goods=make('sleepStaff');add(goods);inventory();assert(!$('content').innerHTML.includes('売 '+sellingPrice(goods)+' G'));
  s.shopZone=room(s.p);inventory();assert($('content').innerHTML.includes('売 '+sellingPrice(goods)+' G'));assert(!$('content').innerHTML.includes(itemDefs.sleepStaff.name));
  goods.pin=true;assert(!inventoryTag(goods));goods.pin=false;s.bill=[{uid:goods.uid}];assert(!inventoryTag(goods));s.bill=[];s.wanted=true;assert(!inventoryTag(goods));close();
  fresh();s.shopZone=room(s.p);s.features=[{k:'shop',p:s.p+1,keeper:true}];s.face=1;hud();assert($('atk').innerHTML.includes('話す'));run(attack);assert(dialog&&$('heading').textContent.includes('店主'));assert.equal(s.turn,0);close();
  fresh();s.face=-1;s.features=[{k:'wanderer',p:s.p-1}];run(attack);assert(dialog&&$('heading').textContent.includes('リカ'));assert.equal(s.turn,0);close();
  fresh();s.face=W;s.friend={lv:1,hp:8};s.companionPos=s.p+W;run(attack);assert(dialog);press('追従だけにする');assert(s.friend.follow);assert.equal(s.turn,0);
  fresh();s.hp=8;const hitter=spawn(s.p+1,'rat');harmBy(hitter,4);hud();assert($('stats').innerHTML.includes('危険'));s.mobs=[];tick();hud();assert(!$('stats').innerHTML.includes('危険'));
  fresh();s.face=1;spawn(s.p-W,'rat');run(attack);assert.equal(saved().face,-W);assert.equal(saved().turn,1);
  console.log('Dialog navigation, hit settings, critical warning, facing persistence and zero-turn speaker OK');
  fresh();menu();press(/^灯術/);press(/^残像/);assert.equal(saved().energy,0);assert.equal(saved().turn,1);assert(s.decoy);
  fresh();spawn(s.p+1,'tank');menu();press(/^灯術/);press(/^灯環の波/);assert.equal(saved().turn,1);assert(s.energy<3);
  fresh();spawn(s.p+1,'tank');menu();press(/^灯術/);press(/^獣の技を映す/);assert.equal(saved().turn,1);assert.equal(saved().energy,1);assert(s.beast);
  fresh();const weapon=make('spear');weapon.seal='club';add(weapon);s.weapon=weapon.uid;
  inventory();press(/長槍/);press(/^印 2 /);assert($('heading').textContent.includes('全13種'));
  for(const id of sealKeys('weapon'))assert($('content').innerHTML.includes(seals[id][1]));
  assert($('content').innerHTML.includes('固有')&&$('content').innerHTML.includes('継承'));
  backTo();assert($('heading').textContent.includes('長槍'));close();
  menu();press(/^印一覧/);press(/^盾 /);
  for(const id of sealKeys('shield'))assert($('content').innerHTML.includes(seals[id][1]));
  close();assert.equal(s.turn,0);
  const bin=make('cacheJar');bin.jarCap=5;add(bin);add(make('potion'));
  openJar('旅籠');assert(label(bin).includes('[残5/5]'));press('入れる');press(/^回復薬/);
  openJar('旅籠');assert(label(bin).includes('[残4/5]'));assert.equal(($('content').innerHTML.match(/class="free"/g)||[]).length,4);
  press('出す');assert(label(bin).includes('[残5/5]'));
 }
 {
  fresh();const jar=make('cacheJar'),rice=make('rice');add(jar);
  while(s.bag.length<CAP)add(make('ironSword'));
  s.loot.push({...rice,p:s.p});groundDialog();press('壺に入れる');press(/^旅籠/);
  assert(!item(s.p)&&jar.contents[0].uid===rice.uid&&s.turn===1&&s.bag.length===CAP);
  openJar('旅籠');press(/^小さな/);const once=press('足元に置く');once();
  assert.equal(saved().turn,2);assert.equal(item(s.p).uid,rice.uid);assert.equal(jar.contents.length,0);
  openJar('旅籠');press('入れる');press(/^足元 /);assert.equal(s.turn,3);assert(!item(s.p));
  const stack=make('arrow',5);s.loot.push({...stack,p:s.p});
  openJar('旅籠');press(/^小さな/);press('足元と交換');
  assert.equal(item(s.p).uid,rice.uid);assert.equal(jar.contents[0].uid,stack.uid);
  openJar('旅籠');press(/^木の矢/);press(/^射る/);assert.equal(jar.contents[0].n,4);assert.equal(saved().turn,5);
  fresh();const cj=make('changeJar');cj.jarCap=3;add(cj);s.loot.push({...make('stone',4),p:s.p});
  for(let n=3;n>0;n--){
   assert(label(cj).includes('[残'+n+'/3]'));groundDialog();press('壺に入れる');press(/^変化/);
   assert.equal(item(s.p).n,n);assert.equal(jarFree(cj),n-1);assert(decode(lastRaw))
  }
  assert(label(cj).includes('[残0/3]'));assert(!jarPlan(cj,item(s.p)));
  fresh();const bin=make('cacheJar');add(bin);add(make('potion'));s.loot.push({...make('rice'),p:s.p});
  openJar('旅籠');press('入れる');press('複数選択');press(/^足元 /);press(/^回復薬/);press('2件を入れる');
  assert.equal(saved().turn,1);assert(!item(s.p));assert.equal(bin.contents.map(i=>i.id).join(),'rice,potion');
  console.log('Floor to jar, full-bag drop/exchange, arrow, replay, mixed selection and remaining capacity OK')
 }
 for(const ground of [false,true])for(const id of ['shard','ironSword','ironShield','relic','stone','cacheJar']){
  fresh();const o=make(id,id==='stone'?4:1);
  if(ground){s.loot.push({...o,p:s.p});groundDialog()}else{
   add(o);inventory();press(new RegExp('^'+baseName(o)));
   if(containerJar(o))assert(!$('content').innerHTML.includes('割って床'))
  }
  const repeat=press(/^投げる/);assert(!dialog,id);assert.equal(saved().turn,1);repeat();assert.equal(s.turn,1);
  if(id==='stone')assert.equal((ground?item(s.p):s.bag[0]).n,3);
  else assert(ground?!item(s.p)||id==='cacheJar':!s.bag.includes(o));
  assert(decode(lastRaw))
 }
 for(const ground of [false,true])for(const id of ['riskJar','healJar']){
  fresh();const o=make(id);o.uses=1;
  if(ground){s.loot.push({...o,p:s.p});groundDialog()}else{add(o);detail(o)}
  press('使う');assert(!dialog);assert.equal(saved().turn,1);assert(!s.bag.includes(o)&&!item(s.p))
 }
 fresh();const locked=make('ironSword');locked.pin=true;add(locked);detail(locked);
 assert.throws(()=>press(/^投げる/),/Missing/);assert.equal(s.turn,0);
 fresh();add(make('rice'));wanderer();press(/と解呪の巻物を交換/);assert(s.exchange&&s.bag.some(i=>i.id==='purify'));assert.equal(saved().turn,1);
 {
  fresh();for(let f=2;f<=14&&!s.shopZone;f++){s.floor=f;floor()}
  assert(s.shopZone);s.p=s.rooms[s.shopZone-1].c+W*2;reveal();dirty=true;draw(1234);
  fs.writeFileSync('qa/keeper.png',field.toBuffer('image/png'))
 }
 for(const d of [1,-1,W,-W,W+1,W-1,1-W,-1-W]){
  fresh();const start=s.p;assert(step(start,d));s.shopZone=room(start);s.zones[start+d]=0;
  s.features=[{k:'shop',p:start-d,keeper:true}];s.stock=[{...make('rice'),p:start}];s.gold=0;
  direction(-d);assert(dialog&&$('heading').textContent.includes('店主'));assert.equal(s.turn,0);assert.equal(s.p,start);
  press(/手に取る/);const cost=shopTotal();assert(cost>0);
  direction(d);assert(dialog&&$('heading').textContent.includes('お会計'));assert.equal(s.p,start);assert.equal(s.turn,1);
  assert.throws(()=>press(/支払って出る/),/Missing/);press('店に戻る');assert(!dialog&&!s.wanted&&hasDebt());
  s.gold=cost;direction(d);const again=press(/支払って出る/);again();
  assert.equal(s.p,start+d);assert.equal(s.turn,2);assert.equal(s.gold,0);assert(!s.wanted&&!hasDebt());assert.equal(saved().p,s.p);
  direction(-d);direction(d);assert(!dialog&&s.p===start+d)
 }
 {
  fresh();const start=s.p;s.shopZone=room(start);s.zones[start+1]=0;
  s.features=[{k:'shop',p:start-1,keeper:true}];s.stock=[{...make('potion'),p:start}];
  assert(borrow(s.stock[0]));direction(1);press('明細・返品');press(/戻す/);close();
  direction(1);assert(!dialog&&!hasDebt()&&!s.wanted);direction(-1);assert(borrow(s.stock[0]));
  direction(1);press(/^盗んで出る/);assert(s.wanted&&s.p===start+1&&s.mobs.filter(e=>e.owner).length===1);assert(saved().wanted)
 }
 console.log('Keeper, eight exits, insufficient cash, cancel, exact payment, replay, return, theft and paid re-entry OK');
 fresh();s.gold=1000;s.shopZone=room(s.p);s.stock=[{...make('rice'),p:s.p}];groundDialog();press(/手に取る/);assert.equal(saved().bill.length,1);
 groundDialog();press(/戻す/);assert(!hasDebt()&&!s.bag.length);press(/手に取る/);groundDialog();press(/^支払う/);assert(!hasDebt()&&s.bag.length===1&&s.gold<1000);
 fresh();s.face=1;s.friend={lv:1,hp:2,follow:true};s.companionPos=s.p+1;add(make('herb'));detail(s.bag[0]);assert($('content').innerHTML.includes('リカ'));press(/^投げる/);assert.equal(saved().friend.hp,11);
 fresh();s.face=1;add(make('arrow',2));detail(s.bag[0]);press(/^射る/);assert.equal(saved().bag[0].n,1);
 fresh();s.shopZone=room(s.p);s.aliases.sleepStaff='銀の杖';s.stock=[{...make('sleepStaff'),p:s.p}];groundDialog();press(/手に取る/);groundDialog();assert(!$('content').innerHTML.includes(itemDefs.sleepStaff.name));press(/戻す/);
 fresh();s.gold=1000;const lot=make('rice');lot.reserved=true;lot.p=s.p;s.stock=[lot];basket();const payAgain=press(/^支払う/);payAgain();assert.equal(s.gold,1000-quote(lot));assert.equal(saved().turn,1);
 sellMany([lot.uid]);press(/G で売る/);assert(!dialog);assert(!s.bag.length);
 {
  fresh();s.face=1;const pile={...make('coins',70),p:s.p};s.loot=[pile];const target=spawn(s.p+1,'tank');target.sleep=3;target.hp=target.max=80;
  groundDialog();const replay=press(/^投げる（威力14）/);replay();
  assert.equal(target.hp,66);assert.equal(s.turn,1);assert.equal(s.gold,0);assert(!dialog);assert(!saved().loot.length);
  fresh();s.shopZone=room(s.p);s.features=[{k:'shop',p:s.p-1,keeper:true}];
  const a=make('rice'),b=make('ironShield'),c=make('stone',5);add(a);add(b);add(c);run(()=>drop(a));direction(1);
  const priceBefore=sellingPrice(a)+sellingPrice(b);
  assert.equal(floorOffers().length,1);assert.equal(s.gold,0);basket();press(/^まとめ売り/);
  assert($('content').innerHTML.includes('床 ・ '));assert.throws(()=>press(/G で売る/),/Missing/);
  press(/小さなおにぎり/);press(/鉄の盾/);const again=press(/^2点を .*G で売る/);again();
  assert.equal(s.gold,priceBefore);assert.equal(saved().gold,priceBefore);assert(!s.loot.length);assert.equal(s.bag.length,1);assert.equal(s.bag[0],c);
  fresh();s.shopZone=room(s.p);const o=make('potion');add(o);run(()=>drop(o));sellMany([o.uid]);item(s.p).pin=true;press(/G で売る/);
  assert.equal(s.gold,0);assert.equal(s.loot.length,1);assert.equal(item(s.p).uid,o.uid);
  console.log('Coin power, mixed floor and bag sale, no auto-sale, revalidation and replay OK')
 }
 {
  fresh();s.shopZone=room(s.p);
  const bagJar=make('cacheJar'),floorJar=make('cacheJar'),apple=make('rice'),rod=make('stone',5),held=make('potion'),keep=make('herb');
  bagJar.contents=[rod,keep];floorJar.contents=[apple];add(bagJar);add(floorJar);add(held);run(()=>drop(floorJar));
  while(s.bag.length<CAP)add(make('sword'));
  const oldFree=jarFree(bagJar),turn=s.turn,cost=[apple,rod,held].reduce((t,o)=>t+sellingPrice(o),0);
  basket();press(/^まとめ売り/);assert($('content').innerHTML.includes('床 ・ 旅籠'));
  $('content').scrollTop=90;press(/^投げ石/);assert.equal($('content').scrollTop,90);press(/^投げ石/);assert.equal($('content').scrollTop,90);assert.throws(()=>press(/G で売る/),/Missing/);
  $('content').scrollTop=312;press(/^小さなおにぎり/);press(/^投げ石/);press(/^回復薬/);assert.equal($('content').scrollTop,312);
  const replay=press('3点を '+cost+' G で売る');replay();assert.equal(s.gold,cost);assert.equal(s.turn,turn);
  assert.equal(s.bag.length,CAP-1);assert.equal(s.bag[0],bagJar);assert.equal(bagJar.contents.length,1);assert.equal(bagJar.contents[0],keep);
  assert.equal(jarFree(bagJar),oldFree+1);assert.equal(item(s.p).contents.length,0);assert.equal(saved().gold,cost);
  fresh();const jar=make('cacheJar'),a=make('rice'),b=make('rice'),c=make('potion');
  jar.contents=[a,b];add(jar);add(c);
  sellMany([b.uid,c.uid]);jar.pin=true;press(/^2点を/);assert.equal(s.gold,0);assert(s.bag.includes(c)&&jar.contents.includes(b));
  jar.pin=false;b.pin=true;sellMany([b.uid]);assert.throws(()=>press(/G で売る/),/Missing/);
  b.pin=false;s.bill=[{uid:jar.uid}];sellMany([b.uid]);assert.throws(()=>press(/G で売る/),/Missing/);
  s.bill=[{uid:b.uid}];sellMany([b.uid]);assert.throws(()=>press(/G で売る/),/Missing/);
  s.bill=[];sellMany([b.uid]);press(/^1点を/);assert.equal(jar.contents.length,1);assert.equal(jar.contents[0],a);
  for(const id of ['changeJar','identifyJar','forgeJar','fusionJar']){
   fresh();const j=make(id);add(j);const o=make('ironSword');j.contents=[o];if(id==='fusionJar')j.jarUsed=2;
   const free=jarFree(j);sellMany([o.uid]);press(/^1点を/);
   assert.equal(j.contents.length,0);assert.equal(jarFree(j),free);assert.equal(jarFree(saved().bag[0]),free);
   assert(!validItem({...j,spentSlots:jarCapacity(j)+1}));
   if(id==='fusionJar'){const base=make('sword');add(base);assert(packJar(j,base));assert.equal(jarFree(j),free-1);assert(validItem(j))}
  }
  fresh();s.features=[{k:'shop',p:s.p}];const traderJar=make('cacheJar'),snack=make('rice');traderJar.contents=[snack];add(traderJar);
  shop(true);$('content').scrollTop=158;press(/^小さなおにぎり/);assert.equal($('content').scrollTop,158);assert.equal(s.gold,sellingPrice(snack));assert.equal(saved().bag[0].contents.length,0);
  fresh();finish('return','QA');s.atBase=true;book.base=freshBase();restock();
  const townJar=make('cacheJar'),meal=make('rice');townJar.contents=[meal,make('potion')];shelve(townJar);assert(save());
  const cash=book.base.purse;market(true);$('content').scrollTop=232;press(/^小さなおにぎり/);press('やめる');assert.equal($('content').scrollTop,232);
  press(/^小さなおにぎり/);const again=press('売る');again();assert.equal($('content').scrollTop,232);
  assert.equal(book.base.purse,cash+resale(meal));assert.equal(stockpile()[0].contents.length,1);
  assert.equal(decode(lastRaw).book.base.store[0].contents[0].id,'potion');
  console.log('Jar sales: mixed selection, full bag, floor, protection, debt, fixed charges, town, replay and save OK')
 }
 fresh();finish('return','QA');s.atBase=true;book.base=freshBase();restock();book.bank=10000;assert(save());
 bankScreen();$('amount').value='20';const twice=press('引き出す');twice();assert.equal(book.bank,9980);$('amount').value='20';press('預ける');assert.equal(book.bank,10000);
 const z=make('cacheJar');z.contents=[make('rice')];shelve(z);assert(save());warehouse();press(/^旅籠/);press(/を倉庫へ/);assert(stockpile().some(v=>v.id==='rice'));
 for(const pin of [false,true]){
  shelve(make('ironSword'));shelve(make('spear'));let [a,b]=stockpile().slice(-2);b.pin=pin;assert(save());
  const fundsBefore=funds();fusionPreview(a,b,smithy);const again=press('合成する');
  if(pin){assert(stockpile().includes(b));press('保護を外して合成')}
  again();assert.equal(funds(),fundsBefore-BASE.fusionFee);assert(!stockpile().includes(b));assert(decode(lastRaw))
 }
 console.log('Direct commands: 12 throw paths, stack replay, protection, four jar uses, barter, checkout, bulk sale, bank, warehouse, both fusion paths OK');
 fresh();assert(save());saveFailure();assert(blocked);press('保存を再試行');assert(!blocked);assert(!dialog);
 fresh();s.features=[{p:s.p,k:'shop'}];s.gold=500;s.stock=[make('rice')];shop();
 const cost=quote(s.stock[0]);const againBuy=press(/Gで買う/);againBuy();assert.equal(s.gold,500-cost);assert.equal(s.bag.length,1);
 press('売る');press(/Gで売る/);assert(!s.bag.length);assert.equal(saved().turn,0);
 // 8 directions, corners, blocked routes, exchange, separation and floor notices.
 function pairStart(){
  fresh();s.friend={hp:32,lv:1,follow:true};s.companionPos=s.p-1;s.water=[];s.air=[];s.stock=[];s.leave=false;book.motion=true;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)s.tiles[s.p+y*W+x]=1;
  reveal()
 }
 for(const d of dirs){
  pairStart();const p=s.p;s.companionPos=p-d;
  run(()=>move(d));assert.equal(s.p,p+d);assert.equal(s.companionPos,p);
  const walk=flying.find(v=>v.model==='ally');assert(walk&&walk.from===p-d&&walk.p===p);
  for(const phase of [0,.15,.4,.85,1])draw(walk.start+phase*(walk.end-walk.start));
  run(()=>move(-d));assert.equal(s.companionPos,p+d);assert.equal(s.turn,2);
  assert.equal(decode(lastRaw).run.companionPos,p+d)
 }
 pairStart();const startPoint=s.p;
 s.tiles[s.p-W-1]=0;run(()=>move(-W));assert.equal(s.companionPos,startPoint);
 run(()=>move(1));assert.equal(s.companionPos,startPoint-W);
 pairStart();s.companionPos=s.p-2;const origin=s.companionPos;
 for(const d of dirs)s.tiles[origin+d]=0;
 companion();assert.equal(s.companionPos,origin);
 pairStart();const at=s.companionPos;
 const mob=spawn(at-1,'bud');travelMob(mob,at);assert.equal(mob.p,at-1);assert(!spawn(at,'rat'));
 s.friend.follow=false;const beforeHP=mob.hp;companion();assert(mob.hp<beforeHP);assert.equal(s.companionPos,at);
 pairStart();const prev=s.companionPos;warpWho(s);companion();assert(dist(prev,s.companionPos)<=1);
 pairStart();s.bag=Array.from({length:CAP},()=>make('ironSword'));
 s.loot=[{...make('shard'),p:s.p+1}];run(()=>move(1));
 assert($('underfoot').textContent.includes('星の欠片'));assert(s.log.some(([m])=>m.includes('星の欠片')&&m.includes('いっぱい')));
 say('1');say('2');hud();assert($('underfoot').textContent.includes('星の欠片'));
 run(()=>move(-1));assert(!$('underfoot').textContent);
 pairStart();s.leave=true;s.aliases.potion='琥珀色の薬';s.known=s.known.filter(i=>i!=='potion');
 s.loot=[{...make('potion'),p:s.p+1}];run(()=>move(1));assert.equal($('underfoot').textContent,'足元　琥珀色の薬');
 s.leave=false;run(()=>move(-1));run(()=>move(1));assert(!$('underfoot').textContent);assert(s.bag.some(i=>i.id==='potion'));
 pairStart();const ware={...make('stone',4),p:s.p+1};s.stock=[ware];run(()=>move(1));assert($('underfoot').textContent.includes('×4'));assert($('underfoot').textContent.includes(quote(ware)+' G'));
 console.log('Ally steps, swaps, turns, blocking, combat, separation, reload and named floor items OK');
 let walked=0;
 for(let i=1;i<=20;i++){
  newRun('trail',i*997,false);s.friend={hp:32,lv:1,follow:true};s.companionPos=allyStart();s.leave=true;s.mobs=[];s.traps=[];s.ambush=0;
  const path=route(s.p,s.exit);
  for(const q of path){
   const oldHero=s.p,oldFriend=s.companionPos;effects=[];move(q-oldHero);
   assert.equal(s.companionPos,oldHero);assert(near(oldFriend,s.companionPos));assert.equal(s.p,q);walked++
  }
  descend();assert(near(s.p,s.companionPos));assert(!enemy(s.companionPos))
 }
 console.log(walked,'consecutive follower steps on 20 generated routes including corners and stairs OK');
 const events={},docEvents={};
 document.addEventListener=(k,f)=>docEvents[k]=f;
 window.addEventListener=(k,f)=>events[k]=f;
 const pad=$('pad'),buttons=[...dirs,0].map(d=>({
   dataset:{d},closest:k=>k==='#pad'?pad:null,events:{},classList:{add(){},remove(){},toggle(){}},
   getBoundingClientRect:()=>({left:0,top:0,right:46,bottom:46}),
   addEventListener(k,f){this.events[k]=f}
 }));
 pad.children=buttons;pad.querySelectorAll=()=>buttons;
 const evt=(target,primary=true)=>({button:0,isPrimary:primary,pointerId:primary?41:42,target,preventDefault(){},stopImmediatePropagation(){}});
 function pressDown(b){let e=evt(b);docEvents.pointerdown(e);b.onpointerdown(e)}
 function release(b){b.events.pointerup(evt(b))}
 function resetPad(){
  close();stop();newRun('trail',818,false);s.opened=true;s.loot=[];s.mobs=[];s.traps=[];s.features=[];s.water=[];s.air=[];s.stock=[];s.food=70;
  s.aliases={};s.hp=s.max;book.motion=false;book.music=false;book.sound=false;reveal()
 }
 resetPad();listen();
 {
  const checkBack=()=>{assert(dialog&&$('close').hidden&&!$('back').hidden);assert.equal($('back').textContent,'‹ 戻る')};
  fresh();const jar=make('cacheJar');jar.contents=[make('rice')];add(jar);add(make('potion'));
  inventory();assert(!$('close').hidden);$('content').scrollTop=126;press(/^旅籠/);checkBack();
  $('content').scrollTop=29;press(/^小さな/);checkBack();$('back').onclick();checkBack();assert.equal($('content').scrollTop,29);
  press('その他');checkBack();$('veil').onclick({target:$('veil')});checkBack();assert($('heading').textContent.startsWith('旅籠'));
  $('back').onclick();assert.equal($('content').scrollTop,126);assert(!$('close').hidden);press(/^回復薬/);checkBack();$('back').onclick();assert.equal(s.turn,0);
  for(const fromBag of [true,false])for(const full of [true,false]){
   fresh();const give=make('stone',7),get=make('cacheJar');get.contents=[make('herb')];add(give);get.p=s.p;s.loot.push(get);
   if(full)while(s.bag.length<CAP)add(make('rice'));
   const count=s.bag.length;
   if(fromBag){inventory();press(/^投げ石/);checkBack()}
   else{$('ground').onclick();checkBack();press('交換');checkBack()}
   const replay=press(fromBag?'交換':/^投げ石/);replay();
   assert.equal(s.turn,1);assert.equal(s.bag.length,count);assert.equal(s.bag[0],get);assert.equal(item(s.p).uid,give.uid);assert.equal(item(s.p).n,7);
   assert.equal(saved().bag[0].contents[0].id,'herb');assert.equal(saved().loot.length,1);
   openJar('旅籠');press('交換');assert.equal(s.bag[0].uid,give.uid);assert.equal(item(s.p).contents[0].id,'herb');assert.equal(saved().turn,2)
  }
  fresh();const a=make('ironSword'),b=make('rice');add(a);b.p=s.p;s.loot.push(b);
  a.pin=true;detail(a);assert.throws(()=>press('交換'),/Missing/);a.pin=false;s.weapon=a.uid;a.cursed=true;detail(a);assert.throws(()=>press('外して交換'),/Missing/);
  a.cursed=false;detail(a);s.loot=[{...make('potion'),p:s.p}];press('外して交換');assert.equal(s.turn,0);assert.equal(s.weapon,a.uid);
  detail(a);press('外して交換');assert(!s.weapon&&item(s.p)===a);assert.equal(s.turn,1);
  fresh();const stack1=make('stone',3),stack2=make('stone',4),rice=make('rice');add(stack1);add(rice);stack2.p=s.p;s.loot.push(stack2);
  swapGround(rice);assert.equal(s.bag.length,1);assert.equal(s.bag[0].n,7);assert.equal(item(s.p),rice);
  console.log('One-level item navigation, offset restoration, pack and ground swaps, containers, stacks, stale targets, protection and replay OK')
 }

 for(const b of buttons){
  resetPad();const start=s.p;
  $('face').onclick();pressDown(b);release(b);assert.equal(s.turn,0);assert.equal(s.p,start);
  if(b.dataset.d)assert.equal(s.face,b.dataset.d);
  pressDown(b);release(b);assert.equal(s.turn,1);assert.equal(s.p,start+b.dataset.d);assert(!hold)
 }
 resetPad();const east=buttons[4];pressDown(east);assert(hold);assert.equal(hold._idleTimeout,500);
 east.onpointermove({...evt(east),clientX:62,clientY:16});assert(!hold);release(east);
 for(const name of ['pointercancel','lostpointercapture','blur','pagehide','secondary']){
  resetPad();pressDown(east);assert(hold);
  if(name==='secondary')docEvents.pointerdown(evt(east,false));
  else if(name in events)events[name]();else east.events[name](evt(east));
  assert(!hold,name);assert.equal(s.turn,1);release(east)
 }
 for(const event of ['selectstart','dragstart','touchstart']){
  let stopped=false;docEvents[event]({target:{closest:k=>k==='footer'},cancelable:true,preventDefault(){stopped=true}});assert(stopped,event)
 }
 resetPad();s.traps=[{k:'spike',p:s.p+1,shown:true}];pressDown(east);release(east);assert(dialog);assert(!hold);assert.equal(s.turn,0);
 backTo?.();close();stop();console.log('Input callbacks: eight directions, wait, aim, 500ms timer, drag, secondary, pointercancel, lost capture, blur, pagehide and trap stop OK')
 console.log(ids.length,'distinct 32px items, binary alpha, all details, 80 poses,',Object.keys(beasts).length,'enemy sets (5 poses each), 5 biomes, 13 traps, 18 menu builders OK')
}
new Function('fs','assert','document','window','location','localStorage','setInterval',src.replace('loadWeaponArt();setup();listen();','('+tests+ ')()'))(fs,assert,document,{addEventListener(){}},{search:''},{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},()=>{})
