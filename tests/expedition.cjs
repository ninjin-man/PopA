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
{
let total=0,doors=0,wet=0;
const valid=()=>assert(decode(JSON.stringify({run:s,book})),s.mode+' '+s.floor);
for(let i=1;i<=12;i++)for(const mode in modes){
 newRun(mode,i);s.seed=i;
 for(let f=1;f<=s.end;f++){
  s.floor=f;floor();valid();assert(route(s.p,s.exit,false,true).length,'no dry path');
  const bad=new Set([...s.water,...s.air]);wet+=bad.size;
  for(const r of s.rooms)for(const q of r.spots)if(card.some(d=>on(q+d)&&!room(q+d))){
   doors++;for(const d of [0,...dirs])assert(!bad.has(q+d),'wet doorway '+[mode,i,f,q,d])
  }
  const all=[...s.features,...s.mobs,...s.traps,...s.loot,...s.stock.filter(o=>o.p)].map(o=>o.p);
  assert.equal(all.length,new Set(all).size,mode+' '+i+' '+f);
  const open=new Set([s.p]);for(const p of open)for(const d of card)if(on(p+d))open.add(p+d);
  assert.equal(open.size,s.tiles.reduce((a,b)=>a+b));assert(all.every(p=>open.has(p)));total++
 }
}
console.log({doors,wet});assert(doors&&wet);console.log(total,'extended floors with persistence OK');
reset();s.mobs=[];s.features=[];s.loot=[];s.traps=[];
const old=make('sword');add(old);s.weapon=old.uid;
while(s.bag.length<CAP)add(make('potion'));
s.hp=2;
const under=id=>{let o=make(id);o.p=s.p;s.loot.push(o);return o};
use(under('potion'));assert(s.hp>2);assert(!item(s.p));assert.equal(s.bag.length,20);
use(under('spear'));assert.equal(eq('weapon').id,'spear');assert.equal(item(s.p).uid,old.uid);
swapGround(s.bag[0]);assert(s.bag.includes(old)||s.bag.some(o=>o.uid===old.uid));valid();
reset();const jar=make('cacheJar'),d=make('knockStaff');jar.ic=true;add(jar);add(d);
assert(packJar(jar,d));assert(!packJar(jar,d));assert(!s.bag.includes(d));valid();finish('return','test');
const key=stockpile().find(o=>o.id==='cacheJar').key;assert(!packPlan('artisan',[key],0,false));assert(depart('trail',[key],0,false));
const j=s.bag[0],c=j.contents[0];assert(unpackJar(j,c));assert(!unpackJar(j,c));assert.equal(s.bag.length,2);valid();
reset();while(!s.stock.length&&s.floor<s.end){s.floor++;floor()}s.gold=3000;const goods=s.stock[0];goods.reserved=true;
assert(checkout());assert(!checkout());assert(!s.stock.includes(goods));assert(s.bag.includes(goods));valid();
reset();book.bank=300;shelve(make('sword'));shelve(make('potion'));let [a,b]=stockpile();b.pin=true;assert(!infuse(a,b));b.pin=false;
assert(infuse(a,b));assert(!infuse(a,b));assert.equal(a.seal,'club');assert.equal(book.bank,220);valid();
reset();s.mobs=[];let e=spawn(s.p+1,'tank');e.hp=25;let t={p:e.p,k:'dart'};s.traps=[t];onPlate(e,t);assert.equal(e.hp,17);
console.log('Full bag, swap, jar, IC, checkout, infuse and single enemy trap OK');
}
})();`,{crypto:require('node:crypto').webcrypto,console,assert,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
