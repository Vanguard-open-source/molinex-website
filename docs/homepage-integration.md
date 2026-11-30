# Homepage integration and video configuration

Reviewed on 2026-11-29 (America/Lima), in `feature/landing-homepage-coherence`,
starting from the team's integrated `develop` at `e7ca8e2`.

## Visible changes

- The header includes a Product anchor alongside the existing Team and Plans links.
- The secondary hero action opens the existing About-the-Product section.
- Immediately after the hero, the Explore Molinex navigation presents three cards:
  Product, Vanguard team and Subscription plans. All point to sections on this homepage.
- These labels and descriptions follow the existing EN/ES language selector. Their
  translation does not change the labels of Solution, Features, Plans or Team.
- The existing product/team sections, five members, contact experience, API adapters
  and purchase links remain the work already integrated by the team.
- The hero dashboard remains explicitly illustrative; it is not a screenshot or proof
  of measured results.

## Add the approved YouTube links later

Edit only the relevant values in `media-config.js` when approved sources are available:

| Video | Source field | Optional localized title | Optional local poster |
| --- | --- | --- | --- |
| About-the-Product | `productVideoId` | `productTitle` | `productPoster` |
| About-the-Team | `teamVideoId` | `teamTitle` | `teamPoster` |

Each source accepts an 11-character YouTube ID or a supported HTTPS YouTube URL
(`youtu.be`, a YouTube watch URL, embed or shorts URL). The shared player validates
the source. Titles accept a string or an object with `en` and `es`. Posters accept
local `assets/` paths; keep them null to retain the section's existing poster.

Until the links are available, leave **both source fields null**. Do not paste a
different course video, insert a placeholder URL, expose a fake play button or
manually add an empty iframe. The existing poster and description remain visible.

After setting each source:

1. Serve the landing over HTTP and reload it in EN and ES.
2. Confirm the correct video and external YouTube link appear in the correct section.
3. Use Tab and Enter/Space to activate the native button. The iframe should load
   through `youtube-nocookie.com` only after this action, without autoplay.
4. Check the localized player title, captions available on YouTube, fullscreen,
   keyboard focus and the 16:9 frame on desktop and mobile.
5. Verify the actual duration and content before recording evidence. The product
   video must explain the product and business model and include the approved real
   validation testimonial; the team video must present the five members accurately.

The new links should be introduced in a separate scoped feature with its own
verification. No definitive YouTube URL was supplied or inserted in this feature.

## Verification executed

- `npm ci`: completed using the repository lockfile.
- `npm run verify`: JavaScript syntax checks passed; **46 tests passed**, none failed
  or skipped. Existing browser checks cover 360, 768 and 1440 px in EN and ES,
  keyboard interaction, media behavior and reduced motion.
- The responsive browser test now also checks the new Product label, the hero
  destination and all three overview destinations/translated plan labels. No
  horizontal overflow or page errors were reported by those checks.
- Local preview at `http://127.0.0.1:5510` was inspected visually. Clicking the new
  Product card reached `#about-product` and moved focus to that section. Both media
  sources remain null and do not display a fake player.
- The live local preview displayed the catalog-unavailable state. This review does
  **not** establish live API connectivity, successful inquiries, payment execution
  or readiness to deploy; browser tests intercept network requests.

This review supplements `release-acceptance.md`; it does not replace its pending
release conditions or authorize a release, a merge to `main` or deployment.

## Suggested commit boundaries

1. `feat(landing): surface product team and plan sections on home`
   - `index.html`, `enhancements.css`, `script.js`, `i18n/en.json`, `i18n/es.json`
     and the related `responsive.browser.test.cjs` assertions.
2. `docs(landing): record integrated homepage review and video configuration`
   - This document and the README link to it.

Keep the feature based on `develop`. Review the two commits, publish and finish
without squash through the team's Git Flow workflow. The homepage changes become
public only after the separately accepted release and deployment.
