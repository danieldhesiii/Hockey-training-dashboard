# SHIFT dashboard repository

Repository: https://github.com/danieldhesiii/Hockey-training-dashboard

Work on `dev`. Run `npm run check`, `npm test` and `npm run build` before pushing verified changes to `origin/dev`. Never merge or push to `main` without explicit user approval. Do not force-push.

The user explicitly chose the original Hockey-training-app- SHIFT appearance as the base. Preserve its original public/styles.css, full-page navigation and features. Import information from the newer dashboard into this UI. Do not embed a second app as the primary user flow.

`shift-engine` is the main application, built to the site root. Preserve the 52-week programme, original IDs, data model, recorded/edited session families, symptom gates, equipment conventions and local drafts. Imported dashboard exercises have stable separate IDs. Source workout notes and waves are references; targets must be reviewed before logging, rather than guessed from ambiguous strings.

Preserve `dashboard-source`, its original schedule, `ht_` records and cloud connection for previous records. Never reinterpret those records as SHIFT results. Preserve the `/shift/` path for old bookmarks. Keep root index.html identical to shift-engine/public/index.html. Keep service worker caches scoped per app URL.

Use JSON backup import to move personal SHIFT data between site addresses. Do not copy private browser records into source, delete training history, or fabricate results. Keep build artifacts, credentials and local test records out of Git. Keep Vercel's repository-root build working.
