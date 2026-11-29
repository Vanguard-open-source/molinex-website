(function (root) {
  const messages = {
    en: {
      locale: 'en-US',
      periods: { MONTHLY: 'per month', YEARLY: 'per year' },
      loading: 'Loading current plans…',
      unavailable: 'Current plans are unavailable.',
      contact: 'Contact us'
    },
    es: {
      locale: 'es-PE',
      periods: { MONTHLY: 'al mes', YEARLY: 'al año' },
      loading: 'Consultando los planes vigentes…',
      unavailable: 'Los planes vigentes no están disponibles.',
      contact: 'Contáctanos'
    }
  };

  function displayPrice(price, copy) {
    if (!price || !Number.isFinite(price.amount) || price.amount < 0 ||
        !/^[A-Z]{3}$/.test(price.currency) || !Object.hasOwn(copy.periods, price.billingPeriod)) {
      return null;
    }
    const amount = new Intl.NumberFormat(copy.locale, {
      style: 'currency',
      currency: price.currency
    }).format(price.amount);
    return amount + ' ' + copy.periods[price.billingPeriod];
  }

  function create({ document, apiBaseUrl, fetchImpl = root.fetch }) {
    const grid = document.querySelector('#plans-catalog');
    const status = document.querySelector('#plans-status');
    let currentRequest = 0;

    function element(tag, className, text) {
      const node = document.createElement(tag);
      node.className = className;
      node.textContent = text;
      return node;
    }

    function createCard(plan, copy) {
      const price = plan.quotationRequired ? null : displayPrice(plan.price, copy);
      const card = element('article', 'plan-card', '');
      card.dataset.planCode = plan.code;
      const contact = element('a', 'button button-outline', copy.contact);
      contact.href = '#contact';
      card.append(
        element('h3', 'plan-name', plan.name),
        element('p', 'plan-description', plan.description),
        element('p', 'plan-price', price ?? copy.unavailable),
        contact
      );
      return card;
    }

    return async function load(language) {
      const lang = language === 'es' ? 'es' : 'en';
      const copy = messages[lang];
      const request = ++currentRequest;
      grid.replaceChildren();
      status.textContent = copy.loading;
      try {
        const response = await fetchImpl(apiBaseUrl.replace(/\/$/, '') + '/plans', {
          headers: { Accept: 'application/json', 'Accept-Language': lang },
          credentials: 'omit',
          signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error('Catalog request failed');
        const plans = await response.json();
        if (request !== currentRequest) return;
        if (!Array.isArray(plans) || plans.length === 0) throw new Error('Invalid catalog');
        const cards = plans.map(plan => createCard(plan, copy));
        grid.replaceChildren(...cards);
        status.textContent = '';
      } catch {
        if (request === currentRequest) status.textContent = copy.unavailable;
      }
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
  else root.MolinexPlans = { create };
})(globalThis);
