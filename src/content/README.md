# Site content

Edit the JSON files here to update copy, metadata, links, and project details:

- `site.json` contains the shared brand, navigation, social links, contact details, footer, and labels.
- `pages/` contains copy for each page.
- `projects/` has one JSON file per project. Add a file with a unique `slug` and numeric `order`; the work list and project route are generated from these files. Each project needs `href`, `title`, `image`, `thumbnailAlt`, `imageAlt`, `location`, `year`, `services`, `liveUrl`, `summary`, and `approach` as well.

`content-inventory.csv` is an Excel-friendly inventory export, not the source of truth. Regenerate it after editing content with `npm run content:export`.
