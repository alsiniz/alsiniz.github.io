# Demoscene Editorial

Status: approved direction, composition and copy subject to iteration.

## Identity
- Brand: alsiniz. with full personal name in About.
- Software is section 01 and receives the primary homepage call to action, first navigation position and strongest project visibility. Photography is 02, Film is 03, About is 04.
- Mix demoscene terminal personality with editorial structure and balanced retro-futurist decoration. No mandatory terminal commands, fake boot sequences, CRT flicker or Matrix rain.
- Terminal-inspired panels, path labels, ASCII artwork, concentric geometry, checkerboards and halftones are optional motifs, not mandatory clutter.
- Homepage and software lean technical; photography and film are restrained and media-led.

## Typography
Hack only: self-host official WOFF2 regular, bold, italic and bold italic with upstream license. Monospace fallback only on failure. Natural letter spacing; no aggressive tracking or simulated heavy weights. Wait for font readiness before measuring glyphs. SVG icons or ASCII marks rather than inconsistent emoji.

## Palette
Gruvbox Dark only for UI and procedural graphics. No gradients, including SVG gradients. Preserve original photographs, film stills and project screenshots in their original colors.
- Background: #282828; hard background #1d2021; surface #3c3836; border #504945; additional neutral colors #665c54 #7c6f64 #928374 #a89984 #bdae93 #d5c4a1 #ebdbb2 #fbf1c7.
- Bright accents: #fb4934 #fe8019 #fabd2f #b8bb26 #8ec07c #83a598 #d3869b.
- Muted accents: #cc241d #d65d0e #d79921 #98971a #689d6a #458588 #b16286.
- Software #83a598; Photography #b8bb26; Film #d3869b; About #fe8019.
- Contrast must meet WCAG AA for functional text and controls. Do not rely on color alone.

## Motion
Canvas 2D cached Hack glyph atlas as baseline; WebGL optional, never required. Discrete palette shading. Max 30 FPS, one active animation at a time, viewport-sized fixed grid and adaptive FPS, cap backing resolution, pause when hidden/offscreen, respect reduced motion and persistent visitor toggle. Provide static fallback and usable content without JS. Target renderer under 20 KB compressed and typical modern-device frame work under 3 ms; measure rather than claim. Avoid heavy graphics frameworks.

## Content
Software: product showcases (Lysnav, Input Etch, Chromapact), screenshots, verified platform information, releases and external store/download links. Do not expose private source or imply unreleased products are available.
Photography: curated collections, responsive image variants, native lazy loading, aspect ratios, accessible lightbox, preserve photographic colors.
Film: support YouTube and Vimeo with local poster and click-to-load external player; no video masters hosted here.
About: biography and approved contact links.

## Live design iteration
- Software project listings are unframed editorial blocks, without terminal title bars, card borders or individual dark window surfaces. Reserve a single terminal frame for the entire homepage hero, including text, software CTA and ASCII artwork. No nested window around the artwork.
- Owner prefers Signal and Interference. Retain those studies and the owner-approved Chladni, Moiré and Phase Lattice, default to Interference, and preserve saved selections. Final choice pending review. Retain adaptive rendering and reduced-motion controls.

- Full-bleed ASCII canvas spans the entire terminal content area, behind the real HTML hero copy. Protect each text line using solid #1d2021 inline backing (cloned across wraps), not a separate card, gradient, opacity overlay or dedicated art column. Keep the action button opaque. Retain all approved wave studies, adaptive FPS and bounded viewport-derived spatial detail. Mobile uses the same layered composition.

- Arabic lettering is an optional glyph-set study alongside the current ASCII symbols. Use embedded isolated Noto Kufi Arabic Bold outlines as Canvas Path2D artwork, not Unicode font rendering. Retain Latin as default; unsupported animation environments use the static fallback. No additional font downloads. Revision footer uses equal side tracks with a centred revision (separate centred row on narrow screens), independent of the motion toggle.

- Software listings inherit the global #282828 background; no separate surface, additional padding or overridden text colours. Restore the original editorial grid. Centre each app logo and platform line within its column on both listings; keep titles, descriptions and links left-aligned. All three icons use matching rounded website backplates with 1px #ebdbb2 non-scaling SVG outlines. Input Etch retains its mauve background and is displayed with a space between the words. App repository assets remain unchanged.

- Chromapact uses a website-specific derivative with the same 64-unit canvas, 1-unit inset, 62-unit square, radius 15 and cream outline as the other icons. The Original Image pixel group and its rendered size/position are unchanged; the approved master, rounded preview and sharing PNG remain byte-identical. Keep existing tile dimensions and alignment; product and privacy pages use the same asset. Use the supplied square PNG for social sharing on those two pages.

## Photography: Editorial Archive / Exhibition
Owner approved asymmetrical collection index, permanent collection URLs, full-size opening photographs and ordered exhibition layouts. Use native aspect ratios in the collection index and exhibitions, no filters or colour changes. Preserve owner-authored metadata, image order, alt text and captions; omit unknown dates. Maryam Omaira presents full-length/detail pairs; Ali F. Mostafa ends with the published cover. Single-image collections have a full-width exhibition. The archive's initial editorial order is explicit, not chronological. Native dialog viewer opens from accessible buttons (not direct-image anchors) with keyboard, touch and previous/next controls. Without JavaScript, inline photographs remain visible, but enlargement is unavailable. Photo-only drag/context-menu deterrents are not DRM; collection links and normal browser controls remain intact. Software stays first on the homepage.

- Spatial detail is independent of frame-rate adaptation. Restore the owner-preferred 8 × 13 CSS-pixel target cells with the original 24–110 columns and 12–56 rows (floor-based viewport calculation), capped 2× backing DPR. Adapt FPS only (24/20/16/12/8); sleep between frames, cache glyph atlas and spatial terms, retain crisp static frames under reduced motion. Interference is the default in both the runtime and static fallback; explicit saved selections remain valid. Arabic uses true Bold outlines, not synthetic Unicode font weight. Do not claim device-specific performance until measured.

- Additional ASCII studies approved: Chladni (slowly varying standing-wave nodal field, inspired by plate resonance rather than a physical simulation), Moiré (two slightly mismatched moving gratings), Phase Lattice (three intersecting, slowly rotating plane waves). All use the shared glyph atlas, fixed viewport grid, adaptive frame-rate controller and both glyph sets. Cache separable axis terms to avoid per-cell trigonometry. Vortex was not selected.

- Rename the personal analogue collection to `~/photography/35mm/` at `/photography/35mm/`; retain its old URL as a static redirect. Keep the original two images and archive order, use casual first-person film-study copy and credit Maryam Omaira only for clothing. Feature the first photograph on the homepage independently of the archive order; the homepage link still opens the full photography archive.

- Chromapact product and privacy pages use the shared site shell, restrained path-style headings and existing logo; the approved policy Markdown is rendered as readable static HTML without edits. Product pages are indexable during the development preview and listed in the sitemap; their canonical URLs use the owner-requested www host while the existing apex CNAME is unchanged. Do not imply store availability or add fabricated screenshots or links.

- Keep both footer centre elements (revision and GitHub) on the same horizontal centreline with equal flexible side tracks, copyright and EOF at opposite edges, and the existing responsive revision/motion arrangement. Preserve footer text and link destination.

- Shared ProductPage shell for Lysnav, Input Etch and Chromapact. Lysnav uses a single brand tile and static edition selector with normal navigation links. Public README snapshots render below edition headers using native Gruvbox/Hack styles; omit redundant logos/badges, preserve content and code, rewrite links, localise raster screenshots and make animations opt-in. Chromapact remains curated and never enters README sync.
