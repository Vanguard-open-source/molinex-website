(function (root) {
  const messages = {
    en: {
      locale: 'en-US',
      periods: { MONTHLY: 'per month', YEARLY: 'per year' },
      loading: 'Loading current plans…',
      unavailable: 'Could not load plans. Try again later or contact us.',
      empty: 'There are no plans available right now.',
      priceUnavailable: 'Price unavailable',
      quotation: 'Request a quote',
      choose: 'Choose plan',
      contact: 'Contact us'
    },
    es: {
      locale: 'es-PE',
      periods: { MONTHLY: 'al mes', YEARLY: 'al año' },
      loading: 'Consultando los planes vigentes…',
      unavailable: 'No se pudieron cargar los planes. Inténtalo más tarde o contáctanos.',
      empty: 'No hay planes disponibles por el momento.',
      priceUnavailable: 'Precio no disponible',
      quotation: 'Solicitar cotización',
      choose: 'Elegir plan',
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

  function create({ document, apiBaseUrl, purchaseUrl, fetchImpl = root.fetch }) {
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
      const formattedPrice = displayPrice(plan.price, copy);
      const price = plan.quotationRequired
        ? (typeof plan.quotationMessage === 'string' && plan.quotationMessage.trim()) || copy.quotation
        : formattedPrice ?? copy.priceUnavailable;
      const card = element('article', 'plan-card', '');
      card.dataset.planCode = plan.code;
      card.classList.toggle('popular', plan.code === 'PROFESSIONAL');
      card.append(
        element('h3', 'plan-name', plan.name),
        element('p', 'plan-description', plan.description),
        element('p', 'plan-price', price)
      );

      const features = Array.isArray(plan.features) ? plan.features : [];
      const included = features.filter(feature =>
        feature?.included === true && typeof feature.label === 'string' && feature.label.trim()
      );
      if (included.length) {
        const list = document.createElement('ul');
        list.append(...included.map(feature => element('li', '', feature.label)));
        card.append(list);
      }

      const destination =
        !plan.quotationRequired && formattedPrice && typeof purchaseUrl === 'function'
          ? purchaseUrl(plan.code)
          : null;
      const action = element(
        'a',
        'button button-outline',
        destination ? copy.choose : plan.quotationRequired ? copy.quotation : copy.contact
      );
      action.href = destination || '#contact';
      if (destination) {
        action.target = '_blank';
        action.rel = 'noopener';
      }
      card.append(action);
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
        if (!Array.isArray(plans)) throw new Error('Invalid catalog');
        if (plans.length === 0) {
          status.textContent = copy.empty;
          return;
        }
        const cards = plans.map(plan => {
          if (typeof plan?.code !== 'string' || !plan.code || typeof plan.name !== 'string' ||
              typeof plan.description !== 'string') {
            throw new Error('Invalid plan');
          }
          return createCard(plan, copy);
        });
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
