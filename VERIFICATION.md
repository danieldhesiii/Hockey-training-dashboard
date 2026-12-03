# Original SHIFT interface with imported dashboard information

Verified locally on 3 December 2026.

- `npm run check` passed: standalone SHIFT entry, programme schema/references, JavaScript syntax and local assets.
- `npm test`: 97 tests passed. Coverage includes all 111 imported exercises and their stable identities, all dashboard block/week/ice references, target-review requirements, preservation of logged/edited session families, unchanged original stylesheet fingerprint, unchanged 52-week programme fingerprint and the original app's regression suite.
- `npm run build` passed: original SHIFT at `/`, compatible `/shift/` entry, and preserved prior dashboard at `/dashboard/`.
- Chrome extension at localhost: the full original SHIFT home/navigation renders; Library shows 214 exercises; Programme opens imported blocks in the same interface; Block B / Week 3 updates the displayed source progressions.
- Chrome extension: Build workout opens the existing SHIFT builder with imported exercises and original target/load/rest notes. Edited workout name and reviewed target (two sets, ten per side) were restored after closing and reopening the draft. This remained an unfinished local draft; no workout or result was submitted.
- Chrome extension at 390 × 844: imported plan content and mobile navigation fit within the viewport. Override reset after verification. Final browser error log was empty.

The original source programme remains 52 weeks, 622 sessions and 2,252 prescriptions. Its SHA-256 is `c06c96354aafb5966ba5f4dd7ace5e3f5ec7cc5a799b540f9ace51ba2e122090`. Original stylesheet SHA-256: `0860e7c6fdaecab16a6f85e862e0b10857967a649ad74155af7ec9894e2db139`.

Production cloud sync and Vercel deployment were not exercised. Personal data from another site address still requires JSON backup import. Prior dashboard `ht_` records are retained separately, rather than converted into SHIFT history.
