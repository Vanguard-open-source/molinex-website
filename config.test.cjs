const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const { resolve, endpoint } = require('./config.js');

test('startup keeps local settings separate from public defaults', () => {
  const local = resolve(undefined, { hostname: 'localhost', origin: 'http://localhost:4300' });
  assert.equal(local.apiBaseUrl, 'http://127.0.0.1:8080/api/v1');
  assert.equal(local.appBaseUrl, 'http://127.0.0.1:4200');
  assert.equal(local.mode, 'local');
  const publicConfig = resolve(undefined, { hostname: 'molinex.test', origin: 'https://molinex.test' });
  assert.equal(publicConfig.apiBaseUrl, 'https://molinex-platform-backend-vanguard.azurewebsites.net/api/v1');
  assert.equal(publicConfig.appBaseUrl, 'https://lemon-meadow-06ea8a41e.1.azurestaticapps.net');
  assert.deepEqual(publicConfig.errors, []);
  assert.ok(Object.isFrozen(publicConfig));
});

test('explicit invalid URLs are disabled without replacing them with a different destination', () => {
  for (const url of ['', 'garbage', '/api/v1', 'javascript:alert(1)', 'http://api.example.test',
    'https://u:p@api.example.test', 'https://api.example.test?key=x', 'https://api.example.test/#x',
    'http://localhost:8080/api/v1', 'https://localhost:8080']) {
    const result = resolve({ apiBaseUrl: url }, { hostname: 'molinex.test', origin: 'https://molinex.test' });
    assert.equal(result.apiBaseUrl, null, url);
    assert.deepEqual(result.errors, ['apiBaseUrl']);
  }
  const noOrigin = resolve();
  assert.equal(noOrigin.apiBaseUrl, 'https://molinex-platform-backend-vanguard.azurewebsites.net/api/v1');
  assert.deepEqual(noOrigin.errors, []);
});

test('public overrides and endpoint joining preserve the configured base path', () => {
  const config = resolve({ apiBaseUrl: 'https://api.example.test/api/v1///',
    appBaseUrl: 'https://app.example.test/' }, { hostname: 'molinex.test' });
  assert.equal(endpoint(config.apiBaseUrl, '/commercial-inquiries'), 'https://api.example.test/api/v1/commercial-inquiries');
  assert.equal(config.appBaseUrl, 'https://app.example.test');
  for (const value of ['../plans', '//elsewhere.test/plans', '/api/v1/plans', 'plans?x=y']) {
    assert.throws(() => endpoint(config.apiBaseUrl, value));
  }
  assert.throws(() => endpoint(null, '/plans'), { code: 'CONTACT_UNAVAILABLE' });
  assert.equal(resolve({ apiBaseUrl: 'http://[::1]:8080/api/v1' }, { hostname: '[::1]' }).errors.length, 0);
  assert.equal(resolve({ apiBaseUrl: 'http://localhost.evil.test' }, { hostname: 'localhost' }).apiBaseUrl, null);
});

test('browser startup publishes configuration before shared consumers', () => {
  const html = readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.indexOf('src="config.js"') < html.indexOf('src="script.js"'));
  const context = { URL, location: { hostname: 'localhost', origin: 'http://localhost:4300' } };
  vm.runInNewContext(readFileSync(__dirname + '/config.js', 'utf8'), context);
  assert.equal(context.MOLINEX_CONFIG.apiBaseUrl, 'http://127.0.0.1:8080/api/v1');
  assert.equal(context.MolinexPublicConfig.endpoint(context.MOLINEX_CONFIG.apiBaseUrl, 'plans'), 'http://127.0.0.1:8080/api/v1/plans');
});
