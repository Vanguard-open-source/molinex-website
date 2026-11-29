/* Public routes from the landing to the deployed Molinex application. */
(function (root) {
  const config =
    typeof module !== 'undefined' && module.exports
      ? require('./config.js')
      : root.MolinexPublicConfig;

  function create(appBaseUrl) {
    const allowLocal =
      !root.location || ['localhost', '127.0.0.1', '[::1]'].includes(root.location.hostname);
    const base = config.normalizeUrl(appBaseUrl, allowLocal);
    const destination = (path) => (base ? base.replace(/\/+$/, '') + path : null);

    return Object.freeze({
      plansUrl: destination('/commercial/plans'),
      signInUrl: destination('/iam/sign-in'),
      purchaseUrl(planCode) {
        if (typeof planCode !== 'string' || !/^[A-Za-z0-9_-]+$/.test(planCode)) return null;
        return destination('/commercial/purchase?plan=' + encodeURIComponent(planCode));
      },
    });
  }

  function setDestination(link, url) {
    if (!link) return;
    if (url) {
      link.href = url;
      link.removeAttribute('aria-disabled');
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    }
  }

  function init({ document, appBaseUrl } = {}) {
    const routes = create(appBaseUrl);
    document?.querySelectorAll('.app-link').forEach((link) =>
      setDestination(link, routes.plansUrl),
    );
    document?.querySelectorAll('.account-link').forEach((link) =>
      setDestination(link, routes.signInUrl),
    );
    return routes;
  }

  const api = { create, init };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MolinexAppLinks = api;
})(globalThis);
