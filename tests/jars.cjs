// Core jar rules, storage ownership and replay safety. Node 20+; no real save touched.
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
const uid=o=>s.bag.find(i=>i.uid===o.uid);
reset();let j=addNew('cacheJar'),j2=addNew('cacheJar'),f=addNew('fusionJar');
assert(jarCapacity(j)>=3&&jarCapacity(j)<=5);assert.equal(jarCapacity({id:'cacheJar'}),4);
assert(!packJar(j,j));assert(!packJar(j,j2));assert(!packJar(j,f));
let o=addNew('sword');o.pin=true;assert(!packJar(j,o));o.pin=false;s.weapon=o.uid;assert(!packJar(j,o));s.weapon=0;
assert(packJar(j,o));assert(!packJar(j,o));assert(!s.bag.includes(o));assert.equal(j.contents[0].uid,o.uid);
let another=addNew('healJar');assert(packJar(j,another));assert.equal(j.contents.length,2);
while(jarUsed(j)<jarCapacity(j))assert(packJar(j,addNew('potion')));
const spare=addNew('bigRice');assert(!packJar(j,spare));while(s.bag.length<CAP)addNew('potion');
assert(!unpackJar(j,j.contents[0]));assert.equal(jarUsed(j),jarCapacity(j));
take(spare,true);assert(unpackJar(j,o));assert(!unpackJar(j,o));valid();
j.jarName='回復用';const jc=j.uid;reload();j=s.bag.find(o=>o.uid===jc);assert.equal(j.jarName,'回復用');assert.equal(j.contents.length,jarCapacity(j)-1);
let bad=JSON.parse(raw());bad.run.bag[0].jarCap=99;assert(!decode(JSON.stringify(bad)));
bad=JSON.parse(raw());bad.run.bag[0].jarName='<img>';assert(!decode(JSON.stringify(bad)));
bad=JSON.parse(raw());bad.run.bag[0].contents[0].uid=bad.run.bag[1].uid;assert(!decode(JSON.stringify(bad)));
bad=JSON.parse(raw());bad.run.loot.push({...bad.run.bag[0].contents[0],p:s.p});assert(!decode(JSON.stringify(bad)));
reset();j=addNew('fusionJar');j.jarCap=4;let base=addNew('ironSword'),donor=addNew('spear');base.plus=2;base.seal='club';donor.plus=2;donor.extra=['katana'];
assert(packJar(j,base));assert.equal(jarUsed(j),1);assert(!unpackJar(j,base));assert(!packJar(j,addNew('bronzeShield')));
donor.pin=true;assert(!packJar(j,donor));donor.pin=false;donor.supply=true;assert(!packJar(j,donor));donor.supply=false;
const plan=jarPlan(j,donor);assert.equal(plan.result.plus,4);assert.equal(imprints(plan.result).join(),'club,spear,katana');
assert(packJar(j,donor));assert.equal(jarUsed(j),2);assert.equal(j.contents.length,1);assert.equal(j.contents[0].uid,base.uid);assert.equal(imprints(j.contents[0]).join(),'club,spear,katana');assert(!packJar(j,donor));
let d2=addNew('windBlade');d2.plus=1;d2.cursed=true;assert(packJar(j,d2));assert.equal(j.contents[0].plus,5);assert(j.contents[0].cursed);assert.equal(imprints(j.contents[0]).join(),'club,spear,katana,windBlade');
let d3=addNew('ironSword');assert(!packJar(j,d3));d3.plus=3;assert(packJar(j,d3));assert.equal(j.contents[0].plus,8);assert.equal(jarUsed(j),4);assert(!packJar(j,addNew('sword')));valid();
const jId=j.uid;reload();j=s.bag.find(o=>o.uid===jId);assert.equal(jarUsed(j),4);assert.equal(j.contents[0].plus,8);assert(breakJar(j));assert(!breakJar(j));assert(s.loot.some(o=>o.uid===base.uid&&o.plus===8));valid();
reset();j=addNew('fusionJar');base=addNew('knockStaff');base.left=7;donor=addNew('knockStaff');donor.left=8;assert(packJar(j,base));assert(packJar(j,donor));assert.equal(j.contents[0].left,12);assert(!packJar(j,addNew('knockStaff')));assert(!packJar(j,addNew('sleepStaff')));valid();
reset();j=addNew('fusionJar');base=addNew('ironShield');donor=addNew('ironStone',5);assert(packJar(j,base));assert(packJar(j,donor));assert.equal(donor.n,4);assert.equal(j.contents[0].seal,'spikedShield');assert(!packJar(j,donor));valid();
reset();j=addNew('cacheJar');o=addNew('potion');assert(packJar(j,o));const here=s.p;
// Completely obstruct placement without corrupting the save: rejected break is atomic.
s.features=s.tiles.map((v,i)=>i).filter(on).map(p=>({k:'spring',p}));const b=raw();assert(!breakJar(j));assert(s.bag.includes(j));assert.equal(j.contents[0].uid,o.uid);s.features=[];
j.pin=true;assert(!breakJar(j));j.pin=false;assert(breakJar(j));assert.equal(s.loot.filter(i=>i.uid===o.uid).length,1);valid();
reset();j=addNew('cacheJar');o=addNew('potion');assert(packJar(j,o));const t=s.turn;const wall=dirs.find(d=>!step(s.p,d));
if(wall)s.face=wall;else{s.face=1;s.tiles[s.p+1]=0}toss(j);assert.equal(s.turn,t+1);assert(!s.bag.includes(j));assert.equal(s.loot.filter(i=>i.uid===o.uid).length,1);valid();
for(const target of ['wall','enemy','ally','shop','wanderer'])for(const id of group('jar')){
 reset();s.face=1;const pos=s.p+2,v=addNew(id),behind=spawn(pos+1,'tank');behind.sleep=10;
 if(target==='wall')s.tiles[pos]=0;
 if(target==='enemy')spawn(pos,'tank').sleep=10;
 if(target==='ally'){s.friend={lv:1,hp:10,follow:true};s.companionPos=pos}
 if(target==='shop'){s.features.push({p:pos,k:'shop',keeper:true});s.shopZone=room(pos)}
 if(target==='wanderer')s.features.push({p:pos,k:'wanderer'});
 const hitAt=target==='wall'?pos-1:pos;
 assert.equal(jarFlight().p,hitAt);
 toss(v);assert(!s.bag.includes(v));assert(!s.loot.some(i=>i.uid===v.uid));
 assert.equal(s.turn,1);assert(effects.some(f=>f.type==='shatter'&&f.p===hitAt));assert.equal(behind.hp,behind.max);valid()
}
{
 reset();s.face=1;const bag=addNew('cacheJar'),v=addNew('healJar');assert(packJar(bag,v));
 s.features=[{k:'shop',p:s.p+1,keeper:true}];s.shopZone=room(s.p);toss(bag.contents[0],bag);
 assert.equal(s.turn,1);assert(!bag.contents.length);assert(s.bag.includes(bag));valid()
}
{
 reset();s.face=1;const jar=addNew('cacheJar');jar.jarCap=5;
 for(let i=0;i<5;i++)assert(packJar(jar,addNew('sword')));
 const ids=jar.contents.map(o=>o.uid),center=s.p+1;
 s.features=[{k:'shop',p:center,keeper:true}];s.shopZone=room(s.p);
 s.stock=dirs.filter(d=>d!==W).map(d=>({...make('rice'),p:center+d}));
 toss(jar);assert.equal(s.turn,1);assert.equal(new Set(s.loot.map(o=>o.p)).size,5);
 assert(s.loot.every(i=>ids.includes(i.uid)&&!marketItem(i.p)&&i.p!==center));reload();
 assert(ids.every(id=>s.loot.filter(o=>o.uid===id).length===1))
}
{
 reset();const jar=addNew('cacheJar');assert(packJar(jar,addNew('rice')));s.face=1;
 for(let i=1;i<=9;i++)s.tiles[s.p+i]=1;
 toss(jar);assert.equal(item(s.p+8).uid,jar.uid);assert.equal(item(s.p+8).contents[0].id,'rice');assert.equal(s.turn,1);
}
console.log('All jar types, wall, enemy, ally, keeper, traveler, occupied landing, nested throw and range OK');
reset();j=addNew('cacheJar');o=addNew('potion');drop(j);assert(item(s.p)?.uid===j.uid);let ground=item(s.p);assert(packJar(ground,o));assert(unpackJar(ground,o));assert(!packJar(j,o));valid();
reset();j=addNew('fusionJar');base=addNew('ironSword');base.ic=true;j.ic=true;assert(packJar(j,base));j.jarName='継承';finish('return','test');const key=stockpile()[0].key;assert(packPlan('artisan',[key],0,false));assert(depart('trail',[key],0,false));j=s.bag.find(o=>o.id==='fusionJar');assert.equal(j.jarName,'継承');assert.equal(jarUsed(j),1);assert(j.contents[0].ic);valid();
reset();j=addNew('cacheJar');j.ic=true;assert(packJar(j,addNew('potion')));finish('return','test');assert(!packPlan('artisan',[stockpile()[0].key],0,false));
reset('abyss');j=addNew('fusionJar');assert(packJar(j,addNew('sword')));finish('return','test');assert.equal(stockpile().length,0);valid();
for(const id of Object.keys(presses)){
 reset();let jar=addNew(id);assert.equal(jar.uses,presses[id]);
 s.hp=12;s.food=35;let before=price(jar);
 use(jar);assert.equal(jar.uses,presses[id]-1);assert(s.bag.includes(jar));assert(price(jar)<before);
 if(id==='healJar')assert.equal(s.hp,s.max);
 if(id==='foodJar')assert.equal(s.food,85);
 if(id==='mapJar')assert(s.seen[s.exit]);
 if(id==='guardJar')assert(s.guard>0);
 valid();reload();jar=uid(jar);
 const rem=jar.uses;for(let m=0;m<rem;m++){s.mobs=[];use(jar)}
 assert(!s.bag.includes(jar));valid()
}
reset();delete s.vesselRules;
let oldHeal=addNew('healJar');use(oldHeal);assert(!s.bag.includes(oldHeal));
let oldForge=addNew('forgeJar'),oldSword=addNew('sword');assert(!containerJar(oldForge));use(oldForge,oldSword);assert.equal(oldSword.plus,1);valid();
reset();j=addNew('identifyJar');s.aliases.poison='白色の草';o=addNew('poison');assert(unknown(o));assert(packJar(j,o));assert(!unknown(o));assert(!unpackJar(j,o));assert(!packJar(j,addNew('poison')));valid();reload();j=uid(j);assert(breakJar(j));assert(s.loot.some(x=>x.uid===o.uid));valid();
reset();j=addNew('changeJar');o=addNew('stone',3);let mark=o.uid;
o.pin=true;assert(!packJar(j,o));o.pin=false;assert(packJar(j,o));assert.equal(o.n,2);assert.notEqual(j.contents[0].uid,mark);assert.notEqual(j.contents[0].id,o.id);assert(!containerJar(j.contents[0]));valid();reload();j=uid(j);assert.equal(j.contents.length,1);
reset();j=addNew('forgeJar');o=addNew('sword');o.ic=true;o.plus=capOf(o);assert(!packJar(j,o));o.plus--;assert(packJar(j,o));assert.equal(o.plus,capOf(o));assert(o.ic);assert.equal(cargoValue(j),price(o));valid();
finish('return','qa');j=stockpile().find(x=>x.id==='forgeJar');assert(!sellItem(j));j.pin=true;assert(!emptyStoredJar(j,j.contents[0]));j.pin=false;
for(let n=0;n<BASE.capacity;n++)shelve({id:'rice',n:1});
const original=j.contents[0];assert(emptyStoredJar(j,original));assert(!emptyStoredJar(j,original));assert.equal(stockpile().filter(t=>t.id==='sword'&&t.ic&&t.plus===capOf(t)).length,1);valid();reload();
reset();j=addNew('cacheJar');j.jarCap=3;let groupA=[addNew('sword'),addNew('ironShield'),addNew('herb')];assert(!storeSelected(j,[groupA[0],groupA[0]]));assert(!storeSelected(j,[...groupA,addNew('berry')]));
groupA[2].pin=true;let untouched=raw();assert(!storeSelected(j,groupA));assert.equal(raw(),untouched);groupA[2].pin=false;
assert(storeSelected(j,groupA));assert(!storeSelected(j,groupA));assert.equal(j.contents.length,3);valid();reload();j=uid(j);
finish('return','qa');j=stockpile().find(t=>t.id==='cacheJar');const child=j.contents[1];assert(emptyStoredJar(j,child));assert(!emptyStoredJar(j,child));assert.equal(j.contents.length,2);valid();
reset();for(let id of ['forgeJar','changeJar','identifyJar','healJar']){let t=addNew(id);let invalid=JSON.parse(raw());let fake=invalid.run.bag.at(-1);if(t.uses)fake.uses=12;else fake.jarCap=-1;assert(!decode(JSON.stringify(invalid)))}
console.log('Repeated use ×8, legacy, identification, transmutation, smithing, overflow, batch, persistence and invalid saves OK');
reset();j=addNew('cacheJar');j.jarCap=5;
const meds=[addNew('potion'),addNew('rice'),addNew('identifyScroll')];
assert(storeSelected(j,meds));while(s.bag.length<CAP)addNew('sword');s.hp=3;
let state0=raw();assert(!withdrawSelected(j,meds));assert.equal(raw(),state0);assert(!storableUse(j,meds[2]));
use(meds[2],null,j);assert.equal(raw(),state0);
use(meds[0],null,j);assert(s.hp>3);assert.equal(s.bag.length,CAP);assert.equal(j.contents.length,2);assert.equal(s.turn,1);valid();
let state1=raw();use(meds[0],null,j);assert.equal(raw(),state1);assert(!withdrawSelected(j,[meds[1],meds[1]]));
take(s.bag.at(-1));take(s.bag.at(-1));assert(withdrawSelected(j,j.contents));assert.equal(s.bag.length,CAP);assert.equal(j.contents.length,0);valid();
reset();j=addNew('cacheJar');let stones=addNew('stone',4);assert(packJar(j,stones));const targetStack=addNew('stone',3);
while(s.bag.length<CAP)addNew('potion');assert(withdrawSelected(j,[stones]));assert.equal(targetStack.n,7);assert.equal(s.bag.length,CAP);valid();
reset();j=addNew('cacheJar');o=addNew('poison');assert(packJar(j,o));s.hp=2;use(o,null,j);assert.equal(s.over,'death');valid();
reset();j=addNew('forgeJar');o=addNew('sword');assert(packJar(j,o));let invalidJar=JSON.parse(raw());invalidJar.run.bag[0].contents[0].id='rice';assert(!decode(JSON.stringify(invalidJar)));
reset();let pairCount=0;
for(let k of ['weapon','shield'])for(let first of group(k))for(let second of group(k)){
 let left=make(first),right=make(second);left.plus=1;right.plus=2;left.ic=true;
 let combined=jarFusion(left,right);assert(combined);assert.equal(combined.plus,3);assert.equal(combined.id,left.id);assert.equal(combined.uid,left.uid);assert(combined.ic);assert(validItem(combined));assert(imprints(combined).length<=maxMarks(combined));pairCount++;
}
assert.equal(pairCount,200);
for(const type of ['weapon','shield']){
 const ids=sealKeys(type);assert.equal(ids.length,type==='weapon'?7:6);
 for(const id of group(type)){
  reset();let core=addNew(id);s[type]=core.uid;
  for(const key of ids){
   if(key===id)continue;
   let donor=addNew(key);const trial=jarFusion(core,donor);assert(trial);
   s.smelts=1;bindGear(core,donor);assert.equal(allMarks(core).join(),allMarks(trial).join())
  }
  assert.equal(allMarks(core).length,ids.length);assert(ids.every(hasSeal));
  assert(!jarFusion(core,make(ids[0])));valid();reload();assert(ids.every(hasSeal));
  const copy=jarFusion(make(ids[1]),s.bag[0]);assert.equal(allMarks(copy).length,ids.length)
 }
}
console.log('All 13 seals on every matching base, repeated fusion, duplicates and reload OK');
console.log('Direct consumables, lethal poison, full and partial withdrawals, malformed vessels and 200 gear pairs OK');
console.log('Jar rule QA OK: capacities, storage, protected/nested/equipped, full bag, marks, mixed, staff, throwing, atomic break, floor use, persistence, UID ownership, return/IC');
})();`,{crypto:require('node:crypto').webcrypto,console,assert});
