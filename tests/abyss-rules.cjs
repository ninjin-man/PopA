// Run from the repository root. Optionally set PREVIOUS to a trusted local copy
// of the original index.html to compare generated floors from existing saves.
const fs=require('node:fs'), assert=require('node:assert/strict');
function game(path){
 const src=fs.readFileSync(path,'utf8').split('<script>')[1];
 const rules=src.split('// Sprite sheets')[0];
 const storage=src.slice(src.indexOf('const storage='),src.indexOf("window.addEventListener('storage'"));
 return new Function('assert','return '+rules.trimStart()+storage+`
 book.base=freshBase();restock();
 const serialize=()=>JSON.stringify({run:{...s,lit:undefined},book});
 const resume=raw=>{const a=decode(raw);assert(a);s=a.run;book=a.book;reveal()};
 return {resume,serialize,
  init(mode,seed){newRun(mode,seed);return serialize()},
  generate(f){s.floor=f;floor();return serialize()},
  campaign(seed){
   newRun('abyss',seed);
   assert.equal(pot(),4);assert.equal(s.energy,4);
   const rewards=[],guardians=[];let trips=0;
   const vault=JSON.parse(JSON.stringify(book.base)),bank=book.bank;let gold;
   for(let f=1;f<=99;f++){
    assert.equal(s.floor,f);
    if(s.traps.some(t=>t.k==='trip')){assert(f>=10&&!s.boss);trips++}
    const save=serialize();resume(save);
    if(s.pending){
     rewards.push(f);assert.equal(s.offer.length,3);
     assert(!s.offer.some(gift));chooseGift(s.offer[0]);assert(!s.pending)
    }
    if(f%8===0)assert(s.loot.some(o=>kind(o)==='food'&&dist(o.p,s.p)<=3),seed+' food '+f);
    assert.equal(s.features.some(a=>a.k==='forge'),f%6===4);
    if(s.rooms.length===1){
     assert(s.mobs.every(e=>dist(e.p,s.p)>=9));
     assert(s.mobs.filter(e=>['archer','spitter','alarm'].includes(e.k)).length<=2);
     assert.equal(s.mobs.filter(e=>!e.sleep).length,4)
    }
    const all=[...s.mobs,...s.traps,...s.loot,...s.features,...s.stock.filter(o=>o.p)].map(o=>o.p);
     assert.equal(all.length,new Set(all).size);assert(all.every(on));
    assert(s.mobs.every(e=>e.hp===e.max&&e.atk>0&&Number.isFinite(e.max)));
    // Separate generation and progression checks from the actual playthroughs.
    s.p=s.exit;
    if(s.boss){
     const e=s.mobs.find(q=>q.boss);guardians.push([f,e.k]);
     assert.equal(stairsLocked(),f===99);
     if(f!==99){
      const snapshot=serialize();
      descend();assert.equal(s.floor,f+1);assert(!s.over);
      resume(snapshot);delete s.sideGuardians;assert(stairsLocked())
     }
     descend();assert.equal(s.floor,f);assert(!s.over);
     hit(s.mobs.find(q=>q.boss),e.hp);assert(!bossAlive());s.sideGuardians=true
    }
    if(f===99){
     s.gold=99;gold=s.gold;
     for(const item of s.bag){
      const o={...item,key:++vault.serial};delete o.uid;delete o.p;delete o.unchecked;(vault.store.length<capacity()?vault.store:vault.overflow).push(o)
     }
    }
    descend()
   }
   assert(trips>0);
   assert.deepEqual(rewards,[4,9,16,26,41,61]);
   assert.deepEqual(guardians,[[33,'bell'],[66,'moon'],[99,'king']]);
   assert.equal(s.over,'clear');assert.equal(book.bank,bank+gold);
   assert.deepEqual(book.base,vault);assert(!s.gold&&!s.bag.length);
   resume(serialize());assert.equal(s.over,'clear')
  }
 }
})();`)(assert)
}
if(process.env.PREVIOUS){
 const old=game(process.env.PREVIOUS),current=game('index.html');
 let total=0,cleared=0;
 for(const mode of ['trail','artisan','deep','daily','snares','abyss']){
  for(const seed of [11,707,9244]){
   const start=old.init(mode,seed);
   current.resume(start);
   for(let f=1;f<=JSON.parse(start).run.end;f++){
    const a=old.generate(f);
    current.resume(a);
    const b=JSON.parse(current.serialize());
    for(const k of ['str','strMax','foodMax'])if(!(k in JSON.parse(a).run))delete b.run[k];
    const expected=JSON.parse(a),r=expected.run;
    for(const k of ['water','air'])if(r[k]){
     for(const q of b.run[k])assert(r[k].includes(q));
     const w=51;
     for(const q of r[k])if(!b.run[k].includes(q)){
      cleared++;assert(!r.zones[q]||[0,1,-1,w,-w,w+1,w-1,-w+1,-w-1].some(d=>r.zones[q+d]===r.zones[q]&&[1,-1,w,-w].some(v=>r.tiles[q+d+v]&&!r.zones[q+d+v])),'unexpected terrain change')
     }
     r[k]=b.run[k]
    }
    assert.deepEqual(b,expected,mode+' '+seed+' '+f);total++
   }
  }
 }
 console.log({cleared});console.log(total,'migrated old-save floor states across all modes')
}
const g=game('index.html');
for(let n=1;n<=40;n++)g.campaign(n*191);
console.log('3960 abyss floors, placement, supply, gifts, guardians and save isolation OK');
