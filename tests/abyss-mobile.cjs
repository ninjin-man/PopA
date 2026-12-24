// CHROME=/path/to/chromium node tests/abyss-mobile.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  for(const [width,height] of [[375,667],[390,844],[430,932]]){
   const t=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   t.setDefaultTimeout(5000);t.on('pageerror',e=>errors.push(e.message));
   const tap=name=>t.getByText(name,{exact:true}).first().tap();
   const read=()=>t.evaluate(()=>JSON.parse(localStorage['popa.lantern.v1']));
   const fits=async()=>assert(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
    document.querySelector('#content').scrollWidth<=document.querySelector('#content').clientWidth+1));
   await t.goto(url);await t.locator('#ground').tap();await tap('帰還する');await tap('拠点へ');
   await tap('冒険に出る');await t.locator('.choice').filter({hasText:'無明の深淵'}).tap();
   await fits();await t.locator('.dock button').tap();await tap('出発する');
   const start=await read();
   assert.equal(start.run.mode,'abyss');assert.equal(start.run.energy,4);
   assert.equal(start.run.abyssRules,1);assert.equal(start.run.gold,0);
   await t.locator('#skill').tap();await t.getByText(/一度に灯を4個/).waitFor();await fits();
   await t.reload();await t.locator('#wait').tap();assert.equal((await read()).run.turn,1);
   // Isolate the pending choice and reload boundary. Movement is covered in abyss.cjs.
   await t.evaluate(()=>{
    const key='popa.lantern.v1',a=JSON.parse(localStorage[key]),r=a.run;
    r.floor=3;r.p=r.exit;r.mobs=[];r.loot=[];r.traps=[];a.book.motion=false;
    localStorage[key]=JSON.stringify(a)
   });
   await t.reload();await t.locator('#ground').tap();await tap('下りる');await t.reload();
   await t.getByText(/1 \/ 6 回目/).waitFor();await fits();
   const before=(await read()).run;assert.equal(before.pending,'gift');assert.equal(before.floor,4);
   await t.locator('.choice').first().tap();await t.reload();
   const after=(await read()).run;
   assert.equal(after.pending,'');assert.deepEqual(after.gifts,[before.offer[0]]);
   assert.equal(after.rnd,before.rnd);assert.equal(after.turn,before.turn);
   await t.locator('#ground').tap();await tap('帰還する');await tap('拠点へ');
   const end=await read();assert.equal(end.book.bank,start.book.bank);
   assert.deepEqual(end.book.base,start.book.base);assert.equal(end.run.bag.length,0);
   assert.deepEqual(errors,[]);await t.close();console.log(width,height,'abyss touch, gift recovery, return OK')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
