# Site content

Edit the JSON files here to update copy, metadata, links, and project details:

- `site.json` contains the shared brand, navigation, social links, contact details, footer, and labels.
- `pages/` contains copy for each page.
- `projects/` has one JSON file per project. Add a file with a unique `slug` and numeric `order`; the work list, category filters, and project route are generated from these files. Each project needs `href`, `title`, `location`, `year`, `category`, `focus`, `services`, `summary`, and `approach`. Add project-specific `links` as `{ "label", "href" }` entries when available; otherwise the detail page shows a non-clickable “No live view” button. Optional `image` paths should point to local assets under `public/` (for example, `/images/projects/example.webp`); when set, include `thumbnailAlt` and `imageAlt`. Projects without an image use title placeholders.

`content-inventory.csv` is an Excel-friendly inventory export, not the source of truth. Regenerate it after editing content with `npm run content:export`.
