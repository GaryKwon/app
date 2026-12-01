CREATE SCHEMA IF NOT EXISTS pw;
SET search_path TO pw,pg_catalog;
DO $$ BEGIN IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='petworld_member') THEN CREATE ROLE petworld_member NOLOGIN NOBYPASSRLS; END IF; END $$;
GRANT petworld_member TO CURRENT_USER;
CREATE TABLE accounts (
 id uuid PRIMARY KEY, subject text UNIQUE NOT NULL, nickname text NOT NULL DEFAULT '', timezone text NOT NULL DEFAULT 'Asia/Seoul',
 reminder_days integer NOT NULL DEFAULT 7 CHECK(reminder_days BETWEEN 0 AND 365), selected_pet uuid,
 created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE sessions (token text PRIMARY KEY, owner_id uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, expires timestamptz NOT NULL);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE oauth_flows (token text PRIMARY KEY, verifier text NOT NULL, nonce text NOT NULL, state text NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE pets (id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, name text NOT NULL CHECK(length(name) BETWEEN 1 AND 50),
 species text NOT NULL, profile jsonb NOT NULL DEFAULT '{}', slug text UNIQUE NOT NULL, visibility text NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','public','friends')),
 archived boolean NOT NULL DEFAULT false, skin text NOT NULL DEFAULT 'blue', room jsonb NOT NULL DEFAULT '[]', room_version integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(id,owner_id));
CREATE TABLE albums (id uuid PRIMARY KEY, pet_id uuid NOT NULL, owner_id uuid NOT NULL, name text NOT NULL CHECK(length(name) BETWEEN 1 AND 100), UNIQUE(id,pet_id,owner_id), FOREIGN KEY(pet_id,owner_id) REFERENCES pets(id,owner_id) ON DELETE CASCADE);
CREATE TABLE records (id uuid PRIMARY KEY, pet_id uuid NOT NULL, owner_id uuid NOT NULL, kind text NOT NULL CHECK(kind IN ('diary','photo','weight','visit','medicine','dose','allergy','walk','event','vaccine','favorite')),
 title text NOT NULL CHECK(length(title) BETWEEN 1 AND 150), day date NOT NULL, details jsonb NOT NULL DEFAULT '{}',
 album_id uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(id,pet_id,owner_id),
 FOREIGN KEY(pet_id,owner_id) REFERENCES pets(id,owner_id) ON DELETE CASCADE,
 FOREIGN KEY(album_id,pet_id,owner_id) REFERENCES albums(id,pet_id,owner_id) ON DELETE CASCADE);
CREATE INDEX records_by_pet ON records(pet_id,kind,day DESC);
CREATE UNIQUE INDEX unique_favorite ON records(pet_id,(details->>'providerId')) WHERE kind='favorite';
CREATE TABLE schedules (id uuid PRIMARY KEY, pet_id uuid NOT NULL, owner_id uuid NOT NULL, title text NOT NULL CHECK(length(title) BETWEEN 1 AND 150), due date NOT NULL,
 state text NOT NULL DEFAULT 'planned' CHECK(state IN ('planned','done','cancelled')), source_id uuid UNIQUE, completed_id uuid UNIQUE,
 FOREIGN KEY(pet_id,owner_id) REFERENCES pets(id,owner_id) ON DELETE CASCADE,
 FOREIGN KEY(source_id,pet_id,owner_id) REFERENCES records(id,pet_id,owner_id) ON DELETE SET NULL (source_id),
 FOREIGN KEY(completed_id,pet_id,owner_id) REFERENCES records(id,pet_id,owner_id) ON DELETE SET NULL (completed_id),
 CHECK(state!='done' OR completed_id IS NOT NULL));
CREATE INDEX schedule_by_pet ON schedules(pet_id,due);
CREATE TABLE media (id uuid PRIMARY KEY, owner_id uuid NOT NULL, pet_id uuid NOT NULL, record_id uuid, purpose text NOT NULL CHECK(purpose IN ('profile','image','certificate','document')),
 bytes bytea NOT NULL, thumb bytea NOT NULL, UNIQUE(record_id), FOREIGN KEY(pet_id,owner_id) REFERENCES pets(id,owner_id) ON DELETE CASCADE,
 FOREIGN KEY(record_id,pet_id,owner_id) REFERENCES records(id,pet_id,owner_id) ON DELETE CASCADE, CHECK((purpose='profile')=(record_id IS NULL)));
CREATE UNIQUE INDEX profile_image ON media(pet_id) WHERE purpose='profile';
CREATE TABLE friendships (a uuid REFERENCES accounts ON DELETE CASCADE,b uuid REFERENCES accounts ON DELETE CASCADE, requester uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, accepted boolean NOT NULL DEFAULT false, PRIMARY KEY(a,b),CHECK(a<b AND requester IN(a,b)));
CREATE TABLE blocks (actor uuid REFERENCES accounts ON DELETE CASCADE, target uuid REFERENCES accounts ON DELETE CASCADE, PRIMARY KEY(actor,target), CHECK(actor<>target));
CREATE TABLE guestbook(id uuid PRIMARY KEY, pet_id uuid NOT NULL REFERENCES pets ON DELETE CASCADE, author uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, body text NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 500), reported boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE visits(pet_id uuid REFERENCES pets ON DELETE CASCADE, visitor uuid REFERENCES accounts ON DELETE CASCADE, day date NOT NULL, PRIMARY KEY(pet_id,visitor,day));
CREATE FUNCTION viewer() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('pw.viewer',true),'')::uuid $$;
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['pets','albums','records','schedules','media'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('CREATE POLICY own_rows ON %I TO petworld_member USING(owner_id=pw.viewer()) WITH CHECK(owner_id=pw.viewer())',t);
 EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON %I TO petworld_member',t);
END LOOP; END $$;
GRANT USAGE ON SCHEMA pw TO petworld_member;
REVOKE ALL ON ALL TABLES IN SCHEMA pw FROM PUBLIC;

