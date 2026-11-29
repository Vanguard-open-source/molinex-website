/* HTTP transport for the landing. POST requests are never retried. */
(function (root) {
  const config = typeof module !== 'undefined' && module.exports ? require('./config.js') : root.MolinexPublicConfig;

  function failure(message, code, status, details, cause) {
    return Object.assign(new Error(message, cause ? { cause } : undefined), { code, status, details });
  }

  function inquiryPayload(body) {
    const errors = {};
    const payload = {};
    for (const [field, max] of Object.entries({ fullName: 150, email: 254, companyName: 150, message: 2000 })) {
      const value = typeof body?.[field] === 'string' ? body[field].trim() : '';
      if (!value || value.length > max) errors[field] = 'Required value exceeds its limit or is empty';
      payload[field] = value;
    }
    if (!/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(payload.email)) errors.email = 'Invalid email';
    const phone = body?.phoneNumber;
    payload.phoneNumber = typeof phone === 'string' ? phone.trim() || null : phone ?? null;
    if (payload.phoneNumber !== null && (typeof payload.phoneNumber !== 'string' ||
        payload.phoneNumber.length > 30 || !/^[+0-9() .-]+$/.test(payload.phoneNumber))) {
      errors.phoneNumber = 'Invalid phone number';
    }
    if (Object.keys(errors).length) {
      throw failure('Check the inquiry fields', 'VALIDATION_ERROR', 400, { errors });
    }
    return payload;
  }

  function create({ apiBaseUrl, fetchImpl = root.fetch, timeoutMs = 10000 } = {}) {
    const base = config.normalizeUrl(apiBaseUrl, !root.location || ['localhost', '127.0.0.1', '[::1]'].includes(root.location.hostname));
    if (!base || typeof fetchImpl !== 'function') {
      throw failure('Contact is temporarily unavailable', 'CONTACT_UNAVAILABLE');
    }
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new TypeError('Timeout must be positive');

    async function request(path, language, body) {
      const controller = new AbortController();
      let timer;
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(failure('The server did not confirm receipt before the timeout', 'TIMEOUT'));
          controller.abort();
        }, timeoutMs);
      });
      async function send() {
        let response;
        try {
          response = await fetchImpl(config.endpoint(base, path), {
            method: body ? 'POST' : 'GET',
            headers: { Accept: 'application/json', 'Accept-Language': language === 'es' ? 'es' : 'en',
              ...(body ? { 'Content-Type': 'application/json' } : {}) },
            ...(body ? { body: JSON.stringify(body) } : {}),
            signal: controller.signal,
            credentials: 'omit'
          });
        } catch (cause) {
          throw failure('Could not reach the server', 'NETWORK_ERROR', undefined, undefined, cause);
        }
        let value;
        try { value = await response.json(); }
        catch (cause) {
          throw failure('The server returned an unreadable response', response.ok ? 'INVALID_RESPONSE' : 'HTTP_ERROR',
            response.status, undefined, cause);
        }
        if (!response.ok) {
          const message = typeof value?.detail === 'string' ? value.detail :
            typeof value?.title === 'string' ? value.title : 'The server rejected the request';
          throw failure(message, 'HTTP_ERROR', response.status, value);
        }
        if (body && (response.status !== 201 || !Number.isSafeInteger(value?.id) || value.id <= 0)) {
          throw failure('The server did not confirm creation', 'UNCONFIRMED', response.status, value);
        }
        return value;
      }
      try { return await Promise.race([send(), timeout]); }
      finally { clearTimeout(timer); }
    }

    return Object.freeze({
      async plans(language) {
        const value = await request('/plans', language);
        if (!Array.isArray(value)) throw failure('Invalid catalog', 'INVALID_RESPONSE');
        return value;
      },
      submitInquiry(body, language) {
        return request('/commercial-inquiries', language, inquiryPayload(body));
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
  else root.MolinexLandingApi = { create };
})(globalThis);
