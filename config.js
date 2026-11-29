/* Public endpoints only. Configure MOLINEX_CONFIG before loading this script. */
(function (root) {
  const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

  function normalizeUrl(value, allowLocal) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value);
      const localHttp = allowLocal && loopbackHosts.has(url.hostname) && url.protocol === 'http:';
      if (url.protocol !== 'https:' && !localHttp) return null;
      if (!allowLocal && loopbackHosts.has(url.hostname)) return null;
      if (url.username || url.password || url.search || url.hash) return null;
      url.pathname = url.pathname.replace(/\/+$/, '');
      return url.href.replace(/\/$/, '');
    } catch {
      return null;
    }
  }

  function resolve(settings = {}, location = {}) {
    const local = loopbackHosts.has(location.hostname);
    let sameOriginApi = null;
    try { sameOriginApi = new URL('/api/v1', location.origin).href; } catch {}
    const defaults = {
      apiBaseUrl: local ? 'http://127.0.0.1:8080/api/v1' : sameOriginApi,
      appBaseUrl: local ? 'http://127.0.0.1:4200' : 'https://lemon-meadow-06ea8a41e.1.azurestaticapps.net'
    };
    const errors = [];
    const result = {};
    for (const key of ['apiBaseUrl', 'appBaseUrl']) {
      const value = Object.hasOwn(settings, key) ? settings[key] : defaults[key];
      result[key] = normalizeUrl(value, local);
      if (!result[key]) errors.push(key);
    }
    return Object.freeze({ ...result, mode: local ? 'local' : 'public', errors: Object.freeze(errors) });
  }

  function endpoint(base, path) {
    if (typeof base !== 'string' || !base || !/^\/?[a-z0-9-]+$/i.test(path)) {
      throw Object.assign(new Error('Public API configuration is unavailable'), { code: 'CONTACT_UNAVAILABLE' });
    }
    return base.replace(/\/+$/, '') + '/' + path.replace(/^\//, '');
  }

  const api = Object.freeze({ resolve, normalizeUrl, endpoint });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.MolinexPublicConfig = api;
    root.MOLINEX_CONFIG = resolve(root.MOLINEX_CONFIG, root.location);
  }
})(globalThis);