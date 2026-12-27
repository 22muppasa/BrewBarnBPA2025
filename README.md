# The Brew Barn

[Visit the storefront](https://thebrewbarn.netlify.app/) · [Open the menu](https://thebrewbarn.netlify.app/menu) · [Browser checks](check_store.py)

A BPA 2025 coffee shop concept built in React and TypeScript. Try a large peppermint mocha with oat milk, add a second drink with different options and refresh the cart. Each combination keeps its own quantity and price.

[![Nine-item demo menu with winter drinks](menu.jpg)](https://thebrewbarn.netlify.app/menu)

## Why the menu is local

The original storefront relied on a database. A disconnected service could leave visitors with filters and an empty product grid. This version ships [nine sample products](src/catalog.ts) and their pictures with the site. Browsing requires no account or backend. The [active application](src/App.tsx) has no database client. Older pages under `src/pages` are historical references excluded from the build. Their dependencies are no longer installed. The [original competition revision](https://github.com/22muppasa/BrewBarnBPA2025/tree/6e167c2) preserves the earlier implementation.

- Category and ingredient filters work together. An empty search result offers a reset.
- The product dialog uses native keyboard handling. Escape closes it and returns focus to the selected item.
- Prices use integer cents. The browser stores only identifiers, options and quantities. The cart checks stored rows and recomputes totals from the catalog. Blocked storage falls back to an in-memory cart.
- The [sample rewards card](https://thebrewbarn.netlify.app/rewards) resets on reload. The demo accepts no payments, orders, sign-ins or personal information.
- [Netlify routing](public/_redirects) serves the React app on a direct visit or refresh. Old account links lead to the rewards preview.

## Local preview

Use Node.js 22 and npm from the repository root.

```sh
npm ci --ignore-scripts
npx tsc -p tsconfig.store.json
npx eslint src/App.tsx src/main.tsx src/catalog.ts
npm run build
npm run preview -- --host 127.0.0.1 --port 4179 --strictPort
```

With Chrome and Python installed, run the checks in another terminal.

```sh
python -m pip install playwright
python check_store.py
python check_store.py https://thebrewbarn.netlify.app
```

The [workflow](.github/workflows/store.yml) exercises the local production build at five widths from 320 to 1366 px. The live version additionally checks hosting behavior on direct visits. Neither run contacts a payment service.

[![The Brew Barn homepage](storefront.jpg)](https://thebrewbarn.netlify.app/)
