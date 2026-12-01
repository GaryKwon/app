ALTER TABLE pw.pets ADD COLUMN template text NOT NULL DEFAULT 'classic' CHECK(template IN ('classic','garden','study'));
CREATE INDEX pets_by_owner ON pw.pets(owner_id,created_at);
CREATE INDEX media_by_pet ON pw.media(pet_id);
CREATE INDEX guestbook_by_pet ON pw.guestbook(pet_id,created_at DESC);

