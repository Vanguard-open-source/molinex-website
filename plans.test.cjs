const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { create } = require('./plans.js');
function element(tag) {
  return { tag, dataset: {}, classList: { toggle() {} }, children: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; } };
}
function setup(plansUrl = 'https://app.example.test/commercial/plans') {
  const grid = element('div'), status = element('p');
  const document = { querySelector: selector => ({ '#plans-catalog': grid, '#plans-status': status })[selector], createElement: element };
  const render = create({ document, plansUrl, fetchImpl() { throw new Error('Informational plans must not call the API'); } });
  return { render, grid, status };
}
test('three informational plans render without an API or invented prices', () => {
  const f = setup(); f.render('es');
  assert.deepEqual(f.grid.children.map(card => card.dataset.planCode), ['BASIC', 'PROFESSIONAL', 'ENTERPRISE']);
  assert.deepEqual(f.grid.children.map(card => card.children[0].textContent), ['Básico', 'Profesional', 'Empresarial']);
  assert.match(f.status.textContent, /precios vigentes.*aplicación/);
  assert.doesNotMatch(readFileSync(join(__dirname, 'plans.js'), 'utf8'), /fetch\s*\(|fetchImpl\s*\(/);
});
test('included benefits match each plan and language changes replace cards without duplicates', () => {
  const f = setup(); f.render('es');
  assert.deepEqual(f.grid.children[0].children[2].children.map(n => n.textContent), ['Panel operativo', 'Registros de producción', 'Indicadores básicos de calidad']);
  assert.ok(f.grid.children[1].children[2].children.some(n => n.textContent === 'Gestión de mantenimiento'));
  assert.ok(f.grid.children[2].children[2].children.some(n => n.textContent === 'Reportes avanzados'));
  f.render('en'); f.render('en');
  assert.equal(f.grid.children.length, 3);
  assert.equal(f.grid.children[0].children[0].textContent, 'Basic');
  assert.match(f.status.textContent, /current prices/);
});
test('all plan actions lead to the application catalog rather than account forms or checkout', () => {
  const f = setup(); f.render('es');
  for (const card of f.grid.children) {
    const action = card.children.at(-1);
    assert.equal(action.href, 'https://app.example.test/commercial/plans');
    assert.equal(action.textContent, 'Ver planes en la aplicación');
    assert.equal(action.rel, 'noopener noreferrer');
  }
  assert.doesNotMatch(readFileSync(join(__dirname, 'index.html'), 'utf8').match(/id="plans"[\s\S]*?<\/section>/)[0], /account-link|sign-in/);
});
test('an unavailable application destination leaves the informational plans visible without broken links', () => {
  const f = setup(null); f.render('en');
  assert.equal(f.grid.children.length, 3);
  for (const card of f.grid.children) assert.equal(card.children.some(n => n.tag === 'a'), false);
});
