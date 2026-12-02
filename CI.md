# CI/CD quality gates

Every pull request into main and every push to main: reproducible npm ci; static build and existing assertions; Astro type check; cold/warm photo-cache tests; production dependency audit (high/critical gate, dev audit report); compiled-site browser tests across Chromium, Firefox, WebKit and Pixel 7 emulation; automated axe WCAG A/AA checks; Lighthouse CI mobile-oriented performance/accessibility and transfer budgets. Deploy only when build, browser and performance jobs succeed. Verify published revision and core routes after deployment. Post-deploy failures flag the workflow but do not roll back automatically.

Image cache keys ignore copy edits and include source bytes, output settings and encoder versions. First build/cache miss encodes; later builds copy cached derivatives. Source photos remain untouched.

Browser performance smoke gate: p95 JS canvas submission under 35 ms on the hosted runner, post-GC JS heap growth below 8 MiB in a short switching test, no offscreen frames. These are coarse regression guards, not GPU memory/leak proofs or real-device battery benchmarks. Lighthouse thresholds: performance >= 0.80, accessibility >= 0.90, total transfer <= 2.5 MB, script transfer <= 100 KB. Reports use GitHub Actions artifact access (this repository is public); no external report upload. Screenshot stability checks verify paused rendering, with screenshot artifacts for review; cross-run baselines require approval and are not yet a gate.

Browser job uses the official Playwright Noble container pinned to the exact installed Playwright version (update both together), verifies all three engines can launch, and avoids repeated apt dependency installs. Container pulls still have a cold-start cost. The first browser run exposed focus loss on disabled gallery controls and contrast/accessible-name issues; preserve regression checks for both navigation boundaries and the WCAG audit.

The browser launch and test steps explicitly set HOME=/root inside the official root-run Playwright container because Firefox rejects a home directory owned by another user. Other Actions steps retain their normal environment.
