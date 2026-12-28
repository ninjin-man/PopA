// Gameplay priorities and save continuity. Run with Node from repository root.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('index.html','utf8').split('<script>')[1];
const rules=src.split('// Sprite sheets')[0],persistence=src.slice(src.indexOf('const storage='),src.indexOf("window.addEventListener('storage'"));
vm.runInNewContext(rules+persistence+`
const practice=false,stop=()=>{},show=()=>{};
const reset=(mode='trail')=>{book.base=freshBase();book.bank=0;restock();newRun(mode,818,false);s.mobs=[];s.loot=[];s.features=[];s.traps=[];s.stock=[];s.aliases={};s.bag=[];s.weapon=s.shield=s.bracelet=0;effects=[];reveal()};
const addNew=(id,n=1)=>{const o=make(id,n);assert(add(o));return o};
const raw=()=>JSON.stringify({run:s,book});
const valid=()=>assert(decode(raw()),'invalid save');
const reload=()=>{const a=decode(raw());assert(a);s=a.run;book=a.book;reveal()};
reset();const p=s.p;
for(const d of dirs){
 reset();const a=spawn(p+d,'rat');s.face=-d;s.locked=true;
 tick();assert.equal(s.face,d);assert(!s.locked);assert.equal(s.turn,1);
 reload();assert.equal(s.face,d);s.mobs[0].sleep=4;attack();assert(s.mobs.length===0||s.mobs[0].hp<a.hp);
 reset();const shooter=spawn(p+2*d,'archer');s.face=-d;tick();assert.equal(s.face,d);assert(s.hp<s.max);
 reset();s.face=-d;const caster=spawn(p+2*d,'flare');caster.spell=[p];tick();assert.equal(s.face,d);assert(s.hp<s.max)
}
{
 reset();spawn(p-1,'rat');spawn(p+W,'rat');s.rnd=10000;tick();assert.equal(s.face,W);assert(s.hp<s.max);
 reset();s.face=1;s.rnd=1;const shield=addNew('windShield');s.shield=shield.uid;
 const dodged=spawn(p-W,'rat');s.rnd=10052;harmBy(dodged,4);assert(effects.some(v=>v.type==='avoid'&&v.label==='回避'));assert.equal(s.hp,s.max);assert.equal(s.face,1);
 reset();s.face=1;s.shield=addNew('mirrorShield').uid;harmBy(spawn(p-W,'archer'),3,true);assert.equal(s.face,1);assert.equal(s.hp,s.max);
 reset();s.face=-W;book.turnOnHit=false;const e=spawn(p+1,'rat');harmBy(e,5);assert.equal(s.face,-W);delete book.turnOnHit;
 hurt(2,'毒草');detonate(p,1);assert.equal(s.face,-W);
 detonate(e.p,1,e);assert.equal(s.face,1);
 reset();s.face=W;const a=spawn(p-1,'rat');s.friend={lv:1,hp:32,follow:true};s.companionPos=p+2;move(1);assert.equal(s.face,1);
 reset();s.food=21;feed(-4);assert(s.log.at(-1)[0].includes('17％'));feed(-8);assert(s.log.at(-1)[0].includes('9％'));feed(-10);assert(s.log.at(-1)[0].includes('空腹'));
 reset();move(1);assert(s.visited[p]&&s.visited[p+1]);reload();assert(s.visited[p]);s.floor=2;floor();assert.equal(Object.keys(s.visited).length,1);
 delete s.visited;reload();assert(!s.visited);const from=s.p;move(1);assert(s.visited[from]&&s.visited[s.p]);
}
console.log('8-way melee, counter, ranged, telegraph, last hit, reflection, dodge, trap, blast, food thresholds and trail OK');
reset();

s.loot=[{...make('rice'),p:p+1},{...make('berry'),p:p+2}];
move(1,true);assert(item(s.p));move(1);assert(!item(s.p)&&s.bag.length===1);
reset();s.face=1;s.friend={hp:6,lv:1,follow:true};s.companionPos=p+1;
let foe=spawn(p+2,'archer');foe.sleep=12;
assert(!sightLine(foe.p,p));let wand=addNew('sleepStaff'),charges=wand.left;
use(wand);assert.equal(wand.left,charges);assert.equal(s.turn,0);
toss(addNew('herb'));assert.equal(s.friend.hp,15);
toss(addNew('stone'));assert.equal(foe.hp,foe.max);assert(item(p+1));
reset();foe=spawn(p-1,'rat');foe.sleep=3;s.face=1;s.traps=[{k:'spike',p:p+1}];attack();assert(trap(p+1).shown&&foe.hp===foe.max);
foe.sleep=0;s.rnd=1;s.face=-1;attack();assert.equal(foe.hp,foe.max);assert.equal(s.turn,2);
reset();let power=atk();use(addNew('poison'));assert.equal(s.str,7);assert(atk()<power);use(addNew('herb'));assert.equal(atk(),power);
use(addNew('strengthHerb'));assert.equal(s.strMax,9);assert(atk()>power);
use(addNew('bigRice'));assert.equal(s.foodMax,104);reload();assert.equal(s.food,104);assert.equal(s.str,9);
let shield=addNew('towerShield');s.shield=shield.uid;assert.equal(taken(20),14);assert.equal(taken(40),28);
reset();s.hp=8;for(let i=0;i<9;i++)brace();assert.equal(s.hp,11);assert.equal(s.food,100);tick();assert.equal(s.food,99);
reset();foe=spawn(p+3,'rat');promote(foe);assert(foe.ascended&&foe.fast&&foe.power);act(foe);assert.equal(dist(p,foe.p),1);assert(effects.some(v=>v.via));foe.slow=2;let hp=s.hp;act(foe);assert.equal(s.hp,hp);
reset();foe=spawn(p+1,'bat');foe.confused=3;foe.atk=20;spawn(p+2,'rat');act(foe);assert(foe.fast);assert.equal(s.xp+s.kills+s.gold,0);
reset();s.water=[p+1];s.air=[p+2];move(1);assert.equal(s.turn,0);assert(!terrain(p+2,s));assert(terrain(p+2,{k:'bat'}));assert(terrain(p+1,{k:'leech'}));assert(!terrain(p+1,{k:'rat'}));
use(addNew('wing'));move(1);move(1);assert.equal(s.p,p+2);s.float=1;tick();assert(terrain(s.p)&&!s.float);
reset();s.traps=[{k:'dart',p:p+1}];s.rnd=1;move(1);assert(trap(s.p).shown);assert.equal(s.hp,24);land(false,true);assert(!trap(s.p));assert.equal(s.hp,20);
let arrow=s.bag.find(o=>o.id==='arrow');assert(arrow);s.face=-1;toss(s.bag[0]);assert(s.loot.some(o=>o.id==='arrow'));
reset();let a={...make('sword'),unchecked:true,plus:-1,cursed:true},b={...a,uid:++s.uid};add(a);add(b);
assert(!label(a).includes('呪')&&!label(a).includes('-1'));identify(a);assert(label(a).includes('呪')&&!label(b).includes('呪'));
assert(targets(addNew('identifyScroll')).includes(b));assert(!jarFusion(make('sword'),make('sword')));
reset();s.face=1;foe=spawn(p+2,'hungry');foe.gullet=true;foe.sleep=5;
a=addNew('ironSword');a.plus=2;b=addNew('spear');b.plus=1;toss(a);reload();foe=s.mobs[0];toss(s.bag[0]);assert.equal(foe.belly.plus,3);reload();foe=s.mobs[0];hit(foe,foe.hp);valid();assert(s.loot.some(o=>o.uid===a.uid&&o.seal==='spear'&&o.plus===3));
function marketRoom(){
 reset();s.shopZone=room(p);s.features.push({p:p+1,k:'shop'});s.stock=[{...make('potion'),p:p-1}];s.gold=1000;
 assert(borrow(s.stock[0]));reload();assert(hasDebt()&&!s.stock.length)
}
marketRoom();assert(refund(s.bill[0]));assert(!hasDebt());assert.equal(s.stock.length,1);
marketRoom();let leave=addNew('escape');use(leave);assert(s.bag.includes(leave)&&!s.over&&hasDebt());
marketRoom();let fee=s.bill[0].fee;use(s.bag[0]);assert(!refund(s.bill[0]));assert(checkout());assert.equal(s.gold,1000-fee);assert(!checkout());valid();
marketRoom();let j=addNew('cacheJar');assert(packJar(j,s.bag[0]));s.zones[p+1]=0;move(1);assert.equal(s.p,p);assert(hasDebt()&&!s.wanted);walkStep(1);assert(s.wanted&&!hasDebt()&&s.mobs.some(e=>e.owner));assert.equal(j.contents.length,1);reload();
marketRoom();s.p=s.exit;land();assert(s.wanted&&!hasDebt());valid();
reset();delete s.foodMax;delete s.str;delete s.strMax;reload();assert.equal(s.foodMax,100);assert.equal(s.str,8);
for(const full of [false,true])for(const busy of [false,true]){
 reset();const stolen=addNew('stone',7),id=stolen.uid;const thief=spawn(p+1,'thief');harmBy(thief,1);
 assert(thief.stolen===stolen);addNew('stone',2);if(full)while(s.bag.length<CAP)addNew('rice');
 if(busy)s.loot.push({...make('ironSword'),p:p+1});reload();
 const inventory=JSON.stringify(s.bag);hit(s.mobs[0],s.mobs[0].hp);reload();
 assert.equal(JSON.stringify(s.bag),inventory);const found=s.loot.filter(o=>o.uid===id);
 assert.equal(found.length,1);assert.equal(found[0].n,7);
 if(busy){assert.equal(item(p+1).id,'ironSword');assert.equal(found[0].p,p+1+W)}
 else assert.equal(found[0].p,p+1)
}
reset();const wallet=addNew('cacheJar'),coins={...make('coins',85),p:s.p};s.loot.push(coins);
while(s.bag.length<CAP)addNew('rice');
assert(packJar(wallet,coins));assert(!item(s.p));assert.equal(s.gold,0);assert(withdrawSelected(wallet,[coins]));assert.equal(s.gold,85);assert(!unpackJar(wallet,coins));assert.equal(s.gold,85);valid();
for(const cap of [3,4,5]){
 reset();let jar=addNew('changeJar');jar.jarCap=cap;
 for(let n=cap;n>0;n--){const obj={...make('rice'),p:s.p};s.loot.push(obj);
 assert(packJar(jar,obj));assert(!packJar(jar,obj));reload();jar=s.bag[0];assert.equal(jarFree(jar),n-1)}
}
reset();const cache=addNew('cacheJar');const herb=addNew('herb');assert(packJar(cache,herb));
s.traps.push({p:s.p,k:'spike'});assert(!putFromJar(cache,herb));s.traps=[];
s.features.push({p:s.p,k:'exit'});assert(!putFromJar(cache,herb));s.features=[];
const old={...make('rice'),p:s.p};s.loot.push(old);s.loot[0]={...make('ironSword'),p:s.p};
assert(!putFromJar(cache,herb,old));assert.equal(cache.contents[0],herb);valid();
// A turn can begin by facing an enemy for free, or by intentionally committing an attack.
for(const d of dirs){
 reset();const target=spawn(p+d,'rat');target.hp=target.max=100;target.sleep=5;
 move(d);assert.equal(s.face,d);assert.equal(s.p,p);assert.equal(s.turn,0);assert.equal(target.hp,100);
 attack();assert.equal(s.turn,1);assert(target.hp<100);
 book.bumpAttack=true;const prev=target.hp;move(d);assert(target.hp<prev);assert.equal(s.turn,2);delete book.bumpAttack
}
for(const d of dirs.filter(diag))for(const wall of [Math.sign(d)*W,d-Math.sign(d)*W]){
 reset();const other=d-wall;s.tiles[p+wall]=0;s.face=d;const q=p+d;
 const e=spawn(q,'archer');e.hp=e.max=100;
 const arrow=addNew('arrow',3),stone=addNew('stone'),rod=addNew('lightningStaff');
 assert(!near(p,q)&&!step(p,d));assert(!aimLine(stone,d).length);assert(!trace(p,d,2).length);
 assert.equal(aimLine(arrow,d).at(-1),q);assert.equal(aimLine(rod,d).at(-1),q);assert(linedUp(e));
 s.face=-d;brace();assert(s.hp<s.max);assert.equal(s.face,d);e.sleep=8;
 attack();assert.equal(e.hp,100);
 toss(arrow);assert(e.hp<100);assert.equal(arrow.n,2);const h=e.hp;
 cast(rod);assert.equal(rod.left,2);assert.equal(e.hp,h-bolt());
 s.tiles[p+other]=0;assert(!sightLine(q,p));assert(!aimLine(arrow,d).length);
 cast(rod);assert.equal(rod.left,2);toss(arrow);assert.equal(arrow.n,2)
}
{
 reset();const e=spawn(p+1,'thief');const gear=addNew('rice');s.face=-1;s.guard=2;s.rnd=1;
 harmBy(e,8);assert.equal(s.face,-1);assert.equal(s.hp,24);assert.equal(s.guard,2);assert(!e.stolen&&s.bag.includes(gear));
 assert(effects.some(a=>a.type==='avoid'&&a.label==='ミス'));
 s.rnd=10000;harmBy(e,8);assert.equal(s.face,1);assert.equal(e.stolen,gear);
 reset();const rat=spawn(p+1,'rat');s.rnd=818;
 let misses=0,both=0,previous=false;
 for(let n=0;n<20000;n++){
  const missed=meleeMiss(rat);if(missed)misses++;if(!missed&&!previous&&n)both++;previous=missed
 }
 assert(misses>2050&&misses<2350);assert(both>15400&&both<16300);
 console.log('Melee sample: misses',misses,'/ 20000. Consecutive hits',both,'/ 19999.')
}
{
 reset();s.hp=10;brace();s.face=1;attack();reload();assert.equal(s.recovery,2);
 const a=spawn(s.p+1,'tank');a.sleep=12;attack();assert.equal(s.hp,10);
 use(addNew('rice'));assert.equal(s.hp,10);assert.equal(s.recovery,2);
 move(-1);assert.equal(s.hp,11);assert.equal(s.recovery,0);
 s.food=0;s.recovery=2;brace();assert.equal(s.hp,10);assert.equal(s.recovery,2);
 reset('abyss');const e=spawn(s.p+1,'rat');assert.equal(forecast(e),'');
 e.spell=[s.p];assert(forecast(e).includes('予告'));book.abyssForecast=true;assert(forecast(e).includes('被ダメージ'));delete book.abyssForecast;
 reset();assert(forecast(spawn(p+1,'rat')).includes('被ダメージ'))
}
{
 reset();s.energy=0;s.friend={lv:1,hp:32};s.companionPos=p+1;
 const fightTogether=()=>{const a=spawn(p+2,'rat');a.hp=1;companion();assert(!enemy(p+2))};
 fightTogether();assert.equal(s.friend.lv,1);assert(s.friend.xp>0);assert(s.xp>0);assert(!s.energy);reload();
 const next=allyNeed(s.friend);s.friend.xp=next-1;fightTogether();assert.equal(s.friend.lv,2);assert.equal(s.energy,0);valid()
}
for(const amount of [1,57,300]){
 reset();s.face=1;s.gold=400;const pile={...make('coins',amount),p};s.loot.push(pile);
 const t=spawn(p+2,'tank');t.hp=t.max=99;t.sleep=5;toss(pile);
 assert.equal(t.hp,99-Math.min(30,Math.max(1,Math.floor(amount/5))));assert(!item(p));assert.equal(s.gold,400);
 toss(pile);assert.equal(s.turn,1);valid()
}
{
 reset();s.face=1;const o={...make('coins',99),p};s.loot.push(o);s.tiles[p+1]=0;toss(o);assert.equal(item(p),o);assert.equal(s.turn,0);
 s.tiles[p+1]=1;toss(o);assert.equal(s.loot.length,1);assert.equal(s.loot[0].n,99);assert.equal(s.loot[0].uid,o.uid);assert.equal(s.gold,0)
}
for(const [base,donor,mark] of [['ironSword','potion','club'],['ironSword','knockStaff','spear'],['ironShield','wing','windShield'],['ironShield','ironStone','spikedShield']]){
 reset();s.face=1;const a=spawn(p+2,'tank');a.gullet=true;a.sleep=6;
 const first=addNew(base),material=addNew(donor,donor==='ironStone'?4:1);
 toss(first);assert(intent(a).includes(itemDefs[donor].name));toss(material);assert.equal(a.belly.uid,first.uid);assert.equal(a.bites,2);assert(imprints(a.belly).includes(mark));
 if(donor==='ironStone'){assert.equal(material.n,3);toss(material);assert.equal(material.n,3);assert.equal(s.turn,2)}
 reload();hit(enemy(p+2),1000);assert.equal(item(p+2).uid,first.uid);assert(imprints(item(p+2)).includes(mark));valid()
}
{
 reset();const ring=addNew('ironShield');s.shield=ring.uid;
 const protect=addNew('cacheJar');protect.contents=[{...make('herb'),pin:true}];
 addNew('stone',3).pin=true;addNew('rice').supply=true;
 const loose=addNew('arrow',9);newTrap({p,k:'trip'},s);
 assert.equal(s.loot.length,1);assert.equal(s.loot[0].uid,loose.uid);assert.equal(s.loot[0].n,9);assert.equal(s.bag.length,4);valid();
 reset();const jar=addNew('cacheJar');jar.contents=[make('herb'),make('rice')];const ids=jar.contents.map(o=>o.uid);
 s.rnd=1;tripPack();assert(!s.bag.length);assert.equal(s.loot.length,2);assert(ids.every(uid=>s.loot.some(o=>o.uid===uid)));valid();
 reset();addNew('herb');s.traps=dirs.map(d=>({p:p+d,k:'spike'}));tripPack();assert.equal(s.bag.length,1);assert(!s.loot.length);
 reset('abyss');s.floor=90;detonate(s.p,1);assert.equal(s.hp,14);
 reset();detonate(s.p,1);assert.equal(s.hp,20)
}
{
 reset();s.shopZone=room(p);const jar=addNew('cacheJar'),inside=make('rice');jar.contents=[inside];
 assert(putFromJar(jar,inside));assert.equal(floorOffers().length,1);assert.equal(s.gold,0);
 reload();assert.equal(floorOffers().length,1);pickup();assert(!floorOffers().length);assert(!s.bag.find(o=>o.id==='rice').onOffer);
 const sample=addNew('herb');s.bill=[{uid:sample.uid}];drop(sample);assert(!floorOffers().length);
 tripPack();assert(!floorOffers().length);
 marketRoom();const debt=s.bag[0];assert(unpaid(debt));tripPack();assert(s.bag.includes(debt));assert(hasDebt());assert(!floorOffers().length);valid();
 reset();const special=addNew('cacheJar');special.contents=[{...make('herb'),supply:true}];tripPack();assert(s.bag.includes(special));
 s.recovery=3;assert(!decode(raw()));s.recovery=1;s.friend={lv:1,hp:10,xp:-1};assert(!decode(raw()))
}
console.log('Direction, corners, recovery, partner, floor throws, mixed materials, tripping, deep blasts and shop floor OK');
{
 const gains={rice:3,bigRice:4,roast:2,royalMeal:5,staleRice:0,berry:1,mushroom:1,honey:2,seed:2,hardBread:2,driedMeat:2};
 assert.deepEqual(Object.keys(gains).sort(),group('food').sort());
 for(const where of ['bag','floor','jar']){
  const eat=(id,blessed=false)=>{
   const o=make(id);o.blessed=blessed;let jar;
   if(where==='bag')add(o);
   else if(where==='floor'){o.p=s.p;s.loot.push(o)}
   else{jar=addNew('cacheJar');jar.contents=[o]}
   use(o,null,jar);assert.equal(s.turn,1);assert(!item(s.p)&&!s.bag.includes(o)&&!jar?.contents.length);reload()
  };
  for(const id of group('grass')){
   reset();s.food=41;eat(id);assert.equal(s.food,46,id);
   if(id==='herb'){assert.equal(s.max,25);assert.equal(s.hp,25)}
  }
  for(const blessed of [true,false]){
   reset();s.hp=23;s.food=70;eat('herb',blessed);assert.equal(s.hp,24);assert.equal(s.max,24);assert.equal(s.food,blessed?78:75);
   reset();s.food=99;eat('bigRice',blessed);assert.equal(s.foodMax,100);assert.equal(s.food,100)
  }
  for(const [id,n] of Object.entries(gains)){
   reset();s.food=s.foodMax=113;eat(id);assert.equal(s.foodMax,113+n,id);assert.equal(s.food,113+n,id);
   assert.equal(s.hp,id==='staleRice'?22:24)
  }
  for(const n of [199,200]){reset();s.food=s.foodMax=n;eat('royalMeal');assert.equal(s.foodMax,200);assert.equal(s.food,200)}
 }
 console.log('Grass and food, full and partial, blessings, 200 cap, inventory, ground, storage and reload OK')
}
let count=0,water=0,fast=0,shops=0,swallow=0;
for(let seed=1;seed<=20;seed++){
 newRun('abyss',seed,false);assert(s.loot.some(o=>o.id==='identifyScroll'));assert(s.loot.some(o=>unknown(o)&&kind(o)==='staff'));
 for(const f of [2,15,16,35,36,60,61,62,99]){
  s.floor=f;floor();valid();assert(route(s.p,s.exit,false,true).length);
  if(f===35)assert(s.loot.some(o=>o.id==='forgeJar'));
  if(f===61)assert(s.loot.some(o=>o.id==='wing'||o.id==='sleepStaff'));
  if(s.shopZone){
   const owner=s.features.find(a=>a.keeper),r=s.rooms[s.shopZone-1];
   assert.equal(owner.p,r.c);assert(!terrain(r.c,s));assert.equal(s.stock.length,7);
   assert.equal(new Set(s.stock.map(o=>o.p)).size,7);
   for(const o of s.stock){
    assert.equal(dist(o.p,r.c),1);assert.equal(room(o.p),s.shopZone);
    assert(!trap(o.p)&&!item(o.p)&&!enemy(o.p)&&!feature(o.p)&&terrain(o.p))
   }
   assert(route(s.p,r.c+W,false,true).length);if(f===2)shops++
  }
  water+=+!!s.water.length;fast+=+s.mobs.some(e=>e.fast);swallow+=+s.mobs.some(e=>e.gullet);count++
 }
}
assert(water&&fast&&swallow&&shops&&shops<20);console.log('Gameplay OK',{count,water,fast,swallow,shops});
})();`,{crypto:require('node:crypto').webcrypto,console,assert});
