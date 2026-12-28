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
 reset();spawn(p-1,'rat');spawn(p+W,'rat');tick();assert.equal(s.face,W);
 reset();s.face=1;s.rnd=1;const shield=addNew('windShield');s.shield=shield.uid;
 harmBy(spawn(p-W,'rat'),4);assert.equal(s.hp,s.max);assert.equal(s.face,1);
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
use(addNew('bigRice'));assert.equal(s.foodMax,101);reload();assert.equal(s.food,101);assert.equal(s.str,9);
let shield=addNew('towerShield');s.shield=shield.uid;assert.equal(taken(20),14);assert.equal(taken(40),28);
reset();s.hp=8;for(let i=0;i<9;i++)tick();assert.equal(s.hp,11);assert.equal(s.food,100);tick();assert.equal(s.food,99);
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
