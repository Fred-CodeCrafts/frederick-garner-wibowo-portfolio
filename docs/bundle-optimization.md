# Bundle optimization

## Analyze the production bundle

Run `npm run analyze` to build the production bundle and generate an interactive Rollup treemap at `dist/bundle-visualizer.html`. The report includes module composition and gzip/Brotli estimates. Regular `npm run build` does not generate the report.

Open `dist/bundle-visualizer.html` after analysis to inspect the treemap and verify the client bundle no longer includes project/page content JSON.

## Changes

- Removed the eager client-side import of every page and project JSON file. Navigation transition labels now come from each link's `data-page-name`.
- Changed the hero to load only the named Three.js APIs it uses. The hero remains dynamically loaded.
- Moved component and page styles into CSS files alongside their Astro files. `src/styles/global.css` now contains shared tokens, resets, and utilities.
- Moved component and page interactions beside their Astro owners. Shared browser behaviors are split by responsibility under `src/scripts/shared/`; page scripts live under `src/scripts/pages/` because JavaScript files inside `src/pages/` are treated as routes by Astro.
- The layout imports only shared transitions, off-canvas navigation, and magnetic-pointer behavior. Component/page scripts are imported by the Astro files that use them.
- Grouped the lazily loaded Three.js hero and button effects, plus their loaders, under `src/scripts/3d/`. The GLB model remains in `public/models/`.
- Defer the hero model until after the intro, and load work previews and footer interactions only as their sections approach the viewport.
- Below 768px, sample every other hero-model triangle; cap renderer pixel ratios and pause model animation when it is off-screen.
- On coarse-pointer devices, use native scrolling and keep entry/route transitions brief and rectangular while preserving the footer curve.
- Reduced the PNG favicon from 512×512 (420,403 B) to 64×64 (3,534 B).

## Bundle size comparison

Uncompressed build asset sizes from `dist/_astro`:

| Asset | Baseline | After JS optimization | Current |
| --- | ---: | ---: | ---: |
| All JS/CSS asset files | 1,015,543 B | 827,394 B | 855,951 B |
| `three.core` | 387,775 B | 221,817 B | 221,817 B |
| `three.module` | 371,875 B | 359,519 B | 359,519 B |

The stylesheet split can inline component CSS into generated HTML, so the asset-file total does not include every CSS byte delivered on a page.
