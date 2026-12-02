# Roadmap

- [x] M0: Demoscene Editorial, software-first, combined branding, curated collections, both video providers, strict Gruvbox and Hack.
- [x] M1: Astro foundation, local font delivery, responsive homepage and navigation, adaptive ASCII renderer, route scaffolds and CI. Live preview deployed; lockfile and extended browser QA remain follow-ups.
- [x] M2: Editorial Archive / Exhibition, metadata-driven routes, Sharp responsive WebP pipeline, homepage preview and native dialog viewer. Eight initial collections / 32 photographs; initial build and validation passed. Follow-up: numbered source filenames and viewer-only navigation with casual copying deterrents. Browser QA remains.
- [ ] M3: Film reel and YouTube/Vimeo click-to-load playback.
- [ ] M4: Software showcases, real assets and verified links.
- [ ] M5: Accessibility, low-end hardware and browser QA, SEO, performance.
- [ ] M6: Launch, remove noindex and development indicator, verify HTTPS.

Owner approved direct live previews on alsiniz.com: validate on development branch/PR, then merge passing changes to main and publish via Actions for feedback. Public preview is not private. DNS/CNAME unchanged. Photography assets received; film media and biography details pending. Initial dependencies pinned; commit generated lockfile after first successful install. No measured performance claims yet.

CI quality-gate work: lockfile, type checks, browser engines, accessibility, performance budgets, heap/offscreen smoke checks, image cache, security audit and deployment smoke tests. Validate the gates before marking M5 complete. Cross-run screenshot baseline approval and physical-device GPU/battery profiling remain follow-ups.
