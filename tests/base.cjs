// Run from the repository root. No browser storage is touched.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('index.html','utf8').split('<script>')[1];
const rules=src.split('// Sprite sheets')[0];
const persistence=src.slice(src.indexOf('const storage='),src.indexOf("window.addEventListener('storage'"));
const data=new Map();
vm.runInNewContext(rules+persistence+`
const practice=false,stop=()=>{},show=()=>{};
const reset=()=>{blocked=false;book.base=freshBase();restock();book.bank=0;newRun('trail',44,false)};
reset();
let w=make('sword'),q=make('bronzeShield'),t=make('sleepStaff');
Object.assign(w,{plus:4,seal:'spear',pin:true});t.left=2;
[w,q,t,make('ore',3)].forEach(add);s.weapon=w.uid;s.shield=q.uid;s.gold=100002;
finish('return','帰還の紋');finish('return','帰還の紋');
assert.equal(book.bank,100002);assert.equal(stockpile().length,3);assert.equal(book.base.materials.ore,3);
assert(save());load();assert.equal(stockpile().length,3);assert.equal(stockpile()[0].seal,'spear');
assert(!transfer(-1,false));assert(!transfer(1.5,false));assert(transfer(1,false));assert(transfer(1,true));
assert(!depart('deep',[2],0,true));assert(!depart('artisan',[3],0,false));assert(!depart('daily',[],1,true));
assert(!depart('trail',[2,2],0,false));assert(depart('trail',[2,3],2,false));assert.equal(s.bag.length,2);
assert.equal(s.bag[1].left,2);assert.equal(s.weapon,0);assert(save());
add(make('emberSeed'));hurt(999,'test');assert(!s.over);hurt(999,'test');assert.equal(s.over,'death');
assert.equal(stockpile().length,1);assert(stockpile()[0].pin);assert.equal(book.bank,100000);assert(save());
reset();add(make('knockStaff'));s.bag[0].left=1;add(make('escapeJar'));use(s.bag[1]);
assert.equal(stockpile().length,1);assert.equal(stockpile()[0].left,1);
assert(depart('trail',[1],0,false));add(make('escape'));use(s.bag[1]);assert.equal(stockpile().length,1);
for(let i=0;i<BASE.capacity;i++)shelve(make('sword'));
assert.equal(book.base.overflow.length,1);assert(!depart('trail',stockpile().slice(0,17).map(o=>o.key),0,true));
assert(depart('trail',stockpile().slice(0,16).map(o=>o.key),0,true));assert.equal(s.bag.length,20);
assert.equal(book.base.overflow.length,0);finish('abandon','test');assert.equal(stockpile().length,BASE.capacity-15);
reset();add(make('stone',2));add(make('stone',3));finish('clear','test');assert.equal(stockpile()[0].n,5);
assert(save());let copy=JSON.parse(lastRaw);delete copy.book.base;copy.book.keepsake=w;copy.book.bank=77;copy.run.bag=[{...t,uid:1}];assert(decode(JSON.stringify(copy)));
localStorage.setItem(storage,JSON.stringify(copy));load();assert.equal(stockpile().length,1);assert.equal(s.bag.length,0);assert(save());
load();assert.equal(stockpile().length,1);assert.equal(book.bank,77);
localStorage.setItem(storage,'{');load();assert(recovered);assert(save());assert.equal(stockpile().length,1);
localStorage.setItem(storage,'other');assert(!save());assert(blocked);assert.equal(localStorage.getItem(storage),'other');
localStorage.setItem(storage,lastRaw);blocked=false;const write=localStorage.setItem;
localStorage.setItem=()=>{throw Error('quota')};assert(transfer(5,false));assert(!save());assert(blocked);
localStorage.setItem=write;blocked=false;load();assert.equal(book.bank,77);
console.log('Settlement, pack, migration, backup, storage failure and conflict OK');
reset();finish('return','test');book.bank=50000;
let h=book.base;
assert(buyItem('sword',false));let sword=h.store[0];sword.pin=true;
assert(!sellItem(sword));assert(upgrade(sword));assert(upgrade(sword));assert(upgrade(sword));
let before=funds();assert(!upgrade(sword));assert.equal(funds(),before);
assert(buyItem('ore',false));assert(upgrade(sword));assert.equal(sword.plus,4);assert(sword.pin);
sword.pin=false;assert(sellItem(sword));assert(!sellItem(sword));assert(funds()<50000);
h.materials.ore=3;assert(materialLock('ore',true));assert(!createItem('bronzeShield'));
assert(materialLock('ore',false));assert(createItem('bronzeShield'));assert(!createItem('bronzeShield'));
assert(h.store[0].ic);assert(!depart('artisan',[h.store[0].key],0,true));
assert(depart('artisan',[h.store[0].key],0,false));assert.equal(s.bag.length,1);
finish('return','test');assert(h.store[0].ic);
while(h.store.length<BASE.capacity)shelve(make('sword'));
h.materials.ore=1;assert(!createItem('potion'));assert.equal(h.materials.ore,1);
before=funds();assert(!buyItem('sword',false));assert.equal(funds(),before);
assert(learn('vigor'));assert(!learn('vigor'));h.sp=10;assert(learn('guard'));
h.materials.manual=1;assert(learn('healing'));assert(!learn('resolve'));
assert(toggleSkill('vigor'));assert(toggleSkill('healing'));assert(protect(['vigor','healing']));
assert(!protect(['vigor']));assert(pray());assert(!pray());
assert(depart('trail',[],0,false));assert.equal(s.max,28);finish('return','test');assert(h.learned.vigor.ward);
assert(depart('trail',[],0,false));hurt(999,'test');finish('death','test');
assert(!h.learned.vigor.ward);assert.equal(h.learned.vigor.life,2);
assert(depart('trail',[],0,false));hurt(999,'test');assert.equal(h.learned.vigor.life,1);
assert(mend('vigor'));assert.equal(h.learned.vigor.life,2);assert(!mend('vigor'));
for(let i=0;i<2;i++){assert(depart('trail',[],0,false));hurt(999,'test')}
assert(h.prayer);assert(h.history.includes('vigor'));assert(!h.learned.vigor);assert(learn('resolve'));
assert.equal(h.learned.guard.life,2);assert(!learn('vigor',true));
assert(buyItem('soul',false));assert(learn('vigor',true));assert(!learn('vigor',true));assert(save());
reset();finish('return','test');h=book.base;book.bank=50000;
book.codex=[];assert(!orderItem('windBlade'));remember('windBlade');assert(orderItem('windBlade'));
let order=h.order;before=funds();assert(!orderItem('windBlade'));assert(!deliver(order.key,false));assert.equal(funds(),before);
assert(depart('trail',[],0,false));s.floor=2;BASE.visit=1;BASE.early=1;floor();
assert.equal(s.visit,order.key);assert(save());load();h=book.base;assert.equal(s.visit,order.key);
assert(!deliver(order.key,true));s.gold=order.fee;for(let i=0;i<CAP;i++)add(make('sword'));
assert(!deliver(order.key,true));assert.equal(s.gold,order.fee);assert(h.order);
take(s.bag[0]);assert(deliver(order.key,true));assert.equal(s.gold,0);assert(!deliver(order.key,true));
hurt(999,'test');assert(!h.order);assert.equal(stockpile().length,0);
assert(orderItem('windBlade'));order=h.order;
assert(depart('trail',[],0,false));hurt(999,'test');assert(h.order);
for(let i=0;i<rate(order.id).days;i++){assert(depart('trail',[],0,false));s.floor=2;finish('return','test')}
before=funds();assert(deliver(order.key,false));assert(!deliver(order.key,false));assert.equal(funds(),before);assert(save());
for(const k of Object.keys(modes)){
 reset();finish('return','test');book.bank=77;
 assert(depart(k,[],0,false));
 const pot=make('cacheJar');pot.contents=[make('herb'),make('rice'),make('potion')];
 const blade=make('sword');blade.plus=4;add(blade);s.weapon=blade.uid;add(pot);add(make('ore',3));
 if(k==='daily')for(let i=0;i<BASE.capacity;i++)shelve(make('sword'));
 const n=stockpile().length;
 s.gold=99;s.floor=s.end;s.mobs=[];s.p=s.exit;descend();
 assert.equal(s.over,'clear');assert.equal(s.receipt.overflow,k==='daily'?2:0);
 assert.equal(s.receipt.materials,1);assert.equal(s.receipt.balance,176);
 assert(save());load();finish('clear','duplicate');
 assert.equal(funds(),176);assert.equal(stockpile().length,n+2);
 assert.equal(stockpile()[n].plus,4);assert.equal(stockpile()[n+1].contents.map(o=>o.id).join(','),'herb,rice,potion');
 assert.equal(book.base.materials.ore,3);assert(!s.bag.length&&!s.gold&&!s.weapon);
 for(const outcome of ['death','abandon','return']){
  reset();newRun(k,123,false);add(make('sword'));s.gold=50;finish(outcome,'test');
  const keep=outcome==='return'&&['trail','artisan'].includes(k);
  assert.equal(book.bank,keep?50:0);assert.equal(stockpile().length,keep?1:0)
 }
}
for(const id of [...BASE.fixed,...BASE.random,...BASE.advanced,...Object.keys(BASE.rare)]){
 assert(Number.isFinite(basePrice(id)));assert(resale(stockItem(id))<basePrice(id))
}
for(const [id,m] of Object.entries(BASE.recipes)){
 assert(resale(stockItem(id))<Object.entries(m).reduce((sum,[mat,n])=>sum+basePrice(mat)*n,0))
}
console.log('Shops, IC, forge, skills, church, orders, delivery and mode limits OK');
const combine=(a,b,consent=false)=>combineStored(a,b,JSON.stringify(fusionPlan(a,b)),consent);
for(const pin of [false,true])for(const protectedDonor of [false,true]){
 reset();finish('return','test');
 shelve({...make('sword'),plus:2,seal:'club',pin,ic:pin});
 shelve({...make('spear'),plus:6,pin:protectedDonor,ic:!pin});
 const [a,b]=stockpile(),key=a.key;
 assert(!fusionPlan(a,a));assert.equal(imprints(fusionPlan(a,b).result).join(),'club,spear');
 if(protectedDonor)assert(!combine(a,b));
 BASE.fusionFee=10;assert(!combine(a,b,true));book.bank=20;
 const preview=JSON.stringify(fusionPlan(a,b));a.plus=0;b.plus=0;
 assert(!combineStored(a,b,preview,true));assert.equal(funds(),20);
 a.plus=2;b.plus=6;
 assert(combine(a,b,true));assert(!combine(a,b,true));assert.equal(funds(),10);
 assert.equal(a.plus,8);assert.equal(a.key,key);assert.equal(a.id,'sword');assert.equal(imprints(a).join(),'club,spear');
 assert.equal(a.pin,pin);assert.equal(a.ic,pin);assert.equal(stockpile().length,1);
 assert(save());load();assert.equal(stockpile()[0].key,key);assert.equal(stockpile().length,1)
}
BASE.fusionFee=0;reset();finish('return','test');
for(let i=0;i<BASE.capacity;i++)shelve(make('bronzeShield'));
shelve(make('bronzeShield'));shelve(make('sword'));shelve(make('fortuneBracelet'));
let [shield,other,ring]=book.base.overflow;
assert(!fusionPlan(shield,other));assert(!fusionPlan(shield,ring));
assert(!combine(shield,book.base.store[0]));book.base.store[0].plus=1;assert(combine(shield,book.base.store[0]));assert.equal(shield.plus,1);assert(book.base.store.includes(shield));
shield.plus=8;assert(!fusionPlan(shield,book.base.store[0]));
shelve(make('dragonShield'));assert(save());assert(combine(shield,stockpile().at(-1)));
localStorage.setItem=()=>{throw Error('quota')};assert(!save());localStorage.setItem=write;blocked=false;load();
assert(!stockpile().find(o=>o.key===shield.key).seal);assert.equal(stockpile().at(-1).id,'dragonShield');
console.log('Town fusion, protection, overflow, rollback and no-op rejection OK');
reset();assert.equal(capacity(),1000);finish('return','test');
for(let i=0;i<62;i++)shelve(make('sword'));
book.base.overflow=book.base.store.splice(60);book.base.expansion=10;
delete book.base.hand;delete book.autoStore;assert(save());load();
assert.equal(capacity(),1010);assert.equal(book.base.store.length,62);assert.equal(book.base.overflow.length,0);
assert.equal(book.base.hand.length,0);assert.equal(new Set(townItems().map(o=>o.key)).size,62);
for(const mode of Object.keys(modes)){
 reset();book.autoStore=false;book.bank=123;newRun(mode,111,false);
 const jar=make('cacheJar');jar.contents=[make('potion'),make('rice')];
 add(jar);add(make('ore',4));add(make('sword'));s.gold=32;
 finish('clear','qa');assert.equal(s.receipt.hand,3);assert(!s.receipt.materials&&!s.receipt.store);
 assert(save());load();assert.equal(book.autoStore,false);assert.equal(book.bank,155);
 h=book.base;assert.equal(h.hand.length,3);assert.equal(stockpile().length,0);
 assert(!depart('daily',[h.hand[0].key],0,false));assert(!depart('artisan',[h.hand[0].key],0,false));
 const raw=JSON.parse(lastRaw);raw.book.base.store.push(raw.book.base.hand[1]);assert(!decode(JSON.stringify(raw)));
 assert(depart('daily',[],0,false));finish('death','qa');assert.equal(h.hand.length,3);
 assert(depositHome([h.hand[1]]));assert.equal(h.materials.ore,4);
 assert(depart('trail',[h.hand[0].key],0,false));assert.equal(s.bag[0].contents.length,2);assert.equal(h.hand.length,1);
 assert(save());load();h=book.base;finish('return','qa');assert.equal(h.hand.length,2);
 const j=h.hand[1],food=j.contents[1];assert(sellStoredContent(j,food,resale(food)));assert(!sellStoredContent(j,food,resale(food)));
 assert(depositHome(h.hand));assert.equal(h.hand.length,0);assert.equal(stockpile().length,2);assert(!depositHome([j]));
 assert(takeHome(h.store[0]));assert.equal(h.hand.length,1);assert.equal(h.store.length,1);
 assert(depart('trail',[h.store[0].key,h.hand[0].key],0,false));assert.equal(s.bag.length,2);
 book.autoStore=true;finish('return','qa');assert.equal(h.store.length,2);assert.equal(h.hand.length,0);
}
reset();book.autoStore=false;h=book.base;
for(let i=0;i<CAP;i++)add(make('sword'));finish('return','qa');assert.equal(h.hand.length,CAP);
for(let i=0;i<capacity();i++)shelve(make('sword'));assert(!takeHome(h.store[0]));
assert(depart('daily',[],0,false));add(make('spear'));add(make('ore',5));finish('clear','qa');
assert.equal(s.receipt.hand,0);assert.equal(s.receipt.overflow,1);assert.equal(s.receipt.materials,1);
assert(save());load();assert.equal(townItems().length,1021);assert.equal(book.base.materials.ore,5);
assert.equal(book.base.overflow[0].id,'spear');assert.equal(book.base.hand.length,CAP);
console.log('1000 slots, upgrade migration, manual returns across six modes, full hand, jars, sale, deposit, departure and reload OK');
})();`,{crypto:require('node:crypto').webcrypto,console,assert,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
