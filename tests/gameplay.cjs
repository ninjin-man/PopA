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
marketRoom();let j=addNew('cacheJar');assert(packJar(j,s.bag[0]));s.zones[p+1]=0;move(1);assert(s.wanted&&!hasDebt()&&s.mobs.some(e=>e.owner));assert.equal(j.contents.length,1);reload();
marketRoom();s.p=s.exit;land();assert(s.wanted&&!hasDebt());valid();
reset();delete s.foodMax;delete s.str;delete s.strMax;reload();assert.equal(s.foodMax,100);assert.equal(s.str,8);
let count=0,water=0,fast=0,shops=0,swallow=0;
for(let seed=1;seed<=20;seed++){
 newRun('abyss',seed,false);assert(s.loot.some(o=>o.id==='identifyScroll'));assert(s.loot.some(o=>unknown(o)&&kind(o)==='staff'));
 for(const f of [2,15,16,35,36,60,61,62,99]){
  s.floor=f;floor();valid();assert(route(s.p,s.exit,false,true).length);
  if(f===35)assert(s.loot.some(o=>o.id==='forgeJar'));
  if(f===61)assert(s.loot.some(o=>o.id==='wing'||o.id==='sleepStaff'));
  if(f===2&&s.shopZone)shops++;
  water+=+!!s.water.length;fast+=+s.mobs.some(e=>e.fast);swallow+=+s.mobs.some(e=>e.gullet);count++
 }
}
assert(water&&fast&&swallow&&shops&&shops<20);console.log('Gameplay OK',{count,water,fast,swallow,shops});
})();`,{crypto:require('node:crypto').webcrypto,console,assert});
