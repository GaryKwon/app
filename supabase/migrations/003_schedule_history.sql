ALTER TABLE pw.schedules DROP CONSTRAINT schedules_source_id_key;
CREATE UNIQUE INDEX one_open_followup ON pw.schedules(source_id) WHERE state='planned';
ALTER TABLE pw.schedules ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE pw.schedules ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
CREATE FUNCTION pw.schedule_modified() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER schedule_edited BEFORE UPDATE ON pw.schedules FOR EACH ROW EXECUTE FUNCTION pw.schedule_modified();

