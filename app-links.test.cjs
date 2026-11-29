const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { create, init } = require('./app-links.js');

function link() {
  return {
    attributes: {},
    removeAttribute(name) {
      delete this.attributes[name];
      if (name === 'href') delete this.href;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
  };
}

test('visitor and existing account routes use the configured application base', () => {
  const routes = create('https://app.molinex.test');
  assert.equal(routes.plansUrl, 'https://app.molinex.test/commercial/plans');
  assert.equal(routes.signInUrl, 'https://app.molinex.test/iam/sign-in');
  assert.equal(
    routes.purchaseUrl('PROFESSIONAL'),
    'https://app.molinex.test/commercial/purchase?plan=PROFESSIONAL',
  );
});

test('initialization updates every application entry without changing account intent', () => {
  const visitorLinks = [link(), link(), link()];
  const accountLink = link();
  const document = {
    querySelectorAll(selector) {
      return selector === '.app-link' ? visitorLinks : [accountLink];
    },
  };
  init({ document, appBaseUrl: 'https://app.molinex.test/' });
  assert.deepEqual(
    visitorLinks.map((item) => item.href),
    Array(3).fill('https://app.molinex.test/commercial/plans'),
  );
  assert.equal(accountLink.href, 'https://app.molinex.test/iam/sign-in');
});

test('invalid plan codes and unavailable public configuration cannot create unsafe links', () => {
  const routes = create('https://app.molinex.test');
  assert.equal(routes.purchaseUrl('BASIC&redirect=https://example.test'), null);
  assert.equal(routes.purchaseUrl(''), null);
  const unavailable = create('javascript:alert(1)');
  assert.equal(unavailable.plansUrl, null);
  assert.equal(unavailable.signInUrl, null);
  assert.equal(unavailable.purchaseUrl('BASIC'), null);

  const html = readFileSync('index.html', 'utf8');
  assert.doesNotMatch(
    html,
    /class="[^"]*app-link[^"]*"[^>]+href="https:\/\/lemon-meadow-06ea8a41e\.1\.azurestaticapps\.net\/"/,
  );
  assert.match(html, /class="account-link"[^>]+\/iam\/sign-in/);
});
