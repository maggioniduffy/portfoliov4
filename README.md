# portfoliov4

Personal site of Faustino Maggioni Duffy, full-stack software engineer: https://maggioniduffy.com

A welcome screen that leads to two portfolios, one geospatial and one for software, in English and Spanish. Built with Next.js 16, React 19, Tailwind CSS 4 and next-intl. Every page is static, and the backgrounds are drawn on canvas with no animation or map library.

| Route | Page |
| --- | --- |
| `/` | Welcome |
| `/geo` | Geospatial portfolio |
| `/software` | Software portfolio |
| `/projects/fire-calendar`, `/projects/basin-explorer` | Case studies |

The same routes under `/es` are in Spanish.

## Featured projects

| # | Project | What it is | Links |
| --- | --- | --- | --- |
| 01 | Fire Calendar | Harmonized MODIS + VIIRS fire calendar for Argentina, 2000 to today, from NASA FIRMS data with uncertainty bands, with a case study at `/projects/fire-calendar` | [Live](https://fire-calendar.pages.dev/) · [Code](https://github.com/maggioniduffy/fire-calendar) |
| 02 | Basin Explorer | Satellite explorers of Argentine river basins on a custom DuckDB/GDAL data pipeline, with a case study at `/projects/basin-explorer` | [Live](https://basinexplorer.vercel.app/) · [Code](https://github.com/maggioniduffy/rionegro-basin-explorer) |
| 03 | Thingteca · Cosateca | Save-for-later app for links, files and notes: sorted by format, on a grid, list or canvas, usable without an account | [Live (EN)](https://thing.teca.plus) · [Live (ES)](https://cosa.teca.plus) |
| 04 | KKApp | Collaborative public restroom finder with geospatial search, roles and moderation | [Live](https://kkapp.es/) · [Code](https://github.com/maggioniduffy/conpermiso) |
| 05 | Colchoncito | Dual-currency (ARS/USD) personal finance tracker | [Live](https://colchoncito.vercel.app/) · [Code](https://github.com/maggioniduffy/colchoncito) |
| 06 | Vivac | Trek planner: each day's route, climb, costs and gear on one page, shared by link without accounts | [Live](https://vivac.faustino-maggioni.workers.dev/example) |

## Structure

- `app/[locale]/`: the pages. `app/og/` draws the Open Graph images. `app/icon.svg` is the favicon; `node scripts/build-icons.mjs` makes the other sizes from it
- `messages/`: all copy, English and Spanish
- `content/`: links, stacks, roles, and where the map goes in each section
- `components/`: shared parts, and the parts of each page
- `engines/`: the canvas scenes, in plain TypeScript. Each one exports `mount(canvas, options)`, which returns `setScene`, `pause`, `resume` and `destroy`
- `styles/`: one theme per portfolio, as CSS variables, over shared styles
- `scripts/build-rasters.mjs`: rebuilds the land masks in `engines/rasters/` from Natural Earth

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build && npm start` serves the production build. No environment variables are needed.

## Check it

```bash
npm run typecheck
npm run lint
npm test
npm run build && npm run test:e2e
```

The browser tests need Chromium once: `npx playwright install chromium`.
