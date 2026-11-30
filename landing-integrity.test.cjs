const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { test } = require('node:test');

const html = readFileSync('index.html', 'utf8');
const translations = {
  en: JSON.parse(readFileSync('i18n/en.json', 'utf8')),
  es: JSON.parse(readFileSync('i18n/es.json', 'utf8')),
};

test('homepage keeps every public section in the intended order', () => {
  const sections = [
    'top',
    'about-product',
    'solution',
    'features',
    'audiences',
    'benefits',
    'how-it-works',
    'plans',
    'about-team',
    'contact',
    'terms',
    'privacy',
  ];
  let previous = -1;
  for (const id of sections) {
    const position = html.indexOf(`id="${id}"`);
    assert.ok(position > previous, `${id} must exist after the preceding section`);
    previous = position;
  }
});

test('internal anchors resolve and local images and scripts exist', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, anchor] of html.matchAll(/\bhref="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), `Missing anchor target #${anchor}`);
  }

  const sources = [
    ...html.matchAll(/<(?:img|script)\b[^>]*\bsrc="([^"]+)"/g),
  ].map((match) => match[1]);
  for (const source of sources) {
    if (/^https?:/.test(source)) continue;
    const localPath = source.split('?')[0];
    assert.doesNotMatch(localPath, /(?:^|\/)\.\.(?:\/|$)/);
    assert.ok(existsSync(localPath), `Missing local resource ${localPath}`);
  }
});

test('external links are HTTPS and translated page keys exist in both languages', () => {
  for (const [, tag, href] of html.matchAll(/(<a\b[^>]*\bhref="(https:[^"]+)"[^>]*>)/g)) {
    assert.equal(new URL(href).protocol, 'https:');
    if (/\btarget="_blank"/.test(tag)) {
      assert.match(tag, /\brel="[^"]*noopener[^"]*"/);
    }
  }

  const keys = new Set(
    [...html.matchAll(/\bdata-i18n="([^"]+)"/g)].map((match) => match[1]),
  );
  for (const language of ['en', 'es']) {
    for (const key of keys) {
      assert.equal(
        typeof translations[language].page?.[key],
        'string',
        `${language} is missing ${key}`,
      );
    }
  }
});
