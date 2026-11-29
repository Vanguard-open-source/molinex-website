/* Small HTTP adapter shared by the landing and its network contract tests. */
(function(root) {
  function create({apiBaseUrl, fetchImpl = globalThis.fetch}) {
    const base = apiBaseUrl.replace(/\/$/, '');
    async function request(path, language, body) {
      const response = await fetchImpl(base + path, {
        method: body ? 'POST' : 'GET',
        headers: {Accept:'application/json', 'Accept-Language':language, ...(body ? {'Content-Type':'application/json'} : {})},
        ...(body ? {body:JSON.stringify(body)} : {}),
        signal: AbortSignal.timeout(10000), credentials:'omit'
      });
      if (!response.ok) throw new Error('API request not confirmed');
      const value = await response.json();
      if (body && (response.status !== 201 || value.id == null)) throw new Error('Submission not confirmed');
      return value;
    }
    return Object.freeze({
      async plans(language) { const value = await request('/plans',language); if (!Array.isArray(value)) throw new Error('Invalid catalog'); return value; },
      submitInquiry(body,language) { return request('/commercial-inquiries',language,body); }
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {create};
  else root.MolinexLandingApi = {create};
})(globalThis);
