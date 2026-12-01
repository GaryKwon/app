# Implementation status

| Phase | Delivered | Evidence |
| --- | --- | --- |
| 0. Requirements and research | Master plus both resource lists, five requested design resources, original layout and independent source checks | REPOSITORY_RESEARCH.md, DECISIONS.md |
| 1. Foundation | Google OIDC implementation, independent local trials, server-side Postgres, SQL roles and disk persistence | src/auth.ts, src/db.ts, supabase/migrations, tests/durability.test.ts |
| 2. Mini-home | Responsive blue binder, original scenes and avatars, deep links, Korean UI, profile and pet switcher | client/app.ts, static/site.css, screenshots |
| 3. Journal and care | Diary/album/media/health/walk CRUD, atomic vaccination and follow-up, date-based calendar, certificates, export and print | src/store.ts, client/forms.ts, integration tests |
| 4. Facilities | Enabled on user action, manual location, Overpass, categories, synchronized list and markers, failures and favorites | src/places.ts, client/map.ts, browser evidence |
| 5. Room | Three templates, twelve decorations, five skins, pointer and keyboard editing, bounded undo history, optimistic version | client/grid.ts, client/ui.ts, room tests |
| 6. Social | Visibility, friend request/accept/remove/block, opt-in display, guestbook reports and visit deduplication | src/social.ts, public projection tests |
| 7. Regression and handoff | Clean install, type/lint/build, native/embedded DB tests, browser screenshots and accessibility checks | QA_REPORT.md, docs/evidence |

Google's real account round trip, hosted Supabase/HTTPS operation and physical iOS/Android are still external validation gates. P2 features and complete English localization are undelivered. Refer to the traceability matrix for the exact scope.

