# Molinex Open Source Landing

Public marketing page for Molinex. It presents the product, team, current plans and contact
channel, then sends visitors to the separate Molinex application for purchases, authentication
and mill operations.

The landing does not process payments, activate subscriptions or register accounts and mills.
Those operations remain in the Angular application and Java API.

## Repository workflow

- `develop` is the integration branch.
- Each scoped change starts from an updated `develop` in its own `feature/...` branch.
- Commits use Conventional Commits in English.
- Features are published, verified and merged into `develop` without squash.
- `main`, releases, tags and deployment are updated only after team acceptance.

Do not copy the final ZIP over this repository. Port only the required changes so the history and
the contributions already integrated from other team members remain intact.

## Local integrated preview

Prerequisites:

- Git.
- Node.js 22 or newer for the verification suite.
- The Molinex Java backend only when testing contact inquiries. Informational plans work without it.
- The Angular web application when checking the visitor handoff.

Expected local services:

| Service | Address |
| --- | --- |
| Landing | `http://127.0.0.1:5500` |
| Java API | `http://127.0.0.1:8080/api/v1` |
| Angular application | `http://127.0.0.1:4200` |

Start the backend with its local `dev` profile and database configuration, then start the Angular
application on port 4200. From this repository, serve the landing:

```powershell
npm run preview
```

Open `http://127.0.0.1:5500`. When the landing runs on a loopback host, `config.js` automatically
uses the local API and application addresses shown above.

If port 5500 is unavailable, set `MOLINEX_LANDING_PORT` before starting the preview. The server
does not consume the generic `PORT` variable used by the backend or Angular tooling.

## Informational plans

`plans.js` contains the public Basic, Professional and Enterprise descriptions and benefits in
English and Spanish. They render locally without API requests. Keep these benefits aligned with
the application's catalog when plans change. The landing does not publish a checkout price:
visitors consult current prices and subscribe in the application's `/commercial/plans` page.
There are no sign-in or account forms in the landing's plans section.

## Contact API contract

Only contact submission depends on the backend: `POST /commercial-inquiries` sends the validated
contact resource and accepts only a confirmed `201` response containing a positive identifier.
The API must allow the exact landing origin through CORS. A failed or unconfirmed inquiry must
preserve the visitor's form values.

The public default points to the deployed Molinex API. A different public environment can override
`MOLINEX_CONFIG` before `config.js` loads, following `config.example.js`. Only verified HTTPS API
and application base URLs belong in that public configuration. Never place Stripe keys, JWT
secrets, database credentials or private recovery tokens in this repository.

## Video configuration

`media-config.js` contains the approved product and team YouTube links. Each player appears
directly in its section. Without an approved source, the section keeps its local poster.

When links are available, provide only an approved 11-character YouTube ID or supported HTTPS
YouTube URL. Playback uses `youtube-nocookie.com`, starts only after visitor action and does not
autoplay.

## Automated verification

Install the exact development dependency versions and run the complete repeatable check:

```powershell
npm ci
npm run verify
```

Available commands:

| Command | Purpose |
| --- | --- |
| `npm run check:syntax` | Parse every production JavaScript module. |
| `npm run test:unit` | Run configuration, API, content, navigation and media unit tests. |
| `npm run test:browser` | Run responsive, keyboard and video checks in Chrome through Playwright. |
| `npm test` | Discover and run every `*.test.cjs` test. |
| `npm run verify` | Run syntax checks followed by the complete suite. |

Browser tests use the installed Chrome channel by default. In another environment, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an approved Chromium executable before running them.
All browser network traffic is intercepted: tests do not submit real inquiries or contact YouTube.

## Manual smoke check

Before proposing a release:

1. Walk through the complete page in English and Spanish.
2. Stop or block the API and confirm all three informational plans still display in both languages.
3. Confirm visitor and plan links open `/commercial/plans` in the separate application.
4. Submit one valid inquiry and verify the API returns `201`; also verify failed submissions retain
   the entered values.
5. Check the page at 360, 768 and 1440 pixels without horizontal scrolling.
6. Confirm both approved video players display without autoplay.

Release creation, `main` updates and deployment remain separate team-approved steps.

The latest executed checks and remaining release conditions are recorded in
[`docs/release-acceptance.md`](docs/release-acceptance.md).

The homepage integration review and instructions for adding the two approved YouTube
links are in [`docs/homepage-integration.md`](docs/homepage-integration.md).
