// Run with Node 20+ from the project root: node tests/regression.cjs
// Use N=50 MODE=trail,deep,abyss for a longer balance run.
// Tests run the same rules as index.html, without creating a DOM or touching player saves.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { webcrypto: crypto } = require('node:crypto');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const script = html.split('<script>')[1].split('// Sprite sheets')[0];
assert.ok(script.includes('function newRun(') && script.includes('function bindGear('));
function check(name, test) {
  vm.runInNewContext(script + '\n' + test + '\n})();',
    {assert, crypto, console, process: {env: process.env}}, {filename: name, timeout: 240000});
}

check('map', `
let total=0;
for(let i=1;i<=40;i++)for(let mode in modes){
 newRun(mode,i); if(mode==="daily")s.seed=i*9001;
 for(let f=1;f<=s.end;f++){
  s.floor=f;floor();
  let v=new Set([s.p]);for(let p of v)for(let d of card)if(on(p+d))v.add(d+p);
  assert.equal(v.size,s.tiles.reduce((a,b)=>a+b));assert(v.has(s.exit));
  let all=[...s.mobs,...s.features,...s.traps,...s.loot].map(o=>o.p);
  assert.equal(all.length,new Set(all).size);assert(all.every(p=>v.has(p)));
  for(let p of v)if(!room(p)){
   // Passage components have no 2x2 blocks. Every passage has six or more cells.
   for(const x of [-1,1])for(const y of [-W,W])assert(![p+x,p+y,p+x+y].every(on));
   if(card.some(d=>room(p+d))){
    let passage=new Set([p]);
    for(let q of passage)for(let d of card)if(on(q+d)&&!room(q+d))passage.add(q+d);
    assert(passage.size>=6);
   }
   
  }
  effects=[];total++
 }
}console.log(total,'floors OK')
`);

check('rules', `
function reset(seed=123){
 newRun('trail',seed);s.mobs=[];s.traps=[];s.loot=[];s.features=[];s.bag=[];s.face=1;effects=[];reveal()
}
function valid(){
 for(let n of [s.p,s.lv,s.turn,s.hp,s.food,s.max,atk(),def(),s.gold])assert(Number.isFinite(n));
 assert(on(s.p));assert(!enemy(s.p));assert(s.hp<=s.max);assert(s.bag.length<=CAP);
 const all=s.mobs.map(e=>e.p);
 assert.equal(new Set(all).size,all.length);
 assert(all.every(on));
 for(let e of s.mobs)assert(e.hp>0);
 for(let k of ['weapon','shield','bracelet'])if(s[k])assert(eq(k)&&kind(eq(k))===k)
}
reset();
for(let k of ['archer','spitter']){
 for(let zone of [0,1,2,3]){
  reset();let p=s.p+3,e=spawn(p,k);
  if(zone===0)s.zones[s.p]=0;
  if(zone===1)s.zones[p]=0;
  if(zone===2)s.zones[p]=2;
  tick();assert.equal(s.hp===24,zone!==3);
  if(zone===3){let hp=s.hp;tick();assert.equal(s.hp,hp)}
 }
 reset();let e=spawn(s.p+3,k);spawn(s.p+2,'rat');act(e);assert.equal(s.hp,24)
}
reset();s.tiles[s.p+1]=0;move(1);assert.equal(s.turn,0);
let e=spawn(s.p+1+W,'rat');attack();assert.equal(e.hp,e.max);assert.equal(s.hp,24);
reset();s.traps.push({p:s.p+1,k:'pit'});move(1);assert.equal(s.floor,2);
reset();s.traps.push({p:s.p+1,k:'spike'});attack();assert(trap(s.p+1).shown);attack();assert(!s.traps.length);
reset();let total=0;
for(let id in itemDefs){
 reset();let i=make(id);add(i);let e=spawn(s.p+1,'tank');e.sleep=10;reveal();
 let t=make('ironSword');if(id.includes('identify')){t=make('poison');s.aliases.poison='青の草'}add(t);
 use(i,t);valid();if(!['treasure','money','material'].includes(itemDefs[id].kind))assert(s.turn||s.over,id);
 reset();i=make(id);add(i);spawn(s.p+1,'rat');toss(i);valid();
 reset();i=make(id);add(i);drop(i);valid();assert.equal(item(s.p).id,id);pickup();assert.equal(s.bag.length,id==="coins"?0:1,id);total++
}
reset();let w=make('sword'),q=make('spear');add(w);add(q);use(w);bindGear(w,q);assert.equal(w.seal,'spear');assert.equal(s.smelts,0);assert.equal(w.plus,0);assert.equal(s.bag.length,1);
e=spawn(s.p+2,'tank');let hp=e.hp;attack();assert(e.hp<hp);
reset();let a=make('sleepStaff');add(a);a.left=1;drop(a);pickup();assert.equal(s.bag[0].left,1);
reset();s.features=[{k:'shop',p:s.p}];s.stock=[make('potion')];s.gold=100;trade(s.stock[0],true);assert.equal(s.bag.length,1);trade(s.bag[0],false);assert(s.gold<100);assert.equal(s.turn,0);
reset();let z=make('potion');add(z);e=spawn(s.p+1,'thief');tick();assert.equal(s.bag.length,0);hit(e,100);assert.equal(s.bag.length,0);assert.equal(item(e.p).uid,z.uid);assert.equal(s.loot.filter(i=>i.uid===z.uid).length,1);
reset();let u=make('eyeHerb');add(u);let v=spawn(s.p+3,'mist');assert(!seenMob(v));let before=s.seen.join();use(u);assert.equal(s.seen.join(),before);assert(seenMob(v));
reset();let g=make('stone',3);add(g);for(let i=0;i<19;i++)add(make('herb'));assert(!add(make('poison')));assert(add(make('stone',4)));assert.equal(g.n,7);valid();
reset();for(let i=0;i<11;i++)tick();s.floor=3;floor();let layout=s.tiles.join();reset();s.floor=3;floor();assert.equal(s.tiles.join(),layout);
for(let i=1;i<=150;i++){
 newRun('deep',179*i);s.floor=i%29+1;floor();
 for(let n=0;n<180&&!s.over;n++){
  effects=[];let a=roll(20);
  if(s.pending)chooseGift(pick(s.offer));
  if(a===1)attack();else if(a===2&&s.bag.length)use(pick(s.bag));else if(a===3&&s.bag.length)toss(pick(s.bag));else if(a===4)lamp('decoy');else if(a===5)tick();else move(pick(dirs));
  valid()
 }
}
console.log('Rules, '+total+' items, combat, random sequences OK')
`);

check('play', `
function autoPlay(seed,mode='trail',smart=true){
 book.bumpAttack=true;
 newRun(mode,seed);let last=0;
 const find=id=>s.bag.find(o=>o.id===id);
 let tried=new Set();
 const value=o=>o?(itemDefs[o.id].attack||itemDefs[o.id].defense||(kind(o)==='bracelet'?1:0))+(o.plus||0):0;
 function worth(o){
  let k=kind(o);
  if(gear(o))return value(o)>value(eq(k));
  return k==='food'&&s.bag.filter(i=>kind(i)==='food').length<3||['potion','lifeHerb','herb','healJar','emberSeed','coins','lightningStaff','forgeJar','sleepStaff','stone','ironStone','royalMeal'].includes(o.id)
 }
 function plan(){
  let danger=nearest().filter(e=>e.k!=='runner'&&e.sleep<4),e=danger[0];
  let close=danger.filter(e=>near(e.p,s.p));
  let low=s.hp<=s.max*.50;
  let healItem=(low&&find('healJar'))||find('potion')||find('herb');
  if(low&&healItem)return use(healItem);
  if(s.food<20){
   let o=s.bag.find(i=>kind(i)==='food');
   if(o)return use(o)
  }
  if(smart&&s.mobs.some(e=>e.spell.includes(s.p))){
   let d=dirs.find(d=>step(s.p,d)&&terrain(s.p+d,s)&&!enemy(s.p+d)&&!s.mobs.some(e=>e.spell.includes(s.p+d)));
   if(d)return move(d)
  }
  if(close.length){
   if(smart&&s.energy>=pot()&&(close.length>=2||close[0].boss||low||s.energy===6))return lamp('burst');
   return move(close[0].p-s.p)
  }
  if(e&&smart&&aligned(s.p,e.p)){
    s.face=dir(s.p,e.p);
    if(trace(s.p,s.face).includes(e.p)){
     let o=s.bag.find(o=>o.id==='lightningStaff'&&o.left>0)||find('ironStone')||find('stone');
     if(o)return use(o)
    }
  }
  if(e&&dist(e.p,s.p)===2&&e.alert&&!e.spell.length&&s.local%4!==0)return brace();
  let better=s.bag.find(o=>gear(o)&&worth(o));
  if(better)return use(better);
  if(find('lifeHerb'))return use(find('lifeHerb'));
  if(find('forgeJar')&&(eq('shield')||eq('weapon'))){let t=targets(find('forgeJar')).find(o=>worn(o));if(t)return use(find('forgeJar'),t)}
  if(s.p===s.exit&&!bossAlive())return descend();
  if(s.bag.length>=CAP){
   let o=s.bag.find(o=>!worn(o)&&!worth(o));if(o){take(o,true);tick();return}
  }
  let dest=s.exit;
  if(e&&e.boss)dest=e.p;
  else{
   let o=s.loot.filter(o=>worth(o)&&!tried.has(o.uid)&&together(s.p,o.p)&&s.bag.length<20).sort((a,b)=>dist(a.p,s.p)-dist(b.p,s.p))[0];
   if(o){dest=o.p;if(dest===s.p){tried.add(o.uid);pickup();return}}
  }
  if(dest===s.exit&&bossAlive()&&(dest===s.p||dist(s.p,s.exit)===1))dest=s.mobs.find(o=>o.boss).p;
  let path=route(s.p,dest,false,true);
  if(path.length)return move(path[0]-s.p);
  if(nearest().length){let n=route(s.p,nearest()[0].p);if(n.length)return move(n[0]-s.p)}
  tick()
 }
 for(let h=0;h<18000&&!s.over;h++){
  if(last!==s.floor){last=s.floor;tried.clear();if(process.env.SHOW)console.log(last,s.lv,s.hp,s.max,s.food,s.turn,s.kills,atk(),def(),s.gold)}
  if(s.pending)chooseGift(['iron','sun','hunt','leaf','ash','lake','frost','star','wing'].find(k=>s.offer.includes(k)));
  if(s.local>400){if(process.env.STUCK)console.log(seed,s.floor,s.p,s.exit,s.mobs.map(e=>[e.k,e.p]),s.log.slice(-4));s.cause='stuck';break}
  effects=[];plan();
  if(s.hp>s.max||s.food>s.foodMax||!on(s.p)||s.mobs.some(e=>e.p===s.p)||new Set(s.mobs.map(e=>e.p)).size!==s.mobs.length)throw new Error([seed,s.floor,s.turn,'invariant']);
 }
 if(process.env.SHOW)console.log(s.log.slice(-6));
 return {f:s.floor,t:s.turn,k:s.kills,c:s.cause||'stuck',hp:s.hp,lv:s.lv}
}
for(let mode of (process.env.MODE||'trail,deep,abyss,daily').split(',')){
 let result=[],stats={};
 for(let i=1;i<=(mode==='daily'?1:Number(process.env.N||5));i++){
  let o=autoPlay(i*797,mode,!process.env.SIMPLE);result.push(o);
  stats[o.c]=(stats[o.c]||0)+1;
 }
 assert(!stats.stuck,'Automated run stalled');console.log(mode,stats,'avg floor',result.reduce((a,o)=>a+o.f,0)/result.length,'avg turns',result.reduce((a,o)=>a+o.t,0)/result.length)
}
`);

check('movement and turn boundaries', `
function roomStart(){
 newRun('trail',813);
 s.mobs=[];s.traps=[];s.features=[];s.loot=[];s.bag=[];effects=[];reveal();return s.p
}
for(const d of dirs){
 const p=roomStart();
 move(d);assert.equal(s.p,p+d);assert.equal(s.turn,1);
 move(-d);assert.equal(s.p,p);assert.equal(s.turn,2);
 s.tiles[p+d]=0;move(d);assert.equal(s.p,p);assert.equal(s.turn,2);
 assert.deepEqual(trace(p,d),[]);
 if(diag(d)){
  for(const side of [Math.sign(d)*W,d-Math.sign(d)*W]){
   roomStart();s.tiles[p+side]=0;move(d);
   assert.equal(s.turn,0);assert.equal(s.p,p);assert.equal(trace(p,d).length,0)
  }
 }
}
let p=roomStart();for(const d of [0,W*2,2,undefined])move(d);
assert.equal(s.p,p);assert.equal(s.turn,0);
let foe=spawn(p+1,'tank');foe.sleep=9;
s.traps.push({p:p-1,k:'spike',shown:false});
for(let i=0;i<2;i++){s.locked=true;s.face=-1;attack();assert.equal(foe.hp,foe.max);assert.equal(s.turn,i+1)}
assert.equal(s.traps.length,0);assert.equal(foe.sleep,7);attack();assert.equal(foe.hp,foe.max);s.face=1;attack();assert(foe.hp<foe.max);
p=roomStart();s.face=1;let o=make('sleepStaff');add(o);let uses=o.left;
cast(o);assert.equal(s.turn,0);assert.equal(o.left,uses);
foe=spawn(p+2,'rat');cast(o);assert.equal(s.turn,1);assert.equal(o.left,uses-1);assert.equal(foe.sleep,3);
p=roomStart();s.quick=3;foe=spawn(p+1,'rat');foe.sleep=9;tick();tick();tick();assert.equal(foe.sleep,8);
p=roomStart();s.pending='gift';tick();assert.equal(s.turn,0);s.pending='';
s.traps=[{p:p+1,k:'pit',shown:false}];move(1);assert.equal(s.turn,1);assert.equal(s.floor,2);assert.equal(s.local,0);
p=roomStart();foe=spawn(p+1,'warden');s.zones[p]=0;foe.spell=[p];act(foe);assert.equal(s.hp,s.max);
p=roomStart();s.face=1;foe=spawn(p+2,'flare');foe.spell=[p];o=make('swapStaff');add(o);cast(o);
assert.equal(s.hp,s.max);assert.equal(s.p,p+2);assert.equal(s.turn,1);
p=roomStart();s.food=0;s.hp=1;foe=spawn(p+1,'rat');foe.sleep=2;tick();tick();assert.equal(s.turn,1);assert.equal(foe.sleep,2);assert.equal(s.over,'death');
console.log('Eight directions, explicit facing, turns and interrupted spells OK')
`);

check('travel', `
newRun('trail',371);s.loot=[];s.features=[];s.traps=[];s.mobs=[];
let p=s.p,to=p+4;
assert.equal(route(p,to,true).length,4);assert.equal(route(p,p,true).length,0);
s.seen[to]=0;assert.equal(route(p,to,true).length,0);s.seen[to]=1;
const avoid=()=>{let path=route(p,to,true);assert.equal(path.length,4);assert(!path.includes(p+2));assert.equal(path.at(-1),to)};
s.traps=[{p:p+2,k:'spike',shown:true}];avoid();assert.equal(route(p,p+2,true).length,0);
s.traps=[];s.loot=[{p:p+2,...make('rice')}];avoid();assert.equal(route(p,p+2,true).length,2);
s.loot=[];s.features=[{k:'home',p:p+2}];avoid();s.features=[];
let e=spawn(p+2,'rat');avoid();assert.equal(route(p,e.p,true).length,0);
s.mobs=[];let caster=spawn(p-W*2,'flare');caster.spell=[p+2];avoid();
s.mobs=[];s.seen.fill(0);for(let i=0;i<=4;i++)s.seen[p+i]=1;
s.traps=[{p:p+2,k:'spike',shown:true}];assert.equal(route(p,to,true).length,0);
s.traps[0].shown=false;assert.equal(route(p,to,true).length,4);
assert.equal(s.turn,0);assert.equal(s.p,p);
console.log('Known paths, hidden hazards and protected destinations OK')
`);

check('Tactics, effects and equipment', `
function arena(){
 newRun('trail',183);s.mobs=[];s.bag=[];s.traps=[];s.features=[];s.loot=[];s.face=1;effects=[];return s.p
}
function get(id){let o=make(id);add(o);return o}
for(const k of ['archer','spitter']){
 let p=arena(),e=spawn(p+3,k),a=spawn(p+2,'rat');
 act(e);assert.equal(s.hp,24);assert.notEqual(e.p,p+3);assert.equal(a.hp,a.max);
 for(let i=0;i<4&&s.hp===24;i++)act(e);
 assert(s.hp<24,'find a clear shot');let hp=s.hp;act(e);assert.equal(s.hp,hp)
}
let p=arena(),e=spawn(p+3,'rat');
act(e);assert.equal(e.goal,p);assert.equal(e.p,p+2);
s.p=s.exit;let unseen=s.p;act(e);assert.equal(e.goal,p);assert.notEqual(e.goal,unseen);
for(let i=0;i<10;i++)act(e);assert.equal(e.alert,0);
p=arena();e=spawn(p+1,'rat');s.decoy={p:s.exit,turns:4};act(e);assert(s.hp<24);
let hp=s.hp;s.decoy.p=p;act(e);assert.equal(s.hp,hp);
p=arena();e=spawn(p+4,'priest');let x=spawn(p+1,'tank'),y=spawn(p+2,'bat');x.hp=12;y.hp=1;
act(e);assert.equal(y.hp,y.max);assert.equal(x.hp,12);assert(e.cd);
p=arena();e=spawn(p+2,'alarm');act(e);act(e);assert.equal(s.mobs.length,2);
p=arena();e=spawn(p+1,'tank');tick();assert.equal(s.hp,24);tick();assert(s.hp<24);
p=arena();e=spawn(p+2,'flare');act(e);assert(e.spell.includes(p));cast(get('sealStaff'));
assert(!e.spell.length&&e.seal===5&&s.hp===24&&e.p===p+1);tick();assert(s.hp<24);
p=arena();e=spawn(p+2,'rat');toss(get('bindingBall'));assert.equal(e.p,p+2);assert.equal(e.bind,2);
tick();tick();assert.equal(e.p,p+2);tick();assert.equal(e.p,p+1);
p=arena();e=spawn(p+1,'thief');let i=get('sword');i.pin=true;act(e);assert(!e.stolen);
s.features=[{k:'shop',p}];trade(i,false);drop(i);toss(i);assert(s.bag.includes(i));assert(!targets(get('changeJar')).includes(i));
let base=get('katana');s.weapon=base.uid;bindGear(base,i);assert.equal(s.smelts,1);
i.pin=false;i.seal='spear';bindGear(base,i);assert.equal(base.seal,'spear');assert.equal(s.smelts,0);
for(let k of Object.keys(marks)){
 p=arena();e=spawn(p+1,'tank');s.traps=[{p:p+2,k,shown:false}];cast(get('knockStaff'));
 assert.equal(s.traps.length,0);assert.equal(s.turn,1);
 if(k==='spike')assert.equal(e.hp,e.max-9);
 if(k==='snare')assert.equal(e.slow,5);
 if(k==='pit')assert.equal(e.sleep,3);
 if(k==='warp')assert(dist(e.p,p)>3)
}
for(let k of ['king','moon','bell']){
 p=arena();e=spawn(p+3,k,true);act(e);assert(e.spell.includes(p));assert.equal(s.hp,24);
 act(e);assert(!e.spell.length&&s.hp<24);
 e.hp=2;act(e);assert(e.called);let count=s.mobs.length;act(e);assert.equal(count,s.mobs.length)
}
for(let k of Object.keys(beasts)){
 p=arena();e=spawn(p+3,k,['king','moon','bell'].includes(k));reveal();
 assert(intent(e));let last=e.p;act(e);assert(dist(e.p,last)<=1);assert(on(e.p)&&s.p!==e.p);
 let saved=JSON.stringify(s);effects=[];tick();let expected=JSON.stringify(s);
 s=JSON.parse(saved);tick();assert.equal(JSON.stringify(s),expected,k+' deterministic resume')
}
let layouts=new Set();
for(let j=1;j<100;j++){newRun('deep',j);s.floor=6;floor();layouts.add(s.layout)}
assert.equal(layouts.size,4);
console.log('All '+Object.keys(beasts).length+' enemy types, sight, lures, cooldowns, traps, gear protection, layouts and resume OK')
`);

check('Defence, scaling and boss recovery', `
function sample(){
 newRun('trail',797);s.mobs=[];s.bag=[];s.loot=[];s.traps=[];s.features=[];effects=[];s.face=1;return s.p
}
let p=sample(),e=spawn(p+1,'rat');e.atk=10;
s.rnd=10000;let seed=s.rnd,expected=10+roll(2);s.rnd=seed;brace();assert.equal(s.hp,24-expected);assert(!s.braced);assert.equal(s.turn,1);
tick();assert(s.hp>=2&&s.hp<=4);
p=sample();for(let i of [-1,1])spawn(p+i,'rat').atk=10;
s.rnd=10000;brace();assert(s.hp>=2&&s.hp<=4);
p=sample();e=spawn(p+2,'flare');e.spell=[p];brace();assert.equal(s.hp,s.max-e.atk-4);
p=sample();e=spawn(p+1,'king',true);s.energy=6;lamp('burst');assert.equal(e.steady,2);assert.equal(s.hp,24);
lamp('burst');assert(e.spell.length);assert(e.steady===1);
p=sample();let jar=make('potion');add(jar);s.max=200;s.hp=1;use(jar);assert.equal(s.hp,31);
assert.equal(restore('herb'),18);assert.equal(bolt(),14);
s.lv=99;assert.equal(throwBoost(make('stone')),6);assert.equal(throwBoost(make('bindingBall')),0);
p=sample();e=spawn(p+1,'rat');e.hp=e.max=80;let n=strikePower(e);strike(e);assert(Math.abs(80-e.hp-n)<=1);
assert(effects.some(v=>v.type==='slash'&&v.from===p&&v.p===p+1));
hit(e,99);assert(effects.some(v=>v.type==='vanish'&&v.model==='rat'));
newRun('trail',797);s.floor=5;floor();e=s.mobs.find(e=>e.boss);s.mobs=[e];
let track=route(s.exit,s.home,false,true);e.p=track.find(p=>!room(p));assert(e.p);e.alert=0;
for(let j=0;j<30&&!together(e.p,s.exit);j++)act(e);
assert(together(e.p,s.exit));
console.log('Wait without damage reduction, spell damage, stun resistance, item caps, attack events and guardian return OK')
`);
