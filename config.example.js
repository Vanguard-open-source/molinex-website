/* Optional public overrides: load a configured copy before config.js.
 * With no overrides, local pages use loopback services; public pages use
 * the HTTPS same-origin /api/v1 and the existing public application URL.
 * Fabricio verifies production endpoints and CORS before release.
 * Invalid explicit endpoints are disabled and listed in MOLINEX_CONFIG.errors.
 *
 * Local development only:
 * window.MOLINEX_CONFIG = {
 *   apiBaseUrl: 'http://127.0.0.1:8080/api/v1',
 *   appBaseUrl: 'http://127.0.0.1:4200'
 * };
 */
