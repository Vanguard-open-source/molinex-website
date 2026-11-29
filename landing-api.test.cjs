const test = require('node:test');
const assert = require('node:assert/strict');
const { create } = require('./landing-api.js');
const base = 'http://127.0.0.1:8080/api/v1';
const body = { fullName: 'Ana Test', email: 'ana@example.test', companyName: 'Test mill', phoneNumber: null, message: 'Fictitious inquiry' };
const response = (status, value) => ({ ok: status >= 200 && status < 300, status, json: async () => value });

test('catalog uses the real API, requested language and no browser credentials', async () => {
  const api = create({ apiBaseUrl: base, fetchImpl: async (url, options) => {
    assert.equal(url, base + '/plans');
    assert.equal(options.headers['Accept-Language'], 'es');
    assert.equal(options.credentials, 'omit');
    return response(200, [{ code: 'BASIC', price: { amount: 99, currency: 'PEN' } }]);
  } });
  assert.equal((await api.plans('es'))[0].price.amount, 99);
});

test('201 confirms one POST with the exact Commercial Engagement resource', async () => {
  let calls = 0;
  const api = create({ apiBaseUrl: base + '/', fetchImpl: async (url, options) => {
    calls++;
    assert.equal(url, base + '/commercial-inquiries');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), body);
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.equal(options.headers['Accept-Language'], 'en');
    assert.equal(options.credentials, 'omit');
    assert.ok(options.signal instanceof AbortSignal);
    return response(201, { id: 123 });
  } });
  assert.equal((await api.submitInquiry(body, 'en')).id, 123);
  assert.equal(calls, 1);
});

test('400 retains the backend detail, status and field errors', async () => {
  const problem = { detail: 'Invalid company', errors: { companyName: ['Check company'] } };
  const api = create({ apiBaseUrl: base, fetchImpl: async () => response(400, problem) });
  await assert.rejects(api.submitInquiry(body, 'es'), error => {
    assert.equal(error.message, problem.detail);
    assert.equal(error.status, 400);
    assert.deepEqual(error.details, problem);
    return true;
  });
});

test('200, missing IDs and malformed resources cannot confirm a POST', async () => {
  for (const [status, value] of [[200, { id: 1 }], [201, {}], [201, null], [201, []],
    [201, { id: 0 }], [201, { id: -1 }], [201, { id: '1' }], [201, { id: 1.2 }], [201, { id: Number.MAX_SAFE_INTEGER + 1 }]]) {
    const api = create({ apiBaseUrl: base, fetchImpl: async () => response(status, value) });
    await assert.rejects(api.submitInquiry(body, 'en'), { code: 'UNCONFIRMED' });
  }
  const api = create({ apiBaseUrl: base, fetchImpl: async () => ({ ...response(201), json: async () => { throw new SyntaxError(); } }) });
  await assert.rejects(api.submitInquiry(body, 'en'), { code: 'INVALID_RESPONSE' });
});

test('contract validation rejects invalid input before contacting the server', () => {
  let calls = 0;
  const api = create({ apiBaseUrl: base, fetchImpl: async () => { calls++; return response(201, { id: 1 }); } });
  for (const invalid of [null, {}, { ...body, fullName: ' ' }, { ...body, fullName: 'x'.repeat(151) },
    { ...body, companyName: 'x'.repeat(151) }, { ...body, email: 'bad@' }, { ...body, message: 'x'.repeat(2001) },
    { ...body, phoneNumber: '<script>' }, { ...body, phoneNumber: 123 }]) {
    assert.throws(() => api.submitInquiry(invalid, 'en'), { code: 'VALIDATION_ERROR', status: 400 });
  }
  assert.equal(calls, 0);
});

test('valid optional phone and trimmed strings are serialized without unrelated fields', async () => {
  const api = create({ apiBaseUrl: base, fetchImpl: async (_, options) => {
    const payload = JSON.parse(options.body);
    assert.equal(payload.fullName, 'Ana Test');
    assert.equal(payload.phoneNumber, '+51 (123) 456-789');
    assert.equal(payload.extra, undefined);
    return response(201, { id: 1 });
  } });
  await api.submitInquiry({ ...body, fullName: ' Ana Test ', phoneNumber: '+51 (123) 456-789', extra: 'ignored' }, 'es');
});

test('network failures are reported once, without retrying the POST', async () => {
  let calls = 0;
  const api = create({ apiBaseUrl: base, fetchImpl: async () => { calls++; throw new Error('offline'); } });
  await assert.rejects(api.submitInquiry(body, 'en'), { code: 'NETWORK_ERROR' });
  assert.equal(calls, 1);
});

test('timeout covers both a hung fetch and an unreadable stalled body', async () => {
  for (const fetchImpl of [() => new Promise(() => {}), async () => ({
    ...response(201), json: () => new Promise(() => {})
  })]) {
    let signal;
    const api = create({ apiBaseUrl: base, timeoutMs: 5, fetchImpl: (...args) => {
      signal = args[1].signal;
      return fetchImpl(...args);
    } });
    await assert.rejects(api.submitInquiry(body, 'en'), { code: 'TIMEOUT' });
    assert.equal(signal.aborted, true);
  }
});

test('catalog cannot silently accept a non-catalog response', async () => {
  const api = create({ apiBaseUrl: base, fetchImpl: async () => response(200, {}) });
  await assert.rejects(api.plans('en'), { code: 'INVALID_RESPONSE' });
});

test('missing public configuration disables contact explicitly', () => {
  for (const apiBaseUrl of [undefined, '', 'http://api.example.test', 'javascript:alert(1)']) {
    assert.throws(() => create({ apiBaseUrl }), { code: 'CONTACT_UNAVAILABLE' });
  }
});
