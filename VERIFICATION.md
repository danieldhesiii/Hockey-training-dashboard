# Integration verification

Verified locally on 3 December 2026.

- `npm run check`: source syntax, programme schema/references and local assets passed.
- `npm test`: 92 tests passed (87 imported engine tests plus five integration tests).
- `npm run build`: dashboard, generated 103-exercise catalogue and complete imported workspace built successfully.
- Chrome extension, localhost: imported exercises visible in Library; 52 weeks opens the complete programme; Create workout opens the imported builder and restores an unfinished draft after leaving/reopening.
- Chrome extension, native session: unfinished numeric entries retained under the original exercise after choosing Reverse crunch; replacement and target survived page reload; earlier entries remained visible; per-workout target editing saved correctly.
- Chrome extension, 390 × 844 viewport: workspace navigation and programme render within the mobile dashboard; viewport reset afterwards.

Tests used isolated local browser data and did not submit completed workouts or change production data. Existing cloud sync and a production Vercel deployment were not exercised. Personal-data migration requires an exported old-site backup and is not automatic.
