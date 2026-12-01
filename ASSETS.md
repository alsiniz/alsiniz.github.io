# Media and content

Upload approved, public-safe assets to assets/photography/<collection>/, assets/film/, assets/software/<project>/, assets/branding/ and assets/personal/. Lowercase hyphenated filenames. SVG masters for logos; preserve original photographic colors. Do not upload RAW/TIFF masters, videos, private documents, GPS EXIF or confidential files. Everything in this public repository is accessible even if unpublished on the website.

Photography: produce responsive WebP derivatives (initial long-edge targets 480, 1440, 2560 px; do not upscale), honor EXIF orientation, convert to sRGB, strip private metadata, preserve intentional aspect ratios, record alt text and dimensions. Keep original masters outside Git. Use curated collections. AVIF optional. Design media URLs so external storage can be adopted later without changing layouts.

Film: store approved posters/stills and provider video IDs or URLs, not video files. Load external player only after visitor activation. Support YouTube and Vimeo.
Software: approved SVG logos, screenshots, lightweight demos, verified external links. Do not upload private project source.
Fonts: self-host official Hack WOFF2 under public/fonts/ with upstream licensing notices.
Creative assets remain all rights reserved unless the owner specifies otherwise. No blanket repository license.

## Project logos
Original SVGs copied unchanged into `public/images/projects/` for local delivery. No remote image requests. Chromapact's branding asset only is included, not private application source. The full-size mauve InputEtch logo is used rather than its taskbar micro-icon.
- lysnav.svg: `alsiniz/lysnav-plasma` / `assets/lysnav-logo.svg` (blob `4de6683ebcc18769ac9709039adb9cc6e2758afe`).
- inputetch.svg: `alsiniz/Input-Etch` / `assets/input-etch-logo.svg` (blob `4fd0f4a1023a22c3e5e49a775fb9132469d08f16`).
- chromapact.svg: `alsiniz/chromapact` / `assets/branding/chromapact-icon.svg` (blob `52fcb2ee7fc3e5f2a3cdfa9ea7ff6da0e361016e`).

## Arabic glyph study
The nine isolated geometric Arabic letter outlines in `src/scripts/arabic-glyphs.ts` are derived from Noto Kufi Arabic Regular v2.102 (Copyright 2019 Google LLC, SIL Open Font License 1.1), normalised on a shared 100-unit canvas and sorted by filled area. They are graphical artwork, not a redistributed font file. Source: https://github.com/notofonts/arabic .
