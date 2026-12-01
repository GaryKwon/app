# Setup, backup and deployment

The current GitHub-to-Vercel configuration and production setup are in the [Vercel release guide](VERCEL_RELEASE.md).

## Run locally at no vendor charge

Use Node 24.12 or later and npm. From this project's root, copy .env.example to .env, run npm ci, npm run build and npm start. Windows PowerShell also accepts npm.cmd. Use the exact APP_ORIGIN in the browser, including host and port. The default is http://127.0.0.1:4173. The app serves its frontend, assets and API from the same port.

An empty DATABASE_URL selects disk-backed PGlite. DATA_DIR defaults to .data relative to the process working directory. It must be writable, private and on persistent storage with one writer process. Do not host it on an ephemeral/serverless filesystem. Restarting the server at the same location preserves sessions and pets. The local trial is a device-bound developer account with a seven-day session. Expired trial accounts without active sessions are cleaned up on startup or housekeeping. Export anything you need before logout.

## Enable real Google login

1. In a Google Cloud project that you control, configure Google Auth Platform branding, support contact and audience. If the external app is in Testing, add the specific Google account to Test users. A billing account and Google Maps Platform are unnecessary for this implementation.
2. Create an OAuth **Web application** client. Register the exact authorized redirect URI, e.g. `http://127.0.0.1:4173/auth/callback` for local use or `https://YOUR-EXISTING-HOST/auth/callback` for the shared service. Use separate clients for distinct environments. Do not enter a wildcard.
3. Put the issued ID and secret into server-only GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Set APP_ORIGIN to the canonical HTTP loopback origin or HTTPS origin. Restart. The login page reflects the new configuration. No Google password is entered into PetWorld.
4. Sign in in a clean browser. Confirm the consent screen, complete onboarding, register a pet, add a vaccination and image, sign out, then sign in from a second browser with the same Google account. The same pet, image and due date should appear. Repeat with a different Google account and confirm the private items are absent.
5. Cancel one login and retry. A changed callback origin, abandoned flow or stale state must send the visitor to a Korean retry screen. Rotate the client secret server-side if compromised. [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect) · [Google web client setup](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid)

## Existing PostgreSQL or Supabase Free project

Use a dedicated empty **UTF8** PostgreSQL database, version 15 or later. The delivered SQL uses column-specific ON DELETE SET NULL and PostgreSQL row policies. Use a trusted server connection with authority to create the app schema, tables and the non-login petworld_member role, and to grant that role to the server login. The verified native test instance ran PostgreSQL 19.0.

Set DATABASE_URL to your server connection string. For an existing Supabase project, use its Connect panel's direct connection or session pooler with the database password. Copy the actual host, username, port and database from the panel. URL-encode password characters, require TLS and validate the provider certificate using the platform's trust configuration. Never put this string in browser code or repository history. Keep pw out of PostgREST exposed schemas and give browser roles no schema/table access. Use a dedicated project to isolate the server's privileged authentication/social connection. [Supabase connections](https://supabase.com/docs/guides/database/connecting-to-postgres)

Boot applies outstanding numbered files in supabase/migrations inside a transaction guarded by a migration-table lock. The installed versions are recorded in public.petworld_migrations. To upgrade an established database, review and back up the database before restarting on the new source. Changing DATABASE_URL selects another database; it does not migrate an existing user's data. Never point the automated tests at production.

The same RLS-protected media table stores full and thumbnail WebP bytes for both adapters. No Supabase Auth application, Storage bucket, Google provider toggle, anon key or service-role key is required. Hosted Supabase was not provisioned during QA.

## Map provider configuration

The default Overpass endpoint is the VK Maps instance listed by the OSM community. Search sends a center rounded to three decimal places, radius and fixed category filters. The configured geocoder receives an explicit submitted region name. The browser requests normal raster tiles only after map initialization. Results include OSM credits and a time of retrieval. Marker distances are straight-line distances from the rounded center. Missing names, hours and dog policies remain unknown. [OSM public instances](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances) · [Tile policy](https://operations.osmfoundation.org/policies/tiles/) · [Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/)

For shared use set MAP_USER_AGENT to an identifying application string with a monitored operator contact. Set OVERPASS_URL and GEOCODE_URL to HTTPS endpoints that permit the intended load and geographic data processing. The UI identifies the default Overpass service. Update its disclosure if you change operators. Self-host on existing infrastructure when public service policies or capacity require it. Browser geolocation needs localhost or HTTPS. Confirm attribution and network behavior before opening access to other people.

## Run on existing infrastructure

Keep the code, server-only environment and persistent data in separate paths. Build from the lockfile with npm ci and npm run build. Set NODE_ENV=production, APP_ORIGIN to the external HTTPS origin, HOST=127.0.0.1 and PORT to the local service port. Run npm start as a dedicated OS user under your existing process manager. Point an existing HTTPS reverse proxy to the loopback service. Configure proxy body limits for the app's 14.1 MB JSON upload envelope. Forward the external Origin unchanged. No public deployment, new domain or cloud subscription was created.

Prevent access to private configuration, database ports, source and data directories. Serve only the application origin. Suppress callback query strings and request bodies in reverse-proxy logs. Restrict database access and backups to the operator, cap disk usage and monitor 429/5xx counts without recording search coordinates. Single-process provider throttles assume one application process. Add a shared governor or private services before increasing replica count.

## Backup, recovery and individual deletion

- Embedded database: stop the server cleanly, copy the entire DATA_DIR to a private backup location, then restart. To rehearse recovery, restore the copy to a **new** directory and configure a separate test-only port/origin. Verify pet counts, one image, one schedule and one negative access test.
- Native PostgreSQL: take a consistent custom-format pg_dump of the dedicated database with credentials supplied through the protected environment or a pgpass file. Retain role definitions securely. Restore with pg_restore into a **new** UTF8 database; establish the application owner and petworld_member role there first. Keep credentials and dumps out of source archives.
- A file-count check does not validate a backup. Reopen images, compare record and schedule counts, inspect migration versions and test an unauthorized session on the restored copy. A rehearsal involving hosted provider permissions remains an operator task.
- For a failed release, stop the new process. Use the previous source digest and a matching pre-upgrade database copy. Review the effect on writes since the backup before any switch. App-level self-service deletion removes live data in one transaction. Backups expire under the operator's retention policy and cannot revoke copies already downloaded by visitors.
- Reported messages immediately disappear from normal reads. Owners can remove entries and block an author. For moderation, use a named, restricted operator account on the private host, record actor/time/entry ID and action in the operator audit trail, and inspect only the reported entry. Keep health records outside review. A shared deployment needs an operator contact, retention policy and restricted access logging provisioned before enabling public use.

## Release gates

Confirm zero-charge terms for the selected host, no paid add-ons, UTF8 and recovery, correct OAuth audience/URI, private file checks between actual accounts, map operator terms, HTTPS cookies, location permission on target devices and sufficient free disk. Public publication, production migrations and irreversible actions on existing user data were outside this local build.

