// CHROME=/path/to/chrome node tests/town-ui.cjs (Playwright)
const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs');
const game=fs.readFileSync('index.html','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  const page=await browser.newPage({hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  // Instrument only a private copy. No production debug hooks or unapproved assets.
  await page.route('https://test.invalid/**',r=>r.request().url().endsWith('.png')?r.abort():r.fulfill({contentType:'text/html',body:game.replace('setup();listen();',`setup();listen();
    window.checkArt=()=>{
     s.bag=[];const o=make('ironSword');add(o);s.weapon=o.uid;
     if(itemIcon(o)!=='weapon'||handItem(o)!=='blade')throw Error('fallback');
     atlas.gear_sword_iron_icon=atlas.weapon;atlas.gear_sword_iron_hand=atlas.blade;
     if(itemIcon(o)!=='gear_sword_iron_icon'||handItem(o)!=='gear_sword_iron_hand')throw Error('id');
     s.loot.push({...make(o.id),p:s.p+1});draw(performance.now());
     for(const d of dirs){
      s.face=d;traveler(80,80,false,false,0);traveler(80,80,false,true,0);
      paintEffect({type:'slash',start:0,end:100,model:o.id,from:s.p,p:s.p+d},50,p=>80+32*(X(p)-X(s.p)),p=>80+32*(Y(p)-Y(s.p)))
     }
     delete atlas.gear_sword_iron_icon;delete atlas.gear_sword_iron_hand;
     weaponArt.sword_iron={icon:'assets/missing.png'};loadWeaponArt();
     finish('return','test');s.atBase=true;book.bank=2000;
     for(let i=1;i<BASE.capacity;i++)shelve({...make('ironSword'),seal:'club',plus:2,ic:true});
     shelve({...make('spear'),pin:true});refresh()
    };`)}));
  await page.goto('https://test.invalid/');await page.evaluate(()=>checkArt());
  const tap=txt=>page.getByText(txt,{exact:true}).first().tap();
  const back=()=>page.locator('#back').tap();
  const read=()=>page.evaluate(()=>JSON.parse(localStorage['popa.lantern.v1']).book.base);
  const baseline=await read();
  for(const w of [320,375,390,430]){
   await page.setViewportSize({width:w,height:w===320?568:812});
   const check=async name=>{
    assert(await page.locator('#content').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('button')].every(b=>b.offsetHeight>=44)),name+w);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+w+'.png'})
   };
   await page.reload();await check('town');
   await tap('倉庫 60/60');await check('store');await tap('一時保管');await check('overflow');await back();
   await tap('商店');await check('shop');await back();
   await tap('鍛冶屋');await check('forge');await page.locator('.choice').nth(1).tap();
   await page.locator('.choice').nth(5).tap();await page.locator('.choice').last().tap();await check('preview');
   await tap('確認へ');await tap('消費を許可');await tap('やめる');assert.deepEqual(await read(),baseline);
  }
  await tap('確認へ');await tap('消費を許可');
  await page.getByText('合成する',{exact:true}).evaluate(b=>{b.click();b.click()});
  await page.reload();const h=await read();
  assert.equal(h.overflow.length,0);assert.equal(h.store.length,60);assert.equal(h.store[5].seal,'spear');assert.equal(h.store[5].plus,3);
  assert.deepEqual(errors,[]);console.log('4 widths, gear fallback, 8 directions, protected confirmation and double click OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
