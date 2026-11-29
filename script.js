const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-menu');
const applicationEntry = MolinexAppLinks.init({
  document,
  appBaseUrl: window.MOLINEX_CONFIG.appBaseUrl
});
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menu.classList.toggle('open', !expanded);
});

menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    menu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.focus();
  }
});

let T = {
  en: {
    page: {"home.explore": "Explore Molinex", "home.product": "Product", "home.product-description": "Discover what Molinex can do for your mill.", "home.team": "Vanguard team", "home.team-description": "Meet the five people behind Molinex.", "home.plans": "Subscription plans", "home.plans-description": "Compare the options for your operation."},
    product: ["About the product", "Get to know Molinex", "Molinex helps rice mills bring production, quality and maintenance records together. Compare yield and quality across lots, follow equipment service history and choose a subscription plan for your mill."],
    nav:['Solution','Features','Plans'], hero:['Operational intelligence for rice mills','Turn mill data into better decisions.','Molinex connects production, quality, raw materials and maintenance data so your team can reduce losses, detect anomalies and improve performance.','Open Molinex App','Discover Molinex →'],
    trust:['✓ Data in one place','✓ Built for rice mills','✓ Web-based SaaS'], challenge:['The challenge','Good decisions need connected information.','Scattered data','Unexpected downtime','Hidden losses'], feature: ["Rice mill operations", "Production, quality and maintenance in one place.", "Review the records your mill already keeps and see where your team needs to follow up.", "Production records", "Review production records and compare output across lots.", "Quality and yield", "Review milling yield, losses and broken rice to understand differences between lots.", "Equipment maintenance", "Record preventive and corrective work and consult each machine’s service history.", "Lot traceability", "Follow raw materials and production lots from intake through processing."], audience: ["For the people who run the mill", "What each role can do in Molinex.", "Administrators", "Compare results across the mill.", "Review production, yield and quality records together to decide which deviations need attention.", "Production operators", "Keep each lot’s record up to date.", "Enter production figures and record issues the team needs to review.", "Maintenance technicians", "Review past work before the next service.", "Check equipment history and record preventive maintenance and repairs."], benefits: ["From records to decisions", "Use mill records to decide what to review first.", "Compare production, quality and maintenance records to guide the team’s next steps.", "Yield and losses", "Investigate changes between lots.", "Compare milling yield, losses and broken rice to identify lots that need review.", "Maintenance planning", "Use service history to plan inspections.", "Review past repairs and preventive work when deciding what to inspect next.", "Shared records", "Coordinate follow-up across roles.", "Administrators, operators and technicians can refer to the same records when discussing an issue."], process:['How it works','A simple path from records to recommendations.'], plans:['Plans that grow with your mill','Start with what you need today.'], contact:['Ready to improve your operation?','Let’s find the right starting point for your mill.','Request information']
  },
  es: {
    page: {"home.explore": "Explora Molinex", "home.product": "Producto", "home.product-description": "Descubre qué puede hacer Molinex por tu molino.", "home.team": "Equipo Vanguard", "home.team-description": "Conoce a las cinco personas detrás de Molinex.", "home.plans": "Planes de suscripción", "home.plans-description": "Compara las opciones para tu operación."},
    product: ["Sobre el producto", "Conoce Molinex", "Molinex ayuda a los molinos de arroz a reunir sus registros de producción, calidad y mantenimiento. Compara el rendimiento y la calidad por lote, consulta el historial de los equipos y elige un plan de suscripción para tu molino."],
    nav:['Solución','Funciones','Planes'], hero:['Inteligencia operativa para molinos de arroz','Convierte los datos de tu molino en mejores decisiones.','Molinex conecta los datos de producción, calidad, materia prima y mantenimiento para reducir pérdidas, detectar anomalías y mejorar el rendimiento.','Abrir aplicación Molinex','Conoce Molinex →'],
    trust:['✓ Datos en un solo lugar','✓ Diseñado para molinos de arroz','✓ SaaS basado en la web'], challenge:['El desafío','Las buenas decisiones necesitan información conectada.','Datos dispersos','Paradas inesperadas','Pérdidas ocultas'], feature: ["Operación del molino de arroz", "Producción, calidad y mantenimiento en un solo lugar.", "Consulta los registros que tu molino ya lleva y revisa qué necesita seguimiento.", "Registros de producción", "Consulta los registros de producción y compara el volumen producido por lote.", "Calidad y rendimiento", "Revisa el rendimiento de molienda, la merma y el arroz quebrado para entender las diferencias entre lotes.", "Mantenimiento de equipos", "Registra trabajos preventivos y correctivos y consulta el historial de cada máquina.", "Trazabilidad de lotes", "Sigue la materia prima y los lotes de producción desde la recepción hasta el procesamiento."], audience: ["Para quienes trabajan en el molino", "Qué puede hacer cada rol en Molinex.", "Administradores", "Compara los resultados del molino.", "Revisa juntos los registros de producción, rendimiento y calidad para decidir qué desviaciones requieren atención.", "Operadores de producción", "Mantén al día el registro de cada lote.", "Ingresa los datos de producción y registra las incidencias que el equipo debe revisar.", "Técnicos de mantenimiento", "Consulta los trabajos previos antes del próximo servicio.", "Revisa el historial de los equipos y registra el mantenimiento preventivo y las reparaciones."], benefits: ["De los registros a las decisiones", "Usa los registros del molino para decidir qué revisar primero.", "Compara los registros de producción, calidad y mantenimiento para orientar los próximos pasos del equipo.", "Rendimiento y merma", "Investiga cambios entre lotes.", "Compara el rendimiento de molienda, la merma y el arroz quebrado para identificar qué lotes requieren revisión.", "Planificación del mantenimiento", "Usa el historial de servicio para planificar inspecciones.", "Consulta reparaciones y trabajos preventivos anteriores para decidir qué inspeccionar después.", "Registros compartidos", "Coordina el seguimiento entre roles.", "Administradores, operadores y técnicos pueden consultar los mismos registros al revisar una incidencia."], process:['Cómo funciona','Un camino simple de los registros a las recomendaciones.'], plans:['Planes que crecen con tu molino','Comienza con lo que necesitas hoy.'], contact:['¿Listo para mejorar tu operación?','Encontremos el punto de partida ideal para tu molino.','Solicitar información']
  }
};

const text = (selector, value) => document.querySelectorAll(selector).forEach((node, i) => node.textContent = Array.isArray(value) ? value[i] ?? node.textContent : value);
const pageText = copy => document.querySelectorAll('[data-i18n]').forEach(node => {
  const value = copy?.[node.dataset.i18n];
  if (typeof value === 'string') node.textContent = value;
});
function setLanguage(lang) {
  const t = T[lang];
  pageText(t.page);
  text('#about-product .eyebrow, #about-product h2, #about-product .product-copy p:not(.eyebrow)', t.product);
  text('.footer-product-link', t.product[0]);
  text('.account-link', lang === 'es' ? 'Ya tengo una cuenta' : 'I already have an account');
  text('.nav-links > a:not(.button):not(.team-nav-link):not(.product-nav-link)', t.nav); text('.nav-links .button:not(.app-link)', t.contact[2]); text('.app-link', lang === 'es' ? 'Abrir aplicación Molinex' : 'Open Molinex App'); text('.hero .eyebrow, .hero h1, .hero-text, .hero-actions .button-accent, .hero-actions .button-secondary', t.hero);
  text('.trust-row span', t.trust); text('#solution .eyebrow, #solution h2, .challenge-grid h3', t.challenge);
  text('#features .eyebrow, #features h2, #features p:not(.eyebrow), #features h3', t.feature); text('#audiences .eyebrow, #audiences h2, #audiences p:not(.eyebrow), #audiences h3, #audiences .audience-tag', t.audience);
  text('#benefits .eyebrow, #benefits h2, #benefits p:not(.eyebrow), #benefits h3, #benefits .benefit-value', t.benefits); text('#how-it-works .eyebrow, #how-it-works h2', t.process); text('#plans .eyebrow, #plans h2', t.plans);
  text('#contact .eyebrow, #contact h2, .contact-form button', t.contact);
  const es = lang === 'es';
  document.querySelector('.skip-link').textContent = es ? 'Saltar al contenido' : 'Skip to content';
  document.querySelector('.nav').setAttribute('aria-label', es ? 'Navegación principal' : 'Main navigation');
  document.querySelector('.menu-toggle .sr-only').textContent = es ? 'Abrir o cerrar navegación' : 'Toggle navigation';
  document.querySelector('.language-switcher').setAttribute('aria-label', es ? 'Selector de idioma' : 'Language selector');
  loadPlanCatalog(lang);
  setProductVideoLanguage(lang);
  text('.feature-card a', es ? 'Abrir aplicación Molinex →' : 'Open Molinex App →');
  contactExperience.setLanguage(lang);
  setTeamLanguage(lang);
  document.documentElement.lang = lang; document.title = es ? 'Molinex | Inteligencia para mejores molinos de arroz' : 'Molinex | Intelligence for better rice milling';
  document.querySelector('meta[name="description"]').content = es
    ? 'Molinex brinda a los molinos de arroz un solo lugar para revisar registros de producción, calidad, trazabilidad y mantenimiento.'
    : 'Molinex gives rice mills one place to review production, quality, traceability and maintenance records.';
  document.querySelectorAll('.language-button').forEach(b => { const active = b.dataset.language === lang; b.classList.toggle('active', active); b.setAttribute('aria-pressed', active); });
  localStorage.setItem('molinex-language', lang);
}
document.querySelectorAll('.language-button').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.language)));
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); }));
const contactExperience = MolinexContact.init({
  form: document.querySelector('#contact-form'),
  status: document.querySelector('#form-status'),
  getCopy: language => T[language].contactExperience,
  submitInquiry: (body, language) => {
    if (!window.MolinexLandingApi?.create) {
      throw Object.assign(new Error('Shared inquiry adapter is not installed'), { code: 'CONTACT_UNAVAILABLE' });
    }
    const api = window.MolinexLandingApi.create({
      apiBaseUrl: window.MOLINEX_CONFIG.apiBaseUrl
    });
    return api.submitInquiry(body, language);
  }
});
const loadPlanCatalog = MolinexPlans.create({
  document,
  apiBaseUrl: window.MOLINEX_CONFIG.apiBaseUrl,
  purchaseUrl: applicationEntry.purchaseUrl
});

const setProductVideoLanguage = MolinexProductVideo.init({
  section: document.querySelector('#about-product'),
  videoId: window.MOLINEX_MEDIA_CONFIG?.productVideoId,
  title: window.MOLINEX_MEDIA_CONFIG?.productTitle,
  poster: window.MOLINEX_MEDIA_CONFIG?.productPoster
});

const setTeamLanguage = MolinexTeam.init({
  section: document.querySelector('#about-team'),
  videoId: window.MOLINEX_MEDIA_CONFIG?.teamVideoId,
  title: window.MOLINEX_MEDIA_CONFIG?.teamTitle,
  poster: window.MOLINEX_MEDIA_CONFIG?.teamPoster,
  getCopy: language => T[language].team
});

async function loadTranslations() {
  const [en, es] = await Promise.all([
    fetch('i18n/en.json').then(response => response.json()),
    fetch('i18n/es.json').then(response => response.json())
  ]);
  T = {
    en: { ...T.en, ...en },
    es: { ...T.es, ...es }
  };
  setLanguage(localStorage.getItem('molinex-language') === 'es' ? 'es' : 'en');
}

loadTranslations().catch(() => setLanguage(localStorage.getItem('molinex-language') === 'es' ? 'es' : 'en'));
