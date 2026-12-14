// CHROME=/path/to/chrome node tests/traps.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e)});page.setDefaultTimeout(3000);
  const game=fs.readFileSync('index.html','utf8').replace('setup();listen();',`setup();listen();
   window.testing={state:()=>s,types:trapData,active:()=>flying.filter(e=>e.type==='trap').map(e=>e.model),
    inspect:()=>{for(const mode in modes){
     newRun(mode,13);for(const f of [2,3,6,9,11].filter(i=>i<=s.end)){
      s.floor=f;floor();s.seen.fill(1);s.lit.fill(1);hud();dirty=true;draw(performance.now());mapOn(ctx(canvas()),5)
     }
    }for(const id of Object.keys(itemDefs))icon(itemIcon({id}))}}
  `);
  await page.route('https://test.invalid/**',r=>r.fulfill({contentType:'text/html',body:game}));
  const url='https://test.invalid/';await page.goto(url);
  const saved=()=>page.evaluate(()=>JSON.stringify(localStorage)),initial=await saved();
  await page.evaluate(()=>testing.inspect());
  await page.goto(url+'?practice=traps');
  const types=await page.evaluate(()=>testing.types);
  assert.equal(Object.keys(types).length,12);
  for(const [k,[title]] of Object.entries(types)){
   await page.locator('#ground').tap();await page.getByText(title,{exact:true}).first().tap();
   const p=await page.evaluate(()=>testing.state().p);
   await page.locator('[data-d="1"]').tap();
   await page.waitForTimeout(125);
   assert((await page.locator('#trapNote').innerText()).includes(title),k);
   assert((await page.evaluate(()=>testing.active())).includes(k),k);
   if(k==='warp')assert.notEqual(await page.evaluate(()=>testing.state().p),p+1);
   if(k==='pit')assert.equal(await page.evaluate(()=>testing.state().floor),2);
   assert(await page.locator('#trapNote').evaluate(e=>e.getBoundingClientRect().width<=innerWidth));
  }
  await page.goto(url+'?practice=puzzle');await page.locator('#quick').tap();
  await page.getByText('一手で突破！',{exact:true}).waitFor();
  assert.equal(await page.locator('#heading').innerText(),'一手で突破！');
  await page.goto(url+'?practice=free');
  const bounds=await page.locator('#field').boundingBox();
  await page.touchscreen.tap(bounds.x+bounds.width/2+36,bounds.y+bounds.height/2);
  await page.getByText('敵',{exact:true}).tap();await page.locator('#content button').first().tap();
  assert.equal(await page.evaluate(()=>testing.state().mobs.length),1);
  assert.equal(await saved(),initial);assert.deepEqual(errors,[]);
  console.log('12 trap signals, warp, pit, one-turn puzzle, terrain, atlas and isolated practice OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
