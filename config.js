/* Public endpoints only. Configure overrides before loading this script. */
(function (root) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(root.location?.hostname);
  const defaults = {
    apiBaseUrl: local ? 'http://127.0.0.1:8080/api/v1' : new URL('/api/v1', root.location.origin).href,
    appBaseUrl: local ? 'http://127.0.0.1:4200' : 'https://lemon-meadow-06ea8a41e.1.azurestaticapps.net'
  };
  root.MOLINEX_CONFIG = Object.freeze({ ...defaults, ...root.MOLINEX_CONFIG });
})(globalThis);
