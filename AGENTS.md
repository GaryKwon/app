# PetWorld development

Use the user's master specification and original desktop reference as the product requirements. Before visual changes review [interface-design](https://github.com/Dammyjay93/interface-design), [Hallmark](https://github.com/nutlope/hallmark), [Hue](https://hueapp.io/), [better-typography](https://github.com/jwliles/better-typography) and [UI tools](https://github.com/maxbogo/awesome-ai-tools-for-ui). The design decisions and license evidence are in docs/.

- Use TypeScript on Node and in the browser. Keep modules small enough to audit. Start with src/server.ts, src/store.ts, client/app.ts and the ordered SQL migrations.
- Bind the viewer exclusively from a verified session. File delivery and public projections require separate checks. Ownership checks and database constraints apply to every write.
- Use local trials only for loopback development. Medical dates and doses come from the owner or veterinarian. Keep exact location, Google tokens and health documents out of logs.
- Preserve the zero-charge setup, default privacy and the user's files. External accounts, public deployment, payments and production database changes require explicit authorization.
- Run npm ci, build, lint, typecheck, test and e2e. Review actual desktop/mobile captures and repeat the affected tests after fixes. Keep live OAuth, live facilities and mocked provider checks distinguishable.

