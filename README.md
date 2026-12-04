# Parcel Catalogue — React

A static React 19 sorting directory. Search streets, couriers, suburbs and zones, or filter by region and courier. The catalogue is bundled from `src/data/catalogue.json` at build time; no database or API is required at runtime.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` to generate a static site in `dist/`, and `npm run preview` to preview it. Deploy the contents of `dist/` to a static web host.

## Update the catalogue

```sh
python3 scripts/convert-sql.py /path/to/mysql-dump.sql
```

The converter extracts the `planlists` and `planregions` tables into JSON. It intentionally excludes user records and other unrelated tables. Review the generated data before publishing: everything in the JSON bundle is accessible to site visitors. The dump's first row is a historical update marker, not a route, and is excluded from the directory. The original SQL dump is ignored by Git.

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds and deploys the site when changes are pushed to `master-react`. It can also be started manually from the Actions tab.

In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. Push the branch and check the workflow run for the published URL. For this repository, the default URL is `https://dynastykids.github.io/ParcelCatalogue/` unless a custom domain is configured. The workflow publishes the static catalogue data, so review it before deployment.
