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
