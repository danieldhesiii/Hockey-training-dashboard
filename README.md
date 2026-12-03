# SHIFT hockey tracker

The original **Hockey-training-app-** SHIFT interface is the main application: its dark green/black palette, lime accents, typography, navigation, dashboard and training flows are retained. Information from the newer Hockey-training-dashboard is imported directly into that application.

## Training information

- The original 52-week programme is unchanged: 622 sessions and 2,252 prescriptions.
- The Library contains the original 103 exercises plus all 111 newer-dashboard movements. Source variants retain separate stable IDs and their coaching cues.
- **Programme → Explore imported dashboard training blocks** opens the newer dashboard's three blocks, four weekly progressions, all ice-day settings, daily sessions and skills work using SHIFT's existing components.
- **Build workout** brings a reference session's exercises and exact prescription/load/rest notes into SHIFT's autosaved workout builder. Review targets for every exercise before saving. Source sessions can exceed SHIFT's existing time budgets, so adapt the workout to the selected date rather than replacing the 52-week schedule.
- Exercise creation, alternatives, workout editing, drafts, history, timers, equipment checks, symptom gates, progress and JSON backups remain part of the original app.

## Run and deploy

Use Node 22 or newer. No dependencies are required for building or testing.

```sh
npm install
npm run check
npm test
npm run build
npm run dev -- --port 5180
```

Open http://localhost:5180. Rebuild and refresh after source edits; this static server does not hot-reload. Vercel uses `vercel.json`: `npm run build`, output `dist`, repository root, no framework preset.

## Existing data

SHIFT retains its original IndexedDB database, exercise/session IDs and backup format. Existing edited or logged session families remain protected during catalogue refresh. Browser data belongs to its site address. Move personal data from an old SHIFT site by exporting its JSON backup and importing it in **Settings** at the new address. Device drafts stay local to the site address.

The newer dashboard's existing `ht_` data and cloud connection are retained in the previous dashboard, accessible from **Settings → Previous dashboard records and cloud connection**. These historical records are not reinterpreted as SHIFT results or merged into its history. No private browser records or credentials are bundled. Existing `/shift/` bookmarks continue to open the standalone SHIFT interface on the same origin.

Optional SHIFT cloud sync keeps its original configuration and is separate from the previous dashboard cloud connection. This change does not configure or validate production sync.

## Source and maintenance

`shift-engine/` contains the existing application from `danieldhesiii/Hockey-training-app-`, commit `37e55b497cff42e1b4a27a8253987e6ad2d8ce23`. Its public files build directly to the site root. The root `index.html` mirrors that standalone entry. The original stylesheet is unchanged.

`dashboard-source/` preserves the newer dashboard and prior integration for existing records. `scripts/import-dashboard.mjs` extracts only its static training definitions into `shift-engine/public/data/dashboard-import.json`; it does not execute UI/cloud code. Rerun that script only when intentionally updating imported information. The importer creates stable UUIDs and retains original source IDs, category labels and exact wave notes. Imported prescriptions require explicit target review rather than guessing units from free text.

The 52-week programme SHA-256 remains `c06c96354aafb5966ba5f4dd7ace5e3f5ec7cc5a799b540f9ace51ba2e122090`.

Work on `dev`, verify checks/tests/build, and push `dev`. Only merge into `main` after explicit approval for that release.
