const assert = require('node:assert/strict');
const { test } = require('node:test');
const { init } = require('./contact.js');

function fixture(submitInquiry) {
  const labels = {};
  const help = {}, intro = {}, privacy = {}, status = { dataset: {} }, button = {};
  const fields = ['name','email','company-name','message'].map((id, i) => ({
    id, value: [' Ana Pérez ', 'ana@example.test', ' Molino Sur ', ' Información del plan '][i],
    maxLength: [120,160,160,2000][i], attrs: {}, validity: { customError: false },
    setCustomValidity(value) { this.validity.customError = !!value; },
    checkValidity() { return !this.validity.customError && (id !== 'email' || this.value.includes('@')); },
    setAttribute(k,v) { this.attrs[k]=v; }, removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(type, fn) { this.onInput=fn; }
  }));
  const form = {
    attrs: {}, elements: { namedItem(name) { return fields.find(f => f.id===name); } },
    ownerDocument: { querySelector(selector) {
      if (selector.startsWith('label')) return labels[selector] ||= {};
      return { '#contact-help': help, '#contact .cta-grid > div > p:not(.eyebrow)': intro, '#privacy p': privacy }[selector];
    } },
    querySelector() { return button; },
    setAttribute(k,v) { this.attrs[k]=v; },
    checkValidity() { return fields.every(f => f.checkValidity()); },
    reportValidity() { this.reported=true; },
    reset() { this.resets=(this.resets||0)+1; fields.forEach(f => { f.value=''; }); },
    addEventListener(type,fn) { this.onSubmit=fn; }
  };
  const controller=init({form,status,submitInquiry});
  controller.setLanguage('en');
  return { form,fields,status,button,controller, submit: () => controller.submit({preventDefault(){}}) };
}

test('only confirmed success clears the exact contract fields', async () => {
  let received;
  const f=fixture(async (body, lang) => { received={body,lang}; return {id:42}; });
  f.controller.setLanguage('es'); await f.submit();
  assert.deepEqual(received, { body:{fullName:'Ana Pérez',email:'ana@example.test',companyName:'Molino Sur',phoneNumber:null,message:'Información del plan'},lang:'es' });
  assert.equal(f.form.resets,1);
  assert.match(f.status.textContent,/confirmó/);
  assert.equal(f.form.attrs['aria-busy'],'false');
});

test('pending requests prevent duplicates and retain translated busy feedback', async () => {
  let resolve, calls=0;
  const f=fixture(() => { calls++; return new Promise(r => { resolve=r; }); });
  const pending=f.submit(); await f.submit();
  assert.equal(calls,1); assert.equal(f.button.disabled,true);
  assert.ok(f.fields.every(field => field.readOnly));
  f.controller.setLanguage('es'); assert.match(f.status.textContent,/Enviando/);
  resolve({id:1}); await pending;
  assert.equal(f.button.disabled,false);
  assert.ok(f.fields.every(field => !field.readOnly));
});

test('400, network errors, timeout and absent adapter preserve input and allow retry', async () => {
  for (const error of [Object.assign(new Error(),{status:400}), new TypeError('network'), Object.assign(new Error(),{name:'TimeoutError'}), Object.assign(new Error(),{code:'CONTACT_UNAVAILABLE'})]) {
    let fail=true;
    const f=fixture(async () => { if(fail)throw error; return {id:2}; });
    const original=f.fields.map(x=>x.value);
    await f.submit();
    assert.deepEqual(f.fields.map(x=>x.value),original);
    assert.equal(f.form.resets,undefined); assert.equal(f.button.disabled,false);
    f.controller.setLanguage('es'); assert.match(f.status.textContent,/datos/);
    fail=false; await f.submit(); assert.equal(f.form.resets,1);
  }
});

test('unconfirmed or malformed resources never clear input or claim success', async () => {
  for(const response of [undefined,null,{}, {id:null},{id:0},{id:-1},{id:'42'}]) {
    const f=fixture(async()=>response); await f.submit();
    assert.equal(f.form.resets,undefined); assert.equal(f.status.dataset.state,'error');
  }
});

test('blank, malformed email and overlong fields do not submit', async () => {
  for(const [index,value] of [[0,'   '],[1,'invalid'],[2,'x'.repeat(161)],[3,'x'.repeat(2001)]]) {
    let calls=0;
    const f=fixture(async()=>{calls++;}); f.fields[index].value=value;
    await f.submit(); assert.equal(calls,0); assert.equal(f.form.reported,true);
    assert.equal(f.fields[index].attrs['aria-invalid'],'true');
    f.fields[index].onInput(); assert.equal(f.fields[index].validity.customError,false);
  }
});
