# SHIFT hockey dashboard

The existing Hockey Training dashboard now includes the original SHIFT exercise library and training workspace. The dashboard's original Program remains available; **52 weeks** opens the imported programme inside the dashboard.

## Included

- All 103 original SHIFT exercises in the dashboard Library and exercise chooser, including cues, equipment and load conventions.
- The complete original 52-week programme: 622 sessions and 2,252 exercise prescriptions, with unchanged source data.
- The original SHIFT workout/exercise builders, autosaved device drafts, session logging, alternatives, history, progress, backups, symptom gates and equipment checks.
- Native dashboard exercise changes with searchable categories and per-workout targets. Existing recorded or unfinished entries stay attached to the earlier exercise when a replacement is selected.
- Native custom exercise drafts saved while typing. Custom exercises from the imported workspace also become available to the dashboard chooser.

## Run and deploy

Use Node 22 or newer. No build dependencies are required.

```sh
npm install
npm run check
npm test
npm run build
npm run dev -- --port 5180
```

Open http://localhost:5180. The development command rebuilds before serving `dist`; rebuild and refresh after source edits. Vercel uses `vercel.json`: `npm run build`, output directory `dist`, no framework preset. Keep the project root at the repository root.

## Existing data and migration

The dashboard's existing `ht_` records, original exercise IDs, schedule and cloud connection remain in place. The imported workspace uses its original IndexedDB storage and separate optional sync configuration; workout histories are **not combined** between the two plans. Creating a workout opens that workspace's existing builder.

Browser data belongs to a site address. To bring personal exercises, workouts and history from the old SHIFT site, export its JSON backup, then choose **52 weeks → Data & backups** and import it here. Review the import preview before applying it. Export a backup before changing site addresses. Device drafts do not move automatically. No private athlete records are included in this repository, and this integration does not configure or validate live cloud sync.

## Source and maintenance

`index.html` retains the existing dashboard. `dashboard-shift.js` and `dashboard-shift.css` adapt it. `shift-engine/` contains the existing application from `danieldhesiii/Hockey-training-app-`, commit `37e55b497cff42e1b4a27a8253987e6ad2d8ce23`, with an embed stylesheet and a same-origin editor/custom-exercise bridge. It is built into `/shift/`; its service worker scope stays inside that path.

The programme SHA-256 is `c06c96354aafb5966ba5f4dd7ace5e3f5ec7cc5a799b540f9ace51ba2e122090`. Automated integration coverage checks that fingerprint, all exercise references, schedule preservation and preservation of earlier exercise entries. The imported engine retains its behavioural regression suite.

Make changes on `dev`, verify checks/tests/build, and push `dev`. Only merge into `main` with explicit approval for that release. Preserve both schedules and all training records during updates.
