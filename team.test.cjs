const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { init } = require('./team.js');
const player = require('./product-video.js');

function fixture(videoId) {
  const play={hidden:true, addEventListener(event, fn, options) { assert.equal(event,'click'); assert.equal(options.once,true); this.activate=fn; }};
  const link={hidden:true}, poster={tag:'img'}, roster={setAttribute(k,v){this[k]=v;}}, nav={}, footer={};
  const frame={children:[poster,play],querySelector(){return play;},replaceChildren(...children){this.children=children;}};
  const nodes=['eyebrow','title','intro','videoTitle','videoDescription'].map(teamCopy=>({dataset:{teamCopy}}));
  const section={
    ownerDocument:{documentElement:{lang:'en'},createElement(tag){return {tag,focus(){this.focused=true;}};},querySelector(s){return s==='.team-nav-link'?nav:footer;}},
    querySelector(s){return {'.product-video-frame':frame,'.product-video-link':link,'.team-grid':roster}[s];},querySelectorAll(){return nodes;}
  };
  const language=init({section,videoId,player});
  return {language,frame,play,link,poster,nodes,roster,nav};
}

test('five exact members, local poster and team block precede contact on the homepage',()=>{
  const html=readFileSync(join(__dirname,'index.html'),'utf8');
  const team=html.match(/<section[^>]*id="about-team"[\s\S]*?<\/section>/)[0];
  for(const name of ['Giovanni Marcelo Gallegos De La Cruz','Luisa Nhiriel Casalino Berrocal','Antony Alexander Jimenez Saavedra','Brayan Benjamin Huerta Cardenas','Fabricio Jose Rivera Rupay']) assert.ok(team.includes(name));
  assert.equal((team.match(/<li>/g)||[]).length,5);
  assert.ok(html.indexOf('id="about-team"')<html.indexOf('id="contact"'));
  assert.ok(existsSync(join(__dirname,team.match(/<img src="([^"]+)"/)[1])));
  assert.match(team,/<button[^>]*type="button" hidden>/);
  assert.doesNotMatch(team,/<iframe/);
  assert.match(readFileSync(join(__dirname,'media-config.js'),'utf8'),/teamVideoId: 'https:\/\/youtu\.be\/TSdG_-Hh3wQ'/);
});

test('missing and invalid team sources remain inert through repeated language changes',()=>{
  for(const videoId of [null,undefined,'','invalid','https://example.test/watch?v=aB_cD-12345','javascript:alert(1)','aB_cD-12345\n']) {
    const f=fixture(videoId); f.language('es'); f.language('en');
    assert.equal(f.play.hidden,true); assert.equal(f.link.hidden,true);
    assert.equal(f.play.activate,undefined); assert.deepEqual(f.frame.children,[f.poster,f.play]);
  }
});

test('team video displays immediately with localized labels and without moving focus',()=>{
  const f=fixture('aB_cD-12345');
  f.language('es'); assert.equal(f.nav.textContent,'Equipo');
  assert.equal(f.play.textContent,'Reproducir el video del equipo');
  assert.equal(f.roster['aria-label'],'Integrantes de Vanguard');
  assert.equal(f.play.hidden,true);
  const [iframe]=f.frame.children;
  assert.equal(iframe.title,'Conoce al equipo Vanguard'); assert.equal(iframe.focused,undefined);
  assert.equal(iframe.src,'https://www.youtube-nocookie.com/embed/aB_cD-12345');
  assert.equal(iframe.allowFullscreen,true); assert.ok(!iframe.src.includes('autoplay'));
  f.language('en'); assert.equal(iframe.title,'Meet the Vanguard team');
  assert.equal(f.link.textContent,'Watch the team video on YouTube');
});
