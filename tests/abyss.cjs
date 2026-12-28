// Node 20+. Melee and tactics know the exit and item IDs. Explore uses
// revealed map cells, visible loot and identification, plus shops, springs and forges.
// EVADE=1 prioritizes a known clear route around an optional guardian. REQUIRE_GUARDIANS=1 restores the old locks.
// Uses real game actions with a town save. It is not a human clear-rate estimate.
const fs=require('node:fs'), assert=require('node:assert/strict');
const source=fs.readFileSync(process.env.GAME||'index.html','utf8').split('<script>')[1];
const rules=source.split('// Sprite sheets')[0];
const storage=source.slice(source.indexOf('const storage='),source.indexOf("window.addEventListener('storage'"));
function trials(assert,env){
 const n=Number(env.N||12),start=Number(env.START||1);
 function run(seed,policy){
  const checkpoints={},avoided=[];
  const craft=policy==='craft',explore=craft||policy==='explore',smart=policy!=='melee',jars=explore&&!!env.JARS&&typeof jarPlan==='function';
  book.bumpAttack=true;book.base=freshBase();restock();newRun(env.MODE||'abyss',seed);
  if(env.REQUIRE_GUARDIANS&&s.sideGuardians)s.sideGuardians=false;
  const known=o=>!explore||!unknown(o),find=id=>s.bag.find(o=>known(o)&&o.id===id),value=o=>o?(itemDefs[o.id].attack||itemDefs[o.id].defense||0)+(explore&&o.unchecked?0:o.plus||0):0;
  const useful=o=>{
   const k=kind(o);
   if(!known(o))return ['jar','staff'].includes(k)&&s.bag.filter(i=>unknown(i)).length<3;
   if(explore&&['identifyScroll','coins'].includes(o.id))return true;
   if(jars&&containerJar(o))return s.bag.includes(o)?true:s.bag.filter(i=>known(i)&&i.id===o.id).length<(o.id==='cacheJar'?2:1);
   if(explore&&forgeable(o)&&(o.unchecked||!o.cursed)&&s.bag.filter(i=>kind(i)===k).length<2)return true;
   if(gear(o))return (o.unchecked||!o.cursed)&&!eq(k)?.cursed&&value(o)>value(eq(k));
   if(k==='food')return s.bag.filter(i=>kind(i)==='food').length<3;
   if(k==='staff'&&!o.left)return false;
   return ['herb','potion','healJar','lifeHerb','emberSeed','forgeJar'].includes(o.id)||
     smart&&['lightningStaff','ironStone','stone','sleepStaff','sleepHerb','quickHerb'].includes(o.id)
  };
  let hungry=0,crit=0,prev=0,skips=0,bought=0;
  let storedUses=0,identified=0,forged=0,gearFusions=0,packed=0,unpacked=0,fused=0,broken=0;
  const purchase=()=>s.bag.length<CAP&&s.stock.find(o=>quote(o)<=s.gold&&
   (o.id==='bigRice'&&s.food<60&&!s.bag.some(i=>kind(i)==='food')||
    o.id==='potion'&&s.hp<s.max*.7&&!find('potion')||
    o.id==='identifyScroll'&&s.bag.some(unknown)&&!find('identifyScroll')));
  // Traverse only revealed tiles. Adjacent unrevealed cells are exploration targets,
  // without reading whether those cells will be passable.
  function scout(foe){
   const first=new Int16Array(N),q=[s.p];first[s.p]=1;
   const goals=new Set();
   if(s.local<220&&!(env.RUSH&&[15,16].includes(s.floor))){
    for(const o of s.loot)if(s.lit[o.p]&&s.bag.length<CAP&&useful(o))goals.add(o.p);
    for(const a of s.features)if(s.lit[a.p]&&(
     a.k==='shop'&&!s.shopZone&&purchase()||
     a.k==='spring'&&(s.food<55||s.hp<s.max*.7)||
     a.k==='forge'&&s.smelts&&s.bag.some(o=>forgeable(o)&&(o.unchecked||!o.cursed)&&!worn(o)&&eq(kind(o))&&value(fusion(eq(kind(o)),o))>value(eq(kind(o))))))goals.add(a.p)
   }
   if(goals.has(s.p)&&item(s.p)){pickup();return tick()}
   let edge,stairs,loot;
   for(const p of q){
    if(p!==s.p){
     if(goals.has(p)&&!loot)loot=p;
     if(p===s.exit)stairs=p;
     if(!edge&&card.some(d=>!s.seen[p+d]))edge=p
    }
    for(const d of dirs){
     const t=p+d;
     if(first[t]||!s.seen[t]||!on(t))continue;
     if(diag(d)&&(!s.seen[p+Math.sign(d)*W]||!s.seen[p+d-Math.sign(d)*W]))continue;
     if(step(p,d)&&terrain(t,s)){first[t]=p===s.p?d:first[p];q.push(t)}
    }
   }
   const target=foe?.boss&&locked()&&first[foe.p]?foe.p:loot||stairs||edge;
   if(!target&&s.p===s.exit)return brace();
   assert(first[target],[seed,s.floor,s.p,target]);
   return move(first[target])
  }
  function jarStrategy(foe){
   if(!jars||foe&&dist(foe.p,s.p)<4)return false;
   const containers=s.bag.filter(i=>known(i)&&containerJar(i));
   if(craft){
    for(const j of containers){
     if(j.id==='identifyJar'){
      let target=s.bag.find(i=>unknown(i)&&jarPlan(j,i));
      if(target&&packJar(j,target)){identified++;tick();return true}
     }
     if(j.id==='forgeJar'&&!j.contents?.length){
      let spare=s.bag.find(i=>forgeable(i)&&value(i)>=value(eq(kind(i)))-1&&jarPlan(j,i));
      if(spare&&packJar(j,spare)){forged++;tick();return true}
     }
     if(j.sealed&&j.contents?.length&&breakJar(j)){broken++;tick();return true}
     if(j.id==='fusionJar'){
      const spare=s.bag.filter(i=>forgeable(i)&&!i.cursed&&!worn(i)&&!i.pin&&!i.supply);
      const base=j.contents?.[0];
      if(!base){
       let top=spare.sort((a,b)=>value(b)-value(a)).find(a=>spare.some(b=>b!==a&&kind(a)===kind(b)&&jarFusion(a,b)));
       if(top&&packJar(j,top)){packed++;tick();return true}
      }else if(forgeable(base)){
       const material=spare.find(i=>jarPlan(j,i));
       if(material&&packJar(j,material)){gearFusions++;tick();return true}
       if(breakJar(j)){broken++;tick();return true}
      }
     }
    }
   }
   for(const j of containers.filter(i=>i.id==='cacheJar')){
    const wanted=(j.contents||[]).find(i=>known(i)&&(kind(i)==='food'&&s.food<25&&!s.bag.some(o=>kind(o)==='food')||['potion','herb','healJar'].includes(i.id)&&s.hp<s.max*.55&&!find('potion')&&!find('herb')&&!find('healJar')));
    if(wanted&&unpackJar(j,wanted)){unpacked++;tick();return true}
    if(jarUsed(j)<jarCapacity(j)&&s.bag.length>=12){
     const spare=s.bag.find(i=>known(i)&&jarPlan(j,i)&&(kind(i)==='food'&&s.food>40&&s.bag.filter(o=>kind(o)==='food').length>=2||['potion','herb','healJar'].includes(i.id)&&s.hp>s.max*.75&&s.bag.filter(o=>known(o)&&['potion','herb','healJar'].includes(o.id)).length>=2));
     if(spare&&packJar(j,spare)){packed++;tick();return true}
    }
   }
   for(const j of containers.filter(i=>i.id==='fusionJar')){
    const base=j.contents?.[0];
    if(base){
     const donor=s.bag.find(i=>known(i)&&kind(i)==='staff'&&i.id===base.id&&jarPlan(j,i));
     if(donor&&packJar(j,donor)){fused++;tick();return true}
     if(jarUsed(j)>1&&breakJar(j)){broken++;tick();return true}
    }else{
     const staff=s.bag.find(i=>known(i)&&kind(i)==='staff'&&i.left>0&&s.bag.some(o=>o!==i&&known(o)&&o.id===i.id&&o.left>0));
     if(staff&&packJar(j,staff)){packed++;tick();return true}
    }
   }
   return false
  }
  function locked(){return typeof stairsLocked==='function'?stairsLocked():bossAlive()}
  function plan(){
   if(s.p===s.exit&&!locked()){if(bossAlive())avoided.push(s.floor);return descend()}
   if(env.EVADE&&s.seen[s.exit]&&bossAlive()&&!locked()){
    const path=route(s.p,s.exit,true);
    if(path.length)return move(path[0]-s.p)
   }
   const danger=nearest().filter(e=>e.k!=='runner'&&e.sleep<3),foe=danger[0],close=danger.filter(e=>near(e.p,s.p));
   const low=s.hp<s.max*.51;
   if(smart&&(explore?nearest():s.mobs).some(e=>e.spell.includes(s.p))){
    const dodge=dirs.find(d=>step(s.p,d)&&terrain(s.p+d,s)&&!enemy(s.p+d)&&!(explore?nearest():s.mobs).some(e=>e.spell.includes(s.p+d)));
    if(dodge)return move(dodge)
   }
   if(smart&&close.length&&s.energy>=pot()&&(close.length>=2||close[0].boss||low||s.energy===6))return lamp('burst');
   if(craft&&(low||s.food<20)){
    for(const j of s.bag.filter(o=>known(o)&&o.id==='cacheJar')){
     const usable=j.contents?.find(i=>known(i)&&storableUse(j,i)&&(low&&['potion','herb'].includes(i.id)||!close.length&&s.food<20&&kind(i)==='food'));
     if(usable){storedUses++;return use(usable,null,j)}
    }
    if(!close.length&&s.food<20&&find('foodJar'))return use(find('foodJar'))
   }
   if(low){
    const o=find('healJar')||find('potion')||find('herb');
    if(o)return use(o)
   }
   if(s.food<20&&!close.length){
    const o=s.bag.find(i=>kind(i)==='food');
    if(o)return use(o)
   }
   if(close.length){
    const e=close[0];
    if(smart&&e.hp>strikePower(e)&&!e.sleep&&(e.boss||low)){
     s.face=e.p-s.p;
     const o=s.bag.find(i=>known(i)&&i.id==='sleepStaff'&&i.left)||find('sleepHerb');
     if(o)return use(o)
    }
    return move(e.p-s.p)
   }
   if(foe&&smart&&aligned(s.p,foe.p)){
    s.face=dir(s.p,foe.p);
    if(trace(s.p,s.face,8).includes(foe.p)){
     const o=s.bag.find(i=>known(i)&&i.id==='lightningStaff'&&i.left)||find('ironStone')||find('stone');
     if(o)return use(o)
    }
   }
   if(foe&&dist(foe.p,s.p)===2&&foe.alert&&!foe.spell.length&&s.local%4!==0)return brace();
   const better=s.bag.find(o=>gear(o)&&useful(o)&&value(o)>value(eq(kind(o))));
   if(better)return use(better);
   if(find('lifeHerb'))return use(find('lifeHerb'));
   const jar=find('forgeJar');
   if(jar){
    const t=targets(jar).filter(worn).sort((a,b)=>value(a)-value(b))[0];
    if(t)return use(jar,t)
   }
   if(jarStrategy(foe))return;
   if(explore){
    const scroll=find('identifyScroll'),target=s.bag.find(unknown);
    if(scroll&&target)return use(scroll,target);
    const spot=feature(s.p);
    if(spot?.k==='shop'||s.shopZone&&room(s.p)===s.shopZone&&!s.wanted){
     const o=purchase();
     if(o){
      if(s.shopZone){assert(borrow(o));assert(checkout());tick()}else trade(o,true);
      bought++;return
     }
    }
    if(spot?.k==='spring'&&(s.food<55||s.hp<s.max*.7)){
     if(s.food<55)feed(50);else heal(s.max);
     s.features.splice(s.features.indexOf(spot),1);return tick()
    }
    if(spot?.k==='forge'&&s.smelts){
     for(const o of s.bag.filter(forgeable)){
      if(worn(o)||!o.unchecked&&o.cursed)continue;
      bindGear(eq(kind(o)),o);
      if(!s.smelts)return
     }
    }
   }
   if(s.bag.length>=CAP){
    const discard=s.bag.find(o=>!worn(o)&&!o.pin&&!useful(o));
    if(discard){take(discard,true);tick();return}
   }
   if(explore)return scout(foe);
   let dest=s.exit;
   if(foe?.boss&&locked())dest=foe.p;
   else if(s.bag.length<CAP&&s.local<190){
    const o=s.loot.filter(i=>together(s.p,i.p)&&useful(i)).sort((a,b)=>dist(a.p,s.p)-dist(b.p,s.p))[0];
    if(o){if(o.p===s.p){pickup();return tick()}dest=o.p}
   }
   if(dest===s.exit&&locked()&&dist(s.p,dest)<=1)dest=s.mobs.find(e=>e.boss).p;
   const path=route(s.p,dest,false,true);
   if(path.length)return move(path[0]-s.p);
   tick()
  }
  for(let h=0;h<24000&&!s.over;h++){
   if(prev!==s.floor){
    prev=s.floor;
    if([15,17,33,36,61,99].includes(prev))checkpoints[prev]={turn:s.turn,hp:s.hp,def:def(),gear:eq('shield')?.id||'-',distance:route(s.p,s.exit,false,true).length};
    if(env.SHOW)console.log(seed,prev,s.lv,s.hp,s.max,s.food,s.turn,s.kills,atk(),def(),s.bag.length);
    if(env.SAVE){
     const a=decode(JSON.stringify({run:{...s,lit:undefined},book}));assert(a,seed+' save '+prev);
     s=a.run;book=a.book;reveal()
    }
   }
   if(s.pending)chooseGift(['iron','sun','hunt','leaf','ash','lake','frost','star','wing'].find(k=>s.offer.includes(k)));
   effects=[];let t=s.turn;
   if(!s.food)hungry++;if(s.hp<=s.max/4)crit++;
   if(s.drowsy){s.drowsy--;tick()}else plan();
   skips=t===s.turn?skips+1:0;
   assert(skips<10&&on(s.p)&&!enemy(s.p)&&s.hp<=s.max&&s.bag.length<=CAP&&new Set(s.mobs.map(e=>e.p)).size===s.mobs.length,[seed,s.floor,s.turn,signal]);
  }
  assert(s.over&&s.over!=='abandon',[seed,s.floor,s.turn,signal]);
  if(env.SAVE)assert(decode(JSON.stringify({run:{...s,lit:undefined},book})));
  return {seed,checkpoints,avoided,f:s.floor,win:s.over==='clear',cause:s.cause,bought,hungry,crit,turn:s.turn,...(jars?{packed,unpacked,fused,broken,identified,forged,storedUses,gearFusions}:{})}
 }
 for(const policy of (env.POLICY||'melee,tactics,explore').split(',')){
  const rows=[];
  for(let i=start;i<start+n;i++){
   const r=run(i*797,policy);rows.push(r);if(env.DETAIL)console.log(JSON.stringify(r))
  }
  const count=fn=>rows.filter(fn).length;
  console.log(JSON.stringify({mode:env.MODE||'abyss',policy,start,n,win:count(r=>r.win),avoided:[33,66].map(f=>count(r=>r.avoided.includes(f))),reach:[5,11,22,33,44,55,66,77,88,99].map(f=>count(r=>r.f>=f)),starved:count(r=>r.hungry),causes:rows.reduce((a,r)=>{a[r.cause]=(a[r.cause]||0)+1;return a},{})}));
 }
}
new Function('assert','env',rules+storage+'\n('+trials+')(assert,env);})();')(assert,process.env);
