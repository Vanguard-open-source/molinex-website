const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { init } = require('./product-video.js');

function fixture() {
  const play = {
    hidden: true,
    addEventListener(event, callback, options) {
      assert.equal(event, 'click');
      assert.equal(options.once, true);
      this.activate = callback;
    }
  };
  const link = { hidden: true };
  const poster = { tag: 'img' };
  const frame = {
    children: [poster, play],
    querySelector(selector) {
      assert.equal(selector, '.product-video-play');
      return play;
    },
    replaceChildren(...children) { this.children = children; }
  };
  const section = {
    ownerDocument: {
      documentElement: { lang: 'en' },
      createElement(tag) {
        return { tag, focus() { this.focused = true; } };
      }
    },
    querySelector(selector) {
      return { '.product-video-frame': frame, '.product-video-link': link }[selector];
    }
  };
  return { section, frame, poster, play, link };
}

test('the landing shows the local poster after the hero with inert controls by default', () => {
  const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
  const product = html.match(/<section[^>]*id="about-product"[\s\S]*?<\/section>/);
  assert.ok(product);
  assert.ok(product.index > html.indexOf('class="hero"'));
  assert.match(product[0], /aria-labelledby="product-title"/);
  const poster = product[0].match(/<img src="([^"]+)"/);
  assert.ok(poster && existsSync(join(__dirname, poster[1])));
  assert.match(product[0], /<button[^>]*type="button" hidden>/);
  assert.match(product[0], /<a class="product-video-link" hidden>/);
  assert.doesNotMatch(product[0], /<iframe/);
  assert.match(readFileSync(join(__dirname, 'media-config.js'), 'utf8'), /productVideoId: 'https:\/\/youtu\.be\/2xwqsVhfKFI'/);
});

test('missing or invalid YouTube IDs leave the poster visible and links inactive', () => {
  for (const videoId of [undefined, null, '', 'short', 'abcdefghijk\n', 'https://example.test', '<iframe/>']) {
    const { section, frame, poster, play, link } = fixture();
    const setLanguage = init({ section, videoId });
    setLanguage('es');
    assert.deepEqual(frame.children, [poster, play]);
    assert.equal(play.hidden, true);
    assert.equal(play.activate, undefined);
    assert.equal(link.hidden, true);
    assert.equal(link.href, undefined);
  }
});

test('valid product IDs show the embedded player immediately without moving focus', () => {
  const videoId = 'aB_cD-12345';
  const { section, frame, poster, play, link } = fixture();
  const setLanguage = init({ section, videoId });
  assert.equal(frame.children.length, 1);
  assert.equal(play.hidden, true);
  assert.equal(link.hidden, false);
  assert.equal(link.href, 'https://www.youtube.com/watch?v=' + videoId);
  setLanguage('es');
  assert.equal(play.textContent, 'Reproducir el video del producto');
  assert.equal(link.textContent, 'Ver el video del producto en YouTube');

  const [player] = frame.children;
  assert.equal(player.tag, 'iframe');
  assert.equal(player.src, 'https://www.youtube-nocookie.com/embed/' + videoId);
  assert.equal(player.title, 'Sobre el producto Molinex');
  assert.equal(player.allowFullscreen, true);
  assert.equal(player.focused, undefined);
  assert.doesNotMatch(player.src + player.allow, /autoplay/);

  setLanguage('en');
  assert.equal(frame.children[0], player);
  assert.equal(player.title, 'About the Molinex product');
  assert.equal(link.textContent, 'Watch the product video on YouTube');
});
