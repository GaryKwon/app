# Third-party notices

Package versions below match the project lockfile at review on 2026-11-29. npm installs the upstream package notices next to each dependency. The browser assets shipped with the application include Leaflet and selected Lucide icons. Their original notices are reproduced in [the license directory](docs/licenses/). Lucide’s notice also identifies the original Feather icons under MIT.

## Software

| Package and source | Version | Declared license | Role | Use |
| --- | --- | --- | --- | --- |
| [@electric-sql/pglite](https://github.com/electric-sql/pglite) | 0.6.1 | Apache-2.0 | Runtime | Server-side persistent PostgreSQL in WebAssembly |
| [@fastify/cookie](https://github.com/fastify/fastify-cookie) | 11.1.5 | MIT | Runtime | Session cookie parsing and serialization |
| [@fastify/rate-limit](https://github.com/fastify/fastify-rate-limit) | 11.3.0 | MIT | Runtime | Application request throttling |
| [@fastify/static](https://github.com/fastify/fastify-static) | 11.0.0 | MIT | Runtime | Serving client assets and public illustrations |
| [fastify](https://github.com/fastify/fastify) | 5.12.8 | MIT | Runtime | HTTP routes and schema-based requests |
| [leaflet](https://github.com/Leaflet/Leaflet) | 1.9.4 | BSD-2-Clause | Runtime | Interactive map and attribution control |
| [lucide-static](https://github.com/lucide-icons/lucide) | 1.84.0 | ISC | Runtime | Interface icons |
| [openid-client](https://github.com/panva/openid-client) | 6.9.1 | MIT | Runtime | OIDC discovery, token validation and PKCE |
| [pg](https://github.com/brianc/node-postgres) | 8.23.1 | MIT | Runtime | PostgreSQL network driver |
| [sharp](https://github.com/lovell/sharp) | 0.35.6 | Apache-2.0 | Runtime | Decode, resize, strip metadata and re-encode images |
| [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) | 4.14.1 | MPL-2.0 | Development | Browser accessibility audit integration |
| [@types/leaflet](https://github.com/DefinitelyTyped/DefinitelyTyped) | 1.9.23 | MIT | Development | Leaflet declarations |
| [@types/node](https://github.com/DefinitelyTyped/DefinitelyTyped) | 26.6.11 | MIT | Development | Node declarations |
| [@types/pg](https://github.com/DefinitelyTyped/DefinitelyTyped) | 8.23.1 | MIT | Development | PostgreSQL driver declarations |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Development | TypeScript bundling |
| [eslint](https://github.com/eslint/eslint) | 10.16.0 | MIT | Development | Static analysis |
| [playwright](https://github.com/microsoft/playwright) | 1.65.1 | Apache-2.0 | Development | Browser automation and screenshots |
| [typescript](https://github.com/microsoft/TypeScript) | 6.0.3 | Apache-2.0 | Development | Type checking |
| [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint) | 8.74.0 | MIT | Development | TypeScript lint integration |

The MIT, ISC and BSD packages permit commercial use and require preservation of copyright and permission notices on redistribution. Apache-2.0 requires preservation of the license and applicable notices with distributions, plus notices of modified files. MPL-2.0 applies to covered files and their modifications. These packages are used as distributed. For binary distributions, preserve the notices for the selected platform, including native libraries shipped with Sharp and browser binaries managed by Playwright. The source archive uses npm to install those platform-dependent components. PGlite’s npm distribution declares Apache-2.0, and its upstream also describes a PostgreSQL License option. [PGlite licensing](https://github.com/electric-sql/pglite#license) · [Sharp licensing](https://github.com/lovell/sharp#licensing)

## Photographs

The following images appear in the clearly identified demonstration album. The reduced JPEGs were re-encoded with orientation applied and embedded metadata removed. Derivatives retain each photograph’s original license. Authors did not endorse PetWorld. The live site carries these credits in [the photo credits page](static/photo-credits.html).

| Distributed file | Title and source | Creator | License |
| --- | --- | --- | --- |
| static/art/photo-1.jpg | [Pembroke Welsh Corgi in Grass](https://commons.wikimedia.org/wiki/File:Pembroke_Welsh_Corgi_in_Grass.jpg) | Daniel Stockman | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| static/art/photo-2.jpg | [Pembroke Welsh Corgi Puppy](https://commons.wikimedia.org/wiki/File:Pembroke_Welsh_Corgi_Puppy.jpg) | Daniel Stockman | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| static/art/photo-3.jpg | [Welsh corgi Pembroke](https://commons.wikimedia.org/wiki/File:Welsh_corgi_Pembroke.jpg) | Juliettequoiquilarrive | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

The room, pixel character and illustrated scene assets were created for this project. The user’s reference screenshot was used to study the layout. Its logo, characters and furnishings are excluded from the distribution.

## Geodata and services

Map data and place descriptions are © OpenStreetMap contributors, available under the Open Database License. Preserve attribution when showing places or exporting a copy of OSM-derived data. Public raster tiles have separate usage conditions. Google and OpenID Connect are used through the configured OAuth provider, subject to the provider’s terms. [OSM copyright](https://www.openstreetmap.org/copyright) · [OSM tile usage](https://operations.osmfoundation.org/policies/tiles/) · [Google OAuth policies](https://developers.google.com/identity/protocols/oauth2/policies)

No Hugging Face models, weights, embeddings, trained classifiers or datasets are distributed with the website. The Oxford-IIIT Pet card and original license were reviewed. Wikimedia Commons offered photographs with individually identifiable creators and explicit licenses for the final album. Browser fonts use local fallbacks unless explicitly included in this inventory. See [repository research](docs/REPOSITORY_RESEARCH.md) for reference-only candidates and exact revisions.

## Offline illustration tool

The optional art regeneration script uses Pillow 12.3.0, licensed under MIT-CMU. The prepared PNGs are included. Running the website requires no Python installation. [Pillow license](https://github.com/python-pillow/Pillow/blob/main/LICENSE) · [Original art](docs/ART.md)
