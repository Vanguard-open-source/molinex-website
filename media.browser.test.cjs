/* Network is intercepted. Test IDs never enter public configuration. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { resolve, extname, sep } = require('node:path');
const { chromium } = require('playwright');
test('product embeds directly while team waits for keyboard activation without page errors', async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : { channel: 'chrome' })
  });
  try {
    for (const withIds of [false,true]) {
      const page = await browser.newPage({viewport:{width:360,height:900}});
      const errors=[]; const embeds=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',async route=>{
        const url=new URL(route.request().url());
        if(url.hostname==='www.youtube-nocookie.com') {
          embeds.push(url.href); return route.fulfill({body:'<html><title>Test player</title></html>',contentType:'text/html'});
        }
        if(url.hostname!=='molinex.test')return route.abort();
        if(url.pathname==='/api/v1/plans')return route.fulfill({json:[]});
        const file=resolve(__dirname,'.'+(url.pathname==='/'?'/index.html':url.pathname));
        if(!file.startsWith(__dirname+sep)||!existsSync(file))return route.fulfill({status:404,body:'Not found'});
        let body=readFileSync(file);
        if(url.pathname==='/media-config.js')body=Buffer.from(body.toString()
          .replace(/productVideoId: [^,]+/,withIds ? "productVideoId: 'aB_cD-12345'" : 'productVideoId: null')
          .replace('teamVideoId: null',withIds ? "teamVideoId: 'aB_cD-12345'" : 'teamVideoId: null'));
        const contentType={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[extname(file)];
        await route.fulfill({body,contentType});
      });
      await page.goto('https://molinex.test/');
      await page.waitForFunction(()=>document.querySelector('#form-status').dataset.state==='idle');
      assert.equal(await page.locator('iframe').count(),withIds ? 1 : 0);
      assert.equal(embeds.length,withIds ? 1 : 0);
      for(const [section,key] of [['about-product','Enter'],['about-team','Space']]) {
        const button=page.locator('#'+section+' .product-video-play');
        assert.equal(await button.isVisible(),withIds && section==='about-team');
        if(!withIds)continue;
        if(section==='about-team') {await button.focus(); await page.keyboard.press(key);}
        const frame=page.locator('#'+section+' iframe');
        assert.equal(await frame.getAttribute('src'),'https://www.youtube-nocookie.com/embed/aB_cD-12345');
        assert.ok(await frame.getAttribute('title'));
        assert.equal(await frame.getAttribute('allowfullscreen'),'');
        assert.equal(await frame.evaluate(n=>n===document.activeElement),section==='about-team');
        const ratio=await frame.evaluate(n=>n.getBoundingClientRect().width/n.getBoundingClientRect().height);
        assert.ok(Math.abs(ratio-16/9)<.03);
        assert.doesNotMatch(await frame.getAttribute('src'),/autoplay/);
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
});
