# Repository and reference research

Investigation date: 2026-11-29, Pacific time. GitHub and Hub timestamps in the tables use UTC. Both supplied Markdown files were read in full. Searches used pet vaccination record trackers, OIDC authorization code with PKCE, persistent PostgreSQL on Node, OpenStreetMap dog tags, public Overpass usage limits and an Oxford-IIIT Pet image dataset. The tables distinguish software installed through npm from ideas and datasets reviewed for suitability.

## Inputs and visual interpretation

| Supplied material | SHA-256 | Evidence and use |
| --- | --- | --- |
| WEB_DEVELOPMENT_AGENT_REFERENCE.md | f63affe2473e65571c8fccd7c0ffca9bf9d12c4982c2408142504a8f6f333ac4 | 42 candidates, six technical categories, execution checklist |
| WEB_DEVELOPMENT_RESOURCES.md | 12dd3ce5769464a00a5a4d30d037beea9501d39c4b0661bd954ab32c4cdf29b9 | 79 reported IDs and nine discovery prompts, including design, images, 3D, audiovisual, agents and evaluation |
| User-supplied clipboard PNG for IMG_3015.jpeg | 3297ed70d958501c342c02a227e328142d8a0cfffedba1aed3fbf274a57fcd67 | Inspected the 549 × 314 reference. The supplied rendition establishes composition. |

The reference uses a stitched teal cover around an ivory two-page binder. A narrow left page carries the avatar and short status, with the larger right page devoted to recent posts and an isometric bedroom. Metal rings cross the gutter, stacked blue tabs sit on the right edge and a compact friend panel sits outside the book. These material and layout cues inform the design. The reference contains branded artwork, tiny text and a very dense desktop layout. Use original artwork, responsive navigation and legible Korean text in the implementation. Keep the supplied image private.

| User-selected reference | Finding applied or evaluated |
| --- | --- |
| [interface-design](https://github.com/Dammyjay93/interface-design) | Treat paper, cover, divider and controls as consistent surfaces with repeatable spacing. |
| [Hallmark](https://github.com/nutlope/hallmark) | Give the page one memorable illustration and a distinctive binder shell. |
| [Hue](https://hueapp.io/) | Derive recurring color, border, type and focus treatments from the reference image. |
| [better-typography](https://github.com/jwliles/better-typography) | An Espanso text-expansion package. It provides no browser font or layout engine. |
| [awesome-ai-tools-for-ui](https://github.com/maxbogo/awesome-ai-tools-for-ui) | Discovery catalog. Hosted generators add an account or cost dependency and were excluded. |

## Original catalog decisions

- **GitHub §§1–2.** Workflow and review tools informed the sequence of requirements, implementation and QA. Agent orchestration, media editors, speech synthesis, remote agent tools and image generation have no required runtime role. Native form controls and the user’s image suffice for the design.
- **GitHub §3.** The API directory is a starting point. Specific providers are governed by their own terms. Reverse proxy principles are relevant for HTTPS. Scraping, download managers, agent operations and hosted indexing were excluded.
- **GitHub §§4–7.** Model inference and training do not implement the requested private records. Library documentation and owner-isolation tests cover the data path. Security tools, AI agents, native app review, Rust migration and educational compilations are outside the runtime. The final section informed mobile, refresh, console and permission checks.
- **Hugging Face §§1–3.** Considered model, dataset and hosted Space separately. Core forms, reminders, uploads and location search have no inference requirement. A remote model cannot determine a vaccination deadline on the owner’s behalf.
- **Hugging Face §§4–6.** Evaluated the ten relevant IDs below. Motion capture, vehicle simulation, audiovisual generation, LLM training, leaderboard and security datasets have no direct product role. The nine unconfirmed search-only IDs were excluded. The closing checklist informed the provenance and cost review.

## Additional discoveries and technical trade-offs

| Capability | Evaluation and decision | Primary source |
| --- | --- | --- |
| Embedded PostgreSQL | PGlite persists PostgreSQL data in the Node server process and permits testing SQL role policies on a free local machine. It opens one connection. Run one process per data directory. Use network PostgreSQL with pg for multiple processes. SQLite would require a separate policy implementation. | [PGlite](https://github.com/electric-sql/pglite) · [pg transactions](https://node-postgres.com/features/transactions) |
| Google authentication | openid-client supports discovery, code exchange, PKCE and ID token processing. Google documents registered redirect URIs, a confidential client secret and subject identifiers. Use the provider’s subject as account identity. | [openid-client](https://github.com/panva/openid-client) · [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) |
| HTTP server | Fastify and its cookie, static-file and rate-limit plugins fit a single Node server with typed application endpoints. They require no managed gateway account. A second SSR framework would add another routing surface. | [Fastify](https://github.com/fastify/fastify) · [Supported releases](https://github.com/fastify/fastify/blob/main/docs/Reference/LTS.md) |
| Owner isolation | Set the identity and restricted role within a transaction. Superusers, BYPASSRLS roles and usually the table owner can bypass policies. The application must avoid using these roles for user queries. | [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) |
| Photo storage | Sharp decodes, resizes and re-encodes on the server. Its default output omits embedded metadata. Native binaries are platform-specific. Restrict accepted input formats, byte and decoded-pixel counts before processing. | [Sharp output](https://sharp.pixelplumbing.com/api-output/) · [Installation](https://sharp.pixelplumbing.com/install/) |
| Raster map | Leaflet works with HTML, a raster tile layer and a text result list. A vector WebGL renderer adds GPU and styling overhead. Use a stable Leaflet release and the matching API. | [Leaflet 1.9.4 reference](https://leafletjs.com/reference.html) |
| Places | OpenStreetMap distinguishes veterinary facilities from places with explicit dog-access tags. A missing tag does not establish admission policy or imply a venue is closed. Place omissions depend on local mapping. | [Veterinary](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dveterinary) · [Dog access](https://wiki.openstreetmap.org/wiki/Key:dog) |
| Additional GitHub product examples | Companion demonstrates image downscaling and explicit follow-up dates. RobiPet documents a noncommercial license. These products provide workflow comparisons only. Their code, validation schedules, prompts and medical content were excluded. | [Companion](https://github.com/Ilyassokhlal/companion-pet-health-tracker) · [RobiPet](https://github.com/Anghios/robipet) |
| Additional Hugging Face discovery | timm/oxford-iiit-pet offers candidate visual test imagery. The Hub card and original publisher identify CC BY-SA 4.0 and the publisher notes original image ownership. Any redistributed sample requires attribution and license information. | [Dataset card](https://huggingface.co/datasets/timm/oxford-iiit-pet) · [Oxford source and license](https://www.robots.ox.ac.uk/~vgg/data/pets/) |
| QA | Playwright exercises real browser pages and captures screenshots. axe-core checks machine-detectable issues. Review focus movement, touch targets, long text and the map list manually alongside automated results. | [Playwright](https://github.com/microsoft/playwright) · [axe-core](https://github.com/dequelabs/axe-core) |

## GitHub verification

Read-only GitHub API queries verified canonical repository URL, default-branch revision, latest push time and declared SPDX identification. The table includes additional discoveries and user-selected design resources. Source licenses are relevant to copied code. An unclassified license requires individual verification before reuse. These entries are references only.

| Candidate | Revision | Last push UTC | GitHub license |
| --- | --- | --- | --- |
| [obra/superpowers](https://github.com/obra/superpowers) | [22f0b463e7](https://github.com/obra/superpowers/commit/22f0b463e7a5e579904dd6211a520321035526f7) | 2026-11-28 | MIT |
| [mattpocock/skills](https://github.com/mattpocock/skills) | [255351f0a1](https://github.com/mattpocock/skills/commit/255351f0a1d3a3a1b6fcf87200c1110f5e8c5777) | 2026-11-29 | MIT |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | [ebd8654c2c](https://github.com/DietrichGebert/ponytail/commit/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10) | 2026-11-22 | MIT |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | [38ab6f9f2f](https://github.com/google-labs-code/stitch-skills/commit/38ab6f9f2f0c46714256a1001a130765eb7ef3da) | 2026-11-29 | Apache-2.0 |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | [795eec47fd](https://github.com/cathrynlavery/diagram-design/commit/795eec47fd376e5dda0b9e056a49520060cd2f13) | 2026-11-26 | MIT |
| [nexu-io/html-anything](https://github.com/nexu-io/openmotion) | [05a28737dc](https://github.com/nexu-io/openmotion/commit/05a28737dc8e12da3909219b81eda812c99a112e) | 2026-11-30 | Apache-2.0 |
| [toeverything/AFFiNE](https://github.com/toeverything/AFFiNE) | [adefb43588](https://github.com/toeverything/AFFiNE/commit/adefb435886a1712bf32190f52996f3c19fc047b) | 2026-11-30 | NOASSERTION |
| [public-apis/public-apis](https://github.com/public-apis/public-apis) | [4d4c457b32](https://github.com/public-apis/public-apis/commit/4d4c457b32c43553eaa0552eb2f3749be53db4c6) | 2026-11-29 | MIT |
| [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | [ae9bbd7b02](https://github.com/donnemartin/system-design-primer/commit/ae9bbd7b02d90b9866215de185217d33f39ab733) | 2026-09-15 | NOASSERTION |
| [codecrafters-io/build-your-own-x](https://github.com/codecrafters-io/build-your-own-x) | [94e4be4102](https://github.com/codecrafters-io/build-your-own-x/commit/94e4be4102452119008fe47199f3cb915abe0c50) | 2026-11-19 | Undeclared |
| [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | [bc98e517dd](https://github.com/sindresorhus/awesome/commit/bc98e517ddca672f55f9857d714fc3ea3c3540b2) | 2026-09-02 | CC0-1.0 |
| [Tracer-Cloud/opensre](https://github.com/Tracer-Cloud/opensre) | [d3d0af8880](https://github.com/Tracer-Cloud/opensre/commit/d3d0af888005dd6ed29cb5a5ec7223c6150b1fdf) | 2026-11-30 | Apache-2.0 |
| [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | [18670ab9dc](https://github.com/elementalsouls/Claude-BugHunter/commit/18670ab9dc9c171e2b198a2b7d3dadbc5e1d4af5) | 2026-11-29 | MIT |
| [Ilyassokhlal/companion-pet-health-tracker](https://github.com/Ilyassokhlal/companion-pet-health-tracker) | [7b0ca6a107](https://github.com/Ilyassokhlal/companion-pet-health-tracker/commit/7b0ca6a1078e47518c4307da494d3a6957e395de) | 2026-10-15 | NOASSERTION |
| [Anghios/robipet](https://github.com/Anghios/robipet) | [64b7a9b378](https://github.com/Anghios/robipet/commit/64b7a9b378d4ae949e18bada7073bc11028f7156) | 2026-09-13 | NOASSERTION |
| [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | [2f9be32068](https://github.com/Dammyjay93/interface-design/commit/2f9be3206855bcb2d1d0af262c8bae25cba6658d) | 2026-06-20 | MIT |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | [04977e15f3](https://github.com/Nutlope/hallmark/commit/04977e15f3dfd6ee4b74c887dac3eb52665d6c92) | 2026-11-11 | MIT |
| [jwliles/better-typography](https://github.com/jwliles/better-typography) | [a11d7578ac](https://github.com/jwliles/better-typography/commit/a11d7578acaa034a041afff517d5b4ed61e205ef) | 2026-06-14 | MIT |
| [maxbogo/awesome-ai-tools-for-ui](https://github.com/maxbogo/awesome-ai-tools-for-ui) | [c16e509e4c](https://github.com/maxbogo/awesome-ai-tools-for-ui/commit/c16e509e4c089abaa5ea50ce8e8d38ac5a03edd2) | 2026-11-03 | Undeclared |
| [dominikmartn/hue](https://github.com/dominikmartn/hue) | [6bdb937916](https://github.com/dominikmartn/hue/commit/6bdb9379166177db818a78f1e7a9688751600ecc) | 2026-11-10 | MIT |

## Hugging Face verification

Public Hub API responses provided exact IDs, commits, dates and card metadata. A Space code license does not automatically license the model, training images or generated assets. No external inference or document upload is required. A 401 response establishes the access failure for that ID and does not establish whether a private repository exists.

| Repository | Revision / modified UTC | Card license | Decision |
| --- | --- | --- | --- |
| [enzostvs/deepsite](https://huggingface.co/spaces/enzostvs/deepsite) | [d4c8bedc29](https://huggingface.co/spaces/enzostvs/deepsite/tree/d4c8bedc29019597fa5dd25cd8a73e875f1ea8b9) · 2026-02-06 | mit | Reference only. The supplied image sets the layout. |
| [ccore/CCORE-Web-Designs](https://huggingface.co/datasets/ccore/CCORE-Web-Designs) | [e01ee3e294](https://huggingface.co/datasets/ccore/CCORE-Web-Designs/tree/e01ee3e294cc8ddaea56439f3798c41f70f54c2f) · 2026-11-24 | Unspecified | Rejected. No license field in card metadata. |
| [thejagstudio/Text-To-Pixel-Art](https://huggingface.co/spaces/thejagstudio/Text-To-Pixel-Art) | Unavailable | Unspecified | Unverified. Unauthenticated API returned HTTP 401. |
| [Angais/pixel-art-atlas-1.4m](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m) | [bf78f8c8cb](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m/tree/bf78f8c8cbafa6d07718111a94d41e2dd79ddaa7) · 2026-11-06 | cc0-1.0 | Rejected. Individual artwork provenance was not established. |
| [facebook/sam3](https://huggingface.co/facebook/sam3) | [3c879f3982](https://huggingface.co/facebook/sam3/tree/3c879f39826c281e95690f02c7821c4de09afae7) · 2025-11-20 | other | Rejected. Gated model with a custom license and inference requirement. |
| [llamaindex/OCRia-nano-1](https://huggingface.co/llamaindex/OCRia-nano-1) | [e11dd1bc9f](https://huggingface.co/llamaindex/OCRia-nano-1/tree/e11dd1bc9fd346baaa8aa619f735341673ff6578) · 2026-11-27 | other | Rejected. Custom license and sensitive health documents. |
| [hugging-apps/clairic](https://huggingface.co/spaces/hugging-apps/clairic) | [e3d4a23957](https://huggingface.co/spaces/hugging-apps/clairic/tree/e3d4a23957d67461d44c13d6718645569e06067e) · 2026-11-19 | Unspecified | Rejected. Source rights unconfirmed and no document inference requirement. |
| [microsoft/TRELLIS.2](https://huggingface.co/spaces/microsoft/TRELLIS.2) | [ebf60b20fc](https://huggingface.co/spaces/microsoft/TRELLIS.2/tree/ebf60b20fc5a4607f90a1c11c0aab0ceeda5429d) · 2026-05-20 | mit | Rejected. 3D asset generation adds unnecessary compute. |
| [ccore/ThreeJS-3D-Scenes-v2](https://huggingface.co/datasets/ccore/ThreeJS-3D-Scenes-v2) | [370b2cf957](https://huggingface.co/datasets/ccore/ThreeJS-3D-Scenes-v2/tree/370b2cf95727666a3ac570f7fdb3f63f4552d382) · 2026-11-17 | mit | Rejected. Original isometric room needs no WebGL scene. |
| [liumindmind/Fable-Kawaii-3D-ThreeJS](https://huggingface.co/datasets/liumindmind/Fable-Kawaii-3D-ThreeJS) | [f3486adee0](https://huggingface.co/datasets/liumindmind/Fable-Kawaii-3D-ThreeJS/tree/f3486adee04be0d8c4032f52b1a93108e9242ef3) · 2026-11-29 | mit | Rejected. 3D dataset adds an unused rendering path. |
| [timm/oxford-iiit-pet](https://huggingface.co/datasets/timm/oxford-iiit-pet) | [089695c834](https://huggingface.co/datasets/timm/oxford-iiit-pet/tree/089695c834a7deb60505b7cc506672db1c31a6aa) · 2024-01-07 | cc-by-sa-4.0 | Reviewed for a small attributed fixture. See the asset inventory for actual distribution. |

## Installed software verification

Compared the installed manifest with registry metadata for each exact version. Package sizes are unpacked registry artifact sizes, including documentation and tooling, independent of browser transfer size. Follow the direct dependency inventory for the source repositories and license texts. Use the lockfile for transitive packages and integrity checks. Esbuild’s postinstall selects and verifies the platform binary. Sharp loads a platform-specific native module. Playwright browser installation is a separate download. Development tools run on the build or QA machine.

| Package | Installed / registry latest | Published UTC | Registry gitHead | Direct deps | Unpacked KB | Direct install lifecycle |
| --- | --- | --- | --- | ---: | ---: | --- |
| [@electric-sql/pglite](https://www.npmjs.com/package/@electric-sql/pglite/v/0.6.1) | 0.6.1 / 0.6.1 | 2026-11-27 | unlisted | 0 | 26,953 | — |
| [@fastify/cookie](https://www.npmjs.com/package/@fastify/cookie/v/11.1.5) | 11.1.5 / 11.1.5 | 2026-10-27 | a96460bbc4 | 2 | 91 | — |
| [@fastify/rate-limit](https://www.npmjs.com/package/@fastify/rate-limit/v/11.3.0) | 11.3.0 / 11.3.0 | 2026-11-20 | 5f53525396 | 4 | 240 | — |
| [@fastify/static](https://www.npmjs.com/package/@fastify/static/v/11.0.0) | 11.0.0 / 11.0.0 | 2026-11-26 | defe12f27b | 7 | 535 | — |
| [fastify](https://www.npmjs.com/package/fastify/v/5.12.8) | 5.12.8 / 5.12.8 | 2026-11-02 | 0c7413a833 | 15 | 3,017 | — |
| [leaflet](https://www.npmjs.com/package/leaflet/v/1.9.4) | 1.9.4 / 1.9.4 | 2023-05-18 | d15112c9e8 | 0 | 3,739 | — |
| [lucide-static](https://www.npmjs.com/package/lucide-static/v/1.84.0) | 1.84.0 / 1.84.0 | 2026-11-29 | unlisted | 0 | 59,081 | — |
| [openid-client](https://www.npmjs.com/package/openid-client/v/6.9.1) | 6.9.1 / 6.9.1 | 2026-11-20 | unlisted | 2 | 231 | — |
| [pg](https://www.npmjs.com/package/pg/v/8.23.1) | 8.23.1 / 8.23.1 | 2026-09-30 | 0980cefebe | 5 | 103 | — |
| [sharp](https://www.npmjs.com/package/sharp/v/0.35.6) | 0.35.6 / 0.35.6 | 2026-11-28 | 7fc8ce09e7 | 3 | 970 | — |
| [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright/v/4.14.1) | 4.14.1 / 4.14.1 | 2026-11-24 | 722c21c130 | 1 | 49 | — |
| [@types/leaflet](https://www.npmjs.com/package/@types/leaflet/v/1.9.23) | 1.9.23 / 1.9.23 | 2026-11-25 | unlisted | 1 | 113 | — |
| [@types/node](https://www.npmjs.com/package/@types/node/v/26.6.11) | 26.6.11 / 26.6.11 | 2026-11-26 | unlisted | 1 | 2,587 | — |
| [@types/pg](https://www.npmjs.com/package/@types/pg/v/8.23.1) | 8.23.1 / 8.23.1 | 2026-08-17 | unlisted | 3 | 20 | — |
| [esbuild](https://www.npmjs.com/package/esbuild/v/0.28.2) | 0.28.2 / 0.28.2 | 2026-08-08 | 609683d892 | 0 | 147 | postinstall node install.js |
| [eslint](https://www.npmjs.com/package/eslint/v/10.16.0) | 10.16.0 / 10.16.0 | 2026-11-27 | e369c141c2 | 30 | 2,970 | — |
| [playwright](https://www.npmjs.com/package/playwright/v/1.65.1) | 1.65.1 / 1.65.1 | 2026-11-13 | bbd948344e | 1 | 5,064 | — |
| [typescript](https://www.npmjs.com/package/typescript/v/6.0.3) | 6.0.3 / 7.0.2 | 2026-04-16 | 050880ce59 | 0 | 24,347 | — |
| [typescript-eslint](https://www.npmjs.com/package/typescript-eslint/v/8.74.0) | 8.74.0 / 8.74.0 | 2026-11-23 | unlisted | 4 | 43 | — |

TypeScript 6 is pinned for compatibility with the selected lint tooling. Leaflet 1.9.4 is the npm stable tag at review time. Server-only PGlite, the full Lucide icon catalog and QA packages should stay outside the browser bundle. Browser performance measurements belong to the QA evidence for the built site.

A registry-backed npm audit of this lockfile on the review date reported zero advisories at all severity levels across 249 resolved packages. This is a dependency advisory snapshot. Deployment, configuration, application access controls and unreported library vulnerabilities require separate verification.
