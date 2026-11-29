const { test } = require('node:test');
const assert = require('node:assert/strict');
const { init, normalizeVideoId, localPoster } = require('./media.js');

const id = 'aB_cD-12345';
function fixture() {
  const poster = { src: 'assets/media/team-poster.svg' };
  const play = { hidden: true, addEventListener(name, fn, options) {
    assert.equal(name, 'click'); assert.equal(options.once, true); this.activate = fn;
  } };
  const link = { hidden: true };
  const frame = { children: [poster, play], classList: { add() {} },
    querySelector() { return play; }, replaceChildren(...nodes) { this.children = nodes; } };
  const section = { ownerDocument: { documentElement: { lang: 'en' },
    createElement(tag) { return { tag, focus() { this.focused = true; } }; } },
    querySelector(selector) {
      return { '.product-video-frame': frame, '.product-video-link': link, '.product-video-frame img': poster }[selector];
    } };
  return { section, poster, play, link, frame };
}

test('approved YouTube IDs and explicit HTTPS hosts normalize to a single ID', () => {
  for (const value of [id, 'https://youtu.be/' + id, 'https://www.youtube.com/watch?v=' + id,
    'https://youtube.com/shorts/' + id, 'https://www.youtube-nocookie.com/embed/' + id]) {
    assert.equal(normalizeVideoId(value), id);
  }
});

test('empty, malformed, arbitrary domain, credential and HTML sources are rejected', () => {
  for (const value of [null, undefined, '', 'short', id + '\n', id + 'x', 'javascript:alert(1)', '<iframe/>',
    'http://youtube.com/watch?v=' + id, 'https://youtube.com.evil.test/watch?v=' + id,
    'https://evil.test/' + id, 'https://u:p@youtube.com/watch?v=' + id,
    'https://youtube.com:8443/embed/' + id, 'https://youtu.be/' + id + '/extra']) {
    assert.equal(normalizeVideoId(value), null, String(value));
    const f = fixture();
    init({ section: f.section, videoId: value })('es');
    assert.equal(f.play.hidden, true); assert.equal(f.link.hidden, true);
    assert.equal(f.play.activate, undefined); assert.deepEqual(f.frame.children, [f.poster, f.play]);
  }
});

test('posters use local assets and remain visible with no configured source', () => {
  for (const bad of ['https://example.test/poster.png', '//example.test/a', 'assets/../config.js', 'javascript:x', '<img>']) {
    assert.equal(localPoster(bad), null);
  }
  const f = fixture();
  init({ section: f.section, poster: 'assets/media/custom-poster.png' });
  assert.equal(f.poster.src, 'assets/media/custom-poster.png');
  assert.equal(f.play.hidden, true);
});

test('one explicit activation creates a focusable privacy player with localized titles and no autoplay', () => {
  const f = fixture();
  const language = init({ section: f.section, videoId: 'https://youtu.be/' + id, title: { en: 'Approved product', es: 'Producto aprobado' } });
  assert.equal(f.frame.children[0], f.poster);
  language('es');
  f.play.activate();
  const player = f.frame.children[0];
  assert.equal(player.src, 'https://www.youtube-nocookie.com/embed/' + id);
  assert.equal(player.title, 'Producto aprobado');
  assert.equal(player.allowFullscreen, true);
  assert.equal(player.focused, true);
  assert.equal(player.tabIndex, 0);
  assert.doesNotMatch(player.src + player.allow, /autoplay/);
  f.play.activate(); assert.equal(f.frame.children[0], player);
  language('en'); assert.equal(player.title, 'Approved product');
  assert.equal(f.link.href, 'https://www.youtube.com/watch?v=' + id);
});

test('a missing consumer section is safe during partial integration', () => {
  assert.doesNotThrow(() => init()('en'));
});
