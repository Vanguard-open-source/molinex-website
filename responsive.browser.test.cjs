/* Run with: node --test responsive.browser.test.cjs
 * Requires Playwright and Chrome (or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH).
 * All HTTP is intercepted. These tests do not submit real inquiries or contact YouTube.
 */
const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const { readFileSync, existsSync, mkdirSync } = require('node:fs');
const { resolve, extname, sep } = require('node:path');
const { chromium } = require('playwright');
let browser;
before(async () => {
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : { channel: 'chrome' }) });
});
after(async () => { await browser?.close(); });

async function pageFor({ width=360, language='en', video=false, inquiry=false }={}) {
  const context=await browser.newContext({viewport:{width,height:900}, reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[]; page.on('pageerror',error=>errors.push(error.message));
  const planRequests=[];
  page.on('request', request => { if(new URL(request.url()).pathname==='/api/v1/plans') planRequests.push(request.url()); });
  await page.route('**/*', async route => {
    const url=new URL(route.request().url());
    if(url.hostname==='www.youtube-nocookie.com') return route.fulfill({body:'<html><title>Test player</title></html>',contentType:'text/html'});
    if(url.hostname!=='molinex.test') return route.abort();
    if(url.pathname==='/api/v1/plans') return route.abort();
    // These cases isolate contact UI with absent/pending transport; adapter integration is checked separately.
    if(url.pathname==='/landing-api.js') return route.fulfill({body:'/* isolated contact transport */',contentType:'application/javascript'});
    const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
    const file=resolve(__dirname,'.'+pathname);
    if(!file.startsWith(__dirname+sep) || !existsSync(file)) return route.fulfill({status:404,body:'Not found'});
    const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
    let body=readFileSync(file);
    if(video && pathname==='/media-config.js') body=Buffer.from(body.toString().replace(/teamVideoId: [^,]+/,"teamVideoId: 'aB_cD-12345'"));
    return route.fulfill({body,contentType:types[extname(file)]||'application/octet-stream'});
  });
  await page.addInitScript(({language,inquiry})=>{
    if(location.hostname!=='molinex.test')return;
    localStorage.setItem('molinex-language',language);
    if(inquiry) window.MolinexLandingApi={create(){return {submitInquiry(){return new Promise(resolve=>{window.confirmTestInquiry=()=>resolve({id:1});});}};}};
  },{language,inquiry});
  await page.goto('http://molinex.test/');
  await page.waitForFunction(language=>document.documentElement.lang===language && document.querySelector('#form-status').dataset.state==='idle',language);
  return {page,context,errors,planRequests};
}

test('360, 768 and 1440 px in EN/ES: no horizontal scroll, intact fields and 16:9 videos',async()=>{
  for(const width of [360,768,1440]) for(const language of ['en','es']) {
    const {page,context,errors,planRequests}=await pageFor({width,language});
    for(const img of await page.locator('img').all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate(n=>n.decode()); }
    const layout=await page.evaluate(()=>({
      viewport:innerWidth, scroll:document.documentElement.scrollWidth,
      frames:[...document.querySelectorAll('.product-video-frame')].map(n=>{const r=n.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right};}),
      members:document.querySelectorAll('.team-grid li').length,
      broken:[...document.images].filter(n=>!n.complete || n.naturalWidth===0).map(n=>n.src),
      fields:[...document.querySelectorAll('.contact-form input, .contact-form textarea')].map(n=>({width:n.getBoundingClientRect().width,font:getComputedStyle(n).fontSize}))
    }));
    assert.ok(layout.scroll<=width,JSON.stringify({width,language,...layout}));
    assert.equal(layout.members,5); assert.deepEqual(layout.broken,[]); assert.deepEqual(errors,[]);
    assert.deepEqual(planRequests,[]);
    assert.equal(await page.locator('#plans-catalog .plan-card').count(),3);
    assert.equal(await page.locator('#plans .account-link').count(),0);
    assert.match(await page.locator('#plans-status').textContent(),language==='es'?/precios vigentes/:/current prices/);
    assert.equal(await page.locator('.product-nav-link').textContent(),language==='es'?'Producto':'Product');
    assert.equal(await page.locator('.hero-actions .button-secondary').getAttribute('href'),'#about-product');
    const overview = page.locator('.homepage-overview-links a');
    assert.deepEqual(await overview.evaluateAll(links=>links.map(link=>link.getAttribute('href'))),['#about-product','#about-team','#plans']);
    assert.equal(await overview.nth(2).locator('strong').textContent(),language==='es'?'Planes de suscripción':'Subscription plans');
    for (const link of await overview.all()) assert.equal(await link.isVisible(),true);
    assert.equal(layout.frames.length,2);
    for(const frame of layout.frames) {
      assert.ok(Math.abs(frame.width/frame.height-16/9)<.03);
      assert.ok(frame.left>=0 && frame.right<=width);
    }
    for(const field of layout.fields) { assert.ok(field.width>200 && field.width<width); assert.ok(parseFloat(field.font)>=16); }
    assert.equal(await page.locator('#about-product iframe').count(),1);
    assert.equal(await page.locator('#about-team .product-video-play').isVisible(),false);
    if(process.env.MOLINEX_EVIDENCE_DIR) {
      mkdirSync(process.env.MOLINEX_EVIDENCE_DIR,{recursive:true});
      await page.locator('.homepage-overview').screenshot({path:resolve(process.env.MOLINEX_EVIDENCE_DIR,`homepage-links-${width}-${language}.png`)});
      for(const [id,name] of [['about-team','team'],['contact','contact'],['about-product','product']]) {
        await page.locator('#'+id).screenshot({style:' .site-header { visibility: hidden !important; } ',path:resolve(process.env.MOLINEX_EVIDENCE_DIR,`${name}-${width}-${language}.png`)});
      }
    }
    await context.close();
  }
});

test('keyboard navigation closes mobile menu, focuses anchors and honors reduced motion',async()=>{
  const {page,context}=await pageFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.skip-link').evaluate(n=>n===document.activeElement),true);
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');
  await page.locator('.menu-toggle').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Tab'); await page.keyboard.press('Escape');
  assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('.menu-toggle').evaluate(n=>n===document.activeElement),true);
  await page.locator('.menu-toggle').press('Enter');
  await page.locator('.team-nav-link').press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'about-team');
  const motion=await page.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,transition:getComputedStyle(document.querySelector('.button')).transitionDuration}));
  assert.equal(motion.scroll,'auto'); assert.equal(motion.transition,'0s');
  await context.close();
});

test('team player displays immediately and keeps its accessible title through language changes',async()=>{
  const {page,context}=await pageFor({video:true,language:'es'});
  assert.equal(await page.locator('#about-team iframe').count(),1);
  const iframe=page.locator('#about-team iframe');
  assert.equal(await iframe.getAttribute('src'),'https://www.youtube-nocookie.com/embed/aB_cD-12345');
  assert.equal(await iframe.getAttribute('title'),'Conoce al equipo Vanguard');
  assert.equal(await iframe.evaluate(n=>n===document.activeElement),false);
  await page.locator('.menu-toggle').press('Enter');
  await page.getByRole('button',{name:'EN',exact:true}).click();
  assert.equal(await iframe.getAttribute('title'),'Meet the Vanguard team');
  await context.close();
});

test('contact remains honest without adapter and preserves sending state through language switches',async()=>{
  for(const inquiry of [false,true]) {
    const {page,context}=await pageFor({inquiry});
    await page.getByLabel('Full name',{exact:true}).fill('Antony Test');
    await page.getByLabel('Work email',{exact:true}).fill('antony@example.test');
    await page.getByLabel('Company or mill',{exact:true}).fill('Test mill');
    await page.getByLabel('What would you like to improve?',{exact:true}).fill('Test inquiry');
    await page.locator('#contact-form button').click();
    assert.equal(await page.locator('#form-status').getAttribute('data-state'),inquiry?'sending':'unavailable');
    await page.locator('.menu-toggle').press('Enter'); await page.getByRole('button',{name:'ES',exact:true}).click();
    assert.equal(await page.locator('#form-status').getAttribute('data-state'),inquiry?'sending':'unavailable');
    assert.equal(await page.locator('#name').inputValue(),'Antony Test');
    if(inquiry) {
      await page.evaluate(()=>window.confirmTestInquiry());
      await page.waitForFunction(()=>document.querySelector('#form-status').dataset.state==='sent');
      assert.equal(await page.locator('#name').inputValue(),'');
      assert.match(await page.locator('#form-status').innerText(),/confirmó/);
    }
    await context.close();
  }
});
