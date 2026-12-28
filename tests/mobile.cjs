// Optional Playwright smoke test. Run with node tests/mobile.cjs from the root.
// Set CHROME to a local Chromium executable, or use Playwright's installed browser.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const url=pathToFileURL(require('node:path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  const ctx=await browser.newContext({viewport:{width:375,height:740},isMobile:true,hasTouch:true});
  const t=await ctx.newPage(),errors=[];
  t.on('pageerror',e=>errors.push(e.message));t.setDefaultTimeout(8000);
  const tap=name=>t.getByText(name,{exact:true}).first().tap();
  const back=()=>t.locator('#back').tap();
  const state=()=>t.evaluate(()=>JSON.parse(localStorage['popa.lantern.v1']));
  await t.goto(url);
  await t.evaluate(()=>{
   const key='popa.lantern.v1',a=JSON.parse(localStorage[key]),r=a.run;
   r.gold=20000;r.bag=['sword','bronzeShield','sleepStaff','ore'].map((id,i)=>({id,n:i===3?10:1,uid:++r.uid}));
   r.weapon=r.bag[0].uid;r.shield=r.bag[1].uid;r.bag[2].left=2;a.book.codex.push('windBlade');
   localStorage[key]=JSON.stringify(a)
  });
  await t.reload();await t.locator('#ground').tap();await tap('帰還する');await tap('拠点へ');await t.reload();
  for(const label of ['所持品 0/20','設定','倉庫 3/1000','素材倉庫','銀行','商店','鍛冶屋','図鑑','工房 IC','スキル屋','教会','裏商人','戦績']){
   await tap(label);assert(await t.locator('#content').evaluate(e=>e.scrollWidth<=e.clientWidth+1),label);await back()
  }
  const choice=(n=0)=>t.locator('.choice').nth(n).tap();
  await tap('工房 IC');await choice();await tap('やめる');assert.equal((await state()).book.base.materials.ore,10);
  await choice();await t.getByText('作る',{exact:true}).evaluate(b=>{b.click();b.click()});await back();
  assert.equal((await state()).book.base.materials.ore,9);
  await tap('スキル屋');await choice();await tap('習得する');await tap('装着');await back();
  await tap('教会');await choice();await tap('保護する');await back();
  await tap('図鑑');await choice();await tap('依頼する');await back();
  await tap('冒険に出る');await choice();await t.locator('#amount').fill('123');
  for(const j of [0,2,3])await choice(j);
  await t.locator('.dock button').tap();await tap('出発する');await t.reload();
  const a=await state();
  assert.deepEqual(a.run.bag.map(i=>i.id),['bronzeShield','sleepStaff']);
  assert.equal(a.run.gold,123);assert.equal(a.run.max,28);assert.equal(a.run.bag[1].left,2);
  assert.deepEqual(a.book.base.store.map(o=>o.id),['sword','potion']);
  assert(a.book.base.learned.vigor.ward);assert.equal(a.book.base.order.id,'windBlade');
  for(let i=1;i<=5;i++){await t.goto(url+'?practice='+i);await t.locator('#atk').tap();assert.deepEqual(await state(),a)}
  await t.goto(url);
  const other=await ctx.newPage();await other.goto(url);await t.locator('#wait').tap();
  await other.getByText('別のタブで冒険が進みました').waitFor();
  assert.deepEqual(errors,[]);console.log('Mobile facilities, cancel, double click, departure, practice and stale tab OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
