// Run each transition with a fresh VM per reload. No browser storage needed.
// Pin departure RNG so random floor loot does not include unrelated copies of the test gear.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('index.html','utf8').split('<script>')[1];
const code=src.split('// Sprite sheets')[0]+src.slice(src.indexOf('const storage='),src.indexOf("window.addEventListener('storage'"))+
 'const practice=false,stop=()=>{},show=()=>{};';
const steps=[
 "assert(packJar(j,find('ironSword')))",
 "assert(packJar(j,find('spear')))",
 "finish('return','test')",
 "assert(depart('trail',[stockpile().find(i=>i.id==='fusionJar').key],0,false))",
 "assert(breakJar(j))"
];
const snapshot=`
 const all=[...s.bag,...s.loot,...stockpile()],owned=all.flatMap(o=>[o,...(o.contents||[])]);
 const count=id=>owned.filter(o=>o.id===id).length;
 assert.equal(count('ironSword'),1);assert.equal(count('spear'),at<2?1:0);
 assert.equal(count('fusionJar'),at<5?1:0);
 const sword=owned.find(o=>o.id==='ironSword');
 assert.equal(sword.plus,at<2?2:3);
 if(at>=2)assert(imprints(sword).includes('spear'));
 if(at===5)assert(s.loot.includes(sword));
 else{
  let vessel=all.find(o=>o.id==='fusionJar');
  assert.equal(jarUsed(vessel),Math.min(2,at));
  if(at>0)assert(vessel.contents.includes(sword));
  assert.equal(stockpile().includes(vessel),at===3)
 }
`;
function execute(data,script,at,fail){
 const localStorage={getItem:k=>data.get(k)??null,setItem(k,v){
  if(fail===(k.endsWith('.previous')?'backup':'main'))throw Error('quota');
  data.set(k,v)
 }};
 vm.runInNewContext(code+script+"})();",{crypto:{getRandomValues:a=>a.fill(818)},assert,localStorage,at,console,fail})
}
const data=new Map();
execute(data,`
 book.base=freshBase();restock();newRun('trail',818,false);
 s.bag=[];s.loot=[];s.mobs=[];s.features=[];s.traps=[];s.stock=[];s.aliases={};
 for(const id of ['fusionJar','ironSword','spear'])assert(add(make(id)));
 s.bag[1].plus=2;s.bag[2].plus=1;assert(save());
`,0);
for(let i=0;i<steps.length;i++){
 const act="load();const find=id=>s.bag.find(o=>o.id===id),j=find('fusionJar');"+steps[i]+";";
 for(const fail of ['main','backup','tab','corrupt','clean']){
  const test=new Map(data);
  execute(test,act+`
    if(fail==='tab')localStorage.setItem(storage,JSON.stringify(JSON.parse(lastRaw),null,1));
    const ok=save();assert.equal(ok,!['main','tab'].includes(fail));assert.equal(blocked,!ok);
    if(fail==='corrupt')localStorage.setItem(storage,'{');
  `,i,fail);
  const at=['main','tab'].includes(fail)?i:i+1;
  execute(test,"load();assert(!blocked);assert.equal(recovered,fail==='corrupt');"+snapshot,at,fail);
  if(fail==='clean')for(const [k,v] of test)data.set(k,v)
 }
}
console.log('25 reload cases OK: jar base, donor, return, departure, break × primary/backup failures, tab conflict, damaged primary, normal save');
