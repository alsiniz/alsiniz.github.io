# alsiniz.github.io

My little corner of the internet. Code, photography, film, and an unreasonable amount of Gruvbox. Powered by ASCII wizardry, retro aesthetics, and a stubborn refusal to use gradients.

## Development
Node 24. Run npm install (npm ci once the initial lockfile has been committed), npm run dev, npm run build and npm test. Hack 3.3.0 WOFF2 files are copied into the public directory by the build from the pinned upstream npm package; no browser CDN calls. Do not edit generated fonts.

GitHub Pages source must be set to GitHub Actions. Feature branches and PRs validate; successful main builds publish directly to alsiniz.com for owner feedback during development. Noindex and a development revision footer are temporary. See DESIGN.md, ROADMAP.md and ASSETS.md. No production release yet.
