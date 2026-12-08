# Media and content

Upload approved, public-safe assets to assets/photography/<collection>/, assets/film/, assets/software/<project>/, assets/branding/ and assets/personal/. Lowercase hyphenated filenames. SVG masters for logos; preserve original photographic colors. Do not upload RAW/TIFF masters, videos, private documents, GPS EXIF or confidential files. Everything in this public repository is accessible even if unpublished on the website.

Photography: produce responsive WebP derivatives (initial long-edge targets 480, 1440, 2560 px; do not upscale), honor EXIF orientation, convert to sRGB, strip private metadata, preserve intentional aspect ratios, record alt text and dimensions. Keep original masters outside Git. Use curated collections. AVIF optional. Design media URLs so external storage can be adopted later without changing layouts.

Film: store approved posters/stills and provider video IDs or URLs, not video files. Load external player only after visitor activation. Support YouTube and Vimeo.
Software: approved SVG logos, screenshots, lightweight demos, verified external links. Do not upload private project source.
Fonts: self-host official Hack WOFF2 under public/fonts/ with upstream licensing notices.
Creative assets remain all rights reserved unless the owner specifies otherwise. No blanket repository license.

## Project logos
Project SVGs stored in `public/images/projects/` for local delivery. All three visible website icons use matching 64-unit rounded backplates with a 1px #ebdbb2 non-scaling outline. Chromapact retains its original supplied preview separately. No remote image requests. Chromapact's branding asset only is included, not private application source. The full-size mauve Input Etch logo is used rather than its taskbar micro-icon.
- lysnav.svg: `alsiniz/lysnav-plasma` / `assets/lysnav-logo.svg` (source blob `4de6683ebcc18769ac9709039adb9cc6e2758afe`), with the website-specific outline.
- inputetch.svg: `alsiniz/Input-Etch` / `assets/input-etch-logo.svg` (source blob `4fd0f4a1023a22c3e5e49a775fb9132469d08f16`), with the website-specific outline.
- chromapact-original-image.svg: byte-identical `previews/rounded.svg` from the owner-supplied Chromapact-Original-Image-Distribution.zip. Canonical master stored at `assets/software/chromapact/chromapact-master.svg` (byte-identical to both the ZIP and standalone upload). Sharing image `chromapact-original-image-256.png` is the exact supplied `exports/square/icon-256.png`. The rounded mask uses the approved 72-unit viewport; do not redraw, recolour, crop or modify the supplied file. SHA-256 checks in scripts/verify.mjs pin the three approved files. The owner-approved website-only derivative `chromapact-website.svg` uses exactly the Lysnav backplate (1-unit inset, 62-unit square, radius 15, cream outline) and the unmodified original pixel group in a nested 72-unit viewport; its visible artwork remains the same size and position. All website placements use the shared Chromapact branding data. No private app source or Android resources imported.

## Arabic glyph study
The nine isolated geometric Arabic letter outlines in `src/scripts/arabic-glyphs.ts` are derived from Noto Kufi Arabic Bold v2.102 (Copyright 2019 Google LLC, SIL Open Font License 1.1), normalised on a shared 100-unit canvas and sorted by filled area. They are graphical artwork, not a redistributed font file. Source: https://github.com/notofonts/arabic .

## Photography publishing pipeline
`node scripts/photography.mjs` runs before Astro dev/build. A `collection.md` is required to publish a folder (the inbox is never published). Its cover, category, description, metadata and numbered image table drive the archive. Every supported image in a published folder must appear exactly once with alt text. Generated WebP variants have 480/1440/2560px long-edge targets, no upscaling, EXIF orientation applied, sRGB colour space, and no EXIF/IPTC/XMP. Generated files and manifest are ignored in Git; source image bytes are unchanged. Source photographs use simple numbered filenames within each collection (01.jpg, 02.jpg, etc.); collection.md records the cover and display order. Use content-hashed image names; all media is local and generated at build time.

Photography copying deterrents remove direct media links from the rendered interface, disable image dragging and restrict image context menus in the viewer. They are not access controls. Source files and Git history in this public repository, and deployed image URLs, remain publicly accessible. Keep masters off Git; no claims of download prevention.

Photography derivatives are cached under `.cache/photography/`, keyed by source SHA-256, target size, encoder settings and Sharp/libvips versions. Build output is regenerated from the current manifest (no stale published images); matching derivatives are copied, not re-encoded. CI restores this cache across builds, prunes obsolete entries and tests warm-cache reuse.

Software README media: only raster screenshots referenced in the three explicitly allowlisted public README files are downloaded at their pinned source commit; build generates bounded WebP derivatives under public/media/software/ with content-hashed filenames. GIFs and external media are links, not auto-loaded. The generated files are not committed; no private repository or tokens used. No change to Chromapact assets or policy.
