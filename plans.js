(function (root) {
  // Informational content, aligned with the Open Source plan catalog.
  // Prices and contracting are confirmed only in the Molinex application.
  const catalog = {
    en: {
      action: 'View plans in the application',
      note: 'Compare the included features here. Check current prices and subscribe in the Molinex application.',
      plans: [
        { code: 'BASIC', name: 'Basic', description: 'Essential tools for mills starting to organize their operations.', features: ['Operational dashboard', 'Production records', 'Basic quality indicators'] },
        { code: 'PROFESSIONAL', name: 'Professional', description: 'More visibility and control for growing teams.', features: ['Everything in Basic', 'Lot traceability', 'Maintenance management', 'Alerts and recommendations'] },
        { code: 'ENTERPRISE', name: 'Enterprise', description: 'A broader view for complex operations and multiple teams.', features: ['Everything in Professional', 'Advanced reports', 'Operational trends', 'Scalable support'] }
      ]
    },
    es: {
      action: 'Ver planes en la aplicación',
      note: 'Compara aquí las prestaciones incluidas. Consulta los precios vigentes y contrata en la aplicación Molinex.',
      plans: [
        { code: 'BASIC', name: 'Básico', description: 'Herramientas esenciales para molinos que empiezan a organizar su operación.', features: ['Panel operativo', 'Registros de producción', 'Indicadores básicos de calidad'] },
        { code: 'PROFESSIONAL', name: 'Profesional', description: 'Mayor visibilidad y control para equipos en crecimiento.', features: ['Todo lo incluido en Básico', 'Trazabilidad de lotes', 'Gestión de mantenimiento', 'Alertas y recomendaciones'] },
        { code: 'ENTERPRISE', name: 'Empresarial', description: 'Una visión más amplia para operaciones complejas y varios equipos.', features: ['Todo lo incluido en Profesional', 'Reportes avanzados', 'Tendencias operativas', 'Soporte escalable'] }
      ]
    }
  };

  function create({ document, plansUrl }) {
    const grid = document.querySelector('#plans-catalog');
    const note = document.querySelector('#plans-status');
    function element(tag, className, text) {
      const node = document.createElement(tag);
      node.className = className;
      node.textContent = text;
      return node;
    }
    return function render(language) {
      const copy = catalog[language === 'es' ? 'es' : 'en'];
      const cards = copy.plans.map(plan => {
        const card = element('article', 'plan-card', '');
        card.dataset.planCode = plan.code;
        card.classList.toggle('popular', plan.code === 'PROFESSIONAL');
        const features = document.createElement('ul');
        features.append(...plan.features.map(label => element('li', '', label)));
        card.append(element('h3', 'plan-name', plan.name), element('p', 'plan-description', plan.description), features);
        // The application route is validated by MolinexAppLinks at startup.
        if (plansUrl) {
          const action = element('a', 'button button-outline', copy.action);
          action.href = plansUrl;
          action.target = '_blank';
          action.rel = 'noopener noreferrer';
          card.append(action);
        }
        return card;
      });
      grid.replaceChildren(...cards);
      note.textContent = copy.note;
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
  else root.MolinexPlans = { create };
})(globalThis);
