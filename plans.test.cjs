const assert = require('node:assert/strict');
const { test } = require('node:test');
const { create } = require('./plans.js');

function element(tag) {
  return {
    tag,
    dataset: {},
    classList: { toggle() {} },
    children: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; }
  };
}

function setup(fetchImpl, purchaseUrl) {
  const grid = element('div');
  const status = element('p');
  const document = {
    querySelector(selector) {
      return { '#plans-catalog': grid, '#plans-status': status }[selector];
    },
    createElement: element
  };
  const load = create({ document, apiBaseUrl: '/api/v1/', purchaseUrl, fetchImpl });
  return { load, grid, status };
}

const response = plans => ({ ok: true, async json() { return plans; } });
const plan = (overrides = {}) => ({
  code: 'BASIC',
  name: 'Basic',
  description: 'Track production',
  price: { amount: 123.45, currency: 'PEN', billingPeriod: 'MONTHLY' },
  features: [
    { included: true, label: 'Production records' },
    { included: false, label: 'Unincluded feature' }
  ],
  ...overrides
});

function price(locale, amount, currency, period) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount) + ' ' + period;
}

test('requests the selected language and renders the server currency, period and included benefits', async () => {
  const { load, grid, status } = setup(async (url, options) => {
    assert.equal(url, '/api/v1/plans');
    const language = options.headers['Accept-Language'];
    assert.equal(options.credentials, 'omit');
    assert.ok(options.signal);
    return response(language === 'es' ? [plan({
      name: 'Básico',
      description: 'Registra la producción',
      price: { amount: 456.78, currency: 'USD', billingPeriod: 'YEARLY' },
      features: [{ included: true, label: 'Registros de producción' }]
    })] : [plan()]);
  });

  await load('en');
  let [name, description, amount, benefits, contact] = grid.children[0].children;
  assert.equal(name.textContent, 'Basic');
  assert.equal(description.textContent, 'Track production');
  assert.equal(amount.textContent, price('en-US', 123.45, 'PEN', 'per month'));
  assert.deepEqual(benefits.children.map(item => item.textContent), ['Production records']);
  assert.equal(contact.href, '#contact');

  await load('es');
  [name, description, amount, benefits, contact] = grid.children[0].children;
  assert.equal(name.textContent, 'Básico');
  assert.equal(description.textContent, 'Registra la producción');
  assert.equal(amount.textContent, price('es-PE', 456.78, 'USD', 'al año'));
  assert.deepEqual(benefits.children.map(item => item.textContent), ['Registros de producción']);
  assert.equal(contact.textContent, 'Contáctanos');
  assert.equal(status.textContent, '');
});

test('shows quotation and unavailable price states without substituting a price', async () => {
  const { load, grid } = setup(async () => response([
    plan({ quotationRequired: true, quotationMessage: 'Cotización para tu molino' }),
    plan({ code: 'PROFESSIONAL', quotationRequired: true, quotationMessage: '' }),
    plan({ code: 'ENTERPRISE', price: { amount: 45, currency: 'USD', billingPeriod: 'UNKNOWN' } })
  ]));
  await load('es');
  assert.deepEqual(grid.children.map(card => card.children[2].textContent), [
    'Cotización para tu molino', 'Solicitar cotización', 'Precio no disponible'
  ]);
});

test('purchasable plans preserve the selected server code in the application route', async () => {
  const purchaseUrl = code => 'https://app.molinex.test/commercial/purchase?plan=' + code;
  const { load, grid } = setup(
    async () => response([
      plan({ code: 'PROFESSIONAL' }),
      plan({ code: 'ENTERPRISE', quotationRequired: true, quotationMessage: '' }),
    ]),
    purchaseUrl,
  );
  await load('en');
  const purchase = grid.children[0].children.at(-1);
  const quotation = grid.children[1].children.at(-1);
  assert.equal(
    purchase.href,
    'https://app.molinex.test/commercial/purchase?plan=PROFESSIONAL',
  );
  assert.equal(purchase.textContent, 'Choose plan');
  assert.equal(purchase.target, '_blank');
  assert.equal(quotation.href, '#contact');
  assert.equal(quotation.textContent, 'Request a quote');
});

test('clears previously loaded prices on HTTP error and handles an empty catalog', async () => {
  let reply = response([plan()]);
  const { load, grid, status } = setup(async () => reply);
  await load('en');
  assert.equal(grid.children.length, 1);
  reply = { ok: false };
  await load('es');
  assert.equal(grid.children.length, 0);
  assert.match(status.textContent, /No se pudieron cargar/);
  reply = response([]);
  await load('en');
  assert.equal(grid.children.length, 0);
  assert.match(status.textContent, /no plans available/);
});

test('a delayed earlier response cannot replace the latest language or status', async () => {
  const pending = [];
  const { load, grid, status } = setup(() => new Promise((resolve, reject) => {
    pending.push({ resolve, reject });
  }));

  const oldEnglish = load('en');
  const oldError = load('en');
  const spanish = load('es');
  assert.match(status.textContent, /Consultando/);
  pending[2].resolve(response([plan({ name: 'Básico' })]));
  await spanish;
  pending[0].resolve(response([plan()]));
  pending[1].reject(new Error('Offline'));
  await Promise.all([oldEnglish, oldError]);
  assert.equal(grid.children[0].children[0].textContent, 'Básico');
  assert.equal(status.textContent, '');
});
