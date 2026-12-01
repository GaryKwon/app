# Runtime and data boundaries

```mermaid
flowchart LR
  Browser -->|same-origin JSON and HttpOnly cookie| Node[Fastify server]
  Node -->|PKCE and OIDC| Google
  Node -->|transaction / scoped SQL| DB[(PGlite or PostgreSQL)]
  Node -->|decoded and re-encoded private WebP| DB
  Node -->|rounded category query| Overpass
  Node -->|submitted region name| Nominatim
  Browser -->|tile requests after map initialization| OSM
```

The static shell and compiled TypeScript use the same origin as the API. State that must survive another device is database state. Browser sessionStorage is used only to avoid redundant visit-count requests. No service worker caches personal pages. The web server does not log query strings, cookies or request bodies.

## Schema

```mermaid
erDiagram
  accounts ||--o{ pets : owns
  accounts ||--o{ sessions : authenticates
  pets ||--o{ albums : groups
  pets ||--o{ records : records
  albums o|--o{ records : contains
  pets ||--o{ media : owns
  records o|--o| media : attaches
  records o|--o{ schedules : creates
  schedules o|--o| records : completion
  pets ||--o{ guestbook : hosts
  accounts ||--o{ friendships : participates
  accounts ||--o{ blocks : blocks
  pets ||--o{ visits : receives
```

Typed records share date, title, timestamps, owner, pet and per-kind validated JSON fields. Vaccination schedules are separate rows. Source and completion references include pet and owner identity. A partial unique index admits one active follow-up per source while retaining cancelled history. Room layout uses a JSON array, catalogue indices, template, skin and a monotonically increasing version. Albums and photos use composite foreign keys. Medical file bytes and thumbnails live inside the same database transaction as their record. Cascading deletion also removes the bytes.

## Access model

| Operation | Guest | Signed-in visitor | Owner |
| --- | --- | --- | --- |
| View personal bundles, export, certificates | Denied | Denied | Authenticated, owner-RLS transaction |
| View public home/photo | Opt-in public projection | Visibility, accepted friendship and block checks | Public preview or own published content |
| Place search | Available on request | Available | Available |
| Write friend/guestbook actions | Denied | Authorized relationship/entry | Manage the pet's guestbook and reports |
| Set profile, room, reminders | Denied | Denied | Owner transaction, version guard for room |
| Create account/session | Direct OIDC callback | Existing subject reused | Logout revokes current session |

Owner CRUD enters `SET LOCAL ROLE petworld_member` inside a transaction and binds `pw.viewer` from the session. Security policies enforce both USING and WITH CHECK. The browser receives no database password or service-role token. The private pw schema stays outside the Supabase Data API's exposed schemas. Auth and social operations use the server's privileged connection, bound parameters and fixed projections. Keep that credential on the application server. The SQL console is a trusted operator boundary.

## Routes and failure handling

- `/auth/google`, `/auth/callback`: Google discovery, server-held one-use verifier, state/nonce, signed ID token validation, unique subject and a seven-day opaque session. Callback input never controls a redirect destination.
- `/api/me`, `/api/settings`, `/api/logout`, `/api/account`: session state, preferences, logout and confirmation-protected deletion.
- `/api/pets/:pet` and child records, schedules, albums and room endpoints: Fastify service layer, server validation, RLS, owner-level mutation serialization and atomic writes. Client-generated record IDs make retried creates idempotent. A changed room version returns HTTP 409 and preserves the local editor until reloaded.
- `/api/media/:id`: recheck session and RLS per request. Thumbnails and stripped WebP derivatives are private. `/api/public/:slug/image/:id` rechecks pet, relationship, media purpose, post type, draft and audience on every fetch. Private no-store responses allow immediate revocation on subsequent requests.
- `/api/public/:slug`, `/api/friends`, `/api/discover`: public and social information only. Duplicate friend pairs normalize to one row. A report hides the guestbook entry immediately.
- `/api/places` and `/api/geocode`: fixed operator-configured providers, rounded center, allowlisted tags and radii, timeout, bounded result/cache sizes and a maximum of two outstanding distinct requests. Browser cancellation aborts its fetch; shared upstream work can finish within the server timeout.
- Uploads are limited to 10 MiB and 24 megapixels. Sharp checks/decompresses the source, applies orientation, scales to 2048/480 pixels and produces metadata-free WebP. The 64 MiB owner quota applies to both derivatives combined. Failures roll back the record and its attachments.

The server loads one pet's record metadata in a bundle; lists paginate in the browser. Full image bytes are requested separately. At high record counts or high concurrent upload volume introduce server-side cursor pagination and measure DB/CPU capacity before increasing limits.

