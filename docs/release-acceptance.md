# Landing release acceptance evidence

Verified on 2026-11-29 (America/Lima) from `feature/landing-release-readiness`, based on the
integrated `develop` branch. This record describes checks that were actually executed; it does not
authorize a release or deployment.

## Automated verification

| Check | Result |
| --- | --- |
| `npm ci` | Passed: 2 development packages installed, 0 audit vulnerabilities. |
| `npm run check:syntax` | Passed for every production JavaScript module and the local preview server. |
| `npm test` | Passed: 46 tests, 0 failed, 0 skipped. |
| `npm run test:browser` | Passed: 5 browser scenarios, 0 failed. |

The browser suite covered:

- 360, 768 and 1440 pixel viewports in English and Spanish.
- No horizontal overflow, intact form controls and 16:9 media frames.
- Keyboard navigation, focus transfer, the mobile menu and reduced motion.
- Empty video configuration with inert posters and no false player.
- Approved test video IDs loading through `youtube-nocookie.com` only after keyboard action.
- Honest contact states while transport is unavailable or pending.

Generated screenshots for product, team and contact sections were reviewed at desktop and mobile
sizes in both languages. They are local evidence and are intentionally ignored by Git.

## Local HTTP preview

The Node preview server was started with `MOLINEX_LANDING_PORT=5502` because port 5500 was occupied
in the verification environment.

| Request | Result |
| --- | --- |
| `/` | `200`, `text/html; charset=utf-8` |
| `/i18n/en.json` | `200` |
| `/app-links.js` | `200` |
| `/missing-file` | `404` |

The generic `PORT=8080` value present on the workstation did not override the landing port.

## Public integration checks

Read-only checks against the existing public services returned:

| Resource | Result |
| --- | --- |
| Published landing at `https://vanguard-open-source.github.io/molinex-website/` | `200` |
| Angular `/commercial/plans` route | `200` |
| Angular `/commercial/purchase?plan=BASIC` route | `200` |
| Angular `/iam/sign-in` route | `200` |
| Java API `GET /api/v1/plans` | `200` |

CORS preflight checks were executed for both `http://127.0.0.1:5502` and
`https://vanguard-open-source.github.io`:

- `GET /api/v1/plans`: `200`, with the origin allowed.
- `POST /api/v1/commercial-inquiries` with `Content-Type`: `200`.
- The response allowed `GET, POST, PUT, DELETE, OPTIONS` and the `content-type` header.

No real inquiry was submitted, so this verification did not create demonstration or production
data. The adapter tests cover confirmed `201`, validation `400`, timeout, malformed response and
network failure behavior.

## Pending before release

- The team's definitive product and team YouTube URLs are still unavailable. Both blocks correctly
  remain posters without fake playback controls.
- The new `develop` candidate has not been merged to `main`, tagged or deployed.
- Deployment must provide the verified public API and application base URLs through
  `MOLINEX_CONFIG`; no localhost URL or secret may be published.
- The team must review the complete page and explicitly authorize the release flow.

Current outcome: the landing candidate is reproducible and ready for team review, but it is not yet
a released or deployed version.
